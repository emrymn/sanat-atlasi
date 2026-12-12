// SB1 · Hikâyeler sekmesi (uygulamada Z4b → Z4h; sitede yoktu). Davranış iPhone uygulamasının
// NoraSanat/Ekranlar/Hikayeler/ kodundan (HikayelerSekmesi.swift, HikayeOkuma.swift, DiziSayfasi.swift), görünüş
// TASARIM_DILI.md'den (tablo önce gelir, tek dolu düğme, cümle düzeninde küçük üst yazılar, hale ve dönem deseni).
//   #/hikayeler            ana ekran: öne çıkanlar (sağ üstte arama ve Ben), Devam et, Temalar rafı, Dönemler (Dönem
//                          rafları · Beğendiklerim · Sonra oku). SC4: uygulamadaki gibi (HikayelerSekmesi.swift,
//                          DonemRaflari.swift); dönem rafları js/hikayeRaflari.js
//   #/hikayeler/tumu, #/hikayeler/raf/<raf>   bütün hikâyeler (raf raf) ya da bir rafın tamamı: iki sütunlu ızgara
//   #/hikaye/<sanatçı>     okuma: kapak, başlık, metin (eserler anlatıldığı yerde), sonda Beğen · Sonra oku · Paylaş,
//                          daha fazla eser, bağlantılı yazılar, kaynaklar. Okuma yeri kaydedilir; dinlerken okunan
//                          paragraf öne çıkar, söylenen kelimeler renkle ilerler (Z4f)
//   #/dizi/<dizi>          dizi sayfası; #/dizi/<dizi>/<bölüm> bölümün okuması
import { kacis } from '../yardimci.js';
import { eserBaslik } from '../eserler.js';
import { gorselOrani } from '../gorsel.js';
import { goruntuleyiciAc } from '../goruntuleyici.js';
import { ikon } from '../tasarim.js';
import { hareketAz } from '../gecis.js';
import * as H from '../hikayeler.js';
import * as R from '../hikayeRaflari.js';
import * as S from '../hikayeSesi.js';
import { d, ekran, ust, ciz, cizimNo, guncelMi, git, bildir, gorselTercihi, notuIcin, sayfaZemini, zeminDonemi, ekranRengi, akimRenk, odaklariYukle } from './ortak.js';
import * as D from './hikayeDeposu.js';
import * as C from './hikayeCalar.js';
import { tamEkrandaDinle } from './hikayeTamCalar.js';

const { depo } = D;

// ---------- küçük parçalar ----------
const { gorselSec, resimHtml } = D;
// [data-hk-kapak="<yazı>"] kutularına yazının kapak eseri (geç gelir; eser listesi sanatçı başına bir kez hesaplanır)
function kapaklariDoldur(kok, genislik = 400) {
  odaklariYukle();
  for (const el of kok.querySelectorAll('[data-hk-kapak]:not([data-dolu])')) {
    el.dataset.dolu = '1';
    const h = D.yazi(el.dataset.hkKapak);
    if (!h) continue;
    D.kapakBul(h).then((e) => {
      if (e) el.innerHTML = resimHtml(e, genislik);
    });
  }
}
function durumHapi(h) {
  const s = D.durumu(h);
  if (s.tur === 'yeni') return '<span class="hk-hap">Yeni</span>';
  if (s.tur === 'yarim') return `<span class="hk-hap">${s.kalanDk} dk kaldı</span>`;
  if (s.tur === 'okundu') return '<span class="hk-hap okundu">Okundu</span>';
  return '';
}
const cizgi = (oran) => `<span class="hk-cizgi" aria-hidden="true"><i style="width:${Math.round(Math.min(1, Math.max(0, oran)) * 100)}%"></i></span>`;

function dinlemeOrani(h, y) {
  const s = S.sureler(S.parcalar(h), depo.dizin);
  const t = s.reduce((a, b) => a + b, 0);
  return t ? S.gecen(s, y.parca || 0, y.an || 0) / t : H.yerOrani(y);
}
function kalanDakika(x) {
  if (x.dinleme) {
    const s = S.sureler(S.parcalar(x.hikaye), depo.dizin);
    return H.dakika(Math.max(0, s.reduce((a, b) => a + b, 0) - S.gecen(s, x.yer.parca || 0, x.yer.an || 0)));
  }
  return H.kalanDakika(H.okumaDakikasi(x.hikaye.kelime), x.yer);
}

// Izgarada bir yazı: 4:5 kapak (köşede durum, yarımsa altta çizgi), sanatçı, başlık, süre
function kutuHtml(h) {
  const s = D.satir(h);
  const y = D.yer(h.id);
  return `<a class="hk-kutu" href="${D.yaziAdresi(h)}" data-test="hk-kutu" data-id="${kacis(h.id)}">
    <span class="hk-kutu-kapak"><span class="hk-kapak" data-hk-kapak="${kacis(h.id)}"></span>${durumHapi(h)}${H.yarimMi(y) ? cizgi(H.yerOrani(y)) : ''}</span>
    <span class="hk-kutu-sanatci">${kacis(s.sanatci)}</span>
    <b class="hk-kutu-baslik">${kacis(h.baslik)}</b>
    <span class="hk-kutu-sure">${kacis(D.sureYazisi(h))}</span>
  </a>`;
}
const izgaraHtml = (l) => `<div class="hk-izgara">${l.map(kutuHtml).join('')}</div>`;

// ---------- ana ekran ----------
// SC4: uygulamadaki gibi önce dönem rafları; bütün hikâyeler "Tümünü gör"de (#/hikayeler/tumu)
const SUZGECLER = [
  ['raflar', 'Dönem rafları'],
  ['begendiklerim', 'Beğendiklerim'],
  ['sonra', 'Sonra oku'],
];
let suzgec = 'raflar';

function yukleniyorHtml() {
  return `<section class="hk-yukleniyor" data-test="hk-yukleniyor"><h1 tabindex="-1">Hikâyeler</h1><p class="ikincil">Yükleniyor…</p></section>`;
}
function hataHtml() {
  return `<section class="hk-yukleniyor" data-test="hk-hata"><h1 tabindex="-1">Hikâyeler</h1><p class="ikincil">Hikâyeler yüklenemedi.</p><button class="bsy-dugme hk-yeniden" type="button" data-hk-yeniden>Yeniden dene</button></section>`;
}

// Önce veri: yüklenmediyse yükleniyor ekranı, hata olursa "Yeniden dene"
async function veriHazir(adres) {
  if (depo.durum === 'hazir') return true;
  const no = cizimNo();
  ciz(yukleniyorHtml());
  try {
    await D.hikayeleriYukle();
  } catch {}
  if (!guncelMi(no) || location.hash !== adres) return false;
  if (depo.durum !== 'hazir') {
    ciz(hataHtml());
    ekran.querySelector('[data-hk-yeniden]').addEventListener('click', () => window.dispatchEvent(new HashChangeEvent('hashchange')));
    return false;
  }
  return true;
}

