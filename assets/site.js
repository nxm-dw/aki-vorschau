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

  // Jedes Verb tut einmal, was es sagt: beim Hereinscrollen und beim Darüberfahren
  const spiel = (v) => { if (AKI.aus) return; v.classList.remove("an"); void v.offsetWidth; v.classList.add("an"); };
  const io = new IntersectionObserver((e) => e.forEach((i) => { if (i.isIntersecting) { spiel(i.target); io.unobserve(i.target); } }), { rootMargin: "0px 0px -22% 0px" });
  document.querySelectorAll(".verb").forEach((v) => { io.observe(v); v.addEventListener("mouseenter", () => { if (!v.getAnimations({ subtree: true }).some((a) => a.playState === "running")) spiel(v); }); });

  // Typenschild kippt mit dem Mauszeiger, der Glanz wandert mit
  const s = document.querySelector(".schild"); if (s && matchMedia("(hover:hover)").matches) s.parentElement.addEventListener("pointermove", (e) => {
    if (AKI.aus) return; const r = s.parentElement.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    s.style.setProperty("--kx", `${(x - .5) * 9}deg`); s.style.setProperty("--ky", `${(.5 - y) * 7}deg`); s.style.setProperty("--gl", `${x * 100}%`);
  });
})();
