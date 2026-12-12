// SC5 · "Dinleyerek bak": bir tabloya dokunmadan, uzun ve yavaş bakmak. Rehber anlatır, tablo ayrıntıdan ayrıntıya
// kendiliğinden süzülür. Uygulamadaki karşılığı: nora-sanat NoraSanat/Ekranlar/Dinle/DinleEkrani.swift (Neon'un "Yön 3 ·
// Canlı Ses · Kelime Akışı"; tasarım dalı neon/dinle-tasarim, tasarim/dinle/yon-3.html, BENIOKU.md), DinleOynatici.swift,
// DinleSesi.swift; akış NoraCekirdek Dinle/DinlemePlani.swift (`DinlemePlani.tam`) → js/dinleme.js.
// Başlangıç: tablo, ad, künye, tek satır tanıtım, hız (1× / 1,5× / 2×), Sesli / Altyazı, "Dinlemeye başla".
// Anlatım: tablo tam ekran, altta kelime kelime aydınlanan altyazı, en altta parçalı ilerleme rayı; dokununca denetimler
// açılır, 3,5 sn sonra kaybolur. Bitiş: tablonun tamamı, "Tur tamamlandı", "Bir daha" ve "Kapat".
// Ses: parçanın doğal ses kaydı varsa o (data/ses_dizini.json, js/hikayeSesi.js); yoksa tarayıcının Türkçe sesi; o da
// yoksa (ya da Altyazı seçiliyse) sessiz zamanlayıcı, yazı yine akar. Kamera uygulamadaki `DinleKamerasi`'nın sade hali:
// CSS geçişi (konum eğrisi cubic-bezier(0.42, 0, 0.18, 1)); hareket azaltılmışsa tablo kıpırdamaz.
import * as S from '../hikayeSesi.js';
import * as D from '../dinleme.js';
import { kacis } from '../yardimci.js';
import { ikon } from '../tasarim.js';
import { hareketAz } from '../gecis.js';
import { uzakAdres } from '../gorsel.js';
import { jsonGetir } from './ortak.js';

const HIZ_ANAHTARI = 'sanat-atlasi:dinle-hizi';
const SESSIZ_ANAHTARI = 'sanat-atlasi:dinle-sessiz';
const oku = (a, v) => {
  try {
    const x = localStorage.getItem(a);
    return x == null ? v : JSON.parse(x);
  } catch {
    return v;
  }
};
const yaz = (a, v) => {
  try {
    localStorage.setItem(a, JSON.stringify(v));
  } catch {}
};

let dizinSozu = null;
function sesDizini() {
  if (!dizinSozu)
    dizinSozu = jsonGetir('data/ses_dizini.json')
      .then((j) => S.dizinAl(j))
      .catch(() => ((dizinSozu = null), null));
  return dizinSozu;
}

const sessizMi = () => typeof window !== 'undefined' && (window.__atlasSesYok === true || !('speechSynthesis' in window));
const hizYazisi = (h) => (h === 1.5 ? '1,5×' : `${h}×`);

