// SC5 · "Dinleyerek bak" akışı (saf mantık, birim testli). Uygulamadaki karşılığı: nora-sanat
// Paketler/NoraCekirdek/Sources/NoraCekirdek/Dinle/DinlemePlani.swift (`DinlemePlani.tam`, `DinlemeKurallari`:
// noktalariBirlestir, yuruyusNoktalari, kaynak, gezintiKutulari) ve NoraSanat/Ekranlar/Dinle/DinleEkrani.swift (`tanitim`).
// Z4c kuralı: süre seçimi yok, eserin bütün içeriği okunur (açılış: künye + not, "Ne oluyor?" paragrafları, bütün
// ayrıntılar, "Ressamla bağı" ve "Gözden kaçanlar", kapanış); aralar kısa. Kaydı olan parçada (data/ses_dizini.json,
// js/hikayeSesi.js) süre kaydın gerçek süresidir; yoksa tahmini okuma süresi.
import { duzgun, anahtar as sesAnahtari, noktala, okumaSuresi } from './hikayeSesi.js';

export const KAPANIS_METNI = 'Şimdi tablonun tamamına bir kez daha bak.';
export const HIZLAR = [1, 1.5, 2];
// `DinlemeKurallari.Tam` (sn)
export const TAM = { acilisGecikmesi: 1, anlatiGecikmesi: 0.5, noktaGecikmesi: 1.2, noktaEnAz: 4, kapanisYaklasmasi: 1.5, kapanisSessizligi: 2.5, ara: 0.8 };

// Noktasız anlatıda kameranın sırayla dolaştığı bölgeler (tablonun %60'ı)
export const GEZINTI = [
  { x: 0.05, y: 0.05, w: 0.6, h: 0.6 },
  { x: 0.35, y: 0.35, w: 0.6, h: 0.6 },
  { x: 0.35, y: 0.05, w: 0.6, h: 0.6 },
  { x: 0.05, y: 0.35, w: 0.6, h: 0.6 },
  { x: 0.2, y: 0.2, w: 0.6, h: 0.6 },
];
export const gezintiKutusu = (i) => GEZINTI[((i % GEZINTI.length) + GEZINTI.length) % GEZINTI.length];

// İki kutunun kesişiminin birleşimine oranı
export function ortusme(a, b) {
  const iw = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const ih = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const k = iw * ih;
  const bir = a.w * a.h + b.w * b.h - k;
  return bir > 0 ? k / bir : 0;
}

// Önce rehberli ayrıntılar, sonra yürüyüşün ve hikâyenin noktaları. Önceki bir kaynakta aynı adlı ya da büyük ölçüde
// örtüşen (≥ 0,5) nokta ikinci kez alınmaz; bir kaynağın kendi noktaları olduğu gibi kalır.
export function noktalariBirlestir(listeler) {
  const kucuk = (s) => String(s || '').toLocaleLowerCase('tr-TR');
  const sonuc = [];
  for (const liste of listeler) {
    const onceki = sonuc.slice();
    for (const n of liste || []) {
      const ayni = onceki.some((o) => kucuk(o.ad) === kucuk(n.ad) || ortusme(o.kutu, n.kutu) >= 0.5);
      if (!ayni) sonuc.push(n);
    }
  }
  return sonuc;
}

const nokta = (n) => ({ ad: n.ad || '', metin: n.metin || '', kutu: { x: n.x, y: n.y, w: n.w, h: n.h } });
const gecerli = (n) => n && [n.x, n.y, n.w, n.h].every(Number.isFinite) && n.w > 0 && n.h > 0;

