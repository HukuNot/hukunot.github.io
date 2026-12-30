/* Ders sayfalarının etkileşimleri: kanun maddesi penceresi,
   soru rozetleri ve kartları, otomatik kaydırma ve okuma ayarları. */
(function () {
  "use strict";
  var kok = document.documentElement;
  var AYAR = "izu-okuma";
  var az = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ------------------------------------------------------------ yardımcılar
  function el(etiket, sinif, html) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sakla(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var veri = { maddeler: {}, rozetler: {}, sorular: null };
  var veriEl = document.querySelector("script.izu-veri");
  if (veriEl) { try { veri = JSON.parse(veriEl.textContent); } catch (e) {} }
  var maddeler = veri.maddeler || {};

  // ------------------------------------------------------------ kanun maddesi penceresi
  var pop = null, popKaynak = null;
  function maddeKapat() {
    if (!pop) return;
    pop.remove();
    pop = null;
    if (popKaynak) { popKaynak.setAttribute("aria-expanded", "false"); popKaynak.focus({ preventScroll: true }); }
    popKaynak = null;
  }

  function maddeAc(a) {
    var m = maddeler[a.dataset.a];
    if (!m) return false;
    var ayni = popKaynak === a;
    maddeKapat();
    if (ayni) return true;
    var fikra = a.dataset.f;
    var fikraNo = m.kisa === "İYUK" ? /^(\d+)\.\s/ : /^\((\d+)\)/;  // İYUK fıkraları "1." diye numaralı
    // Yalnız "(Değişik: … md.)" yazan satır fıkra sayılmaz; "(Mülga ikinci fıkra: …)" ise kendi numarasını korur (AY 38'de "onuncu fıkra" gibi)
    var degisiklik = function (f) { return /^\((Değişik|Ek|Mülga|İptal|Yeniden)[^()]*\)$/.test(f) && !/(Mülga|İptal)[^;]*f[ıi]kra/.test(f); };
    var numarali = m.fikralar.some(function (f) { return fikraNo.test(f); });
    // Fıkraları (bentleriyle) grupla; atıf yapılan fıkra tek blok olarak işaretlenir
    var gruplar = [], sayac = 0, isaretli = false;
    m.fikralar.forEach(function (f, i) {
      var mm = f.match(fikraNo);
      if (!numarali && degisiklik(f)) { gruplar.push({ no: 0, p: ["<p>" + kacis(f) + "</p>"] }); return; }
      if (mm || !numarali || !gruplar.length) { sayac = mm ? +mm[1] : sayac + (numarali ? 0 : 1); gruplar.push({ no: sayac, p: [] }); }
      gruplar[gruplar.length - 1].p.push("<p>" + kacis(f) + "</p>");
    });
    var govde = gruplar.map(function (g) {
      var bu = fikra && String(g.no) === fikra;
      if (bu) isaretli = true;
      return '<div class="izu-fikra' + (bu ? " izu-fikra-secili" : "") + '">' + g.p.join("") + "</div>";
    }).join("");
    pop = el("div", "izu-madde-pop lg");
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", m.kisa + " madde " + m.madde);
    pop.innerHTML =
      '<div class="izu-madde-ust"><div><strong>' + kacis(m.kisa) + " m. " + kacis(m.madde) + "</strong>" +
      (m.baslik ? '<span class="izu-madde-baslik">' + kacis(m.baslik) + "</span>" : "") +
      '<span class="izu-madde-kanun">' + kacis(m.kanun) + "</span></div>" +
      '<button type="button" class="izu-kapat lg-press" aria-label="Kapat">' + KAPAT + "</button></div>" +
      '<div class="izu-madde-metin" tabindex="0">' + govde + "</div>" +
      '<p class="izu-madde-alt">Metin mevzuat.gov.tr\'den birebir alındı (' + kacis(m.indirilme) + '). ' +
      '<a href="' + kacis(m.kaynak) + '" target="_blank" rel="noopener">Resmî metni aç</a></p>';
    (a.closest("dialog") || document.body).appendChild(pop);
    popKaynak = a;
    a.setAttribute("aria-expanded", "true");
    konumla(a);
    pop.querySelector(".izu-kapat").addEventListener("click", maddeKapat);
    if (a.dataset.h) {  // "m. 125/C": o bendin satırını göster
      var bent = new RegExp("^" + a.dataset.h + "\\s*[)–-]"), satirlar = pop.querySelectorAll(".izu-fikra p");
      for (var j = 0; j < satirlar.length; j++)
        if (bent.test(satirlar[j].textContent)) { satirlar[j].parentNode.classList.add("izu-fikra-secili"); isaretli = true; break; }
    }
    var secili = pop.querySelector(".izu-fikra-secili");
    var metin = pop.querySelector(".izu-madde-metin");
    if (secili && isaretli) metin.scrollTop = secili.offsetTop - metin.offsetTop - 8;
    pop.querySelector(".izu-kapat").focus({ preventScroll: true });
    return true;
  }

  function konumla(a) {
    if (!pop) return;
    if (window.innerWidth < 640) { pop.classList.add("izu-alttan"); return; }
    var r = a.getBoundingClientRect(), g = Math.min(460, window.innerWidth - 32);
    pop.style.width = g + "px";
    var x = Math.max(16, Math.min(r.left + r.width / 2 - g / 2, window.innerWidth - g - 16));
    var h = pop.offsetHeight, alt = window.innerHeight - r.bottom;
    var altta = alt >= h + 12 || alt > r.top, yer = (altta ? alt : r.top) - 24;
    if (h > yer) { pop.style.maxHeight = yer + "px"; h = yer; }  // sığmıyorsa kısalt; taşan kısım pencerenin içinde kaydırılır
    var y = altta ? r.bottom + 8 : r.top - h - 8;
    pop.style.left = x + "px";
    pop.style.top = Math.max(16, y) + "px";
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.izu-madde");
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      if (maddeAc(a)) e.preventDefault();
      return;
    }
    if (pop && !pop.contains(e.target)) maddeKapat();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && pop) { e.stopPropagation(); maddeKapat(); } }, true);
  window.addEventListener("scroll", function () { if (pop && !pop.classList.contains("izu-alttan")) maddeKapat(); }, { passive: true });
  window.addEventListener("resize", maddeKapat);

  // ------------------------------------------------------------ sorular
  var soruSoz = null;
  function sorular() {
    if (!veri.sorular) return Promise.resolve({ sorular: [], maddeler: {} });
    if (!soruSoz) {
      soruSoz = fetch(veri.sorular).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          Object.keys(d.maddeler || {}).forEach(function (k) { maddeler[k] = d.maddeler[k]; });
          return d;
        });
    }
    return soruSoz;
  }

  function cevapNotu(s) {
    if (s.cevap_kaynagi === "derste") return "Cevap, hocanın derste verdiği cevaptır; gerekçeyi notu hazırlayan yazdı.";
    if (s.cevap_kaynagi === "resmi-cozumlu") return "Hocanın yazılı cevabı değiştirilmeden yazıldı; adım adım çözümü notu hazırlayan yazdı.";
    if (s.cevap_kaynagi === "duzeltilmis") return "Kaynaktaki cevap kitapla karşılaştırıldı, yanlış yerleri düzeltilerek yeniden yazıldı.";
    if (s.cevap_kaynagi === "ozgun") return "Soruyu, cevabı ve gerekçeyi notu hazırlayan yazdı.";
    return s.cevap_kaynagi === "resmi" ? "Cevap, kaynağın verdiği cevaptır; değiştirilmeden yazıldı."
      : "Kaynakta cevap yoktu; cevabı ve gerekçeyi notu hazırlayan yazdı.";
  }

  function kart(s, konuGoster) {
    var k = el("article", "izu-soru");
    k.dataset.tur = s.tur;
    k.id = "soru-" + s.id;
    var ust = '<header class="izu-soru-ust"><span class="izu-etiket" data-tur="' + kacis(s.tur) + '">' + kacis(s.etiket) + "</span>" +
      '<span class="izu-kaynak">' + kacis(s.kaynak) + "</span>" +
      (s.kapsam ? '<span class="izu-kapsam">' + kacis(s.kapsam) + "</span>" : "") +
      (konuGoster && s.baslik_url ? '<a class="izu-konu" href="' + kacis(s.baslik_url) + '">' + kacis(s.baslik_metni) + "</a>" : "") + "</header>";
    if (s.tur === "pratik") {
      k.innerHTML = ust + '<div class="izu-olay">' + s.olay + "</div>" +
        (s.sorular ? '<div class="izu-pratik-sorular">' + s.sorular + "</div>" : "") +
        '<section class="izu-cevap"><h4>Cevap</h4>' + s.cevap + '<p class="izu-cevap-not">' + cevapNotu(s) + "</p></section>";
      return k;
    }
    if (s.tur === "dy") return dyKart(s, k, ust);
    var siklar = s.secenekler.map(function (p) {
      return '<li><button type="button" class="izu-sik lg-press" data-k="' + kacis(p[0]) + '"><span class="izu-harf">' + kacis(p[0]) +
        '</span><span class="izu-sik-metin">' + p[1] + '</span></button>' +
        '<div class="izu-gerekce" hidden>' + (s.gerekce[p[0]] || "") + "</div></li>";
    }).join("");
    // sorunun birden çok cevabı varsa (dogru bir liste): şıklar seçilir, sonra "Kontrol et"
    var cevaplar = [].concat(s.dogru), cok = cevaplar.length > 1;
    var cevapMetni = cevaplar.slice(0, -1).join(", ") + (cok ? " ve " : "") + cevaplar[cevaplar.length - 1];
    k.innerHTML = ust + '<div class="izu-kok">' + s.soru + "</div>" +
      (cok ? '<p class="izu-cok-not">Bu sorunun ' + cevaplar.length + " cevabı var. Hepsini seç, sonra kontrol et.</p>" : "") +
      '<ol class="izu-siklar" role="list">' + siklar + "</ol>" +
      (cok ? '<p class="izu-kontrol"><button type="button" class="izu-dugme lg-press" disabled>Kontrol et</button></p>' : "") +
      '<div class="izu-sonuc" hidden><p class="izu-sonuc-metin" role="status"></p><p class="izu-cevap-not">' + cevapNotu(s) + "</p>" +
      '<button type="button" class="izu-dugme lg-press izu-tekrar">Tekrar çöz</button></div>';
    var kontrol = k.querySelector(".izu-kontrol button");
    if (cok) k.querySelectorAll(".izu-sik").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    function cevapla(secilen) {
      k.classList.add("izu-cozuldu");
      var dogru = secilen.length === cevaplar.length && secilen.every(function (h) { return cevaplar.indexOf(h) >= 0; });
      k.querySelectorAll(".izu-sik").forEach(function (x) {
        var secildi = secilen.indexOf(x.dataset.k) >= 0;
        x.setAttribute("aria-disabled", "true");
        if (cevaplar.indexOf(x.dataset.k) >= 0) x.classList.add("izu-dogru");
        else if (secildi) x.classList.add("izu-yanlis");
        if (secildi) x.classList.add("izu-secilen");
        x.nextElementSibling.hidden = false;
      });
      if (kontrol) kontrol.parentNode.hidden = true;
      var sonuc = k.querySelector(".izu-sonuc");
      sonuc.hidden = false;
      sonuc.querySelector(".izu-sonuc-metin").innerHTML = dogru
        ? "<strong>Doğru.</strong> Cevap " + kacis(cevapMetni) + "."
        : "<strong>Yanlış.</strong> Doğru cevap " + kacis(cevapMetni) + ".";
      k.dispatchEvent(new CustomEvent("izu-cozuldu", { bubbles: true, detail: { dogru: dogru } }));
    }
    k.addEventListener("click", function (e) {
      var b = e.target.closest(".izu-sik");
      if (b && !k.classList.contains("izu-cozuldu")) {
        if (!cok) cevapla([b.dataset.k]);
        else {
          b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
          kontrol.disabled = !k.querySelector('.izu-sik[aria-pressed="true"]');
        }
      } else if (kontrol && e.target === kontrol) {
        cevapla([].map.call(k.querySelectorAll('.izu-sik[aria-pressed="true"]'), function (x) { return x.dataset.k; }));
      }
      if (e.target.closest(".izu-tekrar")) {
        k.classList.remove("izu-cozuldu");
        k.querySelectorAll(".izu-sik").forEach(function (x) {
          x.removeAttribute("aria-disabled");
          x.classList.remove("izu-dogru", "izu-yanlis", "izu-secilen");
          if (cok) x.setAttribute("aria-pressed", "false");
          x.nextElementSibling.hidden = true;
        });
        if (kontrol) { kontrol.disabled = true; kontrol.parentNode.hidden = false; }
        k.querySelector(".izu-sonuc").hidden = true;
        k.dispatchEvent(new CustomEvent("izu-sifirla", { bubbles: true }));
        k.querySelector(".izu-sik").focus();
      }
    });
    return k;
  }

  // Doğru-yanlış: her ifade ayrı cevaplanır; hepsi cevaplanınca sonuç yazılır
  function dyKart(s, k, ust) {
    var ifadeler = s.ifadeler.map(function (f, i) {
      return '<li class="izu-dy-ifade" data-i="' + i + '"><div class="izu-dy-satir"><span class="izu-harf">' + (i + 1) + '</span>' +
        '<span class="izu-dy-metin">' + f.metin + '</span></div>' +
        '<div class="izu-dy-dugmeler"><button type="button" class="izu-dy-b lg-press" data-c="D">Doğru</button>' +
        '<button type="button" class="izu-dy-b lg-press" data-c="Y">Yanlış</button></div>' +
        '<div class="izu-gerekce" hidden>' + f.gerekce + "</div></li>";
    }).join("");
    k.innerHTML = ust + (s.soru ? '<div class="izu-kok">' + s.soru + "</div>" : "") +
      '<ol class="izu-dy" role="list">' + ifadeler + "</ol>" +
      '<div class="izu-sonuc" hidden><p class="izu-sonuc-metin" role="status"></p><p class="izu-cevap-not">' + cevapNotu(s) + "</p>" +
      '<button type="button" class="izu-dugme lg-press izu-tekrar">Tekrar çöz</button></div>';
    var cevaplanan = 0, isabet = 0;
    k.addEventListener("click", function (e) {
      var b = e.target.closest(".izu-dy-b");
      var li = b && b.closest(".izu-dy-ifade");
      if (li && !li.classList.contains("izu-cevaplandi")) {
        var f = s.ifadeler[+li.dataset.i];
        var dogru = b.dataset.c === f.dogru;
        li.classList.add("izu-cevaplandi", dogru ? "izu-dy-isabet" : "izu-dy-hata");
        li.querySelectorAll(".izu-dy-b").forEach(function (x) {
          x.setAttribute("aria-disabled", "true");
          if (x.dataset.c === f.dogru) x.classList.add("izu-dogru");
          else if (x === b) x.classList.add("izu-yanlis");
        });
        li.querySelector(".izu-gerekce").hidden = false;
        cevaplanan++; if (dogru) isabet++;
        if (cevaplanan === s.ifadeler.length) {
          k.classList.add("izu-cozuldu");
          var sonuc = k.querySelector(".izu-sonuc");
          sonuc.hidden = false;
          sonuc.querySelector(".izu-sonuc-metin").innerHTML = "<strong>" + s.ifadeler.length + " ifadeden " + isabet + " doğru.</strong>";
          k.dispatchEvent(new CustomEvent("izu-cozuldu", { bubbles: true, detail: { dogru: isabet === s.ifadeler.length } }));
        }
      }
      if (e.target.closest(".izu-tekrar")) {
        var tamamdi = k.classList.contains("izu-cozuldu");
        k.classList.remove("izu-cozuldu");
        cevaplanan = 0; isabet = 0;
        k.querySelectorAll(".izu-dy-ifade").forEach(function (x) {
          x.classList.remove("izu-cevaplandi", "izu-dy-isabet", "izu-dy-hata");
          x.querySelector(".izu-gerekce").hidden = true;
          x.querySelectorAll(".izu-dy-b").forEach(function (y) { y.removeAttribute("aria-disabled"); y.classList.remove("izu-dogru", "izu-yanlis"); });
        });
        k.querySelector(".izu-sonuc").hidden = true;
        if (tamamdi) k.dispatchEvent(new CustomEvent("izu-sifirla", { bubbles: true }));
        k.querySelector(".izu-dy-b").focus();
      }
    });
    return k;
  }

  function yukleniyorHata(kap) {
    kap.innerHTML = '<p class="izu-bos">Sorular açılamadı. Sayfayı yenileyip tekrar dene.</p>';
  }

  // "20 sorudan 3 çözüldü, 2 doğru" satırı; sayaç yalnız `yer` içindeki soruları izler
  function skorKur(yer, sayi, ipucu) {
    var skor = el("p", "izu-skor", "");
    skor.setAttribute("aria-live", "polite");
    var cozulen = 0, dogru = 0;
    var yaz = function () {
      skor.textContent = cozulen ? (sayi + " sorudan " + cozulen + " çözüldü, " + dogru + " doğru") : (sayi + " soru. " + ipucu);
    };
    yaz();
    yer.appendChild(skor);
    yer.addEventListener("izu-cozuldu", function (e) {
      cozulen++; if (e.detail.dogru) dogru++;
      e.target.dataset.dogruydu = e.detail.dogru ? "1" : "0";
      yaz();
    });
    yer.addEventListener("izu-sifirla", function (e) { cozulen--; if (e.target.dataset.dogruydu === "1") dogru--; yaz(); });
  }

  // Seçim ekranı (veri.secim): önce karma testler ve sınavlar kart kart; dokununca yalnız o testin soruları (#kimlik, geri tuşu çalışır)
  function secimEkranlari(kap, hepsi) {
    var bul = {}, kartlar = [], sira = {};
    hepsi.forEach(function (s) { bul[s.id] = s; });
    veri.secim.forEach(function (g) { kartlar = kartlar.concat(g.kartlar); });
    (veri.konu_sira || []).forEach(function (k, i) { sira[k] = i; });
    var konuNo = function (s) { return s.baslik in sira ? sira[s.baslik] : 1e6; };
    // karışık sıra her açılışta aynıdır: kaldığın yeri kaybetmezsin
    var karma = function (t) { for (var h = 7, i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i) * 7919) % 1000003; return h; };

    function secimCiz() {
      kap.innerHTML = "";
      veri.secim.forEach(function (g) {
        kap.appendChild(el("h2", "izu-konu-ayrac", kacis(g.baslik)));
        if (g.alt) kap.appendChild(el("p", "izu-skor", kacis(g.alt)));
        var ul = el("ul", "izu-olay-liste izu-secim");
        g.kartlar.forEach(function (c) {
          var li = el("li"), a = el("a", "izu-olay-kart lg-press");
          a.href = "#" + c.kimlik;
          a.innerHTML = '<span class="izu-olay-govde"><strong>' + kacis(c.ad) + "</strong>" +
            '<span class="izu-olay-meta">' + kacis(c.sayi) + "</span>" +
            (c.alt ? '<span class="izu-olay-konu">' + kacis(c.alt) + "</span>" : "") + "</span>";
          li.appendChild(a);
          ul.appendChild(li);
        });
        kap.appendChild(ul);
      });
    }

    function testCiz(c, konuSirali) {
      kap.innerHTML = "";
      var ekran = el("div");
      kap.appendChild(ekran);
      var ust = el("div", "izu-olay-ust"), geri = el("a", "izu-olay-geri", "‹ Bütün testler");
      geri.href = "#";
      ust.appendChild(geri);
      ekran.appendChild(ust);
      ekran.appendChild(el("h2", "izu-olay-baslik", kacis(c.baslik || c.ad)));
      if (c.not) ekran.appendChild(el("p", "izu-olay-meta", kacis(c.not)));
      var sorular = c.sorular.map(function (id) { return bul[id]; }).filter(Boolean);
      if (c.karma) {
        var dugmeler = el("div", "izu-sira");
        dugmeler.setAttribute("role", "group");
        dugmeler.setAttribute("aria-label", "Soruların sırası");
        [["Karışık", false], ["Konu sırasıyla", true]].forEach(function (p) {
          var b = el("button", "izu-dugme lg-press", p[0]);
          b.type = "button";
          b.setAttribute("aria-pressed", String(p[1] === konuSirali));
          b.addEventListener("click", function () { if (p[1] !== konuSirali) testCiz(c, p[1]); });
          dugmeler.appendChild(b);
        });
        ekran.appendChild(dugmeler);
        sorular = sorular.map(function (s, i) { return [s, konuSirali ? konuNo(s) : karma(s.id), i]; })
          .sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (p) { return p[0]; });
      }
      skorKur(ekran, sorular.filter(function (s) { return s.tur !== "pratik"; }).length, "Şıkkı seçince cevap ve gerekçesi açılır.");
      var sonGrup = null;
      sorular.forEach(function (s, i) {
        if (konuSirali && s.baslik_metni !== sonGrup) { sonGrup = s.baslik_metni; ekran.appendChild(el("h2", "izu-konu-ayrac", kacis(sonGrup || "Diğer konular"))); }
        var k = kart(s, true);
        var no = c.nolar ? c.nolar[s.id] : i + 1;
        if (no != null) k.querySelector(".izu-soru-ust").prepend(el("span", "izu-soru-no", kacis(String(no))));
        ekran.appendChild(k);
      });
      var alt = el("nav", "izu-olay-alt"), son = el("a", "izu-olay-git", "‹ Bütün testler");
      son.href = "#";
      alt.appendChild(son);
      ekran.appendChild(alt);
    }

    function ciz() {
      var h = decodeURIComponent(location.hash.slice(1));
      var c = kartlar.filter(function (x) { return x.kimlik === h; })[0];
      var soru = !c && bul[h] ? h : null;
      if (soru) c = kartlar.filter(function (x) { return x.sorular.indexOf(soru) >= 0; })[0];
      if (c) testCiz(c, false); else secimCiz();
      var hedef = soru && document.getElementById("soru-" + soru);
      if (hedef) hedef.scrollIntoView();
      else if (c || ciz.acildi) window.scrollTo(0, Math.max(0, kap.getBoundingClientRect().top + window.scrollY - 96));
      ciz.acildi = true;
    }
    window.addEventListener("hashchange", ciz);
    ciz();
  }

  // Çıkmışlar / Pratikler / Soru bankası sayfası
  function liste() {
    var kap = document.querySelector(".izu-soru-liste");
    if (!kap || !veri.sorular) return;
    var tur = kap.dataset.tur;
    sorular().then(function (d) {
      // doğru-yanlış: çıkmışlarda testlerle birlikte; hocanın pratiğine aitse (kaynak_turu: pratik) o pratiğin olayında
      var secilen = d.sorular.filter(function (s) { return s.tur === tur || (s.tur === "dy" && tur === (s.pratikte ? "pratik" : "test")); });
      kap.innerHTML = "";
      if (!secilen.length) { kap.innerHTML = '<p class="izu-bos">Bu dönem için henüz eklenmedi.</p>'; return; }
      if (veri.secim) { secimEkranlari(kap, d.sorular); return; }
      if (tur === "test") skorKur(kap, secilen.length, "Şıkkı ya da Doğru/Yanlış'ı seçince cevap ve gerekçesi açılır.");
      var grupAnahtar = null;
      if (veri.konu_sira && tur === "pratik") { olayEkranlari(kap, secilen, veri.konu_sira); return; }
      if (veri.konu_sira) {
        // Çıkmışlar not başlıklarının sırasıyla dizilir.
        var sira = {};
        veri.konu_sira.forEach(function (k, i) { sira[k] = i; });
        secilen = secilen.map(function (s, i) { return [s, i]; }).sort(function (a, b) {
          var x = a[0].baslik in sira ? sira[a[0].baslik] : 1e6, y = b[0].baslik in sira ? sira[b[0].baslik] : 1e6;
          return x - y || a[1] - b[1];
        }).map(function (p) { return p[0]; });
        grupAnahtar = function (s) { return s.baslik_metni || "Diğer konular"; };
      }
      var sonGrup = null;
      secilen.forEach(function (s, i) {
        if (grupAnahtar) {
          var g = grupAnahtar(s);
          if (g !== sonGrup) { kap.appendChild(el("h2", "izu-konu-ayrac", g)); sonGrup = g; }
        }
        var k = kart(s, true);
        var no = el("span", "izu-soru-no", String(i + 1));
        k.querySelector(".izu-soru-ust").prepend(no);
        kap.appendChild(k);
      });
      if (location.hash) { var h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
    }, function () { yukleniyorHata(kap); });
  }


  // Pratikler (konu_grubu): önce olay listesi; dokununca yalnız o olay açılır (#olay-adı ile, geri tuşu çalışır)
  function olayEkranlari(kap, secilen, konuSira) {
    var sira = {};
    konuSira.forEach(function (k, i) { sira[k] = i; });
    var tr = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
    var kisa = function (t) {
      return t.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, function (c) { return tr[c]; })
        .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    };
    var gruplar = [], bul = {};
    secilen.forEach(function (s) {
      var parca = (s.kaynak || "").split(" · ");
      var tam = parca[0], m = tam.match(/^(.*?) \((hocanın (?:[^()]*, )?Olay \d+)\)$/);
      var ad = m ? m[1] : tam;
      if (!bul[ad]) {
        bul[ad] = { ad: ad, alt: m ? m[2].replace("hocanın", "Hocanın") : "", kimlik: kisa(ad), sorular: [], sira: 1e6 };
        gruplar.push(bul[ad]);
      }
      var g = bul[ad];
      g.sorular.push(s);
      if (g.sorular.length === 1 && s.baslik in sira && !/^Çıkmış/.test(ad)) g.sira = sira[s.baslik];  // olayın ilk sorusunun konusu
      if (s.sira != null) g.sira = s.sira - 1e3;  // sorular/*.yml'de sıra elle verilmişse (sira: 1, 2 …) o geçerli
    });
    gruplar = gruplar.map(function (g, i) { return [g, i]; }).sort(function (a, b) {
      return a[0].sira - b[0].sira || a[1] - b[1];
    }).map(function (p) { return p[0]; });

    function listeCiz() {
      kap.innerHTML = "";
      kap.appendChild(el("p", "izu-skor", gruplar.length + " pratik"));
      var ul = el("ul", "izu-olay-liste");
      gruplar.forEach(function (g, i) {
        var li = el("li");
        var a = el("a", "izu-olay-kart lg-press");
        a.href = "#" + g.kimlik;
        var konular = [];
        g.sorular.forEach(function (s) { if (s.baslik_metni && konular.indexOf(s.baslik_metni) < 0) konular.push(s.baslik_metni); });
        a.innerHTML = '<span class="izu-olay-no">' + (i + 1) + '</span><span class="izu-olay-govde"><strong>' + kacis(g.ad) + "</strong>" +
          '<span class="izu-olay-meta">' + kacis((g.alt ? g.alt + ", " : "") + g.sorular.length + " soru") + "</span>" +
          (konular.length ? '<span class="izu-olay-konu">' + kacis(konular.slice(0, 4).join(", ")) + "</span>" : "") + "</span>";
        li.appendChild(a);
        ul.appendChild(li);
      });
      kap.appendChild(ul);
    }

    function olayCiz(i) {
      var g = gruplar[i];
      kap.innerHTML = "";
      var ust = el("div", "izu-olay-ust");
      var geri = el("a", "izu-olay-geri", "‹ Tüm pratikler");
      geri.href = "#";
      ust.appendChild(geri);
      kap.appendChild(ust);
      kap.appendChild(el("h2", "izu-olay-baslik", kacis(g.ad)));
      kap.appendChild(el("p", "izu-olay-meta", kacis((g.alt ? g.alt + ", " : "") + g.sorular.length + " soru")));
      var ilkOlay = null;
      g.sorular.forEach(function (s, j) {
        var k = kart(s, true);
        var o = k.querySelector(".izu-olay");
        if (o) {
          if (ilkOlay === null) { ilkOlay = s.olay; }
          else if (s.olay === ilkOlay) { o.remove(); }
        }
        k.querySelector(".izu-soru-ust").prepend(el("span", "izu-soru-no", String(j + 1)));
        kap.appendChild(k);
      });
      var alt = el("nav", "izu-olay-alt");
      if (i > 0) { var on = el("a", "izu-olay-git", "‹ " + kacis(gruplar[i - 1].ad)); on.href = "#" + gruplar[i - 1].kimlik; alt.appendChild(on); }
      alt.appendChild(el("span"));
      if (i < gruplar.length - 1) { var so = el("a", "izu-olay-git", kacis(gruplar[i + 1].ad) + " ›"); so.href = "#" + gruplar[i + 1].kimlik; alt.appendChild(so); }
      kap.appendChild(alt);
    }

    function ciz() {
      var h = decodeURIComponent(location.hash.slice(1));
      var i = -1;
      gruplar.forEach(function (g, j) {
        if (g.kimlik === h || g.sorular.some(function (s) { return s.id === h; })) i = j;
      });
      if (i < 0) listeCiz(); else olayCiz(i);
      var hedef = i >= 0 && h !== gruplar[i].kimlik ? document.getElementById(h) : null;
      if (hedef) hedef.scrollIntoView(); else window.scrollTo(0, Math.max(0, kap.getBoundingClientRect().top + window.scrollY - 96));
    }
    window.addEventListener("hashchange", ciz);
    ciz();
  }

  // Not başlıklarının yanındaki rozetler
  function rozetler() {
    var r = veri.rozetler || {};
    Object.keys(r).forEach(function (kimlik) {
      var h = document.getElementById(kimlik);
      if (!h) return;
      var konu = h.textContent.replace("¶", "").trim();
      var gruplar = {};
      r[kimlik].forEach(function (s) { (gruplar[s.etiket] = gruplar[s.etiket] || []).push(s); });
      var kap = el("span", "izu-rozetler");
      Object.keys(gruplar).forEach(function (etiket) {
        var g = gruplar[etiket];
        var b = el("button", "izu-rozet lg-press");
        b.type = "button";
        b.dataset.tur = g[0].tur;
        b.innerHTML = kacis(etiket) + (g.length > 1 ? ' <span class="izu-rozet-sayi">' + g.length + "</span>" : "");
        b.setAttribute("aria-label", etiket + ", " + g.length + " soru: " + g.map(function (s) { return s.kaynak; }).join(", "));
        b.title = g.map(function (s) { return s.kaynak; }).join(" · ");
        b.addEventListener("click", function () { pencere(g.map(function (s) { return s.id; }), etiket, konu); });
        kap.appendChild(b);
      });
      var link = h.querySelector(".headerlink");
      h.insertBefore(kap, link || null);
    });
  }

  var dlg = null;
  function pencereKur() {
    if (!dlg) {
      dlg = el("dialog", "izu-pencere");
      dlg.innerHTML = '<div class="izu-pencere-kart lg"><div class="izu-pencere-ust"><h3></h3>' +
        '<button type="button" class="izu-kapat lg-press" aria-label="Kapat">' + KAPAT + '</button></div><div class="izu-pencere-govde"></div></div>';
      document.body.appendChild(dlg);
      dlg.querySelector(".izu-kapat").addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", maddeKapat);
    }
    return dlg;
  }
  function pencere(kimlikler, etiket, konu) {
    pencereKur();
    dlg.classList.remove("izu-pencere-tablo");
    dlg.querySelector("h3").textContent = etiket + " · " + konu;
    var govde = dlg.querySelector(".izu-pencere-govde");
    govde.innerHTML = '<p class="izu-bos">Açılıyor</p>';
    dlg.showModal();
    sorular().then(function (d) {
      govde.innerHTML = "";
      d.sorular.filter(function (s) { return kimlikler.indexOf(s.id) >= 0; }).forEach(function (s) { govde.appendChild(kart(s, false)); });
    }, function () { yukleniyorHata(govde); });
  }

  // ------------------------------------------------------------ tablolar
  // Notta <span class="izu-tablo" data-tablo="t-…"></span> → küçük tablo düğmesi, tablo pencerede açılır.
  // Tablolar sekmesi: gruplu düğme listesi; birine basınca yalnız o tablo açılır (adres #t-…).
  var TABLO_IKON = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">' +
    '<rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M2 6.5h12M2 10h12M6.5 6.5v7"/></svg>';
  function tabloGovde(t) {
    var kap = el("div", "izu-tablo-govde", t.html);
    kap.querySelectorAll("table").forEach(function (tb) {
      var sar = el("div", "izu-tablo-kaydir");
      tb.parentNode.insertBefore(sar, tb);
      sar.appendChild(tb);
    });
    return kap;
  }
  function tabloPencere(t) {
    pencereKur();
    dlg.classList.add("izu-pencere-tablo");
    dlg.querySelector("h3").textContent = "Tablo · " + t.ad;
    var govde = dlg.querySelector(".izu-pencere-govde");
    govde.innerHTML = "";
    govde.appendChild(tabloGovde(t));
    dlg.showModal();
  }
  function tabloDugmeleri() {
    var tablolar = veri.tablolar || {};
    document.querySelectorAll(".md-typeset span.izu-tablo[data-tablo]").forEach(function (p) {
      var t = tablolar[p.getAttribute("data-tablo")];
      if (!t) { p.remove(); return; }
      var b = el("button", "izu-tablo-b lg-press", TABLO_IKON);
      b.type = "button";
      b.title = "Tablo: " + t.ad;
      b.setAttribute("aria-label", "Tabloyu aç: " + t.ad);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); tabloPencere(t); });
      p.replaceWith(b);
    });
  }
  function tabloEkrani() {
    var kap = document.querySelector(".izu-tablo-ekran");
    var liste = veri.tablo_liste;
    if (!kap || !liste) return;
    function listeCiz() {
      kap.innerHTML = "";
      var son = null, ul = null;
      liste.forEach(function (t) {
        if (t.grup !== son) {
          son = t.grup;
          kap.appendChild(el("h2", "izu-konu-ayrac", kacis(t.grup || "Tablolar")));
          ul = el("ul", "izu-tablo-secim");
          kap.appendChild(ul);
        }
        var li = el("li");
        var a = el("a", "izu-tablo-kart lg-press", TABLO_IKON + "<span>" + kacis(t.ad) + "</span>");
        a.href = "#" + t.id;
        li.appendChild(a);
        ul.appendChild(li);
      });
    }
    function tabloCiz(i) {
      var t = liste[i];
      kap.innerHTML = "";
      var ust = el("div", "izu-olay-ust");
      var geri = el("a", "izu-olay-geri lg-press", "‹ Tüm tablolar");
      geri.href = "#";
      ust.appendChild(geri);
      kap.appendChild(ust);
      kap.appendChild(el("h2", "izu-olay-baslik", kacis(t.ad)));
      if (t.grup) kap.appendChild(el("p", "izu-olay-meta", kacis(t.grup)));
      kap.appendChild(tabloGovde(t));
      var alt = el("nav", "izu-olay-alt");
      alt.setAttribute("aria-label", "Tablolar arasında geçiş");
      if (i > 0) { var o = el("a", "izu-olay-git lg-press", "‹ " + kacis(liste[i - 1].ad)); o.href = "#" + liste[i - 1].id; alt.appendChild(o); }
      if (i < liste.length - 1) { var n = el("a", "izu-olay-git izu-sonraki lg-press", kacis(liste[i + 1].ad) + " ›"); n.href = "#" + liste[i + 1].id; alt.appendChild(n); }
      kap.appendChild(alt);
    }
    function ciz() {
      var h = decodeURIComponent(location.hash.slice(1));
      var i = -1;
      liste.forEach(function (t, j) { if (t.id === h) i = j; });
      if (i < 0) listeCiz(); else tabloCiz(i);
      var bas = document.querySelector(".md-content__inner h1");
      if (h && bas) window.scrollTo(0, Math.max(0, bas.getBoundingClientRect().top + window.scrollY - 70));
    }
    window.addEventListener("hashchange", ciz);
    ciz();
  }

  // ------------------------------------------------------------ okuma: otomatik kaydırma + ayarlar
  // Değerler kademesiz (sürekli). hiz = saniyede piksel.
  var SINIR = {
    hiz:   { min: 8,   max: 160, ad: "Kaydırma hızı", kisa: "Hız" },
    boy:   { min: 80,  max: 140, ad: "Yazı boyu",     kisa: "Yazı" },
    satir: { min: 1.3, max: 2.2, ad: "Satır aralığı", kisa: "Satır" }
  };
  var VARSAYILAN = { hiz: 32, boy: 100, satir: 1.6 };
  function ayarlar() {
    var a;
    try { a = Object.assign({}, VARSAYILAN, JSON.parse(oku(AYAR) || "{}")); } catch (e) { a = Object.assign({}, VARSAYILAN); }
    delete a.genislik; // kaldırılan ayar
    if (a.hiz <= 5) a.hiz = [32, 14, 24, 36, 52, 72][Math.round(a.hiz)] || 32; // eski 1-5 kademeli kayıt
    Object.keys(SINIR).forEach(function (k) { a[k] = Math.min(SINIR[k].max, Math.max(SINIR[k].min, +a[k] || VARSAYILAN[k])); });
    return a;
  }
  // hız ölçeği üstel: yavaş uçta ince ayar, hızlı uçta geniş adım
  function oran(k, v) {
    var s = SINIR[k];
    return k === "hiz" ? Math.log(v / s.min) / Math.log(s.max / s.min) : (v - s.min) / (s.max - s.min);
  }
  function deger(k, o) {
    var s = SINIR[k];
    return k === "hiz" ? s.min * Math.pow(s.max / s.min, o) : s.min + o * (s.max - s.min);
  }
  function yazi(k, v) {
    if (k === "hiz") return (v / VARSAYILAN.hiz).toFixed(1).replace(".", ",") + "×";
    if (k === "boy") return "%" + Math.round(v);
    return v.toFixed(2).replace(".", ",");
  }
  var IKON = {
    hiz: '<path d="M12 4v13M7 12.5l5 5 5-5" /><path d="M6 20.5h12" />',
    boy: '<path d="M3.5 18 8 6l4.5 12M5.2 14h5.6" /><path d="M14 18l3.2-7.5 3.3 7.5M15 15.8h4.4" />',
    satir: '<path d="M5 6.5h14M5 12h14M5 17.5h14" />'
  };
  function ikon(icerik, boy) {
    return '<svg viewBox="0 0 24 24" width="' + (boy || 22) + '" height="' + (boy || 22) + '" aria-hidden="true" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icerik + "</svg>";
  }
  var GUNES = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>';
  var AY = '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>';
  function okumaAraclari() {
    if (!document.querySelector(".md-content__inner")) return;
    if (kok.classList.contains("izu-intro-on")) {   // açılış animasyonu bitince kur (2026-12-30: ana sayfada hiç gelmiyordu)
      new MutationObserver(function (_, g) {
        if (kok.classList.contains("izu-intro-on")) return;
        g.disconnect(); okumaAraclari();
      }).observe(kok, { attributes: true, attributeFilter: ["class"] });
      return;
    }
    var a = ayarlar();
    var kap = el("div", "izu-okuma");
    var surguler = Object.keys(SINIR).map(function (k) {
      return '<div class="izu-surgu-kap"><span class="izu-surgu-deger" aria-hidden="true"></span>' +
        '<div class="izu-surgu" role="slider" tabindex="0" data-k="' + k + '" aria-label="' + SINIR[k].ad + '" aria-orientation="vertical">' +
        '<span class="izu-surgu-dolgu"></span><span class="izu-surgu-ikon">' + ikon(IKON[k]) + "</span></div>" +
        '<span class="izu-surgu-ad">' + SINIR[k].kisa + "</span></div>";
    }).join("");
    kap.innerHTML =
      '<div class="izu-ayar-panel lg" id="izu-ayar-panel" role="dialog" aria-label="Okuma ayarları" hidden>' +
      '<div class="izu-surguler">' + surguler + "</div>" +
      '<div class="izu-karolar">' +
      '<button type="button" class="izu-karo izu-karo-tema" aria-pressed="false"><span class="izu-karo-ikon"></span><span class="izu-karo-yazi"><b>Görünüm</b><small></small></span></button>' +
      "</div>" +
      '<button type="button" class="izu-sifirla-ayar">Varsayılana dön</button></div>' +
      '<button type="button" class="izu-yuvarlak lg lg-press izu-ayar-dugme" aria-label="Okuma ayarları" aria-expanded="false" aria-controls="izu-ayar-panel">' +
      ikon(IKON.boy, 20) + "</button>" +
      '<button type="button" class="izu-yuvarlak lg lg-press izu-oynat" aria-label="Otomatik kaydırmayı başlat" aria-pressed="false">' +
      OYNAT + "</button>";
    document.body.appendChild(kap);
    var panel = kap.querySelector(".izu-ayar-panel"), ayarDug = kap.querySelector(".izu-ayar-dugme"), oynat = kap.querySelector(".izu-oynat");
    var temaKaro = kap.querySelector(".izu-karo-tema");

    function surguCiz(s) {
      var k = s.dataset.k, o = oran(k, a[k]);
      s.style.setProperty("--o", o.toFixed(4));
      s.classList.toggle("dolu", o > 0.2); // ikon dolgunun içinde kalınca rengi döner
      s.setAttribute("aria-valuemin", "0"); s.setAttribute("aria-valuemax", "100");
      s.setAttribute("aria-valuenow", String(Math.round(o * 100)));
      s.setAttribute("aria-valuetext", yazi(k, a[k]));
      s.parentNode.querySelector(".izu-surgu-deger").textContent = yazi(k, a[k]);
    }
    function uygula() {
      kok.style.setProperty("--izu-olcek", a.boy / 100);
      kok.style.setProperty("--izu-satir", a.satir);
      delete kok.dataset.genislik;
      kap.querySelectorAll(".izu-surgu").forEach(surguCiz);
      var koyu = document.body.getAttribute("data-md-color-scheme") === "slate";
      temaKaro.setAttribute("aria-pressed", String(koyu));
      temaKaro.querySelector(".izu-karo-ikon").innerHTML = ikon(koyu ? AY : GUNES, 20);
      temaKaro.querySelector("small").textContent = koyu ? "Koyu" : "Açık";
      sakla(AYAR, JSON.stringify(a));
    }
    uygula();

    // ---- Dikey sürgü: Denetim Merkezi'ndeki parlaklık çubuğu gibi. Parmağın gittiği kadar,
    // kademesiz değişir; sınırı aşınca lastik gibi esner, bırakınca yaylanıp oturur.
    kap.querySelectorAll(".izu-surgu").forEach(function (s) {
      var k = s.dataset.k, basY = 0, basO = 0, oynadi = false, id = null;
      function esnet(fazla) {
        // fazla: sınırın ne kadar dışına çekildi (oran). Azalan getiriyle esneme.
        var e = Math.sign(fazla) * (1 - 1 / (1 + Math.abs(fazla) * 2.2)) * 0.09;
        s.style.transformOrigin = fazla > 0 ? "50% 100%" : "50% 0%";
        s.style.setProperty("--esne", (1 + Math.abs(e)).toFixed(4));
      }
      function birak() {
        if (id === null) return;
        id = null;
        s.classList.remove("tutuluyor");
        kap.classList.remove("surukleniyor");
        s.style.setProperty("--esne", "1");
      }
      s.addEventListener("pointerdown", function (e) {
        if (e.button > 0) return;
        id = e.pointerId; s.setPointerCapture(id);
        basY = e.clientY; basO = oran(k, a[k]); oynadi = false;
        s.classList.add("tutuluyor");
        kap.classList.add("surukleniyor");
        e.preventDefault();
      });
      s.addEventListener("pointermove", function (e) {
        if (e.pointerId !== id) return;
        var dy = basY - e.clientY;
        if (!oynadi && Math.abs(dy) < 3) return;
        oynadi = true;
        var ham = basO + dy / s.clientHeight;
        var o = Math.min(1, Math.max(0, ham));
        esnet(ham > 1 ? ham - 1 : ham < 0 ? ham : 0);
        a[k] = deger(k, o);
        uygula();
      });
      s.addEventListener("pointerup", function (e) {
        if (e.pointerId !== id) return;
        if (!oynadi) { // dokununca o noktaya kayarak gider
          var r = s.getBoundingClientRect();
          s.classList.add("kayarak");
          a[k] = deger(k, Math.min(1, Math.max(0, (r.bottom - e.clientY) / r.height)));
          uygula();
          setTimeout(function () { s.classList.remove("kayarak"); }, 320);
        }
        birak();
      });
      s.addEventListener("pointercancel", birak);
      s.addEventListener("keydown", function (e) {
        var adim = { ArrowUp: 0.04, ArrowRight: 0.04, ArrowDown: -0.04, ArrowLeft: -0.04, PageUp: 0.2, PageDown: -0.2 }[e.key];
        if (e.key === "Home") adim = -1; else if (e.key === "End") adim = 1;
        if (adim === undefined) return;
        e.preventDefault();
        a[k] = deger(k, Math.min(1, Math.max(0, oran(k, a[k]) + adim)));
        uygula();
      });
    });

    temaKaro.addEventListener("click", function () {
      // Material: hedef temanın girdisine bağlı etiket, şu an seçili girdinin hemen ardındadır.
      // Etikete tıklamak hem temayı değiştirir hem de cam.js'teki daire açılışını çalıştırır.
      var koyu = document.body.getAttribute("data-md-color-scheme") === "slate";
      var hedef = document.querySelector('input[data-md-color-scheme="' + (koyu ? "default" : "slate") + '"]');
      if (!hedef) return;
      var etiket = document.querySelector('label[for="' + hedef.id + '"]');
      if (etiket) etiket.click(); else hedef.click();
      setTimeout(uygula, 60);
      setTimeout(uygula, 450); // daire açılışı bitince bir kez daha
    });
    kap.querySelector(".izu-sifirla-ayar").addEventListener("click", function () {
      a = Object.assign({}, VARSAYILAN);
      kap.querySelectorAll(".izu-surgu").forEach(function (s) { s.classList.add("kayarak"); });
      uygula();
      setTimeout(function () { kap.querySelectorAll(".izu-surgu").forEach(function (s) { s.classList.remove("kayarak"); }); }, 320);
    });

    // ---- Panel aç/kapa: düğmeden büyüyerek açılır, ona doğru küçülerek kapanır
    var kapanis = null;
    function panelAc(ac) {
      ayarDug.setAttribute("aria-expanded", String(ac));
      if (kapanis) { clearTimeout(kapanis); kapanis = null; }
      if (ac) {
        uygula();
        panel.classList.remove("kapaniyor");
        panel.hidden = false;
        kap.querySelector(".izu-surgu").focus({ preventScroll: true });
      } else if (!panel.hidden) {
        panel.classList.add("kapaniyor");
        kapanis = setTimeout(function () { panel.hidden = true; panel.classList.remove("kapaniyor"); }, az.matches ? 0 : 200);
      }
    }
    ayarDug.addEventListener("click", function () { panelAc(panel.hidden || panel.classList.contains("kapaniyor")); });
    document.addEventListener("pointerdown", function (e) { if (!panel.hidden && !kap.contains(e.target)) panelAc(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { panelAc(false); ayarDug.focus(); } });

    // ---- Otomatik kaydırma: ondalıklı konum biriktirilir, hız anında değişir.
    // Sayfa tam piksellerle kayar; aradaki piksel altı kısım metin sütununa transform ile
    // verilir. Böylece düşük hızda (ör. 8 px/sn) 1 piksellik sıçramalar görünmez, akış kesintisiz olur.
    var calisiyor = false, son = 0, konum = 0, kare = 0;
    var sutun = document.querySelector(".md-content");
    function yerlestir() {
      var tam = Math.floor(konum);
      if (tam !== Math.round(window.scrollY)) window.scrollTo({ top: tam, behavior: "instant" });
      if (sutun) sutun.style.transform = "translate3d(0," + (tam - konum).toFixed(3) + "px,0)";
    }
    function sutunuBirak() { if (sutun) { sutun.style.transform = ""; sutun.style.willChange = ""; } }
    function dur() {
      if (!calisiyor) return;
      calisiyor = false;
      cancelAnimationFrame(kare);
      sutunuBirak();
      oynat.innerHTML = OYNAT;
      oynat.setAttribute("aria-pressed", "false");
      oynat.setAttribute("aria-label", "Otomatik kaydırmayı başlat");
    }
    function adim(t) {
      if (!calisiyor) return;
      var dt = son ? Math.min(64, t - son) : 16;
      son = t;
      // okuyucu elle kaydırdıysa oradan devam et
      if (Math.abs(window.scrollY - Math.floor(konum)) > 2) konum = window.scrollY;
      konum += a.hiz * dt / 1000;
      yerlestir();
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) { dur(); return; }
      kare = requestAnimationFrame(adim);
    }
    oynat.addEventListener("click", function () {
      if (calisiyor) { dur(); return; }
      calisiyor = true; son = 0; konum = window.scrollY;
      if (sutun) sutun.style.willChange = "transform";
      oynat.innerHTML = DURAKLAT;
      oynat.setAttribute("aria-pressed", "true");
      oynat.setAttribute("aria-label", "Otomatik kaydırmayı durdur");
      kare = requestAnimationFrame(adim);
    });
    // Okuyucu sayfayı kendisi kaydırırsa durur; okuma araçlarına dokunmak durdurmaz
    // (hızı kaydırma sürerken ayarlayabilmek için).
    function disaridan(e) { return !kap.contains(e.target); }
    window.addEventListener("wheel", function (e) { if (disaridan(e)) dur(); }, { passive: true });
    window.addEventListener("touchstart", function (e) { if (disaridan(e)) dur(); }, { passive: true });
    window.addEventListener("keydown", function (e) {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].indexOf(e.key) >= 0 && e.target === document.body) dur();
    });
    document.addEventListener("pointerdown", function (e) { if (disaridan(e)) dur(); });
  }

  var KAPAT = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var OYNAT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var DURAKLAT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6v12M15 6v12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  // ------------------------------------------------------------ içindekiler: sağda yüzen cam panel (geniş ekran, ör. iPad yatay)
  // Kenardaki tutamaktan (ya da panelin kendisinden yatay kaydırarak) sürüklenir: parmağı izler, bırakınca
  // hıza ve konuma göre açılır/kapanır; tutamağa dokunmak da aç/kapa yapar. Durum localStorage "izu-toc";
  // main.html sayfa çizilmeden <html>'e "izu-toc-kapali" koyar.
  function tocPaneli() {
    var sb = document.querySelector(".md-sidebar--secondary");
    if (!sb) return;
    if (sb.hidden || !sb.querySelector(".md-nav__link")) { kok.classList.add("izu-toc-yok"); return; }
    var genis = window.matchMedia("(min-width: 60em)");
    var ust = function () {
      var h = document.querySelector(".md-header");
      if (h) kok.style.setProperty("--izu-toc-ust", Math.round(h.getBoundingClientRect().bottom) + "px");
    };
    requestAnimationFrame(ust);   // ilk çizimden sonra ölç: açılışta tüm sayfanın düzenini erken hesaplatmasın
    window.addEventListener("resize", ust);

    var t = el("button", "izu-toc-tutamak", '<span aria-hidden="true"></span>');
    t.type = "button";
    sb.appendChild(t);
    var yaz = function () {
      var acik = !kok.classList.contains("izu-toc-kapali");
      t.setAttribute("aria-expanded", acik ? "true" : "false");
      t.setAttribute("aria-label", acik ? "İçindekileri gizle" : "İçindekileri göster");
      t.title = t.getAttribute("aria-label");
    };
    var ayarla = function (kapali) {
      sb.style.transform = "";
      sb.classList.remove("izu-surukle");
      kok.classList.toggle("izu-toc-kapali", kapali);
      sakla("izu-toc", kapali ? "kapali" : "acik");
      yaz();
    };
    yaz();

    // sürükleme: x = 0 açık, x = W kapalı (panel sağa kayar)
    var d = null, susturTik = false;
    var genislik = function () { return sb.getBoundingClientRect().width + 12; };
    function bas(e, tutamaktan) {
      if (!genis.matches || (e.pointerType === "mouse" && e.button !== 0)) return;
      var W = genislik();
      d = { x0: e.clientX, y0: e.clientY, bas: kok.classList.contains("izu-toc-kapali") ? W : 0, W: W,
            kilit: tutamaktan ? "x" : null, oynadi: false, id: e.pointerId, son: [{ t: e.timeStamp, x: e.clientX }], tut: tutamaktan };
    }
    function oyna(e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.kilit) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        d.kilit = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (d.kilit !== "x") { d = null; return; }
      if (!d.oynadi && Math.abs(dx) < 4) return;
      if (!d.oynadi) { d.oynadi = true; sb.classList.add("izu-surukle"); try { sb.setPointerCapture(d.id); } catch (_) {} }
      var x = d.bas + dx;
      if (x < 0) x = -Math.sqrt(-x) * 2.2;            // sınırda esner
      if (x > d.W) x = d.W + Math.sqrt(x - d.W) * 2.2;
      sb.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      d.x = x;
      d.son.push({ t: e.timeStamp, x: e.clientX });
      if (d.son.length > 5) d.son.shift();
      e.preventDefault();
    }
    function birak(e) {
      if (!d || e.pointerId !== d.id) return;
      var s = d; d = null;
      if (!s.oynadi) { if (s.tut) ayarla(!kok.classList.contains("izu-toc-kapali")); return; }
      susturTik = true; setTimeout(function () { susturTik = false; }, 0);
      var a = s.son[0], b = s.son[s.son.length - 1];
      var hiz = (b.x - a.x) / Math.max(1, b.t - a.t);    // px/ms, + = kapanış yönü
      var kapali = Math.abs(hiz) > 0.35 ? hiz > 0 : s.x > s.W / 2;
      // kalan yolu bırakılan yerden yaylanarak tamamlasın
      sb.classList.remove("izu-surukle");
      requestAnimationFrame(function () { ayarla(kapali); });
    }
    t.addEventListener("pointerdown", function (e) { bas(e, true); e.preventDefault(); });
    sb.addEventListener("pointerdown", function (e) { if (e.target !== t && !t.contains(e.target)) bas(e, false); });
    window.addEventListener("pointermove", oyna, { passive: false });
    window.addEventListener("pointerup", birak);
    window.addEventListener("pointercancel", function (e) { if (d && e.pointerId === d.id) { d = null; ayarla(kok.classList.contains("izu-toc-kapali")); } });
    sb.addEventListener("click", function (e) { if (susturTik) { e.preventDefault(); e.stopPropagation(); } }, true);
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ayarla(!kok.classList.contains("izu-toc-kapali")); } });
    // ilk çizimde animasyon oynamasın
    requestAnimationFrame(function () { requestAnimationFrame(function () { kok.classList.add("izu-toc-hazir"); }); });
  }

  // ------------------------------------------------------------ okuma modu (göz düğmesi, 2026-12-21, kullanıcı istedi)
  // Üst çubukta tema düğmesinin hemen solunda, her sayfada. Açıkken açık/koyu temalar okuma paletine geçer
  // (tokens.css → :root[data-okuma]: krem kâğıt + antrasit yazı / #121212 + yumuşak gri; satır aralığı 1,7, satır ≈ 68 karakter).
  // Kapalıyken asıl temalar (kemik beyazı / tam siyah) aynen döner. Seçim localStorage "izu-goz"; main.html sayfa çizilmeden uygular.
  var GOZ_IKON = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M2.5 12c2.3-4.2 5.6-6.3 9.5-6.3s7.2 2.1 9.5 6.3c-2.3 4.2-5.6 6.3-9.5 6.3S4.8 16.2 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  function okumaModu() {
    var tema = document.querySelector('.md-header [data-md-component="palette"]');
    if (!tema || document.querySelector(".md-header .izu-goz")) return;
    var b = el("button", "izu-goz lg-press", GOZ_IKON);
    b.type = "button";
    tema.parentNode.insertBefore(b, tema);
    function goster() {
      var acik = kok.hasAttribute("data-okuma");
      b.setAttribute("aria-pressed", acik ? "true" : "false");
      b.setAttribute("aria-label", acik ? "Okuma modunu kapat" : "Okuma modunu aç");
      b.title = b.getAttribute("aria-label");
    }
    goster();
    b.addEventListener("click", function () {
      var ac = !kok.hasAttribute("data-okuma");
      kok.classList.add("izu-goz-gecis");
      if (ac) kok.setAttribute("data-okuma", ""); else kok.removeAttribute("data-okuma");
      sakla("izu-goz", ac ? "1" : "0");
      goster();
      setTimeout(function () { kok.classList.remove("izu-goz-gecis"); }, 520);
    });
    // başka sekmede ya da geri tuşuyla dönülünce
    new MutationObserver(goster).observe(kok, { attributes: true, attributeFilter: ["data-okuma"] });
  }

  // ------------------------------------------------------------ okuma yüzdesi: üst çubukta, tema düğmesinin solunda cam halka
  // Yalnız not sayfalarında (Notlar sekmesi açıkken). Kaydırdıkça notun ne kadarının okunduğunu gösterir;
  // halka ve sayı hedefe yaylanarak yaklaşır, %100'de bir kez hafifçe nabız atar.
  function okumaYuzdesi() {
    var sekme = document.querySelector(".izu-sekmeler a");
    var yazi = document.querySelector(".md-content__inner");
    var tema = document.querySelector(".md-header .izu-goz") || document.querySelector('.md-header [data-md-component="palette"]');
    if (!sekme || sekme.getAttribute("aria-current") !== "page" || !yazi || !tema || yazi.querySelector(".izu-bos")) return;
    var R = 15, C = 2 * Math.PI * R;
    var h = el("div", "izu-yuzde lg",
      '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="izu-yuzde-iz" cx="18" cy="18" r="' + R + '"/>' +
      '<circle class="izu-yuzde-dolu" cx="18" cy="18" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/></svg>' +
      '<span class="izu-yuzde-sayi"><small>%</small><span>0</span></span>');
    h.setAttribute("role", "progressbar");
    h.setAttribute("aria-label", "Okunan kısım");
    h.setAttribute("aria-valuemin", "0");
    h.setAttribute("aria-valuemax", "100");
    tema.parentNode.insertBefore(h, tema);
    tumAciklamalar(h);
    var dolu = h.querySelector(".izu-yuzde-dolu"), sayi = h.querySelector(".izu-yuzde-sayi span");
    var hedef = 0, gorunen = 0, kare = 0, son = -1, bitti = false;
    function olc() {
      var alt = yazi.getBoundingClientRect().bottom + window.scrollY;   // notun sonu
      var yol = alt - window.innerHeight;
      hedef = yol <= 0 ? 100 : Math.max(0, Math.min(100, window.scrollY / yol * 100));
      if (!kare) kare = requestAnimationFrame(ciz);
    }
    function ciz() {
      kare = 0;
      var fark = hedef - gorunen;
      gorunen = az.matches || Math.abs(fark) < 0.05 ? hedef : gorunen + fark * 0.18;
      dolu.setAttribute("stroke-dashoffset", (C * (1 - gorunen / 100)).toFixed(2));
      var n = Math.round(gorunen);
      if (n !== son) {
        son = n;
        sayi.textContent = n;
        h.setAttribute("aria-valuenow", n);
        h.title = "Notun %" + n + "'i okundu";
        if (n === 100 && !bitti) { bitti = true; h.classList.remove("izu-yuzde-tam"); void h.offsetWidth; h.classList.add("izu-yuzde-tam"); }
        if (n < 97) bitti = false;
      }
      if (gorunen !== hedef) kare = requestAnimationFrame(ciz);
    }
    window.addEventListener("scroll", olc, { passive: true });
    window.addEventListener("resize", olc);
    if (window.ResizeObserver) new ResizeObserver(olc).observe(yazi);   // açıklama açılınca not uzar; ilk ölçümü de bu yapar
    else requestAnimationFrame(olc);
  }

  // ------------------------------------------------------------ tüm açıklamaları aç/kapa (2026-12-20, kullanıcı istedi)
  // Yüzde halkasının solunda "i" düğmesi: sayfadaki bütün izu-not açıklamalarını birden açar/kapar.
  // Ayrıntıyı hep okumak isteyen tek tek basmasın; seçim localStorage "izu-aciklama" ile sayfalar arasında kalır.
  // Açınca/kapayınca ekrandaki satır yerinde kalsın diye geçişsiz uygulanır ve kaydırma o satıra göre düzeltilir.
  function tumAciklamalar(yuzde) {
    var dugmeler = [].slice.call(document.querySelectorAll(".md-typeset .izu-not-b"));
    if (!dugmeler.length) return;
    var b = el("button", "izu-hepsi lg-press", NOT_IKON.replace(/width="15" height="15"/, 'width="17" height="17"'));
    b.type = "button";
    yuzde.parentNode.insertBefore(b, yuzde);
    function uygula(ac, anlik) {
      b.setAttribute("aria-pressed", ac ? "true" : "false");
      b.setAttribute("aria-label", ac ? "Tüm açıklamaları kapat" : "Tüm açıklamaları aç");
      b.title = b.getAttribute("aria-label");
      // ekranın üstündeki ilk blok: değişiklikten sonra aynı yerde kalsın
      var cap = null, capY = 0;
      if (anlik) {
        var bloklar = document.querySelectorAll(".md-content__inner > *");
        for (var i = 0; i < bloklar.length; i++) {
          var r = bloklar[i].getBoundingClientRect();
          if (r.bottom > 60 && !bloklar[i].classList.contains("izu-not-kutu")) { cap = bloklar[i]; capY = r.top; break; }
        }
        document.documentElement.classList.add("izu-anlik");
      }
      dugmeler.forEach(function (d) {
        var kutu = document.getElementById(d.getAttribute("aria-controls"));
        if (!kutu || (d.getAttribute("aria-expanded") === "true") === ac) return;
        kutuAcKapa(d, kutu);
      });
      if (anlik) {
        if (cap && window.scrollY > 0) window.scrollBy(0, cap.getBoundingClientRect().top - capY);
        requestAnimationFrame(function () { document.documentElement.classList.remove("izu-anlik"); });
      }
    }
    var acik = oku("izu-aciklama") === "1";
    if (acik) uygula(true, true); else uygula(false, false);
    b.addEventListener("click", function () {
      acik = b.getAttribute("aria-pressed") !== "true";
      sakla("izu-aciklama", acik ? "1" : "0");
      uygula(acik, true);
    });
  }

  // ------------------------------------------------------------ satır içi açıklama, hocanın sözü, pratik işareti
  // Notta: <span class="izu-not">açıklama</span> (satırın yanında küçük düğme olur, açıklama paragrafın altında açılır);
  // başlıkta <span class="izu-onem" data-soz="…">!!</span> (ünleme dokununca hocanın sözü başlığın altında açılır);
  // <span class="izu-olay" data-soru="p01-ferhat">Pratik</span> (ilgili pratik kartını pencerede açar).
  var NOT_IKON = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="3.4" r="1.45" fill="currentColor"/><rect x="6.7" y="6.3" width="2.6" height="7.6" rx="1.3" fill="currentColor"/></svg>';
  function kutuAcKapa(b, kutu) {
    var acik = b.getAttribute("aria-expanded") === "true";
    b.setAttribute("aria-expanded", acik ? "false" : "true");
    kutu.classList.toggle("izu-acik", !acik);
    kutu.setAttribute("aria-hidden", acik ? "true" : "false");
  }
  function kutuYap(sinif, icerik) {
    var kutu = el("div", "izu-not-kutu " + sinif);
    kutu.setAttribute("aria-hidden", "true");
    var ic = el("div", "izu-not-ic");
    if (typeof icerik === "string") ic.innerHTML = icerik; else ic.appendChild(icerik);
    kutu.appendChild(ic);
    return kutu;
  }
  function blokSonu(n) {   // düğmenin ait olduğu blok (paragraf, liste maddesi, başlık)
    while (n && n.parentElement && !/^(P|LI|H[1-6]|TD|BLOCKQUOTE)$/.test(n.tagName)) n = n.parentElement;
    return n;
  }
  // Başlıkta <span class="izu-ileri" data-ileri="s16-1a s16-1a7"></span>: konu burada kısaca geçiyor, asıl anlatımı ileride.
  var ILERI_IKON = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 2.8v3.7a3.6 3.6 0 0 0 3.6 3.6h5.8M9.6 7l3.1 3.1-3.1 3.1"/></svg>';
  function baslikYazi(h) {
    var k = h.cloneNode(true);
    k.querySelectorAll("button, .izu-onem, .izu-rozet, .izu-ileri, .headerlink").forEach(function (x) { x.remove(); });
    return k.textContent.replace(/\s+/g, " ").trim();
  }
  function ileriYol(h) {   // "§ 16. … › A. PROTESTO": hedefin üstündeki § başlığı + kendi adı
    var ust = h;
    while (ust && ust.tagName !== "H2") ust = ust.previousElementSibling;
    var no = ust && ust !== h ? (baslikYazi(ust).match(/^§\s*\d+/) || [""])[0] : "";
    return (no ? no + " › " : "") + baslikYazi(h);
  }
  function satirIci() {
    var say = 0;
    document.querySelectorAll(".md-typeset span.izu-not").forEach(function (s) {
      var blok = blokSonu(s.parentElement);
      if (!blok) return;
      var parca = document.createDocumentFragment();
      while (s.firstChild) parca.appendChild(s.firstChild);
      var kutu = kutuYap("izu-not-acik", parca);
      kutu.id = "izu-not-" + (++say);
      var b = el("button", "izu-not-b lg-press", NOT_IKON);
      b.type = "button";
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-controls", kutu.id);
      b.setAttribute("aria-label", "Açıklama");
      s.replaceWith(b);
      // aynı blokta birden çok düğme varsa kutular sırayla dizilir
      var son = blok.nextElementSibling, onceki = blok;
      while (son && son.classList.contains("izu-not-kutu")) { onceki = son; son = son.nextElementSibling; }
      onceki.after(kutu);
      b.addEventListener("click", function (e) { e.preventDefault(); kutuAcKapa(b, kutu); });
    });
    document.querySelectorAll(".md-typeset .izu-onem[data-soz]").forEach(function (u) {
      var h = blokSonu(u.parentElement);
      if (!h) return;
      var kutu = kutuYap("izu-soz-kutu", '<span class="izu-soz-kim">Hoca derste</span>' + kacis(u.getAttribute("data-soz")));
      kutu.id = "izu-soz-" + (++say);
      u.setAttribute("role", "button");
      u.setAttribute("tabindex", "0");
      u.setAttribute("aria-expanded", "false");
      u.setAttribute("aria-controls", kutu.id);
      u.setAttribute("aria-label", "Hocanın bu konudaki sözü");
      u.classList.add("izu-soz-var");
      h.after(kutu);
      var ac = function (e) { e.preventDefault(); e.stopPropagation(); kutuAcKapa(u, kutu); };
      u.addEventListener("click", ac);
      u.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") ac(e); });
    });
    document.querySelectorAll(".md-typeset span.izu-ileri[data-ileri]").forEach(function (s) {
      var h = blokSonu(s.parentElement);
      if (!h) return;
      var ic = '<span class="izu-ileri-ad">Asıl anlatımı ileride:</span>';
      s.getAttribute("data-ileri").split(/\s+/).forEach(function (k) {
        var hedef = document.getElementById(k);
        if (hedef) ic += '<a class="izu-ileri-git" href="#' + k + '">' + kacis(ileriYol(hedef)) + "</a>";
      });
      var kutu = kutuYap("izu-ileri-kutu", ic);
      kutu.id = "izu-ileri-" + (++say);
      var b = el("button", "izu-ileri-b lg-press", ILERI_IKON);
      b.type = "button";
      b.title = "Asıl anlatımı ileride";
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-controls", kutu.id);
      b.setAttribute("aria-label", "Asıl anlatımı ileride, yerini göster");
      s.replaceWith(b);
      h.after(kutu);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); kutuAcKapa(b, kutu); });
    });
    document.querySelectorAll(".md-typeset span.izu-olay[data-soru]").forEach(function (p) {
      var b = el("button", "izu-olay lg-press", kacis(p.textContent || "Pratik"));
      b.type = "button";
      b.setAttribute("aria-label", "İlgili pratiği aç: " + (p.getAttribute("title") || p.textContent));
      var kimlikler = p.getAttribute("data-soru").split(/\s+/);
      var konu = p.getAttribute("title") || "";
      b.addEventListener("click", function () { pencere(kimlikler, "Pratik", konu); });
      p.replaceWith(b);
    });
  }

  // ------------------------------------------------------------ başlat
  function basla() {
    satirIci();
    tabloDugmeleri();
    tabloEkrani();
    rozetler();
    liste();
    tocPaneli();
    okumaAraclari();
    okumaModu();
    okumaYuzdesi();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla);
  else basla();
})();

/* PDF menüsü: dışarı dokununca ya da bir seçenek seçilince kapanır */
document.addEventListener("click", (e) => {
  document.querySelectorAll("details.izu-pdf-menu[open]").forEach((d) => {
    if (!d.contains(e.target) || e.target.closest(".izu-pdf-liste a")) d.removeAttribute("open");
  });
});
