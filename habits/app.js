const HABITS = [
  { name: "Brushed teeth (AM)", short: "Teeth AM", group: "Body", color: "#ffd93d", pts: 1 },
  { name: "Brushed teeth (PM)", short: "Teeth PM", group: "Body", color: "#ffab2e", pts: 1 },
  { name: "Did PT", label: "Physical Therapy", short: "Phys. Therapy", group: "Body", color: "#ff7a1a", pts: 1 },
  { name: "Exercised", label: "Exercise or Rest", short: "Exercise/Rest", group: "Body", color: "#f4433c", pts: 1 },
  { name: "Ate a vegetable", short: "Veg", group: "Food", color: "#1b8a3e", pts: 0.5 },
  { name: "Ate a fruit", short: "Fruit", group: "Food", color: "#b7f34d", pts: 0.5 },
  { name: "Ate a whole grain", short: "Grain", group: "Food", color: "#8a9a2b", pts: 0.5 },
  { name: "Ate a nut", short: "Nut", group: "Food", color: "#3ddc97", pts: 0.5 },
  { name: "Ate a bean", short: "Bean", group: "Food", color: "#0f9d8a", pts: 0.5 },
  { name: "Ate a berry", short: "Berry", group: "Food", color: "#c8f7c5", pts: 0.5 },
  { name: "Studied Japanese", short: "Japanese", group: "Mind", color: "#5b8cff", pts: 1 },
  { name: "Took vitamins", label: "Vitamins", short: "Vitamins", group: "Body", color: "#ff8f78", pts: 1 },
  { name: "Moved the car", label: "Move the car", short: "Move car", group: "Body", color: "#c1121f", pts: 2 },
];
function applies(name, day) {
  if (name === "Moved the car") {
    const t = new Date(`${day}T12:00:00Z`);
    t.setUTCDate(t.getUTCDate() + 1);
    const n = t.getUTCDate();
    return t.getUTCDay() === 4 && ((n >= 8 && n <= 14) || (n >= 22 && n <= 28));
  }
  return name !== "Took vitamins" || day >= "2027-01-01";
}

const GROUPS = [
  {
    name: "Body",
    color: "#ff6b8b",
    palette: ["#ff6b8b", "#ff9a8b", "#ffd1dc", "#4cd495"],
    trunkColor: "#6e4e37",
    sparkColor: "#ffb3c6",
    habits: HABITS.filter(h => h.group === "Body")
  },
  {
    name: "Food",
    color: "#f59e0b",
    palette: ["#f59e0b", "#fbbf24", "#e11d48", "#a3e635"],
    trunkColor: "#634631",
    sparkColor: "#fde047",
    habits: HABITS.filter(h => h.group === "Food")
  },
  {
    name: "Mind",
    color: "#38bdf8",
    palette: ["#38bdf8", "#a78bfa", "#6366f1", "#34d399"],
    trunkColor: "#4b4459",
    sparkColor: "#a5f3fc",
    habits: HABITS.filter(h => h.group === "Mind")
  },
];

const $ = (id) => document.getElementById(id);