function vitrinHtml(liste) {
  if (!liste.length) return '';
  return `<section class="hk-vitrin" data-test="hk-vitrin" aria-roledescription="kayan vitrin" aria-label="Öne çıkanlar">
    <div class="hk-vitrin-serit" data-hk-serit>${liste
      .map((h, i) => {
        const s = D.satir(h);
        return `<article class="hk-vitrin-sayfa" data-id="${kacis(h.id)}" aria-label="${i + 1}. öne çıkan: ${kacis(h.baslik)}">
          <span class="hk-vitrin-resim" data-hk-buyuk="${kacis(h.id)}"></span>
          <div class="hk-vitrin-yazi">
            <p class="hk-ust">${kacis(s.sanatci)}${s.yillar ? ` · ${kacis(s.yillar)}` : ''}</p>
            <h2>${kacis(h.baslik)}</h2>
            ${h.altBaslik ? `<p class="hk-vitrin-alt">${kacis(h.altBaslik)}</p>` : ''}
            <div class="hk-vitrin-dugmeler"><a class="bsy-dugme hk-oku" href="${D.yaziAdresi(h)}" data-test="hk-vitrin-oku">Oku</a>${s.dinlenebilir ? `<button type="button" class="hk-cam-dugme" data-hk-dinle="${kacis(h.id)}" data-test="hk-vitrin-dinle">${ikon('kulaklik', 18, 1.7)}Dinle</button>` : ''}</div>
          </div>
        </article>`;
      })
      .join('')}</div>
    ${liste.length > 1 ? `<div class="hk-noktalar" role="tablist" aria-label="Öne çıkanlar">${liste.map((h, i) => `<button type="button" role="tab" data-hk-nokta="${i}" aria-label="${i + 1}. öne çıkan"${i === 0 ? ' aria-selected="true"' : ''}></button>`).join('')}</div>` : ''}
  </section>`;
}

function devamHtml() {
  const l = H.devamEt(D.tumYazilar(), depo.yerler);
  if (!l.length) return '';
  return `<section class="hk-bolum hk-devam" data-test="hk-devam" aria-label="Devam et">
    <h2 class="hk-ust">Devam et</h2>
    <div class="hk-yatay">${l
      .map(
        (x) => `<a class="hk-devam-kart" href="${D.yaziAdresi(x.hikaye)}" data-hk-devam="${kacis(x.hikaye.id)}" data-dinleme="${x.dinleme ? 1 : 0}" data-test="hk-devam-kart">
          <span class="hk-devam-resim" data-hk-kapak="${kacis(x.hikaye.id)}"></span>
          <span class="hk-devam-yazi"><small>${ikon(x.dinleme ? 'kulaklik' : 'kitap', 12, 1.8)}${kalanDakika(x)} dk kaldı</small><b>${kacis(x.hikaye.baslik)}</b>${cizgi(x.dinleme ? dinlemeOrani(x.hikaye, x.yer) : H.yerOrani(x.yer))}</span>
        </a>`,
      )
      .join('')}</div>
  </section>`;
}

// Dizinin kapak kolajı: 3 eser (büyük + iki küçük), 2 ya da 1
function kolajHtml(dz, sinif = '') {
  const l = H.kapakEserleri(depo.katalog, dz.id, 3);
  return `<span class="hk-kolaj n${l.length}${sinif ? ` ${sinif}` : ''}" data-hk-kolaj="${kacis(dz.id)}">${l.map((_, i) => `<span data-kolaj-sira="${i}"></span>`).join('')}</span>`;
}
function kolajlariDoldur(kok, genislik = 400) {
  for (const el of kok.querySelectorAll('[data-hk-kolaj]:not([data-dolu])')) {
    el.dataset.dolu = '1';
    const dz = D.dizi(el.dataset.hkKolaj);
    if (!dz) continue;
    const l = H.kapakEserleri(depo.katalog, dz.id, 3);
    const bolum = D.yazi(dz.bolumIds[0]);
    l.forEach((e, i) =>
      D.eserBul(bolum, e).then((x) => {
        const yer = el.querySelector(`[data-kolaj-sira="${i}"]`);
        if (x && yer) yer.innerHTML = resimHtml(x, i === 0 ? genislik : 330);
      }),
    );
  }
}
function diziKartiHtml(dz) {
  const il = H.diziIlerleme(depo.katalog, dz.id, depo.yerler);
  const durum = il.bitti ? 'Bitti' : il.baslandi ? `${il.okunan} / ${il.toplam} okundu` : '';
  return `<a class="hk-dizi-kart" href="#/dizi/${encodeURIComponent(dz.id)}" data-test="hk-dizi-kart" data-id="${kacis(dz.id)}">
    ${kolajHtml(dz)}
    <span class="hk-dizi-yazi">
      <b>${kacis(dz.ad)}</b>
      <small>${dz.bolumIds.length} bölüm · ${H.diziOkumaDakikasi(depo.katalog, dz.id)} dk okuma${durum ? ` · ${durum}` : ''}</small>
      ${dz.aciklama ? `<span class="hk-dizi-aciklama">${kacis(dz.aciklama)}</span>` : ''}
      ${il.baslandi ? cizgi(il.oran) : ''}
    </span>
  </a>`;
}
function dizilerHtml() {
  const l = H.diziSirala(depo.katalog, depo.yerler);
  if (!l.length) return '';
  // SC4: uygulamada "Temalar · 12 tema" (dizilerRafi)
  return `<section class="hk-bolum hk-diziler" data-test="hk-diziler" aria-label="Temalar">
    <div class="hk-bolum-bas"><h2>Temalar</h2><span>${l.length} tema</span></div>
    <div class="hk-yatay hk-dizi-serit">${l.map(diziKartiHtml).join('')}</div>
  </section>`;
}

