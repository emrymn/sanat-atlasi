// Wikidata erişimi: QID çözümleme ve eser listesi.
// Hem tarayıcıda (uygulama) hem Node'da (scripts/onbellek.mjs) çalışır.
// Doğruluk kuralı: bir eser yalnızca doğrulanmış QID için P170 (yaratıcı) ile bağlıysa alınır (P84 bırakıldı, KARARLAR 40).

export const API = 'https://www.wikidata.org/w/api.php';
export const SPARQL = 'https://query.wikidata.org/sparql';
export const KULLANICI_AJANI = 'SanatAtlasi/1.0 (https://sanat-atlasi.pages.dev/; personal study app)';

// İnsan (Q5) dışında kabul edilen "grup" türleri (ör. Limbourg kardeşler).
export const GRUP_TURLERI = new Set([
  'Q16334295', // group of humans
  'Q16979650', // sibling group
  'Q14073567', // sibling duo
  'Q10648343', // duo
  'Q281643', // trio
]);

// Wikidata zaman dizgesinden yıl: "+1267-00-00T00:00:00Z" → 1267, "-0479-…" → -479
export function yilAyikla(zaman) {
  if (typeof zaman !== 'string') return null;
  const m = /^([+-]?)(\d{1,})-/.exec(zaman.trim());
  if (!m) return null;
  const y = parseInt(m[2], 10);
  return m[1] === '-' ? -y : y;
}

export function gecerliIddialar(varlik, ozellik) {
  const iddialar = (varlik.claims && varlik.claims[ozellik]) || [];
  return iddialar.filter((c) => c.rank !== 'deprecated' && c.mainsnak && c.mainsnak.snaktype === 'value' && c.mainsnak.datavalue);
}

// Doğum tarihi için tolerans: yıl hassasiyetinde ±3 (yönerge). Tarih "yaklaşık" (P1480)
// nitelendirmeliyse ya da on yıl hassasiyetindeyse ±10, yüzyıl hassasiyetindeyse ±100.
// Antik sanatçılarda (doğum yılı MÖ) en az ±15 kullanılır (bkz. adayUygunMu).
export function dogumTolerans(iddia) {
  const deger = iddia.mainsnak.datavalue.value || {};
  const hassasiyet = deger.precision;
  if (typeof hassasiyet === 'number' && hassasiyet <= 7) return 100;
  const yaklasik = ((iddia.qualifiers && iddia.qualifiers.P1480) || []).length > 0;
  if (hassasiyet === 8 || yaklasik) return 10;
  return 3;
}

export const ANTIK_TOLERANS = 15;

// Aday varlık sanatçıyla eşleşiyor mu? (P31 = Q5 ya da grup; doğum yılı toleransı)
export function adayUygunMu(varlik, sanatci) {
  if (!varlik || varlik.missing !== undefined) return false;
  const turler = gecerliIddialar(varlik, 'P31').map((c) => c.mainsnak.datavalue.value.id);
  const insan = turler.includes('Q5');
  const grup = turler.some((t) => GRUP_TURLERI.has(t));
  if (!insan && !grup) return false;
  if (sanatci.dogum === null || sanatci.dogum === undefined) return true;
  return gecerliIddialar(varlik, 'P569').some((c) => {
    const y = yilAyikla(c.mainsnak.datavalue.value.time);
    const tolerans = sanatci.dogum < 0 ? Math.max(ANTIK_TOLERANS, dogumTolerans(c)) : dogumTolerans(c);
    return y !== null && Math.abs(y - sanatci.dogum) <= tolerans;
  });
}

// Basit JSON getirici: 429/5xx için Retry-After'a uyarak yeniden dener.
export function jsonGetiriciYap({ basliklar = {}, deneme = 4, bekle = (ms) => new Promise((r) => setTimeout(r, ms)), zamanAsimi = 20000 } = {}) {
  return async function getir(url, ek = {}) {
    let son;
    for (let i = 0; i < deneme; i++) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const t = ctrl ? setTimeout(() => ctrl.abort(), zamanAsimi) : null;
      try {
        const yanit = await fetch(url, { headers: { ...basliklar, ...(ek.headers || {}) }, signal: ctrl && ctrl.signal });
        if (yanit.status === 429 || yanit.status >= 500) {
          const ra = parseInt(yanit.headers.get('retry-after') || '', 10);
          son = new Error('HTTP ' + yanit.status);
          await bekle((Number.isFinite(ra) ? ra : 2 ** i * 2) * 1000);
          continue;
        }
        if (!yanit.ok) throw new Error('HTTP ' + yanit.status);
        return await yanit.json();
      } catch (e) {
        son = e;
        if (e && e.message && /^HTTP 4/.test(e.message)) throw e;
        if (i < deneme - 1) await bekle(2 ** i * 1000);
      } finally {
        if (t) clearTimeout(t);
      }
    }
    throw son || new Error('getirilemedi');
  };
}