// Eserin dinleme içeriği. ayrinti: eser_ayrintilari kaydı ({noktalar}), hikaye: eser_hikayeleri kaydı ({olay, kim,
// ressam, gozden}), yuruyus: Bugün'ün yürüyüş noktaları (aynı eserinse)
export function kaynak({ baslik, sanatci = '', tarih = '', notMetni = '', ayrinti = null, hikaye = null, yuruyus = [] }) {
  const ayr = ((ayrinti && ayrinti.noktalar) || []).filter(gecerli).map(nokta);
  const yur = (yuruyus || []).filter(gecerli).map(nokta);
  const kar = ((hikaye && hikaye.kim) || [])
    .filter((c) => Array.isArray(c.kutu) && c.kutu.length === 4)
    .map((c) => nokta({ ad: c.ad, metin: c.metin, x: c.kutu[0], y: c.kutu[1], w: c.kutu[2], h: c.kutu[3] }));
  return {
    baslik: baslik || '',
    sanatci,
    tarih: tarih ? String(tarih) : '',
    notMetni: notMetni || '',
    olay: (hikaye && hikaye.olay) || [],
    ek: [...((hikaye && hikaye.ressam) || []), ...((hikaye && hikaye.gozden) || [])],
    noktalar: noktalariBirlestir([ayr, yur, kar]),
  };
}

// Künye: "Arnolfini Portresi. Jan van Eyck, 1434."
export function kunye(k) {
  const b = String(k.baslik || '').trim();
  const alt = [k.sanatci, k.tarih]
    .map((x) => String(x || '').trim())
    .filter(Boolean)
    .join(', ');
  return [b, alt].filter(Boolean).map(noktala).join(' ');
}

// Okunacak parça: kaydı varsa kaydın metni (düzgün), gerçek süresi ve anahtarı; yoksa noktalanmış metin, tahmini süre
export function soz(ham, dizin) {
  const m = duzgun(ham);
  const a = m ? sesAnahtari(m) : null;
  if (dizin && a && dizin.parcalar[a] > 0) return { metin: m, sure: dizin.parcalar[a], kayit: a };
  return { metin: noktala(ham), sure: okumaSuresi(ham), kayit: null };
}

const adim = (tur, o) => ({ tur, baslik: '', kutu: null, kayit: null, ...o });
// Adımın toplam süresi: kamera ve söz birlikte yürür, ardından sessizlik
export const adimSuresi = (a) => Math.max(a.yaklasma, a.gecikme + a.konusma) + a.sessizlik;

// `DinlemePlani.tam`
export function plan(k, dizin = null) {
  const T = TAM;
  let acilis;
  const not = soz(k.notMetni, dizin);
  if (not.kayit)
    acilis = adim('acilis', {
      metin: not.metin,
      yaklasma: T.acilisGecikmesi + not.sure,
      gecikme: T.acilisGecikmesi,
      konusma: not.sure,
      sessizlik: T.ara,
      kayit: not.kayit,
    });
  else {
    const metin = [kunye(k), noktala(k.notMetni)].filter(Boolean).join(' ');
    const s = okumaSuresi(metin);
    acilis = adim('acilis', { metin, yaklasma: T.acilisGecikmesi + s, gecikme: T.acilisGecikmesi, konusma: s, sessizlik: T.ara });
  }
  let gezinti = 0;
  const anlati = (p) => {
    const s = soz(p, dizin);
    return adim('anlati', {
      metin: s.metin,
      kutu: gezintiKutusu(gezinti++),
      yaklasma: T.anlatiGecikmesi + s.sure,
      gecikme: T.anlatiGecikmesi,
      konusma: s.sure,
      sessizlik: T.ara,
      kayit: s.kayit,
    });
  };
  const olay = k.olay.map(anlati);
  const noktalar = k.noktalar.map((n) => {
    const s = soz(n.metin, dizin);
    return adim('nokta', {
      baslik: n.ad,
      metin: s.metin,
      kutu: n.kutu,
      yaklasma: Math.max(T.noktaEnAz, T.noktaGecikmesi + s.sure),
      gecikme: T.noktaGecikmesi,
      konusma: s.sure,
      sessizlik: T.ara,
      kayit: s.kayit,
    });
  });
  const ek = k.ek.map(anlati);
  const ks = soz(KAPANIS_METNI, dizin);
  const kapanis = adim('kapanis', {
    metin: ks.metin,
    yaklasma: T.kapanisYaklasmasi + ks.sure,
    gecikme: T.kapanisYaklasmasi,
    konusma: ks.sure,
    sessizlik: T.kapanisSessizligi,
    kayit: ks.kayit,
  });
  const adimlar = [acilis, ...olay, ...noktalar, ...ek, kapanis];
  return { adimlar, toplam: adimlar.reduce((t, a) => t + adimSuresi(a), 0) };
}

