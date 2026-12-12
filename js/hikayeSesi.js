// SB1/SB2 · Hikâyelerin sesi (saf mantık, birim testli). Sözleşme scripts/ses_uret.py (`hikaye_parcalari`, `duzgun`,
// `anahtar`, `kelime_zamanlari`); uygulamadaki karşılığı nora-sanat NoraCekirdek/Hikayeler/HikayeSesi.swift,
// HikayeVitrini.swift (bölüm işaretleri), Dinle/DinleSesKaydi.swift (SesAnahtari, SesDizini, AltyaziAkisi).
// Parçalar sırayla: başlık, alt başlık, giriş paragrafları, her bölüm için bölüm başlığı (yılsız) ve paragrafları,
// kapanış paragrafları. Eserlerin "bag" notları ve bağlantılar okunmaz. Boş ve daha önce geçen (aynı düzgün metin)
// parça atlanır. Kayıt: <gorsel_kaynagi.adres>/<ses_dizini.klasor>/<anahtar>.mp3 (+ .json kelime zamanları).

// Python `\s` (str): Unicode boşlukları; JS'in \s'inden farklı (U+001C–U+001F ve U+0085 dahil, U+FEFF değil)
const BOSLUK = '\\t\\n\\v\\f\\r \\x1c-\\x1f\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000';
const BOSLUKLAR = new RegExp(`[${BOSLUK}]+`, 'g');
const KENAR = new RegExp(`^[${BOSLUK}]+|[${BOSLUK}]+$`, 'g');
const TEK_BOSLUK = new RegExp(`[${BOSLUK}]`);
const KAPANIS = '.!?…"”»)';

export function noktala(s) {
  const t = String(s || '').replace(KENAR, '');
  if (!t) return '';
  return KAPANIS.includes(t[t.length - 1]) ? t : `${t}.`;
}
// `duzgun`: NFC, boşluklar teke, sonuna nokta
export const duzgun = (s) => noktala(String(s || '').normalize('NFC').replace(BOSLUKLAR, ' '));