// SC4 · dönem rafları (DonemRaflari.swift): her dönem yana kayan bir raf, 5'ten fazlaysa "Tümünü göster", altında
// "Bu dönemin teması" köprüsü
function raflar() {
  const akimSira = (sid) => {
    const s = D.sanatci(sid);
    return s && s.akim != null && d.akimSira ? (d.akimSira[s.akim] ?? null) : null;
  };
  const bolumler = H.diziSirala(depo.katalog, depo.yerler).flatMap((dz) => H.diziBolumleri(depo.katalog, dz.id));
  return R.gruplar({ hikayeler: depo.hikayeler, bolumler, akimSirasi: akimSira, dogum: D.dogum });
}
function rafHtml(g) {
  const dz = g.tema && D.dizi(g.tema.dizi);
  return `<section class="hk-raf" data-test="hk-raf" data-raf="${g.raf.id}" aria-labelledby="hk-raf-${g.raf.id}">
    <div class="hk-raf-bas"><div><h3 id="hk-raf-${g.raf.id}">${kacis(g.raf.ad)}</h3><small>${kacis(g.raf.alt)}</small></div>${
      g.hikayeler.length > R.RAFTA_EN_COK
        ? `<a class="hk-raf-tumu" href="#/hikayeler/raf/${g.raf.id}" data-test="hk-raf-tumu" aria-label="${kacis(g.raf.ad)}: tümü, ${g.hikayeler.length} hikâye">Tümünü göster${ikon('ileri', 13, 2)}</a>`
        : ''
    }</div>
    <div class="hk-yatay hk-raf-serit">${g.hikayeler.slice(0, R.RAFTA_EN_COK).map(kutuHtml).join('')}</div>
    ${
      g.tema
        ? `<a class="hk-tema-kopru" href="${D.yaziAdresi(g.tema)}" data-test="hk-tema-kopru"><span><small>Bu dönemin teması · ${kacis(dz ? dz.ad : 'Tema')}</small><b>${kacis(g.tema.baslik)}</b></span>${ikon('ileri', 15, 2)}</a>`
        : ''
    }
  </section>`;
}
function izgaraIcerik() {
  if (suzgec === 'begendiklerim') {
    const l = H.begenilenler(depo.kitaplik, D.tumYazilar());
    return l.length ? izgaraHtml(l) : bosHtml('Henüz beğendiğin yazı yok.', 'Yazının sonundaki kalbe dokununca burada toplanır.');
  }
  if (suzgec === 'sonra') {
    const l = H.sonraOkunacaklar(depo.kitaplik, D.tumYazilar(), depo.yerler);
    return l.length ? izgaraHtml(l) : bosHtml('Listen boş.', 'Yazının sonundaki “Sonra oku”ya dokununca burada toplanır.');
  }
  return raflar().map(rafHtml).join('');
}
const bosHtml = (b, a) => `<div class="hk-bos" data-test="hk-bos"><b>${kacis(b)}</b><p>${kacis(a)}</p></div>`;

// SC4: sağ üstte arama ve Ben (uygulamadaki aramaDugmesi + BenDugmesi; Ben sitede #/ilerleme)
function ustDugmeler() {
  return `<span class="hk-ust-dugmeler"><button type="button" class="hk-yuvarlak" data-hk-ara-ac data-test="hk-ara" aria-label="Ara" aria-haspopup="dialog">${ikon('ara', 19, 1.7)}</button><a class="hk-yuvarlak" href="#/ilerleme" data-test="hk-ben" aria-label="Ben: ilerleme ve ayarlar">${ikon('ben', 20, 1.5)}</a></span>`;
}

// SC4 · HikayeArama: tam ekran arama; yazı ya da sanatçı adıyla süzer, önce tema bölümleri
function aramaHtml() {
  return `<dialog class="hk-arama" data-hk-arama aria-label="Hikâyelerde ara">
    <div class="hk-arama-ust"><label class="hk-arama-kutu">${ikon('ara', 18, 1.6)}<input type="search" data-hk-sorgu data-test="hk-sorgu" placeholder="Yazı veya sanatçı ara…" autocomplete="off" enterkeyhint="search" aria-label="Yazı veya sanatçı ara"></label>
      <button type="button" class="hk-arama-vazgec" data-hk-ara-kapat>Vazgeç</button></div>
    <div class="hk-arama-sonuc" data-hk-sonuc data-test="hk-arama-sonuc"></div>
  </dialog>`;
}
function aramaSatiri(h, ust, alt) {
  return `<a class="hk-arama-satir" href="${D.yaziAdresi(h)}" data-test="hk-arama-satir"><span class="hk-arama-kapak" data-hk-kapak="${kacis(h.id)}"></span><span>${ust ? `<small>${kacis(ust)}</small>` : ''}<b>${kacis(h.baslik)}</b><em>${kacis(alt)}</em></span></a>`;
}
function aramaSonucu(sorgu) {
  const q = H.sade(sorgu);
  const bolumler = q ? H.tumBolumler(depo.katalog).filter((b) => H.sade(b.baslik).includes(q) || H.sade(D.sanatciAdlari(b)).includes(q) || H.sade((D.dizi(b.dizi) || {}).ad).includes(q)) : [];
  const yazilar = H.ara(H.enYeni(depo.hikayeler), sorgu, (h) => D.sanatciAdi(h.id));
  const dk = (h) => `${H.okumaDakikasi(h.kelime)} dk okuma`;
  const parca = [];
  if (bolumler.length)
    parca.push(`<h2 class="hk-ust">Tema bölümleri</h2>${bolumler.map((b) => aramaSatiri(b, `${(D.dizi(b.dizi) || {}).ad || 'Tema'} · ${b.bolumSirasi}. bölüm`, `${D.sanatciAdlari(b)} · ${dk(b)}`)).join('')}`);
  parca.push(yazilar.map((h) => aramaSatiri(h, '', [D.satir(h).sanatci, D.satir(h).yillar, dk(h)].filter(Boolean).join(' · '))).join(''));
  if (!bolumler.length && !yazilar.length) parca.push('<p class="hk-arama-bos" data-test="hk-arama-bos">Bu aramayla yazı yok.</p>');
  return parca.join('');
}
function aramaKur(kok) {
  const dlg = ekran.querySelector('[data-hk-arama]');
  if (!dlg) return;
  const girdi = dlg.querySelector('[data-hk-sorgu]');
  const sonuc = dlg.querySelector('[data-hk-sonuc]');
  const yaz = () => {
    sonuc.innerHTML = aramaSonucu(girdi.value);
    kapaklariDoldur(sonuc, 200);
  };
  girdi.addEventListener('input', yaz);
  dlg.addEventListener('click', (e) => {
    if (e.target.closest('[data-hk-ara-kapat]')) dlg.close();
    else if (e.target.closest('.hk-arama-satir')) dlg.close();
  });
  kok.addEventListener('click', (e) => {
    if (!e.target.closest('[data-hk-ara-ac]')) return;
    girdi.value = '';
    yaz();
    dlg.showModal();
    girdi.focus();
  });
}

