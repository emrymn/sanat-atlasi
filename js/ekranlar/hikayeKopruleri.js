// SB2 · Hikâyeleri sitenin öbür yerlerine bağlar (uygulamadaki HikayeKopruleri.swift, Z4i: "ressamın sayfası onun
// hikâyesine göndersin"; harita, Bugün ve geri bağlantı da):
//   - Sanatçı sayfası (Galeri): künyenin altında hikâye kartı ve "Temalarda" bölümleri
//     (SC6: uygulamadaki SanatciSayfasi.swift / HikayeKopruleri.swift `SanatciHikayeKarti`, `SanatciDiziBolumleri`:
//     "Oku" ve "Hikâyeyi dinle · N dk", ardından "Temalarda")
//   - Yolculuk: durak penceresinde o konunun sanatçılarının hikâyeleri (yatay şerit; dokununca pencere kapanır)
//   - Bugün: "Resmi gezdin" kısmında günün sanatçısının hikâyesi
// "Oku" yazıyı Hikâyeler'de açar; "Hikâyeyi dinle" tam ekran çaları bulunulan yerde açar (küçük çalar altta kalır).
// Ekran yer tutucuyu yazar (`kartYeri`, `dizilerYeri`, `seritYeri`), çizimden sonra `kopruleriDoldur(kok)` çağırır;
// hikâyeler henüz inmediyse bir kez iner. Hikâyesi olmayan sanatçıda yer tutucu boş kalır.
import { kacis } from '../yardimci.js';
import { ikon } from '../tasarim.js';
import * as H from '../hikayeler.js';
import * as D from './hikayeDeposu.js';
import { tamEkrandaDinle } from './hikayeTamCalar.js';

const { depo } = D;

export const kartYeri = (sid, { palet = 'tema', etiket = 'Hikâyesi' } = {}) =>
  `<div class="hk-kopru-yer" data-hk-kopru="kart" data-sid="${kacis(sid)}" data-palet="${palet}" data-etiket="${kacis(etiket)}"></div>`;
export const dizilerYeri = (sid) => `<div class="hk-kopru-yer" data-hk-kopru="diziler" data-sid="${kacis(sid)}"></div>`;
export const seritYeri = (sidler, { baslik = 'Hikâyeler', palet = 'tema' } = {}) =>
  `<div class="hk-kopru-yer" data-hk-kopru="serit" data-sid="${kacis(sidler.join(','))}" data-palet="${palet}" data-baslik="${kacis(baslik)}"></div>`;

function kartHtml(h, el) {
  const s = D.satir(h);
  const sure = D.sureYazisi(h);
  return `<section class="hk-kopru-kart palet-${kacis(el.dataset.palet || 'tema')}" data-test="hk-kopru-kart" aria-label="${kacis(el.dataset.etiket)}: ${kacis(h.baslik)}">
    <a class="hk-kopru-ust" href="${D.yaziAdresi(h)}" data-test="hk-kopru-oku-kart">
      <span class="hk-kopru-kapak" data-hk-kopru-kapak="${kacis(h.id)}" aria-hidden="true"></span>
      <span class="hk-kopru-yazi"><small>${kacis(el.dataset.etiket)}</small><b>${kacis(h.baslik)}</b><span>${kacis(sure)}</span></span>
    </a>
    <div class="hk-kopru-dugmeler">
      <a class="hk-kopru-hap${s.dinlenebilir ? '' : ' dolu'}" href="${D.yaziAdresi(h)}" data-test="hk-kopru-oku">${ikon('sekme-hikayeler', 17, 1.7)}<span>Oku</span></a>
      ${s.dinlenebilir ? `<button type="button" class="hk-kopru-hap dolu" data-hk-kopru-dinle="${kacis(h.id)}" data-test="hk-kopru-dinle">${ikon('kulaklik', 17, 1.7)}<span>Hikâyeyi dinle · ${s.dinlemeDk} dk</span></button>` : ''}
    </div>
  </section>`;
}
function dizilerHtml(l) {
  return `<section class="hk-kopru-diziler" data-test="hk-kopru-diziler" aria-label="Temalarda">
    <h2 class="hk-ust">Temalarda</h2>
    <ul>${l
      .map((b) => {
        const dz = D.dizi(b.dizi);
        return `<li><a href="${D.yaziAdresi(b)}" data-test="hk-kopru-bolum"><span class="hk-kopru-kucuk" data-hk-kopru-kapak="${kacis(b.id)}" aria-hidden="true"></span><span class="hk-kopru-bolum-yazi"><small>${kacis(dz ? dz.ad : '')} · ${b.bolumSirasi}. bölüm</small><b>${kacis(b.baslik)}</b></span>${ikon('ileri', 15, 1.8)}</a></li>`;
      })
      .join('')}</ul>
  </section>`;
}
function seritHtml(l, el) {
  return `<section class="hk-kopru-serit palet-${kacis(el.dataset.palet || 'tema')}" data-test="hk-kopru-serit" aria-label="${kacis(el.dataset.baslik)}">
    <h3 class="hk-ust">${kacis(el.dataset.baslik)}</h3>
    <div class="hk-kopru-serit-ic">${l
      .map((h) => {
        const s = D.satir(h);
        return `<a class="hk-serit-kutu" href="${D.yaziAdresi(h)}" data-test="hk-serit-kutu"><span class="hk-serit-kapak" data-hk-kopru-kapak="${kacis(h.id)}" aria-hidden="true"></span><small>${kacis(s.sanatci)}</small><b>${kacis(h.baslik)}</b><span>${s.okumaDk} dk</span></a>`;
      })
      .join('')}</div>
  </section>`;
}

function kapaklar(kok) {
  for (const el of kok.querySelectorAll('[data-hk-kopru-kapak]:not([data-dolu])')) {
    el.dataset.dolu = '1';
    const h = D.yazi(el.dataset.hkKopruKapak);
    if (h) D.kapakBul(h).then((e) => e && (el.innerHTML = D.resimHtml(e, 400)));
  }
}

export async function kopruleriDoldur(kok) {
  if (!kok) return;
  const yerler = [...kok.querySelectorAll('[data-hk-kopru]:not([data-dolu])')];
  if (!yerler.length) return;
  try {
    await D.hikayeleriYukle();
  } catch {
    return;
  }
  for (const el of yerler) {
    if (!el.isConnected || el.dataset.dolu) continue;
    el.dataset.dolu = '1';
    const tur = el.dataset.hkKopru;
    if (tur === 'kart') {
      const h = D.hikaye(el.dataset.sid);
      el.innerHTML = h ? kartHtml(h, el) : '';
    } else if (tur === 'diziler') {
      const l = H.sanatcininBolumleri(depo.katalog, el.dataset.sid);
      el.innerHTML = l.length ? dizilerHtml(l) : '';
    } else if (tur === 'serit') {
      const l = el.dataset.sid
        .split(',')
        .map((x) => D.hikaye(x))
        .filter(Boolean);
      el.innerHTML = l.length ? seritHtml(l, el) : '';
    }
    kapaklar(el);
  }
}

// "Dinle": bulunulan yerde tam ekran çalar (her ekranda; yer tutucular sayfa belleğinde de çalışsın diye belgede)
if (typeof document !== 'undefined')
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-hk-kopru-dinle]');
    if (!b) return;
    const h = D.yazi(b.dataset.hkKopruDinle);
    if (h) tamEkrandaDinle(h);
  });
