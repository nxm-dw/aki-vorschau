// Menü, Bewerbungs-Funnel (lädt erst nach dem Klick), Verben, Typenschild
(() => {
  const menue = document.getElementById("menue"), auf = document.querySelector(".mk");
  auf.addEventListener("click", () => menue.showModal());
  menue.querySelector(".zu").addEventListener("click", () => menue.close());
  menue.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => menue.close()));
  const fd = document.getElementById("funnel"), rahmen = fd.querySelector("iframe");
  document.querySelectorAll("[data-funnel]").forEach((a) => a.addEventListener("click", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    if (!rahmen.src) rahmen.src = a.href;
    if (menue.open) menue.close();
    fd.showModal(); document.documentElement.style.overflow = "hidden";
  }));
  fd.querySelector(".zu").addEventListener("click", () => fd.close());
  fd.addEventListener("click", (ev) => { if (ev.target === fd) fd.close(); });
  fd.addEventListener("close", () => { document.documentElement.style.overflow = ""; });

  const kopf = document.querySelector(".kopf"), k = () => kopf.classList.toggle("klein-kopf", scrollY > 60); addEventListener("scroll", k, { passive: true }); k();

  // Bewerben-Leiste am Handy: erst nach dem Einstieg, weg sobald der Bewerbungsblock da ist
  const leiste = document.querySelector(".leiste"), block = document.querySelector(".los");
  if (leiste) { const z = () => leiste.classList.toggle("da", scrollY > innerHeight * .8 && block.getBoundingClientRect().top > innerHeight * .8); addEventListener("scroll", z, { passive: true }); z(); }

  // Schilder kippen leicht mit dem Mauszeiger, der Glanz wandert mit
  if (matchMedia("(hover:hover)").matches) document.querySelectorAll(".tafel:not(.art,.verb,.vorteilsschilder *)").forEach((s) => {
    s.addEventListener("pointermove", (e) => { if (AKI.aus) return; const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, g = Math.min(1, 420 / r.width);
      s.style.setProperty("--kx", `${(x - .5) * 9 * (.5 + g / 2)}deg`); s.style.setProperty("--ky", `${(.5 - y) * 8}deg`); s.style.setProperty("--gl", `${x * 100}%`); });
    s.addEventListener("pointerleave", () => ["--kx", "--ky", "--gl"].forEach((v) => s.style.removeProperty(v)));
  });
})();