// SC4 · HikayeListeSayfasi: bir rafın tamamı ya da bütün hikâyeler (raf başlıklarıyla), iki sütunlu ızgara
export async function hikayeListesi(rafId = null) {
  const adres = rafId ? `#/hikayeler/raf/${rafId}` : '#/hikayeler/tumu';
  if (!(await veriHazir(adres))) return;
  const g = raflar();
  const tek = rafId ? g.find((x) => x.raf.id === rafId) : null;
  if (rafId && !tek) throw new Error('Bu raf bulunamadı.');
  const baslik = tek ? tek.raf.ad : 'Bütün hikâyeler';
  const alt = tek ? tek.raf.alt : `${depo.hikayeler.length} sanatçı hikâyesi, dönem sırasıyla`;
  const gruplar = tek ? [{ ad: null, l: tek.hikayeler }] : g.map((x) => ({ ad: x.raf.ad, l: x.hikayeler }));
  const ilk = gruplar[0] && gruplar[0].l[0];
  ciz(`${sayfaZemini(ilk ? D.donemi(ilk) : '')}
    ${ust(baslik, '#/hikayeler')}
    <div class="hk-liste-sayfa" data-test="hk-liste">
      <p class="hk-liste-alt">${kacis(alt)}</p>
      ${gruplar
        .map(
          (x) => `${x.ad ? `<div class="hk-liste-grup"><h2>${kacis(x.ad)}</h2><span>${x.l.length}</span></div>` : ''}${izgaraHtml(x.l)}`,
        )
        .join('')}
    </div>`);
  kapaklariDoldur(ekran.querySelector('.hk-liste-sayfa'));
}

export async function hikayelerSayfasi() {
  if (!(await veriHazir('#/hikayeler'))) return;
  const one = H.oneCikanlar(depo.hikayeler, depo.yerler);
  const ilk = one[0] || H.enYeni(depo.hikayeler)[0];
  ciz(`${sayfaZemini(ilk ? D.donemi(ilk) : '')}
    <div class="hk-ana" data-hk-ana>
      <header class="hk-ana-ust"><h1 tabindex="-1">Hikâyeler</h1>${ustDugmeler()}</header>
      ${vitrinHtml(one)}
      <span class="hk-gozcu" data-hk-gozcu aria-hidden="true"></span>
      ${devamHtml()}
      ${dizilerHtml()}
      <section class="hk-bolum hk-butun" data-test="hk-butun" aria-label="Dönemler">
        <div class="hk-bolum-bas"><h2>Dönemler</h2><a class="hk-tumunu-gor" href="#/hikayeler/tumu" data-test="hk-tumunu-gor">Tümünü gör${ikon('ileri', 13, 2)}</a></div>
        <div class="hk-suzgec" role="tablist" aria-label="Süzgeç">${SUZGECLER.map(([k, ad]) => `<button type="button" role="tab" data-hk-suzgec="${k}" data-test="hk-suzgec-${k}" aria-selected="${k === suzgec}">${ad}</button>`).join('')}</div>
        <div data-hk-izgara data-test="hk-izgara">${izgaraIcerik()}</div>
      </section>
      <div class="bsy-cubuk hk-ana-cubuk" data-hk-cubuk inert><b>Hikâyeler</b>${ustDugmeler()}</div>
    </div>
    ${aramaHtml()}`);
  const kok = ekran.querySelector('[data-hk-ana]');
  kapaklariDoldur(kok);
  kolajlariDoldur(kok);
  vitriniKur(kok, one);
  // Öne çıkanın kapağı büyük (1280)
  for (const el of kok.querySelectorAll('[data-hk-buyuk]')) {
    const h = D.yazi(el.dataset.hkBuyuk);
    D.kapakBul(h).then((e) => e && (el.innerHTML = resimHtml(e, 1280, { tembel: false })));
  }
  // Cam çubuk: vitrin ekrandan çıkınca
  const cubuk = kok.querySelector('[data-hk-cubuk]');
  if ('IntersectionObserver' in window) {
    const goz = new IntersectionObserver(([g]) => {
      const acik = !g.isIntersecting && g.boundingClientRect.top < 0;
      cubuk.classList.toggle('acik', acik);
      cubuk.toggleAttribute('inert', !acik);
    });
    goz.observe(kok.querySelector('[data-hk-gozcu]'));
  }
  aramaKur(kok);
  kok.addEventListener('click', (ev) => {
    const s = ev.target.closest('[data-hk-suzgec]');
    if (s) {
      suzgec = s.dataset.hkSuzgec;
      for (const b of kok.querySelectorAll('[data-hk-suzgec]')) b.setAttribute('aria-selected', String(b === s));
      const iz = kok.querySelector('[data-hk-izgara]');
      iz.innerHTML = izgaraIcerik();
      kapaklariDoldur(iz);
      return;
    }
    const dn = ev.target.closest('[data-hk-dinle]');
    if (dn) {
      const h = D.yazi(dn.dataset.hkDinle);
      if (h) dinlemeyiAc(h);
      return;
    }
    const dv = ev.target.closest('[data-hk-devam][data-dinleme="1"]');
    if (dv) {
      ev.preventDefault();
      ev.stopPropagation();
      const h = D.yazi(dv.dataset.hkDevam);
      if (h) dinlemeyiAc(h);
    }
  });
}

// "Dinle" (öne çıkanlar, Devam et'teki dinleme kartları): bulunulan yerde tam ekran çalar (SB2)
export function dinlemeyiAc(h) {
  tamEkrandaDinle(h);
}

// Öne çıkanlar: yatay sayfalar, noktalar; hareket azaltılmamışsa 8 sn'de bir sonraki (dokununca durur)
function vitriniKur(kok, liste) {
  const serit = kok.querySelector('[data-hk-serit]');
  if (!serit) return;
  const noktalar = [...kok.querySelectorAll('[data-hk-nokta]')];
  let aktif = 0;
  let durdu = false;
  const renk = (i) => {
    const h = liste[i];
    if (!h) return;
    const s = D.sanatci(H.ilgiliSanatcilar(h)[0]);
    ekranRengi(D.kapakBul(h), akimRenk(s && s.akim));
    zeminDonemi(D.donemi(h));
  };
  renk(0);
  const sec = (i) => {
    if (i === aktif) return;
    aktif = i;
    noktalar.forEach((n, j) => n.setAttribute('aria-selected', String(j === i)));
    renk(i);
  };
  serit.addEventListener(
    'scroll',
    () => {
      const i = Math.round(serit.scrollLeft / Math.max(1, serit.clientWidth));
      sec(Math.min(liste.length - 1, Math.max(0, i)));
    },
    { passive: true },
  );
  const dur = () => (durdu = true);
  serit.addEventListener('pointerdown', dur, { passive: true });
  serit.addEventListener('touchstart', dur, { passive: true });
  for (const n of noktalar)
    n.addEventListener('click', () => {
      durdu = true;
      serit.scrollTo({ left: Number(n.dataset.hkNokta) * serit.clientWidth, behavior: hareketAz() ? 'auto' : 'smooth' });
    });
  if (liste.length < 2 || hareketAz() || navigator.webdriver) return;
  // sayfa bellekteyken (başka sekmede) beklenir, dönünce sürer
  const zaman = setInterval(() => {
    if (durdu || document.hidden || !serit.isConnected) return;
    serit.scrollTo({ left: ((aktif + 1) % liste.length) * serit.clientWidth, behavior: 'smooth' });
  }, 8000);
  // sayfa yeniden çizilince eski zamanlayıcı kalmasın
  vitrinZamani && clearInterval(vitrinZamani);
  vitrinZamani = zaman;
}
let vitrinZamani = null;

