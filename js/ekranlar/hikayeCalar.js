// SB1 · Hikâye çaları (tek, uygulama genelinde; uygulamadaki HikayeCalari.swift, Z4b/Z4e/Z4f). Parça parça okur:
// kaydı varsa R2'deki Fola kaydı (<kök>/ses/Fola/<anahtar>.mp3, kelime zamanları .json), yoksa ya da açılmazsa
// tarayıcının Türkçe sesi (speechSynthesis), o da yoksa sessiz zamanlayıcı (yazı yine akar). Dinlemenin yeri okuma yerine
// yazılır (her parçada ve 5 sn'de bir). Ekranlar `dinle(fn)` ile durumu izler.
// SB2: bölüm işaretleri ve bölümler arası geçiş, sıradaki yazı ve otomatik geçiş, "Burada dur" (uygulamadaki B2),
// tam ekran çaların açık olup olmadığı (küçük çalar o sırada gizlenir).
import * as H from '../hikayeler.js';
import * as S from '../hikayeSesi.js';
import { depo, yer, yerYaz, sesKoku, sanatciAdlari, hikayeleriYukle } from './hikayeDeposu.js';

const OTOMATIK_ANAHTARI = 'sanat-atlasi:hikaye-otomatik';
function otomatikOku() {
  try {
    return localStorage.getItem(OTOMATIK_ANAHTARI) !== '0';
  } catch {
    return true;
  }
}

export const c = {
  hikaye: null,
  parcalar: [],
  sureler: [],
  sira: 0,
  an: 0,
  caliyor: false,
  bekliyor: false, // kayıt iniyor
  hiz: 1,
  akis: null, // şimdiki parçanın kelime akışı
  kelime: -1,
  motor: '', // 'kayit' | 'ses' | 'sessiz'
  bitti: false,
  isaretler: [], // bölüm başları ({ad, yillar, parca, bas, sure})
  tamEkran: false,
  // Yazı bitince sıradakine kendiliğinden geçilir (Bölümler'deki "Otomatik sonraki"; kalıcı)
  otomatik: typeof localStorage === 'undefined' ? true : otomatikOku(),
  // B2: "Burada dur": yalnız bu dinlemede sıradakine geçilmez (çalar kapanınca ya da başka yazı başlayınca sıfırlanır)
  buradaDur: false,
};

const dinleyiciler = new Set();
export function dinle(fn) {
  dinleyiciler.add(fn);
  return () => dinleyiciler.delete(fn);
}
function haber(neden = '') {
  for (const fn of [...dinleyiciler]) {
    try {
      fn(c, neden);
    } catch (e) {
      console.error(e);
    }
  }
}

export const toplamSure = () => c.sureler.reduce((t, x) => t + x, 0);
export const gecenSure = () => S.gecen(c.sureler, c.sira, c.an);
export const parcaParagrafi = () => S.parcaParagrafi(c.parcalar[c.sira]);
export const acikMi = () => !!c.hikaye;
export const isaretSirasi = () => S.isaretSirasi(c.isaretler, gecenSure());
export const simdikiIsaret = () => c.isaretler[isaretSirasi()] || null;
// Okunan parçanın bölüm başlığı (çaların üstündeki yazı)
export function bolumBasligi() {
  const h = c.hikaye;
  if (!h) return '';
  const p = c.parcalar[c.sira];
  if (p && p.yer.tur === 'bolumBasligi') return h.bolumler[p.yer.no].baslik;
  if (p && (p.yer.tur === 'baslik' || p.yer.tur === 'altBaslik')) return h.baslik;
  const i = simdikiIsaret();
  return i ? i.ad : h.baslik;
}
export const parcaMetni = () => (c.parcalar[c.sira] ? c.parcalar[c.sira].ham : '');
// Sıradaki yazılar: dizi bölümüyse dizinin sonraki bitirilmemiş (dinlenebilir) bölümleri, değilse en yeni sırasındakiler
export function siradaki() {
  const h = c.hikaye;
  if (!h) return [];
  if (h.dizi) return H.diziSiradaki(depo.katalog, h.dizi, h.id, depo.yerler).filter((b) => S.dinlenebilir(b, depo.dizin));
  return H.siradaki(depo.hikayeler, h.id, depo.yerler);
}
// B2: yazının son 15 saniyesinde (otomatik açık, "Burada dur" denmemişse) sıradaki yazı
export function sonaYakinSiradaki() {
  const t = toplamSure();
  if (!c.hikaye || !c.caliyor || c.bitti || !c.otomatik || c.buradaDur || !(t > 0) || t - gecenSure() > 15) return null;
  return siradaki()[0] || null;
}
export function buradaDurdur() {
  c.buradaDur = true;
  haber('durum');
}
export function otomatikSec(acik) {
  c.otomatik = !!acik;
  try {
    localStorage.setItem(OTOMATIK_ANAHTARI, acik ? '1' : '0');
  } catch {}
  haber('durum');
}
export function tamEkranSec(acik) {
  if (c.tamEkran === !!acik) return;
  c.tamEkran = !!acik && !!c.hikaye;
  haber('tam');
}

