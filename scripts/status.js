const SITE_VERSION = {
  stage: "Bêta",
  number: "v0.9",
  note: "en cours de finition"
};

const SERVER_ADDRESS = "terrecommune.mintservers.fr";
const API_URL = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(SERVER_ADDRESS)}`;

const badge = document.getElementById("status-badge");
const countEl = document.getElementById("player-count");
const listEl = document.getElementById("player-list");
const metaEl = document.getElementById("server-meta");
const motdEl = document.getElementById("motd-text");
const ipEl = document.getElementById("server-ip");
const copyBtn = document.getElementById("copy-ip");
const refreshBtn = document.getElementById("refresh-status");
const footerVersionEl = document.getElementById("site-version");

// Applique la version du site (ex. Bêta v0.9 -> passe en v1.0 quand prêt)
const formattedVersion = `${SITE_VERSION.stage} ${SITE_VERSION.number}`.trim();
document.querySelectorAll("[data-version-label]").forEach((el) => {
  el.textContent = formattedVersion;
});
if (footerVersionEl) {
  footerVersionEl.textContent = `Version ${formattedVersion}${SITE_VERSION.note ? ` (${SITE_VERSION.note})` : ""}`;
}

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

refreshBtn.addEventListener("click", () => refreshStatus());

async function refreshStatus() {
  badge.textContent = "Vérification...";
  badge.className = "badge offline";

  try {
    const res = await fetch(API_URL, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP error");
    const data = await res.json();

    if (data.online) {
      badge.textContent = "En ligne";
      badge.className = "badge online";
      countEl.textContent = `${data.players?.online ?? 0} / ${data.players?.max ?? "?"} joueurs`;

      const names = (data.players?.list || [])
        .map((p) => p.name_clean || p.name_raw)
        .filter(Boolean);
      listEl.textContent = names.length
        ? `Joueurs en ligne : ${names.join(", ")}`
        : "Joueurs en ligne : aucun pseudo exposé";

      const versionText = data.version?.name_clean || data.version?.name_raw || "BMC6";
      const checkedAt = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      metaEl.textContent = `Version détectée : ${versionText} · Dernière vérif : ${checkedAt}`;
      motdEl.textContent = data.motd?.clean || "";
    } else {
      badge.textContent = "Hors ligne";
      badge.className = "badge offline";
      countEl.textContent = "0 / -- joueurs";
      listEl.textContent = "Le serveur ne répond pas pour l'instant.";
      metaEl.textContent = "";
      motdEl.textContent = "";
    }
  } catch {
    badge.textContent = "Statut indisponible";
    badge.className = "badge offline";
    listEl.textContent = "Impossible de joindre l'API de statut depuis le navigateur.";
    metaEl.textContent = "";
  }
}

refreshStatus();
setInterval(refreshStatus, 60000);