// ---------- okuma ----------
let calarAboneligi = null;

function eserFigur(e, i, h, x) {
  const g = gorselSec(e);
  if (!g) return '';
  const oran = gorselOrani(g);
  const yer = [e.tarih, e.muze].filter(Boolean).join(' · ');
  return `<figure class="hk-eser" data-test="hk-eser">
    <button type="button" class="hk-eser-resim" data-hk-eser="${i}" aria-label="${kacis(eserBaslik(e))}: büyüt"${oran ? ` style="aspect-ratio:${oran.toFixed(4)}"` : ''}>${resimHtml(e, 960)}</button>
    <figcaption><b>${kacis(eserBaslik(e))}</b>${h.dizi && e.sid ? `<span>${kacis(D.sanatciAdi(e.sid))}</span>` : ''}${yer ? `<span>${kacis(yer)}</span>` : ''}${x.bag ? `<span class="hk-bag">${kacis(x.bag)}</span>` : ''}</figcaption>
  </figure>`;
}

function okumaUstYazisi(h) {
  if (h.dizi) {
    const dz = D.dizi(h.dizi);
    return `${dz ? `<a href="#/dizi/${encodeURIComponent(dz.id)}">${kacis(dz.ad)}</a>` : ''}`;
  }
  const y = D.yillar(h.id);
  return `${kacis(D.sanatciAdi(h.id))}${y ? ` · ${kacis(y)}` : ''}`;
}

function baglantiKarti(h, ust) {
  return `<a class="hk-bag-kart" href="${D.yaziAdresi(h)}" data-test="hk-bag-kart"><span class="hk-bag-resim" data-hk-kapak="${kacis(h.id)}"></span><span><small>${kacis(ust)}</small><b>${kacis(h.baslik)}</b><em>${kacis(D.sureYazisi(h))}</em></span></a>`;
}

function sonHtml(h) {
  const parcalar = [];
  parcalar.push(`<div class="hk-eylemler" data-test="hk-eylemler">
    <button type="button" data-hk-begen aria-pressed="${D.begenildi(h.id)}" data-test="hk-begen">${ikon('kalp', 20, 1.7)}<span>Beğen</span></button>
    <button type="button" data-hk-sonra aria-pressed="${D.sonradaMi(h.id)}" data-test="hk-sonra">${ikon('isaret', 20, 1.7)}<span>Sonra oku</span></button>
    <button type="button" data-hk-paylas data-test="hk-paylas">${ikon('paylas', 20, 1.7)}<span>Paylaş</span></button>
  </div>`);
  if (!h.dizi) parcalar.push('<section class="hk-son-bolum hk-daha" data-hk-daha hidden></section>');
  if (h.dizi) {
    const sonraki = H.diziSiradaki(depo.katalog, h.dizi, h.id, depo.yerler, 2);
    if (sonraki.length) parcalar.push(`<section class="hk-son-bolum" data-test="hk-siradaki-bolum"><h2 class="hk-ust">Sıradaki bölüm</h2>${sonraki.map((b) => baglantiKarti(b, D.sanatciAdlari(b))).join('')}</section>`);
    const ilgili = [...new Set(h.sanatcilar)].map(D.hikaye).filter(Boolean);
    if (ilgili.length) parcalar.push(`<section class="hk-son-bolum"><h2 class="hk-ust">Sanatçı hikâyeleri</h2>${ilgili.map((x) => baglantiKarti(x, D.sanatciAdi(x.id))).join('')}</section>`);
  } else {
    const bag = H.baglantilar(h, new Set(depo.hikayeler.map((x) => x.id)));
    if (bag.length) parcalar.push(`<section class="hk-son-bolum" data-test="hk-baglantilar"><h2 class="hk-ust">Bağlantılı yazılar</h2>${bag.map((b) => baglantiKarti(D.hikaye(b.id), b.iliski || D.sanatciAdi(b.id))).join('')}</section>`);
  }
  // Z4i: "Galeride": sanatçının (dizide sanatçıların) Galeri sayfası
  const galeride = (h.dizi ? h.sanatcilar : [h.id]).filter((sid) => d.harita && d.harita.get(sid));
  if (galeride.length)
    parcalar.push(
      `<section class="hk-son-bolum hk-galeride" data-test="hk-galeride"><h2 class="hk-son-baslik">Galeride</h2><ul>${galeride
        .map((sid) => {
          const ad = D.sanatciAdi(sid);
          return `<li><a href="#/sanatci/${encodeURIComponent(sid)}" data-test="hk-galeride-sanatci"><span class="hk-harf" aria-hidden="true">${kacis([...ad][0] || '')}</span><span><b>${kacis(ad)}</b><small>Sanatçı sayfası · eserleri, notları</small></span>${ikon('ileri', 15, 1.8)}</a></li>`;
        })
        .join('')}</ul></section>`,
    );
  const k = H.kaynaklar(h);
  if (k.length)
    parcalar.push(`<section class="hk-son-bolum hk-kaynaklar" data-test="hk-kaynaklar"><h2 class="hk-ust">Kaynaklar</h2><ul>${k.map((x) => `<li><a href="${kacis(/^https?:\/\//i.test(x.adres) ? x.adres : '#')}" target="_blank" rel="noopener">${kacis(x.baslik)}</a></li>`).join('')}</ul></section>`);
  return `<section class="hk-son" data-hk-son data-test="hk-son">${parcalar.join('')}</section>`;
}

export async function hikayeSayfasi(id) {
  if (!(await veriHazir(location.hash))) return;
  const h = D.hikaye(id);
  if (!h) return yokCiz();
  return okumaCiz(h);
}
export async function diziBolumSayfasi(diziId, bolumId) {
  if (!(await veriHazir(location.hash))) return;
  const h = D.yazi(bolumId);
  if (!h || h.dizi !== diziId) return yokCiz();
  return okumaCiz(h);
}
function yokCiz() {
  ciz(`<header class="ust"><button class="geri" type="button" data-geri="#/hikayeler" aria-label="Geri">${ikon('geri', 22, 1.8)}</button><div class="ust-yazi"><h1 tabindex="-1">Bu yazı bulunamadı</h1></div></header><p class="ikincil"><a href="#/hikayeler">Bütün hikâyeler</a></p>`);
}