function drawFlower(x, baseY, share, color) {
  const h = 18 + share * 118;
  const y = baseY - h;
  let s = "";
  if (share === 0) return `<circle cx="${x}" cy="${baseY - 4}" r="5" fill="#b9a98a"/>`;
  s += `<path d="M${x} ${baseY} V${y}" stroke="#5f9a52" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  if (share > 0.12) {
    const ly = baseY - h * 0.38;
    s += `<path d="M${x} ${ly} q-20 -4 -22 -18 q18 0 22 18 q4 -18 22 -20 q-2 19 -22 20" fill="#6aa852"/>`;
  }
  if (share > 0.45) {
    const ly2 = baseY - h * 0.65;
    s += `<path d="M${x} ${ly2} q-14 -3 -16 -14 q14 0 16 14 q3 -14 16 -16 q-1 15 -16 16" fill="#5b9648"/>`;
  }
  if (share < 0.25) return s + `<circle cx="${x}" cy="${y}" r="6" fill="#8cc36b"/>`;
  if (share < 0.48) return s + `<ellipse cx="${x}" cy="${y}" rx="8" ry="13" fill="${color}"/>`;

  const isTriple = share >= 0.80;
  const isDouble = share >= 0.65 && !isTriple;
  const rings = isTriple ? 3 : isDouble ? 2 : 1;

  if (isTriple) {
    s += `<circle cx="${x}" cy="${y}" r="27" fill="${color}" opacity="0.18"/>`;
    s += `<circle cx="${x}" cy="${y}" r="22" fill="#ffd84d" opacity="0.12"/>`;
    [0.3, 1.4, 2.5, 3.8, 5.1].forEach(a => {
      s += `<circle cx="${x + 28 * Math.cos(a)}" cy="${y + 28 * Math.sin(a)}" r="1.8" fill="#fff7b2" opacity="0.9"/>`;
    });
  }

  for (let ring = 0; ring < rings; ring++) {
    const petals = isTriple ? (ring === 0 ? 10 : ring === 1 ? 8 : 6) : (isDouble ? 8 : 5);
    const radius = isTriple ? (ring === 0 ? 18 : ring === 1 ? 12.5 : 7.5) : (isDouble ? (ring === 0 ? 15 : 8.5) : 14);
    const petalR = isTriple ? (ring === 0 ? 9.5 : ring === 1 ? 7.2 : 5.2) : (isDouble ? (ring === 0 ? 9 : 6) : 9);
    const fill = ring === 0 ? color : ring === 1 ? "#ffffff" : "#fff5cc";
    const opacity = ring === 0 ? 1 : ring === 1 ? (isTriple ? 0.52 : 0.65) : 0.88;
    for (let i = 0; i < petals; i++) {
      const a = (2 * Math.PI * i) / petals + ring * 0.35;
      s += `<circle cx="${x + radius * Math.cos(a)}" cy="${y + radius * Math.sin(a)}" r="${petalR}" fill="${fill}" opacity="${opacity}"/>`;
    }
  }

  s += `<circle cx="${x}" cy="${y}" r="${isTriple ? 7.5 : 6.5}" fill="#ffd84d"/>`;
  if (isTriple) {
    for (let i = 0; i < 6; i++) {
      const a = (2 * Math.PI * i) / 6;
      s += `<circle cx="${x + 4.2 * Math.cos(a)}" cy="${y + 4.2 * Math.sin(a)}" r="1.2" fill="#d97706"/>`;
    }
    s += `<circle cx="${x}" cy="${y}" r="2.2" fill="#fffbeb"/>`;
  }
  return s;
}

function drawTree(cx, baseY, progress, group) {
  const trunkH = 38 + progress * 124;
  const topY = baseY - trunkH;
  const pal = group.palette;
  const trunkColor = group.trunkColor;
  const trunkW = 7 + progress * 9;
  let s = `<path d="M${cx - trunkW * 0.8} ${baseY} Q${cx - trunkW * 0.4} ${baseY - 12} ${cx - trunkW * 0.42} ${baseY - trunkH * 0.45} L${cx - trunkW * 0.25} ${topY} L${cx + trunkW * 0.25} ${topY} L${cx + trunkW * 0.42} ${baseY - trunkH * 0.45} Q${cx + trunkW * 0.4} ${baseY - 12} ${cx + trunkW * 0.8} ${baseY} Z" fill="${trunkColor}"/>`;
  s += `<path d="M${cx - trunkW * 0.12} ${baseY - 4} L${cx - trunkW * 0.08} ${topY + 8}" stroke="rgba(255,255,255,0.12)" stroke-width="2" stroke-linecap="round"/>`;
  if (progress <= 0.02) return s + `<circle cx="${cx}" cy="${baseY - 6}" r="5" fill="#b9a98a"/>`;

  const branchDefs = [
    { t: 0.14, side: -1, yFrac: 0.36, len: 38, angle: -0.5 },
    { t: 0.24, side: 1,  yFrac: 0.42, len: 40, angle: 0.5 },
    { t: 0.38, side: -1, yFrac: 0.58, len: 46, angle: -0.58 },
    { t: 0.50, side: 1,  yFrac: 0.64, len: 44, angle: 0.55 },
    { t: 0.64, side: -1, yFrac: 0.80, len: 34, angle: -0.64 },
    { t: 0.76, side: 1,  yFrac: 0.84, len: 34, angle: 0.62 },
  ];

  branchDefs.forEach((b, idx) => {
    if (progress >= b.t) {
      const grow = Math.min(1, (progress - b.t) / 0.2);
      const by = baseY - trunkH * b.yFrac;
      const bx2 = cx + Math.sin(b.angle) * b.len * grow * 1.45;
      const by2 = by - Math.cos(b.angle) * b.len * grow * 0.72;
      s += `<path d="M${cx} ${by} Q${(cx + bx2) / 2} ${by - 8} ${bx2} ${by2}" stroke="${trunkColor}" stroke-width="${3.2 + grow * 2}" stroke-linecap="round" fill="none"/>`;
      const lr = 10 + grow * 15;
      s += `<circle cx="${bx2}" cy="${by2}" r="${lr}" fill="${pal[idx % pal.length]}" opacity="0.88"/>`;
      s += `<circle cx="${bx2 + b.side * 10}" cy="${by2 - 6}" r="${lr * 0.72}" fill="${pal[(idx + 1) % pal.length]}" opacity="0.82"/>`;
      s += `<circle cx="${bx2 - b.side * 7}" cy="${by2 + 5}" r="${lr * 0.55}" fill="${pal[(idx + 2) % pal.length]}" opacity="0.78"/>`;
      if (grow > 0.5) {
        s += `<circle cx="${bx2 + b.side * 4}" cy="${by2 - 2}" r="3.4" fill="#fff8d6" opacity="0.95"/>`;
        s += `<circle cx="${bx2 - b.side * 6}" cy="${by2 - 8}" r="2.6" fill="${group.sparkColor}" opacity="0.9"/>`;
      }
    }
  });

  const crownR = 16 + progress * 26;
  s += `<circle cx="${cx}" cy="${topY}" r="${crownR}" fill="${pal[3]}" opacity="0.85"/>`;
  s += `<circle cx="${cx - 16 * progress}" cy="${topY - 6 * progress}" r="${crownR * 0.72}" fill="${pal[0]}" opacity="0.82"/>`;
  s += `<circle cx="${cx + 16 * progress}" cy="${topY - 4 * progress}" r="${crownR * 0.68}" fill="${pal[1]}" opacity="0.82"/>`;
  s += `<circle cx="${cx}" cy="${topY - 14 * progress}" r="${crownR * 0.58}" fill="${pal[2]}" opacity="0.75"/>`;
  return s;
}

function renderAll(data) {
  const dates = Object.keys(data.log || {}).sort();
  const currentMonth = (data.updated || new Date().toISOString()).slice(0, 7);
  const [y, m] = currentMonth.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const monthDates = dates.filter(d => d.startsWith(currentMonth));

  $("header-balance").textContent = `${Number(data.balance || 0).toFixed(1)} pts`;
  $("header-streak").textContent = `${data.streak || 0} days`;
  $("summary").textContent = `Auditable habit log · Last updated ${data.updated || "—"}`;
  $("live-status").textContent = `${monthDates.length} day${monthDates.length === 1 ? "" : "s"} logged in ${currentMonth}`;

  // 1. Flower Garden (current month)
  const items = HABITS.map(h => {
    const count = monthDates.filter(d => (data.log[d] || []).includes(h.name)).length;
    let total = 0;
    for (let n = 1; n <= daysInMonth; n++) if (applies(h.name, `${currentMonth}-${String(n).padStart(2, "0")}`)) total++;
    return { ...h, count, totalPossible: total, share: Math.min(1, count / Math.max(1, total)) };
  });

  const baseY = 205;
  let fHtml = `
    <defs><linearGradient id="gardenSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f1826"/><stop offset="100%" stop-color="#172536"/></linearGradient></defs>
    <rect width="880" height="${baseY}" fill="url(#gardenSky)"/>
    <rect y="${baseY}" width="880" height="55" fill="#3a291d"/>
    <line x1="0" y1="${baseY}" x2="880" y2="${baseY}" stroke="#5b4331" stroke-width="2"/>`;

  [0, 25, 50, 75, 100].forEach(p => {
    const gy = baseY - 18 - p * 1.18;
    fHtml += `<line x1="38" y1="${gy}" x2="880" y2="${gy}" stroke="#3a4a63" stroke-dasharray="3 4"/><text x="34" y="${gy + 4}" text-anchor="end" font-size="12" fill="#b8c4d6">${p}%</text>`;
  });

  items.forEach((item, i) => {
    const x = 72 + i * (790 / (items.length - 1));
    const pct = Math.round(item.share * 100);
    const stage = item.share === 0 ? "Seed" : item.share < 0.25 ? "Sprout" : item.share < 0.48 ? "Bud" : item.share < 0.65 ? "Bloom" : item.share < 0.80 ? "Double Bloom" : "Triple Bloom";
    fHtml += `<g class="flower-item" style="cursor:pointer" data-label="${item.name}" data-info="${item.count}/${item.totalPossible} days (${pct}%) · ${stage}">
      <title>${item.name}: ${item.count}/${item.totalPossible} days (${stage})</title>
      ${drawFlower(x, baseY, item.share, item.color)}
      ${item.short.split(/[ \/]/).map((w, k) => `<text x="${x}" y="${baseY + 18 + k * 14}" text-anchor="middle" font-size="12" fill="#eef2f8">${w}</text>`).join("")}
      <text x="${x}" y="${baseY + 50}" text-anchor="middle" font-size="11" fill="#9fb0c8">${item.count}d</text>
    </g>`;
  });
  $("flowers-svg").innerHTML = fHtml;
  $("flowers-svg").querySelectorAll(".flower-item").forEach(el => {
    el.addEventListener("mouseenter", () => { $("flowers-hover-readout").textContent = `${el.dataset.label} — ${el.dataset.info}`; });
    el.addEventListener("mouseleave", () => { $("flowers-hover-readout").textContent = "Hover any flower for details"; });
  });

  // 2. Branching Trees (current month)
  let tHtml = `
    <defs><linearGradient id="treeSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f1826"/><stop offset="100%" stop-color="#172536"/></linearGradient></defs>
    <rect width="880" height="230" fill="url(#treeSky)"/>
    <rect y="230" width="880" height="60" fill="#3a291d"/>
    <line x1="0" y1="230" x2="880" y2="230" stroke="#5b4331" stroke-width="2"/>`;
  const treeSummaries = [];
  GROUPS.forEach((g, idx) => {
    const cx = 155 + idx * 285;
    const gItems = items.filter(i => i.group === g.name);
    const avgShare = gItems.reduce((a, i) => a + i.share, 0) / gItems.length;
    const totalDone = gItems.reduce((a, i) => a + i.count, 0);
    const branches = Math.min(6, Math.floor(avgShare * 7));
    treeSummaries.push(`${g.name}: ${branches}/6 branches`);
    tHtml += `<g>${drawTree(cx, 230, avgShare, g)}
      <text x="${cx}" y="256" text-anchor="middle" font-size="14" font-family="Georgia,serif" font-weight="bold" fill="${g.color}">${g.name}</text>
      <text x="${cx}" y="274" text-anchor="middle" font-size="11" font-family="-apple-system,sans-serif" fill="#8a96a8">${totalDone} check-ins · ${branches} branches</text></g>`;
  });
  $("trees-svg").innerHTML = tHtml;
  $("trees-summary-readout").textContent = treeSummaries.join(" · ");

  // 6. Prize Shop
  const bal = Number(data.balance || 0);
  $("shop-balance").textContent = bal.toFixed(1);
  const prizes = Object.entries(data.prizes || { "Small toy": 100, "Video game": 200, "Large toy": 500, "New PC": 3000 });
  $("prize-grid").innerHTML = prizes.map(([name, cost]) => {
    const pct = Math.min(100, (bal / cost) * 100);
    const rem = Math.max(0, cost - bal);
    return `<div class="prize-card"><div class="prize-top"><div class="prize-name">${name}</div><div class="prize-cost">${cost} pts</div></div>
      <div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(1.5, pct)}%;background:#4d8fe0"></div></div>
      <div class="prize-meta"><span>${pct.toFixed(1)}%</span><span>${rem > 0 ? `${rem.toFixed(1)} to go` : "Ready!"}</span></div></div></div>`;
  }).join("");
}

// Wire Tabs
$("tab-garden").addEventListener("click", () => {
  $("tab-garden").classList.add("active"); $("tab-audit").classList.remove("active");
  $("section-garden").hidden = false; $("section-audit").hidden = true;
});
$("tab-audit").addEventListener("click", () => {
  $("tab-audit").classList.add("active"); $("tab-garden").classList.remove("active");
  $("section-audit").hidden = false; $("section-garden").hidden = true;
});
$("view-flowers").addEventListener("click", () => {
  $("view-flowers").classList.add("active"); $("view-trees").classList.remove("active");
  $("stage-flowers").hidden = false; $("stage-trees").hidden = true;
  $("garden-subtitle").textContent = "Plants grow taller, sprout leaves, and bloom as you complete each habit this month.";
});
$("view-trees").addEventListener("click", () => {
  $("view-trees").classList.add("active"); $("view-flowers").classList.remove("active");
  $("stage-trees").hidden = false; $("stage-flowers").hidden = true;
  $("garden-subtitle").textContent = "A branching tree for each habit group (Body, Food, Mind) that grows fuller as you stay consistent.";
});

// Load live data.json
fetch("data.json", { cache: "no-store" })
  .then(r => r.json())
  .then(renderAll)
  .catch(() => { $("summary").textContent = "Could not load the habit log (data.json)."; });