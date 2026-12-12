// Ayarlar: günlük kart, tema, çevrimdışı görsel indirme, yedekle ve geri yükle. SA2: görünüş uygulamanın Ayarlar'ı.
import { GUNLUK_YENI_SINIRI } from '../leitner.js';
import { gosterilenGorseller } from '../eserler.js';
import { devasaAdresleri, devasaSuz, suzulduMu, telefonAdresleri, telefonToplamBayt, tahminiBayt } from '../gorsel.js';
import { cihazdakiElleOdaklar, ELLE_ANAHTAR, cihazdakiGununResimleri, gununResmiKoy, gorselAdi, gorselUrl, secilenGorsel } from '../gorsel.js';
import { hareketAz } from '../gecis.js';
import { sanatciEserleri } from '../eserler.js';
import { goruntuleyiciAc } from '../goruntuleyici.js';
import { yedekCoz, yedekYarimOturum, TEMALAR, gelistiriciAc, gelistiriciKapat, kayitKilidiniAc, HAREKETLER, HAREKET_AD, YAZILAR, YAZI_AD } from '../depo.js';
import { idbKoy } from '../idb.js';
import { kayitGecerliMi } from '../devam.js';
import { acikListe, bugun, d, gununRengi, ciz, ust, TEMA_AD, ekran, kaydet, temaUygula, gununId, gununHavuzu, gununResimleriYukle, kotuler, gunduzOrnekPaleti } from './ortak.js';
import { GUNDUZ_RENKLERI, GUNDUZ_RENK_AD, VARSAYILAN_GUNDUZ_RENGI } from '../gunduzRenk.js';
import { baskaSanatci } from '../gunun.js';
import { bilinenAd } from '../adlar.js';
import { yedekDosyaKaydet, yedekMetniBugunlu } from './bugun.js';
import { yarimSil } from './pekistir.js';
import { SURUM } from '../surum.js';
import { egimVar, izinGerekli, egimIzni, izinVarMi } from '../egim.js';
import { titret, tik } from '../titresim.js';
import { ikon } from '../tasarim.js';
import { kacis } from '../yardimci.js';
import { vadeSayisi, yarinVade } from '../gecmis.js';
import { rozetDestekli, rozetYaz, rozetIzni } from '../rozet.js';
import { bildirimMetni } from '../bildirim.js';
import { YENILIKLER, yenilikYazisi } from '../yenilikler.js';
import { bolumler } from './harita.js';
import { hatalariOku, hatalariTemizle, gunlukMetni, hataEkle } from '../hataGunlugu.js';
import { sitedekiSurum, guncellemeyiDene } from '../guncelleme.js';
import { telefondaOlanlar, kaliciSil, kaliciYaz, eskileriTasi, PARCA, defterOku, defterYaz, defterSil, defterAdi, depoDurumu } from '../devasaOnbellek.js';

// ---------- Ayarlar ----------
// İş 126 (Emre: "küçük resmi indiri kaldırabiliriz, bir işe yaramıyor"): "Görselleri çevrimdışı indir" (pekiştirme
// görsellerinin 1280'likleri) kaldırıldı; görseller açıldıkça zaten önbelleğe girer, en büyük kopyalar ayrı indirilir.

// ---------- SA2 · görünüş uygulamanın Ayarlar'ı ----------
// Kaynak: nora-sanat NoraSanat/Ekranlar/Ben/BenAyarlari.swift, BenAraclari.swift, BenCevrimdisi.swift, AyarParcalari.swift
// (Z3x, nora-sanat #64); tasarım Neon'un "Yön 2 · Kompakt fihrist ve yapışkan bölüm şeridi" (nora-sanat dalı
// neon/ayarlar-tasarim, tasarim/ayarlar/yon-2.html; Emre seçti). Yedi grup, üstte yapışkan bölüm şeridi (dokununca
// gruba kayar, kaydırdıkça seçili grup değişir); her grup tek kart, simgeli satırlar. Ayarların davranışı ve kayıt
// alanları eskisi gibi: yalnız yerleşim ve görünüş değişti.
const GRUPLAR = [
  { id: 'gorunus', serit: 'Görünüş' },
  { id: 'calisma', serit: 'Çalışma' },
  { id: 'hatirlatma', serit: 'Hatırlatma' },
  { id: 'cevrimdisi', serit: 'Çevrimdışı', baslik: 'Görseller ve çevrimdışı' },
  { id: 'yedek', serit: 'Yedek' },
  { id: 'hakkinda', serit: 'Hakkında' },
  { id: 'gelismis', serit: 'Gelişmiş' },
];

