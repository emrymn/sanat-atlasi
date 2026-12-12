// SC3 · Galeri'nin ana ekranı uygulamadaki gibi: kemerin altında dönem simgesiyle yıllar ("✦ 1210–1427"), "a / n sanatçı
// açık"; altta ışık kılavuzu (‹ önceki · dönem · sonraki ›) ve "Bütün akımlar · 28 salon" çekmecesi. Eski çark (01 / 28)
// bunların yerine geçti.
// Kaynak (nora-sanat): Paketler/NoraCekirdek/Sources/NoraCekirdek/Galeri/KemerYayi.swift (`yillar`, `durum`, `komsu`,
// `centikler`, `kart`), NoraSanat/Ekranlar/Galeri/GaleriAna.swift (`KemerSalonlari`, `kilavuzCiz`, `DonemSembolu`,
// `AkimDizini`); tasarım dalı `neon/galeri-akimlar-2` (yon-2.html: `cizKonum`, `centikCiz`). Testler:
// tests/unit/galeriKilavuzu.test.mjs (uygulamadaki `KemerYayiTests`'in karşılığı).
import { yillarYaz, bulunmaEki } from './yardimci.js';
import { bolgeBul } from './harita.js';

// `DonemSembolu`: dokuz dönemin kısa adı ve 24×24 simgesi (çizgi 1.6, yuvarlak uç). Kimlikler harita.js › BOLGELER ile aynı.
export const DONEM_SEMBOLU = {
  ortacag: {
    kisa: 'Orta Çağ',
    yol: '<path d="M12 7c1.4 2.4 2.8 3.2 5.2 4.6-2.4 1.4-3.8 2.2-5.2 4.6-1.4-2.4-2.8-3.2-5.2-4.6C9.2 10.2 10.6 9.4 12 7Z"/><circle cx="12" cy="11.6" r="1.4"/>',
  },
  ronesans: {
    kisa: 'Rönesans',
    yol: '<circle cx="12" cy="12" r="7.5"/><rect x="6.7" y="6.7" width="10.6" height="10.6"/><path d="m6.7 6.7 10.6 10.6M17.3 6.7 6.7 17.3"/>',
  },
  barok: {
    kisa: 'Barok',
    yol: '<path d="M12 5c2.2 2.2 2.2 5.4 0 7.6-2.2-2.2-2.2-5.4 0-7.6Z"/><path d="M5 16c0-3 2.5-4.5 4.8-3 1.4-2 3-2 4.4 0 2.3-1.5 4.8 0 4.8 3"/>',
  },
  barok2: { kisa: 'Klasisizm', yol: '<path d="M8 18c-3-2.5-3.5-8.5 0-12M16 18c3-2.5 3.5-8.5 0-12M9.5 19.5 12 17.5l2.5 2"/>' },
  aydinlanma: {
    kisa: 'Rokoko',
    yol: '<path d="M4.5 15.5c0-5 3.4-9 7.5-9s7.5 4 7.5 9c-2.5 1.4-12.5 1.4-15 0Z"/><path d="M12 16.5V6.5M12 16.5l-4.5-7M12 16.5l4.5-7"/>',
  },
  romantik: { kisa: 'Romantizm', yol: '<path d="M14.8 5.5a6.5 6.5 0 1 0 3.7 11.4 5.4 5.4 0 0 1-3.7-11.4Z"/>' },
  empresyonizm: { kisa: 'Empresyonizm', yol: '<path d="M5 9l4 2M13 7l5 2M7 15l5 2M15 14l4 2"/><circle cx="11" cy="11" r="1.2"/>' },
  postempresyonizm: {
    kisa: 'Post-Emp.',
    yol: '<path d="M12 12c0-1.5 1.4-2.2 2.6-1.4 1.6 1 1.6 3.6-.2 4.8-2.4 1.6-5.6.4-6.4-2.4-1-3.4 1.4-7 5-7.6 4.2-.8 8 2.4 8.2 6.6"/>',
  },
  modern: { kisa: 'Modern', yol: '<circle cx="12" cy="12" r="5.5"/><path d="M5 19 19 5"/>' },
};

// Akımın dönemi (BOLGELER'deki kimlik): akımın sırasından
export function donemi(sira) {
  return bolgeBul(sira).id;
}