async function okumaCiz(h) {
  const no = cizimNo();
  const adres = location.hash;
  const eserler = await D.hikayeEserleri(h);
  if (!guncelMi(no) || location.hash !== adres) return;
  const eserSira = new Map(eserler.map((x, i) => [x.kimlik, i]));
  const kapakK = H.kapakEseri(h) && H.eserKimligi(H.kapakEseri(h));
  const kapak = eserler.find((x) => x.kimlik === kapakK);
  const s = D.satir(h);
  let kapakGoruldu = false;
  const metin = H.bloklar(h)
    .map((b) => {
      if (b.tur === 'paragraf') return `<p class="hk-p" data-p="${b.no}">${kacis(b.metin)}</p>`;
      if (b.tur === 'araBaslik') return `<h2 class="hk-ara" data-sesyeri="b${b.bolum}">${b.yillar ? `<small>${kacis(b.yillar)}</small>` : ''}${kacis(b.baslik)}</h2>`;
      if (b.tur === 'kapanis') return '<hr class="hk-ayrac" aria-hidden="true">';
      const k = H.eserKimligi(b.eser);
      // kapak yazının başında; metinde ikinci kez çıkmaz
      if (k === kapakK && !kapakGoruldu) return (kapakGoruldu = true), '';
      const i = eserSira.get(k);
      return i == null ? '' : eserFigur(eserler[i].eser, i, h, b.eser);
    })
    .join('');
  const kapakG = kapak && gorselSec(kapak.eser);
  ciz(`${sayfaZemini(D.donemi(h))}
    <article class="hk-okuma" data-hk-okuma data-test="hk-okuma" data-id="${kacis(h.id)}">
      <div class="bsy-kapak hk-okuma-kapak${kapakG ? '' : ' bos'}">
        ${kapakG ? `<button type="button" class="bsy-kapak-resim" data-hk-eser="${eserSira.get(kapakK)}" aria-label="${kacis(eserBaslik(kapak.eser))}: büyüt">${resimHtml(kapak.eser, 1280, { tembel: false })}</button>` : ''}
        <div class="bsy-kapak-ust"><button class="geri" type="button" data-geri="#/hikayeler" aria-label="Geri">${ikon('geri', 22, 1.8)}</button>${s.dinlenebilir ? `<button type="button" class="bsy-cam" data-hk-kulaklik aria-label="Dinle" data-test="hk-kulaklik">${ikon('kulaklik', 20, 1.7)}</button>` : ''}</div>
      </div>
      <header class="hk-bas">
        <p class="hk-ust">${okumaUstYazisi(h)}</p>
        <h1 class="hk-baslik" tabindex="-1" data-sesyeri="baslik">${kacis(h.baslik)}</h1>
        ${h.altBaslik ? `<p class="hk-alt" data-sesyeri="altBaslik">${kacis(h.altBaslik)}</p>` : ''}
        <div class="hk-meta"><span>${h.dizi ? `${kacis(s.sanatci)}<br>` : ''}${kacis(D.sureYazisi(h))}</span>${s.dinlenebilir ? `<button type="button" class="bsy-dugme hk-dinle" data-hk-dinle-hap data-test="hk-dinle">${ikon('kulaklik', 18, 1.7)}<span>Dinle</span></button>` : ''}</div>
        ${kapak ? `<p class="hk-kapak-kunye">Kapak: ${kacis(eserBaslik(kapak.eser))}${kapak.eser.tarih ? `, ${kacis(kapak.eser.tarih)}` : ''}</p>` : ''}
      </header>
      <div class="hk-metin" data-hk-metin>${metin}</div>
      ${sonHtml(h)}
      <div class="bsy-cubuk hk-cubuk" data-hk-cubuk inert><button type="button" class="bsy-cubuk-dugme" data-geri="#/hikayeler" aria-label="Geri">${ikon('geri', 22, 1.8)}</button><b>${kacis(h.dizi ? (D.dizi(h.dizi) || {}).ad || '' : D.sanatciAdi(h.id))}</b>${s.dinlenebilir ? `<button type="button" class="bsy-cubuk-dugme" data-hk-kulaklik aria-label="Dinle">${ikon('kulaklik', 20, 1.7)}</button>` : '<span class="bsy-cubuk-dugme" aria-hidden="true"></span>'}</div>
      <div class="hk-ic-calar" data-hk-ic-calar data-test="hk-ic-calar" hidden></div>
    </article>`);
  const kok = ekran.querySelector('[data-hk-okuma]');
  const sanatci = D.sanatci(H.ilgiliSanatcilar(h)[0]);
  ekranRengi(kapak ? kapak.eser : null, akimRenk(sanatci && sanatci.akim));
  kapaklariDoldur(kok);
  okumaYeriniKur(kok, h);
  dahaFazlaEser(kok, h);
  calariBagla(kok, h);
  const tumEserler = eserler.map((x) => x.eser);
  kok.addEventListener('click', (ev) => {
    const t = ev.target;
    const e = t.closest('[data-hk-eser]');
    if (e) return eserleriAc(tumEserler, Number(e.dataset.hkEser));
    if (t.closest('[data-hk-kulaklik], [data-hk-dinle-hap]')) return kulaklik(kok, h);
    const b = t.closest('[data-hk-begen]');
    if (b) {
      b.setAttribute('aria-pressed', String(D.begenDegistir(h.id)));
      return;
    }
    const so = t.closest('[data-hk-sonra]');
    if (so) {
      const simdi = D.sonraOkuDegistir(h.id);
      so.setAttribute('aria-pressed', String(simdi));
      bildir(simdi ? 'Sonra okunacaklara eklendi.' : 'Sonra okunacaklardan çıkarıldı.', { sure: 2500 });
      return;
    }
    if (t.closest('[data-hk-paylas]')) return paylas(h);
    const p = t.closest('.hk-p');
    if (p && C.c.hikaye && C.c.hikaye.id === h.id && C.c.caliyor) C.paragrafaGit(Number(p.dataset.p));
  });
}

function eserleriAc(eserler, baslangic) {
  if (!eserler.length || !(baslangic >= 0)) return;
  goruntuleyiciAc({ eserler, baslangic, notu: (e) => notuIcin(e.sid)(e), ...gorselTercihi() });
}

async function paylas(h) {
  const metin = `${h.baslik} · ${D.sanatciAdlari(h)}${h.altBaslik ? `\n${h.altBaslik}` : ''}`;
  const url = `${location.origin}${location.pathname}${D.yaziAdresi(h)}`;
  try {
    if (navigator.share) return await navigator.share({ title: h.baslik, text: metin, url });
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(`${metin}\n${url}`);
    bildir('Bağlantı kopyalandı.', { sure: 2500 });
  } catch {
    bildir('Paylaşılamadı.', { sure: 2500 });
  }
}