let ses = null; // HTMLAudioElement (tek)
let saat = null;
let sonYazim = 0;
let oturum = 0; // her parça başlangıcında artar: geç gelen olaylar eski parçayı etkilemesin
let sesBaslangici = null; // speechSynthesis: { kelime, zaman }
const akislar = new Map(); // anahtar → akış (JSON)

const sessizMi = () => typeof window !== 'undefined' && (window.__atlasSesYok === true || !('speechSynthesis' in window));

function yeriKaydet(bitti = false) {
  const h = c.hikaye;
  if (!h) return;
  yerYaz(h.id, H.dinlendi(yer(h.id), { parca: c.sira, an: c.an, paragraf: parcaParagrafi(), toplam: H.paragraflar(h).length, bitti }));
  sonYazim = Date.now();
}

function saatiKur() {
  clearInterval(saat);
  saat = setInterval(tik, 120);
}
let sonTik = 0;
function tik() {
  if (!c.caliyor || c.bekliyor) return;
  const simdi = performance.now();
  const dt = sonTik ? (simdi - sonTik) / 1000 : 0;
  sonTik = simdi;
  const sure = c.sureler[c.sira] || 0;
  if (c.motor === 'kayit' && ses) c.an = Math.min(ses.currentTime || 0, sure);
  else if (c.motor === 'ses') {
    // söylenen kelimenin başından beri geçen süre (sonraki kelimenin başını geçmez)
    if (sesBaslangici && c.akis) {
      const k = c.akis.kelimeler;
      const bas = k[sesBaslangici.kelime] ? k[sesBaslangici.kelime].bas : 0;
      const sonraki = k[sesBaslangici.kelime + 1] ? k[sesBaslangici.kelime + 1].bas : sure;
      c.an = Math.min(sonraki, bas + ((simdi - sesBaslangici.zaman) / 1000) * c.hiz);
    }
  } else if (c.motor === 'sessiz') {
    c.an = Math.min(sure, c.an + dt * c.hiz);
    if (c.an >= sure - 0.001) return parcaBitti();
  }
  if (c.akis && c.motor !== 'ses') c.kelime = S.kelimeAni(c.akis, c.an);
  if (Date.now() - sonYazim > 5000) yeriKaydet();
  haber('tik');
}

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

async function akisGetir(p, adres) {
  if (akislar.has(p.anahtar)) return akislar.get(p.anahtar);
  try {
    const y = await fetch(adres);
    const a = y.ok ? S.akisAl(await y.json()) : null;
    if (a && a.metin === p.metin) {
      akislar.set(p.anahtar, a);
      return a;
    }
  } catch {}
  return null;
}

// Parçayı c.an'dan başlatır
function parcayiCal() {
  durdurMotor();
  const no = oturum;
  const p = c.parcalar[c.sira];
  if (!p) return;
  const sure = c.sureler[c.sira];
  c.akis = akislar.get(p.anahtar) || S.tahminiAkis(p.metin, sure);
  c.kelime = S.kelimeAni(c.akis, c.an);
  sonTik = 0;
  const adres = S.kayitli(p, depo.dizin) ? S.kayitAdresleri(depo.dizin, p.anahtar, sesKoku()) : null;
  if (adres && !(typeof window !== 'undefined' && window.__atlasKayitYok)) {
    c.motor = 'kayit';
    c.bekliyor = true;
    if (!ses) {
      ses = new Audio();
      ses.preload = 'auto';
    }
    akisGetir(p, adres.json).then((a) => {
      if (a && no === oturum) c.akis = a;
    });
    let dondu = false;
    const telefonaDon = () => {
      if (dondu || no !== oturum) return;
      dondu = true;
      sesleOku(no);
    };
    ses.onerror = telefonaDon;
    ses.onended = () => no === oturum && parcaBitti();
    ses.onplaying = () => {
      if (no !== oturum) return;
      c.bekliyor = false;
      haber('durum');
    };
    ses.src = adres.mp3;
    ses.playbackRate = c.hiz;
    try {
      ses.currentTime = c.an;
    } catch {}
    const soz = ses.play();
    if (soz && soz.catch) soz.catch(telefonaDon);
    // kayıt 4 sn içinde başlamazsa telefonun sesi okur (uygulamada 3 sn bekler)
    setTimeout(() => c.bekliyor && no === oturum && telefonaDon(), 4000);
    haber('durum');
    return;
  }
  sesleOku(no);
}

