(() => {
  const el = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const selected = new Set();
  let data, month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const label = (h) => h.label || h.short;
  const chip = (h, cls) => `<span class="dot ${cls}" style="--c:${h.color}" title="${label(h)}${cls === "off" ? " (missed)" : ""}"></span>`;

  function draw() {
    const picks = HABITS.filter((h) => selected.has(h.name));
    const first = Object.keys(data.log).sort()[0], today = iso(new Date());
    const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    el("cal-title").textContent = month.toLocaleString("en-US", { month: "long", year: "numeric" });

    el("cal-filters").innerHTML =
      `<button type="button" class="chip ${picks.length ? "" : "on"}" style="--c:#9cc4ff" data-h="">All habits</button>` +
      HABITS.map((h) => `<button type="button" class="chip ${selected.has(h.name) ? "on" : ""}" style="--c:${h.color}" data-h="${h.name}" aria-pressed="${selected.has(h.name)}"><i class="dot on" style="--c:${h.color}"></i> ${label(h)}</button>`).join("");

    let cells = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<div class="dow">${d}</div>`).join("") +
      "<div></div>".repeat(month.getDay());
    const tracked = [];
    let together = 0, perfectDays = 0;
    for (let n = 1; n <= length; n++) {
      const key = iso(new Date(month.getFullYear(), month.getMonth(), n));
      const logged = data.log[key];
      const counts = first && key >= first && (key < today || logged);
      const done = logged || [];
      const perfect = HABITS.every((h) => !applies(h.name, key) || done.includes(h.name));
      let cls = perfect ? "perfect" : "", body = "";
      if (counts) {
        tracked.push(done);
        if (perfect) perfectDays++;
        if (picks.length) {
          const hits = picks.filter((h) => done.includes(h.name)).length;
          if (hits === picks.length) together++;
          if (!perfect) cls = hits === picks.length ? "all" : hits ? "some" : "";
          body = picks.filter((h) => applies(h.name, key)).map((h) => chip(h, done.includes(h.name) ? "on" : "off")).join("");
        } else {
          body = HABITS.filter((h) => done.includes(h.name)).map((h) => chip(h, "on")).join("");
        }
      }
      cells += `<div class="day ${cls}"><div class="day-head"><b>${n}</b><span>${counts ? `${data.days[key] || 0} pts` : ""}</span></div>` +
        `${perfect ? '<div class="star">★ ALL DONE</div>' : ""}${applies("Moved the car", key) ? '<div class="car">🚗 Move car</div>' : ""}${body}</div>`;
    }
    el("cal-grid").innerHTML = cells;

    el("cal-summary").textContent = picks.length
      ? `${picks.map(label).join(" + ")}: done together on ${together} of ${tracked.length} days. Green = all selected, amber = some, hollow dot = missed.`
      : `★ Perfect days this month: ${perfectDays}. Click one or more habits to filter.`;

    el("cal-pies").innerHTML = "<strong>Completion rate</strong>" + (picks.length ? picks : HABITS).map((h) => {
      const days = [];
      for (let n = 1; n <= length; n++) {
        const k = iso(new Date(month.getFullYear(), month.getMonth(), n));
        if (first && k >= first && (k < today || data.log[k]) && applies(h.name, k)) days.push(data.log[k] || []);
      }
      const pct = days.length ? Math.round((days.filter((d) => d.includes(h.name)).length / days.length) * 100) : 0;
      return `<div class="pie-row"><span class="pie" style="background:conic-gradient(${h.color} ${pct}%, #293241 0)"></span><span>${label(h)} <b>${pct}%</b></span></div>`;
    }).join("");
  }

  el("cal-filters").addEventListener("click", (event) => {
    const name = (event.target.closest?.("[data-h]") || event.target).dataset.h;
    if (name === undefined) return;
    if (!name) selected.clear();
    else if (!selected.delete(name)) selected.add(name);
    draw();
  });
  const move = (step) => {
    if (!data) return;
    month = new Date(month.getFullYear(), month.getMonth() + step, 1);
    draw();
  };
  el("cal-prev").addEventListener("click", () => move(-1));
  el("cal-next").addEventListener("click", () => move(1));

  fetch("data.json", { cache: "no-store" }).then((r) => r.json()).then((d) => { data = d; draw(); });
})();
