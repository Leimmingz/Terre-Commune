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
      const items = (await res.json()).actualites.filter((n) => n && n.title).slice(0, 20);
      const next = JSON.stringify(items);
      if (next === shown) return;
      shown = next;
      list.replaceChildren(
        ...items.map((n) => {
          const card = el("article", "news-card");
          if (/^actus\/[\w-]+\.jpg$/.test(n.image || "")) {
            const img = el("img");
            img.src = new URL(n.image, base);
            img.alt = "";
            img.loading = "lazy";
            card.append(img);
          }
          const body = el("div", "news-body");
          const meta = el("p", "news-meta");
          const tag = el("span", "news-tag", kinds[n.kind] || kinds.info);
          tag.dataset.kind = n.kind;
          const date = new Date(`${n.date}T12:00:00`);
          meta.append(tag, isNaN(date) ? "" : date.toLocaleDateString("fr-CH", { day: "numeric", month: "long" }));
          body.append(meta, el("h3", "", n.title), el("p", "news-text", n.text));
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
