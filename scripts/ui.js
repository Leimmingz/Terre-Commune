(() => {
  const cfg = window.TERRE_COMMUNE_CONFIG || {};
  const site = cfg.site || {};
  const links = cfg.links || {};

  const formattedVersion = `${site.stage || "Bêta"} ${site.number || "v0.9"}`.trim();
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
