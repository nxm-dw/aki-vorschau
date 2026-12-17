// Schweißnaht, die beim Scrollen von Vorteil zu Vorteil wächst. Glüht vorn, kühlt hinten ab und hinterlässt Anlassfarben.
(() => {
  const b = document.querySelector(".naehte"); if (!b) return;
  const c = document.createElement("canvas"); c.className = "spur"; c.setAttribute("aria-hidden", "true"); b.prepend(c);
  const x = c.getContext("2d"), f = document.createElement("canvas"); f.className = "spur"; f.setAttribute("aria-hidden", "true"); b.prepend(f); const funken = new AKI.Funken(f);
  let pkt = [], W, H, d, weit = 0, gezeigt = -1, heiss = [], r = 13;
  const lage = () => {
    const q = b.getBoundingClientRect(); W = q.width; H = q.height; d = Math.min(1.5, devicePixelRatio || 1); c.width = W * d; c.height = H * d; funken.mass();
    const schmal = W < 800, li = [...b.querySelectorAll("li")].map((l) => { const z = l.getBoundingClientRect(); return { y: z.top - q.top + z.height / 2 }; });
    r = schmal ? 10 : 17; const mx = schmal ? 24 : W / 2, am = schmal ? 7 : Math.min(70, W * .045); pkt = []; let px = mx, py = 0, rest = 0;
    const bahn = (y) => { const a = li[0].y, e = li[1] ? li[1].y - li[0].y : 300; return mx + am * Math.cos((y - a) / e * Math.PI) * (schmal ? 1 : 1); };
    for (let y = 0; y < H; y += 1) { const nx = bahn(y), l = Math.hypot(nx - px, 1); rest += l; if (rest > r * .52) { const w = Math.atan2(1, nx - px); pkt.push([nx, y, w]); rest = 0; } px = nx; py = y; }
    heiss = new Float32Array(pkt.length); gezeigt = -1;
  };
  // Anlassfarben neben der Naht: blau, violett, strohgelb, in feinen Stufen
  const HOF = Array.from({ length: 14 }, (_, i) => { const t = i / 13, f = t < .5 ? [60 + 80 * t, 90 - 70 * t, 190 - 60 * t] : [100 + 190 * (t - .5), 55 + 150 * (t - .5), 160 - 230 * (t - .5)]; return [0, f.map(Math.round), t]; });
  const misch = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const ton = (h) => h > .7 ? misch([255, 176, 70], [255, 252, 235], (h - .7) / .3) : h > .4 ? misch([226, 84, 14], [255, 176, 70], (h - .4) / .3) : h > .12 ? misch([112, 26, 12], [226, 84, 14], (h - .12) / .28) : misch([92, 99, 110], [112, 26, 12], h / .12);
  // eine Schuppe: dunkle Kehle, gewölbter Rücken, Glanzkante
  const schuppe = ([px, py, w], h) => {
    x.save(); x.translate(px, py); x.rotate(w); const k = ton(h), rgb = (c) => `rgb(${c.map(Math.round)})`, kalt = 1 - h;
    x.fillStyle = rgb(misch(k, [4, 5, 8], .72 + .1 * kalt)); x.beginPath(); x.ellipse(0, 0, r * .9, r, 0, 0, 7); x.fill();
    const g = x.createLinearGradient(-r * .78, -r * .5, r * .1, r * .35); g.addColorStop(0, rgb(misch(k, [240, 246, 255], .15 + .6 * kalt))); g.addColorStop(.35, rgb(k)); g.addColorStop(1, rgb(misch(k, [6, 8, 12], .72)));
    x.fillStyle = g; x.beginPath(); x.ellipse(r * .13, 0, r * .86, r * .93, 0, 0, 7); x.fill(); x.restore();
  };
  const bild = (dt) => {
    const q = c.getBoundingClientRect(), mitte = innerHeight * .62 - q.top, zielY = AKI.aus ? H : Math.max(0, Math.min(H, mitte));
    const ziel = pkt.findIndex((p) => p[1] >= zielY), z = ziel < 0 ? pkt.length : ziel;
    const vorher = weit | 0; weit += (z - weit) * Math.min(1, dt * 7); if (Math.abs(z - weit) < .4) weit = z; const n = weit | 0;
    for (let i = vorher; i < n; i++) heiss[i] = 1;
    const warm = []; for (let i = 0; i < heiss.length; i++) if (heiss[i] > .004) { heiss[i] *= Math.exp(-dt / 1.1); warm.push(i); } else heiss[i] = 0;
    if (n === gezeigt && !warm.length && !funken.p.length) return; gezeigt = n;
    const oben = Math.max(0, -q.top - 60), unten = Math.min(H, oben + innerHeight + 160);
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, oben, W, unten - oben); x.lineJoin = "round";
    const sicht = pkt.slice(0, n).map((p, i) => [p, i]).filter(([p]) => p[1] > oben - 40 && p[1] < unten + 40);
    if (sicht.length > 1) for (const [, f2, t2] of HOF) { const b2 = r * (4.6 - 2.3 * t2); x.strokeStyle = `rgba(${f2},.085)`; x.lineWidth = b2; x.lineCap = "round"; x.beginPath(); sicht.forEach(([p], i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
    sicht.forEach(([p, i]) => schuppe(p, AKI.aus ? 0 : heiss[i]));
    const s = pkt[Math.max(0, n - 1)]; if (n > vorher && s && !AKI.aus) { funken.wurf(s[0], s[1], 5, .55, -1.57, 5); x.fillStyle = "#fff"; x.beginPath(); x.arc(s[0], s[1], r * .9, 0, 7); x.fill(); }
    funken.schritt(dt); b.querySelectorAll("li").forEach((l) => l.classList.toggle("da", AKI.aus || l.offsetTop + l.offsetHeight * .35 < (s ? s[1] : 0)));
  };
  document.fonts.ready.then(() => { lage(); new ResizeObserver(lage).observe(b); AKI.sichtbar(b, bild); });
})();
