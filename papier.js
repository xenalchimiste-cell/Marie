// Dessine la lettre sur une feuille A4, comme écrite au stylo.
(async () => {
  const C = window.CONFIG, W = 1654, H = 2339, L = 232, R = 120, TOP = 190;
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), save = document.getElementById("save");
  cv.width = W; cv.height = H;
  let seed = 23; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, j = a => (r() - .5) * 2 * a;
  try { await document.fonts.load("500 80px Caveat", "Marie"); await document.fonts.load("700 80px Caveat", "Marie"); } catch {}

  // La taille s'adapte pour que toute la lettre tienne sur une page
  const blocks = C.brief.map(t => [t, 500]); blocks.push([C.slot, 700]); if (C.van) blocks.push([C.van, 700]);
  let size = 82, step, lines;
  const wrap = () => { step = size * 1.02; lines = []; blocks.forEach(([t, w], n) => {
    c.font = `${w} ${size}px Caveat, cursive`; let row = [], x = n < C.brief.length ? size : 0; const sp = size * .24;
    if (n === C.brief.length) lines.push(null);
    for (const word of t.split(/\s+/)) { const ww = c.measureText(word).width; if (row.length && x + ww > W - L - R) { lines.push([row, w]); row = []; x = 0; } row.push([word, x]); x += ww + sp; }
    lines.push([row, w]); }); };
  do { size -= 1; wrap(); } while (TOP + lines.length * step > H - 170 && size > 26);

  // papier
  c.fillStyle = "#fdfcf7"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(90,80,60,${r() * .06})`; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
  c.strokeStyle = "rgba(90,130,200,.33)"; c.lineWidth = 2;
  for (let y = TOP; y < H - 60; y += step) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.strokeStyle = "rgba(220,80,90,.45)"; c.beginPath(); c.moveTo(L - 40, 0); c.lineTo(L - 40, H); c.stroke();
  for (const y of [H / 3, H * 2 / 3]) {            // deux plis
    const g = c.createLinearGradient(0, y - 26, 0, y + 26);
    g.addColorStop(0, "rgba(70,60,40,0)"); g.addColorStop(.49, "rgba(70,60,40,.10)"); g.addColorStop(.51, "rgba(255,255,255,.7)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, y - 26, W, 52);
  }

  let y = TOP;
  for (const line of lines) {
    if (line) {
      const [row, w] = line, x0 = L + j(9), tilt = j(.0035);
      for (const [word, x] of row) {
        c.save(); c.translate(x0 + x + j(2), y - step * .12 + x * tilt + j(3.2)); c.rotate(j(.013)); c.scale(1 + j(.02), 1 + j(.035));
        c.font = `${w} ${size}px Caveat, cursive`; c.fillStyle = `rgba(27,42,128,${.84 + r() * .16})`;
        let cx = 0; for (let i = 0; i < word.length; i++) { c.fillText(word[i], cx + 0, j(1.6)); cx = c.measureText(word.slice(0, i + 1)).width; }
        c.restore();
      }
    }
    y += step;
  }
  // un petit cœur au stylo
  const hx = L + 40, hy = Math.min(y + 5, H - 100);
  c.strokeStyle = "rgba(27,42,128,.9)"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath();
  c.moveTo(hx + 3, hy + 58); c.bezierCurveTo(hx - 62, hy + 8, hx - 34, hy - 38, hx + 1, hy - 4); c.bezierCurveTo(hx + 30, hy - 44, hx + 70, hy + 4, hx - 4, hy + 63); c.stroke();

  const blob = await new Promise(ok => cv.toBlob(ok, "image/png"));
  save.href = URL.createObjectURL(blob);
  save.download = `brief-voor-${C.naam.toLowerCase()}.png`;
  // iPhone : le menu de partage permet « Bewaar afbeelding » ; ailleurs, téléchargement direct
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const file = new File([blob], save.download, { type: "image/png" });
  if (ios && navigator.canShare && navigator.canShare({ files: [file] }))
    save.onclick = e => { e.preventDefault(); navigator.share({ files: [file] }).catch(() => {}); };
})();
