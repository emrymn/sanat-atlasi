// SB1 · Hikâyeler sekmesinin saf mantığı (DOM yok, birim testli). iPhone uygulamasındaki karşılığı:
// emrymn/nora-sanat Paketler/NoraCekirdek/Sources/NoraCekirdek/Hikayeler/ (SanatciHikayesi.swift, HikayeAkisi.swift,
// HikayeVitrini.swift, Dizi.swift; Z4b, Z4e, Z4f, Z4h). Davranış oradan birebir; veri dosyaları değişmez:
//   data/sanatci_hikayeleri.json {sanatcilar: {kimlik: {baslik, alt_baslik, giris[], bolumler[{baslik, yillar,
//     paragraflar[], eserler[{qid, bag}]}], kapanis[], baglantilar[{sanatci, iliski, id?}], kaynaklar[{baslik, adres}],
//     kelime, olusturma}}}
//   data/diziler.json {surum, diziler[{id, ad, aciklama, bolumler[id]}], bolumler{id: {dizi, baslik, alt_baslik,
//     sanatcilar[], giris[], bolumler[{…, eserler[{sanatci, qid|commons, bag}]}], kapanis[], kaynaklar[], kelime, olusturma}}}
// Okuma yerleri ve kitaplık (beğeni, sonra oku) tarayıcıda saklanır; ilerleme kaydına ve yedeğe girmez (uygulamadaki gibi).
// Tarihler milisaniye (Date.now()).

const yazi = (x) => typeof x === 'string' && x.trim().length > 0;
const metinler = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : []);
const dolu = (x) => (yazi(x) ? x.trim() : '');

// Dakikada okunan kelime (sessiz okuma, Türkçe uzun metin) ve "Yeni" etiketinin süresi (gün)
export const OKUMA_HIZI = 160;
export const YENI_GUN = 7;

export function alanAdi(adres) {
  let h = '';
  try {
    h = new URL(adres).host;
  } catch {
    h = String(adres || '');
  }
  return h.startsWith('www.') ? h.slice(4) : h;
}

function bolumleriCoz(l, { dizi = false } = {}) {
  return (Array.isArray(l) ? l : []).filter(Boolean).map((b) => ({
    baslik: typeof b.baslik === 'string' ? b.baslik : '',
    yillar: typeof b.yillar === 'string' ? b.yillar : '',
    paragraflar: metinler(b.paragraflar),
    eserler: (Array.isArray(b.eserler) ? b.eserler : [])
      .map((e) => {
        if (!e) return null;
        const qid = dolu(e.qid);
        const commons = dizi ? dolu(e.commons) : '';
        if (!qid && !commons) return null;
        const x = { qid, bag: typeof e.bag === 'string' ? e.bag : '' };
        if (dizi && dolu(e.sanatci)) x.sanatci = dolu(e.sanatci);
        if (commons) x.commons = commons;
        return x;
      })
      .filter(Boolean),
  }));
}
function kaynaklariCoz(l) {
  return (Array.isArray(l) ? l : []).filter((k) => k && dolu(k.adres)).map((k) => ({ baslik: dolu(k.baslik) || alanAdi(k.adres), adres: k.adres.trim() }));
}

function hikayeKur(id, j, { dizi = false } = {}) {
  if (!j || !dolu(j.baslik)) return null;
  const h = {
    id,
    baslik: j.baslik.trim(),
    altBaslik: typeof j.alt_baslik === 'string' ? j.alt_baslik : '',
    giris: metinler(j.giris),
    bolumler: bolumleriCoz(j.bolumler, { dizi }),
    kapanis: metinler(j.kapanis),
    baglantilar: dizi
      ? []
      : (Array.isArray(j.baglantilar) ? j.baglantilar : []).filter((b) => b && dolu(b.sanatci)).map((b) => ({ sanatci: b.sanatci.trim(), iliski: typeof b.iliski === 'string' ? b.iliski : '', id: dolu(b.id) || null })),
    kaynaklar: kaynaklariCoz(j.kaynaklar),
    kelime: Number.isInteger(j.kelime) ? j.kelime : 0,
    olusturma: typeof j.olusturma === 'string' ? j.olusturma : '',
    dizi: dizi ? dolu(j.dizi) || null : null,
    sanatcilar: dizi ? metinler(j.sanatcilar) : [],
    bolumSirasi: null,
  };
  if (!paragraflar(h).length) return null;
  if (dizi && !h.kelime) h.kelime = paragraflar(h).reduce((t, p) => t + p.split(/\s+/).filter(Boolean).length, 0);
  return h;
}

