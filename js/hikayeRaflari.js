// SC4 · Hikâyeler'de dönem rafları (uygulamadaki gibi). Kaynak (nora-sanat):
// Paketler/NoraCekirdek/Sources/NoraCekirdek/Hikayeler/HikayeRaflari.swift (Z4m), NoraSanat/Ekranlar/Hikayeler/DonemRaflari.swift.
// Altı raf sitenin akım sırasına (data/akimlar.json `sira`) göre kurulur; yalnız Prerafaelitler (18) modern rafa,
// Ukiyo-e (22) devrim/romantik rafına düşer. Testler: tests/unit/hikayeRaflari.test.mjs (`HikayeRaflariTests`).

export const RAFLAR = [
  { id: 'gotik-erken', ad: 'Gotik ve Erken Rönesans', alt: 'İtalyan fresklerinden perspektifin doğuşuna' },
  { id: 'yuksek-kuzey', ad: 'Yüksek ve Kuzey Rönesansı', alt: "Floransa, Roma ve Kuzey'in büyük ustaları" },
  { id: 'venedik-maniyerizm', ad: 'Venedik ve Maniyerizm', alt: 'Renk, ışık ve gerilimli biçimler' },
  { id: 'barok', ad: 'Barok ve Altın Çağ', alt: 'Karanlık-aydınlık tiyatrosu ve Kuzey dinginliği' },
  { id: 'romantik', ad: 'Rokoko, Devrim ve Romantizm', alt: 'Saray zarafetinden devrimin ve fırtınanın resmine' },
  { id: 'modern', ad: 'İzlenimcilik ve Modernin Eşiğinde', alt: 'Salonun dışında: ışık, renk ve yeni bakışlar' },
];
// Rafta en çok 5 hikâye; fazlası "Tümünü göster"le liste sayfasında
export const RAFTA_EN_COK = 5;

export const rafBul = (id) => RAFLAR.find((r) => r.id === id) || null;

// Akımın sitedeki sırası → raf
export function akimRafi(s) {
  if (s === 22) return 'romantik';
  if (s === 18) return 'modern';
  if (s < 5) return 'gotik-erken';
  if (s < 7) return 'yuksek-kuzey';
  if (s < 9) return 'venedik-maniyerizm';
  if (s < 15) return 'barok';
  if (s < 20) return 'romantik';
  return 'modern';
}

// Akımı bilinmeyen sanatçı için doğum yılına göre
export function dogumRafi(y) {
  if (y < 1440) return 'gotik-erken';
  if (y < 1490) return 'yuksek-kuzey';
  if (y < 1560) return 'venedik-maniyerizm';
  if (y < 1680) return 'barok';
  if (y < 1800) return 'romantik';
  return 'modern';
}

export function sanatciRafi(sid, akimSirasi, dogum) {
  const s = akimSirasi(sid);
  if (s != null) return akimRafi(s);
  const y = dogum(sid);
  return y != null ? dogumRafi(y) : null;
}

// Gruplar: [{ raf, hikayeler (doğum sırasıyla), tema (bu döneme düşen bir tema bölümü; raflar arasında tema
// tekrarlanmaz) }]. Boş raflar çıkmaz; rafı bulunamayan hikâye son rafa düşer.
export function gruplar({
  hikayeler,
  hikayeSanatcisi = (h) => h.id,
  bolumler = [],
  bolumSanatcisi = (b) => b.sanatcilar?.[0],
  bolumDizisi = (b) => b.dizi,
  akimSirasi,
  dogum,
}) {
  const rafi = (s) => (s == null ? null : sanatciRafi(s, akimSirasi, dogum));
  const kutular = new Map();
  hikayeler.forEach((h, i) => {
    const r = rafi(hikayeSanatcisi(h)) || 'modern';
    if (!kutular.has(r)) kutular.set(r, []);
    kutular.get(r).push([i, h]);
  });
  const kullanilan = new Set();
  const sonuc = [];
  for (const raf of RAFLAR) {
    const l = kutular.get(raf.id);
    if (!l || !l.length) continue;
    const sirali = [...l]
      .sort(([i, a], [j, b]) => {
        const da = dogum(hikayeSanatcisi(a)) ?? Infinity;
        const db = dogum(hikayeSanatcisi(b)) ?? Infinity;
        return da !== db ? da - db : i - j;
      })
      .map(([, h]) => h);
    const adaylar = bolumler.filter((b) => rafi(bolumSanatcisi(b)) === raf.id);
    const tema = adaylar.find((b) => !kullanilan.has(bolumDizisi(b))) || adaylar[0] || null;
    if (tema) kullanilan.add(bolumDizisi(tema));
    sonuc.push({ raf, hikayeler: sirali, tema });
  }
  return sonuc;
}