// Sanatçının QID'ini bulur; doğrulanamazsa null (tahmin yok).
export async function qidCoz(sanatci, getir) {
  const ara = `${API}?action=wbsearchentities&search=${encodeURIComponent(sanatci.ad_arama)}&language=en&type=item&limit=7&format=json&origin=*`;
  const sonuc = await getir(ara);
  const adaylar = ((sonuc && sonuc.search) || []).map((s) => s.id).filter(Boolean);
  if (!adaylar.length) return null;
  const ent = await getir(`${API}?action=wbgetentities&ids=${adaylar.join('|')}&props=claims&format=json&origin=*`);
  const varliklar = (ent && ent.entities) || {};
  for (const id of adaylar) {
    if (adayUygunMu(varliklar[id], sanatci)) return id;
  }
  return null;
}

// ---- Yalnızca iki boyutlu resimsel eserler (P31 ve alt sınıfları) ----
// Bu köklerin alt sınıfı olan türler resim sayılır.
export const RESIM_KOKLERI = [
  'Q3305213', // painting
  'Q219423', // mural
  'Q22669139', // fresco
  'Q134194', // fresco painting
  'Q15711026', // altarpiece
  'Q1278452', // polyptych (triptik, diptik)
  'Q282129', // miniature
  'Q8362', // manuscript illumination
  'Q48498', // illuminated manuscript
  'Q93184', // drawing
  'Q11060274', // print (gravür, ahşap baskı, litografi…)
  'Q12043905', // pastel artwork
  'Q18761202', // watercolor painting
];
// Alt sınıf zinciri olmadan doğrudan resim sayılan türler (dizi, döngü, poster…)
export const RESIM_TURLERI = [
  'Q15727816', // painting series
  'Q18573970', // group of paintings
  'Q16905550', // cycle of frescoes
  'Q16905563', // cycle of paintings
  'Q22078284', // fresco series
  'Q114054440', // pair of paintings
  'Q110315192', // series of similar 2-D artworks
  'Q19960510', // series of prints
  'Q19828370', // drawing series
  'Q1416517', // cartoon (hazırlık çizimi)
  'Q1411766', // predella
  'Q3024324', // desco da parto
  'Q141134046', // apostolado
  'Q429785', // poster
  'Q3045706', // e-hon
];
// Bu köklerin alt sınıfı olan (ve aynı zamanda resim kökü taşımayan) bir türü varsa eser çıkarılır.
export const RESIM_DISI_KOKLER = [
  'Q860861', // sculpture
  'Q245117', // relief
  'Q811979', // built structure (bina, kilise, saray…)
  'Q391414', // architectural element
  'Q47597', // architectural plan
  'Q14745', // furniture
  'Q133067', // mosaic
  'Q1473346', // stained glass
  'Q184296', // tapestry
  'Q41207', // coin
];

const deger = (liste) => liste.map((q) => 'wd:' + q).join(' ');

// ?item değişkeni için resim süzgeci (SPARQL parçası)
export function resimSuzgeci(v = '?item') {
  return `FILTER EXISTS { ${v} wdt:P31 ?rt1 . { ?rt1 wdt:P279* ?rk1 . VALUES ?rk1 { ${deger(RESIM_KOKLERI)} } } UNION { VALUES ?rt1 { ${deger(RESIM_TURLERI)} } } }
  FILTER NOT EXISTS { ${v} wdt:P31 ?rt2 . ?rt2 wdt:P279* ?nk2 . VALUES ?nk2 { ${deger(RESIM_DISI_KOKLER)} }
    FILTER NOT EXISTS { ?rt2 wdt:P279* ?rk2 . VALUES ?rk2 { ${deger(RESIM_KOKLERI)} } } }`;
}

