(() => {
const C = window.CONFIG, $ = id => document.getElementById(id);
const MIDNIGHT = Date.parse("2027-01-01T00:00:00+01:00");
const LEAVE = Date.parse(C.vertrek);
const BACK = Date.parse("2027-02-01T00:00:00+01:00");
const DAY = 864e5, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Pour tester : ?test=minuit (15 s avant minuit) ou ?test=2027-01-12
const test = new URLSearchParams(location.search).get("test");
let shift = 0;
if (test) {
  const t = test === "minuit" ? MIDNIGHT - 15000 : Date.parse(test + "T12:00:00+01:00");
  if (!isNaN(t)) shift = t - Date.now();
}
const now = () => Date.now() + shift;
// Dag van januari 2027 in België: 0 = nog 2026
const janDay = () => Math.floor((now() - MIDNIGHT) / DAY) + 1;
const pad = n => String(n).padStart(2, "0");
const set = (id, v) => { const e = $(id); if (e.textContent !== String(v)) e.textContent = v; };

document.title = "Voor " + C.naam;

/* De brief gaat pas om middernacht open */
$("letter").href += location.search;
$("letter").onclick = e => {
  if (now() >= MIDNIGHT) return;
  e.preventDefault(); $("wait").textContent = "Nog even geduld. Deze brief gaat om middernacht open.";
};

/* ── Januari ── */
const notes = [
 "De eerste dag van het jaar. Vandaag moet er niets, behalve uitslapen.",
 "Een eerste woord voor onderweg: salam. Zo zeg je hallo in Marokko.",
 "Ligt je reispas klaar? Kijk ook even tot wanneer hij geldig is.",
 "Shukran betekent dank je wel. Dat gaan we vaak nodig hebben.",
 "Maak een lijstje met drie dingen die je daar zeker wilt zien.",
 "Driekoningen. Wie de boon vindt, kiest het eerste restaurant.",
 "Atay is muntthee: heet, zoet en van heel hoog ingeschonken.",
 "Kies vandaag één liedje voor onze reislijst.",
 "Zwin betekent mooi. Oefen het maar, het komt van pas.",
 "In januari ligt er sneeuw op de Atlas. Bergen en palmbomen op één foto dus.",
 "Yallah! Dat betekent: kom, we zijn weg. Nog twee weken.",
 "Neem een trui mee. Overdag is het zacht, maar ’s avonds koelt het flink af.",
 "Halverwege de ramen. De rest gaat sneller, beloofd.",
 "La, shukran: nee, dank je. Handig op de markt.",
 "Tajine is de naam van het gerecht én van de pot waarin het gaart.",
 "Kies een boek voor onderweg. Of twee.",
 "Bzaf betekent veel. Shukran bzaf: heel erg bedankt.",
 "Nog één week. Tijd om de koffer van de kast te halen.",
 "Schoenen waarmee je uren kunt rondlopen: zet ze alvast apart.",
 "Afak betekent alsjeblieft. Eén atay, afak.",
 "Laat wat plaats over in je koffer. We komen niet met lege handen terug.",
 "Oplader, zonnebril, zonnecrème. Ja, zonnecrème in januari.",
 "Bslama betekent tot ziens. Dat zeggen we straks tegen de regen.",
 "Morgen! Koffer dicht, wekker aan, en vroeg naar bed.",
 "De deur is open. Yallah, we vertrekken!"
];
let seen = [];
try { seen = JSON.parse(localStorage.getItem("ramen")) || []; } catch {}
const house = $("house"), wins = [];
let n = 0;
[1, 3, 5, 5, 5, 5, 1].forEach((count, r) => {
  const row = house.appendChild(document.createElement("div"));
  row.className = "row";
  if (r === 6) row.style.width = "100%";
  for (let i = 0; i < count; i++) {
    const d = ++n, b = row.appendChild(document.createElement("button"));
    if (d === 25) b.classList.add("door");
    b.innerHTML = `<i>${d}</i>`;
    b.onclick = () => openWin(d);
    wins.push(b);
  }
});
function openWin(d) {
  const today = janDay(), ok = d <= today;
  $("note").textContent = ok ? notes[d - 1]
    : d === 25 ? "De deur gaat open op 25 januari. Dan vertrekken we."
    : d === 1 ? "Het eerste raam gaat om middernacht open."
    : `Nog even geduld. Dit raam gaat open op ${d} januari.`;
  if (ok && !seen.includes(d)) {
    seen.push(d);
    try { localStorage.setItem("ramen", JSON.stringify(seen)); } catch {}
  }
  wins.forEach((b, i) => b.classList.toggle("sel", i === d - 1));
  paintWins();
}
function paintWins() {
  const today = janDay();
  wins.forEach((b, i) => {
    const d = i + 1, ok = d <= today, s = ok && seen.includes(d);
    b.classList.toggle("can", ok); b.classList.toggle("seen", s);
    b.setAttribute("aria-label", `${d} januari, ${s ? "gelezen" : ok ? "open" : "nog dicht"}`);
  });
}

/* ── Marokko ── */
const ideas = [
 "Aankomen, koffers neer, en meteen op zoek naar de eerste muntthee.",
 "Verdwalen in de souk. Expres, en zonder kaart.",
 "Tajine eten en stiekem uitzoeken hoe ze die thuis nooit zo krijgen.",
 "Een ochtend in de hammam. Daarna doen we helemaal niets.",
 "Een dakterras zoeken en kijken hoe de zon achter de stad zakt.",
 "Cadeautjes kopen, afdingen, en dan toch te veel betalen.",
 "Nog één ontbijt in de zon. Dan naar huis, met zand in onze schoenen."
];
const gates = ideas.map((text, i) => {
  const b = $("gates").appendChild(document.createElement("button")), d = 25 + i;
  b.setAttribute("aria-label", `${d} januari`);
  b.innerHTML = `<svg viewBox="0 0 60 130" preserveAspectRatio="none"><path class="frame" d="M0 130V0H60V130z"/><path class="leaf" d="M10 130V62C2 48 6 22 30 9C54 22 58 48 50 62V130z"/></svg><b>${d}</b>`;
  b.onclick = () => { gates.forEach(g => g.classList.toggle("sel", g === b)); $("idea").textContent = `${d} januari. ${text}`; };
  return b;
});

/* ── Tijd ── */
let phase = "", lastTen = 0, lastDay = null;
function tick() {
  const t = now(), left = MIDNIGHT - t, s = Math.ceil(left / 1000);
  const p = left > 0 ? "voor" : "na";
  if (p !== phase) {
    const live = phase === "voor"; phase = p;
    const after = p === "na";
    $("h0").textContent = after ? `Gelukkig Nieuwjaar, ${C.naam}!` : `Dag ${C.naam},`;
    $("p0").textContent = after ? C.bericht : "2026 is bijna op. Om middernacht begint er een nieuw jaar, en we weten al waar het ons naartoe brengt.";
    $("van").textContent = C.van; $("van").hidden = !after || !C.van;
    $("clock").hidden = after; $("more").hidden = !after; $("letter").classList.toggle("locked", !after); if (after) $("wait").textContent = "";
    if (after) { $("ten").className = ""; show(live ? 26 : 6); }
  }
  if (left > 0) {
    set("ch", pad(Math.floor(s / 3600))); set("cm", pad(Math.floor(s / 60) % 60)); set("cs", pad(s % 60));
    if (s <= 10 && s !== lastTen) {
      lastTen = s; sc.scrollTo({ left: 0, behavior: "instant" }); $("ten").className = "on"; $("ten").innerHTML = `<span>${s}</span>`;
    }
  }
  const today = janDay();
  if (today !== lastDay) {
    lastDay = today; paintWins();
    if (!document.querySelector(".row .sel")) $("note").textContent = today < 1
      ? "In januari gaat er elke dag één raam open. Achter de deur, op 25 januari, begint onze reis."
      : today < 25 ? `Het raam van ${today} januari is open. Tik erop.` : "Alle ramen zijn open, en de deur ook.";
    plane();
  }
  const togo = LEAVE - t, m = Math.ceil(togo / 6e4);
  $("trip").hidden = togo <= 0;
  if (togo > 0) {
    set("h2", "Op 25 januari vertrekken we"); set("p2", "Weg van de trapgevels en de regen, over de zee, naar het zuiden. Elke dag vliegt het vliegtuig een stukje verder.");
    const days = Math.floor(m / 1440);
    set("td", days); set("tdl", days === 1 ? "dag" : "dagen"); set("th", pad(Math.floor(m / 60) % 24)); set("tm", pad(m % 60));
  } else if (t < BACK) { set("h2", "We zijn weg!"); set("p2", "Het vliegtuig is er. Nu wij nog, met een glas muntthee in de zon."); }
  else { set("h2", "Weer thuis"); set("p2", "Zeven dagen Marokko zitten erop. Waar gaan we nu naartoe?"); }
}
$("idea").textContent = "Van 25 tot 31 januari 2027. Ook hier hebben de muren trapjes, net als thuis. Tik op een poort voor een idee.";

/* ── Landschap: één doorlopende tekening van België naar Marokko ── */
let arc = null;
function draw() {
  const W = $("scroller").clientWidth, H = $("scroller").clientHeight, X = 4 * W, o = [];
  let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const world = $("world"); world.setAttribute("viewBox", `0 0 ${X} ${H}`);
  const poly = (pts, f) => o.push(`<path fill="${f}" d="M${pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L")}z"/>`);
  for (let i = 0; i < W / 5; i++) { const x = R() * 2.1 * W; o.push(`<circle cx="${x}" cy="${R() * H * .65}" r="${.6 + R() * 1.1}" fill="#fff" opacity="${(.25 + R() * .6) * (x > 1.5 * W ? .4 : 1)}"/>`); }
  const gable = (x, w, h, f, lit) => {
    const st = w * .13, sh = w * .17, y = H - h, a = [[x, H]], b = [];
    for (let k = 0; k < 4; k++) { const yy = y + (3 - k) * sh; a.push([x + k * st, yy + (k ? sh : 0)], [x + k * st, yy]); b.unshift([x + w - k * st, yy], [x + w - k * st, yy + (k ? sh : 0)]); }
    poly([...a, ...b, [x + w, H]], f);
    const c = w * .15;
    for (let yy = y + sh * 1.6; yy < H - c; yy += c * 2.1) {
      const cols = yy < y + sh * 3.2 ? [.5] : [.24, .5, .76];
      cols.forEach(q => o.push(`<rect x="${x + w * q - c / 2}" y="${yy}" width="${c}" height="${c * 1.3}" rx="1.5" fill="${R() < lit ? "#ffc13b" : "#1a2064"}"/>`));
    }
  };
  // achterste en voorste rij gevels
  const U = Math.min(W * .2, H * .15, 130);
  for (let x = -20; x < 1.75 * W;) { const w = U * (.7 + R() * .35); gable(x, w, H * (.25 + R() * .09), "#2c3283", .25); x += w; }
  for (let x = -10; x < 1.8 * W;) { const w = U * (.8 + R() * .45); gable(x, w, H * (.13 + R() * .1), ["#46409c", "#573f96", "#3a3f9e"][R() * 3 | 0], .6); x += w * 1.01; }
  // zee
  const sea = H * .9;
  o.push(`<rect x="${1.8 * W}" y="${sea}" width="${1.1 * W}" height="${H}" fill="#2b57b8"/>`);
  for (let i = 0; i < 9; i++) { const x = (2.05 + R() * .6) * W, y = sea + H * (.02 + R() * .07); o.push(`<path d="M${x} ${y}q8 -6 16 0t16 0" fill="none" stroke="#a9c4f5" stroke-width="2" stroke-linecap="round"/>`); }
  const hw = U * .95; gable(2.05 * W, hw, H * .2, "#a83a4c", .8);
  o.push(`<rect x="${1.8 * W}" y="${H * .97}" width="${.42 * W}" height="${H * .03}" fill="#2c3283"/>`);
  // Atlas met sneeuw
  const base = H, peak = (x, h, w) => { poly([[x - w, base], [x, base - h], [x + w, base]], "#8d5bb0"); const k = .24; poly([[x - w * k, base - h * (1 - k)], [x, base - h], [x + w * k, base - h * (1 - k)], [x + w * k * .4, base - h * (1 - k * .75)], [x, base - h * (1 - k * 1.25)], [x - w * k * .45, base - h * (1 - k * .8)]], "#fff7f2"); };
  [[3.12, .44], [3.42, .5], [3.7, .46], [3.95, .5]].forEach(([x, h]) => peak(x * W, H * h, Math.max(W * .2, H * .28)));
  // woestijn en minaret
  o.push(`<path fill="#f0a24a" d="M${2.6 * W} ${H}Q${2.8 * W} ${H * .86} ${3 * W} ${H * .9}T${4 * W} ${H * .85}V${H}z"/>`);
  const mw = U * .42, mx = 2.86 * W, my = H * .72;
  o.push(`<g fill="#e98a86"><rect x="${mx - mw / 2}" y="${my}" width="${mw}" height="${H - my}"/><rect x="${mx - mw * .28}" y="${my - mw * .7}" width="${mw * .56}" height="${mw * .75}"/></g><circle cx="${mx}" cy="${my - mw * .85}" r="${mw * .24}" fill="#ffc13b"/><path d="M${mx - mw * .18} ${my + mw * 1.3}v${-mw * .5}a${mw * .18} ${mw * .22} 0 0 1 ${mw * .36} 0v${mw * .5}z" fill="#3436c4"/>`);
  // route van gevel naar minaret
  arc = { a: [2.05 * W + hw / 2, H * .77], c: [2.46 * W, H * (W > H && H > 500 ? .58 : .5)], b: [mx, my - mw * 1.5], s: Math.min(1.5, Math.max(1, W / 700)) };
  o.push(`<path d="M${arc.a}Q${arc.c} ${arc.b}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/><g id="plane"><path fill="#fff" stroke="#141c58" stroke-width="1.2" stroke-linejoin="round" d="M24 0C24-3 19-4 15-4H6L-4-18H-9L-4-4H-13L-18-10H-22L-19 0L-22 10H-18L-13 4H-4L-9 18H-4L6 4H15C19 4 24 3 24 0z"/></g>`);
  world.innerHTML = o.join(""); plane();
}
function plane() {
  const g = $("plane"); if (!g || !arc) return;
  const t = Math.min(1, Math.max(0, (now() - MIDNIGHT) / (LEAVE - MIDNIGHT))) * .84 + .08, { a, b, c, s } = arc;
  const p = i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i], d = i => 2 * (1 - t) * (c[i] - a[i]) + 2 * t * (b[i] - c[i]);
  g.setAttribute("transform", `translate(${p(0)} ${p(1)}) rotate(${Math.atan2(d(1), d(0)) * 180 / Math.PI}) scale(${s})`);
}

/* ── Lucht en navigatie ── */
const skies = [["141c58", "3a3aa0"], ["1d2670", "7a4fa3"], ["2c4bb0", "f7a98f"], ["ffc64a", "ffe0a3"]].map(p => p.map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16))));
const sc = $("scroller"), tabs = [...document.querySelectorAll("nav button")];
let cur = 0;
function sky() {
  const p = Math.min(3, Math.max(0, sc.scrollLeft / sc.clientWidth)), i = Math.min(2, Math.floor(p)), f = p - i;
  const mix = k => `rgb(${skies[i][k].map((v, j) => Math.round(v + (skies[i + 1][k][j] - v) * f))})`;
  $("sky").style.background = `linear-gradient(${mix(0)} 45%,${mix(1)})`;
  cur = Math.round(p);
  tabs.forEach((b, k) => k === cur ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
}
function go(i) { sc.scrollTo({ left: i * sc.clientWidth, behavior: calm ? "auto" : "smooth" }); }
sc.addEventListener("scroll", () => requestAnimationFrame(sky), { passive: true });
tabs.forEach(b => b.onclick = () => go(+b.dataset.go));
addEventListener("keydown", e => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(Math.min(3, Math.max(0, cur + (e.key === "ArrowRight" ? 1 : -1)))); }
});
let page = 0;
addEventListener("resize", () => { page = cur; draw(); resizeFire(); sc.scrollLeft = page * sc.clientWidth; sky(); });

