/* İZÜ Hukuk Notları — açılış animasyonu.
   Kalem sayfaya girer, kaydırdıkça "İZÜ Hukuk Notları" yazısını çizer,
   sonra yazının içinden geçilerek siteye girilir. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (!root.classList.contains("izu-intro-on")) return;

  var YAZI = {"w":9423,"h":4260,"g":[["M418.7 66.5V1556.5H111.3V66.5Z","M264.5 -66.1Q191.6 -66.1 143.9 -111Q96.1 -156 96.1 -223.5Q96.1 -291.1 143.9 -335.6Q191.6 -380.2 264 -380.2Q337.1 -380.2 385 -335.7Q432.8 -291.2 432.8 -223.1Q432.8 -155.7 384.9 -110.9Q337 -66.1 264.5 -66.1Z"],["M532.5 1556.5V1318.1L1191.6 508.2Q1249.9 437.4 1311.6 367.2Q1373.3 297 1437.4 226.2L1473.3 330.2Q1379.1 330.2 1284.5 330.2Q1189.9 330.2 1095.1 330.2H554.8V66.5H1717.4V304.9L1069.9 1106.2Q1010.2 1179.2 947.5 1251.8Q884.7 1324.3 819 1397.3L783 1292.8Q876.9 1292.8 970.8 1292.8Q1064.8 1292.8 1158.6 1292.8H1724.3V1556.5Z"],["M2447.7 1580.5Q2262.1 1580.5 2124.2 1511.7Q1986.3 1443 1910.3 1320.6Q1834.2 1198.2 1834.2 1037.5V66.5H2135.2V1012.7Q2135.2 1100.1 2174 1168.1Q2212.8 1236.1 2283 1275.2Q2353.2 1314.2 2448.1 1314.2Q2543 1314.2 2613 1275.2Q2683 1236.2 2721.6 1168.4Q2760.2 1100.7 2760.2 1012.7V66.5H3061.2V1037.4Q3061.2 1198.6 2985.2 1321Q2909.3 1443.4 2771.5 1511.9Q2633.6 1580.5 2447.7 1580.5Z","M2670.3 -69.3Q2600.6 -69.3 2554.4 -113.9Q2508.3 -158.4 2508.3 -224.9Q2508.3 -291.7 2554.6 -335.9Q2600.9 -380.2 2670.4 -380.2Q2739.8 -380.2 2786 -336.1Q2832.1 -292 2832.1 -224.9Q2832.1 -157.8 2786.1 -113.6Q2740.1 -69.3 2670.3 -69.3Z","M2225.1 -69.3Q2155 -69.3 2109.2 -113.9Q2063.3 -158.4 2063.3 -224.9Q2063.3 -291.7 2109.3 -335.9Q2155.4 -380.2 2225.1 -380.2Q2294.8 -380.2 2341 -336.1Q2387.1 -292 2387.1 -224.9Q2387.1 -157.8 2341.1 -113.6Q2295.1 -69.3 2225.1 -69.3Z"],["M3616.5 1556.5V66.5H3923.9V664.9H4557V66.5H4864.4V1556.5H4557V928.6H3923.9V1556.5Z"],["M5400.1 1578.6Q5288.2 1578.6 5204.5 1530Q5120.9 1481.3 5075.2 1388.1Q5029.4 1294.9 5029.4 1161.9V500.5H5323.6V1107.8Q5323.6 1213.4 5374.7 1268.9Q5425.9 1324.4 5518 1324.4Q5578.8 1324.4 5625.6 1299.3Q5672.4 1274.2 5698.8 1221.6Q5725.2 1168.9 5725.2 1087.2V500.5H6019.4V1556.5H5729.8V1281.6H5779.9Q5729.6 1421.4 5637.1 1500Q5544.6 1578.6 5400.1 1578.6Z"],["M6443.7 1252.1V904.7H6474.5L6845.1 500.5H7190.3L6712 1031.8H6644.1Z","M6177.2 1556.5V66.5H6471.4V1556.5Z","M6867.9 1556.5 6534.1 1096.8 6728.6 891.3 7212.5 1556.5Z"],["M7623.7 1578.6Q7511.8 1578.6 7428.1 1530Q7344.5 1481.3 7298.8 1388.1Q7253 1294.9 7253 1161.9V500.5H7547.2V1107.8Q7547.2 1213.4 7598.3 1268.9Q7649.5 1324.4 7741.6 1324.4Q7802.4 1324.4 7849.2 1299.3Q7896 1274.2 7922.4 1221.6Q7948.8 1168.9 7948.8 1087.2V500.5H8243V1556.5H7953.4V1281.6H8003.5Q7953.2 1421.4 7860.7 1500Q7768.2 1578.6 7623.7 1578.6Z"],["M8667.3 1252.1V904.7H8698.1L9068.7 500.5H9413.9L8935.6 1031.8H8867.7Z","M8400.8 1556.5V66.5H8695V1556.5Z","M9091.5 1556.5 8757.7 1096.8 8952.2 891.3 9436.1 1556.5Z"],["M1811.1 3768.3V2278.3H2135.3L2613.7 3040.4Q2635.9 3075.2 2669.6 3134Q2703.4 3192.9 2741.3 3260.7Q2779.3 3328.6 2812.9 3390.9L2778.1 3470.1Q2774.5 3402 2771.7 3313.5Q2768.9 3224.9 2767.7 3143.4Q2766.4 3061.8 2766.4 3015.7V2278.3H3073.8V3768.3H2748.7L2314.5 3078Q2288.2 3035.5 2246.9 2966.1Q2205.6 2896.7 2155.4 2807.8Q2105.1 2718.9 2050.4 2620.4L2104.4 2585.4Q2111 2695.4 2114 2792Q2117.1 2888.7 2117.8 2962Q2118.5 3035.3 2118.5 3077.1V3768.3Z"],["M3728 3792.3Q3568.5 3792.3 3447.5 3723.4Q3326.4 3654.6 3259 3530.6Q3191.6 3406.6 3191.6 3241.2Q3191.6 3075.5 3259 2951.3Q3326.4 2827.1 3447.5 2757.7Q3568.5 2688.3 3728 2688.3Q3888.5 2688.3 4009 2757.7Q4129.6 2827.1 4197 2951.3Q4264.4 3075.5 4264.4 3241.2Q4264.4 3406.6 4197 3530.6Q4129.6 3654.6 4009 3723.4Q3888.5 3792.3 3728 3792.3Z","M3728 3553Q3799.9 3553 3853.6 3515.9Q3907.4 3478.8 3937.3 3408.7Q3967.2 3338.6 3967.2 3241.2Q3967.2 3142.4 3937.3 3072.6Q3907.4 3002.8 3853.6 2965.2Q3799.9 2927.6 3728 2927.6Q3657.1 2927.6 3602.9 2965Q3548.6 3002.3 3518.7 3072.4Q3488.8 3142.4 3488.8 3241.2Q3488.8 3339.1 3518.7 3408.9Q3548.6 3478.8 3602.6 3515.9Q3656.6 3553 3728 3553Z"],["M4982.1 2712.3V2943.6H4289.1V2712.3Z","M4471.7 2424.3H4765.9V3442.1Q4765.9 3495.6 4787.6 3516.3Q4809.3 3537 4868.9 3537Q4894.1 3537 4928.7 3537Q4963.3 3537 4982.1 3537V3768.3Q4955.5 3768.3 4907.5 3768.3Q4859.5 3768.3 4810.8 3768.3Q4635.9 3768.3 4553.8 3700.2Q4471.7 3632 4471.7 3488.2Z"],["M5373.8 2278.3V3768.3H5079.6V2278.3Z"],["M5854.5 3785.9Q5748.9 3785.9 5667 3751Q5585.1 3716.1 5538 3645.9Q5490.8 3575.8 5490.8 3470.8Q5490.8 3380.9 5523.9 3321.4Q5556.9 3262 5614.3 3225.7Q5671.6 3189.5 5746.3 3170.6Q5821 3151.7 5903.2 3143.8Q5999.9 3134.2 6057.1 3125.3Q6114.3 3116.4 6139.1 3099.3Q6163.8 3082.2 6163.8 3048.2V3041.4Q6163.8 3002.3 6143.1 2972.6Q6122.3 2943 6083.9 2926.1Q6045.4 2909.3 5991.4 2909.3Q5936.8 2909.3 5895.4 2926.5Q5854 2943.7 5829.9 2974.6Q5805.9 3005.6 5801.9 3046.7H5524.7Q5531.8 2937.3 5589.5 2857.4Q5647.2 2777.6 5751.1 2733.9Q5855.1 2690.2 6000 2690.2Q6108.2 2690.2 6193 2714.9Q6277.8 2739.6 6336.2 2786.7Q6394.6 2833.8 6424.8 2900.7Q6455 2967.7 6455 3052.2V3768.3H6167.1V3619.4H6163.1Q6135.4 3670.9 6094.1 3708.3Q6052.8 3745.7 5994.1 3765.8Q5935.4 3785.9 5854.5 3785.9Z","M5935.7 3581.6Q6006.8 3581.6 6058.6 3555.4Q6110.3 3529.2 6138.2 3484.4Q6166 3439.5 6166 3382.4V3276.3Q6153.3 3283.1 6132.2 3289.5Q6111.1 3295.9 6083.1 3301.8Q6055.2 3307.6 6022.3 3313.3Q5989.4 3318.9 5953.6 3324.4Q5903.4 3331.9 5862.4 3348.4Q5821.4 3364.9 5797.1 3392.6Q5772.8 3420.3 5772.8 3462.4Q5772.8 3499.6 5793.1 3526.4Q5813.4 3553.3 5850 3567.4Q5886.5 3581.6 5935.7 3581.6Z"],["M6612.2 3768.3V2712.3H6896.2V2892.4H6899.2Q6928.2 2796.9 6990.1 2750.9Q7052 2705 7156.4 2705Q7182.6 2705 7204.3 2705.9Q7226 2706.8 7243.5 2707.7V2958.7Q7227.6 2957.3 7191 2955.3Q7154.4 2953.2 7116.8 2953.2Q7056.7 2953.2 7008.8 2980.7Q6961 3008.3 6933.7 3062.3Q6906.4 3116.3 6906.4 3196.1V3768.3Z"],["M7325 3768.3V2712.3H7619.2V3768.3Z"]]};
  var NS = "http://www.w3.org/2000/svg";
  var base = (function () {
    try { return JSON.parse(document.getElementById("__config").textContent).base || "."; }
    catch (e) { return "."; }
  })();

  // ---- DOM ----
  var ov = document.createElement("div");
  ov.id = "izu-intro";
  // Ders düğmeleri: ana sayfadaki ders dizininden okunur (tek kaynak: site/index.md)
  var dersler = Array.prototype.map.call(document.querySelectorAll(".izu-dizin a.izu-satir"), function (a) {
    var ad = a.querySelector(".izu-ad");
    // İlk metin düğümü: kilitli satırda adın altına bilgi yazısı gelir (site/kilit.py), o düğmeye girmez
    return { href: a.getAttribute("href"), ad: ad ? ad.firstChild.textContent : a.textContent };
  });
  // Ders adını iki dengeli satıra böl: çubuk daha kısa olur, daha az yana kaydırılır
  function ikiSatir(ad) {
    var k = ad.trim().split(/\s+/);
    if (k.length < 2) return ad;
    var en = 1, enIyi = Infinity;
    for (var i = 1; i < k.length; i++) {
      var uzun = Math.max(k.slice(0, i).join(" ").length, k.slice(i).join(" ").length);
      if (uzun < enIyi) { enIyi = uzun; en = i; }
    }
    return "<span>" + k.slice(0, en).join(" ") + "</span><span>" + k.slice(en).join(" ") + "</span>";
  }
  var cubuk = dersler.length
    ? '<nav class="izu-dersler lg" aria-label="Dersler">' + dersler.map(function (d) {
        var nereye = d.href ? 'href="' + d.href + '"' : 'data-kilit role="button" tabindex="0" aria-disabled="true"';
        return '<a class="izu-ders lg-press" ' + nereye + ">" + ikiSatir(d.ad) + "</a>";
      }).join("") + '<button class="izu-gec lg-press" type="button">Siteye gir</button></nav>'
    : '<button class="izu-gec izu-gec-tek lg lg-press" type="button">Geç</button>';
  ov.innerHTML =
    '<div class="izu-bg"></div>' +
    '<div class="izu-stage" aria-hidden="true"><svg class="izu-svg" viewBox="0 0 ' + YAZI.w + " " + YAZI.h +
    '" preserveAspectRatio="xMidYMid meet"><g class="izu-zoom"><g class="izu-fill"></g><g class="izu-line"></g></g></svg>' +
    '<img class="izu-kalem" alt="" draggable="false" src="' + base + '/assets/kalem.png"></div>' +
    cubuk +
    '<div class="izu-ipucu-kap"><button class="izu-ipucu" type="button">Yazması için aşağı kaydır<span class="izu-ipucu-cizgi" aria-hidden="true"></span></button></div>';
  document.body.appendChild(ov);

  var svg = ov.querySelector(".izu-svg");
  var zoomG = ov.querySelector(".izu-zoom");
  var fillG = ov.querySelector(".izu-fill");
  var lineG = ov.querySelector(".izu-line");
  var kalem = ov.querySelector(".izu-kalem");
  var bg = ov.querySelector(".izu-bg");
  var ipucu = ov.querySelector(".izu-ipucu");
  var dersCubugu = ov.querySelector(".izu-dersler");

  // Kalem görselinde uç noktası (102x1001 piksel içinde)
  var KW = 102, KH = 1001, TIPX = 47, TIPY = 1000, EGIM = 24;

  // ---- Yollar ----
  var parcalar = [];   // her kontur: {el, len, start, glyph}
  var harfler = [];    // her harf: {el, end}
  var toplam = 0;
  YAZI.g.forEach(function (konturlar, gi) {
    var f = document.createElementNS(NS, "path");
    f.setAttribute("d", konturlar.join(""));
    fillG.appendChild(f);
    konturlar.forEach(function (d) {
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      lineG.appendChild(p);
      var len = p.getTotalLength();
      p.style.strokeDasharray = len + " " + (len + 10);
      p.style.strokeDashoffset = len;
      parcalar.push({ el: p, len: len, start: toplam, glyph: gi });
      toplam += len;
    });
    harfler.push({ el: f, end: toplam });
  });

  // viewBox'ı yazının gerçek sınırlarına oturt (İ'nin noktası dahil), böylece yazı tam ortalanır
  var sinir = fillG.getBBox(), pay = sinir.width * 0.03;
  var VB = { x: sinir.x - pay, y: sinir.y - pay, w: sinir.width + 2 * pay, h: sinir.height + 2 * pay };
  svg.setAttribute("viewBox", VB.x + " " + VB.y + " " + VB.w + " " + VB.h);

  // Geçiş yapılacak "o" harfinin (Notları) merkezi
  var oBox = harfler[9].el.getBBox();
  var oX = oBox.x + oBox.width / 2, oY = oBox.y + oBox.height / 2;
  zoomG.style.transformOrigin = oX + "px " + oY + "px";

  // ---- Zaman çizelgesi (ilerleme 0..1) ----
  var T_BAS = 0.10;      // büyük kalem küçülüp yazının başına iner
  var T_YAZ = 0.74;      // yazma bitişi
  var T_DOLU = 0.80;     // tüm harfler dolu
  var T_GIR = 0.84;      // içeri dalış başlangıcı
  var MESAFE = 2600;     // tamamı için gereken sanal kaydırma (px)

  var hedef = 0, ilerleme = 0, bitti = false;
  var kx = null, ky = null, kRot = EGIM, sonBuyukH = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function ekranNoktasi(x, y) {
    var m = svg.getScreenCTM();
    return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, s: m.a };
  }

  function uygula() {
    var p = ilerleme;
    var cizilen = toplam * seg(p, T_BAS, T_YAZ);

    // konturları çiz
    var aktif = parcalar[0], aktifT = 0;
    for (var i = 0; i < parcalar.length; i++) {
      var c = parcalar[i];
      var t = clamp(cizilen - c.start, 0, c.len);
      c.el.style.strokeDashoffset = c.len - t;
      if (cizilen >= c.start) { aktif = c; aktifT = t; }
    }
    // harfleri doldur: harf bittikten kısa süre sonra
    var dolGecis = toplam * 0.05;
    for (var j = 0; j < harfler.length; j++) {
      var h = harfler[j];
      var o = clamp((cizilen - h.end) / dolGecis, 0, 1);
      if (p >= T_DOLU) o = 1; else if (p > T_YAZ) o = Math.max(o, seg(p, T_YAZ, T_DOLU));
      h.el.style.opacity = o;
    }
    lineG.style.opacity = 1 - seg(p, T_YAZ, T_DOLU + 0.02) * 0.85;

    // kalem hedefi
    var pt = aktif.el.getPointAtLength(aktifT);
    var e = ekranNoktasi(pt.x, pt.y);
    var vw = window.innerWidth, vh = window.innerHeight;
    // Açılışta kalem büyük ve ucu ekranın ortasında; kaydırdıkça küçülüp yazı boyuna iner
    var yazH = clamp(svg.getBoundingClientRect().width * 0.34, 170, vh * 0.58);
    var buyukH = Math.max(vh * 0.92, yazH);
    if (buyukH !== sonBuyukH) { kalem.style.height = buyukH + "px"; sonBuyukH = buyukH; }
    var b = 1 - ease(seg(p, 0, T_BAS));
    var kalemH = yazH + (buyukH - yazH) * b;
    var tx = e.x + (vw / 2 - e.x) * b, ty = e.y + (vh * 0.56 - e.y) * b;
    var cikis = seg(p, T_YAZ, T_GIR + 0.02);
    if (cikis > 0) { // yazı bitti, kalem sağ üstten çıkar
      var c2 = ease(cikis);
      tx = tx + (vw * 1.1 - tx) * c2;
      ty = ty + (-kalemH - ty) * c2;
    }
    if (kx === null) { kx = tx; ky = vh + kalemH * 0.4; } // ilk giriş: alttan yükselir
    var hiz = adimla(p < 0.02 && ilerleme === hedef ? 0.06 : 0.32);
    var dx = (tx - kx) * hiz;
    kx += dx; ky += (ty - ky) * hiz;
    var rotHedef = EGIM + clamp(dx / adim * 0.25, -8, 8);
    kRot += (rotHedef - kRot) * adimla(0.2);
    var oturdu = Math.abs(tx - kx) < 0.3 && Math.abs(ty - ky) < 0.3 && Math.abs(rotHedef - kRot) < 0.02;
    // Görsel bir kez büyük boyda çizilir; boyut yalnızca transform ile değişir
    var o0 = buyukH / KH;
    kalem.style.transformOrigin = (TIPX * o0) + "px " + (TIPY * o0) + "px";
    kalem.style.transform =
      "translate(" + (kx - TIPX * o0) + "px," + (ky - TIPY * o0) + "px) rotate(" + kRot.toFixed(2) +
      "deg) scale(" + (kalemH / buyukH).toFixed(4) + ")";

    // içeri dalış
    var g = seg(p, T_GIR, 1);
    var gz = g * g * g;
    var gm = ease(seg(p, T_GIR, 0.95));
    zoomG.style.transform = "translate(" + (VB.x + VB.w / 2 - oX) * gm + "px," + (VB.y + VB.h / 2 - oY) * gm + "px) scale(" + (1 + gz * 90) + ")";
    svg.style.opacity = 1 - seg(p, 0.96, 1);
    bg.style.opacity = 1 - ease(seg(p, T_GIR + 0.04, 0.98));
    ov.style.setProperty("--blur", (1 - ease(seg(p, T_GIR, 1))) * 28 + "px");
    ipucu.style.opacity = 1 - seg(p, 0.005, 0.04);
    ipucu.style.visibility = p > 0.04 ? "hidden" : "";
    if (dersCubugu) dersCubugu.style.opacity = 1 - seg(p, T_GIR, 0.95);

    if (p > 0.995 && hedef >= 1) bitir();
    return oturdu;
  }

  // Kare hızından bağımsız yumuşatma: 60 Hz'de de 120 Hz'de de aynı his.
  // Hareket bitince döngü durur (pil ve FPS için), yeni girdi gelince uyanır.
  var adim = 1, sonZaman = 0, calisiyor = false;
  function adimla(k) { return 1 - Math.pow(1 - k, adim); }
  function dongu(zaman) {
    if (bitti) { calisiyor = false; return; }
    adim = sonZaman ? clamp((zaman - sonZaman) / 16.667, 0.25, 4) : 1;
    sonZaman = zaman;
    ilerleme += (hedef - ilerleme) * adimla(0.1);
    if (Math.abs(hedef - ilerleme) < 0.0004) ilerleme = hedef;
    var oturdu;
    try { oturdu = uygula(); }
    catch (e) { calisiyor = false; bitir(); return; } // tarayıcı animasyonu çizemezse doğrudan siteye geç
    if (oturdu && ilerleme === hedef) { calisiyor = false; return; }
    requestAnimationFrame(dongu);
  }
  function uyandir() {
    if (calisiyor || bitti) return;
    calisiyor = true; sonZaman = 0;
    requestAnimationFrame(dongu);
  }

  function ekle(dy) {
    if (bitti) return;
    hedef = clamp(hedef + dy / MESAFE, 0, 1);
    uyandir();
  }

  // Yazının içinden geçildi: animasyon gizlenir ama silinmez, yukarı kaydırınca geri gelir
  var bitisZamani = 0;
  function bitir() {
    if (bitti) return;
    bitti = true;
    bitisZamani = Date.now();
    ov.hidden = true;
    root.classList.remove("izu-intro-on", "izu-hazir");
    window.scrollTo(0, 0);
  }
  function geriAc() {
    if (!bitti) return;
    bitti = false;
    ilerleme = 1; hedef = 1;
    root.classList.add("izu-intro-on", "izu-hazir");
    ov.hidden = false;
    uyandir();
  }
  // Sayfanın en üstünde yukarı doğru hareket: animasyona geri dön
  function enUstte() { return (window.scrollY || document.documentElement.scrollTop) <= 0; }
  function geriDonmeli(dy) {
    // bitişten hemen sonra gelen eylemsiz (momentum) kaydırmayı sayma
    return bitti && dy < 0 && enUstte() && Date.now() - bitisZamani > 450;
  }

  // ---- Girdi ----
  function tekerlek(e) {
    var d = e.deltaY;
    if (e.deltaMode === 1) d *= 32; else if (e.deltaMode === 2) d *= window.innerHeight;
    if (bitti) {
      if (!geriDonmeli(d)) return; // site normal kayar
      geriAc();
    }
    e.preventDefault();
    ekle(clamp(d, -160, 160));
  }
  var sonY = null;
  var cubuktan = false;
  function dokunBasla(e) {
    sonY = e.touches[0].clientY;
    cubuktan = !bitti && !!(e.target.closest && e.target.closest(".izu-dersler"));
  }
  function dokunHareket(e) {
    if (sonY === null || cubuktan) return; // ders çubuğu yatay kayabilsin
    var y = e.touches[0].clientY;
    // Telefonda tüm animasyon yaklaşık 3 parmak kaydırması: oran ekran boyuna göre
    var dy = (sonY - y) * (MESAFE / (window.innerHeight * 0.72));
    sonY = y;
    if (bitti) {
      if (!geriDonmeli(dy)) return;
      geriAc();
    }
    e.preventDefault();
    ekle(dy);
  }
  function tus(e) {
    var k = e.key;
    var hedefEl = e.target;
    var etkilesim = hedefEl && hedefEl.closest && hedefEl.closest("a, button, input, textarea, select, [contenteditable]");
    if (bitti) {
      if ((k === "ArrowUp" || k === "PageUp" || k === "Home") && !etkilesim && geriDonmeli(-1)) { e.preventDefault(); geriAc(); ekle(-260); }
      return;
    }
    if (k === "ArrowDown" || k === "PageDown" || ((k === " " || k === "Enter") && !etkilesim)) { e.preventDefault(); ekle(260); }
    else if (k === "ArrowUp" || k === "PageUp") { e.preventDefault(); ekle(-260); }
    else if (k === "Escape") gec();
  }
  function gec() { hedef = 1; uyandir(); }

  // Kurulum hatasız bitti: perde kalkar. Bitmezse main.html'deki güvenlik süresi siteyi açar.
  root.classList.add("izu-hazir");

  window.addEventListener("wheel", tekerlek, { passive: false });
  window.addEventListener("touchstart", dokunBasla, { passive: true });
  window.addEventListener("touchmove", dokunHareket, { passive: false });
  window.addEventListener("keydown", tus);
  ov.querySelector(".izu-gec").addEventListener("click", gec);

  ipucu.addEventListener("click", function () { ekle(700); });

  window.izuIntro = { git: function (v) { hedef = clamp(v, 0, 1); uyandir(); } };
  window.addEventListener("resize", uyandir);

  function basla() { uyandir(); }
  if (kalem.complete) basla(); else { kalem.onload = basla; kalem.onerror = basla; }
})();
