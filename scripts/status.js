(() => {
  const cfg = window.TERRE_COMMUNE_CONFIG || {};
  const server = cfg.server || {};
  const address = server.ip || "terrecommune.mintservers.fr";
  const timeoutMs = server.requestTimeoutMs || 8000;
  const refreshMs = server.refreshIntervalMs || 60000;
  const apiUrl = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(address)}`;

  const badge = document.getElementById("status-badge");
  const countEl = document.getElementById("player-count");
  const listEl = document.getElementById("player-list");
  const metaEl = document.getElementById("server-meta");
  const motdEl = document.getElementById("motd-text");
  const ipEl = document.getElementById("server-ip");
  const copyBtn = document.getElementById("copy-ip");
  const refreshBtn = document.getElementById("refresh-status");
  const errBox = document.getElementById("status-error");

  if (!badge) return;
  if (ipEl) ipEl.textContent = address;

  const setError = (code, title, detail) => {
    if (!errBox) return;
    errBox.hidden = false;
    errBox.innerHTML = `<strong>[${code}] ${title}</strong> — ${detail} <a href="pages/regles-erreurs.html#${code.toLowerCase()}">Voir le diagnostic</a>`;
  };

  const clearError = () => {
    if (!errBox) return;
    errBox.hidden = true;
    errBox.innerHTML = "";
  };

  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address);
      copyBtn.textContent = "Copié !";
      window.showToast?.(`IP copiée : ${address}`);
      setTimeout(() => (copyBtn.textContent = "Copier l'IP"), 1500);
    } catch {
      setError("ERR_CLIPBOARD", "Copie impossible", "Autorise le presse-papiers ou copie l'adresse manuellement.");
    }
  });

  refreshBtn?.addEventListener("click", () => refreshStatus());

  async function refreshStatus() {
    badge.textContent = "Vérification...";
    badge.className = "badge pending";
    clearError();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(apiUrl, { cache: "no-store", signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) {
        badge.textContent = "Erreur API";
        badge.className = "badge warn";
        setError("ERR_HTTP", `Réponse HTTP ${res.status}`, "MCStatus.io a renvoyé un statut inattendu.");
        return;
      }

      const data = await res.json();
      if (data.online) {
        badge.textContent = "En ligne";
        badge.className = "badge online";
        if (countEl) countEl.textContent = `${data.players?.online ?? 0} / ${data.players?.max ?? "?"} joueurs`;

        const names = (data.players?.list || []).map((p) => p.name_clean || p.name_raw).filter(Boolean);
        if (listEl) {
          listEl.textContent = names.length
            ? `Joueurs en ligne : ${names.join(", ")}`
            : "Joueurs en ligne : aucun pseudo exposé (query/liste masquée)";
        }

        const ver = data.version?.name_clean || data.version?.name_raw || server.loader || "BMC6";
        const now = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
        if (metaEl) metaEl.textContent = `Version détectée : ${ver} · Dernière vérif : ${now}`;
        if (motdEl) motdEl.textContent = data.motd?.clean || "";
      } else {
        badge.textContent = "Hors ligne";
        badge.className = "badge offline";
        if (countEl) countEl.textContent = "0 / -- joueurs";
        if (listEl) listEl.textContent = "Le serveur ne répond pas (boot, maintenance ou arrêt).";
        if (metaEl) metaEl.textContent = "";
        if (motdEl) motdEl.textContent = "";
        setError("ERR_OFFLINE", "Serveur injoignable", "Vérifie la console MintServers (Bridge/ServerCore ou redémarrage en cours).");
      }
    } catch (err) {
      clearTimeout(timer);
      const isTimeout = err && err.name === "AbortError";
      badge.textContent = isTimeout ? "Délai dépassé" : "Statut indisponible";
      badge.className = "badge offline";
      if (listEl) listEl.textContent = "Impossible de récupérer le statut en direct.";
      if (metaEl) metaEl.textContent = "";
      if (isTimeout) {
        setError("ERR_TIMEOUT", "Timeout API", `Aucune réponse sous ${Math.round(timeoutMs / 1000)}s.`);
      } else {
        setError("ERR_NETWORK", "Réseau / CORS", "Vérifie ta connexion ou consulte MCStatus.io directement.");
      }
    }
  }

  refreshStatus();
  setInterval(refreshStatus, refreshMs);
})();
