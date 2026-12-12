// SB1 · Hikâyelerin sitedeki yeri (uygulamadaki HikayeDeposu.swift, Z4b/Z4e/Z4h). Hikâyeler data/sanatci_hikayeleri.json,
// diziler data/diziler.json, ses dizini data/ses_dizini.json'dan; ilk kez Hikâyeler (ya da bir köprü) açılınca iner.
// Okuma yerleri ve kitaplık (beğeni, sonra oku) tarayıcıda: ilerleme kaydına ve yedeğe girmez (uygulamadaki gibi).
// Eserler katalogdan (eserler_onbellek + Türkçe adlar; sanatciEserleri); bulunamayan eser gösterilmez. Dizi bölümlerinde
// katalogda olmayan Commons dosyası kurs eserinden ya da dosya adından künyelenir (DiziKurallari.commonsEseri gibi).
import { sanatciEserleri } from '../eserler.js';
import { gorselAnahtari, uzakAdres, gorselUrl, gorselYedek, secilenGorsel, gorselOdagi } from '../gorsel.js';
import { dosyaNormal, yillarYaz, notTemizle, kacis } from '../yardimci.js';
import * as H from '../hikayeler.js';
import * as S from '../hikayeSesi.js';
import { d, jsonGetir, akiminDonemi, kotuler } from './ortak.js';

const YER_ANAHTARI = 'sanat-atlasi:hikaye-yerleri';
const KITAPLIK_ANAHTARI = 'sanat-atlasi:hikaye-kitapligi';

function okuJson(a) {
  try {
    return JSON.parse(localStorage.getItem(a) || 'null');
  } catch {
    return null;
  }
}
function yazJson(a, v) {
  try {
    localStorage.setItem(a, JSON.stringify(v));
  } catch {}
}

export const depo = {
  durum: 'yok', // 'yok' | 'yukleniyor' | 'hazir' | 'hata'
  hikayeler: [],
  katalog: { diziler: [], bolumler: {} },
  dizin: null,
  yerler: H.yerleriAl(okuJson(YER_ANAHTARI)),
  kitaplik: H.kitaplikAl(okuJson(KITAPLIK_ANAHTARI)),
  yeniler: new Set(),
};

let yukleme = null;
// Bir kez iner; hata olursa sonraki çağrı yeniden dener
export function hikayeleriYukle() {
  if (depo.durum === 'hazir') return Promise.resolve(depo);
  if (yukleme) return yukleme;
  depo.durum = 'yukleniyor';
  yukleme = Promise.all([
    jsonGetir('data/sanatci_hikayeleri.json'),
    jsonGetir('data/diziler.json').catch(() => null),
    jsonGetir('data/ses_dizini.json').catch(() => null),
  ])
    .then(([h, dz, sd]) => {
      depo.hikayeler = H.hikayeleriCoz(h);
      depo.katalog = H.dizileriCoz(dz);
      depo.dizin = S.dizinAl(sd);
      depo.yeniler = H.yeniler(depo.hikayeler);
      depo.durum = depo.hikayeler.length || depo.katalog.diziler.length ? 'hazir' : 'hata';
      satirlar.clear();
      return depo;
    })
    .catch((e) => {
      depo.durum = 'hata';
      throw e;
    })
    .finally(() => (yukleme = null));
  return yukleme;
}

// ---------- okuma yerleri, kitaplık ----------
export const yer = (id) => depo.yerler[id] || null;
export function yerYaz(id, y) {
  const o = depo.yerler[id];
  if (o && JSON.stringify(o) === JSON.stringify(y)) return;
  depo.yerler[id] = y;
  yazJson(YER_ANAHTARI, depo.yerler);
}
export const begenildi = (id) => id in depo.kitaplik.begenilen;
export const sonradaMi = (id) => id in depo.kitaplik.sonraOku;
export function begenDegistir(id) {
  const s = H.begen(depo.kitaplik, id);
  yazJson(KITAPLIK_ANAHTARI, depo.kitaplik);
  return s;
}
export function sonraOkuDegistir(id) {
  const s = H.sonraOkuDegistir(depo.kitaplik, id);
  yazJson(KITAPLIK_ANAHTARI, depo.kitaplik);
  return s;
}

// ---------- yazılar ----------
export const tumYazilar = () => [...depo.hikayeler, ...H.tumBolumler(depo.katalog)];
export const hikaye = (id) => depo.hikayeler.find((h) => h.id === id) || null;
export const yazi = (id) => hikaye(id) || depo.katalog.bolumler[id] || null;
export const dizi = (id) => depo.katalog.diziler.find((x) => x.id === id) || null;
// Yazının adresi: sanatçı hikâyesi #/hikaye/<id>, dizi bölümü #/dizi/<dizi>/<bölüm>
export const yaziAdresi = (h) => (h.dizi ? `#/dizi/${encodeURIComponent(h.dizi)}/${encodeURIComponent(h.id)}` : `#/hikaye/${encodeURIComponent(h.id)}`);
export const durumu = (h) => H.durum(h, yer(h.id), { yeniler: depo.yeniler });

