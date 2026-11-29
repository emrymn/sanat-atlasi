# Gemini görevi: daha iyi görsel adayları bul (İş 174)

Sen yalnız **arıyorsun**. Hiçbir şey indirme, depoda `gorsel_arama/adaylar/` dışında hiçbir dosyaya dokunma, git
kullanma. İndirmeyi, aynı eser olup olmadığını ve boyutu `scripts/gorsel_arama.py indir` kendisi denetler; senin
yazdığın yanlış bir aday zarar vermez, yalnız boşa gider.

## Girdi

`gorsel_arama/parti-001.json`, `parti-002.json` … Her birinde 40 eser:

```json
{"ad": "00e990afa037057c", "sanatci": "Petrus Christus", "eser": "Madonna and Child in a Niche", "yil": 1450,
 "muze": "Museum Boijmans Van Beuningen", "wikidata": "Q…", "simdiki_px": 1772,
 "simdiki_gorsel": "https://gorsel.noracloud.ai/b/00e990afa037057c.jpg", "commons_dosyasi": "…jpg"}
```

`simdiki_px`: elimizdeki en büyük kopyanın uzun kenarı. `simdiki_gorsel`: uygulamadaki görsel (1280 px); önce ona bak.
`cekim_ipucu` doluysa görsel büyük olsa da müzede fotoğraf makinesiyle çekilmiş olabilir (EXIF ya da dosya adı).
Bunlarda önce `simdiki_gorsel`e bak: gerçekten çerçeve, duvar, yansıma, eğiklik ya da soluk renk varsa `"temiz"` aday
ara; görsel düz ve temizse (müzenin kendi çekimi gibi) atla.

## Ne arıyorsun

Aynı eserin (aynı tablo, aynı yüz; kopyası, atölye versiyonu, gravürü değil) iki türden daha iyi görseli:

- `"neden": "buyuk"` — daha yüksek çözünürlük. En az `simdiki_px × 1.25` ve en az 1600 px uzun kenar.
- `"neden": "temiz"` — şimdiki görsel kötü çekilmişse (çerçeve, duvar, yansıma, parlama, eğik açı, soluk ya da
  bozuk renk, düşük ışık) daha temiz bir çekim. En az şimdiki kadar büyük olmalı.

Şimdiki görsel zaten iyi ve büyük bir kaynaktan geliyorsa o eseri atla. Bulamadığın eseri yazma.

Her yere bakabilirsin, ama **önce eserin kendi müzesine bak**: müzeler genelde en büyük ve en temiz çekimi
(çerçevesiz, düz ışıkta) verir. Commons'taki dosya çoğu zaman ya bizdekinin aynısı ya da müzeden alınmış küçük bir
kopyadır. Sıra:
1. Eserin bulunduğu müzenin koleksiyon sitesi / açık erişim (Met, Rijksmuseum, National Gallery of Art, Getty,
   Mauritshuis, Louvre, Prado, Uffizi, National Gallery London, Orsay, Belvedere, Kunsthistorisches, Ermitaj,
   Art Institute of Chicago, Cleveland, Yale, Kimbell, Städel, Gemäldegalerie, Alte Pinakothek, Brera …).
   Eserin müzesi girdideki `muze` alanında.
2. Google Arts & Culture (müzenin kendi yüklediği yüksek çözünürlüklü çekim).
3. Wikimedia Commons'taki daha büyük dosya (özellikle "Google Art Project" yüklemeleri).
4. WikiArt ve öteki kaynaklar.
Aynı esere farklı kaynaklardan 2–3 aday ver: biri müzeden, biri Commons'tan gibi. Betik sırayla dener.

## Adres kuralı

En iyisi `url`'nin **doğrudan görsel dosyasının** adresi olması (tarayıcıda açınca yalnız resim gelir) ve sitenin
verdiği **en büyük** boyu göstermesi. Örnekler:
- Commons: `https://upload.wikimedia.org/wikipedia/commons/a/ab/Dosya.jpg` (küçük resim `/thumb/` adresi değil)
- Met: `https://images.metmuseum.org/CRDImages/…/original/….jpg`
- NGA ve IIIF kullanan müzeler (Getty, Yale, Kimbell, Brooklyn, Rijksmuseum…): `…/full/max/0/default.jpg`
- Google Arts & Culture: sayfadaki görselin `lh3.ggpht.com` / `lh3.googleusercontent.com` adresi, sonuna `=s0`
  (ya da `=w4000`) eklenmiş
- WikiArt: `uploads*.wikiart.org/…jpg` (sonundaki `!Large.jpg` gibi ek olmadan)

**Doğrudan dosya adresini bulamazsan müzenin eser sayfasının adresini `url`'ye yazman da olur**: betik sayfadaki ana
görseli kendisi bulur. Yalnız sayfa gerçekten o eserin sayfası olsun (arama sonucu ya da koleksiyon listesi değil).

Eserin sayfasını da `sayfa` alanına yaz (kontrol için).

## Çıktı

Her parti için aynı numarayla `gorsel_arama/adaylar/parti-001.json`:

```json
{"adaylar": [
  {"ad": "00e990afa037057c", "url": "https://…/full/max/0/default.jpg", "sayfa": "https://…",
   "kaynak": "diger", "neden": "buyuk", "not": "Boijmans koleksiyon sitesi, 6000 px"}
]}
```

- `ad`: girdideki `ad`, aynen.
- `kaynak`: şunlardan biri, değilse `diger`: `commons`, `met`, `aic`, `cma`, `nga`, `rijks`, `yuag`, `smk`.
- Bir esere en çok 3 aday, en iyi bildiğin önce. Betik sırayla dener, geçen ilkini alır.
- `not`: kısa; tahmini boyutu ve neden daha iyi olduğunu yaz.

Parti parti ilerle; her parti bitince dosyasını yaz ve kaç esere aday bulduğunu söyle. Yarıda kalırsan, yazılmış
partileri yeniden yapma.