export function eserSorgusu(qid) {
  if (!/^Q\d+$/.test(qid)) throw new Error('geçersiz QID');
  // wdt: yalnızca en iyi sıradaki iddiaları verir. "Muhtemelen/tartışmalı" gibi
  // P5102 niteleyicisi taşıyan (atıf = Q230768 dışındaki) yaratıcı iddiaları elenir.
  // P84 (mimar) artık kullanılmaz: yalnızca resimler isteniyor.
  return `SELECT ?item (SAMPLE(?img) AS ?resim) (MIN(?inc) AS ?tarih) (SAMPLE(?sl) AS ?sitelinks)
  (SAMPLE(?ltr) AS ?tr) (SAMPLE(?len) AS ?en) (SAMPLE(?lmul) AS ?mul) WHERE {
  ?item wdt:P170 wd:${qid} .
  FILTER NOT EXISTS { ?item p:P170 ?st . ?st ps:P170 wd:${qid} ; pq:P5102 ?nit . FILTER(?nit != wd:Q230768) }
  ${resimSuzgeci('?item')}
  ?item wdt:P18 ?img .
  ?item wikibase:sitelinks ?sl .
  # İş 174: on yıl ya da daha ince hassasiyetteki (precision >= 8) tarih; yüzyıl ve binyıl alınmaz; "15. yüzyıl" 1500 diye okunmasın
  # kaba tarihte (yüzyıl) "en erken tarih" (P1319) ya da başlangıç (P580) niteleyicisi on yıl ya da daha inceyse o; o da
  # yoksa ve değer yuvarlak değilse (1529 gibi; yanlışlıkla yüzyıl hassasiyetiyle girilmiş) değerin kendisi. 1500, 1650 alınmaz.
  OPTIONAL { ?item p:P571 ?incSt . ?incSt a wikibase:BestRank ; psv:P571 ?incD . ?incD wikibase:timeValue ?inc0 ; wikibase:timePrecision ?incP .
    OPTIONAL { ?incSt pqv:P1319|pqv:P580 ?incE . ?incE wikibase:timeValue ?incEn ; wikibase:timePrecision ?incEP . FILTER(?incEP >= 8) }
    BIND(YEAR(?inc0) AS ?incY)
    BIND(IF(?incP >= 8, ?inc0, IF(BOUND(?incEn), ?incEn, IF(?incY - 50 * FLOOR(?incY / 50) != 0, ?inc0, ?yok))) AS ?inc) }
  OPTIONAL { ?item rdfs:label ?ltr . FILTER(LANG(?ltr) = "tr") }
  OPTIONAL { ?item rdfs:label ?len . FILTER(LANG(?len) = "en") }
  OPTIONAL { ?item rdfs:label ?lmul . FILTER(LANG(?lmul) = "mul") }
} GROUP BY ?item ORDER BY DESC(?sitelinks) LIMIT 40`;
}

// Verilen öğelerden resim olanları döndüren sorgu (kurs eserlerinin sınıflandırılması için)
export function resimMiSorgusu(qidler) {
  for (const q of qidler) if (!/^Q\d+$/.test(q)) throw new Error('geçersiz QID');
  return `SELECT ?item WHERE { VALUES ?item { ${deger(qidler)} } ${resimSuzgeci('?item')} }`;
}

// Commons dosya adı: P18 değeri "http://commons.wikimedia.org/wiki/Special:FilePath/X.jpg" biçimindedir.
export function dosyaAdiAyikla(deger) {
  if (!deger) return null;
  const i = deger.indexOf('Special:FilePath/');
  // "bilinmeyen değer" P18'i boş düğüm URI'si olarak gelir (…/.well-known/genid/…): görsel değil
  if (i < 0 && /^https?:\/\//.test(deger)) return null;
  let ad = i >= 0 ? deger.slice(i + 'Special:FilePath/'.length) : deger;
  try {
    ad = decodeURIComponent(ad);
  } catch (e) {
    /* olduğu gibi bırak */
  }
  return ad.replace(/ /g, '_');
}

export function sparqlSonucunuCevir(json) {
  const satirlar = (json && json.results && json.results.bindings) || [];
  const eserler = [];
  for (const s of satirlar) {
    const qid = s.item && s.item.value.split('/').pop();
    const dosya = dosyaAdiAyikla(s.resim && s.resim.value);
    const baslik = (s.tr && s.tr.value) || (s.en && s.en.value) || (s.mul && s.mul.value) || null;
    if (!qid || !dosya || !baslik) continue;
    const yil = s.tarih ? yilAyikla(s.tarih.value) : null;
    eserler.push({ qid, baslik, yil, dosya, sl: s.sitelinks ? parseInt(s.sitelinks.value, 10) || 0 : 0 });
  }
  return eserler;
}

export async function eserleriGetir(qid, getir) {
  const url = `${SPARQL}?format=json&query=${encodeURIComponent(eserSorgusu(qid))}`;
  return sparqlSonucunuCevir(await getir(url, { headers: { Accept: 'application/sparql-results+json' } }));
}
