/* Sıvı cam etkileşimleri: basınca esneme, imleç ışığı, dizinde kayan mercek,
   tıklanan satırın sayfaya dönüşmesi ve tema değişiminde daire açılış. */
(function () {
  "use strict";
  var az = window.matchMedia("(prefers-reduced-motion: reduce)");
  var YAY = (window.CSS && CSS.supports && CSS.supports("transition-timing-function", "linear(0, 1)"))
    ? "linear(0, 0.4 9%, 0.84 19%, 1.04 29%, 1.06 35%, 1.02 47%, 0.995 62%, 1)"
    : "cubic-bezier(0.34, 1.4, 0.64, 1)";
  var BASILACAK = [
    ".md-header__button", ".md-search__form", ".md-top", ".md-footer__link",
    ".izu-satir", ".izu-gec", ".izu-ipucu", ".md-nav__link"
  ].join(",");

  function hazirla() {
    document.querySelectorAll(BASILACAK).forEach(function (el) { el.classList.add("lg-press"); });
    document.querySelectorAll(".md-top, .izu-mercek").forEach(function (el) { el.classList.add("lg"); });
    dizin();
  }

  // ---- İmlecin altında ışık ----
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest && e.target.closest(".lg");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--lx", (e.clientX - r.left) + "px");
    el.style.setProperty("--ly", (e.clientY - r.top) + "px");
  }, { passive: true });

  // ---- Basınca sıvı gibi esneme ----
  document.addEventListener("pointerdown", function (e) {
    if (az.matches || e.button > 0) return;
    var el = e.target.closest && e.target.closest(".lg-press");
    if (!el || !el.animate) return;
    var kucuk = el.classList.contains("izu-satir") ? 0.985 : 0.93;
    var bas = el.animate([{ transform: "scale(1)" }, { transform: "scale(" + kucuk + ")" }],
      { duration: 140, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
    function birak() {
      window.removeEventListener("pointerup", birak);
      window.removeEventListener("pointercancel", birak);
      el.animate([{ transform: "scale(" + kucuk + ")" }, { transform: "scale(1)" }],
        { duration: 560, easing: YAY });
      bas.cancel();
    }
    window.addEventListener("pointerup", birak);
    window.addEventListener("pointercancel", birak);
  }, { passive: true });

  // ---- Ana sayfa dizini: satırdan satıra kayan cam mercek ----
  function dizin() {
    var liste = document.querySelector(".izu-dizin");
    if (!liste || liste.dataset.hazir) return;
    liste.dataset.hazir = "1";
    var mercek = document.createElement("span");
    mercek.className = "izu-mercek lg";
    mercek.setAttribute("aria-hidden", "true");
    liste.prepend(mercek);
    function git(satir) {
      mercek.style.setProperty("--my", satir.offsetTop + "px");
      liste.classList.add("mercekli");
    }
    liste.addEventListener("pointerover", function (e) {
      var s = e.target.closest(".izu-satir");
      if (s) git(s);
    });
    liste.addEventListener("pointerleave", function () { liste.classList.remove("mercekli"); });
    liste.addEventListener("focusin", function (e) {
      var s = e.target.closest(".izu-satir");
      if (s) git(s);
    });
    liste.addEventListener("focusout", function () { liste.classList.remove("mercekli"); });
  }

  // ---- Tıklanan satır büyüyüp sayfaya dönüşür ----
  var morf = null;
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest("a.izu-satir");
    if (!s || az.matches || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = s.getBoundingClientRect();
    var hedef = document.querySelector(".md-main__inner") || document.body;
    var b = hedef.getBoundingClientRect();
    var top = Math.max(b.top, 72), sol = b.left + 8, gen = b.width - 16, yuk = window.innerHeight - top - 16;
    if (morf) morf.remove();
    morf = document.createElement("div");
    morf.className = "izu-morf lg";
    morf.style.cssText = "left:" + sol + "px;top:" + top + "px;width:" + gen + "px;height:" + yuk + "px";
    document.body.appendChild(morf);
    var sx = a.width / gen, sy = a.height / yuk;
    morf.animate([
      { transform: "translate(" + (a.left - sol) + "px," + (a.top - top) + "px) scale(" + sx + "," + sy + ")", opacity: 0.9 },
      { transform: "none", opacity: 1 }
    ], { duration: 460, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
    var m = morf;
    setTimeout(function () { kaybol(m); }, 2500); // yedek: sayfa değişmezse
  });
  function kaybol(m) {
    if (!m || !m.isConnected) return;
    var an = m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
    an.onfinish = function () { m.remove(); };
  }

  // Tarayıcının geri tuşu sayfayı önbellekten (bfcache) geri getirince cam katman ekranda donup
  // kalmasın: sayfadan çıkarken ve geri dönünce anında kaldır.
  function morfSil() { if (morf) { morf.remove(); morf = null; } }
  window.addEventListener("pagehide", morfSil);
  window.addEventListener("pageshow", function (e) { if (e.persisted) morfSil(); });

  // ---- Tema değişimi: tıklanan düğmeden yayılan daire ----
  document.addEventListener("click", function (e) {
    var l = e.target.closest && e.target.closest('[data-md-component="palette"] label');
    if (!l || !document.startViewTransition || az.matches || l.dataset.gecis) return;
    var girdi = document.getElementById(l.htmlFor);
    if (!girdi) return;
    e.preventDefault();
    e.stopPropagation();
    var r = l.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var kok = document.documentElement;
    kok.style.setProperty("--vx", x + "px");
    kok.style.setProperty("--vy", y + "px");
    kok.style.setProperty("--vr", Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + "px");
    kok.classList.add("izu-tema-gecis");
    var g = document.startViewTransition(function () {
      l.dataset.gecis = "1";
      l.click();
      delete l.dataset.gecis;
    });
    g.finished.finally(function () { kok.classList.remove("izu-tema-gecis"); });
  }, true);

  // Material anında gezinme: her yeni sayfada yeniden hazırla
  if (window.document$ && window.document$.subscribe) {
    window.document$.subscribe(function () { hazirla(); kaybol(morf); });
  } else {
    hazirla();
  }
})();
