// Çalış · Ders düzeni (1.79.0): her akım bir ders, üç adım: Gör → Öğren → Ayırt et; sonra "Haritaya geç".
// Bu dosya ekranlar: Çalış'ın girişi (bugünün dersi, günlük tekrar, dersler, başka turlar), ders sayfası ve adımlar.
// İş 191: Sına adımı kalktı; dönemin sınavı haritadaki duraklardır ve duraklar ders bitince açılır (js/bolum.js).
// Kayıt: js/ders.js; içerik seçimi: js/dersIcerik.js.
// Tasarım: https://claude.ai/artifact/VFJEDsgn6e7278NmuBgsYF
//
// Doğruluk: bu dosya yeni olgu yazmaz. Gör'ün metinleri data/yuruyus.json'dan, Öğren'in maddeleri ve cümleleri
// data/ders_kaynaklari.json'dan (yalnız doğrulanmışlar; seçim js/dersIcerik.js), Ayırt et'in madde listeleri iki akımın
// "Nasıl tanınır?" maddelerinden gelir. Eserler sanatçının doğrulanmış eser listesinden bulunur (sanatciEserleri).
import { kacis, bulunmaEki } from '../yardimci.js';
import { akimDurumlari } from '../kilit.js';
import { sanatciEserleri, eserBaslik } from '../eserler.js';
import { gorselUrl, gorselYedek, secilenGorsel, yuruyusAdresleri } from '../gorsel.js';
import { goruntuleyiciAc } from '../goruntuleyici.js';
import { gezin, hareketAz } from '../gecis.js';
import { kameraYolu, kameraKareleri, donusum, donusumOku, gorusAlani, durusa } from '../kamera.js';
import { ikon, roma } from '../tasarim.js';
import { bilinenAd } from '../adlar.js';
import { turAltYazisi } from '../oturum.js';
import { akimKarsilastirmaAdresi } from '../akim.js';
import { DERS_ADIMLARI, ADIM_ADLARI, dersKaydi, adimIsle, dersDurumu, bugununDersi } from '../ders.js';
import { dersBul, gorPlani, ogrenPlani, ayirtPlani, dersAdimlari, eserEslestir, adimOrani, kalinanYer, dersHali } from '../dersIcerik.js';
import { kilitMetni } from '../bolum.js';
import {
  d,
  ekran,
  ciz,
  ust,
  islenen,
  acikListe,
  bugun,
  kaydet,
  kotuler,
  jsonGetir,
  cizimNo,
  guncelMi,
  kucukGorsel,
  odakliGorsel,
  kucukKareleriDoldur,
  enBilinen,
  notuIcin,
  gorselTercihi,
  yuruyusEserAdi,
  hataGoster,
  ekranRengi,
  akimRenk,
  sayfaZemini,
  akiminDonemi,
  simdikiDonem,
  denemeIsareti,
} from './ortak.js';
import { turBilgisi } from './bugun.js';
import { durumlar as bolumDurumu, bolumler as tumBolumler } from './harita.js';
import { devamKarti, devamResmiDoldur, hatalarBilgisi } from './pekistir.js';
import { bolumTuruSayisi } from './soruTurlari.js';
import { karsilastirSecimi } from './gozat.js';
import { gelecekYuk } from '../gecmis.js';
import {
  turDakikasi,
  dersKalanDakika,
  devamAltYazisi as kalanAltYazisi,
  oturumDakikasi,
  ritim,
  haftaAraligi,
  ritimSatiri,
  yarinYazisi,
  ritimNotu,
  boncukCapi,
  yolAltYazisi,
  kilitliAltYazisi,
  yolOzeti,
  akimYayi,
} from '../calisOturumu.js';
import { dersKaynagi, dersAdresi } from './dersVerisi.js';

export { dersKaynagi };

// ---------- veri ----------
const yuruyus = () => d.yuruyus || {};
const kisaAd = (id) => {
  const s = d.harita.get(id);
  return s ? bilinenAd(s.ad, d.kisaAdlar[id]) : '';
};
const eserYili = (e) => (e && e.tarih ? String(e.tarih) : '');

// Kaynaktaki eser kaydı → uygulamanın eser nesnesi (sanatçının doğrulanmış listesinden); bulunamazsa null
async function eseriBul(ref) {
  const sid = ref.sanatci;
  const s = d.harita.get(sid);
  if (!s) return null;
  const liste = await sanatciEserleri(s).catch(() => []);
  return eserEslestir(liste, sid, ref);
}
// Listedeki ilk bulunabilen eser (Ayırt et: birinci eser, olmazsa yedekleri)
async function ilkEser(liste) {
  for (const r of liste || []) {
    const e = await eseriBul(r);
    if (e) return { e, sid: r.sanatci };
  }
  return null;
}

// Dersin bütün hesabı: adımları, planları, kaydı ve durumu
function dersBilgisi(kaynak, akim) {
  const ders = dersBul(kaynak, akim);
  if (!ders) return null;
  const adimlar = dersAdimlari(ders, yuruyus());
  const gor = gorPlani(ders, yuruyus());
  const ogren = ogrenPlani(ders);
  const gorunur = new Set(d.akimlar.map((a) => a.ad));
  const acikAkimlar = new Set(
    akimDurumlari(d.akimlar, d.sanatcilar, islenen())
      .filter((a) => a.acik)
      .map((a) => a.ad),
  );
  const maddeler = (ad) => ((dersBul(kaynak, ad) || {}).ogren || []).map((m) => m.madde);
  const ayirt = ayirtPlani(ders, { gorunur, acik: acikAkimlar, maddeler });
  const acik = acikListe().filter((s) => s.akim === akim);
  const kayit = dersKaydi(d.ilerleme, akim);
  const durum = dersDurumu(kayit, adimlar);
  return { ders, akim, adimlar, gor, ogren, ayirt, acik, kayit, durum };
}

// İş 191 · dersin sonu: dönemin harita durakları. Dönen: { durak: duraklarının sayısı, kilit: ilk
// durak kapalıysa nedeni (ders bittiyse kurs ya da önceki dönem) }
function haritaBilgisi(b) {
  const l = bolumDurumu().durumlar.filter((x) => x.akim === b.akim);
  const ilk = l[0];
  return { durak: l.length, kilit: ilk && !ilk.acik && b.durum.bitti ? kilitMetni(ilk, tumBolumler()) : '' };
}

// Bir adımın toplamı ve görülen sayısı (halkadaki "3/7")
function adimSayisi(b, adim) {
  const i = b.kayit[adim].i;
  const toplam = adim === 'gor' ? b.gor.toplam : adim === 'ogren' ? b.ogren.length : b.ayirt.length;
  const gorulen = Math.round(i * toplam);
  return { toplam, gorulen, yazi: i > 0 && toplam ? `${gorulen}/${toplam}` : '' };
}

const adimAciklamasi = (b, adim) =>
  adim === 'gor'
    ? `${b.gor.eserler.length} eserde ${b.gor.toplam} ayrıntı`
    : adim === 'ogren'
      ? `Nasıl tanınır? ${b.ogren.length} özellik`
      : `Komşu dönemlerle ${b.ayirt.length} ikili`;

// Üç (ya da iki) ince çizgi: dersler listesinde ve adım ekranlarının başında
function adimCizgileri(b, simdiki = null) {
  const okunus = b.durum.adimlar.map((x) => `${x.ad} ${x.bitti ? 'tamam' : x.i > 0 ? 'sürüyor' : 'bekliyor'}`).join(', ');
  return `<span class="ders-cizgiler" role="img" aria-label="${okunus}">${b.durum.adimlar
    .map((x) => `<i class="${x.bitti ? 'bitti' : ''}${x.adim === simdiki ? ' simdi' : ''}" style="--oran:${Math.round(x.i * 100)}%"></i>`)
    .join('')}</span>`;
}

// Sıradaki adımın tek cümlelik daveti (yalnız veriden: madde adı, sayılar, komşu adları)
function davet(b) {
  const a = b.durum.siradaki;
  if (!a) {
    const h = haritaBilgisi(b);
    if (h.kilit) return `Ders tamam. Haritadaki durakları: ${kacis(h.kilit)}`;
    return h.durak ? `Ders tamam. Haritada ${kacis(b.akim)} durakları seni bekliyor; sınavın orada.` : 'Ders tamam.';
  }
  if (a === 'gor') return `Önce bak: ${adimAciklamasi(b, 'gor')}.`;
  if (a === 'ogren') {
    const m = b.ogren[kalinanYer(b.kayit.ogren.i, b.ogren.length)];
    if (!m) return '';
    const n = m.kanitlar.length;
    return `Sıradaki özellik: <i>${kacis(m.madde)}</i>.${n ? ` ${n} eserde göreceksin.` : ''}`;
  }
  return `Komşularından ayır: ${b.ayirt.map((x) => kacis(x.komsu)).join(', ')}.`;
}

// Devam satırının alt yazısı: başlanmış adımda "9 / 17 ayrıntı · 3 eser", başlanmamışta adımın açıklaması
function devamAltYazisi(b, a, say) {
  if (!say || !say.yazi) return adimAciklamasi(b, a);
  const birim = a === 'gor' ? 'ayrıntı' : a === 'ogren' ? 'özellik' : 'ikili';
  return `${say.gorulen} / ${say.toplam} ${birim}${a === 'gor' ? ` · ${b.gor.eserler.length} eser` : ''}`;
}