// i. adımın başladığı an (sn)
export const baslangic = (p, i) => p.adimlar.slice(0, Math.max(0, Math.min(i, p.adimlar.length))).reduce((t, a) => t + adimSuresi(a), 0);

// Tek satır tanıtım
export function tanitim(p) {
  const n = p.adimlar.filter((a) => a.tur === 'nokta').length;
  const dk = Math.max(1, Math.round(p.toplam / 60));
  const hikaye = p.adimlar.some((a) => a.tur === 'anlati');
  if (!n) return `Tablonun üzerinde yaklaşık ${dk} dakikalık yavaş bir gezinti.`;
  return `${n} ayrıntı${hikaye ? ' ve hikâyesiyle' : 'da'} yaklaşık ${dk} dakikalık sakin bir bakış.`;
}

// Bitişteki özet: "8 ayrıntı · 3 dakikalık altyazılı bakış" (DinleEkrani.bitis)
export function ozet(p, sesli) {
  const n = p.adimlar.filter((a) => a.tur === 'nokta').length;
  const dk = Math.max(1, Math.round(p.toplam / 60));
  const tur = sesli ? 'sesli bakış' : 'altyazılı bakış';
  return n > 0 ? `${n} ayrıntı · ${dk} dakikalık ${tur}` : `${dk} dakikalık ${tur}`;
}

// Kamera: tablonun sahneye sığdırılmış tabanında (ölçek 1) bir kutuya yakınlaşma (DinleKamerasi'nin sade hali: ölçek
// 1,48–2,68; ayrıntının ortası sahnenin %43'üne; anlatıda 1,24 ile yavaş gezinti). taban/sahne: {w, h} px.
// Dönüş: { s, tx, ty } (merkezden ölçek, sonra kayma; px). kutu null: tablonun tamamı.
export const KAMERA = { pay: 0.56, enAz: 1.48, enCok: 2.68, anlati: 1.24, odakY: 0.43, tamY: 0.42 };
export function kamera(kutu, taban, sahne, tur = 'nokta') {
  const K = KAMERA;
  if (!taban || !sahne || !taban.w || !taban.h) return { s: 1, tx: 0, ty: 0 };
  const capa = (kutu ? K.odakY : K.tamY) * sahne.h;
  if (!kutu) return { s: 1, tx: 0, ty: capa - sahne.h / 2 };
  let s;
  if (tur === 'anlati') s = K.anlati;
  else {
    const kw = Math.max(0.02, kutu.w) * taban.w;
    const kh = Math.max(0.02, kutu.h) * taban.h;
    s = Math.min((sahne.w * 0.9 * K.pay) / kw, (sahne.h * 0.6 * K.pay) / kh);
    s = Math.min(K.enCok, Math.max(K.enAz, s));
  }
  let u = kutu.x + kutu.w / 2;
  let v = kutu.y + kutu.h / 2;
  const ow = taban.w * s;
  const oh = taban.h * s;
  if (ow > sahne.w) {
    const yari = sahne.w / 2 / ow;
    u = Math.min(1 - yari, Math.max(yari, u));
  } else u = 0.5;
  if (oh >= sahne.h) {
    const enAz = capa / oh;
    const enCok = 1 - (sahne.h - capa) / oh;
    v = enAz <= enCok ? Math.min(enCok, Math.max(enAz, v)) : 0.5;
  } else v = 0.5;
  return { s, tx: -(u - 0.5) * ow, ty: -(v - 0.5) * oh + capa - sahne.h / 2 };
}
