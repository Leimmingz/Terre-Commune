const SERVER_ADDRESS = "terrecommune.mintservers.fr"; // Remplace par ton IP ou domaine (avec :port si besoin)
const API_URL = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(SERVER_ADDRESS)}`;

const badge = document.getElementById("status-badge");
const countEl = document.getElementById("player-count");
const listEl = document.getElementById("player-list");
const ipEl = document.getElementById("server-ip");
const copyBtn = document.getElementById("copy-ip");

ipEl.textContent = SERVER_ADDRESS;

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(SERVER_ADDRESS);
    copyBtn.textContent = "Copié !";
    setTimeout(() => (copyBtn.textContent = "Copier l'IP"), 1500);
  } catch {
    copyBtn.textContent = "Erreur";
  }
});

async function refreshStatus() {
  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP error");
    const data = await res.json();

    if (data.online) {
      badge.textContent = "En ligne";
      badge.className = "badge online";
      countEl.textContent = `${data.players?.online ?? 0} / ${data.players?.max ?? "?"} joueurs`;
      const names = (data.players?.list || []).map((p) => p.name_clean || p.name_raw).filter(Boolean);
      listEl.textContent = names.length ? `Joueurs en ligne : ${names.join(", ")}` : "Joueurs en ligne : aucun pseudo exposé";
    } else {
      badge.textContent = "Hors ligne";
      badge.className = "badge offline";
      countEl.textContent = "0 / -- joueurs";
      listEl.textContent = "Le serveur ne répond pas pour l'instant.";
    }
  } catch {
    badge.textContent = "Statut indisponible";
    badge.className = "badge offline";
    listEl.textContent = "Impossible de joindre l'API de statut depuis le navigateur.";
  }
}

refreshStatus();
setInterval(refreshStatus, 60000);