function devamDugmesi(b, test = 'ders-devam', sahne = false) {
  // İş 191: ders bittiyse düğme haritaya götürür (Sına'nın yerine)
  if (!b.durum.siradaki && !sahne)
    return `<a class="ders-dugme dolu" href="#/harita" data-test="${test}" data-adim="harita"><span>Haritaya geç</span>${ikon('harita', 18, 1.7)}</a>`;
  const a = b.durum.siradaki || b.adimlar[0];
  const suruyor = b.kayit[a].i > 0 && !b.durum.adimlar.find((x) => x.adim === a).bitti;
  const yazi = !b.durum.siradaki ? 'Dersi yeniden aç' : suruyor ? `${ADIM_ADLARI[a]} adımına devam` : `${ADIM_ADLARI[a]} adımını aç`;
  const say = b.durum.siradaki ? adimSayisi(b, a) : null;
  // 1.89.2 (Emre tuvalde "B"yi seçti): Çalış'ta devam, bugünün dersi kartının son satırı: adımın adı, altında sayısı
  if (sahne) {
    const alt = b.durum.siradaki ? devamAltYazisi(b, a, say) : '';
    return `<a class="ders-devam-satir" href="${dersAdresi(b.akim, a)}" data-test="${test}" data-adim="${a}">
        <span class="ders-devam-yazi"><b>${yazi}</b>${alt ? `<small>${kacis(alt)}</small>` : ''}</span>
        <span class="ders-devam-ok" aria-hidden="true">${ikon('ileri', 18, 2)}</span>
      </a>`;
  }
  return `<a class="ders-dugme dolu" href="${dersAdresi(b.akim, a)}" data-test="${test}" data-adim="${a}"><span>${yazi}</span>${say && say.yazi ? `<small>${say.yazi}</small>` : ikon('ileri', 18, 1.8)}</a>`;
}

const konuAraligi = (b) => {
  const k = [...new Set(b.acik.map((s) => s.konu))].sort((x, y) => x - y);
  if (!k.length) return '';
  return k.length > 1 ? `Konu ${k[0]}–${k[k.length - 1]}` : `Konu ${k[0]}`;
};
const dersKunyesi = (b) => [`${b.acik.length} sanatçı`, konuAraligi(b)].filter(Boolean).join(' · ');

// ---------- Çalış'ın girişi ----------
// SC1 · "Bugünün oturumu" (uygulamadaki gibi: nora-sanat NoraSanat/Ekranlar/Calis/CalisAnaGorunumu.swift, Z3u;
// tasarım Neon'un "Yön 4", tasarim/calis/yon-4.html). Sıra: kenardan kenara kapak (16 sn yakınlaşma), bugünün dersi
// (akış izi ve tek dolu düğme), ince iplikle bağlı günlük tekrar, 2×7 hafıza ritmi, dönem yolu (kronolojik omurga)
// ve yolculuk ufku, en altta "Derinleşmek istersen" tepsisi. Kurallar js/calisOturumu.js'de.
const OK_SAG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
const TIK = (n = 9) => `<svg width="${n}" height="${n}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>`;
const ustYazi = (t) => `<span class="co-ust-yazi">${t}</span>`;
const bolumBasi = (ust, baslik, sag = [], id = '') =>
  `<div class="co-bolum-bas"><div class="co-bolum-sol">${ustYazi(ust)}<h2${id ? ` id="${id}"` : ''}>${baslik}</h2></div>${sag.length ? `<span class="co-sag-not">${sag.map(kacis).join('<br>')}</span>` : ''}</div>`;

function calisKapagi(b, dk) {
  const konum = konumYazisi();
  const hap =
    dk > 0 || konum
      ? `<span class="co-ozet-hap" aria-label="${[dk > 0 ? `Bugünün oturumu yaklaşık ${dk} dakika` : '', konum].filter(Boolean).join(', ')}">${dk > 0 ? `<b>~${dk} dk</b>` : ''}${dk > 0 && konum ? ' · ' : ''}<span data-test="ders-konum">${kacis(konum)}</span></span>`
      : '';
  const resim = b
    ? `<a class="co-kapak-resim" href="${dersAdresi(b.akim)}" data-test="bugunun-dersi-ac" aria-label="${kacis(b.akim)} dersini aç"><span class="ders-kapak-resim" data-ders-kapak="${kacis(b.akim)}" data-genislik="960"></span></a>`
    : '<span class="co-kapak-resim"></span>';
  return `<section class="co-kapak" aria-label="Bugünün dersi kapağı">
      ${resim}
      <header class="co-kapak-ust"><h1 tabindex="-1">Çalış</h1>${denemeIsareti()}${hap}</header>
      <button type="button" class="co-incele" hidden aria-label="Tabloyu tam ekranda incele">${ikon('buyut', 23, 1.7)}</button>
      <span class="co-fisilti" data-co-fisilti hidden><i class="nefes-nokta"></i><span></span></span>
    </section>`;
}

// Akış izi: Gör → Öğren → Ayırt et düğümleri tek hatta, sonda soluk Harita
function akisIzi(b) {
  const l = b.durum.adimlar;
  const sutun = l.length + 1;
  const sira = l.findIndex((x) => !x.bitti);
  const si = sira < 0 ? l.length : sira;
  const oran = si < l.length ? Math.min(1, Math.max(0, l[si].i)) : 0;
  // dolgu: hattın başından (ilk düğüm) sıradaki düğüme, oradan adımın ilerlemesinin yarısı kadar
  const dolu = Math.max(0, Math.min(1, (si + 0.5 * oran) / (sutun - 1)));
  const dugum = (x) => {
    const simdi = !x.bitti && x.adim === b.durum.siradaki;
    const okunus = x.bitti ? 'tamam' : simdi ? 'sırada' : 'bekliyor';
    return `<li><a class="akis-dugum ${x.bitti ? 'bitti' : simdi ? 'simdi' : ''}" href="${dersAdresi(b.akim, x.adim)}" data-test="adim-${x.adim}" aria-label="${x.ad}: ${okunus}"><span class="dugum-nokta" aria-hidden="true">${x.bitti ? TIK(17) : ikon(({ gor: 'ara', ogren: 'kitap', ayirt: 'karsilastir' })[x.adim] || 'kitap', 21, 1.6)}</span><span class="dugum-ad" aria-hidden="true">${x.ad}</span></a></li>`;
  };
  const hedef = `<span class="dugum-nokta" aria-hidden="true">${ikon(b.durum.bitti ? 'harita' : 'kilit', 19, 1.6)}</span><span class="dugum-ad">Harita</span>`;
  const harita = b.durum.bitti
    ? `<li><a class="akis-dugum ufuk simdi" href="#/harita" data-test="adim-harita" aria-label="Haritaya geç">${hedef}</a></li>`
    : `<li><span class="akis-dugum ufuk kapali" data-test="adim-harita" aria-label="Harita: ders bitince açılır">${hedef}</span></li>`;
  return `<ol class="akis-izi" aria-label="Dersin adımları" style="--n:${sutun};--dolu:${(dolu * 100).toFixed(1)}%"><li class="akis-hat" aria-hidden="true"><span></span></li>${l.map(dugum).join('')}${harita}</ol>`;
}

function bugununOturumu(b, dk) {
  const a = b.durum.siradaki || b.adimlar[0];
  const suruyor = b.kayit[a].i > 0 && !b.durum.adimlar.find((x) => x.adim === a).bitti;
  const baslik = !b.durum.siradaki ? 'Dersi yeniden aç' : suruyor ? `${ADIM_ADLARI[a]} adımına devam` : `${ADIM_ADLARI[a]} adımını aç`;
  const alt = kalanAltYazisi(b, b.durum.siradaki ? adimAciklamasi(b, a) : '');
  const kunye = dersKunyesi(b);
  return `<section class="co-oturum" data-test="bugunun-dersi" data-akim="${kacis(b.akim)}" aria-label="Bugünün dersi">
      <div class="co-oturum-bas">${ustYazi(dk > 0 ? `Bugünün dersi · ~${dk} dk` : 'Bugünün dersi')}${kunye ? `<span class="co-kunye">${kacis(kunye)}</span>` : ''}</div>
      <h2 class="co-oturum-baslik"><a href="${dersAdresi(b.akim)}">${kacis(b.akim)}</a></h2>
      ${akisIzi(b)}
      ${b.durum.siradaki === 'gor' ? '' : `<p class="co-davet">${davet(b)}</p>`}
      <a class="co-asil-dugme" href="${dersAdresi(b.akim, a)}" data-test="ders-devam" data-adim="${a}">
        <span class="co-asil-sol"><b>${baslik}</b>${alt ? `<span>${kacis(alt)}</span>` : ''}</span>${OK_SAG}
      </a>
    </section>`;
}

const tumuBittiKarti = () =>
  `<section class="co-oturum bitti" data-test="bugunun-dersi" data-akim="">${ustYazi('Bugünün dersi')}<p class="co-davet">Açık derslerin hepsi tamam. Aşağıdan istediğini yeniden açabilir ya da günlük tekrarı yapabilirsin.</p></section>`;