// Telefonun (tarayıcının) sesi; olmazsa sessiz zamanlayıcı
function sesleOku(no) {
  if (no !== oturum) return;
  if (ses) {
    ses.onended = ses.onerror = ses.onplaying = null;
    try {
      ses.pause();
    } catch {}
  }
  c.bekliyor = false;
  const p = c.parcalar[c.sira];
  c.akis = S.tahminiAkis(p.metin, c.sureler[c.sira]);
  c.kelime = Math.max(0, S.kelimeAni(c.akis, c.an));
  if (sessizMi()) {
    c.motor = 'sessiz';
    haber('durum');
    return;
  }
  c.motor = 'ses';
  const ss = window.speechSynthesis;
  const kelimeBasi = c.akis.kelimeler[c.kelime] ? c.akis.kelimeler[c.kelime].a : 0;
  const metin = p.metin.slice(kelimeBasi);
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = 'tr-TR';
  const tr = ss.getVoices().filter((v) => /^tr[-_]/i.test(v.lang) || v.lang === 'tr');
  if (tr.length) u.voice = tr.find((v) => /enhanced|premium|geliş/i.test(v.name)) || tr.find((v) => v.default) || tr[0];
  u.rate = Math.min(2, 0.95 * c.hiz);
  let basladi = false;
  u.onstart = () => {
    if (no !== oturum) return;
    basladi = true;
    sesBaslangici = { kelime: c.kelime, zaman: performance.now() };
  };
  u.onboundary = (ev) => {
    if (no !== oturum || ev.name === 'sentence') return;
    const k = S.kelimeKonumu(c.akis, kelimeBasi + (ev.charIndex || 0));
    if (k >= 0 && k !== c.kelime) {
      c.kelime = k;
      sesBaslangici = { kelime: k, zaman: performance.now() };
      c.an = c.akis.kelimeler[k].bas;
      haber('tik');
    }
  };
  u.onend = () => no === oturum && basladi && parcaBitti();
  u.onerror = (ev) => {
    if (no !== oturum || (ev && (ev.error === 'interrupted' || ev.error === 'canceled'))) return;
    c.motor = 'sessiz';
    haber('durum');
  };
  ss.speak(u);
  // ses hiç başlamazsa (sesi olmayan tarayıcı) yazı yine akar
  setTimeout(() => {
    if (!basladi && no === oturum && c.caliyor) {
      try {
        ss.cancel();
      } catch {}
      c.motor = 'sessiz';
      haber('durum');
    }
  }, 2500);
  haber('durum');
}

function parcaBitti() {
  if (c.sira + 1 < c.parcalar.length) {
    c.sira++;
    c.an = 0;
    yeriKaydet();
    parcayiCal();
    haber('parca');
    return;
  }
  // son parça bitti
  durdurMotor();
  c.an = c.sureler[c.sira] || 0;
  c.caliyor = false;
  c.bitti = true;
  clearInterval(saat);
  yeriKaydet(true);
  medyaDurumu();
  haber('bitti');
  // otomatik sonraki: 2 sn sonra ("Burada dur" denmediyse)
  const s = c.otomatik && !c.buradaDur ? siradaki()[0] : null;
  if (s) {
    const h = c.hikaye;
    setTimeout(() => {
      if (c.bitti && c.hikaye === h && !c.buradaDur) siradakineGec(s);
    }, 2000);
  }
}

// Sıradaki yazıya geç (çalarak; tam ekran açıksa açık kalır)
export function siradakineGec(h = null) {
  const s = h || siradaki()[0];
  if (!s) return;
  const tam = c.tamEkran;
  baslat(s).then(() => tamEkranSec(tam));
}
export function bolumeGit(i) {
  const x = c.isaretler[i];
  if (!x) return;
  git(x.bas);
  if (!c.caliyor) oynat();
}
// Bölümün başından 3 sn'den fazla geçtiyse bölümün başına, değilse önceki bölüme
export function oncekiBolum() {
  const i = isaretSirasi();
  const x = c.isaretler[i];
  if (!x) return;
  bolumeGit(gecenSure() - x.bas > 3 || i === 0 ? i : i - 1);
}
export function sonrakiBolum() {
  const i = isaretSirasi() + 1;
  if (c.isaretler[i]) bolumeGit(i);
}