// Bütün sanatçı hikâyeleri, dosyadaki sırayla; bozuk ya da paragrafsız kayıt atlanır
export function hikayeleriCoz(json) {
  const s = json && json.sanatcilar && typeof json.sanatcilar === 'object' ? json.sanatcilar : {};
  return Object.entries(s)
    .map(([id, j]) => hikayeKur(id, j))
    .filter(Boolean);
}

// data/diziler.json → { diziler: [{id, ad, aciklama, bolumIds}], bolumler: {id: hikâye (dizi, bolumSirasi dolu)} }.
// Bozuk bölüm, tekrar eden dizi ya da geçerli bölümü olmayan dizi atlanır.
export function dizileriCoz(json) {
  const sonuc = { diziler: [], bolumler: {} };
  if (!json || typeof json !== 'object') return sonuc;
  const ham = {};
  for (const [bid, bj] of Object.entries(json.bolumler && typeof json.bolumler === 'object' ? json.bolumler : {})) {
    const h = bid && hikayeKur(bid, bj, { dizi: true });
    if (h) ham[bid] = h;
  }
  const gorulen = new Set();
  for (const dj of Array.isArray(json.diziler) ? json.diziler : []) {
    const id = dj && dolu(dj.id);
    if (!id || !dolu(dj.ad) || gorulen.has(id)) continue;
    gorulen.add(id);
    const ids = [];
    for (const bid of metinler(dj.bolumler)) {
      if (ids.includes(bid) || !ham[bid]) continue;
      ids.push(bid);
      sonuc.bolumler[bid] = { ...ham[bid], dizi: id, bolumSirasi: ids.length };
    }
    if (ids.length) sonuc.diziler.push({ id, ad: dj.ad.trim(), aciklama: dolu(dj.aciklama), bolumIds: ids });
  }
  return sonuc;
}

export const diziBolumleri = (k, diziId) => {
  const d = k.diziler.find((x) => x.id === diziId);
  return d ? d.bolumIds.map((b) => k.bolumler[b]).filter(Boolean) : [];
};
export const tumBolumler = (k) => k.diziler.flatMap((d) => diziBolumleri(k, d.id));
// Z4i: sanatçının geçtiği dizi bölümleri (dizi ve bölüm sırasıyla)
export const sanatcininBolumleri = (k, sid) => tumBolumler(k).filter((b) => b.sanatcilar.includes(sid));

// Okunan bütün paragraflar, ekrandaki sırayla: giriş, bölümlerin paragrafları, kapanış (okuma yeri bu numarayla)
export function paragraflar(h) {
  return [...h.giris, ...h.bolumler.flatMap((b) => b.paragraflar), ...h.kapanis];
}
export const ilgiliSanatcilar = (h) => (h.sanatcilar.length ? h.sanatcilar : [h.id]);
export const eserSanatcisi = (h, e) => e.sanatci || (h.sanatcilar.length ? h.sanatcilar[0] : h.id);

// Kapak: ilk bölümün ilk eseri (o bölümde eser yoksa eseri olan ilk bölümün ilki)
export function kapakEseri(h) {
  for (const b of h.bolumler) if (b.eserler.length) return b.eserler[0];
  return null;
}
// Eserin tekil anahtarı (tekrar ayıklama)
export function eserKimligi(e) {
  if (e.qid) return `q:${e.qid}`;
  if (e.commons) return `c:${e.commons.replace(/ /g, '_').toLowerCase()}`;
  return '';
}

// Okuma ekranının blokları. Bölümün i. eseri i. paragrafın hemen ardından; paragraftan fazla eser bölüm sonunda.
// Paragrafı ve eseri olmayan bölüm (Rembrandt'ın boş "Kapanış"ı) ekranda yok.
export function bloklar(h) {
  const l = [];
  let no = 0;
  for (const p of h.giris) l.push({ tur: 'paragraf', no: no++, metin: p });
  h.bolumler.forEach((b, bi) => {
    if (!b.paragraflar.length && !b.eserler.length) return;
    l.push({ tur: 'araBaslik', bolum: bi, baslik: b.baslik, yillar: b.yillar });
    b.paragraflar.forEach((p, pi) => {
      l.push({ tur: 'paragraf', no: no++, metin: p });
      if (pi < b.eserler.length) l.push({ tur: 'eser', bolum: bi, sira: pi, eser: b.eserler[pi] });
    });
    for (let ei = b.paragraflar.length; ei < b.eserler.length; ei++) l.push({ tur: 'eser', bolum: bi, sira: ei, eser: b.eserler[ei] });
  });
  if (h.kapanis.length) {
    l.push({ tur: 'kapanis' });
    for (const p of h.kapanis) l.push({ tur: 'paragraf', no: no++, metin: p });
  }
  return l;
}

