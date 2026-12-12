// SC2 · Yolculuk soru ekranı uygulamadaki gibi: "Yön 3 · Geniş Tuval" üstü ve "Şık 5 · El Yelpazesi" şıkları.
// Kaynak: nora-sanat Paketler/NoraCekirdek/Sources/NoraCekirdek/Yolculuk/SoruYelpazesi.swift (Z3y, nora-sanat #68)
// ve NoraSanat/Ekranlar/Yolculuk/BolumSoruKarti.swift (#68, #110). Tasarım: Neon, dal `neon/soru-tasarim`,
// tasarim/soru/sik-5.html (`.muze-kart[data-i]`, `.muze-kart.basili`, `.yelpaze.cevapli`) ve yon-3.html (`.birlesik-hap`).
// Kurallar burada (testli: tests/unit/soruYelpazesi.test.mjs); görünüş css/app.css sonundaki .sk-* bölümünde (basılı
// kart 24 px kalkar, 1,08 büyür, ötekiler %48; şık alanı sabit 260 px, kısa ekranda 228 px: cevapta eser küçülmez).

/** Dört kartın açısı (derece): `--aci` */
export const ACILAR = [-8.5, -2.8, 2.8, 8.5];
/** Dört kartın aşağı düşüşü (px): `--y`; kenardakiler elde tutuş yayında daha aşağıda */
export const DUSUSLER = [8, 1, 1, 8];
/** Birleşik hapta nokta en çok bu kadar kart için çizilir; daha uzun turda ince çubuk */
export const EN_COK_NOKTA = 12;

/** i. kartın açısı. Dörtten az ya da çok kartta açılar aynı yayın üstüne eşit aralıkla yayılır. */
export function aci(i, adet) {
  if (adet <= 1 || i < 0 || i >= adet) return 0;
  if (adet === ACILAR.length) return ACILAR[i];
  const t = (i / (adet - 1)) * 2 - 1;
  return Math.round(t * ACILAR[ACILAR.length - 1] * 100) / 100;
}

/** i. kartın düşüşü: kenarlarda 8, ortaya yaklaştıkça 1 */
export function dusus(i, adet) {
  if (adet <= 1 || i < 0 || i >= adet) return 0;
  if (adet === DUSUSLER.length) return DUSUSLER[i];
  const t = Math.abs((i / (adet - 1)) * 2 - 1);
  return Math.round((1 + 7 * t * t) * 100) / 100;
}

/**
 * Birleşik haptaki noktalar: geçilen kartlar pirinç, şimdiki büyük mürekkep; cevaptan sonra şimdiki nokta doğruysa
 * yeşil, değilse mercan halka. Çok uzun turda (12'den fazla kart) null: yerine ince çubuk.
 * @returns {('gecildi'|'simdi'|'dogru'|'yanlis'|'bekliyor')[] | null}
 */
export function noktalar(toplam, konum, sonuc = null) {
  if (!(toplam > 0) || toplam > EN_COK_NOKTA) return null;
  return Array.from({ length: toplam }, (_, i) => {
    if (i < konum) return 'gecildi';
    if (i === konum) return sonuc === null || sonuc === undefined ? 'simdi' : sonuc ? 'dogru' : 'yanlis';
    return 'bekliyor';
  });
}

/** Cevaptan sonra ekranda kalan şıklar (D3): doğru ve seçilen, şıkların kendi sırasıyla; "Bilmiyorum"da yalnız doğru */
export function kalanlar(liste, dogru, secilen) {
  return liste.filter((x) => x === dogru || x === secilen);
}

// ---------- Ölçüler (SoruYelpazesi.olcu): kart eni ekrana göre, uzun ad en çok 2 satıra inecek kadar yazı küçülür ----------

/** Ekran kenarından en az boşluk; komşu kartların bindiği pay; kart içi yatay boşluk (iki yan toplamı) */
const KENAR_PAYI = 8;
const IC_PAY = 20;
/** Denenen yazı boyları, büyükten küçüğe (tasarım 13,5; kısa ekranda 12,5) */
export const PUNTOLAR = [13.5, 13, 12.5, 12, 11.5, 11];
/** Yükseklik bundan azsa kısa ekran düzeni (375×667) */
export const KUCUK_ESIGI = 700;

