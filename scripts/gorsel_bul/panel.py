"""Karşılaştırma paneli (tek HTML sayfası, küçük resimler panel/k/ altında) ve CSV çıktıları."""
import csv
import html
import json

KARAR_AD = {'oner': 'Öneri', 'elle': 'Elle bak', 'bulunamadi': 'Bulunamadı'}


def _boy(g, y):
    return f'{g}×{y}' if g and y else '?'


def ozet(k):
    """Panel ve CSV için bir eserin düz özeti."""
    e, m = k['eser'], k.get('mevcut') or {}
    s = k['adaylar'][k['secilen']] if 'secilen' in k else None
    reddedilen = {}
    for a in k.get('adaylar') or []:
        if a is not s:
            for n in (a.get('sorun') or [])[:1]:
                n = n.split(':')[0].split('(')[0].strip()
                reddedilen[n] = reddedilen.get(n, 0) + 1
    o = {
        'kimlik': e['kimlik'], 'grup': e.get('grup', ''), 'sanatci': e.get('sanatci', ''), 'eser': e.get('eser', ''),
        'baslik': e.get('katalog_basligi', ''), 'yil': e.get('yil', ''), 'muze': e.get('muze', ''),
        'wikidata': e.get('wikidata') or k.get('bulunan_qid', ''), 'not': e.get('not', ''),
        'durum': k.get('durum', ''), 'mevcut_url': e.get('mevcut_url', ''),
        'mevcut_boy': _boy(m.get('genislik'), m.get('yukseklik')), 'mevcut_kamera': m.get('kamera', ''),
        'mevcut_lisans': ((m.get('lisans') or {}).get('ad') or ''), 'mevcut_kaynak': e.get('kaynak', ''),
        'bakilan': ', '.join(k.get('bakilan') or []), 'aday_sayisi': len(k.get('adaylar') or []),
        'reddedilenler': '; '.join(f'{n} ×{c}' for n, c in sorted(reddedilen.items(), key=lambda x: -x[1])),
    }
    if s:
        es = s.get('eslesme') or {}
        o.update({
            'aday_kaynak': s['kaynak'], 'aday_url': s['tam'], 'aday_sayfa': s.get('sayfa') or '',
            'aday_boy': _boy(s.get('genislik'), s.get('yukseklik')),
            'cozunurluk_orani': s.get('cozunurluk_orani') or '',
            'lisans': (s.get('lisans') or {}).get('ad', ''), 'lisans_sinif': (s.get('lisans') or {}).get('sinif', ''),
            'lisans_kaynak': (s.get('lisans') or {}).get('kaynak', ''), 'lisans_url': (s.get('lisans') or {}).get('url', ''),
            'iyilesme': '; '.join(s.get('iyilesme') or []), 'sorun': '; '.join(s.get('sorun') or []),
            'bilgi': '; '.join(s.get('bilgi') or []), 'baglanti': s.get('baglanti') or '',
            'eslesme': f"{es.get('inlier', '')} nokta, NCC {es.get('ncc', '')}",
            'perspektif_farki': es.get('perspektif_farki', ''), 'renk_farki': es.get('renk_farki', ''),
            'bayt': s.get('bayt') or '',
        })
    return o


def csvleri_yaz(kayitlar, klasor):
    ozetler = [ozet(k) for k in kayitlar]
    bulunan = [o for o in ozetler if o['durum'] in ('oner', 'elle')]
    yok = [o for o in ozetler if o['durum'] not in ('oner', 'elle')]
    alan_b = ['kimlik', 'durum', 'sanatci', 'eser', 'baslik', 'muze', 'wikidata', 'mevcut_boy', 'aday_boy',
              'cozunurluk_orani', 'aday_kaynak', 'aday_url', 'aday_sayfa', 'lisans', 'lisans_sinif', 'lisans_kaynak',
              'iyilesme', 'sorun', 'bilgi', 'baglanti', 'eslesme', 'perspektif_farki', 'renk_farki', 'mevcut_url', 'not']
    alan_y = ['kimlik', 'grup', 'sanatci', 'eser', 'baslik', 'yil', 'muze', 'wikidata', 'mevcut_url', 'mevcut_kaynak',
              'mevcut_boy', 'durum', 'bakilan', 'aday_sayisi', 'reddedilenler', 'not']
    for ad, satir, alan in (('oneriler.csv', bulunan, alan_b), ('bulunamayanlar.csv', yok, alan_y)):
        with open(klasor / ad, 'w', encoding='utf-8-sig', newline='') as f:  # BOM: Excel Türkçe karakterleri doğru açsın
            w = csv.DictWriter(f, alan, extrasaction='ignore')
            w.writeheader()
            w.writerows(satir)


