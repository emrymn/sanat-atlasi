// Ekranların ortak parçaları: uygulama durumu (d), ekran öğesi, küçük yardımcılar, resim rengi, bildirim, sekme çubuğu, başlık ve çizim.
import { keskinlestir } from '../keskin.js';
import { gecisHazirla, sayfayiAyir, bellektenKoy, geriGecisi, gezin, kaydirmaSonu, bellekEskit, bellegeAl, hareketAz } from '../gecis.js';
import { kacis, yillarYaz, rastgeleYap } from '../yardimci.js';
import { acikSanatcilar, islenenKume } from '../kilit.js';
import { bugunStr } from '../leitner.js';
import { sanatciEserleri, eserBaslik, eserAdiBul } from '../eserler.js';
import { temsilOlabilir } from '../temsil.js';
import { gorselUrl, gorselYedek, secilenGorsel, paletUrl, gorselSayfasi, gorselOrani, devasaUrl, yerelUrl, gorselOdagi, odaklariAyarla, elleOdaklariAyarla, gununResimleriniAyarla, seciliGununResmi, gorselAdi, yuruyusOdaklariAyarla } from '../gorsel.js';
import { gununSanatcisi, yuruyusHavuzu } from '../gunun.js';
import { hikayeleriAl, eserinHikayesi } from '../hikaye.js';
import { ilerlemeKaydet } from '../depo.js';
import { kaynakYazisi } from '../goruntuleyici.js';
import { ikon } from '../tasarim.js';
import { bolgeBul } from '../harita.js';
import { adParcala } from '../adlar.js';
import { paletGetir, tonlariGetir, renkTemasi, hexten, hsl, hsldenHex } from '../renk.js';
import { taninmaMetni, eserNotu } from '../karsilastir.js';
import { koleksiyondaMi, koleksiyonDegistir } from '../koleksiyon.js';
import { eseriBildir } from '../bildirim.js';
import { hizliAyarKur } from './hizliAyar.js';
import { gunduzPaleti, paletDegiskenleri, PALET_DEGISKENLERI, HAZIR_PALETLER, YEDEK_PALET, VARSAYILAN_GUNDUZ_RENGI } from '../gunduzRenk.js';

// "Bilmiyorum" cevabının değeri (Ö4): hiçbir sanatçı kimliği ya da akım adıyla çakışmaz
export const BILMIYORUM = '?';
// tema zeminleri: theme-color ve vurgu renginin kontrast hesabı için
const TEMA_RENK = { gece: '#121110', gunduz: '#ECE8E1' };
export const TEMA_AD = { gece: 'Gece', gunduz: 'Gündüz' };

// İş 140 (v0'ın Gündüz denemesinden): Gündüz'de tablonun üstündeki yazılar beyaz bir peçeye değil resmin kendi en
// koyu tonuna oturur. Zemin ve paneller tablodan boyanmaz (Emre: sabit nötr kâğıt); yalnız bu gölge tablodan gelir.
function golgeTonu(palet) {
  const koyu = palet.reduce((a, p) => (hsl(p.renk)[2] < hsl(a.renk)[2] ? p : a), palet[0]);
  const [h, s, l] = hsl(koyu.renk);
  return hsldenHex(h, Math.min(s, 0.32), Math.min(l, 0.12));
}
function golgeyiYaz(palet) {
  const st = document.documentElement.style;
  if (d.ilerleme.ayarlar.tema === 'gunduz' && palet && palet.length) st.setProperty('--golge-rgb', hexten(golgeTonu(palet)).join(', '));
  else st.removeProperty('--golge-rgb');
}
export const HARFLER = 'ABCD';

// Cevap yaprağındaki kaynak satırı; WikiArt görselinde eser sayfasının bağlantısı da
export function kaynakSatiri(eser, g) {
  const yazi = kacis(kaynakYazisi(eser, g));
  const sayfa = g && g.k === 'wikiart' ? gorselSayfasi(g) : '';
  return sayfa ? `${yazi} · <a href="${kacis(sayfa)}" target="_blank" rel="noopener">eser sayfası</a>` : yazi;
}

export const d = {
  sanatcilar: [],
  akimlar: [],
  konular: [],
  harita: new Map(),
  akimSira: {},
  ortaYillar: {},
  ilerleme: null,
  oturum: null,
  yarim: null, // IndexedDB'deki yarım kalan oturum kaydı (js/devam.js)
  yigin: [],
  kursSecili: null, // İlerleme: kartı açık konu
  rng: rastgeleYap(Date.now() & 0xffffffff),
  indirme: null,
  onbellekIdleri: null,
  yuruyus: null, // İş 171: data/yuruyus.json → { sanatçı kimliği: kayıt }
  kolaylik: {},
  akimRenk: {},
  kisaAdlar: {},
  tanimaNotlari: {}, // data/tanima_notlari.json: kurs sanatçılarının "Nasıl tanırım?" notları
  eserNotlari: {}, // data/eser_notlari.json: önemli eserlere kısa açıklama
};

export const ekran = document.getElementById('uygulama');

export async function jsonGetir(yol) {
  const y = await fetch(yol);
  if (!y.ok) throw new Error(`${yol}: ${y.status}`);
  return y.json();
}

export function kaydet() {
  ilerlemeKaydet(d.ilerleme);
  // İş 76: bellekteki sayfalar eskidi (sayılar değişmiş olabilir); dönülünce yeniden çizilir
  bellekEskit();
}

export function bugun() {
  return bugunStr();
}

export function islenen() {
  return islenenKume(d.ilerleme.islenen);
}

// İş 189: sayfa zemini (Galeri, Çalış; başyapıt sayfası kendi kurar). Tablonun rengindeki sabit hale (--vurgu-rgb) ve
// eserin ya da akımın döneminin silik sembolleri (Akımlar çarkının desenleri). Bkz. TASARIM_DILI.md.
export const akiminDonemi = (akim) => (akim && d.akimSira[akim] != null ? bolgeBul(d.akimSira[akim]).id : '');
// En son açılan akımın dönemi (işlenen konulardaki en ileri akım); hiç yoksa ''
export function simdikiDonem() {
  const k = islenen();
  let en = null;
  for (const s of d.sanatcilar) if (k.has(s.konu) && d.akimSira[s.akim] != null && (!en || d.akimSira[s.akim] > d.akimSira[en])) en = s.akim;
  return akiminDonemi(en);
}
export function sayfaZemini(donem = '') {
  return `<div class="hale bsy-hale" aria-hidden="true"></div><div class="bsy-desen"${donem ? ` data-donem="${donem}"` : ''} aria-hidden="true"></div>`;
}
// Sayfa çizildikten sonra dönem değişince (çark dönünce, dönem seçilince) desen yumuşakça değişir
export function zeminDonemi(donem) {
  const el = ekran.querySelector('.bsy-desen');
  if (!el || !donem || el.dataset.donem === donem) return;
  el.dataset.donem = donem;
  el.classList.remove('desen-gel');
  void el.offsetWidth;
  el.classList.add('desen-gel');
}
export function acikListe() {
  return acikSanatcilar(d.sanatcilar, islenen(), d.ilerleme.ekSanatcilar || []);
}

export function skor(id) {
  return (d.ilerleme.skorlar[id] ||= {});
}

// "Görsel kötü" tercihleri (ilerlemeyle birlikte saklanır ve yedeklenir)
export function kotuler() {
  return (d.ilerleme.kotuGorseller ||= {});
}

