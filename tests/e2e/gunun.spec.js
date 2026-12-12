import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

test('Günün sanatçısı: ana sayfada kart, bölüm içeriği, aynı gün aynı sanatçı', async ({ page }) => {
  await page.goto('./');
  const kart = page.locator('[data-test="gunun-kart"]');
  await expect(kart).toBeVisible();
  const ad = (await kart.locator('b.isim').textContent()).trim();
  await kart.locator('.sahne-isim').click();
  await expect(page.getByRole('heading', { name: 'Günün sanatçısı' })).toBeVisible();
  await expect(page.locator('.gunun-ad')).toHaveText(ad);
  // İş 67: sağ üstteki durum hapı kalktı; kurs bilgisi künye satırında
  await expect(page.locator('[data-test="kurs-durumu"]')).toHaveCount(0);
  await expect(page.locator('.gunun .meta')).toContainText(/Konu \d+|Kurs dışı/);
  await expect(page.locator('[data-test="donem"]')).not.toBeEmpty();
  await expect(page.getByText(/^Claude taslağı · /)).toBeVisible();
  await expect(page.locator('.galeri-eser').first()).toBeVisible();
  // galeri eseri tam ekran açılır
  await page.locator('.galeri-eser').first().click();
  await expect(page.locator('.gor')).toBeVisible();
  await page.locator('.gor').getByRole('button', { name: 'Kapat' }).click();
  // aynı gün yeniden açınca aynı sanatçı
  await page.reload();
  await expect(page.locator('.gunun-ad')).toHaveText(ad);
  // başka bir sanatçı
  await page.locator('[data-test="baska"]').click();
  await expect(page.locator('.gunun-ad')).not.toHaveText(ad);
});

test('kilitli sanatçı pekiştirmeye eklenir', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('[data-test="gunun-kart"]')).toBeVisible();
  const id = await page.evaluate(() => {
    const d = window.__atlas;
    return d.sanatcilar.find((s) => !d.ilerleme.islenen.includes(s.konu) && s.konu > 40).id;
  });
  await page.goto(`./#/gunun/${id}`);
  await expect(page.locator('.gunun .meta')).toContainText(/Konu \d+|Kurs dışı/);
  await page.getByRole('button', { name: 'Bu sanatçıyı pekiştirmeye ekle' }).click();
  // İş 97: kart "Pekiştirmede" kartına döner, Atölye'ye götürür
  const eklendi = page.locator('[data-test="pekistirmede"]');
  await expect(eklendi).toBeVisible();
  await expect(eklendi).toContainText('Pekiştirmede');
  await expect(eklendi).toHaveAttribute('href', '#/pekistir');
  await expect(page.getByRole('button', { name: 'Bu sanatçıyı pekiştirmeye ekle' })).toHaveCount(0);
  const i = await page.evaluate(() => JSON.parse(localStorage.getItem('sanat-atlasi:ilerleme')));
  expect(i.ekSanatcilar).toContain(id);
  expect(i.skorlar[id].sanatci.sonraki).toBe(i.gunluk.tarih);
  // karışık turda vadeli kart olarak gelir
  const secildi = await page.evaluate(async (id) => {
    location.hash = '#/pekistir/karisik';
    await new Promise((r) => setTimeout(r, 1500));
    return window.__atlas.oturum.oturum.kuyruk.some((k) => k.id === id);
  }, id);
  expect(secildi).toBe(true);
});

test('biyografi ve dönem bilgisi çevrimdışı açılır', async ({ page, context }) => {
  await page.goto('./');
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto('./#/gunun');
  await expect(page.locator('[data-test="donem"]')).not.toBeEmpty();
  await context.setOffline(false);
});