async function dahaFazlaEser(kok, h) {
  const yer = kok.querySelector('[data-hk-daha]');
  if (!yer) return;
  const l = await D.digerEserler(h);
  if (!l.length || !yer.isConnected) return;
  yer.hidden = false;
  yer.innerHTML = `<h2 class="hk-ust">Daha fazla eser</h2><p class="hk-son-not">${kacis(D.sanatciAdi(h.id))}: yazıda anılmayan ${l.length} eser</p>
    <div class="hk-yatay hk-daha-serit" data-test="hk-daha">${l.map((e, i) => `<button type="button" class="hk-daha-eser" data-daha="${i}" aria-label="${kacis(eserBaslik(e))}: büyüt"><span>${resimHtml(e, 400)}</span><b>${kacis(eserBaslik(e))}</b>${e.tarih ? `<small>${kacis(e.tarih)}</small>` : ''}</button>`).join('')}</div>`;
  yer.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-daha]');
    if (b) eserleriAc(l, Number(b.dataset.daha));
  });
}

// Okuma yeri: ekranın üstüne yakın çizgiyi geçen son paragraf; sona gelince bitti. Açılınca kalınan paragrafa kayar.
function okumaYeriniKur(kok, h) {
  const toplam = H.paragraflar(h).length;
  const cubuk = kok.querySelector('[data-hk-cubuk]');
  if (!('IntersectionObserver' in window)) return;
  const bas = kok.querySelector('.hk-bas');
  new IntersectionObserver(([g]) => {
    const acik = !g.isIntersecting && g.boundingClientRect.top < 0;
    cubuk.classList.toggle('acik', acik);
    cubuk.toggleAttribute('inert', !acik);
  }).observe(bas);
  let enIleri = 0;
  const yaz = (p, sonda) => {
    if (!kok.isConnected) return;
    if (!sonda && p <= enIleri) return;
    enIleri = Math.max(enIleri, p);
    const eski = D.yer(h.id);
    if (!sonda && p === 0 && !eski) return;
    D.yerYaz(h.id, H.ilerle(eski, { paragraf: p, toplam, sonda }));
  };
  // çizgi ekranın üstünden %30 aşağıda
  const goz = new IntersectionObserver(
    (l) => {
      for (const g of l) if (g.isIntersecting) yaz(Number(g.target.dataset.p), false);
    },
    { rootMargin: '-30% 0px -69% 0px' },
  );
  for (const p of kok.querySelectorAll('.hk-p')) goz.observe(p);
  new IntersectionObserver((l) => l.some((g) => g.isIntersecting) && yaz(toplam, true)).observe(kok.querySelector('[data-hk-son]'));
  // kalınan yer (geri dönüşte sayfa zaten kaldığı yerde: bellekten gelir)
  const y = D.yer(h.id);
  const hedef = C.c.hikaye && C.c.hikaye.id === h.id ? C.parcaParagrafi() : y && !y.bitti && y.paragraf > 0 ? y.paragraf : null;
  if (hedef == null || hedef <= 0) return;
  const kaydir = () => {
    const p = kok.querySelector(`.hk-p[data-p="${hedef}"]`);
    if (p && kok.isConnected) window.scrollTo(0, p.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.25);
  };
  let dokundu = false;
  const birak = () => (dokundu = true);
  window.addEventListener('pointerdown', birak, { once: true, passive: true });
  requestAnimationFrame(kaydir);
  setTimeout(() => !dokundu && kaydir(), 700); // tembel görseller yerleşince bir kez daha
}

// ---------- okuma içinde dinleme ----------
function kulaklik(kok, h) {
  const c = C.c;
  if (c.hikaye && c.hikaye.id === h.id) return C.degistir();
  // ekranın üstündeki paragraftan (yazının başındaysa kalınan yerden)
  const ust = [...kok.querySelectorAll('.hk-p')].find((p) => p.getBoundingClientRect().bottom > window.innerHeight * 0.3);
  const no = ust ? Number(ust.dataset.p) : 0;
  C.baslat(h, no > 0 ? { paragraf: no } : {});
}

// Yazının içindeki çalar (uygulamadaki `.ic-calar`): üstte ilerleme, bölüm adı (dokununca tam ekran) ve süre;
// altta hız, −15, oynat, +15, kapat
function icCalarHtml(c) {
  const g = C.gecenSure();
  const t = C.toplamSure();
  return `<span class="hk-ic-ilerleme" aria-hidden="true"><i style="width:${t ? ((g / t) * 100).toFixed(2) : 0}%"></i></span>
    <div class="hk-ic-ust">
      <button type="button" class="hk-ic-bolum" data-hk-tam aria-label="Tam ekran çalar: ${kacis(C.bolumBasligi())}" data-test="hk-tam-ac"><b>${kacis(C.bolumBasligi())}</b>${ikon('yukari', 14, 2.2)}</button>
      <small data-hk-sure>${S.saat(g)} / ${S.saat(t)}${c.bekliyor ? ' · yükleniyor' : ''}</small>
    </div>
    <div class="hk-ic-satir">
      <button type="button" class="hk-ic-hiz" data-hk-hiz aria-label="Hız ${S.hizYazisi(c.hiz)}" data-test="hk-hiz">${S.hizYazisi(c.hiz)}</button>
      <button type="button" data-hk-geri aria-label="15 saniye geri">${ikon('geri-15', 24, 1.6)}</button>
      <button type="button" class="hk-ic-oynat" data-hk-oynat aria-label="${c.caliyor ? 'Duraklat' : 'Oynat'}" data-test="hk-oynat">${ikon(c.caliyor ? 'duraklat' : 'oynat', 20, 1.8)}</button>
      <button type="button" data-hk-ileri aria-label="15 saniye ileri">${ikon('ileri-15', 24, 1.6)}</button>
      <button type="button" class="hk-ic-kapat" data-hk-kapat aria-label="Çaları kapat" data-test="hk-kapat">${ikon('kapat', 18, 1.8)}</button>
    </div>`;
}

