// Funkenflug: kleine Physik mit Schwerkraft, Luftwiderstand und Abprallen an den Buchstaben der Überschrift.
// Läuft nur, solange die Fläche sichtbar ist. "Bewegung anhalten" und reduzierte Bewegung schalten alles ab.
const AKI = window.AKI = { aus: matchMedia("(prefers-reduced-motion:reduce)").matches, aktiv: new Set() };
(() => {
  const FARBE = [[255, 255, 246], [255, 232, 170], [255, 186, 84], [255, 122, 26], [196, 54, 10]];
  const farbe = (a) => { const i = Math.min(3.999, a * 4), k = i | 0, f = i - k, p = FARBE[k], q = FARBE[k + 1];
    return `rgb(${p.map((v, j) => Math.round(v + (q[j] - v) * f))})`; };

  AKI.Funken = class {
    constructor(canvas) { this.c = canvas; this.x = canvas.getContext("2d"); this.p = []; this.maske = null; this.mass(); }
    mass() {
      const r = this.c.getBoundingClientRect(), d = Math.min(1.75, devicePixelRatio || 1);
      this.w = r.width; this.h = r.height; this.d = d; this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d);
    }
    wurf(x, y, n, kraft = 1, richtung = -1.2, streu = 2.6) {
      for (let i = 0; i < n; i++) {
        const w = richtung + (Math.random() - .5) * streu, v = (120 + Math.pow(Math.random(), 2.2) * 820) * kraft;
        this.p.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, a: 0, l: .35 + Math.random() * 1.25, b: .9 + Math.random() * 1.9, s: 0 });
      }
      if (this.p.length > 900) this.p.splice(0, this.p.length - 900);
    }
    trifft(x, y) {
      const m = this.maske; if (!m) return false;
      const i = (x - m.x) | 0, j = (y - m.y) | 0;
      return i >= 0 && j >= 0 && i < m.w && j < m.h && m.d[(j * m.w + i) * 4 + 3] > 120;
    }
    schritt(dt) {
      const x = this.x; x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, this.w, this.h);
      x.globalCompositeOperation = "lighter"; x.lineCap = "round";
      this.p = this.p.filter((p) => {
        p.a += dt; if (p.a > p.l || p.y > this.h + 30) return false;
        const z = Math.exp(-1.5 * dt); p.vx *= z; p.vy = p.vy * z + 980 * dt;
        let nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
        if (p.vy > 0 && p.s < 4 && this.trifft(nx, ny) && !this.trifft(p.x, p.y)) {
          p.vy *= -(.28 + Math.random() * .3); p.vx = p.vx * .7 + (Math.random() - .5) * 190; p.s++; ny = p.y - 1;
          if (p.s === 1 && Math.random() < .3 && this.p.length < 800) this.neu.push({ x: nx, y: ny, vx: p.vx + (Math.random() - .5) * 260, vy: p.vy * .9, a: p.l * .4, l: p.l, b: p.b * .6, s: 2 });
        }
        const f = p.a / p.l, vl = Math.hypot(p.vx, p.vy), len = Math.min(34, vl * .028) + 1;
        x.strokeStyle = farbe(f); x.globalAlpha = 1 - f * f * f; x.lineWidth = p.b * (1 - f * .5);
        x.beginPath(); x.moveTo(nx, ny); x.lineTo(nx - p.vx / (vl || 1) * len, ny - p.vy / (vl || 1) * len); x.stroke();
        p.x = nx; p.y = ny; return true;
      });
      if (this.neu.length) { this.p.push(...this.neu); this.neu.length = 0; }
      x.globalAlpha = 1;
    }
    neu = [];
  };

  // gemeinsame Bildschleife
  let alt = 0;
  const lauf = (t) => { const dt = Math.min(.04, (t - alt) / 1000 || .016); alt = t;
    AKI.aktiv.forEach((f) => f(dt, t / 1000)); requestAnimationFrame(lauf); };
  requestAnimationFrame(lauf);
  AKI.sichtbar = (el, fn) => new IntersectionObserver((e) => e.forEach((i) => i.isIntersecting ? AKI.aktiv.add(fn) : AKI.aktiv.delete(fn)), { rootMargin: "40px" }).observe(el);

  // Foto mit Lichtbogen: data-x / data-y sitzen auf dem Schweißpunkt im Bild (0 bis 1)
  document.querySelectorAll("[data-bogen]").forEach((b) => {
    const img = b.querySelector("img"), c = document.createElement("canvas"); c.className = "funken"; c.setAttribute("aria-hidden", "true");
    b.append(c); const f = new AKI.Funken(c), [bx, by, st = 1] = b.dataset.bogen.split(",").map(Number);
    const titel = b.parentElement.querySelector("[data-prall]"); let px = 0, py = 0, licht = 0, warte = 0;
    const lage = () => {
      f.mass(); const r = img.getBoundingClientRect(), o = b.getBoundingClientRect(), nw = +img.getAttribute("width"), nh = +img.getAttribute("height");
      const bw = img.offsetWidth, bh = img.offsetHeight, s = Math.max(bw / nw, bh / nh), [ox, oy] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      px = r.left - o.left + (bw - nw * s) * ox + nw * s * bx; py = r.top - o.top + (bh - nh * s) * oy + nh * s * by;
      f.maske = null;
      if (titel) {
        const z = document.createElement("canvas"), tr = titel.getBoundingClientRect(), cs = getComputedStyle(titel);
        z.width = Math.ceil(tr.width); z.height = Math.ceil(tr.height); if (!z.width) return;
        const g = z.getContext("2d", { willReadFrequently: true }); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.textBaseline = "alphabetic";
        if ("letterSpacing" in g) g.letterSpacing = cs.letterSpacing;
        titel.querySelectorAll(".wort").forEach((w) => { const q = w.getBoundingClientRect(), m = g.measureText(w.textContent);
          g.fillText(w.textContent, q.left - tr.left, q.top - tr.top + (q.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); });
        f.maske = { x: tr.left - o.left, y: tr.top - o.top, w: z.width, h: z.height, d: g.getImageData(0, 0, z.width, z.height).data };
      }
    };
    const start = () => { lage(); new ResizeObserver(lage).observe(b); };
    document.fonts.ready.then(() => img.complete ? start() : img.addEventListener("load", start));
    AKI.sichtbar(b, (dt, t) => {
      if (AKI.aus) { if (f.p.length) { f.p = []; f.schritt(0); } return; }
      warte -= dt; if (warte < 0) { f.wurf(px, py, (14 + Math.random() * 26) * st, .85 + Math.random() * .5); warte = .03 + Math.random() * .09; if (Math.random() < .04) warte = .35; }
      f.schritt(dt);
      // ruhiges Atmen des Lichts, bewusst schwach und langsam (keine Blitze)
      licht += ((.2 + .1 * Math.sin(t * 5.1) * Math.sin(t * 2.3)) - licht) * .08;
      const x = f.x, r = Math.min(f.w, 900) * .17, g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(200,225,255,${licht})`); g.addColorStop(1, "rgba(20,70,255,0)"); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r);
      const k = r * (.2 + .1 * licht) * Math.sqrt(st), h = x.createRadialGradient(px, py, 0, px, py, k); h.addColorStop(0, "#fff"); h.addColorStop(.4, "rgba(235,245,255,.95)"); h.addColorStop(1, "rgba(60,140,255,0)"); x.fillStyle = h; x.fillRect(px - k, py - k, 2 * k, 2 * k);
    });
    b.parentElement.addEventListener("pointerdown", (e) => { if (AKI.aus || e.target.closest("a,button")) return; const o = b.getBoundingClientRect(); f.wurf(e.clientX - o.left, e.clientY - o.top, 90, 1); });
  });

  const knopf = document.querySelectorAll(".halt");
  const zeig = () => { knopf.forEach((k) => k.textContent = AKI.aus ? "Funken starten" : "Funken anhalten"); document.documentElement.classList.toggle("ruhe", AKI.aus); };
  knopf.forEach((k) => k.addEventListener("click", () => { AKI.aus = !AKI.aus; zeig(); })); zeig();
})();