test('Bugün (Tasarım B): açılış tek ekran; ad, eser ve yıl, tek kelimelik düğmeler; aşağıda resmin içinde yürüyüş', async ({ page }) => {
  await page.goto('./');
  const kart = page.locator('[data-test="gunun-kart"]');
  await expect(kart.locator('[data-gunun-gorsel] > img')).toBeVisible();
  // eserin adı ve yılı adın altında; imzası olan ressamda (1.80.0) ad yerine imza görünür. Günün sanatçısı tarihe
  // bağlı olduğundan ikisinden biri yeter.
  await expect(kart.locator('[data-bugun-eser]')).not.toBeEmpty();
  await expect(kart.locator('[data-bugun-eser]:visible, .bugun-alt .imza-kap:visible').first()).toBeVisible();
  // açılışta açıklama yazısı yok; tur düğmesi yalnız yürüyüşün sonunda
  await expect(page.locator('.duvar-etiketi, .sahne-paneller, .kaydir-ipucu')).toHaveCount(0);
  await expect(page.locator('[data-test="yur-tur"]')).not.toBeInViewport();
  // İş 171: günün ressamı yürüyüşü olan 145 sanatçıdan; sayfa adım adım kayar
  const durum = await page.evaluate(() => {
    const d = window.__atlas;
    const id = Object.keys(d.yuruyus).find((k) => document.querySelector('.bugun-yuruyus') && d.harita.get(k) && document.querySelector('.sahne-isim .isim').getAttribute('aria-label') === d.harita.get(k).ad);
    return { id, nokta: id ? d.yuruyus[id].noktalar.length : 0, adim: document.querySelectorAll('[data-test="yur-adim"]').length };
  });
  expect(durum.id).toBeTruthy();
  expect(durum.adim).toBeGreaterThanOrEqual(durum.nokta + 2);
  // İş 172: sanatçı bağlantısı düğmesi yok (isim zaten oraya götürür); yerinde Hayatı düğmesi. Görünenler en az 44 px
  await expect(kart.locator('.bugun-dugmeler a.bugun-dugme')).toHaveCount(0);
  await expect(kart.locator('[data-test="bugun-hayati"]')).toHaveText('Hayatı');
  const gorunen = kart.locator('.bugun-dugme:visible');
  for (const b of await gorunen.all()) {
    const k = await b.boundingBox();
    expect(k.height).toBeGreaterThanOrEqual(44);
  }
  // Hikâyesi / İncele yalnız eserin kaydı varsa görünür
  const kayit = await page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 1500));
    return {
      hikaye: !document.querySelector('[data-bugun-hikaye]').hidden,
      incele: !document.querySelector('[data-bugun-incele]').hidden,
    };
  });
  if (kayit.hikaye) {
    await kart.locator('[data-bugun-hikaye]').click();
    await expect(page.locator('[data-test="gor-hikaye-panel"]')).toBeVisible();
    await page.locator('[data-test="gor-hikaye-kapat"]').click();
    await page.locator('.gor').getByRole('button', { name: 'Kapat' }).click();
  }
  // sanatçının adı Günün sanatçısı sayfasına götürür
  await kart.locator('.sahne-isim').click();
  await expect(page.getByRole('heading', { name: 'Günün sanatçısı' })).toBeVisible();
});