// ---------- süreler ve okuma yeri ----------
export const okumaDakikasi = (kelime) => Math.max(1, Math.round(kelime / OKUMA_HIZI));
export const dakika = (sn) => Math.max(1, Math.round(sn / 60));

export function yerOrani(y) {
  if (!y) return 0;
  if (y.bitti) return 1;
  if (!(y.toplam > 0)) return 0;
  return Math.min(1, Math.max(0, y.paragraf / y.toplam));
}
export const yarimMi = (y) => !!y && !y.bitti && (y.paragraf > 0 || (y.parca || 0) > 0);
export const kalanDakika = (okuma, y) => Math.max(1, Math.round(okuma * (1 - yerOrani(y))));

// "YYYY-AA-GG" bugünden en çok YENI_GUN önceyse (İstanbul günü)
export function yeniMi(olusturma, bugun = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(olusturma || '');
  if (!m) return false;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]) - 3 * 3600e3; // İstanbul gece yarısı (UTC+3)
  const fark = (bugun - t) / 864e5;
  return fark >= -1 && fark < YENI_GUN;
}

// Izgaradaki kutunun köşesindeki durum: { tur: 'yok' | 'yeni' | 'yarim' | 'okundu', kalanDk? }
export function durum(h, y, { bugun = Date.now(), yeniler = null } = {}) {
  if (y) {
    if (y.bitti) return { tur: 'okundu' };
    if (yarimMi(y)) return { tur: 'yarim', kalanDk: kalanDakika(okumaDakikasi(h.kelime), y) };
  }
  if (!yeniMi(h.olusturma, bugun)) return { tur: 'yok' };
  return yeniler && !yeniler.has(h.id) ? { tur: 'yok' } : { tur: 'yeni' };
}

// Okuma yerini ekranın üstündeki paragrafa göre günceller. Geri kaydırma yeri geri almaz; sona gelindiyse bitti.
export function ilerle(yer, { paragraf, toplam, sonda = false, tarih = Date.now() }) {
  const y = yer ? { ...yer } : { paragraf: 0, toplam, bitti: false, parca: null, an: null, tarih };
  const p = Math.min(Math.max(0, paragraf), Math.max(0, toplam));
  if (p > y.paragraf || y.toplam !== toplam) {
    y.paragraf = Math.max(p, y.toplam === toplam ? y.paragraf : 0);
    y.toplam = toplam;
    y.tarih = tarih;
  }
  if (sonda && !y.bitti) {
    y.bitti = true;
    y.paragraf = toplam;
    y.tarih = tarih;
  }
  return y;
}
// Dinlemenin yerini yazar (paragraf da dinlenen paragrafa ilerler)
export function dinlendi(yer, { parca, an, paragraf = null, toplam, bitti = false, tarih = Date.now() }) {
  const y = ilerle(yer, { paragraf: paragraf ?? (yer ? yer.paragraf : 0), toplam, sonda: bitti, tarih });
  y.parca = bitti ? null : parca;
  y.an = bitti ? null : an;
  y.tarih = tarih;
  return y;
}
// Tarayıcıdaki kaydı doğrular (bozuk kayıt atlanır)
export function yerleriAl(j) {
  const s = {};
  if (!j || typeof j !== 'object') return s;
  for (const [id, y] of Object.entries(j)) {
    if (!y || !Number.isFinite(y.paragraf) || !Number.isFinite(y.toplam)) continue;
    s[id] = { paragraf: y.paragraf, toplam: y.toplam, bitti: !!y.bitti, parca: Number.isFinite(y.parca) ? y.parca : null, an: Number.isFinite(y.an) ? y.an : null, tarih: Number.isFinite(y.tarih) ? y.tarih : 0 };
  }
  return s;
}

// ---------- kitaplık: beğeni ve sonra oku (Z4e) ----------
export function kitaplikAl(j) {
  const k = { begenilen: {}, sonraOku: {} };
  for (const a of ['begenilen', 'sonraOku']) {
    const x = j && j[a];
    if (x && typeof x === 'object') for (const [id, t] of Object.entries(x)) if (Number.isFinite(t)) k[a][id] = t;
  }
  return k;
}
// Aç/kapa; yeni durumu döndürür
export function begen(k, id, tarih = Date.now()) {
  if (id in k.begenilen) return delete k.begenilen[id], false;
  k.begenilen[id] = tarih;
  return true;
}
export function sonraOkuDegistir(k, id, tarih = Date.now()) {
  if (id in k.sonraOku) return delete k.sonraOku[id], false;
  k.sonraOku[id] = tarih;
  return true;
}
// En son beğenilen önce
export const begenilenler = (k, l) => l.filter((h) => h.id in k.begenilen).sort((a, b) => k.begenilen[b.id] - k.begenilen[a.id]);
// En son eklenen önce; bitirilen yazı listede görünmez
export const sonraOkunacaklar = (k, l, yerler) => l.filter((h) => h.id in k.sonraOku && !(yerler[h.id] && yerler[h.id].bitti)).sort((a, b) => k.sonraOku[b.id] - k.sonraOku[a.id]);