// ---------- sanatçılar ----------
export const sanatci = (sid) => (d.tumSanatcilar || d.sanatcilar).find((s) => s.id === sid) || null;
export const sanatciAdi = (sid) => (sanatci(sid) || {}).ad || sid.replace(/-/g, ' ').replace(/(^|\s)\S/g, (c) => c.toLocaleUpperCase('tr'));
export const sanatciAdlari = (h) => (h.sanatcilar.length ? h.sanatcilar : [h.id]).map(sanatciAdi).join(' · ');
export function yillar(sid) {
  const s = sanatci(sid);
  return s && (s.dogum != null || s.olum != null) ? yillarYaz(s) : '';
}
export const dogum = (sid) => (sanatci(sid) || {}).dogum ?? null;
// Sanatçının (dizi bölümünde ilk sanatçının) döneminin deseni (sayfaZemini)
export function donemi(h) {
  for (const sid of H.ilgiliSanatcilar(h)) {
    const s = sanatci(sid);
    const dn = s && akiminDonemi(s.akim);
    if (dn) return dn;
  }
  return '';
}

// Izgaradaki satırın bilgileri (süreler bir kez hesaplanır)
const satirlar = new Map();
export function satir(h) {
  if (satirlar.has(h.id)) return satirlar.get(h.id);
  const p = S.parcalar(h);
  const s = {
    sanatci: sanatciAdlari(h),
    yillar: h.dizi ? '' : yillar(h.id),
    okumaDk: H.okumaDakikasi(h.kelime),
    dinlemeDk: H.dakika(S.sureler(p, depo.dizin).reduce((t, x) => t + x, 0)),
    dinlenebilir: S.dinlenebilir(h, depo.dizin),
  };
  satirlar.set(h.id, s);
  return s;
}
export const sureYazisi = (h) => {
  const s = satir(h);
  return s.dinlenebilir ? `${s.okumaDk} dk okuma · ${s.dinlemeDk} dk dinleme` : `${s.okumaDk} dk okuma`;
};

// ---------- eserler ----------
const eserBellegi = new Map(); // sanatçı → Promise<eser listesi>
function eserleri(sid) {
  if (!eserBellegi.has(sid)) {
    const s = sanatci(sid);
    eserBellegi.set(sid, s ? sanatciEserleri(s, { canli: false }).catch(() => []) : Promise.resolve([]));
  }
  return eserBellegi.get(sid);
}
// Katalogda olmayan Commons dosyası: kurs eserinin künyesi ya da dosya adı
function commonsEseri(dosya, sid) {
  const ad = dosyaNormal(dosya);
  const s = sanatci(sid);
  const kurs = s && (s.kurs_eserleri || []).find((k) => dosyaNormal(k.commons_dosya || '').toLowerCase() === ad.toLowerCase());
  const g = { k: 'commons', d: ad, ...(kurs && kurs.lisans ? { l: kurs.lisans } : {}) };
  return {
    anahtar: gorselAnahtari(g),
    kaynak: 'kurs',
    kaynaklar: ['kurs'],
    baslik: kurs ? notTemizle(kurs.baslik) : ad.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' '),
    tarih: kurs ? notTemizle(kurs.tarih || '') : '',
    yil: null,
    muze: kurs ? notTemizle(kurs.yer || '') : '',
    kursKonu: kurs ? kurs.konu ?? null : null,
    qid: null,
    gorseller: [g],
    pekistirme: false,
    sl: 0,
    sid,
  };
}
// Hikâyedeki eser (qid ya da commons) → katalogdaki eser nesnesi; bulunamazsa null
export async function eserBul(h, e) {
  const sid = H.eserSanatcisi(h, e);
  const l = await eserleri(sid);
  if (e.qid) return l.find((x) => x.qid === e.qid) || null;
  if (!e.commons) return null;
  const ad = dosyaNormal(e.commons).toLowerCase();
  return l.find((x) => x.gorseller.some((g) => g.k === 'commons' && dosyaNormal(g.d).toLowerCase() === ad)) || commonsEseri(e.commons, sid);
}
export const kapakBul = (h) => {
  const k = H.kapakEseri(h);
  return k ? eserBul(h, k) : Promise.resolve(null);
};
// Hikâyedeki bütün eserler, sırayla ve tekrarsız: [{ kimlik, eser }]
export async function hikayeEserleri(h) {
  const g = new Set();
  const l = [];
  for (const b of h.bolumler)
    for (const e of b.eserler) {
      const k = H.eserKimligi(e);
      if (!k || g.has(k)) continue;
      g.add(k);
      l.push({ kimlik: k, hikayeEseri: e });
    }
  const eserler = await Promise.all(l.map((x) => eserBul(h, x.hikayeEseri)));
  return l.map((x, i) => ({ kimlik: x.kimlik, eser: eserler[i] })).filter((x) => x.eser);
}
// "Daha fazla eser": hikâyede anılmayan, görseli olan en çok 12 eser (yalnız sanatçı hikâyelerinde)
export async function digerEserler(h, enCok = 12) {
  if (h.dizi) return [];
  const anilan = new Set(h.bolumler.flatMap((b) => b.eserler.map((e) => e.qid)).filter(Boolean));
  return (await eserleri(h.id)).filter((e) => e.gorseller.length && !anilan.has(e.qid)).slice(0, enCok);
}

// ---------- ses ----------
export const sesKoku = () => uzakAdres();

// ---------- görsel ----------
// Eserin seçilen (yoksa ilk) görseli
export const gorselSec = (e) => (e && (secilenGorsel(e, kotuler()) || e.gorseller[0])) || null;
export function resimHtml(e, genislik, { tembel = true, sinif = '' } = {}) {
  const g = gorselSec(e);
  if (!g) return '';
  const o = gorselOdagi(g);
  return `<img${sinif ? ` class="${sinif}"` : ''} ${tembel ? 'loading="lazy" ' : ''}decoding="async" alt="" src="${kacis(gorselUrl(g, genislik))}" data-yedek="${kacis(gorselYedek(g))}"${o ? ` style="object-position:${o}"` : ''}>`;
}