// İş 169: resimlerin hikâyesi (data/eser_hikayeleri.json); ilk görüntüleyici açılışında yüklenmeye başlar, gelmediyse o
// açılışta "Hikâyesi" çıkmaz. Hata olursa sonraki açılışta yeniden denenir.
let hikayeSozu = null;
let hikayeListesi = [];
export function hikayeVeri() {
  if (!hikayeSozu)
    hikayeSozu = jsonGetir('data/eser_hikayeleri.json').then(
      (j) => (hikayeListesi = hikayeleriAl(j)),
      () => ((hikayeSozu = null), []),
    );
  return hikayeSozu;
}
export const hikayeBulucu = (e) => eserinHikayesi(hikayeListesi, e);

export function gorselTercihi(sonra = null) {
  return {
    hikayeler: hikayeBulucu,
    hikayeHazir: hikayeVeri(),
    kotuler: kotuler(),
    // K4: işaret düğmesi; İ5: "⋯" bildirim menüsü
    koleksiyon: {
      varMi: (e) => koleksiyondaMi(d.ilerleme, e),
      degistir: (e) => {
        const simdi = koleksiyonDegistir(d.ilerleme, e, bugunStr());
        ilerlemeKaydet(d.ilerleme);
        return simdi;
      },
    },
    bildir: (e, neden, gorsel) => eseriBildir(d.ilerleme, e, gorsel, neden, bugunStr()),
    degisti: () => {
      kaydet();
      if (sonra) sonra();
    },
  };
}

export function taninma(s) {
  return taninmaMetni(s, d.tanimaNotlari);
}

// Görüntüleyicide eser notu (sanatçıya göre anahtar): goruntuleyiciAc({ notu })
export function notuIcin(sanatciId) {
  return (e) => eserNotu(sanatciId, e, d.eserNotlari);
}

// Izgara küçük görseli: 400 px; açılmazsa (ör. çevrimdışı) 800 px denenir
// İş 143: görsel hemen (varsayılan kırpmayla) gösterilir; odak verisi gelince kırpma yüze kayar. Veri gecikse ya da
// hiç gelmese de görsel beklemez. Öğe ekrandan ayrılmış olsa da (sekme belleğine alınmış sayfa) doldurulur.
export function odakliGorsel(el, e, genislik) {
  el.innerHTML = kucukGorsel(e, genislik, { odak: true });
  odagaKaydir(el, secilenGorsel(e, kotuler()) || e.gorseller[0]);
}
// el içindeki görselin kırpmasını g'nin odağına kaydırır (odak verisi gelince)
export function odagaKaydir(el, g) {
  odaklariYukle().then(() => {
    const img = el.querySelector('img');
    const o = img && gorselOdagi(g);
    if (o) {
      img.style.objectPosition = o;
      img.style.transformOrigin = o;
    }
  });
}

// odak: true → kırpılan görsel yüzün çevresinden kırpılır (İş 137; odak verisi yüklenmişse)
let odakSozu = null;
export function odaklariYukle() {
  odakSozu ||= Promise.all([
    jsonGetir('data/gorsel_odak.json').then(odaklariAyarla),
    jsonGetir('data/gorsel_odak_elle.json').then(elleOdaklariAyarla, () => {}), // İş 150; yoksa boş
    jsonGetir('data/yuruyus_odak.json').then(yuruyusOdaklariAyarla, () => {}), // İş 171; yoksa boş
  ]).catch(() => (odakSozu = null));
  return odakSozu;
}

export function kucukGorsel(e, genislik = 400, { odak = false } = {}) {
  const g = secilenGorsel(e, kotuler()) || e.gorseller[0];
  if (!g) return '';
  const o = odak ? gorselOdagi(g) : '';
  const stil = o ? ` style="object-position:${o};transform-origin:${o}"` : '';
  return `<img loading="lazy" decoding="async" alt="" src="${kacis(gorselUrl(g, genislik))}" data-yedek="${kacis(gorselYedek(g))}"${stil}>`;
}

export function akimRenk(ad) {
  return d.akimRenk[ad] || '#8A827A';
}

// Akımın kendi rengi yalnızca küçük bir noktada kalır; geri kalan her şey altın/mürekkep token'larından
export function akimNoktasi(ad) {
  return `<span class="akim-nokta" style="--akim:${akimRenk(ad)}" aria-hidden="true"></span>`;
}

// Küçük resim (Göz At önizlemeleri): sabit yükseklik, oranına göre genişlik, 6 px köşe
export function cerceve(e, { genislik = 400, alt = '', tembel = false } = {}) {
  const g = secilenGorsel(e, kotuler()) || e.gorseller[0];
  if (!g) return '';
  const yedek = genislik < 800 ? ` data-yedek="${kacis(gorselYedek(g))}"` : '';
  return `<span class="cerceve"><img ${tembel ? 'loading="lazy" ' : ''}decoding="async" alt="${kacis(alt)}" src="${kacis(gorselUrl(g, genislik))}"${yedek}></span>`;
}

export function etiket(metin, { vurgu = false } = {}) {
  return `<span class="etiket${vurgu ? ' vurgu' : ''}">${kacis(metin)}</span>`;
}

// Zemin, yelpazedeki üç eserden (sıra 0-2) farklı olsun ve her düğmede/her gün değişsin
let zeminSayaci = 0;
const zeminSirasi = () => 3 + ((Math.floor(Date.now() / 864e5) + zeminSayaci++ * 3) % 7);

// Eser düğmesi: tur başlatan her düğme. Bir sanatçının üç eseri düğmenin üstünden yelpaze gibi yükselir;
// gövde arkadaki resmin rengini alan buzlu camdır. ilerleme: { yapilan, hedef } → altta günlük hedef çizgisi.
export function tabloDugme({ href, baslik, alt = '', sayi, test = '', sanatciId = '', kapakId = '', sinif = '', ilerleme = null }) {
  const kaynak = sanatciId || kapakId;
  const oran = ilerleme && ilerleme.hedef ? Math.min(100, Math.round((100 * ilerleme.yapilan) / ilerleme.hedef)) : null;
  const yelpaze = kaynak
    ? `<span class="ed-yelpaze" aria-hidden="true">${[0, 1, 2]
        .map((i) => `<span class="ed-tuval" style="--i:${i}"><span data-eser-kucuk="${kacis(kaynak)}" data-sira="${i}"></span></span>`)
        .join('')}</span>`
    : '';
  return `<a class="eser-dugme${kaynak ? ' yelpazeli' : ''}${sinif ? ` ${sinif}` : ''}" href="${href}"${test ? ` data-test="${test}"` : ''}>
      ${yelpaze}
      <span class="ed-govde">
        ${kaynak ? `<span class="ed-zemin" aria-hidden="true" data-eser-kucuk="${kacis(kaynak)}" data-sira="${zeminSirasi()}"></span>` : ''}
        <span class="ed-yazi"><span class="ed-baslik">${kacis(baslik)}</span>${alt ? `<small data-test="tur-alt">${kacis(alt)}</small>` : ''}</span>
        <span class="ed-sayi"><b data-test="tur-sayi">${sayi}</b><small>kart</small></span>
        <span class="ed-ok" aria-hidden="true">${ikon('ileri', 18, 1.8)}</span>
        ${oran === null ? '' : `<span class="ed-hedef" role="img" aria-label="Bugün ${ilerleme.yapilan} / ${ilerleme.hedef} kart"><i style="--oran:${oran}%"></i></span>`}
      </span>
    </a>`;
}

// [data-eser-kucuk="<sanatçı id>"][data-sira="n"] kutularına sanatçının en bilinen n. eseri
export function eserKareleriDoldur() {
  for (const el of ekran.querySelectorAll('[data-eser-kucuk]')) {
    const s = d.harita.get(el.dataset.eserKucuk);
    if (!s) continue;
    sanatciEserleri(s).then((eserler) => {
      const sirali = bilinirlikSirasi(eserler).filter((e) => e.gorseller && e.gorseller.length);
      if (!sirali.length || !el.isConnected) return;
      const e = sirali[Number(el.dataset.sira) % sirali.length];
      el.innerHTML = kucukGorsel(e, 400);
      el.closest('.ed-tuval')?.classList.add('dolu');
    });
  }
}

