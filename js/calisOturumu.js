// SC1 · Çalış ana ekranının "Bugünün oturumu" düzeninin kuralları (uygulamadaki karşılığı:
// nora-sanat Paketler/NoraCekirdek/Sources/NoraCekirdek/Calis/CalisOturumu.swift; tasarım: Neon'un "Yön 4 · Bugünün
// oturumu", nora-sanat dalı neon/calis-tasarim, tasarim/calis/yon-4.html). Dersin kalan süresi, 2×7 hafıza ritmi
// takviminin yazıları, dönem yolunun yazıları ve önceki → bugünkü → sonraki akım yayı. Arayüzden bağımsız; testli
// (tests/unit/calisOturumu.test.js).
import { gunEkle } from './leitner.js';
import { bulunmaEki } from './yardimci.js';

// ---------- süre tahmini ----------
// Gör adımında bir ayrıntı ~20 sn, Öğren'de bir özellik ~1 dk, Ayırt et'te bir komşu ikilisi ~1 dk
export const BIRIM_SANIYE = { gor: 20, ogren: 60, ayirt: 60 };
export const BIRIM_AD = { gor: 'ayrıntı', ogren: 'özellik', ayirt: 'ikili' };

// Saniye → dakika: iş yoksa 0, varsa en az 1
export const dakika = (sn) => (sn <= 0 ? 0 : Math.max(1, Math.round(sn / 60)));
// Günlük tekrarın süresi: kart başına ~20 sn, en az 1 dk (js/ekranlar/ders.js tekrarKarti ile aynı)
export const turDakikasi = (n) => Math.max(1, Math.round((n * 20) / 60));

const adimToplami = (b, a) => (a === 'gor' ? b.gor.toplam : a === 'ogren' ? b.ogren.length : b.ayirt.length);

// Adımda kalan: bitmiş adım 0; süren adımda kalan oran (1 − i) × birim sayısı × birim süresi
export function adimKalani(b, a) {
  const toplam = adimToplami(b, a);
  const s = b.durum.adimlar.find((x) => x.adim === a);
  if (!b.adimlar.includes(a) || !s || s.bitti || !toplam) return { adim: a, kalan: 0, birim: BIRIM_AD[a], saniye: 0 };
  const i = Math.min(1, Math.max(0, b.kayit[a].i));
  const gorulen = Math.round(i * toplam);
  return { adim: a, kalan: Math.max(1, toplam - gorulen), birim: BIRIM_AD[a], saniye: toplam * (1 - i) * BIRIM_SANIYE[a] };
}

// Dersin bütün kalan adımlarının süresi (dakika); ders bittiyse 0
export const dersKalanDakika = (b) => dakika(b.adimlar.reduce((t, a) => t + adimKalani(b, a).saniye, 0));

// Devam düğmesinin alt yazısı: "~4 dk · 2 özellik kaldı"; ders bittiyse boş, kalan yoksa yedek (adımın açıklaması)
export function devamAltYazisi(b, yedek = '') {
  const a = b.durum.siradaki;
  if (!a) return '';
  const k = adimKalani(b, a);
  return k.kalan > 0 ? `~${dakika(k.saniye)} dk · ${k.kalan} ${k.birim} kaldı` : yedek;
}

// Kapaktaki hapın süresi: dersin kalanı + günlük tekrar (kart yoksa yalnız ders)
export const oturumDakikasi = (dersDk, tekrarKart) => dersDk + (tekrarKart > 0 ? turDakikasi(tekrarKart) : 0);

// ---------- hafıza ritmi (14 gün, 2×7) ----------
const GUN_HARFI = ['P', 'P', 'S', 'Ç', 'P', 'C', 'C'];
const GUN_ADI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const ayir = (t) => t.split('-').map(Number);
const haftaGunu = (t) => {
  const [y, m, g] = ayir(t);
  return new Date(Date.UTC(y, m - 1, g)).getUTCDay();
};