test('İş 172: Bugün ekranında Hayatı düğmesi biyografiye, sondaki düğme en başa götürür', async ({ page }) => {
  await page.goto('./');
  const kart = page.locator('[data-test="gunun-kart"]');
  await expect(kart).toHaveClass(/yur-hazir/);
  await kart.locator('[data-test="bugun-hayati"]').click();
  const hayat = page.locator('[data-test="yur-hayat"]');
  await expect.poll(() => hayat.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
  await expect(hayat.locator('h2').first()).toBeInViewport();
  const basa = page.locator('[data-test="yur-basa"]');
  await basa.scrollIntoViewIfNeeded();
  expect((await basa.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await basa.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(kart.locator('.sahne-isim')).toBeInViewport();
});

test('İş 172: süzülüş sayfayı adım adım akıtmaz; yazılar solar, sayfa tek seferde yerine konur', async ({ page }) => {
  await page.addInitScript(() => (window.__atlasGecis = true));
  await page.goto('./');
  const kart = page.locator('[data-test="gunun-kart"]');
  await expect(kart).toHaveClass(/yur-hazir/);
  await kart.locator('[data-test="bugun-hayati"]').click();
  // geçişin başında sayfa yerinde durur (aradaki adımlar ekrandan geçmez), akış solmaya başlar
  await expect(page.locator('[data-yur-akis]')).toHaveAttribute('data-suzul', 'cik');
  const ara = await page.evaluate(() => ({ y: window.scrollY, snap: document.documentElement.classList.contains('yur-suzulus') }));
  expect(ara.y).toBe(0);
  expect(ara.snap).toBe(true);
  const hayat = page.locator('[data-test="yur-hayat"]');
  await expect.poll(() => hayat.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
  // bitince iz kalmaz: buğu tam, adıma oturma geri gelir
  await expect(page.locator('[data-yur-akis]')).not.toHaveAttribute('data-suzul', /.+/, { timeout: 6000 });
  const son = await page.evaluate(() => ({ snap: document.documentElement.classList.contains('yur-suzulus'), bugu: Number(document.querySelector('.yur-bulanik').style.opacity) }));
  expect(son.snap).toBe(false);
  expect(son.bugu).toBe(1);
  await page.locator('[data-test="yur-basa"]').click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 6000 }).toBe(0);
  await expect(page.locator('[data-yur-akis]')).not.toHaveAttribute('data-suzul', /.+/, { timeout: 6000 });
  expect(await page.evaluate(() => Number(document.querySelector('.yur-bulanik').style.opacity))).toBe(0);
});

test('İş 183: Hayatı bölümünde aşağı inince adımlara oturma kapanır, sayfa başa geri çekilmez', async ({ page }) => {
  await page.goto('./');
  const kart = page.locator('[data-test="gunun-kart"]');
  await expect(kart).toHaveClass(/yur-hazir/);
  await kart.locator('[data-test="bugun-hayati"]').click();
  const hayat = page.locator('[data-test="yur-hayat"]');
  await expect.poll(() => hayat.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
  await expect(page.locator('[data-yur-akis]')).not.toHaveAttribute('data-suzul', /.+/, { timeout: 6000 });
  const snap = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType);
  await expect.poll(snap).toBe('none');
  const y0 = await page.evaluate(() => window.scrollY);
  await page.mouse.move(195, 400);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y0 + 200);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(y0 + 200);
  // başa dönünce adımlara oturma geri gelir
  await page.locator('[data-test="yur-basa"]').click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 6000 }).toBe(0);
  await expect.poll(snap).not.toBe('none');
});

test('V2: elle yazılmış biyografi (Guido Reni) kaynak notuyla görünür', async ({ page }) => {
  await page.goto('./#/gunun/guido-reni');
  await expect(page.locator('[data-test="biyografi"]')).toContainText('Bologna');
  await expect(page.getByText('(bilgilerinden Claude özeti)')).toBeVisible();
});

