/**
 * Annonce les actualités dont l'heure d'envoi (`envoi`) est venue. La liste de ce qui
 * est déjà parti est gardée sur la branche « etat-discord », pour ne jamais
 * créer de commit sur la branche du site.
 */
import { readFileSync } from 'node:fs'

const { DISCORD_BOT: token, GH_TOKEN, GITHUB_REPOSITORY: repo, GITHUB_SHA } = process.env
const API = process.env.GITHUB_API_URL ?? 'https://api.github.com'
const DISCORD = process.env.DISCORD_API_URL ?? 'https://discord.com/api/v10'
const salon = JSON.parse(readFileSync('discord-salon.json', 'utf8')).salon
const BRANCH = 'etat-discord'
const STATE = 'discord-envoyes.json'
// Au-delà d'un jour de retard, on n'annonce plus : ce ne serait plus une nouvelle.
const LATE_MS = 86_400_000
const COLORS = { maj: 0x8fc77a, mod: 0x7fb6e0, bientot: 0xe6c26a, event: 0xe39a6b, info: 0xc9c2b4 }

async function github(path, method = 'GET', body) {
  const res = await fetch(`${API}/repos/${repo}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body)
  })
  if (res.status === 404 && method === 'GET') return null
  if (!res.ok) throw new Error(`GitHub ${method} ${path} : HTTP ${res.status}`)
  return res.json()
}

const now = Date.now()
const due = (JSON.parse(readFileSync('actualites.json', 'utf8')).toutes ?? []).filter((n) => {
  const time = Date.parse(n.envoi)
  return time <= now && now - time < LATE_MS && !(Date.parse(n.end) <= now)
})

if (!due.length) console.log('Rien à envoyer.')
else if (!token || !/^\d{17,20}$/.test(salon)) {
  throw new Error('Il manque le secret DISCORD_BOT ou l’identifiant du salon : rien n’est parti.')
} else {
  if (!(await github(`git/ref/heads/${BRANCH}`))) {
    await github('git/refs', 'POST', { ref: `refs/heads/${BRANCH}`, sha: GITHUB_SHA })
  }
  const file = await github(`contents/${STATE}?ref=${BRANCH}`)
  let sha = file?.sha
  const sent = file ? JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')) : []
  const remember = async () => {
    const saved = await github(`contents/${STATE}`, 'PUT', {
      message: 'Actualités envoyées sur Discord',
      content: Buffer.from(JSON.stringify(sent.slice(-200))).toString('base64'),
      branch: BRANCH,
      sha
    })
    sha = saved.content.sha
  }

  for (const item of due) {
    const key = `${item.id}|${item.envoi}`
    if (sent.includes(key)) continue
    // Noté avant l'envoi : mieux vaut un message manquant que le même toutes les dix minutes.
    sent.push(key)
    await remember()
    const form = new FormData()
    const link = item.link ? `\n\n[${item.link.label.replace(/[[\]]/g, '')}](${item.link.url})` : ''
    const embed = { title: item.title, description: `${item.text}${link}`, color: COLORS[item.kind] }
    if (/^actus\/[\w-]+\.jpg$/.test(item.image ?? '')) {
      form.set('files[0]', new Blob([readFileSync(item.image)], { type: 'image/jpeg' }), 'image.jpg')
      embed.image = { url: 'attachment://image.jpg' }
    }
    form.set('payload_json', JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [embed] }))
    const res = await fetch(`${DISCORD}/channels/${salon}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${token}` },
      body: form
    })
    if (!res.ok) {
      sent.pop()
      await remember()
      throw new Error(`Discord a refusé « ${item.title} » (HTTP ${res.status}).`)
    }
    console.log(`Envoyé : ${item.title}`)
  }
}