def html_yaz(kayitlar, yol):
    veri = []
    for k in kayitlar:
        o = ozet(k)
        o['k'] = f"k/{o['kimlik']}-m.jpg"
        o['a'] = f"k/{o['kimlik']}-a.jpg" if 'secilen' in k else ''
        veri.append(o)
    sayilar = {d: sum(1 for o in veri if o['durum'] == d) for d in ('oner', 'elle')}
    sayilar['bulunamadi'] = len(veri) - sayilar['oner'] - sayilar['elle']
    yol.parent.mkdir(parents=True, exist_ok=True)
    js = json.dumps(veri, ensure_ascii=False).replace('</', '<\\/')
    yol.write_text(SAYFA.replace('{{VERI}}', js).replace('{{TOPLAM}}', str(len(veri)))
                   .replace('{{ONER}}', str(sayilar['oner'])).replace('{{ELLE}}', str(sayilar['elle']))
                   .replace('{{YOK}}', str(sayilar['bulunamadi'])), encoding='utf-8')


SAYFA = r'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Görsel karşılaştırma paneli</title>
<meta name="claude:search" content="Sanat eserlerinin şimdiki görselleriyle müze ve Wikimedia Commons'tan bulunan daha iyi kopyalarını yan yana gösteren karşılaştırma paneli. Her eserde çözünürlük, parlama, perspektif, renk ve çerçeve farkları, lisans ve bağlantılar yazılı; öneriler onaylanıp komut olarak kopyalanır. Siyah beyaz, kırmızı vurgulu, tarifeli bir düzen.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0e0e0e);--ink:light-dark(#111,#f2f2f2);--soft:light-dark(#666,#a3a3a3);--rule:light-dark(#d8d8d8,#2c2c2c);--red:light-dark(#e4002b,#ff4d6a);--chip:light-dark(#f2f2f2,#1c1c1c)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Archivo,system-ui,sans-serif;overflow-x:clip}
a{color:inherit}
header{border-top:10px solid var(--ink);padding:28px 16px 18px;max-width:1240px;margin:0 auto}
h1{font-stretch:112%;font-weight:800;font-size:clamp(32px,6vw,52px);line-height:1.05;margin:0 0 18px}
.say{display:flex;flex-wrap:wrap;gap:8px 36px;margin:0 0 18px}
.say div{display:flex;flex-direction:column}
.say b{font-stretch:112%;font-weight:800;font-size:clamp(34px,6vw,56px);line-height:1}
.say span{color:var(--soft);font-size:14px}
.say .o b{color:var(--red)}
nav{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:2px solid var(--ink)}
nav .ic{max-width:1240px;margin:0 auto;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button,input{font:inherit;font-size:16px;color:inherit}
nav button{min-height:44px;padding:0 14px;border:2px solid var(--ink);background:var(--bg);cursor:pointer;font-weight:600}
nav button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
nav input{min-height:44px;flex:1 1 200px;padding:0 12px;border:2px solid var(--ink);background:var(--bg)}
button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid var(--red);outline-offset:2px}
main{max-width:1240px;margin:0 auto;padding:8px 16px 80px}
article{border-bottom:1px solid var(--rule);padding:22px 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.1fr);gap:16px}
@media(max-width:860px){article{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.bilgi{grid-column:1/-1}}
figure{margin:0;display:flex;flex-direction:column;gap:6px}
figure .kutu{background:var(--chip);aspect-ratio:1;display:flex;align-items:center;justify-content:center;overflow:hidden}
figure img{max-width:100%;max-height:100%;object-fit:contain;display:block}
figcaption{font-size:13px;color:var(--soft)}
figcaption b{color:var(--ink);font-size:15px}
.bos{color:var(--soft);font-size:14px;padding:12px;text-align:center}
h2{font-size:20px;line-height:1.2;margin:0 0 2px;font-weight:700}
.alt{color:var(--soft);font-size:14px;margin:0 0 10px}
.etiket{display:inline-block;font-size:13px;font-weight:700;padding:2px 8px;margin-bottom:8px;border:2px solid var(--ink)}
.etiket.oner{background:var(--red);border-color:var(--red);color:#fff}
ul{margin:0 0 8px;padding:0;list-style:none;font-size:15px}
li{padding-left:18px;position:relative}
li::before{position:absolute;left:0;font-weight:800}
.iyi li::before{content:"+"}
.kotu li::before{content:"−";color:var(--red)}
.kotu li{color:var(--red)}
.bil li::before{content:"?"}
dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;font-size:14px;margin:8px 0}
dt{color:var(--soft)}dd{margin:0;overflow-wrap:anywhere}
.not{font-size:14px;background:var(--chip);padding:6px 10px;margin:6px 0}
.onay{display:flex;align-items:center;gap:8px;min-height:44px;font-weight:600;cursor:pointer}
.onay input{width:22px;height:22px;accent-color:var(--red)}
.alt-cubuk{position:fixed;left:0;right:0;bottom:0;background:var(--ink);color:var(--bg);z-index:3}
.alt-cubuk .ic{max-width:1240px;margin:0 auto;padding:10px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.alt-cubuk button{min-height:44px;padding:0 16px;background:var(--red);color:#fff;border:0;font-weight:700;cursor:pointer}
.alt-cubuk code{font-size:13px;overflow-wrap:anywhere;flex:1 1 260px}
.yok{grid-template-columns:120px minmax(0,1fr)}
.yok figure .kutu{aspect-ratio:1}
details{font-size:14px;color:var(--soft)}
</style>
</head>
<body>
<header>
<h1>{{ONER}} eserde daha iyi görsel hazır</h1>
<div class="say">
<div class="o"><b>{{ONER}}</b><span>öneri: aynı eser, açık lisans, açıkça daha iyi</span></div>
<div><b>{{ELLE}}</b><span>elle bak: aynı eser, kazanç ya da bir sorun belirsiz</span></div>
<div><b>{{YOK}}</b><span>bulunamadı</span></div>
<div><b>{{TOPLAM}}</b><span>eser tarandı</span></div>
</div>
<p class="alt">Her aday şimdiki görselle öznitelik eşleşmesiyle aynı esere oturtuldu; ölçüler bu ortak bölgeden. Bağlantılar indirilip gerçek görsel olduğu denetlendi. R2'de hiçbir şey değişmedi: onayladıklarını aşağıdaki komutla aday dosyasına aktarırsın.</p>
</header>
<nav><div class="ic">
<button data-f="oner" aria-pressed="true">Öneri</button>
<button data-f="elle" aria-pressed="false">Elle bak</button>
<button data-f="bulunamadi" aria-pressed="false">Bulunamadı</button>
<button data-f="hepsi" aria-pressed="false">Hepsi</button>
<input id="ara" type="search" placeholder="Sanatçı, eser ya da kimlik ara" aria-label="Ara">
</div></nav>
<main id="liste"></main>
<div class="alt-cubuk"><div class="ic"><span id="secsay">0 onay</span><code id="komut"></code><button id="kopyala" type="button">Komutu kopyala</button></div></div>
<script id="veri" type="application/json">{{VERI}}</script>
<script>
{
const veri = JSON.parse(document.getElementById('veri').textContent);
const kac = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AD = {oner:'Öneri', elle:'Elle bak', bulunamadi:'Bulunamadı'};
const KAYNAK = {commons:'Wikimedia Commons', met:'The Met', aic:'Art Institute of Chicago', nga:'National Gallery of Art', cma:'Cleveland Museum of Art', smk:'SMK', rijks:'Rijksmuseum', ek:'Dış aday'};
let suzgec = 'oner', arama = '';
let onay = new Set();
try { onay = new Set(JSON.parse(localStorage.getItem('gorselBulOnay') || '[]')); } catch {}
const durum = o => (o.durum === 'oner' || o.durum === 'elle') ? o.durum : 'bulunamadi';
const liste = s => s ? '<ul>' + s.split('; ').map(x => `<li>${kac(x)}</li>`).join('') + '</ul>' : '';
const bag = (u, t) => u ? `<a href="${kac(u)}" target="_blank" rel="noopener">${kac(t)}</a>` : '';
function kart(o) {
  const d = durum(o);
  const ust = `<h2>${kac(o.eser || o.baslik)}</h2><p class="alt">${kac(o.sanatci)}${o.yil ? ' · ' + kac(o.yil) : ''}${o.muze ? ' · ' + kac(o.muze) : ''}</p>`;
  const not = o.not ? `<div class="not">Not: ${kac(o.not)}</div>` : '';
  const mevcut = `<figure><div class="kutu"><img loading="lazy" src="${kac(o.k)}" alt="Şimdiki görsel"></div><figcaption><b>Şimdiki</b> · ${kac(o.mevcut_boy)} px${o.mevcut_kamera ? ' · ' + kac(o.mevcut_kamera) : ''}</figcaption></figure>`;
  if (d === 'bulunamadi') {
    return `<article class="yok">${mevcut}<div class="bilgi"><span class="etiket">${AD[d]}</span>${ust}${not}
      <dl><dt>Bakılan</dt><dd>${kac(o.bakilan || '—')}</dd><dt>Aday</dt><dd>${kac(o.aday_sayisi)} denendi${o.reddedilenler ? ': ' + kac(o.reddedilenler) : ''}</dd>
      <dt>Wikidata</dt><dd>${o.wikidata ? bag('https://www.wikidata.org/wiki/' + o.wikidata, o.wikidata) : 'yok'}</dd>
      <dt>Kimlik</dt><dd>${kac(o.kimlik)}</dd></dl></div></article>`;
  }
  const secili = onay.has(o.kimlik);
  return `<article>${mevcut}
    <figure><div class="kutu"><img loading="lazy" src="${kac(o.a)}" alt="Aday görsel"></div><figcaption><b>Aday</b> · ${kac(o.aday_boy)} px · ${kac(KAYNAK[o.aday_kaynak] || o.aday_kaynak)}</figcaption></figure>
    <div class="bilgi"><span class="etiket ${d}">${AD[d]}</span>${ust}
    <div class="iyi">${liste(o.iyilesme)}</div><div class="kotu">${liste(o.sorun)}</div><div class="bil">${liste(o.bilgi)}</div>${not}
    <dl><dt>Lisans</dt><dd>${kac(o.lisans || '?')} <span style="color:var(--soft)">(${kac(o.lisans_kaynak)})</span></dd>
    <dt>Eşleşme</dt><dd>${kac(o.eslesme)}; perspektif farkı ${kac(o.perspektif_farki)}°, renk ΔE ${kac(o.renk_farki)}</dd>
    <dt>Denetim</dt><dd>${kac(o.baglanti)}</dd>
    <dt>Bağlantı</dt><dd>${bag(o.aday_url, 'tam görsel')} · ${bag(o.aday_sayfa, 'kaynak sayfası')}${o.wikidata ? ' · ' + bag('https://www.wikidata.org/wiki/' + o.wikidata, o.wikidata) : ''}</dd>
    <dt>Kimlik</dt><dd>${kac(o.kimlik)}</dd></dl>
    <label class="onay"><input type="checkbox" data-k="${kac(o.kimlik)}" ${secili ? 'checked' : ''}> Onayla</label></div></article>`;
}
function ciz() {
  const q = arama.toLocaleLowerCase('tr');
  const s = veri.filter(o => (suzgec === 'hepsi' || durum(o) === suzgec) && (!q || [o.sanatci, o.eser, o.baslik, o.kimlik, o.muze].join(' ').toLocaleLowerCase('tr').includes(q)));
  document.getElementById('liste').innerHTML = s.length ? s.map(kart).join('') : '<p class="alt">Bu süzgeçte eser yok.</p>';
  komut();
}
function komut() {
  const k = [...onay];
  document.getElementById('secsay').textContent = `${k.length} onay`;
  document.getElementById('komut').textContent = k.length ? `python3 scripts/gorsel_bul/bul.py aktar ${k.join(',')}` : 'Onayladığın eserler burada komuta dönüşür.';
}
for (const b of document.querySelectorAll('nav button')) b.addEventListener('click', () => {
  suzgec = b.dataset.f;
  for (const x of document.querySelectorAll('nav button')) x.setAttribute('aria-pressed', x === b);
  ciz();
});
document.getElementById('ara').addEventListener('input', e => { arama = e.target.value; ciz(); });
document.getElementById('liste').addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.k;
  if (!k) return;
  e.target.checked ? onay.add(k) : onay.delete(k);
  try { localStorage.setItem('gorselBulOnay', JSON.stringify([...onay])); } catch {}
  komut();
});
document.getElementById('kopyala').addEventListener('click', async () => {
  const b = document.getElementById('kopyala');
  try { await navigator.clipboard.writeText(document.getElementById('komut').textContent); b.textContent = 'Kopyalandı'; }
  catch { b.textContent = 'Kopyalanamadı: metni seç'; }
  setTimeout(() => { b.textContent = 'Komutu kopyala'; }, 1800);
});
ciz();
}
</script>
</body>
</html>
'''
_ = html