// Satır simgeleri (yon-2.html'in 24'lük çizgi simgeleri, 1.6 kontur; AyarParcalari.swift AyarSimge)
const SIMGE = {
  tema: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  renk: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="12" cy="15" r="1"/>',
  yazi: '<path d="M4 19 9 5l5 14"/><path d="M6 14h6"/><path d="M16 19v-7"/><path d="M14 14h4"/>',
  hareket: '<path d="M3 12c3-5 6-5 9 0s6 5 9 0"/>',
  egim: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4.5 8.5a7.5 7.5 0 0 0 0 7"/><path d="M19.5 8.5a7.5 7.5 0 0 1 0 7"/>',
  kart: '<rect x="4" y="5" width="12" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>',
  tanis: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  titresim: '<path d="M6 8v8"/><path d="M18 8v8"/><rect x="9" y="5" width="6" height="14" rx="1.5"/>',
  gunun: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m4 16 5-5 4 4 3-3 4 4"/>',
  rozet: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle class="ay-rozet-nokta" cx="18" cy="6" r="3"/>',
  indir: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
  muhur: '<circle cx="12" cy="9.5" r="5.5"/><path d="M9 14.2 7.5 21l4.5-2.5 4.5 2.5-1.5-6.8"/>',
  kumSaati: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5.5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5.5-4 8.5s4 4.5 4 8.5"/>',
  yildiz: '<path d="M12 3 14.4 9.6 21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z"/>',
  bilgi: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  kitap: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  kod: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
};
const cizgi = (ic, boy, kalinlik, sinif = '') =>
  `<svg${sinif ? ` class="${sinif}"` : ''} width="${boy}" height="${boy}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${kalinlik}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
const simge = (ad) => `<span class="ay-simge" aria-hidden="true">${cizgi(SIMGE[ad], 17, 1.6)}</span>`;
const OK = cizgi('<path d="m6 9 6 6 6-6"/>', 16, 1.8, 'ay-ok');
const ILERI = cizgi('<path d="m9 18 6-6-6-6"/>', 16, 1.8, 'ay-ok');

// `.satir-govde`: ad 15 px, alt yazı 12.5/17.5 px --ink-2 (alt HTML olabilir)
const govde = (ad, alt = '') => `<span class="ay-govde"><b class="ay-ad">${ad}</b>${alt ? `<small class="ay-alt">${alt}</small>` : ''}</span>`;
// `.satir`: simge, ad + alt yazı, sağda denetim
const satir = (s, ad, alt, sag = '', oz = '') => `<div class="ay-satir"${oz}>${s ? simge(s) : ''}${govde(ad, alt)}${sag}</div>`;
// Simgeli anahtar satırı: bütün satır dokunulabilir (label), anahtar sitenin onay kutusu
const anahtarSatiri = (s, ad, alt, girdi) => `<label class="ay-satir ay-anahtarli">${s ? simge(s) : ''}${govde(ad, alt)}${girdi}</label>`;
// `.satir-btn` + `.cekmece`: dokununca altında açılan satır (sağda değer ve dönen ok); `tam`: çekmece simgenin altından başlar
const acilir = (anahtar, s, ad, alt, deger, icerik, { tam = false, oz = '' } = {}) =>
  `<details class="ay-acilir" data-ay-acilir="${anahtar}"${oz}><summary class="ay-satir">${simge(s)}${govde(ad, alt)}${deger ? `<span class="ay-deger">${deger}</span>` : ''}${OK}</summary><div class="ay-cekmece${tam ? ' tam' : ''}">${icerik}</div></details>`;

// İ5: bildirilen görseller; JSON olarak kopyalanır (bir Claude oturumuna verilip gorsel_kararlari.json'a işletilir)
function bildirimBolumu() {
  const b = d.ilerleme.bildirimler || [];
  const ilk = b.slice(0, 8);
  return `<div class="ay-arac" data-test="bildirimler">${govde('Bildirdiğim görseller', b.length ? `${b.length} bildirim. Bildirilen görseller ve eserler pekiştirmede çıkmaz. Listeyi kopyalayıp bir Claude oturumuna ver; görsel kararlarına işlensin.` : 'Henüz bildirdiğin görsel yok. Eser görüntüleyicide ya da cevap yaprağında “⋯” ile bildirebilirsin.')}
        ${ilk.length ? `<ul class="ay-mini-liste">${ilk.map((x) => `<li>${kacis(x.baslik || x.a)}<small>${kacis(x.neden)} · ${kacis(x.t)}</small></li>`).join('')}${b.length > ilk.length ? `<li><small>ve ${b.length - ilk.length} bildirim daha</small></li>` : ''}</ul>` : ''}
        ${b.length ? '<div class="ay-eylemler"><button class="ay-cam" type="button" data-bildirim-kopyala>JSON olarak kopyala</button><button class="ay-cam tehlike" type="button" data-bildirim-temizle>Listeyi temizle</button></div>' : ''}
        <textarea id="bildirim-cikti" readonly hidden aria-label="Bildirim listesi"></textarea>
        <p class="mesaj" id="bildirim-mesaj" aria-live="polite"></p>
      </div>`;
}

// İ2: rozet sayısı. Uygulama açıkken bugünün, gizlenirken (kapanırken) yarının vadeli sanatçı sayısı
export function rozetiGuncelle(kapaniyor = false) {
  if (!d.ilerleme || !d.ilerleme.ayarlar.rozet) return Promise.resolve(false);
  const idler = acikListe().map((s) => s.id);
  const n = kapaniyor ? yarinVade(d.ilerleme.skorlar, idler, bugun()) : vadeSayisi(d.ilerleme.skorlar, idler, bugun());
  return rozetYaz(n);
}

// 1.77.0 · Gündüz rengi: günün resminden (otomatik) ya da hazır pigment paletleri; seçmek temayı Gündüz yapar.
// SA2: pul, köşegenle ikiye bölünmüş band ve altın (uygulamanın `renkOrnegi`'si)
function renkOrnegi(secim) {
  const p = gunduzOrnekPaleti(secim);
  if (!p) return '<i class="ay-pul notr" aria-hidden="true"></i>';
  return `<i class="ay-pul" aria-hidden="true" style="background:linear-gradient(135deg, ${p.band} 0 50%, ${p.altin} 50% 100%)"></i>`;
}
const renkAdi = (a) => GUNDUZ_RENK_AD[a.gunduzRenk || VARSAYILAN_GUNDUZ_RENGI] || GUNDUZ_RENK_AD[VARSAYILAN_GUNDUZ_RENGI];
const renkDegeri = (a) => `${renkOrnegi(a.gunduzRenk || VARSAYILAN_GUNDUZ_RENGI)}<span>${kacis(renkAdi(a))}</span>`;
function gunduzRengiSatiri(a) {
  const secili = a.gunduzRenk || VARSAYILAN_GUNDUZ_RENGI;
  return acilir(
    'renk',
    'renk',
    '<span id="gunduz-renk-etiket">Gündüz rengi</span>',
    'Gündüz temasının boya paleti',
    `<span class="ay-renk-deger" data-ay-renk-deger>${renkDegeri(a)}</span>`,
    `<div class="ay-renkler" role="radiogroup" aria-labelledby="gunduz-renk-etiket" data-test="ayar-gunduz-renk">
          ${GUNDUZ_RENKLERI.map((r) => `<label><input type="radio" name="gunduzRenk" value="${r}" ${secili === r ? 'checked' : ''}><span>${renkOrnegi(r)}${GUNDUZ_RENK_AD[r]}</span></label>`).join('')}
        </div>
        <p class="ay-cekmece-not">Gündüz temasında zemin, kartlar, sekme çubuğu ve çarkın rengi. Günün resmi: renkler her gün o günün tablosundan seçilir. Nötr kâğıt: eski sade Gündüz. Bir renk seçince tema Gündüz’e geçer.</p>`,
  );
}

// `.mini-parcali`: satır içi seçenekler (sitenin radyoları; seçili --ink zemin)
const miniParcali = (ad, ad_id, ad_test, liste, adlar, secili) =>
  `<div class="ay-mini" role="radiogroup" aria-labelledby="${ad_id}"${ad_test ? ` data-test="${ad_test}"` : ''}>${liste.map((t) => `<label><input type="radio" name="${ad}" value="${t}" ${secili === t ? 'checked' : ''}><span>${adlar[t]}</span></label>`).join('')}</div>`;

// Hareket seçenekleri: ad ve kısa açıklama (uygulamanın AyarYazilari.hareketler'i)
const HAREKET_ACIKLAMA = {
  tam: 'Bütün geçişler ve süs hareketleri',
  sade: 'Sayfa geçişleri ve cevap anı kalır; dönen, nefes alan, parlayan süsler durur',
  kapali: 'Hiçbir şey hareket etmez',
};

// Görünüş kartının üstündeki canlı önizleme (uygulamanın AyarOnizlemesi'si): Arnolfini Portresi, Bodoni başlık,
// Newsreader okuma metni. Tema, Gündüz rengi ve yazı boyu sayfanın kendisinden gelir; eğim açık ve hareket Tam ise
// tablo yavaşça nefes alır.
const onizlemeDurumu = (a) => `${a.tema === 'gunduz' ? renkAdi(a) : 'Gece'} · ${YAZI_AD[a.yazi] || YAZI_AD.standart}`;
function onizleme(a) {
  return `<div class="ay-onizleme${a.egim !== false ? ' nefes' : ''}" data-test="ayar-onizleme" aria-label="Önizleme, ${onizlemeDurumu(a)}">
          <div class="ay-onizleme-resim" data-ay-onizleme-resim aria-hidden="true"></div>
          <div class="ay-onizleme-metin">
            <div class="ay-onizleme-ust"><span>Önizleme</span><span data-ay-durum>${onizlemeDurumu(a)}</span></div>
            <b class="ay-onizleme-baslik">Arnolfini Portresi</b>
            <p class="ay-onizleme-okuma">Arka duvardaki dışbükey aynada odanın eşiğinden bakan iki tanık seçilir.</p>
          </div>
        </div>`;
}
async function onizlemeResmi() {
  const kutu = ekran.querySelector('[data-ay-onizleme-resim]');
  const s = d.harita && d.harita.get('jan-van-eyck');
  if (!kutu || !s) return;
  try {
    const e = (await sanatciEserleri(s)).find((x) => /arnolfini/i.test(x.baslik || ''));
    const g = e && secilenGorsel(e, kotuler());
    if (g && kutu.isConnected) kutu.innerHTML = `<img src="${kacis(gorselUrl(g, 400))}" alt="" decoding="async">`;
  } catch {
    /* önizlemenin resmi yoksa boş kutu */
  }
}

// "bugün", "dün", "3 gün önce" (SA1)
function sonYedekYazisi(t) {
  const n = Math.round((Date.parse(bugun()) - Date.parse(t)) / 864e5);
  return n <= 0 ? 'bugün' : n === 1 ? 'dün' : `${n} gün önce`;
}

// "2026-11-22…" → "22 Kasım" (bugünse "bugün", başka yılsa yılıyla; uygulamanın AyarYazilari.tarih'i)
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function tarihYazisi(iso) {
  const t = String(iso || '').slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) return t;
  if (t === bugun()) return 'bugün';
  return `${Number(m[3])} ${AYLAR[Number(m[2]) - 1]}${m[1] !== bugun().slice(0, 4) ? ` ${m[1]}` : ''}`;
}

// A2 (SA1): geliştirici modu açıkken en üstte durum kartı ve "Modu kapat"
function gelistiriciKarti() {
  const g = d.ilerleme.gelistirici;
  if (!g) return '';
  return `<div class="ay-gelistirici" data-test="gelistirici-karti">
      ${simge('kod')}
      <div class="ay-gelistirici-metin">
        <div class="ay-gelistirici-bas"><b>Geliştirici modu açık</b><span class="deneme-isaret">DENEME</span></div>
        <p>${g.tarih ? `Açılış: ${kacis(tarihYazisi(g.tarih))}. ` : ''}Bütün konular ve sanatçılar açık; bu sırada çözdüklerin sayılmaz. Kapatınca önceki ilerlemen geri gelir.</p>
        <button class="ay-cam" type="button" data-gelistirici-kapat data-test="gelistirici-kapat">Modu kapat</button>
      </div>
    </div>`;
}

function grup(g, icerik) {
  return `<section class="ay-grup" id="ay-${g.id}" data-ay-grup="${g.id}" aria-labelledby="ay-b-${g.id}">
      <h2 class="ay-baslik" id="ay-b-${g.id}">${g.baslik || g.serit}</h2>
      ${icerik}
    </section>`;
}

function gorunusGrubu(a) {
  const egimYazi = egimVar() ? 'Tuval’de ışık ve duvar sallantısı' : 'Bu tarayıcı hareket algılayıcısını desteklemiyor.';
  return `<div class="ay-kart">
        ${onizleme(a)}
        ${satir('tema', '<span id="tema-etiket">Tema</span>', 'Kömür gece ya da sıcak kâğıt', miniParcali('tema', 'tema-etiket', '', TEMALAR, TEMA_AD, a.tema))}
        <div class="ay-ayrac">${gunduzRengiSatiri(a)}</div>
        <div class="ay-ayrac">${satir('yazi', '<span id="yazi-etiket">Yazı boyutu</span>', 'Okuma ve açıklama boyu', miniParcali('yazi', 'yazi-etiket', 'ayar-yazi', YAZILAR, YAZI_AD, a.yazi))}</div>
        <div class="ay-ayrac">${acilir(
          'hareket',
          'hareket',
          '<span id="hareket-etiket">Hareket</span>',
          'Geçişler ve süs hareketleri',
          `<span data-ay-hareket-deger>${HAREKET_AD[a.hareket] || HAREKET_AD.tam}</span>`,
          `<div class="ay-secenekler" role="radiogroup" aria-labelledby="hareket-etiket" data-test="ayar-hareket">
            ${HAREKETLER.map((t) => `<label class="ay-secenek"><input type="radio" name="hareket" value="${t}" ${a.hareket === t ? 'checked' : ''}><span class="ay-secenek-yazi"><b>${HAREKET_AD[t]}</b><small>${HAREKET_ACIKLAMA[t]}</small></span><i class="ay-tik" aria-hidden="true"></i></label>`).join('')}
          </div>`,
        )}</div>
        <div class="ay-ayrac">
          ${anahtarSatiri('egim', 'Eğince tablo oynasın', egimYazi, `<input class="anahtar" type="checkbox" role="switch" data-ayar-egim ${a.egim !== false ? 'checked' : ''} ${egimVar() ? '' : 'disabled'} aria-label="Telefonu eğince tablo oynasın">`)}
          <div class="ay-ek">
            <button class="ay-cam" type="button" data-egim-izin data-test="egim-izin" hidden>${ikon('hareket', 16, 1.6)} Hareket iznini ver</button>
            <p class="mesaj" id="egim-mesaj" aria-live="polite"></p>
          </div>
        </div>
      </div>
      ${egimVar() ? `<p class="ay-dipnot">Telefonu sağa sola çevirdikçe Tuval’deki günün tablosu hafifçe döner, ışık üstünden kayar; sergi duvarında ve Koleksiyonum’da tablolar ipinden sallanır, Atölye’deki deste yelpaze açılır.${izinGerekli() ? ' iPhone hareket izni ister ve uygulama kapanınca çoğu zaman unutur: o zaman Tuval’deki ya da buradaki düğmeyle yeniden ver.' : ''}</p>` : ''}`;
}

function calismaGrubu(a) {
  return `<div class="ay-kart">
        ${satir(
          'kart',
          '<span id="kart-etiket">Günlük kart sayısı</span>',
          `Günde en çok ${GUNLUK_YENI_SINIRI} yeni sanatçı`,
          `<div class="ay-adim" role="group" aria-labelledby="kart-etiket">
            <button class="ay-adim-btn" type="button" data-kart="-5" aria-label="Azalt">−</button>
            <output data-test="gunluk-kart">${a.gunlukKart}</output>
            <button class="ay-adim-btn" type="button" data-kart="5" aria-label="Artır">+</button>
          </div>`,
        )}
        <div class="ay-ayrac">${anahtarSatiri('tanis', 'Yeni sanatçıyla önce tanış', 'İlk sorudan önce 3 eser ve “Nasıl tanırım?” notu', `<input class="anahtar" type="checkbox" role="switch" data-ayar-tanisma ${a.tanisma !== false ? 'checked' : ''} aria-label="Yeni sanatçıyla önce tanış">`)}</div>
        <div class="ay-ayrac">
          ${anahtarSatiri('titresim', 'Titreşim', 'Cevaba dokununca hafif dokunuş', `<input class="anahtar" type="checkbox" role="switch" data-ayar-titresim data-test="ayar-titresim" ${a.titresim !== false ? 'checked' : ''} aria-label="Titreşim">`)}
          <div class="ay-ek"><button class="ay-cam" type="button" data-titresim-dene data-test="titresim-dene">${tik(true)}Titreşimi dene</button></div>
        </div>
        <div class="ay-ayrac">
          ${satir('gunun', 'Günün sanatçısı', `<span data-gunun-ad data-test="gunun-ad">${kacis(gununAdi())}</span>`, '<button class="ay-cam" type="button" data-gunun-degistir data-test="gunun-degistir" aria-label="Başka bir sanatçı getir">Değiştir</button>')}
          <div class="ay-ek"><p class="mesaj" id="gunun-mesaj" aria-live="polite"></p></div>
        </div>
      </div>
      <p class="ay-dipnot">Bir pekiştirme turundaki kart sayısı; yeni sanatçılar günde en çok ${GUNLUK_YENI_SINIRI}. Günün sanatçısını değiştirince gün boyunca o kalır, yarın yenisi kendiliğinden gelir. Titreşim iPhone’da iOS 18 ve sonrası ister (Ayarlar → Sesler ve Dokunuş → Sistem Dokunuşları açık olmalı); Android’de doğruda bir, yanlışta iki kez titrer.</p>`;
}

function hatirlatmaGrubu(a) {
  const var_ = rozetDestekli();
  return `<div class="ay-kart">
        ${anahtarSatiri('rozet', 'Simge rozeti', var_ ? 'Ana ekranda bekleyen sayı' : 'Bu tarayıcı desteklemiyor', `<input class="anahtar" type="checkbox" role="switch" data-ayar-rozet ${a.rozet ? 'checked' : ''} ${var_ ? '' : 'disabled'} aria-label="Simge rozeti">`)}
        <div class="ay-ek"><p class="mesaj" id="rozet-mesaj" aria-live="polite"></p></div>
      </div>
      <p class="ay-dipnot">${var_ ? 'Ana ekrandaki Atlas simgesinde tekrarı gelen sanatçı sayısı görünür. İzin ister; sayı uygulama kapanırken yarının sayısına ayarlanır.' : 'Simge rozeti için iOS 16.4+ ana ekran uygulaması gerekir.'}</p>`;
}

function cevrimdisiGrubu() {
  if (!telefonAdresleri().length) return `<div class="ay-kart">${satir('indir', 'En büyük kopyalar', 'İndirilecek görsel yok')}</div>`;
  return `<div data-test="devasa-indir">
        <div class="ay-kart">
          ${satir('indir', 'En büyük kopyalar', '<span id="devasa-ozet">Hesaplanıyor…</span>', '<span class="ay-deger pirinc" id="devasa-yuzde"></span>')}
          <div class="ay-blok">
            <progress class="ay-ilerleme" id="devasa-cubuk" max="1" value="0" aria-label="İndirme"></progress>
            <div class="ay-eylemler">
              <button class="ay-cam" type="button" data-devasa-indir>İndir</button>
              <button class="ay-cam" type="button" data-devasa-durdur hidden>Durdur</button>
              <button class="ay-cam tehlike" type="button" data-devasa-sil hidden>Telefondan sil</button>
            </div>
            <p class="mesaj" id="devasa-mesaj" aria-live="polite"></p>
          </div>
        </div>
        <p class="ay-dipnot" id="devasa-bilgi">Hesaplanıyor…</p>
      </div>`;
}

function yedekGrubu() {
  return `<div data-test="yedek">
        <div class="ay-kart">
          ${satir('muhur', 'İlerleme yedeği', `<span data-test="son-yedek">${d.ilerleme.sonYedek ? `Son yedek: ${kacis(sonYedekYazisi(d.ilerleme.sonYedek))}.` : 'Henüz dosya yedeği yok.'}</span>`)}
          <div class="ay-blok ust-yok">
            <div class="ay-eylemler">
              <button class="ay-birincil" type="button" data-yedek-dosya data-test="yedek-dosya">Dosya olarak kaydet</button>
              <button class="ay-cam" type="button" data-yedekle data-test="yedek-pano">Metni panoya kopyala</button>
            </div>
            <textarea id="yedek-cikti" readonly hidden aria-label="Yedek metni"></textarea>
            <p class="mesaj" id="yedek-mesaj" aria-live="polite"></p>
          </div>
          <div class="ay-ayrac">${acilir(
            'geri-yukle',
            'kumSaati',
            'Yedeği geri yükle',
            'Aldığın yedeğin metnini yapıştır',
            '',
            `<textarea id="yedek-girdi" aria-label="Geri yüklenecek yedek" placeholder='{"uygulama":"sanat-atlasi", …}'></textarea>
            <div class="ay-eylemler"><button class="ay-cam" type="button" data-geri-yukle>Geri yükle</button></div>
            <p class="mesaj" id="geri-mesaj" aria-live="polite"></p>`,
            { tam: true },
          )}</div>
        </div>
        <p class="ay-dipnot">İlerlemen bir dosyaya kaydedilir; iPhone’da açılan pencerede “Dosyalar’a Kaydet”i seç. Geri yüklenen yedek mevcut ilerlemenin yerine geçer.</p>
      </div>`;
}

function hakkindaGrubu() {
  const son = YENILIKLER[0] ? YENILIKLER[0].surum.replace(/\.0$/, '') : '';
  return `<div class="ay-kart">
        <button class="ay-satir ay-satir-dugme" type="button" data-yenilikler-ac data-test="yenilikler-ac">${simge('yildiz')}${govde('Yenilikler', 'Sürüm notları ve son eklenenler')}${son ? `<span class="ay-deger pirinc">${son}</span>` : ''}${ILERI}</button>
        <div class="ay-ayrac" data-test="surum-denetle">
          ${satir('bilgi', 'Sürüm', `Bu cihazda ${SURUM}`, '<button class="ay-cam" type="button" data-surum-denetle aria-label="Yeni sürüm var mı? Denetle">Denetle</button>')}
          <div class="ay-ek"><p class="mesaj" id="surum-mesaj" aria-live="polite"></p></div>
        </div>
        <div class="ay-ayrac">${satir('kitap', 'Kaynaklar', 'Görseller: Wikimedia Commons, müze açık erişim koleksiyonları ve WikiArt · Eser listeleri: Wikidata')}</div>
      </div>
      <dialog class="ay-yaprak" data-yenilik-yaprak aria-labelledby="ay-yenilik-baslik">
        <div class="ay-yaprak-bas">
          <h2 id="ay-yenilik-baslik">Yenilikler</h2>
          <button class="ay-yaprak-kapat" type="button" data-yaprak-kapat aria-label="Kapat">${cizgi('<path d="M18 6 6 18M6 6l12 12"/>', 18, 1.8)}</button>
        </div>
        <ul class="ay-yenilikler" data-test="yenilikler">${YENILIKLER.map((x) => `<li><b>${kacis(x.surum.replace(/\.0$/, ''))}</b><span class="ay-gizli"> · </span>${kacis(x.metin)}</li>`).join('')}</ul>
      </dialog>`;
}

function gelismisGrubu() {
  return `<div class="ay-kart">${acilir(
    'gelismis',
    'kod',
    'Geliştirici ve bakım',
    'Geliştirici modu, günlük, odaklar, bildirimler',
    '',
    `<label class="ay-arac ay-anahtarli">${govde('Geliştirici modu', 'Bütün konular, sanatçılar ve harita bölümleri açılır. Kapatınca açmadan önceki ilerlemen olduğu gibi geri gelir; mod açıkken çözdüklerin sayılmaz.')}
          <input class="anahtar" type="checkbox" role="switch" data-ayar-gelistirici ${d.ilerleme.gelistirici ? 'checked' : ''} aria-label="Geliştirici modu"></label>
        <p class="mesaj" id="gelistirici-mesaj" aria-live="polite"></p>
        ${hataBolumu()}
        ${bildirimBolumu()}
        ${elleOdakBolumu()}
        ${gununResmiBolumu()}`,
    { tam: true, oz: ' data-test="gelismis"' },
  )}</div>`;
}

export function ayarlarSayfasi() {
  const a = d.ilerleme.ayarlar;
  gununRengi();
  const icerik = { gorunus: gorunusGrubu(a), calisma: calismaGrubu(a), hatirlatma: hatirlatmaGrubu(a), cevrimdisi: cevrimdisiGrubu(), yedek: yedekGrubu(), hakkinda: hakkindaGrubu(), gelismis: gelismisGrubu() };
  ciz(`<div class="ayarlar">
    ${ust('Ayarlar', '#/ilerleme', { sag: `<span class="ay-surum" aria-label="Sürüm ${SURUM}">${SURUM}</span>` })}
    <div data-ay-gelistirici-yeri>${gelistiriciKarti()}</div>
    <div class="ay-serit-sar" data-ay-serit-sar>
      <nav class="ay-serit" data-ay-serit aria-label="Bölümler">
        ${GRUPLAR.map((g, i) => `<button class="ay-sekme" type="button" data-ay-git="${g.id}"${i ? '' : ' aria-current="true"'}>${g.serit}</button>`).join('')}
      </nav>
    </div>
    ${GRUPLAR.map((g) => grup(g, icerik[g.id])).join('')}
  </div>`);
  seritKur();
  onizlemeResmi();
  devasaBilgisi();
  egimIzinDugmesi();
}

// ---------- Yapışkan bölüm şeridi ----------
// Kaydırma gözcüsü: başlığı şeridin altına varmış son grup seçilidir. Sayfanın sonunda tepeye varamayan kısa gruplar
// için dokunulan grup ekrandaysa seçili kalır, değilse ekranda başlığı görünen son grup (BenAyarlari.swift casus()).
// Dokununca 0,7 sn kilitli: kayma sürerken seçim oynamasın.
let seritKaldir = null;
let seritKilit = 0;
function seritKur() {
  seritKaldir?.();
  const sar = ekran.querySelector('[data-ay-serit-sar]');
  if (!sar) return;
  const serit = sar.querySelector('[data-ay-serit]');
  const gruplar = [...ekran.querySelectorAll('[data-ay-grup]')];
  const ust = (g) => g.querySelector('.ay-baslik').getBoundingClientRect().top;
  const casus = () => {
    if (!sar.isConnected) return seritKaldir?.();
    const r = sar.getBoundingClientRect();
    sar.classList.toggle('yapisik', r.top <= parseFloat(getComputedStyle(sar).top) + 0.5 && scrollY > 0);
    if (performance.now() < seritKilit) return;
    const sinir = r.bottom + 24;
    let i = 0;
    gruplar.forEach((g, j) => {
      if (ust(g) <= sinir) i = j;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
      const gorunur = (j) => ust(gruplar[j]) < innerHeight - 40;
      const secili = gruplar.findIndex((g) => g.dataset.ayGrup === serit.dataset.secili);
      let son = -1;
      gruplar.forEach((g, j) => gorunur(j) && (son = j));
      if (secili > i && gorunur(secili)) i = secili;
      else if (son > i) i = son;
    }
    seritSec(serit, gruplar[i].dataset.ayGrup);
  };
  addEventListener('scroll', casus, { passive: true });
  addEventListener('resize', casus);
  seritKaldir = () => {
    removeEventListener('scroll', casus);
    removeEventListener('resize', casus);
    seritKaldir = null;
  };
  serit.dataset.secili = 'gorunus';
  requestAnimationFrame(casus);
}

function seritSec(serit, id) {
  if (serit.dataset.secili === id) return;
  serit.dataset.secili = id;
  let secilen = null;
  for (const b of serit.querySelectorAll('[data-ay-git]')) {
    const acik = b.dataset.ayGit === id;
    if (acik) (b.setAttribute('aria-current', 'true'), (secilen = b));
    else b.removeAttribute('aria-current');
  }
  // seçili sekme şeridin ortasına (yalnız şerit kayar, sayfa değil)
  if (secilen) serit.scrollTo({ left: secilen.offsetLeft - (serit.clientWidth - secilen.offsetWidth) / 2, behavior: hareketAz() ? 'auto' : 'smooth' });
}

function gruba(id) {
  const serit = ekran.querySelector('[data-ay-serit]');
  const g = ekran.querySelector(`[data-ay-grup="${id}"]`);
  if (!serit || !g) return;
  seritSec(serit, id);
  seritKilit = performance.now() + 700;
  // grubun başlığı şeridin 16 px altına (.ay-grup scroll-margin-top)
  g.scrollIntoView({ behavior: hareketAz() ? 'auto' : 'smooth', block: 'start' });
}

// Görünüş satırlarının sağ değerleri ve önizleme, ayar değişince (davranış değil, yalnız yazılar)
function gorunusYazilari() {
  const a = d.ilerleme.ayarlar;
  const durum = ekran.querySelector('[data-ay-durum]');
  if (durum) {
    durum.textContent = onizlemeDurumu(a);
    durum.closest('.ay-onizleme').setAttribute('aria-label', `Önizleme, ${onizlemeDurumu(a)}`);
  }
  const renk = ekran.querySelector('[data-ay-renk-deger]');
  if (renk) renk.innerHTML = renkDegeri(a);
  const hareket = ekran.querySelector('[data-ay-hareket-deger]');
  if (hareket) hareket.textContent = HAREKET_AD[a.hareket] || HAREKET_AD.tam;
  ekran.querySelector('.ay-onizleme')?.classList.toggle('nefes', a.egim !== false);
}

// İş 115: yerel hata günlüğü (js/hataGunlugu.js); kopyalanıp Claude'a gönderilir
function hataBolumu() {
  const l = hatalariOku();
  return `<div class="ay-arac" data-test="hata-gunlugu">${govde('Hata günlüğü', l.length ? `${l.length} kayıt (son: ${kacis(new Date(l[l.length - 1].z).toLocaleString('tr-TR'))}). Bir şey bozulursa kopyalayıp Claude’a gönder.` : 'Kayıtlı hata yok.')}
        ${l.length ? '<div class="ay-eylemler"><button class="ay-cam" type="button" data-hata-kopyala>Kopyala</button><button class="ay-cam tehlike" type="button" data-hata-temizle>Temizle</button></div>' : ''}
        <textarea id="hata-cikti" readonly hidden aria-label="Hata günlüğü"></textarea>
        <p class="mesaj" id="hata-mesaj" aria-live="polite"></p>
      </div>`;
}

// "Hareket iznini ver": yalnız izin isteyen tarayıcıda (iPhone), hareket açıkken ve iOS izni hatırlamıyorsa görünür
async function egimIzinDugmesi() {
  const btn = ekran.querySelector('[data-egim-izin]');
  if (!btn) return;
  btn.hidden = true;
  if (!izinGerekli() || d.ilerleme.ayarlar.egim === false) return;
  const hatirliyor = await izinVarMi();
  if (btn.isConnected) btn.hidden = hatirliyor;
}

// İş 60: en büyük kopyalar (4096 px) telefona; görüntüleyici önce oraya bakar, internet yokken de büyük kopya açılır.
// İş 129: telefondaki yer IndexedDB (js/devasaOnbellek.js); iPhone'da Cache Storage bozulmuştu.
const gb = (b) => (b / 1e9).toLocaleString('tr', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

// İş 84: telefondaki en büyük kopyalar. Listede olmayanlar (daha büyük dosyasıyla yenilenip yeni adres alanların eski
// kopyaları ya da artık kullanılmayanlar) silinir: yer kaplamasın; yenileri "indir"le gelir
// İş 121: indirme listesi yalnız uygulamada gösterilen görsellerin en büyük kopyaları (bir kez hesaplanır); telefonda
// listede olmayan (kopya kaydın ikinci dosyası, çıkarılan görsel, eski sürüm) kopyalar telefondakiler'de silinir
let devasaSuzuldu = null;
function devasaHazirla() {
  devasaSuzuldu ||= gosterilenGorseller()
    .then(devasaSuz)
    .catch(() => {
      devasaSuzuldu = null;
    });
  return devasaSuzuldu;
}

// İş 127: telefondaki sayı bir önceki bakıştan çok azaldıysa (inenler silinmiş) hata günlüğüne yazılır: gerçek cihazda
// "baştan indiriyor"un sebebi görülsün
const SAYI = 'sanat-atlasi:devasa-sayi';
async function telefondakiler() {
  await devasaHazirla();
  try {
    // İş 130: gösterilenler hesaplanamadıysa liste 1280'likleri içermez: telefondakiler silinmesin
    const { adresler, korundu } = await telefondaOlanlar(new Set(telefonAdresleri()), { sil: suzulduMu() });
    let once = 0;
    try {
      once = Number(localStorage.getItem(SAYI)) || 0;
      localStorage.setItem(SAYI, String(adresler.size));
    } catch {
      once = 0;
    }
    if (once - adresler.size > 5) hataEkle({ m: `Telefondaki en büyük kopyalar azaldı: önce ${once}, şimdi ${adresler.size}`, k: korundu ? `listede olmayan ${korundu} korundu` : '', a: location.hash });
    if (korundu) hataEkle({ m: `En büyük kopya temizliği yapılmadı: listede olmayan ${korundu} / ${adresler.size + korundu}`, k: '', a: location.hash });
    return adresler;
  } catch (e) {
    return new Set();
  }
}

// SA2: satırın özeti "n / N görsel · x / y GB", sağda yüzde (aşağı yuvarlanır: hepsi inmeden %100 yazmaz) ve 3 px
// ilerleme çizgisi (süren pirinç, biten yeşil); uygulamanın CevrimdisiOzeti'si. Sürerken parçada inenler de sayılır.
const binlik = (n) => n.toLocaleString('tr-TR');
let devasaSonSayi = 0;
function devasaOzeti(telefonda) {
  if (telefonda !== undefined) devasaSonSayi = telefonda;
  const ozet = document.getElementById('devasa-ozet');
  if (!ozet) return;
  const hepsi = telefonAdresleri().length;
  const toplam = telefonToplamBayt();
  const i = d.devasaIndirme;
  const n = Math.min(hepsi, i ? Math.max(devasaSonSayi, i.onceden + i.biten - i.hata) : devasaSonSayi);
  const oran = hepsi ? Math.min(1, n / hepsi) : 0;
  const tamam = hepsi > 0 && n >= hepsi;
  const bayt = i && !i.bitti && toplam ? Math.min(toplam, i.oncedenBayt + i.bitenBayt) : toplam * oran;
  ozet.textContent = `${binlik(n)} / ${binlik(hepsi)} görsel${toplam ? ` · ${gb(bayt)} / ${gb(toplam)} GB` : ''}`;
  const yuzde = document.getElementById('devasa-yuzde');
  if (yuzde) {
    yuzde.textContent = `%${tamam ? 100 : Math.min(99, Math.floor(oran * 100))}`;
    yuzde.classList.toggle('tamam', tamam);
  }
  const cubuk = document.getElementById('devasa-cubuk');
  if (cubuk) {
    cubuk.max = hepsi || 1;
    cubuk.value = n;
    cubuk.classList.toggle('tamam', tamam);
  }
}

async function devasaBilgisi() {
  const el = document.getElementById('devasa-bilgi');
  if (!el) return;
  const var_ = await telefondakiler(); // önce: gösterilen görseller hesaplanır (liste ondan sonra doğru)
  const hepsi = telefonAdresleri();
  const n = hepsi.filter((u) => var_.has(u)).length;
  const toplam = telefonToplamBayt();
  const nd = devasaAdresleri().length;
  const ne = hepsi.length > nd ? `${nd} eserin 4096 piksele kadar en yüksek kalitedeki hali ve sayfalarda görünen 1280 ile 400 piksellik halleri (${hepsi.length} dosya)` : `${nd} eserin 4096 piksele kadar en yüksek kalitedeki hali`;
  // İş 130 (Emre: "hepsi indikten sonra indirme tuşu kalksın"): hepsi telefondaysa İndir düğmesi kalkar
  const hepsiVar = hepsi.length > 0 && n >= hepsi.length;
  el.textContent = hepsiVar
    ? `Hepsi telefonda: ${hepsi.length} görsel (${ne})${toplam ? ` · ${gb(toplam)} GB` : ''}. Sayfalar ve görüntüleyici internet olmadan, telefondan açılır.`
    : `${ne}${toplam ? ` · toplam ${gb(toplam)} GB` : ''}. Telefonda: ${n} / ${hepsi.length}. İnince sayfalar ve görüntüleyici internet olmadan, telefondan açılır. Wi-Fi’de indir. Telefonu yormamak için ~${gb(PARCA * 3.3e6)} GB’lık parçalar hâlinde iner; her parçadan sonra uygulama (Ayarlar açıksa) kendini yenileyip sıradakine geçer. Kapatırsan, bir dahaki açışında kaldığı yerden kendiliğinden sürer (iPhone kapalı uygulamanın indirmesine izin vermiyor).`;
  const suruyor = !!(d.devasaIndirme && !d.devasaIndirme.bitti);
  devasaOzeti(n);
  const indir = ekran.querySelector('[data-devasa-indir]');
  if (indir) {
    indir.hidden = hepsiVar && !suruyor;
    indir.textContent = n > 0 && !hepsiVar ? 'İndirmeyi sürdür' : 'İndir';
  }
  const sil = ekran.querySelector('[data-devasa-sil]');
  if (sil) sil.hidden = !n || suruyor;
  if (d.devasaIndirme) devasaGoster();
  // İş 124: parça başka sayfadayken bittiyse Ayarlar'a dönünce yenilenip sıradaki parçaya geçilir
  if (d.devasaIndirme && d.devasaIndirme.bitti && d.devasaIndirme.parcaBitti && !d.devasaIndirme.yenileniyor) {
    d.devasaIndirme.yenileniyor = true;
    parcaArasi();
  }
}

function devasaGoster() {
  const i = d.devasaIndirme;
  const cubuk = document.getElementById('devasa-cubuk');
  const mesaj = document.getElementById('devasa-mesaj');
  if (!cubuk || !i) return;
  const suruyor = !i.bitti;
  devasaOzeti(); // SA2: çizgi bütün listenin ilerlemesini gösterir (parçanınkini değil)
  // İş 120: indirme sürerken başka sayfaya geçilince (ya da Ayarlar kenardan kaydırılırken katmandayken) düğmeler
  // ekranda değil: çubuğun bulunduğu sayfada aranır, yoksa atlanır (hata indirmeyi yarıda kesip "sürüyor"da bırakıyordu)
  const kok = cubuk.closest('main, .sayfa-katman') || document;
  const dugme = (s) => kok.querySelector(s) || { hidden: false, disabled: false };
  dugme('[data-devasa-indir]').disabled = suruyor;
  dugme('[data-devasa-durdur]').hidden = !suruyor;
  dugme('[data-devasa-sil]').hidden = suruyor;
  if (!mesaj) return;
  // İş 174: indirme sürerken her görselde değişen sayaç ekran okuyucuda art arda okunmasın (ilerleme çubuğu var);
  // sonuç iletisi (bitti, durdu, yer yok) yine okunur
  mesaj.setAttribute('aria-live', suruyor ? 'off' : 'polite');
  mesaj.className = 'mesaj' + (i.yerYok || i.inemedi || (i.bitti && i.hata) ? ' hata' : i.bitti ? ' tamam' : '');
  const toplam = telefonToplamBayt();
  const kac = toplam && i.hepsi ? ` · ~${gb(Math.min(toplam, i.oncedenBayt + i.bitenBayt))} / ${gb(toplam)} GB` : '';
  if (i.yerYok) mesaj.textContent = `Telefonda yer kalmadı: ${i.biten - i.hata} görsel indirildi. Yer açıp yeniden bas, kaldığı yerden sürer.`;
  else if (i.bitti && i.durduruldu) mesaj.textContent = `Durduruldu: ${i.biten - i.hata} görsel indirildi. Yeniden basınca kaldığı yerden sürer.`;
  else if (i.bitti && i.inemedi && i.yazilamadi) mesaj.textContent = `Görseller indi ama telefona kaydedilemedi (${i.sonHata || 'bilinmeyen hata'}). Hata günlüğünü kopyalayıp gönder.`;
  else if (i.bitti && i.inemedi) mesaj.textContent = 'Görseller indirilemedi. İnternet bağlantını kontrol edip yeniden bas; kaldığı yerden sürer.';
  else if (i.bitti && i.parcaBitti)
    mesaj.textContent = `Parça ${i.parca} / ${i.parcaSayisi} bitti · telefonda ${i.onceden + i.biten - i.hata} / ${i.hepsi}. ${location.hash === '#/ayarlar' ? 'Uygulama yenileniyor, sıradaki parça kendiliğinden başlayacak…' : 'Sıradaki parça Ayarlar’a dönünce ya da uygulamayı yeniden açınca başlar.'}`;
  else if (i.bitti) mesaj.textContent = i.toplam ? `Bitti: ${i.biten - i.hata} görsel indirildi${i.hata ? `, ${i.hata} indirilemedi (yeniden basınca tekrar denenir)` : ''}.` : 'Hepsi zaten telefonda.';
  // İş 126: toplam telefonda olan (parça içi sayaç her parçada sıfırdan başlıyor, baştan iniyor sanılıyordu)
  else mesaj.textContent = `Telefonda ${i.onceden + i.biten - i.hata} / ${i.hepsi} · Parça ${i.parca} / ${i.parcaSayisi}${kac}`;
}

// İş 120 (Emre: "uygulama kapalıyken de indirsin"): iPhone ana ekran uygulamalarına kapalıyken indirme izni vermiyor
// (Safari'de Background Fetch yok; uygulama kapanınca ya da arka planda kalınca iş durur). Yerine: başlatılan indirme
// yarıda kalırsa (uygulama kapandı) bir sonraki açılışta kendiliğinden kaldığı yerden sürer; başka sayfalarda gezerken
// de arkada iner. İşaret localStorage'da; indirme biter, durdurulur ya da silinirse kalkar.
const SURDUR = 'sanat-atlasi:devasa-surdur';
const surdurIsareti = (v) => {
  try {
    if (v) localStorage.setItem(SURDUR, '1');
    else localStorage.removeItem(SURDUR);
  } catch {
    /* depo kapalı */
  }
};
// İş 123: indirme izi (localStorage): bir önceki açılışta indirme sürerken uygulama kapandıysa (çöktü ya da kapatıldı)
// iz kalır; açılışta hata günlüğüne yazılır, sonra silinir
const IZ = 'sanat-atlasi:devasa-iz';
function izBirak(v) {
  try {
    if (v) localStorage.setItem(IZ, JSON.stringify(v));
    else localStorage.removeItem(IZ);
  } catch {
    /* depo kapalı */
  }
}
function iziOku() {
  try {
    const v = JSON.parse(localStorage.getItem(IZ) || 'null');
    if (v && v.n) hataEkle({ m: `En büyük kopya indirmesi yarıda kaldı (uygulama kapandı ya da çöktü): ${v.n}. / ${v.toplam} görselde`, k: String(v.u || ''), y: String(v.z || ''), a: '#/ayarlar' });
  } catch {
    /* bozuk iz */
  }
  izBirak(null);
}

export async function devasaSurdur() {
  if (!d.devasaIndirme) iziOku(); // bu açılışta indirme başladıysa iz onundur (yarıda kalmış sayılmaz)
  await eskileriTasi(); // İş 129: eski (Cache Storage) kopyalar IndexedDB'ye; okunamayanlar silinir
  await devasaHazirla();
  let var_ = false;
  try {
    var_ = localStorage.getItem(SURDUR) === '1';
  } catch {
    var_ = false;
  }
  if (var_ && telefonAdresleri().length && 'indexedDB' in window && !(d.devasaIndirme && !d.devasaIndirme.bitti)) devasaIndir({ kendiliginden: true }).catch(() => {});
}

// İş 135: tek görselin inme süresi sınırı (en büyük kopyalar 3–5 MB, ötekiler küçük)
const INDIRME_SURESI_BUYUK = 90000;
const INDIRME_SURESI = 30000;

async function devasaIndir({ kendiliginden = false } = {}) {
  if (d.devasaIndirme && !d.devasaIndirme.bitti) return;
  const m = document.getElementById('devasa-mesaj');
  if (!('indexedDB' in window)) {
    if (m) {
      m.className = 'mesaj hata';
      m.textContent = 'Bu tarayıcıda telefona kaydetme desteklenmiyor.';
    }
    return;
  }
  surdurIsareti(true);
  const var_ = await telefondakiler();
  const hepsi = telefonAdresleri();
  // İş 124: bu açılışta yalnız bir parça (PARCA görsel); bitince Ayarlar açıksa uygulama yenilenip sıradaki parça
  // kendiliğinden başlar (bellek sıfırlanır), değilse bir dahaki açılışta sürer
  const PARCA_ADET = 1000; // İş 131: bir parçada en çok bu kadar dosya (400'lükler çok küçük)
// İş 131: parça boyu bayt olarak (PARCA en büyük kopya kadar): 1280'likler ve 400'lükler küçük, bir parçaya çok sığar
  const kalan = hepsi.filter((u) => !var_.has(u));
  const ort = tahminiBayt('/d/0');
  const boy = (window.__atlasParca || PARCA) * ort; // testler küçük parça kullanır
  const urller = [];
  let parcaBayt = 0;
  for (const u of kalan) {
    if (urller.length && (parcaBayt + tahminiBayt(u) > boy + 1 || urller.length >= PARCA_ADET)) break;
    urller.push(u);
    parcaBayt += tahminiBayt(u);
  }
  const bayt = (l) => l.reduce((t, u) => t + tahminiBayt(u), 0);
  const hepsiBayt = bayt(hepsi);
  const kalanBayt = bayt(kalan);
  const parca = Math.floor((hepsiBayt - kalanBayt + 1) / boy) + 1;
  // küçük dosyalar adet sınırına takıldığından parça sayısı yaklaşık: kalanlar da hesaba katılır
  const parcaSayisi = Math.max(parca + Math.ceil((kalanBayt - parcaBayt - 1) / boy), parca, Math.ceil((hepsiBayt - 1) / boy));
  const i = (d.devasaIndirme = { toplam: urller.length, hepsi: hepsi.length, onceden: hepsi.length - kalan.length, oncedenBayt: hepsiBayt - kalanBayt, bitenBayt: 0, biten: 0, hata: 0, yazilamadi: 0, iptaller: new Set(), bitti: false, kendiliginden, parca, parcaSayisi, sonParca: urller.length >= kalan.length });
  try {
    devasaGoster();
  } catch {
    /* ekran değişti */
  }
  // iOS büyük veriyi "kalıcı" isteyince daha zor siler; ekran kararınca indirme durur: açık tutulur (destekleniyorsa;
  // kendiliğinden sürerken ekran açık tutulmaz)
  navigator.storage?.persist?.().catch(() => {});
  let kilit = null;
  try {
    kilit = kendiliginden ? null : await navigator.wakeLock?.request('screen');
  } catch (e) {
    kilit = null;
  }
  let sira = 0;
  const defter = defterOku();
  let yazilmamis = 0;
  // İş 123 (Emre: "yine indirirken çöktü", telefonda 87 GB boş): her görselden önce iz
  // bırakılır: uygulama çökerse bir sonraki açılışta hata günlüğüne kaçıncı görselde kaldığı yazılır.
  // İş 124 (Emre: "tek indirirken daha hızlı çöktü"): görseller artık service worker'dan geçmez (iOS uzun süre durmadan
  // çalışan service worker'ı kapatıyor, uygulama onunla düşüyordu): sayfa kendisi indirir.
  // İş 129: ve IndexedDB'ye yazar (Cache Storage telefonda "TypeError" / "Internal error" veriyordu)
  const isci = async () => {
    while (sira < urller.length && !i.durdur && !i.yerYok) {
      const u = urller[sira++];
      izBirak({ n: i.onceden + i.biten + 1, toplam: i.hepsi, u: u.split('/').pop(), z: new Date().toISOString() });
      // İş 135: yanıt vermeyen istek parçayı bekletmesin (zaman aşımı); "Durdur" sürmekte olan istekleri de keser
      const iptal = new AbortController();
      i.iptaller.add(iptal);
      const sure = setTimeout(() => iptal.abort(), /\/d\//.test(u) ? INDIRME_SURESI_BUYUK : INDIRME_SURESI);
      let kesildi = false;
      try {
        const y = await fetch(u, { mode: 'cors', credentials: 'omit', cache: 'no-store', signal: iptal.signal });
        if (!y.ok || !(y.headers.get('content-type') || '').startsWith('image/')) i.hata++;
        else {
          const blob = await y.blob();
          await kaliciYaz(u, blob).then(
            () => {
              defter.add(defterAdi(u));
              if (++yazilmamis >= 10) (defterYaz(defter), (yazilmamis = 0));
            },
            async (e) => {
              if (e && e.name === 'QuotaExceededError') i.yerYok = true;
              else i.hata++;
              i.yazilamadi++;
              i.sonHata = (e && (e.name && e.name !== 'Error' ? `${e.name}: ${e.message}` : e.message)) || String(e);
              // aynı hata 200 kez yazılmasın: parça başına ilk üçü (ilkinde depo durumu da)
              if (i.yazilamadi <= 3) hataEkle({ m: `Telefona kaydedilemedi: ${i.sonHata}`, k: u.split('/').pop(), y: i.yazilamadi === 1 ? await depoDurumu() : '', a: location.hash });
            },
          );
        }
      } catch (e) {
        if (i.durdur) kesildi = true; // durdurulunca kesilen istek hata da inen de sayılmaz
        else i.hata++;
      } finally {
        clearTimeout(sure);
        i.iptaller.delete(iptal);
      }
      if (kesildi) break;
      i.biten++;
      i.bitenBayt += tahminiBayt(u);
      goster();
    }
  };
  // ekranı güncellemekteki bir hata indirmeyi durdurmasın
  const goster = () => {
    try {
      devasaGoster();
    } catch (e) {
      /* ekran değişti */
    }
  };
  try {
    // İş 125 (Emre: "çok yavaş oldu, daha hızlı yapamaz mıyız"): çökme service worker'dandı (İş 124); sayfa kendisi
    // indirirken üç görsel birden, molasız
    await Promise.all([isci(), isci(), isci()]);
  } finally {
    i.durduruldu = !!i.durdur;
    // parça bitti, sıradaki parçalar var: işaret kalır (sürer). Parçada hiç görsel inemediyse (internet yok, sunucu
    // vermiyor) durur: yoksa uygulama aynı parçayı denemek için durmadan kendini yenilerdi
    i.inemedi = i.biten > 0 && i.biten === i.hata;
    i.parcaBitti = !i.durdur && !i.yerYok && !i.sonParca && !i.inemedi;
    i.bitti = true;
    defterYaz(defter);
    izBirak(null);
    if (!i.parcaBitti) surdurIsareti(false); // hepsi bitti, durduruldu ya da yer kalmadı (uygulama kapanınca işaret kalır)
    kilit?.release?.().catch(() => {});
    goster();
    devasaBilgisi().catch(() => {});
  }
  if (i.parcaBitti && location.hash === '#/ayarlar') {
    i.yenileniyor = true;
    parcaArasi();
  }
}

// İş 124: parça bitince belleği boşaltmak için Ayarlar ekrandaysa uygulama yenilenir (açılınca sıradaki parça kendiliğinden
// başlar); başka sayfadaysa kullanıcıyı bölmemek için sıradaki parça bir dahaki açılışa ya da Ayarlar'a dönüşe kalır
function parcaArasi() {
  if (location.hash === '#/ayarlar' && document.visibilityState === 'visible' && !window.__atlasYenilemeYok) setTimeout(() => location.reload(), 1000);
}

async function devasaSil() {
  if (!confirm('En büyük kopyalar telefondan silinsin mi? Görüntüleyici internet varken yine indirir.')) return;
  await kaliciSil();
  defterSil();
  try {
    localStorage.removeItem(SAYI);
  } catch {
    /* depo kapalı */
  }
  surdurIsareti(false);
  d.devasaIndirme = null;
  const m = document.getElementById('devasa-mesaj');
  if (m) {
    m.className = 'mesaj tamam';
    m.textContent = 'Silindi.';
  }
  devasaBilgisi();
}

// Ekranın olay dinleyicileri; app.js özgün sırayla bir kez bağlar
export function olaylariBagla() {
  ekran.addEventListener('click', async (e) => {
    // SA2: bölüm şeridi, Yenilikler yaprağı, geliştirici kartının "Modu kapat"ı
    const git = e.target.closest('[data-ay-git]');
    if (git) return gruba(git.dataset.ayGit);
    if (e.target.closest('[data-yenilikler-ac]')) {
      const y = ekran.querySelector('[data-yenilik-yaprak]');
      if (y && !y.open) y.showModal();
      return;
    }
    const yaprak = e.target.closest('[data-yenilik-yaprak]');
    if (yaprak && (e.target.closest('[data-yaprak-kapat]') || e.target === yaprak)) {
      yaprak.close(); // kapat düğmesi ya da yaprağın dışı (dialog'un arka planı)
      return;
    }
    if (e.target.closest('[data-gelistirici-kapat]')) {
      if (!confirm('Geliştirici modu kapatılsın mı? Mod açılmadan önceki ilerlemen olduğu gibi geri gelir; mod açıkken çözdüklerin silinir.')) return;
      const g = ekran.querySelector('[data-ayar-gelistirici]');
      if (g && g.checked) {
        g.checked = false;
        g.dispatchEvent(new Event('change', { bubbles: true })); // anahtarla aynı yol
      }
      return;
    }
    if (e.target.closest('[data-titresim-dene]')) {
      titret('dogru'); // Android; iPhone'da düğmedeki TIK titretir
      return;
    }
    const kb = e.target.closest('[data-kart]');
    if (kb) {
      const a = d.ilerleme.ayarlar;
      a.gunlukKart = Math.min(100, Math.max(5, a.gunlukKart + Number(kb.dataset.kart)));
      ekran.querySelector('[data-test="gunluk-kart"]').textContent = a.gunlukKart;
      kaydet();
      return;
    }
    if (e.target.closest('[data-gunun-degistir]')) {
      // o gün için günün sanatçısı (ilerleme.gununDegisim; js/ekranlar/ortak.js gununId)
      d.ilerleme.gununDegisim = { tarih: bugun(), id: baskaSanatci(gununHavuzu(), gununId(), Math.random) };
      kaydet();
      d.perdeAcildi = false; // ana sayfaya dönünce sahne perdeyle açılır
      ekran.querySelector('[data-gunun-ad]').textContent = gununAdi();
      const m = document.getElementById('gunun-mesaj');
      m.className = 'mesaj tamam';
      m.innerHTML = `Ana sayfada bugün ${kacis(gununAdi())}. <a href="#/">Ana sayfaya git</a>`;
      return;
    }
    if (e.target.closest('[data-gunun-resmi-kopyala]')) {
      const m = document.getElementById('gunun-resmi-mesaj');
      const metin = ekran.querySelector('[data-gunun-resmi-metin]').value;
      navigator.clipboard?.writeText(metin).then(
        () => ((m.className = 'mesaj tamam'), (m.textContent = 'Kopyalandı.')),
        () => ((m.className = 'mesaj'), (m.textContent = 'Kopyalanamadı: metni seçip kopyala.')),
      );
      return;
    }
    if (e.target.closest('[data-gunun-resmi-ac]')) return gununResimleriniAc();
    if (e.target.closest('[data-gunun-resmi-temizle]')) {
      if (!confirm('Bu cihazda seçtiğin günün resimleri silinsin mi? (Claude’a gönderip depoya girenler kalır.)')) return;
      for (const id of Object.keys(cihazdakiGununResimleri())) gununResmiKoy(id, null);
      ekran.querySelector('[data-test="gunun-resimleri"]').outerHTML = gununResmiBolumu();
      return;
    }
    // İş 163: sitedeki data/gorsel_odak_elle.json geçerli olsun diye bu cihazdaki elle odaklar silinir
    if (e.target.closest('[data-elle-odak-temizle]')) {
      if (!confirm('Bu cihazda işaretlediğin elle odaklar silinsin mi? (Claude’a gönderip siteye girenler geçerli kalır.)')) return;
      try {
        localStorage.removeItem(ELLE_ANAHTAR);
      } catch {
        /* depo okunamıyorsa yapılacak bir şey yok */
      }
      ekran.querySelector('[data-test="elle-odak"]').outerHTML = elleOdakBolumu();
      return;
    }
    if (e.target.closest('[data-elle-odak-kopyala]')) {
      const m = document.getElementById('elle-odak-mesaj');
      const metin = ekran.querySelector('[data-elle-odak-metin]').value;
      navigator.clipboard?.writeText(metin).then(
        () => ((m.className = 'mesaj tamam'), (m.textContent = 'Kopyalandı.')),
        () => ((m.className = 'mesaj'), (m.textContent = 'Kopyalanamadı: metni seçip kopyala.')),
      );
      return;
    }
    if (e.target.closest('[data-devasa-indir]')) return devasaIndir();
    if (e.target.closest('[data-devasa-durdur]')) {
      if (d.devasaIndirme) {
        d.devasaIndirme.durdur = true;
        for (const a of d.devasaIndirme.iptaller || []) a.abort();
      }
      return;
    }
    if (e.target.closest('[data-devasa-sil]')) return devasaSil();
    if (e.target.closest('[data-egim-izin]')) {
      const m = document.getElementById('egim-mesaj');
      const tamam = await egimIzni();
      m.className = `mesaj ${tamam ? 'tamam' : 'hata'}`;
      m.textContent = tamam ? 'İzin verildi: Tuval’de telefonu çevir.' : 'Hareket izni verilmedi. Uygulamayı kapatıp açınca yeniden sorulur.';
      egimIzinDugmesi();
      return;
    }
    if (e.target.closest('[data-bildirim-kopyala]')) {
      const metin = bildirimMetni(d.ilerleme);
      const ta = document.getElementById('bildirim-cikti');
      const m = document.getElementById('bildirim-mesaj');
      ta.hidden = false;
      ta.value = metin;
      try {
        await navigator.clipboard.writeText(metin);
        m.className = 'mesaj tamam';
        m.textContent = 'Bildirim listesi panoya kopyalandı.';
      } catch (err) {
        ta.focus();
        ta.select();
        m.className = 'mesaj';
        m.textContent = 'Panoya otomatik kopyalanamadı; metni seçip kopyala.';
      }
      return;
    }
    if (e.target.closest('[data-bildirim-temizle]')) {
      if (!confirm('Bildirim listesi silinsin mi? (Bildirilen görseller pekiştirmeden çıkmış olarak kalır.)')) return;
      d.ilerleme.bildirimler = [];
      kaydet();
      ekran.querySelector('[data-test="bildirimler"]').outerHTML = bildirimBolumu(); // Gelişmiş açık kalsın
      return;
    }
    if (e.target.closest('[data-hata-kopyala]')) {
      const metin = gunlukMetni(hatalariOku());
      const ta = document.getElementById('hata-cikti');
      const m = document.getElementById('hata-mesaj');
      ta.hidden = false;
      ta.value = metin;
      try {
        await navigator.clipboard.writeText(metin);
        m.className = 'mesaj tamam';
        m.textContent = 'Hata günlüğü panoya kopyalandı.';
      } catch (err) {
        ta.focus();
        ta.select();
        m.className = 'mesaj';
        m.textContent = 'Panoya otomatik kopyalanamadı; metni seçip kopyala.';
      }
      return;
    }
    if (e.target.closest('[data-hata-temizle]')) {
      hatalariTemizle();
      ekran.querySelector('[data-test="hata-gunlugu"]').outerHTML = hataBolumu(); // Gelişmiş açık kalsın
      return;
    }
    if (e.target.closest('[data-surum-denetle]')) return surumDenetle();
    if (e.target.closest('[data-yedek-dosya]')) {
      const m = document.getElementById('yedek-mesaj');
      try {
        if ((await yedekDosyaKaydet()) !== 'kaydedildi') return;
        m.className = 'mesaj tamam';
        m.textContent = 'Yedek dosyaya kaydedildi.';
        const son = ekran.querySelector('[data-test="son-yedek"]');
        if (son) son.textContent = `Son yedek: ${sonYedekYazisi(d.ilerleme.sonYedek)}.`;
      } catch (err) {
        m.className = 'mesaj hata';
        m.textContent = `Dosya kaydedilemedi (${err.message}). Metni panoya kopyalayıp sakla.`;
      }
      return;
    }
    if (e.target.closest('[data-yedekle]')) {
      // SA1: pano ikincil yol; "son yedek" tarihini yazmaz
      const metin = yedekMetniBugunlu();
      const ta = document.getElementById('yedek-cikti');
      const m = document.getElementById('yedek-mesaj');
      ta.hidden = false;
      ta.value = metin;
      try {
        await navigator.clipboard.writeText(metin);
        m.className = 'mesaj tamam';
        m.textContent = 'Yedek panoya kopyalandı.';
      } catch (err) {
        ta.focus();
        ta.select();
        m.className = 'mesaj';
        m.textContent = 'Panoya otomatik kopyalanamadı; metni seçip kopyala.';
      }
      return;
    }
    if (e.target.closest('[data-geri-yukle]')) {
      const m = document.getElementById('geri-mesaj');
      try {
        const girdi = document.getElementById('yedek-girdi').value;
        const yeni = yedekCoz(girdi);
        if (!confirm('Mevcut ilerlemenin yerine bu yedek yüklensin mi?')) return;
        d.ilerleme = yeni;
        d.oturum = null;
        kayitKilidiniAc(); // açılışta ilerleme okunamadıysa da yedek kaydedilir (bilerek yüklendi)
        const yarim = yedekYarimOturum(girdi);
        if (kayitGecerliMi(yarim)) {
          d.yarim = yarim;
          idbKoy('oturum', 'yarim', yarim);
        } else yarimSil();
        kaydet();
        temaUygula();
        m.className = 'mesaj tamam';
        m.textContent = `Yedek yüklendi: ${yeni.islenen.length} konu, ${Object.keys(yeni.skorlar).length} sanatçı skoru.`;
      } catch (err) {
        m.className = 'mesaj hata';
        m.textContent = err.message;
      }
    }
  });

  ekran.addEventListener('change', async (e) => {
    if (e.target.matches('[data-ayar-rozet]')) {
      const m = document.getElementById('rozet-mesaj');
      if (e.target.checked && !(await rozetIzni())) {
        e.target.checked = false;
        m.className = 'mesaj hata';
        m.textContent = 'Bildirim izni verilmedi; rozet açılamadı. iOS Ayarlar’dan Atlas için bildirimlere izin verebilirsin.';
        return;
      }
      d.ilerleme.ayarlar.rozet = e.target.checked;
      kaydet();
      if (e.target.checked) await rozetiGuncelle();
      else await rozetYaz(0);
      m.className = 'mesaj tamam';
      m.textContent = e.target.checked ? 'Rozet açıldı.' : 'Rozet kapatıldı.';
      return;
    }
    if (e.target.matches('[data-ayar-titresim]')) {
      // anahtarın değişme olayında titretilmez: iPhone'da gizli anahtara tıklamak bu anahtarı geri çeviriyordu
      // (Emre: "titreşim tuşuna bastığımda açılmıyor"); denemek için yanındaki düğme
      d.ilerleme.ayarlar.titresim = e.target.checked;
      kaydet();
      return;
    }
    if (e.target.matches('[data-ayar-egim]')) {
      const m = document.getElementById('egim-mesaj');
      if (e.target.checked && !(await egimIzni())) {
        e.target.checked = false;
        m.className = 'mesaj hata';
        m.textContent = 'Hareket izni verilmedi. Uygulamayı kapatıp açınca yeniden sorulur.';
        return;
      }
      d.ilerleme.ayarlar.egim = e.target.checked;
      kaydet();
      m.className = 'mesaj tamam';
      m.textContent = e.target.checked ? 'Açıldı: Tuval’de telefonu çevir.' : 'Kapatıldı.';
      egimIzinDugmesi();
      gorunusYazilari();
      return;
    }
    if (e.target.matches('[data-ayar-gelistirici]')) {
      const m = document.getElementById('gelistirici-mesaj');
      if (e.target.checked) {
        const konular = [...new Set([...d.konular.map((k) => k.no), ...d.sanatcilar.map((s) => s.konu)])].filter(Number.isInteger);
        d.ilerleme = gelistiriciAc(d.ilerleme, konular, bolumler().map((b) => b.id), d.yarim);
        m.textContent = 'Açıldı: her şey açık. Kapatınca ilerlemen geri gelir.';
      } else {
        const { ilerleme, yarim } = gelistiriciKapat(d.ilerleme);
        d.ilerleme = ilerleme;
        if (kayitGecerliMi(yarim)) {
          d.yarim = yarim;
          idbKoy('oturum', 'yarim', yarim);
        } else yarimSil();
        m.textContent = 'Kapatıldı: ilerlemen açmadan önceki haline döndü.';
      }
      d.oturum = null;
      kaydet();
      temaUygula();
      m.className = 'mesaj tamam';
      const yer = ekran.querySelector('[data-ay-gelistirici-yeri]');
      if (yer) yer.innerHTML = gelistiriciKarti(); // SA2: en üstteki durum kartı
      gorunusYazilari(); // geri gelen ilerlemenin ayarları
      return;
    }
    if (e.target.matches('[data-ayar-tanisma]')) {
      d.ilerleme.ayarlar.tanisma = e.target.checked;
      kaydet();
      return;
    }
    if ((e.target.name === 'hareket' && HAREKETLER.includes(e.target.value)) || (e.target.name === 'yazi' && YAZILAR.includes(e.target.value))) {
      d.ilerleme.ayarlar[e.target.name] = e.target.value;
      kaydet();
      temaUygula();
      gorunusYazilari();
    }
    if (e.target.name === 'tema' && TEMALAR.includes(e.target.value)) {
      d.ilerleme.ayarlar.tema = e.target.value;
      kaydet();
      temaUygula();
      gorunusYazilari();
    }
    // Gündüz rengi seçmek temayı da Gündüz yapar (Gece'deyken renk seçilince boşa gitmesin)
    if (e.target.name === 'gunduzRenk' && GUNDUZ_RENKLERI.includes(e.target.value)) {
      d.ilerleme.ayarlar.gunduzRenk = e.target.value;
      d.ilerleme.ayarlar.tema = 'gunduz';
      const g = ekran.querySelector('input[name="tema"][value="gunduz"]');
      if (g) g.checked = true;
      kaydet();
      temaUygula();
      gorunusYazilari();
    }
  });
}

// İş 150: geliştirici modunda görüntüleyicide işaretlenen odaklar; kopyalanıp Claude'a gönderilir, depoya
// data/gorsel_odak_elle.json olarak girer (bütün cihazlarda geçerli olur)
function elleOdakBolumu() {
  const l = cihazdakiElleOdaklar();
  const n = Object.keys(l).length;
  if (!n && !d.ilerleme.gelistirici) return '';
  return `<div class="ay-arac" data-test="elle-odak">${govde('Elle odaklar', `${n ? `Bu cihazda ${n} tablonun odağı elle işaretlendi.` : 'Henüz yok.'} Günün resimlerinde (ya da geliştirici modunda) bir eseri büyütüp “Odağı işaretle”ye dokun, sonra tablonun önemli noktasına. Kırpılan görseller (Galeri, Atölye, Tuval, Konular) o noktanın çevresinden kırpılır. Kalıcı olması için listeyi kopyalayıp Claude’a gönder; sitede kalıcı olunca bu cihazdakileri silebilirsin (sitedekiler geçerli kalır).`)}
    ${n ? `<textarea readonly aria-label="Elle odaklar" data-elle-odak-metin>${kacis(JSON.stringify({ surum: 1, odak: l }))}</textarea>
    <div class="ay-eylemler"><button class="ay-cam" type="button" data-elle-odak-kopyala>Kopyala</button><button class="ay-cam tehlike" type="button" data-elle-odak-temizle data-test="elle-odak-temizle">Bu cihazdakileri sil</button></div>` : ''}
    <p class="mesaj" id="elle-odak-mesaj" aria-live="polite"></p></div>`;
}

// İş 157: görüntüleyicideki "Günün resmi" ile bu cihazda seçilenler; kopyalanıp Claude'a gönderilir, depoya
// data/gunun_resimleri.json olarak girer (bütün cihazlarda geçerli olur)
function gununResmiBolumu() {
  // İş 171: ana ekranın resmi yürüyüş eseridir (data/yuruyus.json); elle seçim kalktı. "Sırayla ortala" yürüyüş
  // eserlerini dönem sırasıyla açar: elle ortalanan odak (bu cihazda ya da depoda) açılış karesinde kullanılır.
  const n = d.yuruyus ? d.sanatcilar.filter((s) => d.yuruyus[s.id]).length : 0;
  return `<div class="ay-arac" data-test="gunun-resimleri">${govde('Ana ekranın resimleri', `Ana ekranda günün ressamının yürüyüş eseri görünür${n ? ` (${n} eser)` : ''}. “Sırayla ortala” bu eserleri sırayla açar: “Odağı işaretle”ye dokun, sonra ekranın ortasına gelecek noktaya; çerçeve ana ekranın açılışında görünen alanı gösterir. Ortaladıkların “Elle odaklar” listesine girer.`)}
    <div class="ay-eylemler"><button class="ay-cam" type="button" data-gunun-resmi-ac data-test="gunun-resmi-ac">Sırayla ortala</button></div>
    <p class="mesaj" id="gunun-resmi-mesaj" aria-live="polite"></p></div>`;
}

async function gununResimleriniAc() {
  const m = document.getElementById('gunun-resmi-mesaj');
  m.className = 'mesaj';
  m.textContent = 'Hazırlanıyor…';
  const sanatcilar = d.yuruyus ? d.sanatcilar.filter((s) => d.yuruyus[s.id]) : [];
  const listeler = await Promise.all(sanatcilar.map((s) => sanatciEserleri(s).catch(() => [])));
  // yürüyüş eseri, görseli yürüyüşteki görselle sınırlı (odak o görselin adına kaydedilir)
  const eserler = sanatcilar
    .map((s, i) => {
      const ad = d.yuruyus[s.id].gorsel;
      const e = listeler[i].find((x) => (x.gorseller || []).some((g) => gorselAdi(g) === ad));
      return e ? { ...e, gorseller: e.gorseller.filter((g) => gorselAdi(g) === ad) } : null;
    })
    .filter(Boolean);
  if (!eserler.length) {
    m.textContent = 'Yürüyüş eserleri bulunamadı.';
    return;
  }
  m.textContent = '';
  const adi = new Map(sanatcilar.map((s) => [s.id, bilinenAd(s.ad, d.kisaAdlar[s.id])]));
  goruntuleyiciAc({ eserler, kotuler: {}, ortalama: true, notu: (e) => `${adi.get(e.sid) || ''} · ana ekran resmi ${eserler.indexOf(e) + 1} / ${eserler.length}` });
}

// İş 166: sitedeki sürümle karşılaştırır; yeniyse kurar ve sayfayı yeniler
async function surumDenetle() {
  const m = document.getElementById('surum-mesaj');
  m.className = 'mesaj';
  m.textContent = 'Bakılıyor…';
  let site;
  try {
    site = await sitedekiSurum();
  } catch {
    m.textContent = 'Siteye ulaşılamadı; internet bağlantını denetle.';
    return;
  }
  if (!site || site === SURUM) {
    m.className = 'mesaj tamam';
    m.textContent = `Güncel: ${SURUM}.`;
    return;
  }
  m.textContent = `Sitede ${site} var, indiriliyor…`;
  const sonuc = await guncellemeyiDene(site).catch((e) => {
    hataEkle({ m: `Güncelleme denetimi: ${(e && e.message) || e}`, k: `${SURUM} → ${site}` });
    return 'kurulamadi';
  });
  if (sonuc === 'kuruldu') {
    m.className = 'mesaj tamam';
    m.textContent = `${site} kuruldu, uygulama yenileniyor…`;
    setTimeout(() => location.reload(), 800);
    return;
  }
  if (sonuc === 'bulunamadi') hataEkle({ m: 'Sitede yeni sürüm var ama tarayıcı bulamadı', k: `${SURUM} → ${site}` });
  m.textContent = 'Yeni sürüm kurulamadı. Ayarlar → Hata günlüğü → Kopyala ile Claude’a gönder.';
}

function gununAdi() {
  const s = d.harita.get(gununId());
  return s ? bilinenAd(s.ad, d.kisaAdlar[s.id]) : '—';
}