// ---------- denetimler ----------
// Yazıyı dinlemeye başlar. sira/an verilmezse kalınan yerden (dinlemede kalındıysa) ya da baştan; paragraf verilirse oradan
export async function baslat(h, { paragraf = null, sira = null, an = null } = {}) {
  await hikayeleriYukle().catch(() => {});
  if (c.hikaye && c.hikaye.id === h.id && paragraf == null && sira == null) {
    if (!c.caliyor) oynat();
    return;
  }
  if (c.hikaye) {
    yeriKaydet();
    durdurMotor();
  }
  c.hikaye = h;
  c.parcalar = S.parcalar(h);
  c.sureler = S.sureler(c.parcalar, depo.dizin);
  c.isaretler = S.bolumIsaretleri(h, c.parcalar, c.sureler);
  c.bitti = false;
  c.buradaDur = false;
  const y = yer(h.id);
  if (paragraf != null) {
    c.sira = S.paragrafinParcasi(paragraf, c.parcalar) ?? 0;
    c.an = 0;
  } else if (sira != null) {
    c.sira = Math.min(Math.max(0, sira), c.parcalar.length - 1);
    c.an = an || 0;
  } else if (y && !y.bitti && y.parca != null) {
    c.sira = Math.min(y.parca, c.parcalar.length - 1);
    c.an = Math.max(0, (y.an || 0) - 1); // bir saniye geriden: söz yarıda kesilmesin
  } else if (y && !y.bitti && y.paragraf > 0) {
    c.sira = S.paragrafinParcasi(y.paragraf, c.parcalar) ?? 0;
    c.an = 0;
  } else {
    c.sira = 0;
    c.an = 0;
  }
  medyaKur();
  haber('yeni');
  oynat();
}

export function oynat() {
  if (!c.hikaye) return;
  if (c.bitti) {
    c.bitti = false;
    c.sira = 0;
    c.an = 0;
  }
  c.caliyor = true;
  saatiKur();
  parcayiCal();
  medyaDurumu();
  haber('durum');
}
export function duraklat() {
  if (!c.hikaye || !c.caliyor) return;
  c.caliyor = false;
  c.bekliyor = false;
  clearInterval(saat);
  durdurMotor();
  yeriKaydet();
  medyaDurumu();
  haber('durum');
}
export const degistir = () => (c.caliyor ? duraklat() : oynat());

// Bütün dinlemedeki bir ana (sn) gider
export function git(gecen) {
  if (!c.hikaye) return;
  const y = S.yer(c.sureler, gecen);
  c.sira = y.sira;
  c.an = y.an;
  c.bitti = false;
  if (c.akis) c.kelime = S.kelimeAni(c.akis, c.an);
  if (c.caliyor) parcayiCal();
  else yeriKaydet();
  haber('parca');
}
export function atla(fark) {
  if (!c.hikaye) return;
  const y = S.atla(c.sureler, c.sira, c.an, fark);
  git(S.gecen(c.sureler, y.sira, y.an));
}
export function paragrafaGit(no) {
  const i = S.paragrafinParcasi(no, c.parcalar);
  if (i == null) return;
  git(S.gecen(c.sureler, i, 0));
  if (!c.caliyor) oynat();
}
export function hizSec(h) {
  c.hiz = S.HIZLAR.includes(h) ? h : S.sonrakiHiz(c.hiz);
  if (ses && c.motor === 'kayit') ses.playbackRate = c.hiz;
  else if (c.motor === 'ses' && c.caliyor) parcayiCal(); // telefonun sesi yeni hızla kaldığı kelimeden
  haber('hiz');
}
// Çaları kapatır (yer kaydedilir)
export function kapat() {
  if (!c.hikaye) return;
  yeriKaydet(c.bitti);
  durdurMotor();
  clearInterval(saat);
  Object.assign(c, { hikaye: null, parcalar: [], sureler: [], isaretler: [], sira: 0, an: 0, caliyor: false, bekliyor: false, akis: null, kelime: -1, motor: '', bitti: false, buradaDur: false, tamEkran: false });
  if (typeof navigator !== 'undefined' && navigator.mediaSession) navigator.mediaSession.metadata = null;
  haber('kapandi');
}

// ---------- kilit ekranı (Media Session) ----------
function medyaKur() {
  if (typeof navigator === 'undefined' || !navigator.mediaSession || !c.hikaye) return;
  const m = navigator.mediaSession;
  try {
    m.metadata = new MediaMetadata({ title: c.hikaye.baslik, artist: sanatciAdlari(c.hikaye), album: 'Sanat Atlası · Hikâyeler' });
    m.setActionHandler('play', oynat);
    m.setActionHandler('pause', duraklat);
    m.setActionHandler('seekbackward', () => atla(-15));
    m.setActionHandler('seekforward', () => atla(15));
    m.setActionHandler('previoustrack', oncekiBolum);
    m.setActionHandler('nexttrack', sonrakiBolum);
  } catch {}
}
function medyaDurumu() {
  if (typeof navigator !== 'undefined' && navigator.mediaSession) navigator.mediaSession.playbackState = c.caliyor ? 'playing' : 'paused';
}