/* ── Vuurwerk ── */
const cv = $("fire"), cx = cv.getContext("2d"), cols = ["#ffc13b", "#ff8f8a", "#fff7f2", "#8fa2ff", "#63d8b8"];
let bits = [], queue = 0, next = 0, run = false, prev = 0;
function resizeFire() { const r = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
function burst(x, y) {
  const col = cols[Math.random() * cols.length | 0], v = Math.min(innerWidth, innerHeight) * (.25 + Math.random() * .2);
  for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, q = v * (i % 3 ? 1 : .55) * (.85 + Math.random() * .2); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, l: 1, d: .45 + Math.random() * .3, col }); }
}
function show(k) {
  if (calm) return;
  queue += k; if (!run) { run = true; prev = performance.now(); next = 0; requestAnimationFrame(frame); }
}
function frame(t) {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t; next -= dt;
  if (queue > 0 && next <= 0) { queue--; next = .2 + Math.random() * .4; burst(innerWidth * (.12 + Math.random() * .76), innerHeight * (.12 + Math.random() * .5)); }
  cx.clearRect(0, 0, innerWidth, innerHeight); cx.lineCap = "round"; cx.lineWidth = 2.2;
  bits = bits.filter(b => (b.l -= b.d * dt) > 0);
  for (const b of bits) {
    const k = Math.exp(-1.7 * dt); b.vx *= k; b.vy = b.vy * k + 55 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    cx.globalAlpha = Math.min(1, b.l * 1.6); cx.strokeStyle = b.col; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - b.vx * .05, b.y - b.vy * .05); cx.stroke();
  }
  cx.globalAlpha = 1;
  if (queue > 0 || bits.length) requestAnimationFrame(frame); else { run = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}
$("more").onclick = () => show(5);
if (calm) $("more").style.display = "none";

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
resizeFire(); draw(); tick(); setInterval(tick, 200);
const h = +location.hash.slice(1); if (h > 0 && h < 4) sc.scrollLeft = h * sc.clientWidth;
sky();
})();
