(() => {
  const el = (id) => document.getElementById(id);
  const tabs = ["garden", "audit", "anki", "status"];

  tabs.forEach((tab) => el(`tab-${tab}`).addEventListener("click", () => {
    tabs.forEach((other) => {
      el(`tab-${other}`).classList.toggle("active", other === tab);
      el(`section-${other}`).hidden = other !== tab;
    });
    el("section-shop").hidden = tab !== "garden";
  }));

  function graph(rows, index, label, color) {
    const left = 56, width = 500, step = width / rows.length;
    const top = Math.max(4, Math.ceil(Math.max(...rows.map((r) => r[index])) / 4) * 4);
    let s = "";
    for (let i = 0; i <= 4; i++) {
      const y = 180 - i * 40;
      s += `<path d="M${left} ${y}H556" stroke="#293241"/><text x="${left - 6}" y="${y + 4}" text-anchor="end">${(top * i) / 4}</text>`;
    }
    const every = Math.ceil(rows.length / 6);
    rows.forEach((row, i) => {
      const x = left + i * step, h = (row[index] / top) * 160;
      s += `<rect x="${x + step * 0.1}" y="${180 - h}" width="${step * 0.8}" height="${h}" fill="${color}"/>` +
        `<rect class="hit" data-i="${i}" x="${x}" y="20" width="${step}" height="160" fill="transparent"/>`;
      if (i % every === 0) s += `<text x="${x + step / 2}" y="198" text-anchor="middle">${row[0].slice(5)}</text>`;
    });
    return `<svg viewBox="0 0 570 225" width="100%" fill="#8a96a8" font-size="12"><path d="M${left} 20V180H556" stroke="#8a96a8" fill="none"/>${s}` +
      `<text x="306" y="219" text-anchor="middle">Date (month-day)</text><text transform="translate(12 100) rotate(-90)" text-anchor="middle">${label}</text></svg>`;
  }

  function donut(counts) {
    const colors = { New: "#4d8fe0", Learning: "#f08a24", Relearning: "#ee5c5c", Young: "#8fd18f", Mature: "#2f9d5a", Suspended: "#ffd84d" };
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    let used = 0, rings = "", key = "";
    for (const [name, n] of Object.entries(counts)) {
      const share = total ? (n / total) * 100 : 0;
      rings += `<circle cx="100" cy="100" r="70" fill="none" stroke="${colors[name]}" stroke-width="34" pathLength="100" stroke-dasharray="${share} ${100 - share}" stroke-dashoffset="${-used}" transform="rotate(-90 100 100)"><title>${name}: ${n}</title></circle>`;
      used += share;
      key += `<tr><td style="color:${colors[name]}">■</td><td>${name}</td><td class="num">${n}</td><td class="num">${share.toFixed(1)}%</td></tr>`;
    }
    return `<svg viewBox="0 0 200 200" width="200">${rings}<text x="100" y="105" text-anchor="middle" fill="#d7dee8" font-size="18">${total} cards</text></svg><table class="anki-key">${key}</table>`;
  }

  fetch("data.json", { cache: "no-store" })
    .then((r) => r.json())
    .then((d) => {
      if (!d.anki) {
        el("anki-cards").textContent = "No Anki data yet. Save and publish from the app.";
        return;
      }
      el("anki-donut").innerHTML = d.anki_cards ? donut(d.anki_cards) : "Save and publish to load card counts.";
      const end = new Date(`${d.updated}T12:00:00Z`);
      let rows = [];
      function draw(range) {
        rows = Array.from({ length: range }, (_, i) => {
          const day = new Date(end - (range - 1 - i) * 86400000).toISOString().slice(0, 10);
          return [day, ...(d.anki[day] || [0, 0])];
        });
        el("anki-cards").innerHTML = graph(rows, 2, "Reviews", "#55b874");
      }
      const buttons = document.querySelectorAll("[data-range]");
      buttons.forEach((button) => button.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.toggle("active", b === button));
        draw(Number(button.dataset.range));
      }));
      el("section-anki").addEventListener("pointerover", (event) => {
        const row = rows[event.target.dataset?.i];
        if (row) el("anki-readout").textContent = `${row[0]}: ${row[2]} reviews`;
      });
      draw(30);
    });
})();
