// AKI: Menü und Bewerbungs-Funnel. Der Funnel lädt erst nach dem Klick, vorher gibt es keinen Fremdaufruf.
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
    fd.showModal();
    document.documentElement.style.overflow = "hidden";
  }));
  fd.querySelector(".zu").addEventListener("click", () => fd.close());
  fd.addEventListener("click", (ev) => { if (ev.target === fd) fd.close(); });
  fd.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
})();