// k: js/dinleme.js kaynak(...) sonucu; gorsel: tablonun adresi (yedek: yedekAdres)
export function dinleAc({ kaynak: k, gorsel, yedekAdres = null }) {
  const eski = document.querySelector('dialog.dn');
  if (eski) eski.remove();
  const dlg = document.createElement('dialog');
  dlg.className = 'dn';
  dlg.dataset.test = 'dinle-ekrani';
  dlg.setAttribute('aria-label', `Dinleyerek bak: ${k.baslik}`);
  const kunyeAlt = [k.sanatci, k.tarih].filter(Boolean).join(' · ');
  dlg.innerHTML = `
    <div class="dn-sahne" data-dn-sahne><img class="dn-tablo" data-dn-tablo alt="${kacis(k.baslik)}" decoding="async"><span class="dn-isik" aria-hidden="true"></span></div>
    <div class="dn-perde" aria-hidden="true"></div>
    <button type="button" class="dn-daire dn-kapat" data-dn-kapat aria-label="Kapat" data-test="dinle-kapat">${ikon('kapat', 18, 1.7)}</button>
    <section class="dn-baslangic" data-dn-baslangic>
      <p class="dn-ust">Sesli rehber · Dinleyerek bak</p>
      <h2 class="dn-ad">${kacis(k.baslik)}</h2>
      ${kunyeAlt ? `<p class="dn-kunye">${kacis(kunyeAlt)}</p>` : ''}
      <p class="dn-tanitim" data-dn-tanitim data-test="dinle-tanitim"></p>
      <div class="dn-secim">
        <div class="dn-hizlar" role="group" aria-label="Dinleme hızı" data-test="dinle-hiz">${D.HIZLAR.map((h) => `<button type="button" data-dn-hiz="${h}">${hizYazisi(h)}</button>`).join('')}</div>
        <button type="button" class="dn-kapsul" data-dn-sessiz data-test="dinle-sessiz"></button>
      </div>
      <button type="button" class="dn-basla" data-dn-basla data-test="dinle-basla" disabled>${ikon('kulaklik', 18, 1.7)}<span>Dinlemeye başla</span></button>
    </section>
    <section class="dn-anlatim" data-dn-anlatim hidden>
      <div class="dn-alt">
        <p class="dn-baslik" data-dn-baslik data-test="dinle-baslik"><span class="dn-dalga" aria-hidden="true"><i></i><i></i><i></i></span><span data-dn-baslik-yazi></span></p>
        <p class="dn-altyazi" data-dn-altyazi data-test="dinle-altyazi" aria-live="polite"></p>
        <div class="dn-ray" data-dn-ray data-test="dinle-ray" aria-hidden="true"></div>
      </div>
      <div class="dn-denetim" data-dn-denetim data-test="dinle-denetim">
        <button type="button" class="dn-daire" data-dn-geri aria-label="Önceki adım">${ikon('geri', 18, 1.7)}</button>
        <button type="button" class="dn-daire dn-oynat" data-dn-oynat aria-label="Duraklat" data-test="dinle-oynat">${ikon('duraklat', 20, 1.7)}</button>
        <button type="button" class="dn-daire" data-dn-ileri aria-label="Sonraki adım" data-test="dinle-ileri">${ikon('ileri', 18, 1.7)}</button>
        <button type="button" class="dn-kapsul dn-hiz-tek" data-dn-hiz-tek aria-label="Dinleme hızı"></button>
      </div>
    </section>
    <section class="dn-bitis" data-dn-bitis data-test="dinle-bitis" hidden>
      <p class="dn-ust">Tur tamamlandı</p>
      <h2 class="dn-ad dn-ad-italik">${kacis(k.baslik)}</h2>
      <p class="dn-kunye" data-dn-ozet data-test="dinle-ozet"></p>
      <div class="dn-bitis-dugmeler">
        <button type="button" class="dn-kapsul" data-dn-bir-daha data-test="dinle-bir-daha">Bir daha</button>
        <button type="button" class="dn-basla" data-dn-kapat>Kapat</button>
      </div>
    </section>`;
  document.body.append(dlg);
  dlg.showModal();
  document.documentElement.classList.add('dn-acik');

  const $ = (s) => dlg.querySelector(s);
  const sahne = $('[data-dn-sahne]');
  const img = $('[data-dn-tablo]');
  const durgun = () => hareketAz();
  let hiz = D.HIZLAR.includes(oku(HIZ_ANAHTARI, 1)) ? oku(HIZ_ANAHTARI, 1) : 1;
  let sessiz = oku(SESSIZ_ANAHTARI, false) === true;
  let plan = null;
  let dizin = null;
  let resimHazir = false;

  // ---------- seçimler ----------
  function secimleriYaz() {
    dlg.querySelectorAll('[data-dn-hiz]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dnHiz) === hiz)));
    const sb = $('[data-dn-sessiz]');
    sb.innerHTML = sessiz ? `${ikon('metin', 16, 1.7)}<span>Altyazı</span>` : `${ikon('kulaklik', 16, 1.7)}<span>Sesli</span>`;
    sb.classList.toggle('vurgu', !sessiz);
    sb.setAttribute('aria-label', sessiz ? 'Yalnız altyazı' : 'Sesli');
    $('[data-dn-hiz-tek]').textContent = hizYazisi(hiz);
  }
  secimleriYaz();
  const hazirMi = () => {
    $('[data-dn-basla]').disabled = !(plan && resimHazir);
  };

  // ---------- kamera ----------
  function taban() {
    const r = sahne.getBoundingClientRect();
    const iw = img.naturalWidth || 1;
    const ih = img.naturalHeight || 1;
    const s = Math.min(r.width / iw, r.height / ih);
    return { sahne: { w: r.width, h: r.height }, taban: { w: iw * s, h: ih * s } };
  }
  function kameraKur(kutu, tur, sure) {
    const { sahne: sh, taban: tb } = taban();
    img.style.width = `${tb.w}px`;
    img.style.height = `${tb.h}px`;
    const k = durgun() ? D.kamera(null, tb, sh) : D.kamera(kutu, tb, sh, tur);
    img.style.transitionDuration = durgun() ? '0s' : `${Math.max(0.01, sure / hiz).toFixed(2)}s`;
    img.style.transform = `translate(-50%, -50%) translate(${k.tx.toFixed(1)}px, ${k.ty.toFixed(1)}px) scale(${k.s.toFixed(4)})`;
    sahne.dataset.kip = kutu && tur === 'nokta' ? 'nokta' : 'tam';
  }

  // ---------- yükleme ----------
  img.onload = () => {
    resimHazir = true;
    hazirMi();
  };
  img.onerror = () => {
    if (yedekAdres && img.src !== yedekAdres) img.src = yedekAdres;
  };
  img.src = gorsel;
  sesDizini().then((dz) => {
    if (!dlg.isConnected) return;
    dizin = dz;
    plan = D.plan(k, dizin);
    $('[data-dn-tanitim]').textContent = D.tanitim(plan);
    $('[data-dn-ray]').innerHTML = plan.adimlar.map((a) => `<i style="flex-grow:${Math.max(1, D.adimSuresi(a)).toFixed(1)}"><b></b></i>`).join('');
    hazirMi();
  });

  // ---------- oynatıcı ----------
  const o = { sira: 0, an: 0, caliyor: false, motor: 'sessiz', akis: null, kelime: -1, bekliyor: false, adimBasi: 0 };
  let oturum = 0;
  let ses = null;
  let saat = null;
  let sonTik = 0;
  let sesBaslangici = null;
  let gizle = null;
  const akislar = new Map();

  function durdurMotor() {
    oturum++;
    if (ses) {
      ses.onended = ses.onerror = ses.onplaying = null;
      try {
        ses.pause();
      } catch {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    sesBaslangici = null;
  }

  // Adımın evreleri (sn, 1× hızda): 0..gecikme bekleme, sonra söz (konusma), sonra sessizlik; kamera 0'da yola çıkar
  const adim = () => plan.adimlar[o.sira];
  function adimaGit(i, { cal = true } = {}) {
    durdurMotor();
    o.sira = Math.max(0, Math.min(plan.adimlar.length - 1, i));
    o.an = 0;
    o.kelime = -1;
    const a = adim();
    o.akis = akislar.get(a.kayit) || S.tahminiAkis(a.metin, a.konusma);
    const gecis = a.tur === 'acilis' ? 1.2 : a.tur === 'nokta' ? Math.min(4.4, Math.max(2.9, a.yaklasma * 0.5)) : a.tur === 'kapanis' ? 3.4 : 3.1;
    kameraKur(a.kutu, a.tur, gecis);
    $('[data-dn-baslik-yazi]').textContent = a.tur === 'nokta' ? a.baslik : a.tur === 'acilis' ? k.baslik : a.tur === 'kapanis' ? 'Kapanış' : 'Hikâyesi';
    $('[data-dn-baslik]').dataset.tur = a.tur;
    rayYaz();
    altyaziYaz();
    if (cal) {
      o.caliyor = true;
      sozuBekle();
    }
  }

  // gecikme dolunca söz başlar
  function sozuBekle() {
    const a = adim();
    const no = oturum;
    o.motor = 'bekleme';
    o.adimBasi = performance.now() - (o.an / 1) * 1000;
    clearTimeout(o.bekleme);
    const kalan = Math.max(0, a.gecikme - o.an) / hiz;
    o.bekleme = setTimeout(() => no === oturum && o.caliyor && sozuBaslat(no), kalan * 1000);
    saatKur();
  }

  async function akisGetir(a, adres) {
    if (akislar.has(a.kayit)) return akislar.get(a.kayit);
    try {
      const y = await fetch(adres);
      const x = y.ok ? S.akisAl(await y.json()) : null;
      if (x && x.metin === a.metin) {
        akislar.set(a.kayit, x);
        return x;
      }
    } catch {}
    return null;
  }

  function sozuBaslat(no) {
    const a = adim();
    if (!a.konusma || !a.metin) return sozBitti(no);
    const soz = Math.max(0, o.an - a.gecikme);
    const adres = !sessiz && a.kayit ? S.kayitAdresleri(dizin, a.kayit, uzakAdres()) : null;
    if (adres && !window.__atlasKayitYok) {
      o.motor = 'kayit';
      o.bekliyor = true;
      if (!ses) {
        ses = new Audio();
        ses.preload = 'auto';
      }
      akisGetir(a, adres.json).then((x) => {
        if (x && no === oturum) o.akis = x;
      });
      let dondu = false;
      const telefonaDon = () => {
        if (dondu || no !== oturum) return;
        dondu = true;
        telefonla(no);
      };
      ses.onerror = telefonaDon;
      ses.onended = () => no === oturum && sozBitti(no);
      ses.onplaying = () => no === oturum && (o.bekliyor = false);
      ses.src = adres.mp3;
      ses.playbackRate = hiz;
      try {
        ses.currentTime = soz;
      } catch {}
      const p = ses.play();
      if (p && p.catch) p.catch(telefonaDon);
      setTimeout(() => o.bekliyor && no === oturum && telefonaDon(), 4000);
      return;
    }
    telefonla(no);
  }

  // tarayıcının sesi; olmazsa sessiz zamanlayıcı
  function telefonla(no) {
    if (no !== oturum) return;
    if (ses) {
      ses.onended = ses.onerror = ses.onplaying = null;
      try {
        ses.pause();
      } catch {}
    }
    o.bekliyor = false;
    const a = adim();
    o.akis = S.tahminiAkis(a.metin, a.konusma);
    if (sessiz || sessizMi()) {
      o.motor = 'sessiz';
      return;
    }
    o.motor = 'ses';
    const ss = window.speechSynthesis;
    const k0 = Math.max(0, S.kelimeAni(o.akis, Math.max(0, o.an - a.gecikme)));
    const bas = o.akis.kelimeler[k0] ? o.akis.kelimeler[k0].a : 0;
    const u = new SpeechSynthesisUtterance(a.metin.slice(bas));
    u.lang = 'tr-TR';
    const tr = ss.getVoices().filter((v) => /^tr[-_]/i.test(v.lang) || v.lang === 'tr');
    if (tr.length) u.voice = tr.find((v) => /enhanced|premium|geliş/i.test(v.name)) || tr.find((v) => v.default) || tr[0];
    u.rate = Math.min(2, 0.95 * hiz);
    let basladi = false;
    u.onstart = () => {
      if (no !== oturum) return;
      basladi = true;
      sesBaslangici = { kelime: k0, zaman: performance.now() };
    };
    u.onboundary = (ev) => {
      if (no !== oturum || ev.name === 'sentence') return;
      const kk = S.kelimeKonumu(o.akis, bas + (ev.charIndex || 0));
      if (kk >= 0) {
        sesBaslangici = { kelime: kk, zaman: performance.now() };
        o.an = a.gecikme + o.akis.kelimeler[kk].bas;
      }
    };
    u.onend = () => no === oturum && basladi && sozBitti(no);
    u.onerror = (ev) => {
      if (no !== oturum || (ev && (ev.error === 'interrupted' || ev.error === 'canceled'))) return;
      o.motor = 'sessiz';
    };
    ss.speak(u);
    setTimeout(() => {
      if (!basladi && no === oturum && o.caliyor) {
        try {
          ss.cancel();
        } catch {}
        o.motor = 'sessiz';
      }
    }, 2500);
  }

  // söz bitti: sessizlik (ve kameranın varışı) dolunca sonraki adım
  function sozBitti(no) {
    if (no !== oturum) return;
    const a = adim();
    o.an = Math.max(o.an, a.gecikme + a.konusma);
    o.motor = 'ara';
    o.kelime = o.akis ? o.akis.kelimeler.length - 1 : -1;
    altyaziYaz();
  }

  function saatKur() {
    clearInterval(saat);
    sonTik = 0;
    saat = setInterval(tik, 100);
  }
  function tik() {
    if (!o.caliyor || o.bekliyor) {
      sonTik = 0;
      return;
    }
    const simdi = performance.now();
    const dt = sonTik ? ((simdi - sonTik) / 1000) * hiz : 0;
    sonTik = simdi;
    const a = adim();
    if (o.motor === 'kayit' && ses) o.an = a.gecikme + Math.min(ses.currentTime || 0, a.konusma);
    else if (o.motor === 'ses') {
      if (sesBaslangici && o.akis) {
        const kl = o.akis.kelimeler;
        const bas = kl[sesBaslangici.kelime] ? kl[sesBaslangici.kelime].bas : 0;
        const sonraki = kl[sesBaslangici.kelime + 1] ? kl[sesBaslangici.kelime + 1].bas : a.konusma;
        o.an = a.gecikme + Math.min(sonraki, bas + ((simdi - sesBaslangici.zaman) / 1000) * hiz);
      }
    } else {
      o.an += dt;
      if (o.motor === 'sessiz' && o.an >= a.gecikme + a.konusma) sozBitti(oturum);
    }
    if (o.akis && o.motor !== 'bekleme') o.kelime = Math.max(o.kelime, S.kelimeAni(o.akis, Math.max(0, o.an - a.gecikme)));
    if (o.motor === 'ara' && o.an >= D.adimSuresi(a) - 0.001) {
      if (o.sira + 1 < plan.adimlar.length) adimaGit(o.sira + 1);
      else return bitir();
    }
    altyaziYaz();
    rayYaz();
  }

  function altyaziYaz() {
    const yer = $('[data-dn-altyazi]');
    if (!o.akis || !o.akis.kelimeler.length) {
      yer.textContent = o.akis ? o.akis.metin : '';
      return;
    }
    const aralik = S.cumle(o.akis, Math.max(0, o.kelime), 22);
    const { okunan, kalan } = S.ayir(o.akis, o.kelime, aralik);
    yer.innerHTML = `<span class="dn-okunan">${kacis(okunan)}</span><span class="dn-kalan">${kacis(kalan)}</span>`;
  }
  function rayYaz() {
    const parcalar = $('[data-dn-ray]').children;
    for (let i = 0; i < parcalar.length; i++) {
      const p = i < o.sira ? 1 : i > o.sira ? 0 : Math.min(1, o.an / Math.max(0.1, D.adimSuresi(plan.adimlar[i])));
      parcalar[i].firstElementChild.style.transform = `scaleX(${p.toFixed(3)})`;
      parcalar[i].classList.toggle('gecti', i < o.sira);
    }
  }

  function duraklat() {
    if (!o.caliyor) return;
    o.caliyor = false;
    clearTimeout(o.bekleme);
    if (o.motor === 'kayit' && ses) {
      try {
        ses.pause();
      } catch {}
    } else if (o.motor === 'ses') {
      durdurMotor();
      o.motor = 'durdu';
    }
    dlg.classList.add('dn-durdu');
    oynatDugmesi();
  }
  function oynat() {
    if (o.caliyor) return;
    o.caliyor = true;
    dlg.classList.remove('dn-durdu');
    const a = adim();
    if (o.motor === 'kayit' && ses) {
      const p = ses.play();
      if (p && p.catch) p.catch(() => {});
    } else if (o.an < a.gecikme || o.motor === 'bekleme') sozuBekle();
    else if (o.motor === 'durdu') {
      const no = ++oturum;
      telefonla(no);
    }
    sonTik = 0;
    oynatDugmesi();
  }
  function oynatDugmesi() {
    const b = $('[data-dn-oynat]');
    b.innerHTML = ikon(o.caliyor ? 'duraklat' : 'oynat', 20, 1.7);
    b.setAttribute('aria-label', o.caliyor ? 'Duraklat' : 'Oynat');
  }

  function denetimGoster() {
    dlg.classList.add('dn-denetimli');
    clearTimeout(gizle);
    gizle = setTimeout(() => o.caliyor && dlg.classList.remove('dn-denetimli'), 3500);
  }

  function baslat() {
    if (!plan || !resimHazir) return;
    $('[data-dn-baslangic]').hidden = true;
    $('[data-dn-bitis]').hidden = true;
    $('[data-dn-anlatim]').hidden = false;
    dlg.dataset.evre = 'anlatim';
    dlg.classList.remove('dn-durdu');
    requestAnimationFrame(() => {
      adimaGit(0);
      oynatDugmesi();
      if (window.__atlasDinleAdim != null) adimaGit(Math.min(plan.adimlar.length - 1, window.__atlasDinleAdim));
    });
  }
  function bitir() {
    durdurMotor();
    clearInterval(saat);
    o.caliyor = false;
    kameraKur(null, 'kapanis', 2.4);
    $('[data-dn-anlatim]').hidden = true;
    $('[data-dn-bitis]').hidden = false;
    $('[data-dn-ozet]').textContent = D.ozet(plan, !sessiz && !sessizMi());
    dlg.dataset.evre = 'bitis';
  }
  function kapat() {
    durdurMotor();
    clearInterval(saat);
    clearTimeout(o.bekleme);
    clearTimeout(gizle);
    if (ses) ses.removeAttribute('src');
    document.documentElement.classList.remove('dn-acik');
    try {
      dlg.close();
    } catch {}
    dlg.remove();
  }

  dlg.dataset.evre = 'baslangic';
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    kapat();
  });
  dlg.addEventListener('close', () => dlg.isConnected && kapat());
  dlg.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-dn-kapat]')) return kapat();
    const h = t.closest('[data-dn-hiz]');
    if (h) {
      hiz = Number(h.dataset.dnHiz);
      yaz(HIZ_ANAHTARI, hiz);
      return secimleriYaz();
    }
    if (t.closest('[data-dn-sessiz]')) {
      sessiz = !sessiz;
      yaz(SESSIZ_ANAHTARI, sessiz);
      return secimleriYaz();
    }
    if (t.closest('[data-dn-basla]') || t.closest('[data-dn-bir-daha]')) return baslat();
    if (dlg.dataset.evre !== 'anlatim') return;
    if (t.closest('[data-dn-oynat]')) {
      o.caliyor ? duraklat() : oynat();
      return denetimGoster();
    }
    if (t.closest('[data-dn-ileri]')) {
      if (o.sira + 1 < plan.adimlar.length) adimaGit(o.sira + 1, { cal: o.caliyor });
      else bitir();
      return denetimGoster();
    }
    if (t.closest('[data-dn-geri]')) {
      adimaGit(o.an > 2 ? o.sira : o.sira - 1, { cal: o.caliyor });
      return denetimGoster();
    }
    if (t.closest('[data-dn-hiz-tek]')) {
      hiz = D.HIZLAR[(D.HIZLAR.indexOf(hiz) + 1) % D.HIZLAR.length];
      yaz(HIZ_ANAHTARI, hiz);
      if (ses) ses.playbackRate = hiz;
      secimleriYaz();
      return denetimGoster();
    }
    // tabloya dokunmak denetimleri açar / kapar
    if (dlg.classList.contains('dn-denetimli')) dlg.classList.remove('dn-denetimli');
    else denetimGoster();
  });
  window.addEventListener('hashchange', kapat, { once: true });
  // sahnenin boyu değişince (döndürme) kamera yeniden kurulur
  const boyGozcusu = new ResizeObserver(() => {
    if (!dlg.isConnected) return boyGozcusu.disconnect();
    if (!resimHazir) return;
    const a = plan && dlg.dataset.evre === 'anlatim' ? adim() : null;
    kameraKur(a ? a.kutu : null, a ? a.tur : 'acilis', 0);
  });
  boyGozcusu.observe(sahne);
  return { kapat };
}