// Günlük tekrar durağı: solda açık derslerin kapaklarından küçük deste, altta tekrar/pekiştirme/yeni oranı
function tekrarDuragi(tur, dersler) {
  const deste = dersler
    .slice(0, 3)
    .map((x) => `<span data-ders-kapak="${kacis(x.akim)}" data-genislik="320"></span>`)
    .join('');
  const pek = tur.zayif + tur.diger;
  const parca = [
    ['var(--pirinc)', tur.tekrar],
    ['var(--ink-3)', pek],
    ['var(--right)', tur.yeni],
  ].filter(([, n]) => n);
  return `<a class="co-tekrar" href="#/pekistir/karisik" data-test="karisik-dugme" aria-label="Günlük tekrar: ${tur.toplam} kart, başlat">
      ${deste ? `<span class="co-deste" aria-hidden="true">${deste}</span>` : ''}
      <span class="co-tekrar-govde">
        <span class="co-tekrar-bas">${ustYazi('Günlük tekrar')}<span class="co-tekrar-sayi"><b data-test="tur-sayi">${tur.toplam}</b> <small>kart</small></span></span>
        <span class="co-tekrar-alt">${tur.toplam ? `Yaklaşık ${turDakikasi(tur.toplam)} dk<br>` : ''}<span data-test="tur-alt">${kacis(turAltYazisi(tur))}</span></span>
        ${tur.toplam && parca.length ? `<span class="co-karisim" aria-hidden="true">${parca.map(([r, n]) => `<i style="flex-grow:${n};background:${r}"></i>`).join('')}</span>` : ''}
      </span>
      <span class="co-cam-ok" aria-hidden="true">${OK_SAG}</span>
    </a>`;
}

