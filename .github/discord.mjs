/**
 * Annonce les actualités dont l'heure d'envoi (`envoi`) est venue. La liste de ce qui
 * est déjà parti est gardée sur la branche « etat-discord », pour ne jamais
 * créer de commit sur la branche du site.
 */
import { readFileSync } from 'node:fs'

const { DISCORD_BOT: token, GH_TOKEN, GITHUB_REPOSITORY: repo, GITHUB_SHA } = process.env
const API = process.env.GITHUB_API_URL ?? 'https://api.github.com'
const DISCORD = process.env.DISCORD_API_URL ?? 'https://discord.com/api/v10'
const { salon, roleActus } = JSON.parse(readFileSync('discord-salon.json', 'utf8'))
// Le rôle prévenu à chaque actualité (facultatif). Lui seul peut être mentionné.
const ping = /^\d{17,20}$/.test(roleActus ?? '') ? roleActus : null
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

  // Les actualités publiées ensemble partent dans le même message. Discord en limite
  // un à 10 cartes et 6000 caractères : au-delà, on en fait un deuxième.
  const describe = (item) => {
    const link = item.link ? `\n\n[${item.link.label.replace(/[[\]]/g, '')}](${item.link.url})` : ''
    return `${item.text}${link}`
  }
  const groups = []
  let size = 0
  for (const item of due) {
    if (sent.includes(`${item.id}|${item.envoi}`)) continue
    const length = item.title.length + describe(item).length
    const last = groups.at(-1)
    if (last && last[0].envoi === item.envoi && last.length < 10 && size + length <= 5800) {
      last.push(item)
      size += length
    } else {
      groups.push([item])
      size = length
    }
  }

  for (const group of groups) {
    const titles = group.map((item) => item.title).join(', ')
    // Noté avant l'envoi : mieux vaut un message manquant que le même toutes les dix minutes.
    sent.push(...group.map((item) => `${item.id}|${item.envoi}`))
    await remember()
    const form = new FormData()
    const embeds = group.map((item, i) => {
      const embed = { title: item.title, description: describe(item), color: COLORS[item.kind] }
      if (/^actus\/[\w-]+\.jpg$/.test(item.image ?? '')) {
        form.set(`files[${i}]`, new Blob([readFileSync(item.image)], { type: 'image/jpeg' }), `image${i}.jpg`)
        embed.image = { url: `attachment://image${i}.jpg` }
      }
      return embed
    })
    form.set('payload_json', JSON.stringify({ content: ping ? `<@&${ping}>` : undefined, allowed_mentions: { parse: [], roles: ping ? [ping] : [] }, embeds }))
    const res = await fetch(`${DISCORD}/channels/${salon}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${token}` },
      body: form
    })
    if (!res.ok) {
      sent.splice(-group.length)
      await remember()
      throw new Error(`Discord a refusé « ${titles} » (HTTP ${res.status}).`)
    }
    console.log(`Envoyé : ${titles}`)
  }
}
