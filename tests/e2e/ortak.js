// Uçtan uca testler için ağ fikstürleri: dış servislere gerçek istek gitmez.
import { readFileSync } from 'node:fs';

const fx = (ad) => readFileSync(new URL(`../fixtures/${ad}`, import.meta.url));

export async function agiHazirla(context, { tanisma = false, dersKapisi = false } = {}) {
  // Yeni sanatçı tanışma ekranı çoğu testte kapalı (doğrudan soruya geçilir); ogrenme.spec.js açar
  if (!tanisma) await context.addInitScript(() => (window.__atlasTanismaYok = true));
  // İş 191: haritanın ders ön koşulu çoğu testte kapalı (harita testleri dersleri tek tek bitirmesin); ders.spec.js açar
  if (!dersKapisi) await context.addInitScript(() => (window.__atlasDersKapisiYok = true));
  const resim = fx('eser.png');
  // gerçek önbellek + Giotto'nun listesinin sonuna sabit fikstür eserleri (yerel dosya; ağa çıkılmaz)
  const gercek = JSON.parse(readFileSync(new URL('../../data/eserler_onbellek.json', import.meta.url), 'utf8'));
  const sabit = JSON.parse(fx('eserler_onbellek.json').toString('utf8'));
  const sanatcilar = { ...gercek.sanatcilar };
  for (const [id, k] of Object.entries(sabit.sanatcilar)) sanatcilar[id] = { ...k, eserler: [...((gercek.sanatcilar[id] || {}).eserler || []), ...k.eserler] };
  const onbellek = JSON.stringify({ ...gercek, olusturma: new Date().toISOString(), sanatcilar });
  await context.route(
    /commons\.wikimedia\.org\/wiki\/Special:FilePath|upload\.wikimedia\.org|images\.metmuseum\.org|www\.artic\.edu\/iiif|api\.nga\.gov\/iiif|openaccess-cdn\.clevelandart\.org|uploads\d*\.wikiart\.org/,
    (r) => r.fulfill({ status: 200, contentType: 'image/png', body: resim, headers: { 'access-control-allow-origin': '*' } }),
  );
  // İş 102: 1280'likler ve en büyük kopyalar R2'den (gorsel.noracloud.ai/b|d/<ad>.jpg); 1280'likler depoda yok
  // (.gitignore). Testte büyük bir fikstür görsel (1200×1500) döner: yakınlaştırma ve keskinlik denetimleri gerçek boy ister
  const buyukResim = fx('eser_buyuk.jpg');
  await context.route(/gorsel\.noracloud\.ai\/|\.r2\.dev\/|\/gorseller\/b\/[0-9a-f]+\.jpg/, (r) =>
    r.fulfill({ status: 200, contentType: 'image/jpeg', body: buyukResim, headers: { 'access-control-allow-origin': '*' } }),
  );
  await context.route(/www\.wikidata\.org\/w\/api\.php/, (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ search: [], entities: {} }),
      headers: { 'access-control-allow-origin': '*' },
    }),
  );
  await context.route(/query\.wikidata\.org/, (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ results: { bindings: [] } }),
      headers: { 'access-control-allow-origin': '*' },
    }),
  );
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await context.route(/\/data\/eserler_onbellek\.json(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: onbellek }));
}

export async function ilerleme(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('sanat-atlasi:ilerleme')));
}

// SA2: Ayarlar'da kapalı açılır satırı açar (renk · hareket · geri-yukle · gelismis); açıksa dokunmaz
export async function ayarAc(page, ad) {
  const s = page.locator(`[data-ay-acilir="${ad}"]`);
  await s.waitFor({ state: 'attached' });
  if (!(await s.evaluate((e) => e.open))) await s.locator(':scope > summary').click();
}