// ---------- vitrin ----------
// "En yeni": oluşturma günü yeni olan önce; aynı günde dosyada sonra eklenen önce
export function enYeni(l) {
  return l
    .map((h, i) => [h, i])
    .sort(([a, i], [b, j]) => {
      const ga = a.olusturma.slice(0, 10);
      const gb = b.olusturma.slice(0, 10);
      return ga !== gb ? (ga > gb ? -1 : 1) : j - i;
    })
    .map(([h]) => h);
}
// Öne çıkanlar: en yeni, bitirilmemiş en çok 5 yazı (hepsi bittiyse en yeni 5)
export function oneCikanlar(l, yerler, enCok = 5) {
  const s = enYeni(l);
  const k = s.filter((h) => !(yerler[h.id] && yerler[h.id].bitti)).slice(0, enCok);
  return k.length ? k : s.slice(0, enCok);
}
// "Yeni" etiketi: son YENI_GUN günde eklenenlerin en yeni enCok tanesi
export const yeniler = (l, bugun = Date.now(), enCok = 4) => new Set(enYeni(l).filter((h) => yeniMi(h.olusturma, bugun)).slice(0, enCok).map((h) => h.id));

// Devam et: yarım kalanlar, en son dokunulan önce; dinlemede mi kalındı
export function devamEt(l, yerler, enCok = 6) {
  return l
    .filter((h) => yarimMi(yerler[h.id]))
    .map((h) => ({ hikaye: h, yer: yerler[h.id], dinleme: (yerler[h.id].parca || 0) > 0 }))
    .sort((a, b) => b.yer.tarih - a.yer.tarih)
    .slice(0, enCok);
}

export const yuzyil = (y) => (y > 0 ? Math.floor((y - 1) / 100) + 1 : -(Math.floor((-y - 1) / 100) + 1));
export function roma(n) {
  if (n <= 0) return `MÖ ${roma(-n)}`;
  const l = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [d, r] of l) while (n >= d) (s += r), (n -= d);
  return s;
}
// Dönem: doğum yılına göre sıralı, doğduğu yüzyıla göre gruplu ("XV. yüzyıl"); doğumu bilinmeyen "Diğer"
export function donemler(l, dogum) {
  const sirali = l
    .map((h, i) => [h, i])
    .sort(([a, i], [b, j]) => {
      const da = dogum(a.id) ?? Infinity;
      const db = dogum(b.id) ?? Infinity;
      return da !== db ? da - db : i - j;
    })
    .map(([h]) => h);
  const gruplar = [];
  for (const h of sirali) {
    const y = dogum(h.id);
    const baslik = y == null ? 'Diğer' : `${roma(yuzyil(y))}. yüzyıl`;
    const son = gruplar[gruplar.length - 1];
    if (son && son.baslik === baslik) son.hikayeler.push(h);
    else gruplar.push({ baslik, hikayeler: [h] });
  }
  return gruplar;
}
// Sıradaki yazılar: "En yeni" sırasında şimdikinden sonra gelen, bitirilmemiş yazılar (sona gelince başa döner)
export function siradaki(l, simdiki, yerler, enCok = 2) {
  const s = enYeni(l);
  const i = s.findIndex((h) => h.id === simdiki);
  const donen = i < 0 ? s : [...s.slice(i + 1), ...s.slice(0, i)];
  return donen.filter((h) => !(yerler[h.id] && yerler[h.id].bitti)).slice(0, enCok);
}

// Bağlantılı yazılar: id'si olan ve hikâyesi bulunan bağlantılar, verideki sırayla, tekrarsız, en çok enCok
export function baglantilar(h, hikayeIdleri, enCok = 4) {
  const gorulen = new Set([h.id]);
  const l = [];
  for (const b of h.baglantilar) {
    if (!b.id || !hikayeIdleri.has(b.id) || gorulen.has(b.id)) continue;
    gorulen.add(b.id);
    l.push(b);
    if (l.length === enCok) break;
  }
  return l;
}
// Kaynaklar: aynı alan adı bir kez (Emre: "topla"), ilk geçtiği yerde
export function kaynaklar(h) {
  const g = new Set();
  return h.kaynaklar.filter((k) => !g.has(k.baslik.toLowerCase()) && g.add(k.baslik.toLowerCase()));
}

