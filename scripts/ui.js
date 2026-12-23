(() => {
  const cfg = window.TERRE_COMMUNE_CONFIG || {};
  const site = cfg.site || {};
  const links = cfg.links || {};

  const formattedVersion = `${site.stage ?? ""} ${site.number || "v1.0"}`.trim();
  document.querySelectorAll("[data-version-label]").forEach((el) => {
    el.textContent = formattedVersion;
  });

  const footerVersion = document.getElementById("site-version");
  if (footerVersion) {
    footerVersion.textContent = `Version ${formattedVersion}${site.note ? ` (${site.note})` : ""}`;
  }

  document.querySelectorAll("[data-discord-link]").forEach((a) => {
    if (links.discord) a.href = links.discord;
  });
  document.querySelectorAll("[data-curseforge-link]").forEach((a) => {
    if (links.curseforge) a.href = links.curseforge;
  });
  document.querySelectorAll("[data-mcstatus-link]").forEach((a) => {
    if (links.mcstatus) a.href = links.mcstatus;
  });

  const burger = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
  }

  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  window.showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  };

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();

// Messages en direct : le même « announcement » que le launcher, envoyé par message.bat.
(() => {
  const configUrl = new URL("../launcher_config.json", document.currentScript.src);
  const banner = document.createElement("div");
  banner.setAttribute("role", "status");
  banner.hidden = true;
  banner.style.cssText =
    "padding:12px 20px;text-align:center;font-weight:600;color:var(--accent-text);background:var(--warn)";
  document.body.prepend(banner);

  const refresh = async () => {
    try {
      // Le « ?t= » évite de relire une ancienne copie gardée en cache.
      const res = await fetch(`${configUrl}?t=${Date.now()}`, { cache: "no-store" });
      const a = (await res.json()).announcement;
      const live = a && a.enabled && a.message && (!a.until || Date.now() < Date.parse(a.until));
      banner.textContent = live ? a.message : "";
      banner.hidden = !live;
    } catch {
      banner.hidden = true;
    }
  };
  refresh();
  setInterval(refresh, 30000);
})();

// Retour visuel : barre en haut pendant un changement de page, et au téléchargement.
(() => {
  let bar = null;
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);

    if (url.pathname.endsWith(".exe")) {
      if (a.dataset.busy) return;
      a.dataset.busy = "1";
      const label = a.innerHTML;
      a.innerHTML = '<span class="spinner"></span>Téléchargement en cours…';
      window.showToast?.("Le téléchargement démarre, regarde en haut du navigateur.");
      setTimeout(() => {
        a.innerHTML = label;
        delete a.dataset.busy;
      }, 5000);
      return;
    }

    const samePage = url.pathname === location.pathname;
    if (a.target === "_blank" || url.origin !== location.origin || samePage || bar) return;
    bar = document.createElement("div");
    bar.className = "load-bar";
    document.body.append(bar);
  });
  // Au retour arrière, le navigateur réaffiche la page telle qu'on l'a quittée.
  window.addEventListener("pageshow", () => {
    bar?.remove();
    bar = null;
  });
})();