let sonParagraf = null;
// Kullanıcı az önce kaydırdıysa ekran okunan paragrafı izlemez
let dokunma = 0;
if (typeof window !== 'undefined') for (const o of ['touchmove', 'wheel']) window.addEventListener(o, () => (dokunma = Date.now()), { passive: true });
function calariBagla(kok, h) {
  if (calarAboneligi) calarAboneligi();
  const calarEl = kok.querySelector('[data-hk-ic-calar]');
  calarEl.addEventListener('click', (ev) => {
    const x = (q) => ev.target.closest(q);
    if (x('[data-hk-oynat]')) C.degistir();
    else if (x('[data-hk-kapat]')) C.kapat();
    else if (x('[data-hk-tam]')) C.tamEkranSec(true);
    else if (x('[data-hk-hiz]')) C.hizSec();
    else if (x('[data-hk-geri]')) C.atla(-15);
    else if (x('[data-hk-ileri]')) C.atla(15);
  });
  const guncelle = (c, neden) => {
    if (!kok.isConnected) return;
    const bu = c.hikaye && c.hikaye.id === h.id;
    kok.classList.toggle('dinleniyor', !!bu);
    calarEl.hidden = !bu;
    document.documentElement.classList.toggle('hk-calar-acik', !!bu);
    for (const k of kok.querySelectorAll('[data-hk-kulaklik], [data-hk-dinle-hap]')) {
      k.setAttribute('aria-pressed', String(!!(bu && c.caliyor)));
      const y = k.querySelector('span');
      if (y) y.textContent = bu && c.caliyor ? 'Dinleniyor' : 'Dinle';
    }
    if (!bu) {
      paragrafiBirak(kok);
      return;
    }
    if (neden === 'tik') {
      const g = C.gecenSure();
      const t = C.toplamSure();
      const cizgiEl = calarEl.querySelector('.hk-ic-ilerleme i');
      if (cizgiEl) cizgiEl.style.width = `${t ? ((g / t) * 100).toFixed(2) : 0}%`;
      const sureEl = calarEl.querySelector('[data-hk-sure]');
      if (sureEl) sureEl.textContent = `${S.saat(g)} / ${S.saat(t)}`;
    } else {
      // yeniden çizilince odaktaki düğme odakta kalsın (klavye)
      const od = document.activeElement && calarEl.contains(document.activeElement) ? [...document.activeElement.attributes].find((x) => x.name.startsWith('data-hk-')) : null;
      calarEl.innerHTML = icCalarHtml(c);
      if (od) {
        const y = calarEl.querySelector(`[${od.name}]`);
        if (y) y.focus({ preventScroll: true });
      }
    }
    // başlık ve bölüm başlıkları okunurken onlar öne çıkar
    const parca = c.parcalar && c.parcalar[c.sira];
    const yer = parca && parca.yer;
    const anahtar = !yer ? null : yer.tur === 'bolumBasligi' ? `b${yer.no}` : yer.tur === 'paragraf' ? null : yer.tur;
    for (const el of kok.querySelectorAll('[data-sesyeri]')) el.classList.toggle('okunan', el.dataset.sesyeri === anahtar);
    // okunan paragraf öne çıkar, söylenen kelimeler renkle ilerler
    const no = C.parcaParagrafi();
    const p = no == null ? null : kok.querySelector(`.hk-p[data-p="${no}"]`);
    if (sonParagraf && sonParagraf !== p) paragrafiBirak(kok);
    if (p && c.akis) {
      if (!p.dataset.ham) p.dataset.ham = p.textContent;
      const a = S.ayir(c.akis, c.kelime);
      p.classList.add('okunan');
      p.innerHTML = `<span class="hk-soylenen">${kacis(a.okunan)}</span>${kacis(a.kalan)}`;
      if (p !== sonParagraf && c.caliyor && Date.now() - dokunma > 4000) {
        const r = p.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.12 || r.bottom > window.innerHeight * 0.75)
          window.scrollTo({ top: r.top + window.scrollY - window.innerHeight * 0.25, behavior: hareketAz() ? 'auto' : 'smooth' });
      }
      sonParagraf = p;
    }
  };
  calarAboneligi = C.dinle(guncelle);
  guncelle(C.c, 'yeni');
}
function paragrafiBirak(kok) {
  for (const el of kok.querySelectorAll('[data-sesyeri].okunan')) el.classList.remove('okunan');
  for (const p of kok.querySelectorAll('.hk-p.okunan')) {
    p.classList.remove('okunan');
    if (p.dataset.ham != null) p.textContent = p.dataset.ham;
  }
  sonParagraf = null;
}

// ---------- dizi sayfası ----------
export async function diziSayfasi(id) {
  if (!(await veriHazir(location.hash))) return;
  const dz = D.dizi(id);
  if (!dz) return yokCiz();
  const bolumler = H.diziBolumleri(depo.katalog, dz.id);
  const il = H.diziIlerleme(depo.katalog, dz.id, depo.yerler);
  const sira = H.siradakiBolum(depo.katalog, dz.id, depo.yerler);
  const dugme = il.bitti ? 'Baştan oku' : il.baslandi ? 'Devam et' : 'Başla';
  const ilk = bolumler[0];
  ciz(`${sayfaZemini(ilk ? D.donemi(ilk) : '')}
    <section class="hk-dizi" data-hk-dizi data-test="hk-dizi">
      <header class="ust hk-dizi-ust"><button class="geri" type="button" data-geri="#/hikayeler" aria-label="Geri">${ikon('geri', 22, 1.8)}</button></header>
      ${kolajHtml(dz, 'buyuk')}
      <p class="hk-ust">Dizi · ${bolumler.length} bölüm · ${H.diziOkumaDakikasi(depo.katalog, dz.id)} dk okuma</p>
      <h1 class="hk-baslik" tabindex="-1">${kacis(dz.ad)}</h1>
      ${dz.aciklama ? `<p class="hk-alt">${kacis(dz.aciklama)}</p>` : ''}
      ${il.baslandi ? `<div class="hk-dizi-ilerleme">${cizgi(il.oran)}<span>${il.okunan} / ${il.toplam} bölüm okundu</span></div>` : ''}
      ${sira ? `<a class="bsy-dugme" href="${D.yaziAdresi(sira)}" data-test="hk-dizi-basla">${dugme}</a>` : ''}
      <ul class="hk-liste" data-test="hk-dizi-bolumler">${bolumler
        .map((b) => {
          const s = H.bolumDurumu(b, D.yer(b.id));
          const sag = s.tur === 'okundu' ? '<span class="hk-sag okundu">Okundu</span>' : s.tur === 'yarim' ? `<span class="hk-sag">${s.kalanDk} dk kaldı</span>` : '';
          return `<li><a href="${D.yaziAdresi(b)}" data-test="hk-dizi-bolum"><span class="hk-liste-resim" data-hk-kapak="${kacis(b.id)}"></span><span class="hk-liste-yazi"><b>${kacis(b.baslik)}</b><small>${kacis(D.sanatciAdlari(b))} · ${H.okumaDakikasi(b.kelime)} dk</small></span>${sag}</a></li>`;
        })
        .join('')}</ul>
    </section>`);
  const kok = ekran.querySelector('[data-hk-dizi]');
  kolajlariDoldur(kok, 960);
  kapaklariDoldur(kok);
  if (ilk) {
    const s = D.sanatci(ilk.sanatcilar[0]);
    ekranRengi(D.kapakBul(ilk), akimRenk(s && s.akim));
  }
}