// Eserin adı ve tarihi: "İnci Küpeli Kız, y. 1665"
export function eserAdi(e) {
  return `${eserBaslik(e)}${e.tarih ? `, ${e.tarih}` : ''}`;
}

// Künye: yıllar · akım · Konu N (Konu N vurgu renginde; kurs dışı sanatçıda "Kurs dışı")
export function kunye(s, { bag = true, konuYok = false } = {}) {
  const akim = bag ? `<a href="#/akim/${encodeURIComponent(s.akim)}">${kacis(s.akim)}</a>` : kacis(s.akim);
  const konu = konuYok ? '' : ` · <span class="vurgu-yazi">${s.kaynak === 'ek' ? 'Kurs dışı' : `Konu ${s.konu}`}</span>`;
  return `${kacis(yillarYaz(s))} · ${akim}${konu}${s.not_cikarilmadi ? ' <span class="rozet">taslak</span>' : ''}`;
}

// Ad iki satırda: küçük satır italik Bodoni 22 px, büyük satır (bilinen ad) Bodoni 64 px — sığmazsa küçülür.
// Erişilebilir ad her zaman tam addır.
export function isimHtml(sanatci, { etiketAdi = 'b', sinif = '', ek = '' } = {}) {
  const p = adParcala(sanatci.ad, d.kisaAdlar[sanatci.id]);
  return `<${etiketAdi} class="isim${sinif ? ' ' + sinif : ''}" aria-label="${kacis(sanatci.ad)}"${ek}>${p.ilk ? `<span class="ad-ilk">${kacis(p.ilk)}</span> ` : ''}<span class="ad-son" data-ad="${kacis(p.son)}">${kacis(p.son)}</span>${p.tam ? ` <span class="ad-ilk ad-tam">${kacis(p.tam)}</span>` : ''}</${etiketAdi}>`;
}

// Bir öğenin yazısını tek satıra sığana kadar küçültür (en küçük `enAz` px)
function sigdir(el, enAz) {
  el.style.fontSize = '';
  let boy = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth + 1 && boy > enAz) {
    boy -= 1;
    el.style.fontSize = `${boy}px`;
  }
}

// Büyük ad (en az 34 px) ve Pekiştir sorusu (34 px'ten başlar, en az 24 px) tek satıra sığar
function adlariSigdir() {
  for (const el of ekran.querySelectorAll('.ad-son')) sigdir(el, 34);
  for (const el of ekran.querySelectorAll('.soru-baslik h2')) sigdir(el, 24);
}

// Resmin renkleri: genişlik renk payına göre
// İş 108: cevap yaprağının ana düğmesi: yazı ve yuvarlak içinde ok (ya da bitişte ✓); ok kıpırdar, basınca ileri kayar
// Cevap yaprağının ikincil satırları (tekrar kutusu, seviye, palet, kaynak ve "hatalı mı?") kapalı bir "Ayrıntılar"
// başlığının altında durur (1.80.0; Emre: "bu kısım çok kalabalık ve büyük"). Boş içerikte hiçbir şey çizilmez.
export function yaprakAyrinti(icerik) {
  if (!icerik.trim()) return '';
  return `<details class="yaprak-ayrinti" data-test="yaprak-ayrinti"><summary><span>Ayrıntılar</span>${ikon('asagi', 16, 1.8)}</summary><div class="yaprak-ayrinti-ic">${icerik}</div></details>`;
}

export function yaprakDugmeYazisi(yazi) {
  const bitis = yazi === 'Turu bitir';
  return `<span class="yd-yazi">${yazi}</span><span class="yd-ok" aria-hidden="true">${ikon(bitis ? 'dogru' : 'ileri', 18, 2)}</span>`;
}

export function paletHtml(palet) {
  if (!palet || !palet.length) return '<div class="palet" aria-hidden="true"></div>';
  return `<div class="palet" role="img" aria-label="Resmin renkleri">${palet.map((p) => `<span style="flex-grow:${p.pay.toFixed(3)};background:${p.renk}"></span>`).join('')}</div>`;
}

// ---------- resim rengi: --vurgu değişkenleri gösterilen eserden ----------
const VURGU_DEGISKENLERI = {
  vurgu: '--vurgu',
  vurguYazi: '--vurgu-yazi',
  vurguAcik: '--vurgu-acik',
  vurguAcikYazi: '--vurgu-acik-yazi',
  vurguKoyu: '--vurgu-koyu',
  vurguRgb: '--vurgu-rgb',
};
let renkIstegi = 0;

// palet null ise temanın nötr vurgusuna dönülür
function renkleriYaz(palet) {
  d.palet = palet;
  const st = document.documentElement.style;
  golgeyiYaz(palet);
  const t = palet ? renkTemasi(palet, temaZemini()) : null;
  for (const [k, v] of Object.entries(VURGU_DEGISKENLERI)) {
    if (t) st.setProperty(v, t[k]);
    else st.removeProperty(v);
  }
}

// Eserin paleti; CORS ya da ağ hatasında yedek renk (tek renkli palet) ya da null
export async function eserPaleti(e, yedekRenk) {
  const g = e && (secilenGorsel(e, kotuler()) || e.gorseller[0]);
  try {
    return await paletGetir(paletUrl(g));
  } catch (err) {
    return yedekRenk ? [{ renk: yedekRenk, pay: 1 }] : null;
  }
}

// Ekranın rengini bu eserden al (eser bir söz de olabilir); bu arada başka ekrana geçildiyse yazılmaz
export function ekranRengi(eser, yedekRenk, sonra = null) {
  const sira = ++renkIstegi;
  return Promise.resolve(eser)
    .then((e) => eserPaleti(e, yedekRenk))
    .then((p) => {
      if (sira !== renkIstegi) return null;
      renkleriYaz(p);
      if (sonra) sonra(p);
      return p;
    });
}

// Bekleyen renk isteklerini geçersiz kılıp rengi hemen yazar (ör. paleti hazır kart)
export function renkSabitle(palet) {
  renkIstegi++;
  renkleriYaz(palet);
}

// Sekme ekranları (Göz At, İlerleme, Ayarlar, Pekiştir menüsü) Günün sanatçısının rengini taşır
export function gununRengi() {
  gunduzRenginiUygula();
  const s = d.harita.get(gununId());
  if (!s) return ekranRengi(null, null);
  return ekranRengi(sanatcininGununEseri(s), akimRenk(s.akim));
}

// [data-kucuk="<sanatçı id>"] kutularına en bilinen eserin küçük görseli
// kok: ekran dışındaki bir yaprak da doldurulabilir (SA1: js/ekranlar/konuBitir.js)
export function kucukKareleriDoldur(kok = ekran) {
  if (kok === ekran) eserKareleriDoldur();
  for (const el of kok.querySelectorAll('[data-kucuk]')) {
    const s = d.harita.get(el.dataset.kucuk);
    if (!s) continue;
    sanatciEserleri(s).then((eserler) => {
      const e = enBilinen(eserler);
      if (e && el.isConnected) el.innerHTML = kucukGorsel(e, Number(el.dataset.genislik) || 400);
    });
  }
}

