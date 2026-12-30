/* Yılbaşı görünümü: kar düğmesi, küreme aracı ve açılışta bir kez yağan kar. Görünümün kendisi yilbasi.css'te;
   açık/kapalı durumu sayfa çizilmeden main.html uygular (localStorage "izu-yilbasi": "0" = kapalı). */
(function () {
  "use strict";
  var kok = document.documentElement;
  var az = matchMedia("(prefers-reduced-motion: reduce)");
  function acikMi() { return kok.hasAttribute("data-yilbasi"); }

  // ---- Aç/kapa. main.html'deki izuYilbasi açık/koyu tercihini de saklayıp geri verir.
  var dugme = null;
  function yaz() {
    if (!dugme) return;
    dugme.setAttribute("aria-pressed", String(acikMi()));
    dugme.title = acikMi() ? "Yılbaşı görünümünü kapat" : "Yılbaşı görünümünü aç";
    dugme.setAttribute("aria-label", dugme.title);
  }
  function dugmeKur() {
    var h = document.querySelector(".md-header"), yer = h && (h.querySelector(".izu-hepsi") || h.querySelector(".izu-yuzde") || h.querySelector(".izu-goz"));
    if (!yer) return;
    dugme = document.createElement("button");
    dugme.type = "button"; dugme.className = "izu-kar-b lg-press";
    dugme.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      [0, 60, 120].map(function (d) { return '<g transform="rotate(' + d + ' 12 12)"><path d="M12 3v18M9.5 4.8 12 7.3l2.5-2.5M9.5 19.2 12 16.7l2.5 2.5"/></g>'; }).join("") +
      '<path class="cizik" d="M4 4l16 16"/></svg>';
    dugme.addEventListener("click", function () {
      if (window.izuYilbasi) window.izuYilbasi(!acikMi());
      if (acikMi()) yagdir();
    });
    yaz();
    yer.parentNode.insertBefore(dugme, yer);
  }
  // Başka sekmeden ya da geri tuşuyla değişince de düğme doğru görünsün; içindekiler paneli yeni yüksekliğe otursun
  new MutationObserver(function () { yaz(); dispatchEvent(new Event("resize")); }).observe(kok, { attributes: true, attributeFilter: ["data-yilbasi"] });

  // ---- Küreme aracı
  function aracKur() {
    var h = document.querySelector(".md-header");
    if (!h) return;
    var a = document.createElement("div");
    a.className = "izu-kar-arac"; a.setAttribute("aria-hidden", "true");
    a.innerHTML = '<svg viewBox="0 0 40 20" width="40" height="20">' +
      '<path class="kasa" d="M2 8.5h11V16H2z"/><path class="kasa-ust" d="M2.8 8.5c1.2-2 3-1.6 4-2.4 1.2-.6 3 .4 5 2.4z"/>' +
      '<path class="kabin" d="M14 4.5h7.2l2.3 5.2 4 1.3V16H14z"/><path class="cam" d="M15.8 6.2h4.3l1.7 3.9h-6z"/>' +
      '<path class="sasi" d="M2 15.2h26v1.3H2z"/><path class="kol" d="M27 14.5h4"/><path class="bicak" d="M32.8 9.5c-2.6 3-2.6 7 .6 10"/></svg>' +
      '<i class="teker"></i><i class="teker"></i><i class="yigin"></i><i class="lamba"></i>';
    h.appendChild(a);
  }

  // ---- Açılıştaki ders çubuğu yatay kaydığı için taşanı keser; karı kardeş bir katmanda durur
  function dersKari() {
    var ov = document.getElementById("izu-intro"), c = ov && ov.querySelector(".izu-dersler");
    if (!c) return;
    var k = document.createElement("span");
    k.className = "izu-ders-kar"; k.setAttribute("aria-hidden", "true");
    ov.appendChild(k);
    function yer() {
      if (ov.hidden) return;
      var r = c.getBoundingClientRect();
      k.style.left = r.left + 22 + "px"; k.style.width = r.width - 44 + "px"; k.style.top = r.top - 16 + "px";
    }
    requestAnimationFrame(yer);
    addEventListener("resize", yer);
    new MutationObserver(function () { k.style.opacity = c.style.opacity; }).observe(c, { attributes: true, attributeFilter: ["style"] });
  }

  // ---- Yağış: oturumda bir kez, 9 sn + 3 sn seyrelme; sonra tuval silinir. Tuval 1x (tane zaten yumuşak).
  var yagiyor = false, SURE = 9000;
  function yagdir() {
    if (az.matches || yagiyor || !acikMi()) return;
    var tuval = document.createElement("canvas"), c = tuval.getContext("2d"), W, H;
    tuval.className = "izu-kar-yagis"; tuval.setAttribute("aria-hidden", "true");
    document.body.appendChild(tuval);
    function boyut() { W = tuval.width = innerWidth; H = tuval.height = innerHeight; }
    boyut(); addEventListener("resize", boyut);
    function kalip(koyu) {
      var t = document.createElement("canvas"), g = t.getContext("2d"), d = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      var kar = koyu ? "238,242,246," : "255,255,255,", kenar = koyu ? kar : "176,190,205,";
      t.width = t.height = 32;
      d.addColorStop(0, "rgba(" + kar + "1)"); d.addColorStop(0.45, "rgba(" + kar + "0.92)");
      d.addColorStop(0.62, "rgba(" + kenar + "0.41)"); d.addColorStop(1, "rgba(" + kenar + "0)");
      g.fillStyle = d; g.fillRect(0, 0, 32, 32);
      return t;
    }
    var acikTane = kalip(false), koyuTane = kalip(true), tane = [], i, z;
    for (i = Math.round(Math.min(64, 24 + W * H / 20000)); i--;) {
      z = Math.random(); // derinlik: uzak tane küçük, yavaş, soluk
      tane.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.9, b: (1 + z * z * 2.6) * 3.4, v: 34 + z * 52, s: 8 + Math.random() * 18, f: Math.random() * 6.28, w: 0.35 + Math.random() * 0.5, o: 0.5 + z * 0.5 });
    }
    yagiyor = true;
    var gecen = 0, once = 0;
    function bitir() { tuval.remove(); removeEventListener("resize", boyut); yagiyor = false; }
    requestAnimationFrame(function adim(t) {
      var dt = once ? Math.min(50, t - once) : 0; once = t; gecen += dt; // sekme arkadayken zaman işlemez
      var kalan = 1 - Math.max(0, gecen - SURE) / 3000;
      if (kalan <= 0 || !acikMi()) { bitir(); return; }
      var resim = kok.dataset.mode === "dark" ? koyuTane : acikTane;
      c.clearRect(0, 0, W, H);
      for (var j = 0; j < tane.length; j++) {
        var k = tane[j];
        k.y += k.v * dt / 1000;
        if (k.y > H + 8) { k.y = -8; k.x = Math.random() * W; }
        c.globalAlpha = k.o * kalan;
        c.drawImage(resim, k.x + Math.sin(gecen / 1000 * k.w + k.f) * k.s - k.b / 2, k.y - k.b / 2, k.b, k.b);
      }
      requestAnimationFrame(adim);
    });
  }

  function basla() {
    aracKur(); dugmeKur(); dersKari();
    var gordu = false, n = performance.getEntriesByType("navigation")[0];
    try { gordu = sessionStorage.getItem("izu-kar") === "1"; sessionStorage.setItem("izu-kar", "1"); } catch (e) {}
    if (!gordu || (n && n.type === "reload")) yagdir();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