// Hafıza ritmi: önümüzdeki 14 gün, iki satır (bu hafta / gelecek hafta); günün incisi kart sayısıyla büyür
function hafizaRitmi() {
  const b = bugun();
  const gunluk = gelecekYuk(d.ilerleme.skorlar, acikListe().map((s) => s.id), b, 14);
  const toplam = gunluk.reduce((t, n) => t + n, 0);
  const gunler = ritim(gunluk, b);
  const en = Math.max(0, ...gunluk);
  const hucre = (g) => {
    const cap = boncukCapi(g.n, en);
    const sinif = ['co-gun', g.sira === 0 ? 'bugun' : '', g.dinlenme ? 'dinlenme' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="${sinif}" data-gun="${g.sira}" aria-pressed="${g.sira === 0}" aria-label="${g.ad}: ${g.n ? `${g.n} kart` : 'dinlenme günü'}">
        <span class="co-gun-harf">${g.harf}</span><span class="co-inci-alan"><span class="co-inci" style="width:${cap}px;height:${cap}px">${g.n || ''}</span></span><span class="co-gun-no">${g.gun}</span>
      </button>`;
  };
  // kart sayısını izleyen ince ritim eğrisi (0–100 genişlikte; çizgi kalınlığı ölçekten bağımsız)
  const dalga = (l) => {
    if (l.length < 2) return '';
    const ust = Math.max(1, en);
    const p = l.map((g, i) => [(i / (l.length - 1)) * 100, 30 - (g.n / ust) * 24]);
    let yol = `M${p[0][0]} ${p[0][1].toFixed(1)}`;
    for (let k = 1; k < p.length; k++) {
      const mx = ((p[k - 1][0] + p[k][0]) / 2).toFixed(2);
      yol += ` C${mx} ${p[k - 1][1].toFixed(1)} ${mx} ${p[k][1].toFixed(1)} ${p[k][0].toFixed(2)} ${p[k][1].toFixed(1)}`;
    }
    return `<svg class="co-dalga" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><path d="${yol}"/></svg>`;
  };
  const hafta = (ad, l) =>
    `<div class="co-hafta"><div class="co-hafta-etiket"><span>${ad}</span><span>${haftaAraligi(l)}</span></div><div class="co-hafta-izgara">${dalga(l)}${l.map(hucre).join('')}</div></div>`;
  const ilk = ritimSatiri(gunler[0]);
  const ozet = toplam ? `Bugün ${gunluk[0]} · yarın ${gunluk[1] || 0} · 14 günde ${toplam} sanatçı` : 'Tekrarı gelen sanatçı yok';
  return `<section class="co-bolum" data-test="yuk" aria-labelledby="co-ritim-baslik">
      ${bolumBasi('Önümüzdeki 14 gün', 'Hafıza ritmin', toplam ? ritimNotu(gunluk) : ['Tekrarı gelen sanatçı yok'], 'co-ritim-baslik')}
      <div class="co-ritim" role="group" aria-label="Önümüzdeki 14 günün vadeli kart sayısı. ${ozet}">
        ${hafta('Bu hafta', gunler.slice(0, 7))}
        ${hafta('Gelecek hafta', gunler.slice(7, 14))}
        <div class="co-ritim-alt">
          <p class="co-ritim-secim" data-co-secim aria-live="polite"><b>${kacis(ilk.vurgu)}</b>${kacis(ilk.metin)}</p>
          <p class="co-yarin"><span>Yarın seni bekleyen</span><strong>${kacis(yarinYazisi(gunluk))}</strong></p>
        </div>
      </div>
    </section>`;
}
function ritimSecimi() {
  const kutu = ekran.querySelector('.co-ritim');
  if (!kutu) return;
  const gunler = ritim(gelecekYuk(d.ilerleme.skorlar, acikListe().map((s) => s.id), bugun(), 14), bugun());
  kutu.addEventListener('click', (e) => {
    const h = e.target.closest('[data-gun]');
    if (!h) return;
    for (const x of kutu.querySelectorAll('[data-gun]')) x.setAttribute('aria-pressed', String(x === h));
    const s = ritimSatiri(gunler[Number(h.dataset.gun)]);
    kutu.querySelector('[data-co-secim]').innerHTML = `<b>${kacis(s.vurgu)}</b>${kacis(s.metin)}`;
  });
}

// Dönem yolu: dersler tek dikey zaman çizgisinde; biten yeşil mühür, bugünkü pirinç halka, en altta kilitli ilk ders
const YOL_RENK = { bitti: 'var(--right)', bugun: 'var(--pirinc)', sirada: 'var(--border)', kilitli: 'color-mix(in srgb, var(--ink) 10%, transparent)' };
const HAL_AD = { bitti: 'Bitti', suruyor: 'Sürüyor', sirada: 'Sırada' };
function miniCizgiler(b) {
  return `<span class="co-mini-cizgi" aria-hidden="true">${b.durum.adimlar
    .map((x) => `<i class="${x.bitti ? 'bitti' : ''}"${!x.bitti && x.i > 0 ? ` style="--oran:${Math.round(Math.min(1, Math.max(0.06, x.i)) * 100)}%"` : ''}></i>`)
    .join('')}</span>`;
}
function donemYolu(aciklar, kilitliler, bugunku, kaynak) {
  const haller = aciklar.map((b) => (b.durum.bitti ? 'bitti' : b.akim === bugunku ? 'bugun' : 'sirada'));
  const ilkKilitli = kilitliler[0];
  if (ilkKilitli) haller.push('kilitli');
  const cizgi = (i) => `--ust:${i > 0 ? YOL_RENK[haller[i]] : 'transparent'};--alt:${i + 1 < haller.length ? YOL_RENK[haller[i + 1]] : 'transparent'}`;
  const muhur = (hal) => `<span class="co-muhur" aria-hidden="true">${hal === 'bitti' ? TIK() : hal === 'kilitli' ? ikon('kilit', 9, 2) : ''}</span>`;
  const satir = (b, i) => {
    const hal = haller[i];
    const dh = dersHali(b.durum);
    return `<li class="co-yol-oge ${hal}" style="${cizgi(i)}">${muhur(hal)}<a class="co-yol-satir ders-satir ${dh}" href="${dersAdresi(b.akim)}" data-test="ders-satir" data-akim="${kacis(b.akim)}">
        <span class="co-yol-orta"><span class="co-yol-ust"><b>${kacis(b.akim)}</b><span class="co-yol-etiket">${hal === 'bugun' ? 'Bugün' : HAL_AD[dh]}</span></span>
          <span class="co-yol-alt"><span>${kacis(yolAltYazisi(b))}</span>${hal === 'bitti' ? '' : miniCizgiler(b)}</span></span>
        <span class="co-pul" data-ders-kapak="${kacis(b.akim)}" data-genislik="160" aria-hidden="true"></span>
      </a></li>`;
  };
  const kilit = ilkKilitli
    ? `<li class="co-yol-oge kilitli" style="${cizgi(haller.length - 1)}">${muhur('kilitli')}<div class="co-yol-satir" data-test="ders-kilitli"><span class="co-yol-orta"><b>${kacis(ilkKilitli.ad)}</b><span class="co-yol-alt">${kacis(kilitliAltYazisi(ilkKilitli, [...islenen()]))}</span></span></div></li>`
    : '';
  const yay = akimYayi(aciklar.map((b) => b.akim), kilitliler.map((a) => a.ad), bugunku);
  const liste = aciklar.length
    ? `<ol class="co-yol" data-test="ders-liste">${aciklar.map(satir).join('')}${kilit}</ol>${kilitliler.length > 1 ? `<p class="co-kalan">${kilitliler.length - 1} ders daha, konular işlendikçe açılacak.</p>` : ''}`
    : `<p class="co-kalan" data-test="ders-yok">${kaynak ? 'Açık dönemlerin dersi henüz yok.' : 'Dersler yüklenemedi; bağlantı gelince yeniden dene.'}</p>`;
  return `<section class="co-bolum" aria-labelledby="co-yol-baslik">
      ${bolumBasi(`Dersler · ${aciklar.length} açık`, 'Dönem yolun', aciklar.length ? [yolOzeti(aciklar.map((b) => dersHali(b.durum)))] : [], 'co-yol-baslik')}
      ${liste}
      <a class="co-ufuk" href="#/harita" data-test="calis-yolculuk">
        <span class="co-ufuk-ust"><span class="co-ufuk-yazi"><b>Bir sonraki durağın seni bekliyor.</b><span>Yolculuğunu haritada gör · ders bitince sınav açılır</span></span>${ikon('ileri', 18, 1.7)}</span>
        ${yay ? akimYayiSvg(yay) : ''}
      </a>
    </section>`;
}
// Önceki → bugünkü → sonraki akım yayı (314 × 36)
function akimYayiSvg(y) {
  return `<span class="co-yay" aria-hidden="true"><svg viewBox="0 0 314 24" preserveAspectRatio="none" fill="none">
      ${y.sonraki ? '<path d="M157 12 C 206 -2, 242 24, 296 10" stroke="var(--border)" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>' : ''}
      ${y.onceki ? '<path d="M18 12 C 72 -2, 108 26, 157 12" stroke="var(--right)" stroke-width="1.6" vector-effect="non-scaling-stroke"/>' : ''}
    </svg>${y.onceki ? '<i class="co-yay-nokta onceki"></i>' : ''}<i class="co-yay-nokta bugun"></i>${y.sonraki ? `<i class="co-yay-nokta sonraki${y.sonrakiKilitli ? ' kilitli' : ''}"></i>` : ''}
    <span class="co-yay-adlar"><span>${kacis(y.onceki || '')}</span><b>${kacis(y.bugunku)}</b><span>${kacis(y.sonraki || '')}</span></span></span>`;
}

// Derinleşmek istersen: Hatalarım şeridi ve 2×2 tepsi (Döneme göre, Bölüm turu, Konu turu, Karşılaştır)
function baskaTurlar() {
  const h = hatalarBilgisi();
  const nb = bolumTuruSayisi();
  const kars = karsilastirSecimi();
  const kart = (href, test, ust, baslik, alt, ek = '') =>
    `<a class="co-tepsi-kart" href="${href}" data-test="${test}"${ek}><span class="co-tepsi-ust" aria-hidden="true">${ust}</span><span class="co-tepsi-alt"><b>${baslik}</b><span>${alt}</span></span></a>`;
  const svg = (ic) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>`;
  const hatalar = h.idler.length
    ? `<a class="co-hatalar" href="#/pekistir/hatalar" data-test="hatalar-satir"><span class="co-hatalar-sayi" aria-hidden="true">${h.idler.length}</span><span class="co-hatalar-yazi"><b>Hatalarım</b><span>~${turDakikasi(h.idler.length)} dk · ${[`${h.hatalilar.length} sanatçı`, h.ikililer.length ? `${h.ikililer.length} karıştırılan ikili` : ''].filter(Boolean).join(' · ')} · son 7 gün</span></span>${ikon('ileri', 18, 1.7)}</a>`
    : '';
  return `<section class="co-bolum" data-test="ek-turlar" aria-labelledby="co-turlar-baslik">
      ${bolumBasi('Başka turlar', 'Derinleşmek istersen', ['Aynı eserlere', 'farklı sorularla'], 'co-turlar-baslik')}
      ${hatalar}
      <div class="co-tepsi tur-izgara">
        ${kart('#/pekistir/donem', 'donem-turu', svg('<path d="M5.5 4.5h13M7 4.5V7h10V4.5M9 7v10M12 7v10M15 7v10M7 19.5V17h10v2.5M5.5 19.5h13"/>'), 'Döneme göre', 'Salon salon çalış', ' data-salonlara')}
        ${nb ? kart('#/pekistir/bolum', 'bolum-turu', `<span class="sayi">${nb}</span>`, 'Bölüm turu', 'Hangi bölümde?') : ''}
        ${kart('#/pekistir/ikonografi', 'konu-turu', svg('<rect x="5" y="3" width="14" height="18" rx="1.5"/><circle cx="12" cy="10" r="2.3"/><path d="M8 18c.6-2.2 2.2-3.3 4-3.3s3.4 1.1 4 3.3"/>'), 'Konu turu', 'İncil, mitoloji, tarih')}
        ${kars ? kart(kars.href, 'gz-karsilastir', ikon('karsilastir', 18, 1.6), 'Karşılaştır', kars.alt) : ''}
      </div>
    </section>`;
}
// "Konu 11'desin": en son işlenen konu
function konumYazisi() {
  const k = [...islenen()];
  if (!k.length) return '';
  const ek = bulunmaEki(Math.max(...k));
  return `Konu ${ek}${/[aı]$/.test(ek) ? 'sın' : 'sin'}`;
}

// Haritanın beklediği ders: durağı yalnız dersi yüzünden kapalı olan dönem (İş 191); yoksa "Buradasın" durağının dönemi
function yolculukAkimi() {
  const y = bolumDurumu();
  const bekleyen = y.durumlar.find((z) => z.neden && z.neden.tur === 'ders');
  if (bekleyen) return bekleyen.akim;
  const x = y.simdiki && y.durumlar.find((z) => z.id === y.simdiki);
  return x ? x.akim : null;
}

export async function dersMenusu() {
  const no = cizimNo();
  const kaynak = await dersKaynagi();
  if (!guncelMi(no)) return;
  const akimlar = akimDurumlari(d.akimlar, d.sanatcilar, islenen());
  const sirali = akimlar.filter((a) => dersBul(kaynak, a.ad));
  const aciklar = sirali.filter((a) => a.acik).map((a) => dersBilgisi(kaynak, a.ad));
  const kilitliler = sirali.filter((a) => !a.acik);
  const bugunku = bugununDersi({
    acikAkimlar: aciklar.map((b) => b.akim),
    ilerleme: d.ilerleme,
    yolculukAkimi: yolculukAkimi(),
    adimlar: (ad) => aciklar.find((b) => b.akim === ad).adimlar,
  });
  const b = aciklar.find((x) => x.akim === bugunku);
  // kapak: bugünün dersinin; ders yoksa (hepsi bitti) ilk açık dersin
  const kapakDersi = b || aciklar[0] || null;
  const tur = turBilgisi('karisik');
  const acikVar = acikListe().length > 0;
  const dersDk = b ? dersKalanDakika(b) : 0;
  const oturumDk = acikVar ? oturumDakikasi(dersDk, tur.toplam) : 0;
  const zemin = sayfaZemini(kapakDersi ? akiminDonemi(kapakDersi.akim) : simdikiDonem());
  if (!acikVar) {
    ciz(`${zemin}<div class="co-ekran">${calisKapagi(null, 0)}<div class="co-ic">${devamKarti()}<div class="bos-kutu"><p>Henüz açık sanatçı yok.</p><p class="kucuk ikincil"><a href="#/ilerleme">Ben</a> sayfasında işlediğin konuları işaretle.</p></div></div></div>`);
    calisCubugu();
    return devamResmiDoldur();
  }
  ciz(`${zemin}<div class="co-ekran" data-test="calis-atolye">
      ${calisKapagi(kapakDersi, oturumDk)}
      <div class="co-ic">
        ${devamKarti()}
        <div class="co-masa">
          <div class="co-dersler">
            ${b ? bugununOturumu(b, dersDk) : aciklar.length ? tumuBittiKarti() : ''}
            ${donemYolu(aciklar, kilitliler, bugunku, kaynak)}
          </div>
          <div class="co-plan">
            ${tekrarDuragi(tur, aciklar)}
            ${hafizaRitmi()}
            ${baskaTurlar()}
          </div>
        </div>
      </div>
    </div>`);
  ritimSecimi();
  calisCubugu();
  kapaklariDoldur(kaynak);
  kucukKareleriDoldur();
  devamResmiDoldur();
}

// İş 189: başlık ekrandan çıkınca üstte cam çubuk ("Çalış"); başyapıt sayfasındakiyle aynı (.bsy-cubuk)
function calisCubugu() {
  const h1 = ekran.querySelector('.co-kapak-ust h1');
  if (!h1 || !('IntersectionObserver' in window)) return;
  ekran.insertAdjacentHTML('beforeend', '<div class="bsy-cubuk calis-cubuk" data-calis-cubuk aria-hidden="true"><span></span><b>Çalış</b><span></span></div>');
  const cubuk = ekran.querySelector('[data-calis-cubuk]');
  const goz = new IntersectionObserver(([g]) => {
    if (!cubuk.isConnected) return goz.disconnect();
    cubuk.classList.toggle('acik', !g.isIntersecting && g.boundingClientRect.top < 0);
  });
  goz.observe(h1);
}
// [data-ders-kapak="<akım>"]: dersin temsilci eseri (Ayırt et için elle seçilen birinci eser); olmazsa açık ilk sanatçının
// en bilinen eseri
function kapaklariDoldur(kaynak) {
  const buyukKapak = ekran.querySelector('[data-ders-kapak][data-genislik="960"]');
  for (const el of ekran.querySelectorAll('[data-ders-kapak]')) {
    const ders = dersBul(kaynak, el.dataset.dersKapak);
    if (!ders) continue;
    const genislik = Number(el.dataset.genislik) || 400;
    const adaylar = (ders.ayirt[0] && ders.ayirt[0].eserler.kendi) || [];
    ilkEser(adaylar)
      .then(async (x) => {
        if (x) return x;
        const s = acikListe().find((y) => y.akim === ders.akim);
        return s ? { e: enBilinen(await sanatciEserleri(s)), sid: s.id } : null;
      })
      .then((x) => {
        const e = x && x.e;
        if (e && e.gorseller && e.gorseller.length) odakliGorsel(el, e, genislik);
        // SC1: Çalış kapağında eserin adı ve sanatçısı (nefes noktalı fısıltı)
        const kapak = el.closest('.co-kapak');
        const fisilti = kapak?.querySelector('[data-co-fisilti]');
        const incele = kapak?.querySelector('.co-incele');
        if (incele && e?.gorseller?.length) {
          incele.hidden = false;
          incele.addEventListener('click', () => goruntuleyiciAc({ eserler: [e], baslangic: 0, notu: notuIcin(x.sid), ...gorselTercihi() }));
        }
        if (e && fisilti) {
          fisilti.querySelector('span').textContent = [eserBaslik(e), kisaAd(x.sid)].filter(Boolean).join(' · ');
          fisilti.hidden = false;
        }
        // 1.80.0: dolu düğmeler dersin kapak tablosunun rengini alır (büyük kapak: Çalış'ta bugünün dersi, ders sayfası)
        if (e && el === buyukKapak) ekranRengi(e, akimRenk(ders.akim));
      })
      .catch(() => {});
  }
}

// ---------- ders sayfası ----------
async function dersiAl(akim, no) {
  const kaynak = await dersKaynagi();
  if (!guncelMi(no)) return null;
  const b = kaynak && dersBilgisi(kaynak, akim);
  if (!b) {
    ciz(`${ust(akim, '#/pekistir', { ustEtiket: 'Ders' })}<div class="bos-kutu" data-test="ders-yok"><p>${kaynak ? 'Bu dönemin dersi yok.' : 'Ders yüklenemedi; bağlantı gelince yeniden dene.'}</p><p><a class="ders-dugme" href="#/pekistir">Çalış’a dön</a></p></div>`);
    return null;
  }
  if (!b.acik.length) {
    const a = akimDurumlari(d.akimlar, d.sanatcilar, islenen()).find((x) => x.ad === akim);
    ciz(`${ust(akim, '#/pekistir', { ustEtiket: 'Ders' })}<div class="bos-kutu" data-test="ders-kilitli"><p>${a && a.acilacagiKonu ? `Bu ders Konu ${bulunmaEki(a.acilacagiKonu)} açılır.` : 'Bu ders henüz açılmadı.'}</p><p><a class="ders-dugme" href="#/pekistir">Çalış’a dön</a></p></div>`);
    return null;
  }
  return { b, kaynak };
}

export async function dersSayfasi(akim) {
  const x = await dersiAl(akim, cizimNo());
  if (!x) return;
  const { b, kaynak } = x;
  const satir = (s, i) => {
    const say = adimSayisi(b, s.adim);
    const hal = s.bitti ? 'bitti' : s.adim === b.durum.siradaki ? 'simdi' : '';
    return `<li><a class="ders-adim-satir ${hal}" href="${dersAdresi(akim, s.adim)}" data-test="ders-adim" data-adim="${s.adim}">
        <span class="ders-halka" aria-hidden="true">${s.bitti ? ikon('dogru', 16, 2.2) : i + 1}</span>
        <span class="ders-adim-yazi"><b>${s.ad}</b><span>${kacis(adimAciklamasi(b, s.adim))}</span></span>
        <span class="ders-adim-hal" data-test="adim-hal">${s.bitti ? 'Tamam' : say.yazi || ''}</span>
      </a></li>`;
  };
  ciz(`${ust(akim, '#/pekistir', { ustEtiket: 'Ders' })}
    <div class="ders-sayfa-kapak"><span class="ders-kapak-resim" data-ders-kapak="${kacis(akim)}" data-genislik="960" aria-hidden="true"></span></div>
    <p class="ders-kunye">${kacis(dersKunyesi(b))} · <a href="#/akim/${encodeURIComponent(akim)}">Dönem sayfası</a></p>
    <ol class="ders-adim-liste" data-test="ders-adimlar" data-adim-sayisi="${b.adimlar.length}">${b.durum.adimlar.map(satir).join('')}${haritaSatiri(b)}</ol>
    ${b.adimlar.includes('gor') ? '' : `<p class="ders-not" data-test="gor-yok">Bu dönemin Gör adımı henüz yazılmadı; ders iki adımla ilerler.</p>`}
    <p class="ders-davet">${davet(b)}</p>
    ${devamDugmesi(b)}
    <p class="metin-bag"><a href="#/pekistir/donem/${encodeURIComponent(akim)}">Bu dönemin tekrar turu</a></p>`);
  kapaklariDoldur(kaynak);
}

// İş 191 · Sına'nın yerinde: haritaya geçiş. Ders bitmeden kapalı; bitince dönemin durakları haritada açılır.
function haritaSatiri(b) {
  const ic = (acik, alt, hal) => `<span class="ders-halka" aria-hidden="true">${ikon(acik ? 'harita' : 'kilit', 16, 1.7)}</span>
        <span class="ders-adim-yazi"><b>Haritaya geç</b><span>${kacis(alt)}</span></span>
        <span class="ders-adim-hal">${hal}</span>`;
  if (!b.durum.bitti)
    return `<li><div class="ders-adim-satir haritaya kapali" data-test="ders-harita" data-acik="false">${ic(false, `${b.adimlar.length === 3 ? 'Üç' : 'İki'} adımı bitirince dönemin durakları açılır`, '')}</div></li>`;
  const h = haritaBilgisi(b);
  const alt = h.kilit || (h.durak ? `${h.durak} durak · sınavın orada` : 'Dönemin durakları');
  return `<li><a class="ders-adim-satir haritaya simdi" href="#/harita" data-test="ders-harita" data-acik="true">${ic(true, alt, ikon('ileri', 18, 1.6))}</a></li>`;
}

// ---------- adım ekranlarının ortak parçaları ----------
let st = null; // açık adımın durumu: { akim, adim, b, … }

function adimUst(b, adim, baslik) {
  const sira = b.adimlar.indexOf(adim) + 1;
  return `<header class="ders-ust">
      <button class="ders-geri" type="button" data-geri="${dersAdresi(b.akim)}" aria-label="Derse dön">${ikon('geri', 20, 1.8)}</button>
      <span class="ders-ust-yazi"><span class="ders-etiket">${kacis(b.akim)} dersi · ${sira}. adım</span><h1 tabindex="-1" data-test="ders-adim-baslik">${baslik}</h1></span>
      ${adimCizgileri(b, adim)}
    </header>`;
}

function ilerlemeYaz(adim, gorulen, toplam) {
  const r = adimIsle(d.ilerleme, st.akim, adim, adimOrani(gorulen, toplam), bugun());
  st.b.kayit = r.sonra;
  st.b.durum = dersDurumu(r.sonra, st.b.adimlar);
  kaydet();
  return r;
}

// Adım bitti: kısa kapanış ve sıradaki adıma geçiş (geri okunda bu adım değil ders sayfası kalsın diye yer değiştirerek)
const SON_YAZI = {
  gor: (b) => `${b.gor.eserler.length} eserde ${b.gor.toplam} ayrıntıya baktın.`,
  ogren: (b) => `${b.ogren.length} özelliğin hepsini gördün.`,
  ayirt: (b) => `${b.ayirt.length} komşu dönemle yan yana baktın.`,
};
function adimSonu(adim) {
  const b = st.b;
  const sonraki = b.durum.bitti ? null : b.adimlar.slice(b.adimlar.indexOf(adim) + 1).find((a) => !b.durum.adimlar.find((x) => x.adim === a).bitti) || b.durum.siradaki;
  const harita = b.durum.bitti ? haritaBilgisi(b) : null;
  st.bitti = true;
  ciz(
    `${adimUst(b, adim, ADIM_ADLARI[adim])}
    <div class="ders-son" data-test="ders-adim-son" data-adim="${adim}">
      <span class="ders-son-isaret" aria-hidden="true">${ikon('dogru', 26, 2)}</span>
      <h2 tabindex="-1">${ADIM_ADLARI[adim]} tamam</h2>
      <p>${kacis(SON_YAZI[adim](b))}</p>
      ${harita ? `<p data-test="ders-bitti">${kacis(harita.kilit ? `Ders tamam. Haritadaki durakları: ${harita.kilit}` : `Ders tamam. Haritada ${b.akim} durakları seni bekliyor; sınavın orada.`)}</p>` : ''}
      <div class="ders-son-dugmeler">
        ${sonraki ? `<a class="ders-dugme dolu" href="${dersAdresi(b.akim, sonraki)}" data-ders-gec data-test="ders-sonraki-adim"><span>Sıradaki adım: ${ADIM_ADLARI[sonraki]}</span>${ikon('ileri', 18, 1.8)}</a>` : ''}
        ${harita ? `<a class="ders-dugme dolu" href="#/harita" data-ders-gec data-test="ders-haritaya-gec"><span>Haritaya geç</span>${ikon('harita', 18, 1.7)}</a>` : ''}
        <a class="ders-dugme" href="${dersAdresi(b.akim)}" data-ders-gec data-test="ders-derse-don">Derse dön</a>
      </div>
    </div>`,
    'giris',
  );
  ekran.querySelector('.ders-son h2').focus({ preventScroll: true });
}

const altCubuk = (ic) => `<div class="ders-alt-cubuk">${ic}</div>`;

// ---------- 1. adım · Gör ----------
// Dersin ilk eserlerinde yürüyüş: önce eserin tamamı, sonra ayrıntıdan ayrıntıya. Kamera aynı resmin içinde kayar ve
// yakınlaşır (CSS geçişi; Hareket "Kapalı"yken anında). Sahne her temada koyu (görüntüleyici gibi).
export async function gorAdimi(akim) {
  const x = await dersiAl(akim, cizimNo());
  if (!x) return;
  const { b } = x;
  if (!b.gor.eserler.length) {
    // Gör verisi yok (Dada, Sürrealizm, Savaş sonrası figürasyon): yürüyüş uydurulmaz, adım atlanır
    ciz(`${adimUst({ ...b, adimlar: DERS_ADIMLARI }, 'gor', 'Gör')}
      <div class="ders-son" data-test="gor-yok"><h2 tabindex="-1">Gör adımı yakında</h2><p>Bu dönemin eserleri için yürüyüş henüz yazılmadı. Ders Öğren adımıyla başlar.</p>
      <div class="ders-son-dugmeler"><a class="ders-dugme dolu" href="${dersAdresi(akim, 'ogren')}" data-ders-gec><span>Öğren adımını aç</span>${ikon('ileri', 18, 1.8)}</a></div></div>`);
    return;
  }
  // kareler: her eser için önce giriş (resmin tamamı), sonra ayrıntıları
  const kareler = [];
  let sayac = 0;
  b.gor.eserler.forEach((es, ei) => {
    kareler.push({ ei, ni: -1, sira: sayac });
    es.kayit.noktalar.forEach((_, ni) => kareler.push({ ei, ni, sira: ++sayac }));
  });
  const kalinan = kalinanYer(b.kayit.gor.i, b.gor.toplam); // sıradaki ayrıntının sırası (0'dan)
  let konum = kareler.findIndex((k) => k.ni >= 0 && k.sira === kalinan + 1);
  if (konum > 0 && kareler[konum].ni === 0) konum--; // eserin ilk ayrıntısındaysa önce eserin tamamı
  st = { akim, adim: 'gor', b, kareler, konum: Math.max(0, konum), gorulen: Math.round(b.kayit.gor.i * b.gor.toplam), yuklenen: -1, boyut: null };
  ciz(`<section class="ders-gor" data-test="ders-gor">
      <div class="ders-gor-sahne" data-gor-sahne></div>
      <span class="ders-gor-perde" aria-hidden="true"></span>
      ${adimUst(b, 'gor', 'Gör')}
      <div class="ders-gor-panel" data-gor-panel>
        <span class="ders-gor-eser" data-gor-eser></span>
        <h2 tabindex="-1" data-gor-baslik></h2>
        <p class="ders-gor-metin" data-gor-metin></p>
        <div class="ders-gor-alt">
          <span class="ders-noktalar" role="img" data-gor-noktalar></span>
          <button class="ders-dugme koyu" type="button" data-gor-geri data-test="gor-geri">Geri</button>
          <button class="ders-dugme dolu" type="button" data-gor-ileri data-test="gor-ileri"></button>
        </div>
      </div>
    </section>`);
  gorKare();
}

function gorKare() {
  const kok = ekran.querySelector('.ders-gor');
  if (!kok || !st || st.adim !== 'gor') return;
  const k = st.kareler[st.konum];
  const es = st.b.gor.eserler[k.ei];
  const kayit = es.kayit;
  const eserAdi = [kisaAd(es.sanatci), yuruyusEserAdi(es.sanatci, kayit), kayit.yil].filter(Boolean).join(' · ');
  const ilk = st.yuklenen < 0;
  if (st.yuklenen !== k.ei) gorResmiYukle(kok, k.ei, eserAdi);
  const n = k.ni >= 0 ? kayit.noktalar[k.ni] : null;
  const adet = kayit.noktalar.length;
  kok.dataset.kare = String(st.konum);
  kok.dataset.nokta = String(k.ni);
  const yaz = () => {
    // eserin tamamında ad başlıkta; üst satırda yalnız sanatçı ve yıl
    const ustSatir = n ? eserAdi : [kisaAd(es.sanatci), kayit.yil].filter(Boolean).join(' · ');
    kok.querySelector('[data-gor-eser]').textContent = `${ustSatir}${st.b.gor.eserler.length > 1 ? ` · eser ${k.ei + 1} / ${st.b.gor.eserler.length}` : ''}`;
    kok.querySelector('[data-gor-baslik]').textContent = n ? n.ad : yuruyusEserAdi(es.sanatci, kayit);
    kok.querySelector('[data-gor-metin]').textContent = n ? n.metin : `Önce resmin bütününe bak. Sonra ${adet} ayrıntıya tek tek yaklaşacağız.`;
    kok.querySelector('[data-gor-metin]').scrollTop = 0;
    const noktalar = kok.querySelector('[data-gor-noktalar]');
    noktalar.setAttribute('aria-label', n ? `Ayrıntı ${k.ni + 1} / ${adet}` : `${adet} ayrıntı`);
    noktalar.innerHTML = kayit.noktalar.map((_, i) => `<i class="${i < k.ni ? 'gecti' : i === k.ni ? 'simdi' : ''}"></i>`).join('');
    const son = st.konum === st.kareler.length - 1;
    const eserSonu = !son && st.kareler[st.konum + 1].ei !== k.ei;
    kok.querySelector('[data-gor-ileri]').textContent = son ? 'Gör’ü bitir' : !n ? 'Ayrıntılara bak' : eserSonu ? 'Sıradaki eser' : 'Sonraki ayrıntı';
    kok.querySelector('[data-gor-geri]').hidden = st.konum === 0;
  };
  gorMetniDegistir(kok, yaz, ilk);
}

// Metin geçişi (1.89.1): eski yazı kısa bir solmayla çekilir, kamera yola çıkar, yeni yazı hafifçe yükselerek gelir
// (önce üst satır, sonra başlık, sonra metin). Panelin boyu yeni metne göre değiştiği için kamera, yazı değiştikten
// sonra yeni boya göre kurulur. Hareket kapalıyken (ya da ilk karede) her şey anında.
const GOR_PARCALAR = '[data-gor-eser], [data-gor-baslik], [data-gor-metin]';
function gorMetniDegistir(kok, yaz, ilk) {
  const parcalar = [...kok.querySelectorAll(GOR_PARCALAR)];
  const no = (st.metinNo = (st.metinNo || 0) + 1);
  parcalar.forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
  if (ilk || hareketAz() || typeof Element.prototype.animate !== 'function') {
    yaz();
    gorKamera(ilk || hareketAz());
    return;
  }
  const cikis = parcalar.map((p) => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }));
  const devam = () => {
    if (!st || st.adim !== 'gor' || st.metinNo !== no || !kok.isConnected) return;
    yaz();
    gorKamera(false);
    cikis.forEach((a) => a.cancel());
    parcalar.forEach((p, i) =>
      p.animate(
        [
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 520, delay: 120 + i * 70, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' },
      ),
    );
  };
  Promise.all(cikis.map((a) => a.finished)).then(devam, () => {});
}

// Yeni eser: resim ayrı bir katmanda yüklenir; eski resim yeni resim gelene dek yerinde kalır, sonra ikisi çapraz
// solar (arada karanlık bir boşluk ya da ani kesme olmaz). Yeni resim yerine hafifçe yaklaşarak oturur.
function gorResmiYukle(kok, ei, eserAdi) {
  const kayit = st.b.gor.eserler[ei].kayit;
  st.yuklenen = ei;
  st.boyut = null;
  const sahne = kok.querySelector('[data-gor-sahne]');
  const eski = sahne.querySelector('[data-gor-resim]');
  if (eski && !eski.classList.contains('acik')) eski.remove(); // hiç görünmemiş katman beklemez
  else if (eski) eski.removeAttribute('data-gor-resim');
  const img = document.createElement('img');
  img.alt = eserAdi;
  img.decoding = 'async';
  img.setAttribute('data-gor-resim', '');
  sahne.appendChild(img);
  // 1280'lik kopya (js/gorsel.js yuruyusAdresleri; Bugün'deki yürüyüşle aynı yol), varsa en büyüğü arkadan
  const adres = yuruyusAdresleri(kayit.gorsel, kayit.buyuk);
  img.onload = () => {
    img.onload = null; // büyük kopya gelince yeniden çalışmasın: ölçü ilk kopyanınki kalır, kamera kesilmez
    if (!st || st.adim !== 'gor' || st.yuklenen !== ei || !img.isConnected) return;
    st.boyut = { w: img.naturalWidth, h: img.naturalHeight };
    // resmin CSS boyu sabit: büyük kopya aynı alanı daha keskin doldurur
    img.style.width = `${st.boyut.w}px`;
    img.style.height = `${st.boyut.h}px`;
    const hedef = gorHedef(kok);
    if (hedef && !hareketAz() && typeof img.animate === 'function') {
      // yerine oturma: biraz yakından başlar, yavaşça geri çekilir
      const g = gorusAlani(hedef.p, hedef.W, hedef.orta);
      const bas = durusa({ ...g, w: g.w / 1.06 }, hedef.W, hedef.orta);
      img.style.transform = donusum(hedef.p);
      img.animate([{ transform: donusum(bas) }, { transform: donusum(hedef.p) }], { duration: 1600, easing: 'cubic-bezier(0.15, 0.6, 0.25, 1)' });
      kok.dataset.olcek = hedef.olcek;
    } else gorKamera(true);
    kok.classList.remove('resimsiz');
    kok.classList.add('hazir');
    img.classList.add('acik');
    for (const e of sahne.querySelectorAll('img:not([data-gor-resim])')) {
      e.classList.add('gidiyor');
      setTimeout(() => e.remove(), hareketAz() ? 0 : 1100);
    }
    if (adres.buyuk) {
      const b = new Image();
      b.onload = () => {
        if (!img.isConnected) return;
        img.dataset.buyuk = adres.buyuk;
        img.src = adres.buyuk;
      };
      b.src = adres.buyuk;
    }
  };
  img.onerror = () => {
    if (st && st.yuklenen === ei) kok.classList.add('hazir', 'resimsiz');
  };
  img.src = adres.kucuk;
}

// Kameranın hedefi: ayrıntı (ya da resmin tamamı) üst çubukla panel arasındaki alana oturur; resim o alanı hep kaplar
function gorHedef(kok) {
  if (!st || !st.boyut) return null;
  const k = st.kareler[st.konum];
  const kayit = st.b.gor.eserler[k.ei].kayit;
  const sahne = kok.querySelector('[data-gor-sahne]').getBoundingClientRect();
  const W = sahne.width;
  const ust = kok.querySelector('.ders-ust').getBoundingClientRect().bottom - sahne.top + 8;
  const alt = kok.querySelector('[data-gor-panel]').getBoundingClientRect().top - sahne.top - 8;
  const { w: IW, h: IH } = st.boyut;
  const alanH = Math.max(120, alt - ust);
  const sigdir = Math.min(W / IW, alanH / IH); // resmin tamamı alana sığar
  let s;
  let cx;
  let cy;
  if (k.ni < 0) {
    s = sigdir;
    cx = IW / 2;
    cy = IH / 2;
  } else {
    const n = kayit.noktalar[k.ni];
    // ayrıntı alanın %88'ine sığar; resmin tamamından daha uzak olmaz, 6 kattan fazla yaklaşmaz
    s = Math.min(sigdir * 6, Math.max(sigdir, Math.min((W * 0.88) / (n.w * IW), (alanH * 0.88) / (n.h * IH))));
    cx = (n.x + n.w / 2) * IW;
    cy = (n.y + n.h / 2) * IH;
  }
  // resmin kenarı alanın içine girmesin (resim alandan küçükse ortalanır)
  const sinirla = (v, en, enCok) => (en > enCok ? (en + enCok) / 2 : Math.min(enCok, Math.max(en, v)));
  const tx = sinirla(W / 2 - cx * s, W - IW * s, 0);
  const ty = sinirla((ust + alt) / 2 - cy * s, alt - IH * s, ust);
  return { p: { tx, ty, s }, W, orta: (ust + alt) / 2, olcek: (s / sigdir).toFixed(2) };
}

// Kamera hedefe gider: anında ya da o an bulunduğu yerden yumuşak yolla (js/kamera.js)
function gorKamera(aninda) {
  const kok = ekran.querySelector('.ders-gor');
  if (!kok) return;
  const hedef = gorHedef(kok);
  if (!hedef) return;
  const img = kok.querySelector('[data-gor-resim]');
  kok.dataset.olcek = hedef.olcek;
  const simdi = donusumOku(getComputedStyle(img).transform);
  img.getAnimations().forEach((a) => a.cancel());
  if (aninda || !simdi || hareketAz() || typeof img.animate !== 'function') {
    img.style.transform = donusum(hedef.p);
    return;
  }
  const yol = kameraYolu(simdi, hedef.p, hedef.W, hedef.orta);
  img.style.transform = donusum(hedef.p);
  if (yol.uzunluk < 0.002) return;
  img.animate(kameraKareleri(yol), { duration: yol.sure, easing: 'linear' });
}

function gorIleri() {
  const k = st.kareler[st.konum];
  if (k.ni >= 0 && k.sira > st.gorulen) {
    st.gorulen = k.sira;
    ilerlemeYaz('gor', st.gorulen, st.b.gor.toplam);
  }
  if (st.konum >= st.kareler.length - 1) return adimSonu('gor');
  st.konum++;
  gorKare();
  ekran.querySelector('[data-gor-baslik]').focus({ preventScroll: true });
}

// ---------- 2. adım · Öğren ----------
// Her "Nasıl tanınır?" maddesi bir sayfa: doğrulanmış kanıtın eseri ve cümlesi, altında maddeyi açıklayan cümleler.
// Doğrulanmış kanıtı olmayan madde eser göstermeden, yalnız metinle anlatılır.
export async function ogrenAdimi(akim) {
  const x = await dersiAl(akim, cizimNo());
  if (!x) return;
  const { b } = x;
  st = { akim, adim: 'ogren', b, konum: kalinanYer(b.kayit.ogren.i, b.ogren.length), gorulen: Math.round(b.kayit.ogren.i * b.ogren.length), secili: 0, eserler: [] };
  if (!b.ogren.length) return adimSonu('ogren');
  return ogrenCiz('giris');
}

async function ogrenCiz(hareket = '') {
  const s = st;
  const b = s.b;
  const m = b.ogren[s.konum];
  const no = cizimNo();
  // kanıtların eserleri (bulunamayan eserin cümlesi yine de gösterilir: doğrulanmış kanıttır, yalnız görseli çıkmaz)
  const eserler = await Promise.all(m.kanitlar.map((k) => eseriBul(k).catch(() => null)));
  if (!guncelMi(no) || st !== s) return;
  s.eserler = eserler;
  s.secili = Math.min(s.secili, Math.max(0, m.kanitlar.length - 1));
  const toplam = b.ogren.length;
  const kanit = m.kanitlar[s.secili] || null;
  const eser = kanit ? eserler[s.secili] : null;
  const g = eser && (secilenGorsel(eser, kotuler()) || eser.gorseller[0]);
  const altyazi = (k, e) => [kisaAd(k.sanatci), e ? eserBaslik(e) : k.eser, e ? eserYili(e) : ''].filter(Boolean).join(' · ');
  const buyuk = kanit
    ? `<figure class="ders-kanit-buyuk" data-test="ders-kanit-eser">${
        g
          ? `<button type="button" data-ogren-buyut aria-label="${kacis(altyazi(kanit, eser))} · büyüt"><img decoding="async" alt="${kacis(altyazi(kanit, eser))}" src="${kacis(gorselUrl(g, 960))}" data-yedek="${kacis(gorselYedek(g))}"></button>`
          : ''
      }<figcaption>${kacis(altyazi(kanit, eser))}</figcaption></figure>`
    : '';
  const serit =
    m.kanitlar.length > 1
      ? `<div class="ders-kanit-serit" role="group" aria-label="Aynı özellik başka eserlerde">${m.kanitlar
          .map(
            (k, i) =>
              `<button type="button" data-ogren-kanit="${i}" aria-pressed="${i === s.secili}" aria-label="${kacis(altyazi(k, eserler[i]))}">${eserler[i] ? kucukGorsel(eserler[i], 330) : ''}<span>${kacis(kisaAd(k.sanatci))}</span></button>`,
          )
          .join('')}</div>`
      : '';
  const aciklama = m.aciklamalar.length
    ? `<section class="ders-aciklama" data-test="ders-aciklama" aria-label="Açıklama"><span class="ders-etiket soluk">Açıklama</span>${m.aciklamalar
        .map((a) => `<p data-aciklama-id="${kacis(a.id)}">${a.sanatci && kisaAd(a.sanatci) ? `<b>${kacis(kisaAd(a.sanatci))}:</b> ` : ''}${kacis(a.cumle)}</p>`)
        .join('')}</section>`
    : '';
  const son = s.konum >= toplam - 1;
  ciz(
    `${adimUst(b, 'ogren', `Öğren · ${roma(s.konum + 1)} / ${roma(toplam)}`)}
    <article class="ders-ogren" data-test="ders-ogren" data-madde="${m.no}" data-kanit-sayisi="${m.kanitlar.length}">
      ${buyuk}
      <h2 class="ders-madde" tabindex="-1" data-test="ders-madde">${kacis(m.madde)}</h2>
      ${
        kanit
          ? `<blockquote class="ders-kanit" data-test="ders-kanit" data-kanit-id="${kacis(kanit.id)}"><span class="ders-etiket">Bu eserde</span><p>${kacis(kanit.cumle)}</p></blockquote>`
          : `<p class="ders-kanit-yok" data-test="ders-kanit-yok">Bu özellik için doğrulanmış bir eser örneği henüz yok; şimdilik yalnız metinle.</p>`
      }
      ${serit}
      ${aciklama}
    </article>
    ${altCubuk(`${s.konum > 0 ? `<button class="ders-dugme" type="button" data-ogren-geri data-test="ogren-geri">Geri</button>` : ''}<button class="ders-dugme dolu" type="button" data-ogren-ileri data-test="ogren-ileri"><span>${son ? 'Anladım · Öğren’i bitir' : `Anladım · ${roma(s.konum + 2)}. özellik`}</span></button>`)}`,
    hareket,
  );
  ekran.querySelector('.ders-madde').focus({ preventScroll: true });
}

function ogrenIleri() {
  const toplam = st.b.ogren.length;
  if (st.konum + 1 > st.gorulen) {
    st.gorulen = st.konum + 1;
    ilerlemeYaz('ogren', st.gorulen, toplam);
  }
  if (st.konum >= toplam - 1) return adimSonu('ogren');
  st.konum++;
  st.secili = 0;
  ogrenCiz('giris').catch(hataGoster);
}

// ---------- 3. adım · Ayırt et ----------
// Her komşu dönemle bir ikili: iki akımın birinci eserleri yan yana ("Hangisi …?"). Cevaptan sonra iki akımın
// "Nasıl tanınır?" maddeleri iki sütunda ve (varsa) dönem metinlerindeki karşılaştırma cümleleri. Yeni cümle yazılmaz.
export async function ayirtAdimi(akim) {
  const x = await dersiAl(akim, cizimNo());
  if (!x) return;
  const { b } = x;
  st = { akim, adim: 'ayirt', b, konum: kalinanYer(b.kayit.ayirt.i, b.ayirt.length), gorulen: Math.round(b.kayit.ayirt.i * b.ayirt.length), ikili: null };
  if (!b.ayirt.length) return adimSonu('ayirt');
  return ayirtCiz('giris');
}

async function ayirtCiz(hareket = '') {
  const s = st;
  const b = s.b;
  const c = b.ayirt[s.konum];
  if (!s.ikili || s.ikili.konum !== s.konum) {
    const no = cizimNo();
    const [kendi, karsi] = await Promise.all([ilkEser(c.kendi), ilkEser(c.karsi)]);
    if (!guncelMi(no) || st !== s) return;
    // hangi eserin solda duracağı rastgele; cevap: null | 0 | 1
    const kendiSolda = d.rng() < 0.5;
    s.ikili = { konum: s.konum, yanlar: kendiSolda ? [kendi, karsi] : [karsi, kendi], dogru: kendiSolda ? 0 : 1, cevap: null };
  }
  const ik = s.ikili;
  const toplam = b.ayirt.length;
  const cevapli = ik.cevap !== null;
  const yan = (x, i) => {
    const kendiMi = i === ik.dogru;
    const akim = kendiMi ? b.akim : c.komsu;
    const g = x && (secilenGorsel(x.e, kotuler()) || x.e.gorseller[0]);
    const sinif = cevapli ? (kendiMi ? ' dogru' : ik.cevap === i ? ' yanlis' : '') : '';
    const ad = x ? [kisaAd(x.sid), eserBaslik(x.e), eserYili(x.e)].filter(Boolean).join(' · ') : '';
    return `<button class="ders-ikili-eser${sinif}" type="button" data-ayirt-sec="${i}" data-akim="${cevapli ? kacis(akim) : ''}" aria-pressed="${ik.cevap === i}" aria-label="${cevapli ? `${kacis(akim)}: ${kacis(ad)} · büyüt` : i === 0 ? 'Soldaki eser' : 'Sağdaki eser'}">
        <span class="ders-ikili-resim">${g ? `<img decoding="async" alt="" src="${kacis(gorselUrl(g, 500))}" data-yedek="${kacis(gorselYedek(g))}">` : ''}</span>
        ${cevapli ? `<span class="ders-ikili-ad">${kendiMi ? ikon('dogru', 14, 2.4) : ''}<b>${kacis(akim)}</b><small>${kacis(ad)}</small></span>` : `<span class="ders-ikili-ad bos">${i === 0 ? 'Soldaki' : 'Sağdaki'}</span>`}
      </button>`;
  };
  const liste = (ad, l) => `<div><b>${kacis(ad)}</b><ul>${l.map((x) => `<li>${kacis(x)}</li>`).join('')}</ul></div>`;
  const fark = cevapli
    ? `<section class="ders-fark" data-test="ders-fark" aria-live="polite">
        <span class="ders-etiket ${ik.cevap === ik.dogru ? 'dogru' : 'yanlis'}" data-test="ayirt-sonuc" data-dogru="${ik.cevap === ik.dogru}">${ik.cevap === ik.dogru ? 'Doğru · farkı gör' : 'Öbürüydü · farkı gör'}</span>
        <div class="ders-fark-sutunlar">${liste(b.akim, c.maddeler.kendi)}${liste(c.komsu, c.maddeler.komsu)}</div>
        ${c.cumleler.map((x) => `<blockquote class="ders-fark-cumle" data-test="ayirt-cumle"><p>${kacis(x.cumle)}</p><small>Dönem metni · ${kacis(String(x.kaynak).split('·').pop().trim())}</small></blockquote>`).join('')}
        <a class="ders-fark-bag" href="${akimKarsilastirmaAdresi(b.akim, c.komsu)}">${ikon('karsilastir', 16, 1.6)}<span>İki dönemi ayrıntılı karşılaştır</span></a>
      </section>`
    : '';
  const son = s.konum >= toplam - 1;
  ciz(
    `${adimUst(b, 'ayirt', `Ayırt et · ${s.konum + 1} / ${toplam}`)}
    <div class="ders-ayirt" data-test="ders-ayirt" data-komsu="${kacis(c.komsu)}">
      <h2 class="ders-soru" tabindex="-1">Hangisi ${kacis(b.akim)}?</h2>
      <p class="ders-soru-alt">Komşu dönem: ${kacis(c.komsu)}${c.acik ? '' : ' (henüz açılmadı)'}</p>
      <div class="ders-ikili" data-test="ders-ikili">${ik.yanlar.map(yan).join('')}</div>
      ${fark}
    </div>
    ${cevapli ? altCubuk(`${s.konum > 0 ? `<button class="ders-dugme" type="button" data-ayirt-geri data-test="ayirt-geri">Geri</button>` : ''}<button class="ders-dugme dolu" type="button" data-ayirt-ileri data-test="ayirt-ileri"><span>${son ? 'Ayırt et’i bitir' : 'Sonraki ikili'}</span></button>`) : ''}`,
    hareket,
  );
  ekran.querySelector(cevapli ? '[data-ayirt-ileri]' : '.ders-soru').focus({ preventScroll: true });
}

function ayirtSec(i) {
  const ik = st.ikili;
  if (!ik) return;
  if (ik.cevap !== null) {
    // cevaptan sonra esere dokununca tam ekran (iki eser yan yana gezilir)
    const eserler = ik.yanlar.filter(Boolean).map((x) => x.e);
    const hedef = ik.yanlar[i];
    if (hedef) goruntuleyiciAc({ eserler, baslangic: eserler.indexOf(hedef.e), notu: notuIcin(hedef.sid), ...gorselTercihi() });
    return;
  }
  ik.cevap = i;
  if (st.konum + 1 > st.gorulen) {
    st.gorulen = st.konum + 1;
    ilerlemeYaz('ayirt', st.gorulen, st.b.ayirt.length);
  }
  ayirtCiz('').catch(hataGoster);
}

// ---------- olaylar ----------
export function olaylariBagla() {
  ekran.addEventListener('click', (e) => {
    // adımdan adıma geçiş: yığında yer değiştirir (geri okunda ders sayfası)
    const gec = e.target.closest('[data-ders-gec]');
    if (gec) {
      e.preventDefault();
      gezin(gec.getAttribute('href'), 'bolum');
      return;
    }
    if (!st || st.bitti || !ekran.querySelector('.ders-gor, .ders-ogren, .ders-ayirt')) return;
    if (st.adim === 'gor') {
      if (e.target.closest('[data-gor-ileri]')) return gorIleri();
      if (e.target.closest('[data-gor-geri]') && st.konum > 0) {
        st.konum--;
        gorKare();
      }
      return;
    }
    if (st.adim === 'ogren') {
      if (e.target.closest('[data-ogren-ileri]')) return ogrenIleri();
      if (e.target.closest('[data-ogren-geri]') && st.konum > 0) {
        st.konum--;
        st.secili = 0;
        ogrenCiz('giris').catch(hataGoster);
        return;
      }
      const kn = e.target.closest('[data-ogren-kanit]');
      if (kn) {
        st.secili = Number(kn.dataset.ogrenKanit);
        const y = window.scrollY;
        ogrenCiz('')
          .then(() => window.scrollTo(0, y))
          .catch(hataGoster);
        return;
      }
      if (e.target.closest('[data-ogren-buyut]')) {
        const m = st.b.ogren[st.konum];
        const cift = m.kanitlar.map((k, i) => ({ k, e: st.eserler[i] })).filter((x) => x.e);
        const secili = st.eserler[st.secili];
        if (secili) goruntuleyiciAc({ eserler: cift.map((x) => x.e), baslangic: cift.findIndex((x) => x.e === secili), notu: notuIcin(m.kanitlar[st.secili].sanatci), ...gorselTercihi() });
      }
      return;
    }
    if (st.adim === 'ayirt') {
      const sec = e.target.closest('[data-ayirt-sec]');
      if (sec) return ayirtSec(Number(sec.dataset.ayirtSec));
      if (e.target.closest('[data-ayirt-ileri]')) {
        if (st.konum >= st.b.ayirt.length - 1) return adimSonu('ayirt');
        st.konum++;
        ayirtCiz('giris').catch(hataGoster);
        return;
      }
      if (e.target.closest('[data-ayirt-geri]') && st.konum > 0) {
        st.konum--;
        ayirtCiz('giris').catch(hataGoster);
      }
    }
  });
  // Gör: ekran dönünce ya da boyu değişince kamera yeniden kurulur
  window.addEventListener('resize', () => {
    if (st && st.adim === 'gor' && !st.bitti) gorKamera(true);
  });
}