// ---------- bildirim ----------
let bildirimZamanlayici = null;
export function bildir(metin, { eylem = null, sure = 4000 } = {}) {
  const el = document.getElementById('bildirim');
  el.innerHTML = kacis(metin) + (eylem ? ` <button type="button">${kacis(eylem.ad)}</button>` : '');
  el.hidden = false;
  // İş 64: eylemli bildirimin tamamı dokunulabilir (yalnız düğme değil; iPhone'da düğmeye dokunmak zor olabiliyordu)
  el.classList.toggle('eylemli', !!eylem);
  el.onclick = eylem
    ? () => {
        el.hidden = true;
        eylem.fn();
      }
    : null;
  clearTimeout(bildirimZamanlayici);
  if (sure) bildirimZamanlayici = setTimeout(() => (el.hidden = true), sure);
}

export function temaUygula() {
  const t = d.ilerleme.ayarlar.tema;
  document.documentElement.setAttribute('data-tema', t);
  document.documentElement.setAttribute('data-hareket', d.ilerleme.ayarlar.hareket || 'tam');
  document.documentElement.setAttribute('data-yazi', d.ilerleme.ayarlar.yazi || 'standart');
  document.documentElement.toggleAttribute('data-gelistirici', !!d.ilerleme.gelistirici); // İş 150: elle odak düğmesi
  gunduzRenginiUygula(false);
  temaRenginiYaz();
}

// tarayıcının üst çubuğu ve vurgu renginin okunur hali temanın (renkli Gündüz'de paletin) zeminine göre
function temaRenginiYaz() {
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', temaZemini());
  if (d.palet !== undefined) renkleriYaz(d.palet);
}

// ---------- 1.77.0 · renkli Gündüz: zemin, kartlar, mürekkep, sekme çubuğu ve çark bir paletten (js/gunduzRenk.js) ----------
// Otomatikte palet günün tablosundan üretilir ve günün sanatçısıyla birlikte saklanır: sonraki açılışlarda beklemeden
// gelir. Günün sanatçısı değişince (ertesi gün ya da "başka sanatçı") önce eldeki renkle açılır, tablonun paleti
// gelince yumuşakça geçer.
const GUNDUZ_ANAHTAR = 'sanat-atlasi:gunduz-renk';
const GUNDUZ_SURUM = 3;
let gunduzZemin = null;
let gunduzIstegi = 0;
function temaZemini() {
  const t = d.ilerleme && d.ilerleme.ayarlar.tema;
  return (t === 'gunduz' && gunduzZemin) || TEMA_RENK[t] || TEMA_RENK.gece;
}
function gunduzOnbellegi() {
  try {
    const o = JSON.parse(localStorage.getItem(GUNDUZ_ANAHTAR));
    return o && o.surum === GUNDUZ_SURUM && o.palet && typeof o.palet.bg === 'string' ? o : null;
  } catch {
    return null;
  }
}
function gunduzYaz(p, secim) {
  const kok = document.documentElement;
  if (!p) {
    for (const k of PALET_DEGISKENLERI) kok.style.removeProperty(k);
    kok.removeAttribute('data-gunduz');
    gunduzZemin = null;
    return;
  }
  for (const [k, v] of Object.entries(paletDegiskenleri(p))) kok.style.setProperty(k, v);
  kok.setAttribute('data-gunduz', secim);
  gunduzZemin = p.bg;
}
// renkYaz: palet değişince tarayıcı çubuğunu ve vurguyu da yeniden yaz (temaUygula zaten yazar)
export function gunduzRenginiUygula(renkYaz = true) {
  if (!d.ilerleme) return;
  const a = d.ilerleme.ayarlar;
  const secim = a.gunduzRenk || VARSAYILAN_GUNDUZ_RENGI;
  const onceki = gunduzZemin;
  const bitir = () => renkYaz && gunduzZemin !== onceki && temaRenginiYaz();
  if (a.tema !== 'gunduz' || secim !== 'otomatik') {
    gunduzIstegi++;
    gunduzYaz(a.tema === 'gunduz' ? gunduzPaleti(secim) : null, secim);
    return bitir();
  }
  const id = d.harita.size ? gununId() : null;
  const o = gunduzOnbellegi();
  gunduzYaz((o && o.palet) || HAZIR_PALETLER[YEDEK_PALET], secim);
  bitir();
  if (o && o.id === id) return;
  const s = id && d.harita.get(id);
  if (!s) return;
  const sira = ++gunduzIstegi;
  Promise.resolve(sanatcininGununEseri(s))
    .then((e) => {
      const g = e && (secilenGorsel(e, kotuler()) || e.gorseller[0]);
      return tonlariGetir(paletUrl(g)).catch(() => null);
    })
    .then((resim) => {
      // görsel açılmadıysa (çevrimdışı, CORS) saklanmaz: sonraki açılışta yeniden denenir
      if (!resim || sira !== gunduzIstegi) return;
      const p = gunduzPaleti('otomatik', resim);
      try {
        localStorage.setItem(GUNDUZ_ANAHTAR, JSON.stringify({ surum: GUNDUZ_SURUM, id, tarih: bugun(), palet: p }));
      } catch {}
      const b = d.ilerleme.ayarlar;
      if (b.tema !== 'gunduz' || (b.gunduzRenk || VARSAYILAN_GUNDUZ_RENGI) !== 'otomatik') return;
      const once = gunduzZemin;
      gunduzYaz(p, 'otomatik');
      if (gunduzZemin !== once) temaRenginiYaz();
    })
    .catch(() => {});
}
// Ayarlar'daki örnek daireler için: otomatikte bugünkü palet (henüz yoksa yedek)
export function gunduzOrnekPaleti(secim) {
  if (secim !== 'otomatik') return gunduzPaleti(secim);
  const o = gunduzOnbellegi();
  return (o && o.palet) || HAZIR_PALETLER[YEDEK_PALET];
}

// ---------- sekme çubuğu ----------
// İş 24: Göz At haritaya katıldı; büyük Harita sekmesi ikinci sırada
// İş 171 (Tasarım B): 4 sekme, adı ne yaptığını söyler. Ben (#/ilerleme) sekme değil; Bugün'ün sağ üstündeki düğme.
// SB1: Hikâyeler eklendi; sıra iPhone uygulamasındaki gibi (Z4f, Emre seçti): Bugün · Hikâyeler · Yolculuk · Çalış · Galeri
const SEKMELER = [
  ['bugun', 'Bugün', '#/'],
  ['hikayeler', 'Hikâyeler', '#/hikayeler'],
  ['harita', 'Yolculuk', '#/harita'],
  ['pekistir', 'Çalış', '#/pekistir'],
  ['gozat', 'Galeri', '#/gozat'],
];
// İş 76: sekmelerin ana sayfaları (geri yok)
export const SEKME_ADRESLERI = SEKMELER.map(([, , h]) => h);
export const sekmeKokuMu = (adres) => SEKME_ADRESLERI.includes(adres === '' || adres === '#' ? '#/' : adres);