// Arama için sade biçim (Türkçe küçük harf, aksansız)
export function sade(s) {
  return String(s || '')
    .trim()
    .replace(/I/g, 'ı')
    .replace(/İ/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i');
}
export function ara(l, sorgu, sanatciAdi) {
  const q = sade(sorgu);
  if (!q) return l;
  return l.filter((h) => sade(sanatciAdi(h)).includes(q) || sade(h.baslik).includes(q) || sade(h.id).includes(q));
}

// ---------- diziler (Z4h) ----------
// Dizinin ilerleme özeti
export function diziIlerleme(k, diziId, yerler) {
  const l = diziBolumleri(k, diziId);
  let okunan = 0;
  let yarim = 0;
  let oran = 0;
  for (const b of l) {
    const y = yerler[b.id];
    if (!y) continue;
    if (y.bitti) okunan++, (oran += 1);
    else if (yarimMi(y)) yarim++, (oran += yerOrani(y));
  }
  return { okunan, yarim, toplam: l.length, oran: l.length ? oran / l.length : 0, bitti: l.length > 0 && okunan === l.length, baslandi: okunan > 0 || yarim > 0 };
}
// Bölümün durumu: { tur: 'okunmadi' | 'yarim' | 'okundu', kalanDk?, dinleme? }
export function bolumDurumu(b, y) {
  if (!y) return { tur: 'okunmadi' };
  if (y.bitti) return { tur: 'okundu' };
  if (yarimMi(y)) return { tur: 'yarim', kalanDk: kalanDakika(okumaDakikasi(b.kelime), y), dinleme: (y.parca || 0) > 0 };
  return { tur: 'okunmadi' };
}
// Raf sırası: yarım kalanlar en başta (en son dokunulan önce), sonra başlanmamışlar, en sonda bitenler
export function diziSirala(k, yerler) {
  const yarimlar = [];
  const yeni = [];
  const biten = [];
  k.diziler.forEach((d, i) => {
    const il = diziIlerleme(k, d.id, yerler);
    if (il.bitti) biten.push(d);
    else if (il.baslandi) yarimlar.push([d, Math.max(...d.bolumIds.map((b) => (yerler[b] ? yerler[b].tarih : 0))), i]);
    else yeni.push(d);
  });
  yarimlar.sort((a, b) => (a[1] !== b[1] ? b[1] - a[1] : a[2] - b[2]));
  return [...yarimlar.map((x) => x[0]), ...yeni, ...biten];
}
// Kapak kolajı: bölümlerden dönüşümlü, tekil en çok enCok eser
export function kapakEserleri(k, diziId, enCok = 3) {
  const havuzlar = diziBolumleri(k, diziId).map((b) => b.bolumler.flatMap((x) => x.eserler.map((e) => ({ ...e, sanatci: eserSanatcisi(b, e) }))));
  const en = Math.max(0, ...havuzlar.map((h) => h.length));
  const sonuc = [];
  const g = new Set();
  for (let t = 0; t < en; t++)
    for (const h of havuzlar) {
      if (t >= h.length) continue;
      const kim = eserKimligi(h[t]);
      if (!kim || g.has(kim)) continue;
      g.add(kim);
      sonuc.push(h[t]);
      if (sonuc.length === enCok) return sonuc;
    }
  return sonuc;
}
// Dizide açılacak bölüm: yarım kalan (en son dokunulan), yoksa okunmamış ilk bölüm, hepsi bittiyse ilk bölüm
export function siradakiBolum(k, diziId, yerler) {
  const l = diziBolumleri(k, diziId);
  const yarim = l.filter((b) => yarimMi(yerler[b.id])).sort((a, b) => yerler[b.id].tarih - yerler[a.id].tarih)[0];
  return yarim || l.find((b) => !(yerler[b.id] && yerler[b.id].bitti)) || l[0] || null;
}
// Aynı dizide şimdikinden sonra gelen bitirilmemiş bölümler
export function diziSiradaki(k, diziId, simdiki, yerler, enCok = 2) {
  const l = diziBolumleri(k, diziId);
  const i = l.findIndex((b) => b.id === simdiki);
  const aday = i < 0 ? l : l.slice(i + 1);
  return aday.filter((b) => !(yerler[b.id] && yerler[b.id].bitti)).slice(0, enCok);
}
export const diziOkumaDakikasi = (k, diziId) => diziBolumleri(k, diziId).reduce((t, b) => t + okumaDakikasi(b.kelime), 0);