/** Archivo 500'ün yaklaşık harf enleri (em) */
function harfEni(c) {
  if (c === ' ') return 0.23;
  if ("iljıİI'’.,·".includes(c)) return 0.26;
  if ('ft-()'.includes(c)) return 0.34;
  if (c === 'r') return 0.38;
  if (c === 'm' || c === 'M') return 0.88;
  if (c === 'w') return 0.78;
  if (c === 'W') return 0.94;
  if (c !== c.toLocaleLowerCase('tr') && c === c.toLocaleUpperCase('tr')) return 0.68;
  if (/[0-9]/.test(c)) return 0.58;
  return 0.56;
}

/** Yazının yaklaşık eni (px), %3 güvenlik payıyla */
export function yaziGenisligi(metin, punto) {
  let em = 0;
  for (const c of metin) em += harfEni(c);
  return em * punto * 1.03;
}

/** Sözcük sözcük kırılan yazının satır sayısı; tek başına sığmayan sözcük harf harf kırılır */
export function satirSayisi(metin, genislik, punto) {
  const sozcukler = metin.split(' ').filter(Boolean);
  if (!sozcukler.length || genislik <= 0) return 1;
  const bosluk = yaziGenisligi(' ', punto);
  let satir = 0;
  let dolu = 0;
  for (const s of sozcukler) {
    const en = yaziGenisligi(s, punto);
    if (en > genislik) {
      const parca = Math.ceil(en / genislik);
      satir += parca;
      dolu = en - (parca - 1) * genislik;
    } else if (dolu === 0) {
      satir += 1;
      dolu = en;
    } else if (dolu + bosluk + en <= genislik) dolu += bosluk + en;
    else {
      satir += 1;
      dolu = en;
    }
  }
  return Math.max(1, satir);
}

const sozcuklerSigar = (adlar, genislik, punto) => adlar.every((a) => a.split(' ').every((s) => yaziGenisligi(s, punto) <= genislik));
const enCokSatir = (adlar, genislik, punto) => Math.max(1, ...adlar.map((a) => satirSayisi(a, genislik, punto)));

/**
 * Kartın eni, adın yazı boyu ve satır sayısı. Kart ekrana göre genişler (84–104 px; kısa ekranda en az 80), uzun ad en
 * çok 2 satıra iner ve sözcük ortasından kırılmaz. `izgara`: en uzun ad bu boyda da 2 satıra sığmıyorsa şıklar iki
 * sütunlu ızgaraya geçer (uygulamada `izgara(o)`: adlar kısalmaz).
 */
export function olcu(genislik, yukseklik, adlar) {
  const kucuk = yukseklik < KUCUK_ESIGI;
  const kartH = kucuk ? 126 : 146;
  const ustUste = kucuk ? 12 : 14;
  const adet = Math.max(1, Math.min(4, adlar.length));
  const tasma = kartH * Math.sin((ACILAR[ACILAR.length - 1] * Math.PI) / 180);
  const sigan = (genislik - 2 * KENAR_PAYI + (adet - 1) * ustUste - 2 * tasma) / adet;
  const w = Math.max(kucuk ? 80 : 84, Math.min(104, Math.floor(sigan)));
  const ic = w - IC_PAY;
  const taban = kucuk ? 12.5 : 13.5;
  const adaylar = PUNTOLAR.filter((p) => p <= taban);
  let punto = adaylar[adaylar.length - 1];
  let satir = enCokSatir(adlar, ic, punto);
  for (const p of adaylar) {
    const s = enCokSatir(adlar, ic, p);
    if (s <= 2 && sozcuklerSigar(adlar, ic, p)) {
      punto = p;
      satir = s;
      break;
    }
  }
  return { kucuk, kartGenisligi: w, kartYuksekligi: kartH, punto, satir, izgara: satir > 2 };
}