// etkin: sekme kimliği; null → sekme çubuğu yok (pekiştirme kartı).
// Çubuk bir kez kurulur; sonra yalnızca seçili sekme ve elmas işaret güncellenir (işaret kayarak geçer).
// Pigment (1.80.0): Çalış'ın simgesi fırça (alıştırma). Galeri'nin simgesi Emre'nin isteğiyle değişmedi.
const SEKME_IKONU = { pekistir: 'firca' };
export function sekmeleriCiz(etkin) {
  const nav = document.getElementById('sekmeler');
  document.documentElement.classList.toggle('sekmesiz', etkin === null);
  if (etkin === null) {
    nav.hidden = true;
    return;
  }
  nav.hidden = false;
  if (!nav.querySelector('.sekme-isaret')) {
    nav.innerHTML =
      '<span class="sekme-isaret" aria-hidden="true"></span>' +
      SEKMELER.map(([id, ad, hash]) => `<a href="${hash}" draggable="false" data-sekme="${id}">${ikon(SEKME_IKONU[id] || 'sekme-' + id, 22, 1.5)}<span>${ad}</span></a>`).join('');
    sekmeSurukle(nav);
    hizliAyarKur(nav); // İş 172: çubuğun üst kenarındaki dişli dil ve hızlı ayarlar yaprağı
  }
  if (rozetHesabi) sekmeRozeti(rozetHesabi());
  const i = SEKMELER.findIndex(([id]) => id === etkin);
  // sekme değişince yeni ekran geldiği yönden kayar (sağdaki sekme sağdan)
  const onceki = Number(nav.style.getPropertyValue('--i'));
  ekran.dataset.yon = nav.style.getPropertyValue('--i') === '' || onceki === i ? '' : i > onceki ? 'sag' : 'sol';
  nav.style.setProperty('--i', Math.max(i, 0));
  for (const a of nav.querySelectorAll('a')) {
    if (a.dataset.sekme === etkin) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

// Çalış sekmesindeki sayı rozeti: bugün bekleyen kart sayısı (günün işi ana ekranda olmadığı için her ekranda görünür);
// tur bitince kalkar. Hesap js/ekranlar/bugun.js'deki turBilgisi (döngüsel içe aktarma olmasın diye buraya verilir).
let rozetHesabi = null;
export function sekmeRozetiBagla(fn) {
  rozetHesabi = fn;
}
export function sekmeRozeti(n) {
  const a = document.querySelector('#sekmeler a[data-sekme="pekistir"]');
  if (!a) return;
  let r = a.querySelector('.sekme-rozet');
  if (!(n > 0)) return r && r.remove();
  if (!r) {
    r = document.createElement('b');
    r.className = 'sekme-rozet';
    r.dataset.test = 'sekme-rozet';
    a.append(r);
  }
  r.textContent = String(n);
  r.setAttribute('aria-label', `${n} kart bekliyor`);
}

// Apple tarzı sekme çubuğu: parmak çubukta gezinirken vurgu parmağı izler, bırakınca o sekmeye geçer
function sekmeSurukle(nav) {
  let basla = null;
  const sekmeAt = (x) => {
    const linkler = [...nav.querySelectorAll('a')];
    let en = 0;
    let fark = Infinity;
    linkler.forEach((a, i) => {
      const r = a.getBoundingClientRect();
      const f = Math.abs(r.left + r.width / 2 - x);
      if (f < fark) {
        fark = f;
        en = i;
      }
    });
    return en;
  };
  nav.addEventListener('pointerdown', (e) => {
    basla = { x: e.clientX, i: Number(nav.style.getPropertyValue('--i')) || 0, kaydi: false };
    // parmak çubuktan taşsa da kalkışı çubuk alır (dokunuş kaybolmasın)
    try {
      nav.setPointerCapture(e.pointerId);
    } catch (err) {
      /* desteklenmiyor */
    }
  });
  nav.addEventListener('pointermove', (e) => {
    if (!basla || (Math.abs(e.clientX - basla.x) < 8 && !basla.kaydi)) return;
    basla.kaydi = true;
    nav.classList.add('suruklen');
    const r = nav.getBoundingClientRect();
    const linkler = nav.querySelectorAll('a');
    // vurgu parmağın altında, sekmeler arasında serbestçe kayar
    const k = Math.max(0, Math.min(linkler.length - 1, ((e.clientX - r.left) / r.width) * linkler.length - 0.5));
    nav.style.setProperty('--surukle', k.toFixed(3));
  });
  const bitir = (e) => {
    if (!basla) return;
    const kaydi = basla.kaydi;
    basla = null;
    nav.classList.remove('suruklen');
    nav.style.removeProperty('--surukle');
    // İş 71: dokunuş da burada işlenir (yalnız sürükleme değil). Sekmelerin arasına, çubuğun kenar boşluğuna ya da
    // parmak biraz kayıp çubuğun dışına denk gelen dokunuşlar hiçbir bağlantıya düşmediği için yok sayılıyordu;
    // artık en yakın sekme açılır. Ardından gelen tıklama ikinci kez gezinmez.
    if (!kaydi) {
      const r = nav.getBoundingClientRect();
      if (e.clientY < r.top - 24 || e.clientY > r.bottom + 24 || e.clientX < r.left - 24 || e.clientX > r.right + 24) return;
    }
    nav.dataset.yeniKaydi = '1';
    setTimeout(() => delete nav.dataset.yeniKaydi, 400);
    const a = nav.querySelectorAll('a')[sekmeAt(e.clientX)];
    if (a) {
      e.preventDefault();
      const href = a.getAttribute('href');
      const burada = location.hash === href || (href === '#/' && (location.hash === '' || location.hash === '#/'));
      if (!burada) {
        sekmeHedefi = href;
        gezin(href, 'sekme');
      } else if (!kaydi) {
        // açık sekmenin ana ekranındayken yeniden dokunmak: en başa (iPhone gibi)
        window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }
  };
  nav.addEventListener('pointerup', bitir);
  nav.addEventListener('pointercancel', () => {
    basla = null;
    nav.classList.remove('suruklen');
    nav.style.removeProperty('--surukle');
  });
  // sürüklemeden sonra gelen tıklama ikinci kez gezinmesin
  nav.addEventListener('click', (e) => {
    if (nav.dataset.yeniKaydi) {
      e.preventDefault();
      delete nav.dataset.yeniKaydi;
      return;
    }
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    // açık sekmenin ana ekranındayken yeniden dokunmak: en başa (iPhone gibi); başka sekme: kalınan yerde açılır
    if (href === (location.hash || '#/')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    } else sekmeHedefi = href;
  });
}

export function git(hash) {
  gezin(hash);
}

// İş 75: geri, uygulamanın kendi yığınından (iPhone geçmişi kullanılmıyor)
export function geri(yedek = '#/') {
  if (d.yigin.length > 1) gezin(d.yigin[d.yigin.length - 2], 'geri');
  else {
    d.yigin = [];
    gezin(yedek, 'geri');
  }
}

// İş 75: geri dönüşte (geri oku ya da kenardan kaydırma) önceki sayfa yeniden çizilmez, bellekten konur: anında,
// kaldığı yerde. Döndürür: konduysa true (bellekte yoksa yönlendirici sayfayı yeniden çizer).
let yeniGeriDonus = false;
// yon: 'geri' (geri oku), 'kaydirma' (kenardan kaydırma), 'sekme' (sekme çubuğu)
export function bellektenGeriKoy(adres, yon) {
  const sekmeden = yon === 'sekme';
  const eski = sayfayiAyir(ekran, sonCizilenAdres);
  const s = bellektenKoy(adres, ekran);
  if (!s) {
    // bellekte yok (ya da eskimiş): ayrılan sayfa yerine konur, yönlendirici yeniden çizecek. Geri dönüşte öğeler
    // sırayla belirmez; sekmeden gelişte belirir.
    if (eski) ekran.replaceChildren(...eski.dugumler);
    yeniGeriDonus = !sekmeden;
    return false;
  }
  // sekmeler arasında ayrılan sayfa da bellekte kalır (geri dönüşte ayrılan sayfa yığından çıkmıştır)
  if (sekmeden) bellegeAl(eski);
  ekran.dataset.hareket = '';
  ekran.classList.remove('perde');
  sonCizilenAdres = adres;
  geriHedefi = null;
  window.scrollTo(0, s.y);
  kaydirmaYerleri.set(adres, s.y);
  const gecis = geriGecisi(ekran, eski, yon);
  if (gecis) gecis();
  kaydirmaSonu();
  // İş 174: bellekten dönen sayfada da odak başlığa (ileri çizimdeki gibi); yoksa odak BODY'ye düşüyordu (VoiceOver)
  const h = ekran.querySelector('h1');
  if (h) {
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  }
  return true;
}

// İş 174: kullanıcıya teknik İngilizce ileti ("Failed to fetch") yerine Türkçe açıklama ve "Yeniden dene";
// teknik ayrıntı katlanmış durur (hata günlüğüne zaten düşer). Bizim yazdığımız düz Error iletileri olduğu gibi.
export function hataAciklamasi(e) {
  const ileti = e && e.message ? String(e.message) : String(e);
  if (/failed to fetch|load failed|networkerror|network request failed|internet|err_/i.test(ileti) || (e && e.name === 'AbortError'))
    return { metin: 'Bağlantı kurulamadı. İnternet bağlantını denetleyip yeniden dene; indirilmiş bölümler çevrimdışı da açılır.', teknik: ileti };
  if (e && e.name && e.name !== 'Error') return { metin: 'Beklenmeyen bir hata oluştu. Yeniden denemek çoğu zaman yeter.', teknik: `${e.name}: ${ileti}` };
  return { metin: ileti, teknik: '' };
}

export function hataGoster(e) {
  console.error(e);
  sekmeleriCiz('bugun');
  const { metin, teknik } = hataAciklamasi(e);
  ekran.innerHTML = `${ust('Bir sorun oldu')}<p data-test="hata-metni">${kacis(metin)}</p>${teknik ? `<details class="kucuk ikincil"><summary>Ayrıntı</summary><p>${kacis(teknik)}</p></details>` : ''}<p><button class="dugme" type="button" data-hata-yeniden data-test="hata-yeniden">Yeniden dene</button> <a class="dugme ince" href="#/">Bugün</a></p>`;
  const yeniden = ekran.querySelector('[data-hata-yeniden]');
  if (yeniden) yeniden.addEventListener('click', () => location.reload());
}

export function geriDugmesi(yedek) {
  return `<button class="geri" type="button" data-geri="${kacis(yedek)}" aria-label="Geri">${ikon('geri', 22, 1.8)}</button>`;
}

// Başlık: isteğe bağlı geri düğmesi, vurgu renginde etiket ve Bodoni başlık; sağda isteğe bağlı öğe
// SA1 (uygulamadaki A2): geliştirici modu açıkken başlıklarda küçük "DENEME" hapı (çözülenler sayılmaz)
export const denemeIsareti = () =>
  d.ilerleme && d.ilerleme.gelistirici ? '<span class="deneme-isaret" data-test="deneme-isaret" title="Geliştirici modu açık: çözdüklerin sayılmaz">DENEME</span>' : '';

export function ust(baslik, yedek = '#/', { geriYok = false, sag = '', ustEtiket = '' } = {}) {
  return `<header class="ust">${geriYok ? '' : geriDugmesi(yedek)}<div class="ust-yazi">${ustEtiket ? etiket(ustEtiket, { vurgu: true }) : ''}<h1 tabindex="-1">${kacis(baslik)}</h1></div>${sag}</header>`;
}

// hareket: 'giris' (yeni ekran, öğeler sırayla belirir), kart için 'yeni-kart' | 'yeni-soru' | 'cevap', '' (yok).
// Verilmezse adres değiştiyse 'giris', aynı ekran yeniden çiziliyorsa hareketsiz.
let sonCizilenAdres = null;
// Yarış durumu koruması (hata denetimi #9): her yönlendirmede artan sayaç. Asenkron ekranlar girişte
// cizimNo() alır, her await'ten sonra guncelMi(no) değilse çizmeden çıkar; böylece eski ekran yenisinin üstüne çizilmez.
let cizimSayaci = 0;
export function cizimBaslat() {
  return ++cizimSayaci;
}
export function cizimNo() {
  return cizimSayaci;
}
export function guncelMi(no) {
  return no === cizimSayaci;
}

// ---------- Geri dönünce kaydırma yeri (İş 51) ----------
// Her ekranın kaydırma yeri adresiyle saklanır; geri düğmesiyle dönülünce ekran çizildikten sonra o yere gidilir.
// Görseller ve geç gelen bölümler sayfayı uzattıkça hedefe ulaşana dek denenir (en çok 2,5 sn); kullanıcı
// dokunur ya da kaydırırsa bırakılır. Harita ve tur kartları kendi yerlerini kendileri seçer.
if (typeof history !== 'undefined' && 'scrollRestoration' in history) history.scrollRestoration = 'manual';
const kaydirmaYerleri = new Map();
let geriHedefi = null; // { adres, y }
const KENDI_KAYDIRMASI = /^#\/(harita|pekistir\/.+)$/;

// Sekme çubuğundan başka bir sekmeye geçiş: o sekmenin ana ekranı kalınan yerde açılır (iPhone sekmeleri gibi)
let sekmeHedefi = null;
export function sekmedenMi(adres) {
  const evet = sekmeHedefi === adres;
  sekmeHedefi = null;
  return evet;
}

export function geriDonusBildir(adres) {
  const y = kaydirmaYerleri.get(adres);
  geriHedefi = y > 0 && !KENDI_KAYDIRMASI.test(adres) ? { adres, y } : null;
}

if (typeof window !== 'undefined') {
  let bekliyor = false;
  window.addEventListener(
    'scroll',
    () => {
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(() => {
        bekliyor = false;
        if (sonCizilenAdres) kaydirmaYerleri.set(sonCizilenAdres, window.scrollY);
      });
    },
    { passive: true },
  );
  const birak = () => (geriHedefi = null);
  for (const olay of ['pointerdown', 'wheel', 'keydown']) window.addEventListener(olay, birak, { passive: true });
}

function yerineDon(hedef) {
  const bitis = performance.now() + 2500;
  const adim = () => {
    if (geriHedefi !== hedef || (location.hash || '#/') !== hedef.adres) return;
    window.scrollTo(0, hedef.y);
    if (Math.abs(window.scrollY - hedef.y) < 2 || performance.now() > bitis) return;
    requestAnimationFrame(adim);
  };
  adim();
}

let sonCizim = 0;
export function ciz(html, hareket) {
  const adres = location.hash || '#/';
  sonCizim = performance.now();
  // İş 70/75: yeni adreste ayrılan sayfa (düğümleri yerinden alınır) belleğe ve geçişe; geçiş varsa öğeler sırayla
  // belirmez (sayfa bütün olarak kayar)
  const yeni = adres !== sonCizilenAdres;
  const eski = yeni ? sayfayiAyir(ekran, sonCizilenAdres) : null;
  const gecis = yeni ? gecisHazirla(ekran, eski) : null;
  ekran.dataset.hareket = hareket ?? (yeni ? (gecis || yeniGeriDonus ? '' : 'giris') : '');
  yeniGeriDonus = false;
  sonCizilenAdres = adres;
  ekran.classList.remove('perde');
  ekran.innerHTML = html;
  ekran.style.paddingBottom = '';
  if (geriHedefi && geriHedefi.adres === adres) yerineDon(geriHedefi);
  else window.scrollTo(0, 0);
  if (gecis) gecis();
  kaydirmaSonu();
  if (yeni) sayilariCanlandir(ekran);
  const h = ekran.querySelector('h1');
  if (h) h.focus({ preventScroll: true });
  if (ekran.querySelector('.ad-son, .soru-baslik h2')) {
    adlariSigdir();
    if (document.fonts) document.fonts.ready.then(adlariSigdir);
  }
}

// İş 171 (Tasarım B · hareket): büyük sayılar ekran ilk açılınca sıfırdan sayarak gelir ([data-say]; 0,8 sn).
// Hareket "Tam" değilse (Sade, Kapalı, sistemin hareketi azalt ayarı) sayı doğrudan yazılır.
export function sayilariCanlandir(kok) {
  const sade = hareketAz() || document.documentElement.dataset.hareket === 'sade';
  for (const el of kok.querySelectorAll('[data-say]')) {
    const hedef = Number(el.textContent);
    if (sade || !Number.isFinite(hedef) || hedef < 2) continue;
    const bas = performance.now();
    const kare = (simdi) => {
      if (!el.isConnected) return;
      const t = Math.min(1, (simdi - bas) / 800);
      el.textContent = String(Math.round(hedef * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(kare);
    };
    el.textContent = '0';
    requestAnimationFrame(kare);
  }
}

// ---------- Günün sanatçısı ve eseri (her ekranın rengi buradan) ----------
// Günün sanatçısı havuzu: eser önbelleği varsa yalnızca orada kaydı olanlar (görseli çevrimdışı da hazır olsun);
// önbellekten sonra eklenen sanatçılar önbellek yenilenince havuza katılır.
// Ana sayfa tabloyu ekran boyu gösterdiği için dikey eseri olan sanatçılar seçilir (data/gorsel_oranlari.json yoksa hepsi).
export function gununHavuzu() {
  const havuz = d.sanatcilar.filter((s) => !d.onbellekIdleri || d.onbellekIdleri.has(s.id));
  // İş 171: yürüyüşü olanlar (145 sanatçı); kamera her resmi ekrana kapladığı için dikey şartı aranmaz
  const yuruyenler = yuruyusHavuzu(havuz.map((s) => s.id), d.yuruyus);
  if (d.yuruyus && yuruyenler.length < havuz.length) return yuruyenler;
  const dikey = d.dikeyler ? havuz.filter((s) => d.dikeyler.has(s.id)) : [];
  return (dikey.length ? dikey : havuz).map((s) => s.id);
}

// İş 157: elle seçilen günün resimleri (data/gunun_resimleri.json) bir kez yüklenir; günün eseri onu bekler
let gununResmiSozu = null;
export function gununResimleriYukle() {
  return (gununResmiSozu ||= jsonGetir('data/gunun_resimleri.json').then(gununResimleriniAyarla, () => {}));
}
// İş 171: yürüyüş eserinin ekranda görünen adı: data/eser_adlari_tr.json'da Türkçesi varsa o (QID ya da
// "sanatçı|başlık" anahtarıyla), yoksa kayıttaki ad olduğu gibi
export function yuruyusEserAdi(sid, kayit = d.yuruyus && d.yuruyus[sid]) {
  if (!kayit) return '';
  return notTemizleAd(eserAdiBul(sid, { qid: kayit.qid, baslik: kayit.eser }) || kayit.eser);
}
const notTemizleAd = (t) => String(t || '').trim();
// İş 171: yürüyüşü olan sanatçının günün eseri yürüyüş eseridir (görselinin yerel adıyla bulunur); bulunamazsa eskisi gibi
export const sanatcininGununEseri = (s) =>
  Promise.all([sanatciEserleri(s), gununResimleriYukle()]).then(([l]) => {
    const k = d.yuruyus && d.yuruyus[s.id];
    const y = k && l.find((e) => (e.gorseller || []).some((g) => gorselAdi(g) === k.gorsel));
    return y || gununEseri(l);
  });

// Günün eseri: çözünürlüğü, ekrana oturuşu ve bilinirliği birlikte en iyi olan eser; oranı bilinmiyorsa en bilinen
// dikey eser, o da yoksa en bilinen eser
const DIKEY_ORAN = 0.85;
export function gununEseri(eserler) {
  // İş 157: Emre'nin elle seçtiği günün resmi (data/gunun_resimleri.json ya da bu cihazda seçilen) her şeyin önünde
  const secili = seciliGununResmi(eserler);
  if (secili) return secili;
  // 1.77.1: temsil dışı eser günün resmi olmaz (sanatçının başka eseri yoksa yine o)
  const temsil = eserler.filter(temsilOlabilir);
  if (temsil.length) eserler = temsil;
  // İş 83: Tuval'de tablo ekranı kenardan kenara kaplar (kırpılarak). İş 100 (Emre: "hem en kaliteli çözünürlükte hem
  // en telefona uygun hem de en popüler eser olsun"; "en popüler olmasına gerek yok, bunlara göre oranla, en iyisini
  // seç"): eskiden önce çözünürlük, sonra en çok %30 kırpılanlar arasında en bilineni, yoksa en az kırpılanı; dikey
  // tabloların çoğu telefonda %35–45 kırpıldığından çoğu zaman en az kırpılan, en az bilinen eser geliyordu (145
  // sanatçının 17'sinde en bilinen eser). Şimdi üç ölçüt birlikte puanlanır (gununPuani); başka seçenek varken %60'tan
  // çok kırpılan seçilmez. Emre ardından: "dikey olmasına daha çok oran ver, popülerliği azalt": ekrana oturuş 1 → 2,
  // bilinirlik 1 → 0,7. Sonuç: seçilenin bilinirliği en bilinenin ortancada %46'sından %50'sine, kırpma ortancası %29'dan
  // %30'a (ortalama %26; 45 sanatçıda %20'nin altında); hepsinin en büyük (4096 px) kopyası var (ekrana gelince
  // keskin.js onu yükler). Örnekler: Klimt'te Judith I (%6 kırpma), van Eyck'te Meryem'e Müjde (%18; Arnolfini %37),
  // Velázquez'de Nedimeler (%47) yerine Çarmıha Gerilmiş İsa (%31). Sonra yalnız dikey tablolar ve
  // "yüksek kalite en önemli, sonra popülerlik" (AGIRLIK'ın açıklaması).
  // Emre (Titian'da yatay Uyuyan Venüs, geniş pencerede az kırpılıyor sayıldı): "böyle çok yarım resim var, tamamen dik
  // resimler arasından seçim yap": dikey tablosu olan sanatçıda yalnız dikey tablolar (en/boy ≤ 0,85) aday olur; kırpma
  // hangi ekranda açılırsa açılsın yalnız bunların arasında karşılaştırılır.
  const tumu = kaliteSirasi(eserler)
    .map((e) => {
      const g = secilenGorsel(e, kotuler());
      return { e, q: gorselKalitesi(e), k: ekranKirpmasi(g), o: gorselOrani(g) ?? 9 };
    })
    .filter((x) => x.q >= 1 && x.k < 1);
  const dikler = tumu.filter((x) => x.o <= DIKEY_ORAN);
  const adaylar = dikler.length ? dikler : tumu;
  if (adaylar.length) {
    const sinirda = adaylar.filter((x) => x.k <= KIRPMA_SINIRI);
    const l = sinirda.length ? sinirda : adaylar;
    const enCok = Math.max(...l.map((x) => x.e.sl || 0));
    // eşit puanda kaliteSirasi'ndaki sıra (önce kaliteli, sonra en bilinen) kalır
    return l.reduce((a, b) => (gununPuani(b, enCok) > gununPuani(a, enCok) ? b : a)).e;
  }
  const dikey = eserler.filter((e) => {
    const g = secilenGorsel(e, kotuler());
    return g && e.pekistirme !== false && (gorselOrani(g) ?? 9) <= DIKEY_ORAN;
  });
  return enBilinen(dikey) || enBilinen(eserler);
}
const KIRPMA_SINIRI = 0.6;
const KALITE_PUANI = { 3: 1, 2: 0.55, 1: 0.2 }; // en büyük kopya / 1280 px kopya / yalnız uzak adres (gorselKalitesi)
// Adaylar artık yalnız dikey tablolar (gununEseri); aralarında Emre'nin sırası: "yüksek kalite en önemli, sonra
// popülerlik". Çözünürlük (ağırlığı 4: ekranı kaplayan tabloda bulanıklık en çok göze batar), bilinirlik (ağırlığı 2;
// Wikidata'da maddesi olan dil sayısı, sanatçının en bilinenine oranla, logaritmik: 70 dil ile 140 dil arasındaki fark
// 0 ile 10 dil arasındakinden azdır) ve ekrana oturuş (ağırlığı 1; kırpılmayan 1, sınırda kırpılan 0: dikeyler arasında
// yalnız denk adayları ayırır). 144 sanatçının 143'ünde en büyük kopyalı eser; 40'ında en bilinen eser (Leonardo'da Mona
// Lisa, Vermeer'de İnci Küpeli Kız, Munch'ta Çığlık, Gainsborough'da Mavi Çocuk, David'de Marat'nın Ölümü).
// Önceki denemeler (KARARLAR, İş 100): 2/1/1, 2/2/0,7, 2,5/7/0,2 (oturuş ağır basınca kalite düşüyordu: 131/144).
const AGIRLIK = { kalite: 4, oturus: 1, bilinirlik: 2 };
export function gununPuani({ e, q, k }, enCok) {
  const bilinirlik = enCok > 0 ? Math.log1p(e.sl || 0) / Math.log1p(enCok) : 0;
  return AGIRLIK.kalite * (KALITE_PUANI[q] || 0) + AGIRLIK.oturus * Math.max(0, 1 - k / KIRPMA_SINIRI) + AGIRLIK.bilinirlik * bilinirlik;
}
// tablonun ekranı kaplarken kırpılan payı (0 hiç, 1 bilinmiyor)
// Seçim her zaman telefon ekranına (iPhone 13, 390×844) göre: geniş pencerede (Mac) yatay tablolar az kırpılıyor sayılıp
// seçiliyordu; böylece günün tablosu her cihazda aynı ve dikey
const EKRAN_ORANI = 390 / 844;
function ekranKirpmasi(g) {
  const o = g && gorselOrani(g);
  if (!o) return 1;
  return o > EKRAN_ORANI ? 1 - EKRAN_ORANI / o : 1 - o / EKRAN_ORANI;
}

// İş 82: eserin görsel kalitesi: 3 en büyük kopyası (4096 px) var; 2 uygulamayla gelen 1280 px kopyası var; 1 yalnız
// Wikimedia/müze adresi; 0 düşük kaliteli (kalite puanı 20'nin altında: salon fotoğrafı, küçük ya da bulanık görsel)
// ya da soru için uygun değil (sergi salonu, ayrıntı); -1 görseli yok
export function gorselKalitesi(e) {
  const g = secilenGorsel(e, kotuler()) || (e.gorseller && e.gorseller[0]);
  if (!g) return -1;
  if (e.pekistirme === false || (g.p ?? 50) < 20) return 0;
  return devasaUrl(g) ? 3 : yerelUrl(g) ? 2 : 1;
}
// Günün sanatçısı bölümünde eserler: önce kaliteli olanlar (kendi içinde en bilinen önce); düşük kaliteliler en az üç
// iyi eser varken hiç gösterilmez, yoksa sona
export function kaliteSirasi(eserler) {
  const sirali = bilinirlikSirasi(eserler)
    .map((e, i) => ({ e, i, k: gorselKalitesi(e) }))
    .filter((x) => x.k >= 0)
    .sort((a, b) => b.k - a.k || a.i - b.i);
  const iyi = sirali.filter((x) => x.k >= 1);
  return (iyi.length >= 3 ? iyi : sirali).map((x) => x.e);
}

// Günün sanatçısı: her gün hesapla seçilir; ana sayfadaki "başka sanatçı" düğmesiyle o gün için değiştirilebilir
// (ilerleme.gununDegisim = { tarih, id }; ertesi gün kendiliğinden hesaplanana döner)
export function gununId() {
  const havuz = gununHavuzu();
  const o = d.ilerleme && d.ilerleme.gununDegisim;
  if (o && o.tarih === bugun() && havuz.includes(o.id)) return o.id;
  return gununSanatcisi(havuz, bugun());
}

// Sanatçıyı temsil eden eser: uygun görseli olanlar arasında Wikidata site bağlantısı en çok olan.
// Hiçbiri uygun değilse (ör. yalnızca sergi salonu fotoğrafları) null — temsilî görsel gösterilmez.
export function enBilinen(eserler) {
  const uygun = eserler.filter((e) => temsilOlabilir(e) && secilenGorsel(e, kotuler()) && e.pekistirme !== false);
  if (!uygun.length) return null;
  return uygun.reduce((en, e) => ((e.sl || 0) > (en.sl || 0) ? e : en), uygun[0]);
}

export function bilinirlikSirasi(eserler) {
  return eserler
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (b.e.sl || 0) - (a.e.sl || 0) || a.i - b.i)
    .map((x) => x.e);
}

// Ekranın olay dinleyicileri; app.js özgün sırayla bir kez bağlar
// İlerleme kaydedilemiyorsa (js/depo.js) kullanıcı bir kez uyarılır: sessizce kaybolmasın
const KAYIT_UYARISI = {
  kilitli: ['İlerlemen bu açılışta okunamadı; üzerine yazılmasın diye kaydetme durdu. Uygulamayı yeniden aç.', 'Yenile', () => location.reload()],
  yazilamadi: ['İlerleme telefona kaydedilemedi (yer yok ya da depo kapalı). Ayarlar’dan yedek al.', 'Ayarlar', () => (location.hash = '#/ayarlar')],
};
let kayitUyarildi = false;

export function olaylariBagla() {
  window.addEventListener('atlas-kayit-sorunu', (e) => {
    const u = KAYIT_UYARISI[e.detail];
    if (!u || kayitUyarildi) return;
    kayitUyarildi = true;
    bildir(u[0], { eylem: { ad: u[1], fn: u[2] }, sure: 0 });
  });
  ekran.addEventListener('click', (e) => {
    const g = e.target.closest('[data-geri]');
    if (g) {
      e.preventDefault();
      geri(g.getAttribute('data-geri'));
    }
  });

  // Görsel yüklenince görünür olur (çerçevede yer tutan kutu kalkar)
  document.addEventListener(
    'load',
    (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.target.classList.remove('kirik');
        // İş 74: çizimden hemen sonra yüklenen (önbellekteki) görsel belirme geçişi olmadan görünür: geri dönülen
        // sayfa baştan yükleniyormuş gibi tek tek belirmesin
        if (performance.now() - sonCizim < 150) e.target.classList.add('aninda');
        e.target.classList.add('yuklendi');
        // İş 80: ekranda gerçek pikselinden büyük gösteriliyorsa bir üst kopyası. Yerleşim oturduktan sonra ve giriş
        // animasyonları (küçükten büyüyen kartlar) bittikten sonra bir daha bakılır
        const img = e.target;
        requestAnimationFrame(() => keskinlestir(img));
        setTimeout(() => keskinlestir(img), 900);
      }
    },
    true,
  );

  // Küçük görsel yüklenemezse (ör. çevrimdışı) büyük boyutu dene
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target;
      if (!img || img.tagName !== 'IMG') return;
      // Hata gövdesi (429/403) önbelleğe girmiş olabilir: service worker'dan sildir
      if (img.currentSrc || img.src) navigator.serviceWorker?.controller?.postMessage({ tip: 'resim-sil', url: img.currentSrc || img.src });
      if (img.dataset.yedek && img.src !== img.dataset.yedek) {
        const y = img.dataset.yedek;
        delete img.dataset.yedek;
        img.src = y;
      } else img.classList.add('kirik'); // kırık görsel simgesi görünmesin
    },
    true,
  );
}