// `DonemIkonu`: rengi `currentColor` (pirinç ya da mürekkep, yazının renginden)
export function donemIkonu(id, boyut = 14) {
  const s = DONEM_SEMBOLU[id] || DONEM_SEMBOLU.modern;
  return `<svg class="gk-donem-ikon" width="${boyut}" height="${boyut}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.yol}</svg>`;
}

// `KemerYayi.yillar`: akımın sanatçılarının en erken doğumu – en geç ölümü. Doğumu bilinmeyenin ölümü, ölümü
// bilinmeyenin doğumu sayılır. Hiç yıl yoksa boş.
export function akimYillari(uyeler) {
  const bas = uyeler.map((s) => s.dogum ?? s.olum).filter((y) => y != null);
  const son = uyeler.map((s) => s.olum ?? s.dogum).filter((y) => y != null);
  if (!bas.length || !son.length) return '';
  return yillarYaz({ dogum: Math.min(...bas), olum: Math.max(...son) });
}

// `KemerYayi.durum`: "9 / 9 sanatçı açık" ya da "Konu 12'de açılır"
export function akimDurumu(a) {
  return a.acik ? `${a.acikSayisi} / ${a.toplam} sanatçı açık` : `Konu ${bulunmaEki(a.acilacagiKonu ?? 0)} açılır`;
}

// `KemerYayi.komsu`: önceki ya da sonraki akımın sırası (uçta null)
export function komsu(sira, yon, sayi) {
  const h = sira + yon;
  return h >= 0 && h < sayi ? h : null;
}

// `KemerYayi.centikler`: 390 genişlikte 14'te bir çentik; şeritle birlikte akım başına bir çentik kayar. İki uca doğru
// yay alçalır ve çentik söner. `p`: şeridin kesirli konumu (akım cinsinden).
export function centikler(p) {
  const kayma = -((p * 14) % 14);
  const sonuc = [];
  for (let x = 28 + kayma; x <= 362; x += 14) {
    const u = (x - 195) / 177;
    if (Math.abs(u) <= 0.96) sonuc.push({ x, y: 14 + 10 * u * u, opaklik: (1 - u * u) * 0.65 });
  }
  return sonuc;
}

// `KemerYayi.kart`: kemerin şeritteki yerine göre ölçek, yay boyunca düşüş, eğim ve yazının sönmesi.
// `fark`: kartın sırası − şeridin anlık konumu.
export const EGIM = 2.6;
export const EGIM_SINIRI = 3.2;
export const YAY_DUSUSU = 15;
export const YAZI_DUSUSU = 7;
export function yakinlik(fark) {
  return Math.cos((Math.min(1, Math.abs(fark)) * Math.PI) / 2);
}
export function kart(fark, hareketAz = false) {
  const uzak = Math.min(1.4, Math.abs(fark));
  const y = yakinlik(fark);
  return {
    olcek: 0.89 + 0.11 * y,
    kayma: hareketAz ? 0 : (1 - y) * YAY_DUSUSU,
    aci: hareketAz ? 0 : Math.max(-EGIM_SINIRI, Math.min(EGIM_SINIRI, fark * EGIM)),
    opaklik: 0.64 + 0.36 * y,
    yaziOpakligi: Math.pow(Math.max(0, 1 - uzak / 0.58), 1.15),
    yaziKaymasi: hareketAz ? 0 : (1 - y) * YAZI_DUSUSU,
  };
}

// Çekmece: akımlar dönem dönem (akımlar zaten dönem sırasında; aynı dönem art arda gelir)
export function donemGruplari(durumlar, siraBul) {
  const sonuc = [];
  durumlar.forEach((a, i) => {
    const donem = donemi(siraBul(a, i));
    const son = sonuc[sonuc.length - 1];
    if (son && son.donem === donem) son.oge.push({ i, a });
    else sonuc.push({ donem, oge: [{ i, a }] });
  });
  return sonuc;
}

// `KemerYayi.eylemOpakligi`: "Salona gir" ↔ kilitli hap geçişinde yuva ortada %38'e kadar söner; iki komşu aynıysa tam
export function eylemOpakligi(p, aciklar) {
  if (!aciklar.length) return 1;
  const q = Math.max(0, Math.min(aciklar.length - 1, p));
  const i0 = Math.floor(q);
  const i1 = Math.min(aciklar.length - 1, i0 + 1);
  if (aciklar[i0] === aciklar[i1]) return 1;
  return 0.38 + 0.62 * Math.abs(q - i0 - 0.5) * 2;
}
