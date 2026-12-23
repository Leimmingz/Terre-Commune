// Actualités : le même fichier actualites.json que le launcher.
(() => {
  const section = document.getElementById("actualites");
  if (!section) return;
  const list = section.querySelector(".news-grid");
  const base = new URL("../actualites.json", document.currentScript.src);
  const kinds = { maj: "Mise à jour", mod: "Nouveau mod", bientot: "Bientôt", event: "Événement", info: "Info" };
  let shown = "";

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const refresh = async () => {
    try {
      const res = await fetch(`${base}?t=${Date.now()}`, { cache: "no-store" });
      const file = await res.json();
      const now = Date.now();
      const items = (file.toutes || file.actualites)
        .filter((n) => n && n.title && n.site !== false && !(n.start && now < Date.parse(n.start)) && !(n.end && now >= Date.parse(n.end)))
        .slice(0, 20);
      const next = JSON.stringify(items);
      if (next === shown) return;
      shown = next;
      list.replaceChildren(
        ...items.map((n) => {
          const card = el("article", "news-card");
          const images = (Array.isArray(n.images) ? n.images : [n.image])
            .filter((path) => /^actus\/[\w-]+\.jpg$/.test(path || ""))
            .slice(0, 5)
            .map((path) => new URL(path, base).href);
          if (images.length) {
            const img = el("img", "news-cover");
            img.src = images[0];
            img.alt = "";
            img.loading = "lazy";
            card.append(img);
            if (images.length > 1) {
              const thumbs = el("div", "news-thumbs");
              images.forEach((src, i) => {
                const button = el("button");
                button.type = "button";
                button.setAttribute("aria-label", `Image ${i + 1}`);
                button.setAttribute("aria-pressed", String(i === 0));
                const small = el("img");
                small.src = src;
                small.alt = "";
                small.loading = "lazy";
                button.append(small);
                button.addEventListener("click", () => {
                  img.src = src;
                  thumbs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
                });
                thumbs.append(button);
              });
              card.append(thumbs);
            }
          }
          const body = el("div", "news-body");
          const meta = el("p", "news-meta");
          const tag = el("span", "news-tag", kinds[n.kind] || kinds.info);
          tag.dataset.kind = n.kind;
          const date = new Date(`${n.date}T12:00:00`);
          meta.append(tag, isNaN(date) ? "" : date.toLocaleDateString("fr-CH", { day: "numeric", month: "long" }));
          body.append(meta, el("h3", "", n.title), el("p", "news-text", n.text));
          if (n.link && /^https:\/\//.test(n.link.url) && n.link.label) {
            const link = el("a", "btn news-link", n.link.label);
            link.href = n.link.url;
            link.target = "_blank";
            link.rel = "noopener";
            body.append(link);
          }
          card.append(body);
          return card;
        })
      );
      section.hidden = items.length === 0;
    } catch {
      // Hors ligne ou fichier cassé : on garde ce qui est affiché.
    }
  };
  refresh();
  setInterval(refresh, 60000);
})();