// İş 171 (Tasarım B): resmin içinde yürüyüş
test('yürüyüş: adımlar, kart ayrıntıyı kapatmaz, siyah boşluk yok, sekme çubuğu gizlenir, sonda Hayatı ve bugünkü tur', async ({ page }) => {
  await page.goto('./');
  const kok = page.locator('.bugun-yuruyus');
  await expect(kok).toHaveClass(/yur-hazir/);
  const adimlar = page.locator('[data-test="yur-adim"]');
  const n = await adimlar.count();
  expect(n).toBeGreaterThanOrEqual(6);
  await expect(page.locator('#sekmeler')).toBeVisible();
  const h = await page.evaluate(() => innerHeight);
  for (let k = 1; k < n; k++) {
    await page.evaluate((y) => window.scrollTo(0, y), k * h);
    await expect(kok).toHaveAttribute('data-adim', String(k));
    const adim = adimlar.nth(k);
    await expect(adim).toHaveClass(/gorunur/);
    const kartKutu = await adim.locator('.yur-kart').boundingBox();
    // kart ekranın içinde ve metni kesilmiyor
    expect(kartKutu.y).toBeGreaterThanOrEqual(0);
    expect(kartKutu.y + kartKutu.height).toBeLessThanOrEqual(h);
    // resim ekranı kaplıyor (siyah boşluk yok)
    const r = await page.evaluate(() => {
      const b = document.querySelector('[data-gunun-gorsel] > img').getBoundingClientRect();
      return { sol: b.left, ust: b.top, sag: b.right, alt: b.bottom, w: innerWidth, h: innerHeight, t: document.querySelector('[data-gunun-gorsel] > img').style.transform, y: scrollY };
    });
    expect(r.alt, JSON.stringify([k, r])).toBeGreaterThanOrEqual(r.h - 0.5);
    expect(r.sol).toBeLessThanOrEqual(0.5);
    expect(r.ust).toBeLessThanOrEqual(0.5);
    expect(r.sag).toBeGreaterThanOrEqual(r.w - 0.5);
    expect(r.alt).toBeGreaterThanOrEqual(r.h - 0.5);
    // ayrıntı adımlarında ayrıntının büyük kısmı kartın dışında
    const gor = await adim.getAttribute('data-gorunen');
    if (gor !== null) expect(Number(gor)).toBeGreaterThan(0.45);
  }
  // yürürken sekme çubuğu gizli; sonda geri gelir
  await expect(page.locator('html')).toHaveClass(/yuruyus-icinde/);
  await page.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight));
  await expect(page.locator('html')).not.toHaveClass(/yuruyus-icinde/);
  await expect(page.locator('[data-test="yur-hayat"] [data-test="biyografi"]').first()).toBeVisible();
  const tur = page.locator('[data-test="yur-tur"]');
  await expect(tur).toBeVisible();
  expect((await tur.boundingBox()).height).toBeGreaterThanOrEqual(44);
  // İş 184: sanatçı sayfası ve bütün eserleri iki büyük karo; eser karosunda sanatçının küçük resimleri
  for (const k of ['yur-sanatci', 'yur-eserler']) {
    const karo = page.locator(`[data-test="${k}"]`);
    await expect(karo).toBeVisible();
    expect((await karo.boundingBox()).height).toBeGreaterThanOrEqual(120);
  }
  await expect(page.locator('[data-test="yur-eserler"] .yur-kare img').first()).toBeAttached();
  await tur.click();
  await expect(page).toHaveURL(/#\/pekistir/);
  // başa dönünce kapak ve sekme çubuğu yerinde
  await page.goto('./#/');
  await expect(page.locator('[data-test="gunun-kart"]')).toBeVisible();
});

test('yürüyüş: yatay kaydırma yok', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.bugun-yuruyus')).toHaveClass(/yur-hazir/);
  const tasma = await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
  expect(tasma).toBeLessThanOrEqual(0);
});

// İş 171 (Tasarım B): 5 sekme (SB1: Hikâyeler), Çalış rozeti, Ben düğmesi
test('sekme çubuğu: Bugün · Hikâyeler · Yolculuk · Çalış · Galeri; Çalış’ta bekleyen kart sayısı; Ben Bugün’ün sağ üstünden açılır', async ({ page }) => {
  await page.goto('./');
  const sekmeler = page.locator('#sekmeler a');
  await expect(sekmeler).toHaveCount(5);
  expect((await sekmeler.allTextContents()).map((t) => t.replace(/\d+/g, '').trim())).toEqual(['Bugün', 'Hikâyeler', 'Yolculuk', 'Çalış', 'Galeri']);
  for (const a of await sekmeler.all()) expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(44);
  // rozet: bugünkü turun kart sayısı
  const rozet = page.locator('[data-test="sekme-rozet"]');
  await expect(rozet).toBeVisible();
  const bekleyen = Number(await rozet.textContent());
  expect(bekleyen).toBeGreaterThan(0);
  await page.locator('#sekmeler a[data-sekme="pekistir"]').click();
  await expect(page.locator('[data-test="tur-sayi"]').first()).toHaveText(String(bekleyen));
  // Ben: sekme değil, Bugün'deki düğme; geri okuyla Bugün'e döner
  await page.locator('#sekmeler a[data-sekme="bugun"]').click();
  await page.locator('.bugun-ben').click();
  await expect(page.getByRole('heading', { name: 'Ben' })).toBeVisible();
  await expect(page.locator('#sekmeler a[data-sekme="bugun"]')).toHaveAttribute('aria-current', 'page');
  await page.locator('.ust .geri').click();
  await expect(page.locator('[data-test="gunun-kart"]')).toBeVisible();
});