// gelecekYuk(...)'ün günlerinden takvimin günleri (bugünden başlar)
export function ritim(gunluk, bugun) {
  const en = Math.max(0, ...gunluk);
  const yogun = en > 0 ? gunluk.indexOf(en) : -1;
  return gunluk.map((n, i) => {
    const t = gunEkle(bugun, i);
    const [, m, g] = ayir(t);
    const hg = haftaGunu(t);
    const on = i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : GUN_ADI[hg];
    return { sira: i, tarih: t, n, harf: GUN_HARFI[hg], gun: g, ad: `${on}, ${g} ${AY[m - 1]}`, dakika: n > 0 ? turDakikasi(n) : 0, yogun: i === yogun, dinlenme: n === 0 };
  });
}

// Haftanın tarih aralığı: "24–30 Kas", ay değişirse "28 Kas – 4 Ara"
export function haftaAraligi(gunler) {
  if (!gunler.length) return '';
  const [ya, ma, ga] = ayir(gunler[0].tarih);
  const [yb, mb, gb] = ayir(gunler[gunler.length - 1].tarih);
  return ma === mb && ya === yb ? `${ga}–${gb} ${AY[mb - 1]}` : `${ga} ${AY[ma - 1]} – ${gb} ${AY[mb - 1]}`;
}

// Seçili günün satırı: { vurgu: "Bugün, 24 Kas:", metin: " 14 kart (~5 dk) · en yoğun gün." }
export function ritimSatiri(g) {
  if (!g.n) return { vurgu: `${g.ad}:`, metin: ' dinlenme günü, tekrar yok.' };
  return { vurgu: `${g.ad}:`, metin: ` ${g.n} kart (~${g.dakika} dk)${g.yogun ? ' · en yoğun gün.' : '.'}` };
}

// "Yarın seni bekleyen" satırının sağı
export function yarinYazisi(gunluk) {
  const n = gunluk[1] || 0;
  return n > 0 ? `${n} kart · ~${turDakikasi(n)} dk` : 'Dinlenme günü';
}

// Bölüm başlığının sağ notu: ["52 sanatçı", "3 dinlenme günü"]
export function ritimNotu(gunluk) {
  const toplam = gunluk.reduce((t, n) => t + n, 0);
  const bos = gunluk.filter((n) => !n).length;
  return [`${toplam} sanatçı`, ...(bos ? [`${bos} dinlenme günü`] : [])];
}

// İnci çapı (px): boş gün 10 (kesikli çember), dolu gün 16…32; alanı kart sayısıyla büyür
export const boncukCapi = (n, en) => (n > 0 ? Math.round(16 + Math.sqrt(n / Math.max(n, en)) * 16) : 10);

// ---------- dönem yolu ----------
export const yolAltYazisi = (b) => `${b.acik.length} sanatçı · ${b.adimlar.length} adım${b.durum.bitti ? ' tamam' : ''}`;

// Kilitli dersin alt yazısı: "Konu 14'te açılır · 1 konu kaldı"
export function kilitliAltYazisi(a, islenen) {
  if (!a.acilacagiKonu) return 'Henüz açılmadı';
  const kalan = a.acilacagiKonu - Math.max(0, ...islenen);
  return `Konu ${bulunmaEki(a.acilacagiKonu)} açılır${kalan > 0 ? ` · ${kalan} konu kaldı` : ''}`;
}

// Bölüm başlığının sağ notu: "2 bitti · 1 sürüyor"; ikisi de yoksa "4 sırada". hal: dersHali(b.durum)
export function yolOzeti(haller) {
  const bitti = haller.filter((h) => h === 'bitti').length;
  const suruyor = haller.filter((h) => h === 'suruyor').length;
  const l = [bitti ? `${bitti} bitti` : '', suruyor ? `${suruyor} sürüyor` : ''].filter(Boolean);
  return l.length ? l.join(' · ') : `${haller.length} sırada`;
}

// Önceki → bugünkü → sonraki: açık dersler sırasıyla, ardından kilitliler. Bugünün dersi yoksa son açık ders ortada.
export function akimYayi(aciklar, kilitliler, bugunku) {
  const sira = [...aciklar, ...kilitliler];
  let orta = bugunku ? aciklar.indexOf(bugunku) : -1;
  if (orta < 0) orta = aciklar.length - 1;
  if (orta < 0) return null;
  const sonraki = orta + 1 < sira.length ? sira[orta + 1] : null;
  return { onceki: orta > 0 ? sira[orta - 1] : null, bugunku: sira[orta], sonraki, sonrakiKilitli: orta + 1 >= aciklar.length && sonraki !== null };
}