// SHA-1 (UTF-8), saf; ses dosyalarının adı sha1(metin)[:16]
export function sha1(metin) {
  const v = new TextEncoder().encode(String(metin));
  const n = (((v.length + 8) >> 6) + 1) * 16;
  const w = new Uint32Array(n);
  for (let i = 0; i < v.length; i++) w[i >> 2] |= v[i] << (24 - (i % 4) * 8);
  w[v.length >> 2] |= 0x80 << (24 - (v.length % 4) * 8);
  w[n - 1] = (v.length * 8) >>> 0;
  w[n - 2] = Math.floor((v.length * 8) / 2 ** 32);
  let [a0, b0, c0, d0, e0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const x = new Uint32Array(80);
  const rol = (s, k) => (s << k) | (s >>> (32 - k));
  for (let j = 0; j < n; j += 16) {
    for (let i = 0; i < 16; i++) x[i] = w[j + i];
    for (let i = 16; i < 80; i++) x[i] = rol(x[i - 3] ^ x[i - 8] ^ x[i - 14] ^ x[i - 16], 1);
    let [a, b, c, d, e] = [a0, b0, c0, d0, e0];
    for (let i = 0; i < 80; i++) {
      const f = i < 20 ? (b & c) | (~b & d) : i < 40 ? b ^ c ^ d : i < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
      const k = i < 20 ? 0x5a827999 : i < 40 ? 0x6ed9eba1 : i < 60 ? 0x8f1bbcdc : 0xca62c1d6;
      const t = (rol(a, 5) + f + e + k + x[i]) >>> 0;
      e = d;
      d = c;
      c = rol(b, 30) >>> 0;
      b = a;
      a = t;
    }
    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
    e0 = (e0 + e) >>> 0;
  }
  return [a0, b0, c0, d0, e0].map((s) => s.toString(16).padStart(8, '0')).join('');
}
export const anahtar = (metin) => sha1(metin).slice(0, 16);

// data/ses_dizini.json → { klasor, parcalar: {anahtar: süre} }; bozuksa null
export function dizinAl(j) {
  if (!j || typeof j !== 'object' || !j.parcalar || typeof j.parcalar !== 'object') return null;
  const parcalar = {};
  for (const [k, s] of Object.entries(j.parcalar)) if (Number.isFinite(s) && s > 0) parcalar[k] = s;
  return { klasor: typeof j.klasor === 'string' && j.klasor ? j.klasor.replace(/^\/+|\/+$/g, '') : 'ses/Fola', parcalar };
}
// Kaydın adresleri. Dizinde süresi olan parçaya ?v=<süre> eklenir (kayıt yeniden üretilince önbellek eskiyi vermesin)
export function kayitAdresleri(dizin, a, kok) {
  const k = String(kok || '').replace(/\/+$/, '');
  if (!dizin || !/^https:\/\//.test(k)) return null;
  const v = dizin.parcalar[a] ? `?v=${dizin.parcalar[a].toFixed(3)}` : '';
  return { mp3: `${k}/${dizin.klasor}/${a}.mp3${v}`, json: `${k}/${dizin.klasor}/${a}.json${v}` };
}

// Telefonun sesinin tahmini süresi (Z4a `DinlemeKurallari.okumaSuresi`: harf/12 + cümle başına 0,35 sn)
export function okumaSuresi(metin) {
  const t = String(metin || '').trim();
  if (!t) return 0;
  const cumle = Math.max(1, [...t].filter((c) => '.!?…:'.includes(c)).length);
  return Math.round(([...t].length / 12 + cumle * 0.35) * 10) / 10;
}

// `hikaye_parcalari`: { yer: {tur: 'baslik'|'altBaslik'|'bolumBasligi'|'paragraf', no?}, ham, metin, anahtar }
export function parcalar(h) {
  const adaylar = [
    [{ tur: 'baslik' }, h.baslik],
    [{ tur: 'altBaslik' }, h.altBaslik],
  ];
  let no = 0;
  for (const p of h.giris) adaylar.push([{ tur: 'paragraf', no: no++ }, p]);
  h.bolumler.forEach((b, bi) => {
    adaylar.push([{ tur: 'bolumBasligi', no: bi }, b.baslik]);
    for (const p of b.paragraflar) adaylar.push([{ tur: 'paragraf', no: no++ }, p]);
  });
  for (const p of h.kapanis) adaylar.push([{ tur: 'paragraf', no: no++ }, p]);
  const g = new Set();
  const sonuc = [];
  for (const [yer, ham] of adaylar) {
    const m = duzgun(ham);
    if (!m || g.has(m)) continue;
    g.add(m);
    sonuc.push({ yer, ham, metin: m, anahtar: anahtar(m) });
  }
  return sonuc;
}
export const parcaParagrafi = (p) => (p && p.yer.tur === 'paragraf' ? p.yer.no : null);

export const kayitli = (p, dizin) => !!(dizin && dizin.parcalar[p.anahtar] > 0);
// Kaydı varsa gerçek süresi, yoksa telefonun sesinin tahmini süresi
export const sure = (p, dizin) => (kayitli(p, dizin) ? dizin.parcalar[p.anahtar] : okumaSuresi(p.metin));
export const sureler = (l, dizin) => l.map((p) => sure(p, dizin));
// Z4h: en az bir kaydı var mı; dizi bölümünde kayıt yoksa Dinle gizli (sanatçı hikâyesinde telefonun sesi okur)
export const sesVarMi = (h, dizin) => !!dizin && parcalar(h).some((p) => kayitli(p, dizin));
export const dinlenebilir = (h, dizin) => !h.dizi || sesVarMi(h, dizin);

// Paragrafın parçası (paragraf okunmuyorsa — aynı metin daha önce geçtiyse — sonraki ilk parça)
export function paragrafinParcasi(no, l) {
  const i = l.findIndex((p) => parcaParagrafi(p) === no);
  if (i >= 0) return i;
  const j = l.findIndex((p) => (parcaParagrafi(p) ?? -1) > no);
  return j >= 0 ? j : null;
}

// Bütün dinlemedeki an: sira. parçanın başına kadar + parçanın içindeki an
export function gecen(s, sira, an) {
  if (!s.length) return 0;
  const k = Math.min(Math.max(0, sira), s.length - 1);
  return s.slice(0, k).reduce((t, x) => t + x, 0) + Math.min(Math.max(0, an), s[k]);
}
// Bütün dinlemedeki anın parçası ve parçadaki an; sondan sonrası son parçanın sonu
export function yer(s, g) {
  if (!s.length) return { sira: 0, an: 0 };
  let kalan = Math.max(0, g);
  for (let i = 0; i < s.length; i++) {
    if (kalan < s[i]) return { sira: i, an: kalan };
    kalan -= s[i];
  }
  return { sira: s.length - 1, an: s[s.length - 1] };
}
// ±15 sn: parça sınırlarını aşarak
export function atla(s, sira, an, fark) {
  const toplam = s.reduce((t, x) => t + x, 0);
  return yer(s, Math.min(Math.max(0, gecen(s, sira, an) + fark), toplam));
}

// Hızlar: "Dinleyerek bak"ınkiyle aynı (Z4c, Emre: 1× / 1,5× / 2×)
export const HIZLAR = [1, 1.5, 2];
export function sonrakiHiz(h) {
  const i = HIZLAR.findIndex((x) => Math.abs(x - h) < 0.001);
  return HIZLAR[(i + 1) % HIZLAR.length];
}
export const hizYazisi = (h) => `${String(Math.round(h * 100) / 100).replace('.', ',')}×`;
// "4:07", "1:02:05"
export function saat(sn) {
  const t = Math.max(0, Math.floor(sn));
  const s = Math.floor(t / 3600);
  const d = Math.floor((t % 3600) / 60);
  const k = String(t % 60).padStart(2, '0');
  return s ? `${s}:${String(d).padStart(2, '0')}:${k}` : `${d}:${k}`;
}

// Bölüm işaretleri (tam ekran çaların çentikleri ve "Bölümler" listesi): giriş, her bölüm, kapanış.
// { ad, yillar, bolum (null: giriş/kapanış), kapanis, parca, bas, sure }
export function bolumIsaretleri(h, l, s) {
  if (!l.length || l.length !== s.length) return [];
  const kapanisBasi = h.giris.length + h.bolumler.reduce((t, b) => t + b.paragraflar.length, 0);
  const isaret = [];
  let t = 0;
  l.forEach((p, i) => {
    const bolumBasi = p.yer.tur === 'bolumBasligi' ? p.yer.no : null;
    if (i === 0) {
      if (bolumBasi != null) isaret.push({ ad: h.bolumler[bolumBasi].baslik, yillar: h.bolumler[bolumBasi].yillar, bolum: bolumBasi, kapanis: false, parca: 0, bas: 0, sure: 0 });
      else isaret.push({ ad: 'Giriş', yillar: '', bolum: null, kapanis: false, parca: 0, bas: 0, sure: 0 });
    } else if (bolumBasi != null) {
      isaret.push({ ad: h.bolumler[bolumBasi].baslik, yillar: h.bolumler[bolumBasi].yillar, bolum: bolumBasi, kapanis: false, parca: i, bas: t, sure: 0 });
    } else if (p.yer.tur === 'paragraf' && p.yer.no >= kapanisBasi && !(isaret.length && isaret[isaret.length - 1].kapanis)) {
      const son = isaret[isaret.length - 1];
      if (son && son.bolum != null && !h.bolumler[son.bolum].paragraflar.length) {
        // paragrafsız son bölüm (Rembrandt'ın boş "Kapanış"ı): iki "Kapanış" olmasın, birleşir
        Object.assign(son, { ad: 'Kapanış', yillar: '', bolum: null, kapanis: true });
      } else isaret.push({ ad: 'Kapanış', yillar: '', bolum: null, kapanis: true, parca: i, bas: t, sure: 0 });
    }
    t += s[i];
  });
  isaret.forEach((x, i) => (x.sure = (i + 1 < isaret.length ? isaret[i + 1].bas : t) - x.bas));
  return isaret;
}
export function isaretSirasi(l, g) {
  for (let i = l.length - 1; i >= 0; i--) if (l[i].bas <= g + 0.001) return i;
  return 0;
}

// ---------- kelime akışı (altyazı ve renkle ilerleyen metin) ----------
// Kelimeler: { bas (sn), a, b (metindeki UTF-16 aralığı) }. JSON'daki konumlar kod noktası (Python str indisi).
function kodNoktasindan(metin) {
  // kod noktası indisi → UTF-16 indisi
  const harita = [0];
  let u = 0;
  for (const c of metin) harita.push((u += c.length));
  return harita;
}
// <anahtar>.json → akış; bozuksa null
export function akisAl(j) {
  if (!j || typeof j.metin !== 'string' || !Array.isArray(j.kelimeler)) return null;
  const h = kodNoktasindan(j.metin);
  const kelimeler = [];
  for (const k of j.kelimeler) {
    if (!Array.isArray(k) || k.length < 3 || ![k[0], k[1], k[2]].every(Number.isFinite)) return null;
    const [bas, a, b] = k;
    if (a < 0 || b <= a || b >= h.length) return null;
    kelimeler.push({ bas, a: h[a], b: h[b] });
  }
  return { metin: j.metin, sure: Number.isFinite(j.sure) ? j.sure : kelimeler.length ? kelimeler[kelimeler.length - 1].bas : 0, kelimeler };
}
// Kaydı olmayan metin: `kelime_zamanlari` kuralı (harf + 1,5; cümle sonu +6, virgül +3; baş 0,12 ve son 0,25 sn)
export function tahminiAkis(metin, sureSn) {
  const kel = [];
  const re = new RegExp(`[^${BOSLUK}]+`, 'g');
  let m;
  while ((m = re.exec(metin))) kel.push([m.index, m.index + m[0].length, m[0]]);
  const agirlik = kel.map(([, , k]) => {
    let w = [...k].length + 1.5;
    const son = k[k.length - 1];
    if ('.!?…'.includes(son)) w += 6;
    else if (',;:'.includes(son)) w += 3;
    return w;
  });
  const toplam = agirlik.reduce((t, x) => t + x, 0);
  const olcek = toplam > 0 ? Math.max(0, sureSn - 0.12 - 0.25) / toplam : 0;
  let t = 0.12;
  const kelimeler = kel.map(([a, b], i) => {
    const k = { bas: Math.round(t * 1000) / 1000, a, b };
    t += agirlik[i] * olcek;
    return k;
  });
  return { metin, sure: sureSn, kelimeler };
}
// `sn` anında söylenen kelime (henüz başlamadıysa -1)
export function kelimeAni(akis, sn) {
  let s = -1;
  for (let i = 0; i < akis.kelimeler.length; i++) {
    if (akis.kelimeler[i].bas <= sn + 0.0001) s = i;
    else break;
  }
  return s;
}
// Konuşma sentezinin söylediği UTF-16 konumundaki kelime
export function kelimeKonumu(akis, konum) {
  let s = -1;
  for (let i = 0; i < akis.kelimeler.length; i++) {
    if (akis.kelimeler[i].a <= konum) s = i;
    else break;
  }
  return s;
}
// Kelimenin cümlesi [bas, son) (kelime sıraları). Cümle .!?… ile (ya da ardından tırnak/ayraç) biter; uzun cümle
// enCok kelimelik parçalara bölünür (altyazı iki-üç satır kalsın)
export function cumle(akis, i, enCok = 22) {
  const kl = akis.kelimeler;
  if (!kl.length) return [0, 0];
  const k = Math.min(Math.max(0, i), kl.length - 1);
  const parca = [];
  let bas = 0;
  kl.forEach((w, j) => {
    const y = [...akis.metin.slice(w.a, w.b)];
    const son = y[y.length - 1];
    const tirnakli = y.length >= 2 && '.!?…'.includes(y[y.length - 2]) && '"”»)\'’'.includes(son);
    if ('.!?…'.includes(son) || tirnakli || j === kl.length - 1) {
      parca.push([bas, j + 1]);
      bas = j + 1;
    }
  });
  for (const [a, b] of parca) {
    if (k < a || k >= b) continue;
    const n = b - a;
    if (n <= enCok) return [a, b];
    const boy = Math.ceil(n / Math.ceil(n / enCok));
    const s = a + Math.floor((k - a) / boy) * boy;
    return [s, Math.min(b, s + boy)];
  }
  return [0, kl.length];
}
// Metnin [bas, son) kelimelerini k. kelimenin sonundan ikiye böler: { okunan, kalan } (aralık verilmezse bütün metin)
export function ayir(akis, k, aralik = null) {
  const kl = akis.kelimeler;
  if (!kl.length) return { okunan: '', kalan: akis.metin };
  const [r0, r1] = aralik ? [Math.max(0, aralik[0]), Math.min(kl.length, aralik[1])] : [0, kl.length];
  if (r1 <= r0) return { okunan: '', kalan: '' };
  const bas = !aralik ? 0 : kl[r0].a;
  const son = !aralik ? akis.metin.length : kl[r1 - 1].b;
  const kes = k < r0 ? bas : k >= r1 - 1 ? son : kl[k].b;
  return { okunan: akis.metin.slice(bas, kes), kalan: akis.metin.slice(kes, son) };
}
export const boslukMu = (c) => TEK_BOSLUK.test(c);
