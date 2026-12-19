# Kararlar

Tarifte (CLAUDE.md) açık bırakılan ya da yorum gerektiren yerlerde verdiğim kararlar.

## Mimari

1. **Derleme adımı yok.** Düz HTML/CSS ve ES modülleri; GitHub Pages depo kökünü olduğu gibi sunar. Yayın için GitHub Actions gerekmez. `.github/workflows/testler.yml` yalnızca testleri çalıştırır, yayın yapmaz.
2. **Yönlendirme `#/…` (hash) ile.** Pages'te alt yol ve 404 sorunu çıkmaz; tüm yollar göreli. Yerel sunucu (`scripts/sunucu.mjs`) uygulamayı `/sanat-atlasi/` alt yolunda sunar, böylece testler göreli yolları da sınar.
3. **Geri düğmesi** uygulamanın kendi gezinme yığınını kullanır (iOS ana ekran uygulamasında tarayıcı geri düğmesi yok). Yığın boşsa üst sayfaya gider.
4. **Bağımlılık:** çalışma zamanında hiç yok. Testler için yalnızca `@playwright/test` 1.56.1 (sabit sürüm). Birim testleri Node'un yerleşik `node:test`'i ile.
5. **Yazı tipi:** başlık ve okuma metinleri için Google Fonts'tan Literata (service worker önbelleğe alır), yoksa Iowan Old Style / Georgia. Arayüz için sistem sans-serif'i (iPhone'da San Francisco).
6. **Açık tema** renkleri tarifte yoktu: zemin `#FBFAF7`, yüzey `#FFFFFF`, mürekkep `#24201B`, vurgu `#8A5A12`. Koyu temada tarifte olmayan ikincil mürekkep/çizgi/doğru/yanlış renklerini koyu zemine göre açtım.
7. **İkon** özgün: kemerli bir pencere içinde güneş ve tepeler (sepya paleti). `icons/ikon.svg` kaynak, PNG'ler `scripts/ikonlar.mjs` ile üretilir. Maskable sürüm de var.

## Wikidata ve görseller

8. **Doğum yılı doğrulaması:** tarifteki ±3 yıl kuralı yıl hassasiyetindeki tarihler için aynen uygulanır. Ancak antik ve ortaçağ sanatçılarında Wikidata tarihleri çoğu zaman “yaklaşık” ya da yüzyıl hassasiyetinde. Bu yüzden:
   - tarih “yaklaşık” nitelendirmeliyse (P1480) ya da on yıl hassasiyetindeyse ±10 yıl,
   - yüzyıl hassasiyetindeyse ±100 yıl,
   - doğum yılı MÖ olan (antik) sanatçılarda en az ±15 yıl (Emre'nin isteği; Phidias böylece eşleşir).

   Bu genişletme yalnızca sanatçının kendisini doğrulamak için. Eser atfı kuralı değişmedi: eser yalnızca doğrulanmış QID'e P170 ile bağlıysa alınır (P84 “mimar” Aşama 1'de bırakıldı, bkz. 40). Bu kurallarla bile doğrulanamayan sanatçılar tahmin edilmez; listesi aşağıda.
9. **Grup sanatçılar** (Limbourg kardeşler gibi): P31 değeri insan grubu, kardeş grubu, ikili ya da üçlü ise kabul edilir. `dogum` boşsa doğum yılı denetimi yapılmaz.
10. **Kuşkulu atıflar elenir:** yaratıcı iddiasında P5102 (ifadenin niteliği) varsa ve değeri “atıf” (Q230768) değilse (ör. “muhtemelen”, “tartışmalı”) eser alınmaz. Yalnızca en iyi sıradaki (`wdt:`) iddialar kullanılır.
11. **Eser başlığı** sırasıyla `tr`, `en`, `mul` etiketinden. Üçü de yoksa eser atlanır. Yıl P571'in en erkeni.
12. **Önbellek sırası:** IndexedDB kaydı 30 günden yeniyse o kullanılır. Değilse `data/eserler_onbellek.json`'daki kayıt (dosya 30 günden yeniyse) kullanılır. O da yoksa ya da eskiyse canlı sorgu yapılır. Eski bir veri varsa hemen o gösterilir, yenilemesi arka planda yapılır (açılış hiç beklemez). Çevrimdışıyken hiç sorgu yapılmaz.
13. **`data/eserler_onbellek.json`** bu ortamdan Wikidata'ya erişilebildiği için `scripts/onbellek.mjs` ile üretildi ve depoya eklendi. Dosya yoksa uygulama yine çalışır (testi var).
14. **Pekiştirme havuzu:** her sanatçı için ilk 12 eser kullanılır (önce kurs eserleri, sonra Wikidata'da en çok site bağlantısı olanlar). Göz At'ta 40'a kadar Wikidata eseri ve tüm kurs eserleri görünür. Az bilinen eserler soruları gereksiz zorlaştırmasın diye.
15. **Görsel URL'leri:** veride bazı Commons dosya adları zaten `%xx` kodlu (ör. `Hostinn%C3%A9`). İki kez kodlanmasınlar diye önce çözülüp sonra `encodeURIComponent` ile kodlanır.
16. **Görsel açılmazsa** (soru kartında, cevaptan önce) aynı sanatçının başka bir eseri otomatik denenir. Izgarada 400 px küçük görsel açılmazsa 800 px sürümü denenir (çevrimdışı indirme yalnızca 800 px'leri saklar).
17. **Görsel önbelleği ve boyut:** Commons'ın `Special:FilePath` yönlendirmeleri CORS başlığı göndermiyor. Bu yüzden görseller service worker'da “opak” yanıt olarak saklanır ve gerçek boyutları okunamaz. 300 MB sınırı ve LRU silme, görsel başına tahmini boyutla çalışır (400 px ≈ 60 KB, 800 px ≈ 180 KB). Ayarlar ekranı ayrıca tarayıcının bildirdiği toplam kullanımı gösterir.
18. **“Bayatken yeniden doğrula”** görseller için 30 günle sınırlı. Commons dosyaları pratikte değişmediği için her gösterimde yeniden indirilmez, 30 günden eskiyse arka planda yenilenir. Böylece kota ve veri kullanımı korunur.
19. **Çevrimdışı indirme** yalnızca açık sanatçıların pekiştirme havuzundaki görselleri (sanatçı başına ≤12, 800 px) indirir. Hepsi açıkken ≈170 × 12 × 180 KB ≈ 360 MB yapar. Bu 300 MB sınırını aşar; o zaman en eski kullanılanlar silinir.

## Tekrar sistemi ve oturumlar

20. **Oturum uzunluğu** = “günlük kart sayısı”. Tur bitince “Bir tur daha” sunulur; günlük sayı katı bir üst sınır değil, ana sayfada “Bugün X / 20 kart” olarak görünür.
21. **Yeni sanatçı sınırı (günde 8)**, bir sanatçı ilk kez cevaplandığında sayılır. Hazırlanıp gösterilmeyen kartlar sayılmaz.
22. **Kart seçim önceliği:** (1) vadesi gelmiş (küçük kutu önce), (2) zayıf (kutu ≤1 ya da isabet <%60), (3) yeni (doğum yılı sırasıyla, günlük sınır içinde), (4) diğerleri (en uzun süredir görülmeyen önce). Böylece vadesi gelen kart olmasa da pratik yapılabilir.
23. **Vadesi gelmemiş bir kartta doğru cevap** kutuyu ilerletmez (ek pratik, aralıkları bozmasın). Yanlış cevap her zaman kutuyu 0'a indirir.
24. **Yanlış cevap:** sanatçı 3–5 kart sonra aynı oturumda tekrar gelir (başka bir eserle). Bir sanatçı bir oturumda en çok 3 kez tekrar eklenir (sonsuz döngü olmasın).
25. **Karışık kip:** iki ayrı skor tutulur (`sanatci`, `akim`). Kart, iki skordan biri vadeliyse vadeli sayılır. Herhangi bir soru yanlışsa kart oturumda tekrar gelir. Seçim ağırlıkları: vadeli 6, zayıf 4, yeni 3, diğer 1.
26. **“Hepsi, dönem sırasıyla”:** kartlar önce önceliğe göre seçilir, sonra akımların kronolojik sırasına dizilir. Böylece tur yalnızca ilk akımlarda takılı kalmaz.
27. **Görselleri olmayan sanatçılar** (kurs eseri yok, Wikidata doğrulanamadı) pekiştirmeye girmez. Göz At'ta “doğrulanmış görsel bulunamadı” yazar.
28. **Cevap sonrası:** karışık kipte ilk sorunun cevabı hemen renklenir ve altında “Hangi akım?” açılır. Tam geri bildirim ikinci sorudan sonra gelir. Cevaptan sonra seçeneklerde sanatçıların yılları da görünür (karşılaştırarak öğrenmek için). “Nasıl tanırım?” için `taninma` yoksa (kurs sanatçıları) `kurs_notu` gösterilir.
29. **Soru görseli** büyütülebilir. Cevaptan önce görüntüleyicide başlık ve kaynak gizlidir (cevabı ele vermesin).

## Çeldiriciler

30. Tarifteki üç kademeye ek olarak, 3 seçenek hâlâ dolmazsa **zamanca en yakın sanatçılar** yedek olarak kullanılır (her zaman 4 seçenek olsun). Her kademede açık sanatçılar önce gelir. Aynı ada sahip iki kayıt aynı soruda yer almaz.
31. **Tarihi bilinmeyen sanatçılar:** yalnızca ölüm yılı biliniyorsa yaşam 60 yıl varsayılır, yalnızca doğum yılı biliniyorsa da öyle. İkisi de yoksa akımın ortalama orta yılı ±30 alınır.
32. **Akım sorusu:** komşular karışık sırayla alınır (en fazla 3). Kalan seçenekler `sira` farkı en küçük akımlardır.

## Kilit, ilerleme, depolama

33. **Kilitli sanatçılar**, açık bir akımın listesinde gri ve tıklanamaz görünür (“Konu N'de açılır”; ek, sayıya göre: 3'te, 9'da…). Bağlantıyla açılırsa sayfası görünür, ama “Konu N işlenince pekiştirmeye girer” notu çıkar.
34. **İlerleme** localStorage'da (`sanat-atlasi:ilerleme`) tutulur ve IndexedDB'ye yansıtılır. localStorage boşalırsa IndexedDB'den geri gelir. Ayrıca `navigator.storage.persist()` istenir.
35. **Yedek biçimi:** `{uygulama, surum, tarih, ilerleme}` JSON. Geri yüklemede doğrulanır, bozuksa anlaşılır bir Türkçe hata verir, onay ister.
36. **Güncellemeler:** yeni service worker hemen etkinleşir, ama sayfa kendiliğinden yenilenmez (yarım kalan tur kaybolmasın). Bunun yerine “Yeni sürüm hazır · Yenile” bildirimi çıkar. Sürüm çıkarırken `sw.js` içindeki `SURUM` artırılmalı.
37. **Konu 47 ve 61** (“PDF yok”) ile sanatçısı olmayan konular da İlerleme'de işaretlenebilir. Hiçbir şey açmazlar, “sanatçı yok” yazar.

## Testler

38. Uçtan uca testler dış servislere gitmez: Commons görselleri, Wikidata API/SPARQL, Google Fonts ve `eserler_onbellek.json` fikstürlerle yanıtlanır (`tests/fixtures/`). Service worker'ın isteklerini de yakalamak için `PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1` kullanılır. Tarayıcı Chromium; iPhone 13 görünüm alanı, dokunma ve kullanıcı ajanı taklit edilir (bu ortamda WebKit yok).

## Wikidata'da doğrulanamayan sanatçılar

`scripts/onbellek.mjs` çalıştırıldığında QID'i doğrulanamayan sanatçılar (tahmin edilmez; varsa yalnızca kurs eserleriyle görünürler):

- **Laokoon heykeltıraşları (Hagesandros, Athenodoros, Polydoros):** Wikidata'da arama sonucu yok ve kurs eseri de yok. Bu yüzden görseli yok, pekiştirmeye girmez; yalnızca Göz At'ta metniyle görünür.

Ayrıca **Francis Bacon** doğru QID'e (Q154340) bağlandı, ama eserleri telif kapsamında olduğu için Wikidata'da görseli (P18) olan eseri yok. Kurs eseri de olmadığından pekiştirmeye girmez.

Daha önce doğrulanamayan iki sanatçı Emre'nin isteğiyle düzeltildi (2026-10-20):
- **Phidias:** Wikidata'da doğum MÖ 490, veride MÖ 480. Antik toleransı (±15) ile eşleşti (Q177302, 12 eser).
- **Tintoretto:** `ad_arama` “Tintoretto” → “Jacopo Tintoretto” yapıldı (veride tek içerik değişikliği; Emre istedi). Asıl ressam bulundu (Q9319, 40 eser).

Önbellek: 169 sanatçı, 5483 Wikidata eseri (sanatçı başına en fazla 40), üretim tarihi 2026-10-20.

## Aşama 1 · Yalnızca resim (2026-10-20)

39. **Ne resim sayılır:** resim (tuval/pano), fresk ve duvar resmi, sunak resmi, panel resmi, triptik/poliptik/diptik, minyatür ve el yazması süslemesi, desen/çizim/karton, gravür/baskı/ahşap baskı/litografi/poster, pastel ve suluboya. Heykel, rölyef, mimari (bina, mimari öğe, mimari plan), mobilya, mozaik, vitray, duvar halısı, sikke çıkarılır. Mozaik, vitray ve duvar halısı listede olmadığı için çıkarıldı.
40. **Wikidata eserleri:** tür, P31'in alt sınıf zinciriyle (P279*) belirlenir. Kurallar `js/wikidata.js` içinde (`RESIM_KOKLERI`, `RESIM_TURLERI`, `RESIM_DISI_KOKLER`):
    - Eser, P31'lerinden biri bir resim kökünün alt sınıfıysa ya da doğrudan bir resim türüyse alınır. Doğrudan resim türleri: resim dizisi, fresk döngüsü, predella, desco da parto, poster…
    - P31'lerinden biri resim kökü taşımayan bir resim dışı türse eser çıkarılır. Örneğin hem sunak hem heykel olan oyma bir sunak çıkar.
    - Bu kökler önbellekteki 5483 eserin 379 farklı P31 sınıfı tek tek incelenerek seçildi. Örneğin “altarpiece” Wikidata'da mobilyanın da alt sınıfı; bu yüzden mobilya yalnızca resim kökü taşımayan sınıflarda eleyici sayılır.
    - Mimar ilişkisi (P84) artık kullanılmıyor. Yalnızca sınıfı bilinmeyen “sanat eseri” gibi genel türler de alınmaz.
41. **Kurs eserleri:** Commons dosyasının Wikidata öğesi iki yoldan arandı:
    - P18 (221 dosyadan 97'si eşleşti),
    - Commons yapılandırılmış verisi “digital representation of” (P6243; 57 dosya daha).
    
    Eşleşen öğe resim türündeyse karar “resim” oldu (122 eser). Eşleşmeyen ya da yanlış öğeye giden dosyalara başlıktan karar verdim. Örneğin Garden of Earthly Delights'ın P6243'ü bir filme, Impression Sunrise'ınki “19. yüzyıl” öğesine gidiyordu. Bu kararlar aşağıdaki tabloda; tamamı `data/eser_turleri.json`'da. `sanatcilar.json` değişmedi; süzgeç uygulama tarafında (`js/resim.js`). Tabloda olmayan yeni bir kurs eseri varsayılan olarak gösterilir.
42. **Gösterilmeyen sanatçılar:** hiç resmi kalmayanlar, Göz At'tan, pekiştirmeden ve yanlış şıklardan otomatik çıkar. Örnekler: Phidias, Donatello, Brunelleschi, Alberti, Michelozzo, Pisano'lar, Arnolfo, Giambologna, Maderno, Soufflot, Jefferson, Garnier, Jean Arp, Max Ernst (resimleri telifli olduğundan Wikidata'da görseli yok), Francis Bacon.
43. **Ana uğraşı heykel ya da mimari olan sanatçılar:** Bernini, Canova ve Rodin'in Wikidata'da birkaç tuval resmi ya da çok sayıda heykel etüdü/deseni var. Palladio, Le Vau, Le Nôtre, Hardouin-Mansart ve Barry & Pugin'de kalanlar mimari çizim. Ghiberti, Cellini ve Greenough'da birer desen ya da vitray tasarımı kalıyor.
    - Bu sanatçıları üslupla tanımak resimden olmaz; Emre de örnek olarak istemişti. Bu yüzden `data/eser_turleri.json` → `ana_ugras_disi` listesiyle gizlendiler.
    - **Bramante kaldı:** Brera'daki *Kolondaki İsa* ve *Herakleitos ile Demokritos* gibi gerçek resimleri var.
44. **Gizlenen akımlar:** resim sanatçısı kalmayan *Antik Yunan ve Roma* ve *Romanesk* Göz At'ta, akım şıklarında ve akım çubuklarında görünmez. Komşu listelerinde geçseler de şık olarak seçilmezler.
45. **Eski önbellekler:** önbellek dosyası `surum: 2` taşır; IndexedDB kayıtları da sürümlüdür. Heykel ve mimari içerebilen eski kayıtlar kullanılmaz, yeniden sorgulanır.
46. **Önbellek** kayıtlı QID'lerle yalnızca resimler için yeniden üretildi (`ESERLER=1 node scripts/onbellek.mjs`): 4862 eser.

### Başlığa göre karar verilen kurs eserleri

| Eser | Karar | Neden |
| --- | --- | --- |
| Phidias · Three Goddesses, Parthenon alınlığı | çıkarıldı | alınlık heykeli |
| Phidias · Parthenon alınlık heykelleri ve “Üç Tanrıça” (Elgin Marbles) | çıkarıldı | alınlık heykelleri |
| Phidias · Parthenon frizi (Panathenaia Alayı) ve metoplar (Lapitler ve Kentaurlar) | çıkarıldı | friz ve metop rölyefleri |
| Phidias · Olympia'daki Zeus heykeli | çıkarıldı | heykel (görsel bir canlandırma) |
| Polykleitos · Canon (Kanōn) – inceleme | çıkarıldı | heykel (Doryphoros) |
| Diotisalvi · Pisa Baptistry (Pisa Vaftizhanesi) | çıkarıldı | mimari |
| Nicola Pisano · Pulpit (Kürsü) – Annunciation and Nativity panosu | çıkarıldı | mermer kürsü, rölyef |
| Nicola Pisano · Pisa Vaftizhanesi kürsüsü (pulpit) | çıkarıldı | mermer kürsü, rölyef |
| Cimabue · Crucifix | resim | boyalı haç (ahşap pano resmi) |
| Duccio di Buoninsegna · Christ's Entry into Jerusalem (Maestà arka yüzü) | resim | Maestà pano resmi (Wikidata eşleşmesi yanlış öğeye gidiyor) |
| Duccio di Buoninsegna · Last Supper (Maestà arka yüzü) | resim | Maestà pano resmi |
| Giotto di Bondone · Lamentation | resim | fresk |
| Giotto di Bondone · Scrovegni Şapeli'ndeki çalışmalar | resim | fresk döngüsü |
| Giotto di Bondone · Last Judgment | resim | fresk |
| Giotto di Bondone · Arena Şapeli (Scrovegni Chapel) freskleri | resim | fresk döngüsü |
| Giotto di Bondone · The Expulsion of the Money Changers | resim | fresk |
| Domenico di Michelino · Dante'yi Divine Comedy ile gösteren resim | resim | pano resmi (Wikidata eşleşmesi sanatçının kendisine gidiyor) |
| Lorenzo Ghiberti · Baptistery of San Giovanni bronz kapıları; Gates of Paradise | çıkarıldı | bronz kapı rölyefleri |
| Lorenzo Ghiberti · Competition Panel, Abraham (İshak'ın Kurban Edilmesi yarışma paneli) | çıkarıldı | bronz rölyef |
| Lorenzo Ghiberti · Competition Panel – Abraham and Isaac (Sacrifice of Isaac) | çıkarıldı | bronz rölyef |
| Lorenzo Ghiberti · The Gates of Paradise (Porta del Paradiso) – Eastern Door | çıkarıldı | bronz kapı rölyefleri |
| Lorenzo Ghiberti · The Story of Jacob and Esau (Gates of Paradise panosu) | çıkarıldı | bronz rölyef |
| Masaccio · The Holy Trinity (fresk) | resim | fresk |
| Donatello · David | çıkarıldı | bronz heykel |
| Donatello · Feast of Herod (vaftiz kurnası rölyefi) | çıkarıldı | bronz rölyef |
| Andrea Mantegna · Camera Picta (Camera degli Sposi) | resim | fresk (Wikidata eşleşmesi bir üslup öğesine gidiyor) |
| Leon Battista Alberti · Palazzo Rucellai | çıkarıldı | mimari |
| Filippo Brunelleschi · Competition Panel, Abraham (İshak'ın Kurban Edilmesi yarışma paneli) | çıkarıldı | bronz rölyef |
| Pietro Perugino · Christ Giving the Keys to Saint Peter | resim | fresk |
| Albrecht Dürer · Adam and Eve (Adem ile Havva) | resim | gravür (Wikidata eşleşmesi bir çevrim içi sergiye gidiyor) |
| Albrecht Dürer · Alberti's Veil / perspektif aletleri diyagramları | resim | ahşap baskı |
| Quentin Metsys · The Moneylender and His Wife | resim | pano resmi |
| Hans Baldung Grien · Aristotle and Phyllis | resim | ahşap baskı (Wikidata eşleşmesi bir edebî konuya gidiyor) |
| Hans Baldung Grien · The Bewitched Groom (Büyülenmiş Seyis) | resim | ahşap baskı |
| Hieronymus Bosch · Garden of Earthly Delights | resim | triptik (Wikidata eşleşmesi bir filme gidiyor) |
| Leonardo da Vinci · Vitruvian Man | resim | desen |
| Leonardo da Vinci · The Virgin and Child with Saint Anne | resim | pano resmi |
| Leonardo da Vinci · Anatomi çalışmaları (defter sayfaları) | resim | desen |
| Leonardo da Vinci · Uçan makine ve paraşüt çizimleri | resim | desen |
| Leonardo da Vinci · The Virgin and Child with Saint Anne için cartoon (hazırlık çizimi) | resim | pano resmi |
| Michelangelo · Sistine Şapeli tavanı | resim | fresk |
| Michelangelo · Aziz Petrus kubbesi | çıkarıldı | mimari |
| Michelangelo · San Lorenzo kütüphane girişi (vestibül) ve merdiveni | çıkarıldı | mimari |
| Michelangelo · Medici mezarları için heykeller | çıkarıldı | heykel |
| Michelangelo · Sistine Şapeli tavanı ve The Last Judgment (Son Yargı) | resim | fresk |
| Michelangelo · San Lorenzo kütüphanesi ve New Sacristy | çıkarıldı | mimari |
| Michelangelo · David | çıkarıldı | mermer heykel |
| Michelangelo · San Lorenzo kütüphanesi merdiveni | çıkarıldı | mimari |
| Michelangelo · Pietà | çıkarıldı | mermer heykel |
| Michelangelo · Tomb of Julius II (II. Julius'un Mezarı) | çıkarıldı | mezar anıtı, heykel |
| Michelangelo · Moses (Musa) | çıkarıldı | mermer heykel |
| Michelangelo · Ignudi | resim | fresk figürleri |
| Michelangelo · San Lorenzo Kütüphanesi | çıkarıldı | mimari |
| Raphael · The School of Athens (Atina Okulu) | resim | fresk |
| Donato Bramante · Tempietto | çıkarıldı | mimari / mimari plan |
| Donato Bramante · Yeni Aziz Petrus Bazilikası (St. Peter's Basilica) | çıkarıldı | mimari / mimari plan |
| Donato Bramante · St. Peter's Basilica | çıkarıldı | mimari / mimari plan |
| Donato Bramante · St. Peter's için özgün central plan (merkezî plan) | çıkarıldı | mimari / mimari plan |
| Marcantonio Raimondi · The Judgment of Paris (baskı) | resim | gravür |
| Daniele da Volterra · Bust of Michelangelo | çıkarıldı | büst |
| Andrea Palladio · Teatro Olimpico (Olympic Theatre) | çıkarıldı | mimari |
| Andrea Palladio · Villa Rotonda (Villa Capra) | çıkarıldı | mimari |
| Andrea Palladio · San Giorgio Maggiore | çıkarıldı | mimari |
| Carlo Maderno · Uzatılmış nef ve Barok ön cephe | çıkarıldı | mimari |
| Gian Lorenzo Bernini · Baldacchino | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Aziz Petrus Meydanı'nın kavisli sütun dizileri (colonnades) | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Ecstasy of St Teresa | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Cardinal Scipione Borghese portresi | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Louis XIV'ün atlı heykeli için kil model | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · David | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Self Portrait | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Cornaro Chapel | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Ecstasy of Saint Teresa | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · St. Peter's kolonadı ve St. Peter's Square (Piazza San Pietro) | çıkarıldı | heykel / mimari |
| Gian Lorenzo Bernini · Cathedra Petri (Chair of St. Peter) | çıkarıldı | heykel / mimari |
| Artemisia Gentileschi · Judith Slaying Holofernes | resim | tuval resmi |
| André Le Nôtre · Versailles bahçeleri ve South parterre | çıkarıldı | bahçe düzenlemesi |
| Nicolas Poussin · Bacchanal Before a Statue of Pan | resim | tuval resmi |
| Jean-Baptiste-Siméon Chardin · Self Portrait at the Easel (pastel otoportre) | resim | pastel |
| William Hogarth · Gin Lane | resim | gravür (Wikidata eşleşmesi bir salgın öğesine gidiyor) |
| William Hogarth · A Harlot's Progress (baskı serisi) | resim | baskı serisi (Wikidata eşleşmesi bir kişiye gidiyor) |
| William Hogarth · A Rake's Progress | resim | baskı serisi |
| Jacques-Louis David · The Death of Socrates | resim | tuval resmi (Wikidata eşleşmesi akım/yıl öğelerine gidiyor) |
| Jacques-Louis David · Madame Récamier | resim | tuval resmi |
| Angelica Kauffman · Cornelia, Mother of the Gracchi (slaytta: Cornelia Pointing to Her Children as Her Treasures) | resim | tuval resmi |
| Thomas Jefferson · Monticello | çıkarıldı | mimari |
| Horatio Greenough · George Washington | çıkarıldı | heykel |
| William Blake · Europe: A Prophecy, frontispiece (slaytta: God as the Divine Geometer) | resim | el boyaması kabartma baskı |
| Henry Fuseli · The Nightmare (iki versiyon) | resim | tuval resmi |
| Francisco de Goya · The Sleep of Reason Produces Monsters (El Sueño de la Razon Produce Monstruos), Los Caprichos 43. levha | resim | gravür |
| Francisco de Goya · The Disasters of War (baskı serisi) | resim | gravür serisi |
| Francisco de Goya · The Third of May, 1808 | resim | tuval resmi |
| Jean-Auguste-Dominique Ingres · Jupiter and Thetis | resim | tuval resmi |
| Jean-Auguste-Dominique Ingres · Portrait of Paganini | resim | desen |
| Charles Garnier · Paris Opéra (Palais Garnier) | çıkarıldı | mimari |
| Charles Garnier · Paris Opéra'nın büyük merdiveni (Grand Staircase) | çıkarıldı | mimari |
| Edgar Degas · The Morning Bath | resim | pastel |
| Claude Monet · Impression, Sunrise (Impression, Soleil Levant) | resim | tuval resmi (Wikidata eşleşmesi yüzyıl/sergi öğelerine gidiyor) |
| Claude Monet · Giverny'deki bahçe, nilüferli havuz ve Japon tarzı köprü | resim | tuval resmi (Japon köprüsü) |
| Claude Monet · Water Lilies (Nymphéas) serisi | resim | tuval resmi |
| Pablo Picasso · Guernica | resim | tuval resmi |

## Aşama 2 · Yeni kaynaklar ve daha iyi görseller (2026-10-20)

47. **Kaynaklar (anahtarsız, açık lisanslı):**
    - **The Met Collection API:** `isPublicDomain`; arama uç noktası v1.1, 2026-10-01'de v1'in yerini aldı.
    - **Art Institute of Chicago API:** `is_public_domain`, görsel IIIF.
    - **Cleveland Museum of Art Open Access:** CC0.
    - **National Gallery of Art açık verisi:** GitHub'daki CSV'ler, görsel IIIF.
    - **Wikimedia Commons “Paintings by …” kategorileri.**
    
    Toplama derleme zamanında yapılır (`scripts/onbellek.mjs`, `scripts/kaynaklar/`). Telefon müze API'lerine hiç gitmez, yalnızca görselleri indirir.
48. **Sanatçı eşleşmesi:**
    - Met ve NGA kayıtları sanatçının Wikidata QID'ini taşıyor; doğrudan QID ile eşlenir.
    - AIC ve Cleveland ad ile doğum yılı (±3) üzerinden eşlenir. Ad olarak `ad`, `ad_arama` ve Wikidata'daki İngilizce etiket ile diğer adlar kullanılır. Doğum yılı bilinmiyorsa eşleşme yapılmaz.
49. **Yalnızca doğrudan atıf:** yaratıcı satırında “Workshop of, Circle of, Follower(s) of, Attributed to, Copy (after), after, School of, Manner/Style of, Imitator, Pupil, Assistant, possibly, probably, formerly, or” geçen eserler alınmaz.
    - Met'te `artistPrefix` dolu, NGA'da `prefix` dolu ya da Cleveland'da `qualifier` dolu olanlar da alınmaz.
    - Eser yılı sanatçının çalışma hayatı dışında kalıyorsa (doğum+10'dan önce, ölüm+5'ten sonra) alınmaz. Örneğin Raffaello'dan 1787 tarihli bir röprodüksiyon gravürü bu yüzden elendi.
    - Yalnızca resim, desen, baskı, minyatür, pastel ve suluboya sınıfları alınır.
50. **Kopyaların birleştirilmesi:** önce Wikidata'daki müze kimlikleriyle eşleştirilir (Met P3634, AIC P4610, Cleveland P11110, NGA P4683). Sonra başlık, tarih (±5 yıl) ve müze birlikte karşılaştırılır.
    - Başlık İngilizce etiket ya da parantez içi/dışı biçimlerden biriyle tutmalı.
    - Bilinmeyen tarih ya da müze eşleşmeye engel değildir.
    - Wikidata öğesi bilinmeyen kurs eserleri de bu yolla Wikidata eseriyle birleşir. Leonardo'nun *Azize Anna*'sı ile Raffaello'nun *Atina Okulu* böylece tek kayda indi ve daha iyi görsellerini aldı.
51. **Görsel önceliği:**
    - müzenin resmi taraması (Met, AIC, Cleveland, NGA) > Commons'ta Google Art Project (80) > müze kaynaklı Commons (WGA, Met DP, Rijksmuseum, Yorck…; 70) > diğer Commons (50) > “fotoğraf gibi” (10) > elle “kötü” (5).
    - Dosya adında *frame, framed, in situ, exhibition, taken at, panoramio, DSC/IMG* geçenler ya da kurum adı olmayan bir *gallery/galleria* geçenler otomatik olarak “fotoğraf gibi” sayılır ve sona atılır.
52. **Sanatçı başına en fazla 60 eser:** kurs eserleri önce, sonra bilinirlik sırası (Wikidata site bağlantısı, müzenin öne çıkardıkları, birden çok kaynakta bulunma). Bir müzeden sanatçı başına en çok 25 yeni eser eklenir. Commons kategorilerine yalnızca 12'den az eseri olan sanatçılarda bakılır, ve yalnızca müze/Google Art Project taramaları alınır; kategorilerde kartpostal ve sergi fotoğrafı çok.
53. **Gözle denetim:** kurs eserleri ve her sanatçının ilk 15 eserinde, en iyi görseli müze taraması ya da Google Art Project olmayan 1795 Commons görseli temas sayfalarında tek tek incelendi.
    - 87'si “kötü” işaretlendi: pekiştirmede kullanılmaz, galeride sona iner.
    - 15'i “çıkar” işaretlendi: hiç gösterilmez.
    - Kararlar `data/gorsel_kararlari.json`'da, liste aşağıda.
    - 7 görsel indirilemediği için gözle denetlenemedi. Bunlar: Uccello *Aziz Yorgi*, van der Weyden 013.1, La Tour 038, Hals 042, Hiroshige *Ani sağanak*, Puvis *Umut*, Kirchner *Veda*.
54. **20. yüzyıl sanatçıları:** Dalí, Miró, Magritte, Duchamp, Höch, Man Ray, Picasso ve Nolde'nin eserlerinin çoğu hâlâ telifli. Bu yüzden açık kaynaklarda düz taramaları yok; Commons'ta yalnızca sergi, duvar ve bina fotoğrafları var. Bunların çoğu “kötü” ya da “çıkar” oldu.
    - Dalí ile Miró'nun pekiştirmeye uygun görseli kalmadı. Göz At'ta görünürler ama kartlara girmezler.
    - **İleride:** bu sanatçılar için telifli ama eğitim amaçlı gösterime izin veren bir kaynak (ör. WikiArt) eklenebilir. Lisans koşulları ayrıca incelenmeli.
55. **“Görsel kötü” düğmesi** tam ekran görüntüleyicide. Basınca eserin sıradaki en iyi görseline geçilir.
    - Tercih cihazda ilerleme nesnesinde (`kotuGorseller`) saklanır ve yedeğe girer.
    - Başka görsel kalmadıysa eser pekiştirmeden çıkar ve bu bir mesajla söylenir.
    - Soru kartında görsel reddedilirse kart yeni görselle yeniden çizilir.
56. **Lisans gösterimi:** müze görsellerinde “CC0” ve kaynak sayfası bağlantısı, Commons'ta dosya sayfası bağlantısı gösterilir. Kurs eserlerinin lisansı veriden gelir.
57. **Anahtar isteyen kaynaklar (ileride):** Rijksmuseum, Harvard Art Museums, Smithsonian Open Access (api.data.gov anahtarı), Europeana ve Brooklyn Museum. Bunlar eklenmedi.
58. **Ham yanıt önbelleği** `scripts/.ham/` altında tutulur (git'e girmez). Yeniden üretim birkaç dakikada, ağa gitmeden biter.
59. **Giambologna ve Soufflot** müzelerden yalnızca birer çizim kaldığı için (bir heykel etüdü ve bir kilise çizimi) “ana uğraşı resim değil” listesine eklendi.

Toplam: 134 görünür sanatçıda 6380 eser. Kaynaklar: Wikidata 4712, kurs 171, Met 1013, AIC 396, Cleveland 186, NGA 341, Commons kategorisi 6; bir eser birden çok kaynakta olabilir.

### Sanatçı başına eser sayısı

- **Gotik:** Bonaventura Berlinghieri 5 · Cimabue 33 · Duccio di Buoninsegna 41 · Simone Martini 40 · Pietro Lorenzetti 43 · Ambrogio Lorenzetti 38
- **Proto-Rönesans:** Giotto di Bondone 50
- **Uluslararası Gotik:** Limbourg kardeşler 26 · Gentile da Fabriano 40
- **Erken Rönesans:** Domenico di Michelino 14 (11 pekiştirmede) · Masaccio 32 · Andrea Mantegna 60 · Piero della Francesca 39 · Fra Angelico 43 · Paolo Uccello 36 · Sandro Botticelli 44 · Pietro Perugino 51
- **Kuzey Rönesansı:** Albrecht Dürer 60 · Robert Campin 29 · Jan van Eyck 39 · Petrus Christus 33 · Quentin Metsys 36 · Rogier van der Weyden 41 · Hans Baldung Grien 60 · Lucas Cranach (Yaşlı) 60 · Hans Holbein (Genç) 60 · Hieronymus Bosch 41 · Pieter Bruegel (Yaşlı) 53
- **Yüksek Rönesans:** Leonardo da Vinci 49 · Michelangelo 48 · Raphael 48 · Donato Bramante 5 · Correggio 47 · Marcantonio Raimondi 60
- **Venedik Rönesansı:** Titian 50 · Giovanni Bellini 51 · Giorgione 38 · Tintoretto 53 · Paolo Veronese 50
- **Maniyerizm:** Jacopo Pontormo 41 · Francesco Salviati 50 · Sofonisba Anguissola 40 · Daniele da Volterra 17 · Parmigianino 60 · Agnolo Bronzino 45 · El Greco 46 · Rosso Fiorentino 33 · Giulio Romano 51
- **İtalyan Barok ve Caravaggizm:** Annibale Carracci 60 · Caravaggio 45 · Georges de La Tour 38 · Artemisia Gentileschi 41 · Orazio Gentileschi 40
- **İspanyol Barok:** Diego Velázquez 47 · Francisco de Zurbarán 43
- **Flaman Barok:** Peter Paul Rubens 60 · Anthony van Dyck 60
- **Hollanda Altın Çağı:** Rembrandt van Rijn 60 · Frans Hals 56 · Johannes Vermeer 36 · Jan Steen 40 · Jacob van Ruisdael 60
- **Fransız Klasisizmi:** Charles Le Brun 48 · Hyacinthe Rigaud 41 · Nicolas Poussin 59 · Claude Lorrain 60
- **Rokoko:** Jean-Antoine Watteau 60 · François Boucher 60 · Jean-Honoré Fragonard 60 · Giovanni Battista Tiepolo 60 · Jean-Baptiste-Siméon Chardin 38 · Jean-Baptiste Greuze 60 · William Hogarth 60 · Canaletto 60 · Thomas Gainsborough 60
- **Neoklasisizm:** Benjamin West 60 · Jacques-Louis David 60 · Angelica Kauffman 57 · Élisabeth Vigée Le Brun 45
- **Romantizm:** William Blake 60 · Henry Fuseli 60 · Caspar David Friedrich 51 · John Constable 60 · Eugène Delacroix 60 · Francisco de Goya 60 · J. M. W. Turner 60 · Théodore Géricault 60
- **Prerafaelitler:** Dante Gabriel Rossetti 52 · John Everett Millais 57 · William Holman Hunt 50
- **Akademizm ve Oryantalizm:** Jean-Auguste-Dominique Ingres 60 · Jean-Léon Gérôme 60 · William-Adolphe Bouguereau 50 · Alexandre Cabanel 47
- **Barbizon ve Realizm:** Honoré Daumier 60 · Gustave Courbet 60 · Camille Corot 60 · Jean-François Millet 60 · Théodore Rousseau 60
- **Empresyonizm:** Gustave Caillebotte 46 · Édouard Manet 60 · Edgar Degas 60 · Mary Cassatt 60 · Berthe Morisot 60 · Claude Monet 60 · Pierre-Auguste Renoir 60 · Camille Pissarro 60 · Alfred Sisley 60
- **Ukiyo-e (Japon baskısı):** Utagawa Hiroshige 60 · Katsushika Hokusai 60
- **Post-Empresyonizm:** Paul Cézanne 60 · Georges Seurat 60 · Paul Signac 60 · Vincent van Gogh 60 · Henri de Toulouse-Lautrec 60 · Paul Gauguin 60
- **Sembolizm:** Gustave Moreau 47 · Odilon Redon 60 · Pierre Puvis de Chavannes 60 · Arnold Böcklin 40 · Fernand Khnopff 38
- **Art Nouveau ve Viyana Secession:** Gustav Klimt 60
- **Ekspresyonizm:** Edvard Munch 60 · Ernst Ludwig Kirchner 60 · Emil Nolde 1 · Wassily Kandinsky 46 · Franz Marc 53
- **Kübizm:** Pablo Picasso 16
- **Dada:** Marcel Duchamp 6 (2 pekiştirmede) · Hannah Höch 5 (2 pekiştirmede) · Man Ray 2
- **Sürrealizm:** Salvador Dalí 5 (0 pekiştirmede) · René Magritte 1 (0 pekiştirmede) · Joan Miró 4 (0 pekiştirmede)

### Gözle denetlenen görseller

| Sanatçı · eser | Dosya | Karar | Neden |
| --- | --- | --- | --- |
| Duccio di Buoninsegna · The Virgin and Child with Saints Dominic and Aurea | `Duccio_di_buoninsegna,_madonna_col_bambino_tra_i_ss._domenico_e_aurea,_1315_ca._01.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Simone Martini · Commemoration of Guidoriccio Da Fogliano at the Siege of Montemassi | `1western-wall-in-palazzo-publico-siena-235.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Pietro Lorenzetti · Mary with child and saints | `Pietro_lorenzetti,_pala_del_carmine,_1328,_01.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Ambrogio Lorenzetti · İyi ve Kötü Hükümet Alegorisi | `Sala_amb_frescos_d'Ambrogio_Lorenzetti,_Palazzo_Pubblico_de_Siena.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Ambrogio Lorenzetti · Stories of Saint Nicholas | `Uffizi_bild_57.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Ambrogio Lorenzetti · Maestà of Sant'Agostino | `Ambrogio_lorenzetti,_madonna_in_trono_col_bambino_e_santi,_1335-38,_01.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giotto di Bondone · Arena Chapel (Arena Şapeli) | `Left_wall_(1.1)_-_Capella_degli_Scrovegni_-_Padua_2016.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giotto di Bondone · Scrovegni Şapeli'ndeki çalışmalar | `View_looking_towards_the_rear_-_Capella_degli_Scrovegni_-_Padua_2016_(2).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giotto di Bondone · Arena Şapeli (Scrovegni Chapel) freskleri | `Padova_Cappella_degli_Scrovegni_Innen_Fresken_1.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giotto di Bondone · Scenes of the life of Saint Francis | `Assisis_Basilica_superiore.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Domenico di Michelino · The Virgin and Child Enthroned with St. Francis of Assisi and St. Jerome | `Zuschreibung_unsicher,_Domenico_di_Michelino_(1417_-_18.4.1491)_-_The_Virgin_and_Child_Enthroned_with_St._Francis_of_Assisi_and_St._Jerome_-_1345_-_Gemäldegalerie.jpg` | çıkarıldı | atfı belirsiz (dosya adı: “Zuschreibung unsicher”) · başka görseli yok |
| Domenico di Michelino · St. Jerome, Penitent | `Domenico_Di_Michelino_-_St._Jerome,_Penitent_-_1933.2_-_Dallas_Museum_of_Art.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Domenico di Michelino · St. Francis of Assisi receives the miraculous stigmata while in prayer on a mountainous retreat Florence | `Domenico_Di_Michelino_-_St._Francis_of_Assisi_receives_the_miraculous_stigmata_while_in_prayer_on_a_mountainous_retreat_Florence_-_1933.1_-_Dallas_Museum_of_Art.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Domenico di Michelino · Saint Vinzenz Ferrer | `Domenico_di_michelino,_san_vincenzo_ferrer,_1455-70_ca.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Domenico di Michelino · Processional Cross. Recto: Suffering Christ with Virgin, a Pelican Feeding her Young, and Saint John the Evangelist in the terminals. Verso: Christ Triumphant  with Saint Francis, God, Saint Louis of | `Domenico_di_Michelino_-_Processional_Cross._Recto,_Suffering_Christ_with_Virgin,_a_Pelican_Feeding_her_Young,_and_Saint_John_-_1962.281_-_Fogg_Museum.jpg` | çıkarıldı | resim değil, metal tören haçı · başka görseli yok |
| Masaccio · Expulsion from the Garden of Eden | `03_2015_Basilica_di_Santa_Maria_del_Carmine_(Firenze)-Cappella_Brancacci-Adamo_Eva_Cacciata_Paradiso_terrestre-Masaccio-_Photo_Paolo_Villa_FOTO9202bis.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Masaccio · Pisa Çokkanatlısı | `Poliptico_de_Pisa_Masaccio_reconstruccion.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Masaccio · San Giovenale Üçkanatlısı | `Masaccio,_trittico_di_san_giovenale,_1422,_01.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Masaccio · Raising of the Son of Teophilus and St. Peter Enthroned | `Cappella_brancacci,_Resurrezione_del_figlio_di_Teofilo_e_San_Pietro_in_cattedra_(restaurato),_Masaccio.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Andrea Mantegna · Camera Picta tavanı | `Andrea_mantegna,_camera_degli_sposi,_1465-74,_volta,_03.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Andrea Mantegna · San Zeno Altar Panosu | `Verone_-_San_Zeno_-_Retable_de_Mantegna..jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Andrea Mantegna · İsa'nın Tapınağa Götürülüşü | `Andrea_Mantegna_(um_1431_-_1506)_-_The_Presentation_at_the_Temple_-_29_-_Gemäldegalerie.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Piero della Francesca · The History of the True Cross | `VeraCrocePiero.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Fra Angelico · Coronation of the Virgin | `Le_Couronnement_de_la_Vierge_-_Fra_Angelico_-_Musée_du_Louvre_Peintures_INV_314_;_MR_220.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Fra Angelico · Armadio degli Argenti | `Santissima_annunziata,_cappella_degli_ex-voto,_luogo_armadio_degli_argenti_dell'angelico_03b.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Pietro Perugino · Christ Giving the Keys to Saint Peter | `Perugino,_Consegna_delle_chiavi,_Cappella_Sistina_(Roma)_-_panoramio.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Pietro Perugino · Son Akşam Yemeği | `Cenacolo_di_Fuligno_di_Pietro_Perugino.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Robert Campin · Diptych of the Trinity and Mary with Jesus by a fireplace | `Robert_campin,_dittico_della_trinità_e_la_vergine_del_focolare.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Jan van Eyck · Dresden Üçkanatlısı | `Gemäldegalerie_Alte_Meister_(Dresden)_Galeriewerk_Braun_1836a.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Hans Baldung Grien · High altar of Freiburg Minster | `Freiburg_Münster_Hochaltar_01.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Hans Baldung Grien · High altar of Freiburg Minster | `Freiburg_Minster_2008_(15).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Leonardo da Vinci · The Virgin and Child with Saint Anne | `The_Virgin_and_Child_with_Saint_Anne_by_Leonardo_da_Vinci,_taken_at_the_Louvre_on_July_26,_2026.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Michelangelo · Sistine Şapeli tavanı | `'Sistine_Chapel_ceiling'_by_Michelangelo_JBU21.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Raphael · Raffaello Odaları | `Raffael_Stanza_della_Segnatura.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Raphael · Disputation of the Holy Sacrament | `Raphaels_Disputation_of_the_Holy_Sacrament.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Titian · Pesaro Meryemi | `Frari_(Venice)_nave_left_-_Altar_of_Madona_di_Ca'Pesaro.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giovanni Bellini · San Zaccaria Altar Panosu | `Pala_di_San_Zaccaria_(Venezia).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giovanni Bellini · San Giobbe Altar Panosu | `Accademia_-_Pala_di_San_Giobbe_by_Giovanni_Bellini.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giovanni Bellini · Başkalaşım | `Paris_1er_-_Musée_du_Louvre_-_Exposition_Naples_à_Paris_-_La_Transfiguration_(Giovanni_Bellini).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Francesco Salviati · The Three Fates | `Francesco_Salviati,_Tre_Parche,_circa_1550,_02.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Francesco Salviati · Stories of Furio Camillo | `Palazzo_vecchio,_sala_del_trionfo_00.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Daniele da Volterra · David and Goliath | `David_et_Goliath_-_Daniele_da_Volterra_-_Musée_du_Louvre_Peintures_INV_566_-_recto.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Daniele da Volterra · Portrait of a Young Man | `Daniele_da_volterra,_ritratto_di_giovane,_1540-60_ca.,_Q752.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Daniele da Volterra · Madonna enthroned with Child and Sts Peter and Paul | `Daniele_da_volterra,_madonna_in_trono_col_bambino_tra_i_ss._pietro_e_paolo,_1545,_dai_ss._pietro_e_paolo_a_ulignano_di_volterra_01.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Daniele da Volterra · Moses on Mt. Sinai | `Dresden,_Gemäldegalerie_Alte_Meister,_Daniele_da_Volterra,_Moses_am_Berg_Sinai.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giulio Romano · Sala dei Giganti (Gigantomachy freski) | `Giulio-romano-fall-of-the-giants-fresco-in-the-sala-dei-giganti-palazzo-del-te-1530-1532.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giulio Romano · Madonna of the cat | `Giulio_romano,_madonna_della_gatta,_1519-20,_Q140,_01.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Giulio Romano · Altarpiece Fugger | `Giulio_romano,_Sacra_Famiglia_coi_santi_Giacomo,_Giovanni_Battista_e_Marco,_1522,_01.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Giulio Romano · Altarpiece Fugger | `Giulio_romano,_Sacra_Famiglia_coi_santi_Giacomo,_Giovanni_Battista_e_Marco,_1522,_03.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Annibale Carracci · The Flight into Egypt | `Annibale_Carracci_-_The_Flight_into_Egypt_-_WGA04437.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Artemisia Gentileschi · Judith Slaying Holofernes | `Judith_Slaying_Holofernes_by_Artemisia_Gentileschi.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Francisco de Zurbarán · Saint Agatha | `Francisco_de_Zurbarán_031.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Peter Paul Rubens · Masumların Katli | `0_Le_Massacre_des_Innocents_d'après_P.P._Rubens_-_Musées_royaux_des_beaux-arts_de_Belgique_(2).JPG` | çıkarıldı | başkasının Rubens kopyası (d’après) · başka görseli yok |
| Jean-Antoine Watteau · Nymph and Satyr | `Nymphe_et_satyre_-_Jean-Antoine_Watteau_-_Musée_du_Louvre_Peintures_MI_1129.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| François Boucher · Girl Reclining (Louise O'Murphy) | `Resting_Girl_by_François_Boucher_(1753)_-_Alte_Pinakothek_-_Munich_-_Germany_2017_(crop).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Jean-Honoré Fragonard · Blind Man's Bluff | `Jean_Honoré_Fragonard_(1732-1806)_-_Das_Blindekuhspiel_-_3220_-_Führermuseum.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Jean-Honoré Fragonard · The See-Saw | `Jean_Honoré_Fragonard_(1732-1806)_-_Die_Schaukel_-_3223_-_Führermuseum.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Giovanni Battista Tiepolo · Deposition | `Deposicao_Cristo_Tumulo-Tie.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Jean-Baptiste Greuze · The Dairy | `J-B_Greuze_la_laitière_07244.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Angelica Kauffman · The Sorrow of Telemachus | `Angelica_kauffmann,_il_dolore_di_telemaco,_1783_(nyc,_met).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Eugène Delacroix · Medea | `Lille_PdBA_delacroix_medee.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Francisco de Goya · Kara Resimler | `Quintasordo.svg` | çıkarıldı | resim değil, evin şeması · başka görseli yok |
| Dante Gabriel Rossetti · Beata Beatrix | `Dante_gabriel_rossetti,_beata_beatrix,_1864-0_ca.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Dante Gabriel Rossetti · Mnemosyne | `Gabriel_Dante_Rosetti,_Mnemosyne.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Camille Pissarro · The House of the Deaf Woman and the Belfry at Eragny | `The_House_of_the_Deaf_Woman_and_the_Belfry_at_Eragny,_Pissarro_-_Indianapolis_Museum_of_Art_-_DSC00657.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Gustave Moreau · The Unicorns | `Gustave_Moreau_Les_Licornes.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Pierre Puvis de Chavannes · The Sleep | `Lille_PdBA_puvis_de_chavanne_sommeil.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Fernand Khnopff · Secret-Reflet | `Secret-Reflet_(Geheim-Weerspiegeling),_1902,_Groeningemuseum,_0040174000.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Gustav Klimt · Beethoven Frieze | `Beethovenfires_total.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Gustav Klimt · Beethoven Frieze | `Gustav_Klimt_-_Beethovenfries,_"Die_Sehnsucht_nach_dem_Glück"_(nach_Richard_Wagners_Interpretation_der_IX._Sinfonie_von_Ludwig_van_Beethoven)_-_5987_-_Österreichische_Galerie_Belvedere.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · sıradaki görsele geçildi |
| Pablo Picasso · Guernica | `"Guernica"_by_Picasso_at_MOMA,_NYC.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Pablo Picasso · Guernica | `Mural_del_"Guernica"_de_Picasso.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Pablo Picasso · Suite Vollard | `Vollard_Suite.2869.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Pablo Picasso · The Fall of Icarus | `Culture_of_peace,_Paris,_Maison_de_l'UNESCO_-_UNESCO_-_PHOTO0000003622_0001.tiff` | çıkarıldı | sergi fotoğrafı, eser seçilemiyor · başka görseli yok |
| Pablo Picasso · Mountains of Málaga | `Montes_de_Málaga.jpg` | çıkarıldı | dağ manzarası fotoğrafı, eserle ilgisiz · başka görseli yok |
| Pablo Picasso · Syrenka | `Syrenka_Picassa_mural.jpg` | çıkarıldı | duvardaki röprodüksiyon · başka görseli yok |
| Pablo Picasso · Women of Algiers, O version | `Women_of_Algiers_in_Lagunillas.jpg` | çıkarıldı | sokak duvarındaki röprodüksiyon · başka görseli yok |
| Pablo Picasso · Personnage cueillant des fleurs | `Strasbourg_Musée_d'art_moderne_et_contemporain_février_2014_07.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Marcel Duchamp · Chocolate Grinder (No. 1) | `Chocolate_Grinder_(No._1).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Marcel Duchamp · Nude (Study), Sad Young Man on a Train | `Aerrapc_Guggenheim_art_photo_(145).png` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Marcel Duchamp · Passage from Virgin to Bride | `Aerrapc_Guggenheim_art_photo_(140).png` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Marcel Duchamp · The Bride | `Aerrapc_Guggenheim_art_photo_(142).png` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Hannah Höch · Creatures | `Creatures_by_Hannah_Hoch,_1926-1929,_oil_on_canvas_-_Germanisches_Nationalmuseum_-_Nuremberg,_Germany_-_DSC02365.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Hannah Höch · Dancing into the Dark | `Dancing_into_the_Dark,_by_Hannah_Hoch,_1919,_oil_on_cardboard_-_Germanisches_Nationalmuseum_-_Nuremberg,_Germany_-_DSC02374.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Hannah Höch · Birth | `Birth_by_Hannah_Hoch,_1924,_oil_on_canvas_-_Germanisches_Nationalmuseum_-_Nuremberg,_Germany_-_DSC02359.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Salvador Dalí · The Great Masturbator | `El_gran_masturbador.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Salvador Dalí · The Face of War | `Dalí_en_el_palacio_de_BA_02.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Salvador Dalí · Portrait of Luis Buñuel | `Madrid_(49191190833).jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Salvador Dalí · The Spectre of Sex-Appeal | `Salvador_Dali_-_Le_spectre_du_sex-appeal.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Salvador Dalí · The Rainbow | `Salvador_Dali_The_Rainbow_1972.jpg` | çıkarıldı | resim değil, kabartma · başka görseli yok |
| Salvador Dalí · Corpus Hypercubus at the Metropolitan Museum of Art in New York | `Corpus_Hypercubus_at_the_Metropolitan_Museum_of_Art_in_New_York.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| René Magritte · İmgelerin İhaneti | `Magritte_treachery.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| René Magritte · The Human Condition | `Http://www.wikidata.org/.well-known/genid/bc27e616b2eec2b9a6eefda6ab7a3a7c` | çıkarıldı | Wikidata’da görsel “bilinmiyor” (geçersiz dosya) · başka görseli yok |
| René Magritte · Les barricades mystérieuses | `Les_barricades_mystérieuses,_Brussels.jpg` | çıkarıldı | bina fotoğrafı · başka görseli yok |
| Joan Miró · Portrait of Vincent Nubiola | `1_visitor_scaning_QRPedia_codes_at_Fundació_Joan_Miró_(8).JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Joan Miró · Barcelona Series | `QRpedia_codes_at_Fundació_Joan_Miró_19.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Joan Miró · Miró Wall | `Hack-Museum_Fassade.jpg` | çıkarıldı | bina cephesi fotoğrafı · başka görseli yok |
| Joan Miró · Head of a Catalan Peasant | `QRpedia_codes_at_Fundació_Joan_Miró_22.JPG` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Joan Miró · Wall of the Barcelona Airport | `Terminal_B.JPG` | çıkarıldı | terminal binası fotoğrafı · başka görseli yok |
| Joan Miró · Wall of the Conferences and Exhibitions Palace of Madrid | `Palacio_de_Congresos_y_Exposiciones_(Madrid)_01_Kopie.jpg` | çıkarıldı | bina fotoğrafı · başka görseli yok |
| Joan Miró · Mural for IBM | `Presentació_Mural_per_a_IBM.jpg` | pekiştirmede kullanılmaz | fotoğraf gibi: çerçeve, salon, eğik açı ya da siyah-beyaz · başka görseli yok |
| Joan Miró · Dona | `Interior_Palau_del_Parlament_de_Catalunya_1.JPG` | çıkarıldı | salon fotoğrafı · başka görseli yok |

## Aşama 3 · Günün sanatçısı (2026-10-20)

60. **Seçim:** `js/gunun.js`. Havuz, resmi olan bütün sanatçılardır (kilitliler dahil, kurs ilerlemesinden bağımsız; şu an 134). Seçim deterministiktir:
    - 2026-01-01'den bugüne kadar her gün için sabit bir karıştırma fonksiyonu, son 30 günde seçilmemiş adaylardan birini seçer.
    - Aynı gün her cihazda ve her açılışta aynı sanatçı gelir; 30 gün içinde tekrar yoktur.
    - Havuz değişirse (konu, sanatçı ya da görsel değişimi) dizilim de değişebilir. Bu, tek kullanıcılı uygulamada kabul edilebilir.
61. **“Başka bir sanatçı”** rastgele, bugünkünden farklı bir sanatçının bölümünü (`#/gunun/<id>`) açar. Bu seçim kaydedilmez; ertesi gün yine takvime göre seçilen gelir.
62. **Kurs durumu:** `kaynak: "ek"` ise “Kurs dışı”; konu işlendiyse “Kursta: Konu N”; değilse “Henüz kursta yok”.
63. **Biyografiler** (`data/biyografiler.json`, `scripts/biyografi.mjs`): Wikidata site bağlantısından Türkçe Vikipedi bulunur.
    - Önce maddenin giriş bölümü alınır. 120 kelimeden kısaysa maddenin devamından cümleler eklenir; kaynakça, dış bağlantılar ve notlar kesilir, bölüm başlıkları atılır.
    - Metin 180 kelimede, cümle sonunda kısaltılır.
    - 105 sanatçıda Türkçe madde kullanıldı. 29 sanatçıda Türkçe madde yoktu ya da 40 kelimeden kısaydı; bunlarda İngilizce girişi ben sade Türkçeye çevirdim (`dil: "en→tr"`). Kaynak çok kısaysa yalnızca kesin bilinen birkaç bilgi ekledim.
    - Betik bu çevirileri korur; yeniden çalıştırınca silinmez.
    - Tarifteki “REST page/summary” yerine MediaWiki `extracts` kullanıldı. Özet uç noktası yalnızca ilk paragrafı veriyor ve bu ortamda sık sık 429 döndürüyordu.
    - Türkçe maddesi kısa olduğu için 120 kelimenin altında kalanlar: Angelica Kauffman (53), Jan van Eyck (58), William Hogarth (82), Duccio di Buoninsegna (83), Jean-Auguste-Dominique Ingres (87), Rogier van der Weyden (92), John Constable (96), Jacques-Louis David (100), Rosso Fiorentino (112). Türkçe kaynak tercih edildiği için bunlar çevriyle değiştirilmedi.
    - Türkçe Vikipedi metinleri olduğu gibi alındı; kalitesi maddeye göre değişir. Qwen içerik denetimi bunlara da bakabilir.
64. **Dönem bilgisi** (`data/akim_bilgi.json`): görünür 28 akımın her biri için 150–175 kelimelik metin yazdım. Her metin zaman ve yer, ana özellikler, önemli temsilciler ve önceki/sonraki akımla farkı kapsar. Emin olmadığım ayrıntıları yazmadım. Her kayıt `"kaynak": "Claude taslağı · Qwen denetimi bekliyor"` taşır ve bu ibare uygulamada da görünür.
65. **Galeri:** sanatçının eserleri Wikidata site bağlantısına göre (en bilinenler önce) yatay kaydırılan büyük kartlarda gösterilir; her biri tam ekran açılır ve yakınlaştırılabilir. Başta en bilinen eser büyük gösterilir.
66. **“Bu sanatçıyı pekiştirmeye ekle”:** sanatçı `ilerleme.ekSanatcilar` listesine girer, bu yüzden konusu işlenmemiş olsa da pekiştirmede açık sayılır.
    - Sanatçı ve akım skorları kutu 0, bugün vadeli olarak başlatılır. Böylece günlük yeni sanatçı sınırına takılmadan bugünkü tekrarlara girer.
    - Göz At'taki kilit durumu değişmez (o, kursu izler).
    - Liste yedeğe girer.
67. **Çevrimdışı:** iki yeni veri dosyası service worker'ın kabuk önbelleğinde. SW 1.3.0.

## Aşama 4 · “Müze kataloğu” tasarımı (2026-10-20)

İşlevler değişmedi; yalnızca görünüm, yerleşim ve birkaç görüntü hatası düzeltildi.

68. **Akım renkleri:** `data/akimlar.json` kayıtlarına `renk` alanı eklendi (istenen renkler; istekte adı geçmeyen akımlara aynı aileden, komşu akımlardan ayrışan tonlar verdim). Renk; zaman çizelgesi bandında, rozet noktasında ve kenarında, not/dönem kutusu kenarında, doğruluk çubuklarında ve görsel yüklenirken paspartu zemininde kullanılır.
69. **Metinde renk yalnızca yeterli kontrastla:** `js/tasarim.js` WCAG kontrast oranını hesaplar. Akım rengi bir başlıkta ancak temanın yüzeyine karşı ≥ 4,5 ise kullanılır; değilse metin mürekkep rengindedir (koyu temada koyu akım renkleri bu yüzden metne hiç geçmez). Rozet yazısı her zaman mürekkep rengidir; renk yalnızca noktada ve kenarda.
70. **Kâğıt dokusu:** dışarıdan görsel indirmemek için SVG `feTurbulence` gürültüsü veri URI'si olarak CSS'te; çok düşük opaklıkta, her temada ayrı ton.
71. **Yazı tipleri:** başlıklar Cormorant Garamond 600/700, gövde Literata 17,5 px, küçük etiketler sistem sans, büyük harf ve harf aralıklı. Google Fonts `media=print onload` ile engellemeden yüklenir; yoksa Georgia/Iowan Old Style'a düşer.
72. **Paspartu:** her eser 10 px açık paspartu, 1 px koyu çerçeve ve yumuşak gölge içinde. Koyu temada (“akşam müzesi”) paspartu koyu gri (#3a3530). Görsel yüklenene kadar zemin akım rengindedir.
73. **Müze etiketi içeriği bağlama göre:** sanatçı sayfasında ad zaten başlıkta olduğu için etikette “yıl · müze”; pekiştirmede cevaptan sonra “sanatçı · yıl · akım”. Pekiştirmede cevap verilmeden önce kart kenarı ve yükleme zemini nötrdür; akım rengi ipucu vermesin diye renk ancak cevaptan sonra görünür.
74. **Cevap sonrası:** kart 0,24 sn hafifçe döner ve müze etiketi belirir; seçeneklerde doğru yeşil, yanlış kırmızı, ikisi de ince çizgili ✓/× SVG simgesiyle (yalnızca renge dayanılmasın diye). Üstte ince ilerleme çizgisi.
75. **Simgeler:** ‹ › ✕ ✓ ✗ karakterleri ince çizgili SVG simgelerle değiştirildi (`ikon()`); emoji yok.
76. **Hareket:** geçişler 150–250 ms; `prefers-reduced-motion` açıkken tüm animasyon ve geçişler kapanır.
77. **Göz At:** dikey zaman çizelgesi; her akımda sol renk bandı, yüzyıl aralığı (açık sanatçıların doğum+20 … ölüm yıllarından), sayı ve 3 küçük önizleme. Kilitli akımlar soluk ve “Konu N'de açılır”.

### Ekran görüntüleriyle öz-eleştiri (390×844, sepya ve koyu)

Her ekranın görüntüsü alındı (ana sayfa, Günün sanatçısı, Göz At, akım, sanatçı, pekiştirme soru/cevap, İlerleme, Ayarlar, görüntüleyici). Birinci turda bulunan ve düzeltilenler:

78. Ana sayfadaki “Bugün tekrar yok; yeni sanatçılarla devam et” cümlesi tek kelimeyi alt satıra bırakıyordu → metin kısaltıldı ve başlıklarla birlikte `text-wrap: balance` eklendi.
79. Göz At önizlemelerinde boş renkli kareler: önizleme ilk 3 sanatçıdan seçiliyordu, eseri olmayan mimar/heykeltıraşlar (Ghiberti, Donatello…) boş kalıyordu → eseri olan ilk 3 sanatçı alınıyor.
80. Miró'nun temsilî görseli bir QR kod sergi fotoğrafıydı. `enBilinen` artık yalnızca uygun görseli olan eserlerden seçer; hiçbiri uygun değilse temsilî görsel (kahraman, küçük kare, önizleme) gösterilmez. Galeri ve eser listesi değişmedi.
81. Magritte'in “The Human Condition” eseri boş dosya adlı bir görselle önbellekte kalmıştı (Wikidata'da görsel “bilinmeyen değer”); pekiştirmede kırık görsel çıkabilirdi. Birleştirme betiği boş dosya adlarını artık almıyor; önbellekten bu eser silindi (6380 eser).
82. Günün sanatçısı biyografilerinde Vikipedi şablon kırıntıları vardı (Kandinsky “U. 4 Aralık] 1866…”, van Gogh “(telaffuz:”, Munch/Rembrandt IPA, El Greco “,,”, Zurbarán “) hakkında”, Bronzino'da eser listesi). `scripts/kaynaklar/biyografi_duzelt.mjs` elle düzeltmeleri tutar ve `biyografi.mjs` her çalıştırmada uygular; 11 biyografi düzeltildi.
83. İlerleme'de uzun bölüm başlıklarında (x/y) sayacı sağ sütuna kayıyordu → başlıkla aynı satır akışına alındı.
84. İkinci turda bu sorunlar görülmedi. Bilinen küçük nokta: Limbourg “March” eserinin yılı Wikidata'da 1440 (sonradan tamamlanan minyatür); veri olduğu gibi bırakıldı.
85. SW 1.4.0.

## Tasarım A · “Gece galerisi” (2026-10-20)

Kaynak: `tasarim-A/TASARIM.md` ve üç mockup (`A-Bugun`, `A-Sanatci`, `A-Pekistir`). İstekte `referans/tasarim-A/` yazıyordu; dosyalar deponun kökünde, `tasarim-A/` altında bulundu ve oradan okundu. `referans/v0/` içindeki TabBar, ArtistScreen ve MovementTimeline yalnızca yapı için örnek alındı. Renk, yazı tipi ve görünüm tamamen TASARIM.md'den geliyor. Bu bölüm, Aşama 4'teki görünüm kararlarının (68–77) yerine geçer. İşlevler, veri ve depolama aynı kaldı.

86. **Tema token'ları:** Bütün renkler `:root[data-tema=…]` altında CSS değişkeni olarak tanımlı (`--bg`, `--raised`, `--ink`, `--ink-2`, `--ink-3`, `--gold`, `--gold-hi`, `--frame`, `--hair*`, `--right*`, `--wrong*`). Mockup'ta tek seferlik geçen tonlar da token oldu: etiket yazısı `#D9CDB8`, okuma metni `#E3D8C4`, soluk seçenek `#7A6F60`.
87. **Gece varsayılan tema.** Sepya ve Açık, Ayarlar'da seçenek olarak kaldı ve aynı yerleşimi kullanıyor. Bu temalarda spot ışığı yerine yumuşak kâğıt gölgesi var; renkler eski paletten. Koyu tema kaldırıldı, çünkü Gece onun yerini alıyor. İlerleme nesnesi sürüm 2 oldu: sürüm 1 kayıtlarında Sepya (eski varsayılan) ve Koyu **bir kez** Gece'ye geçer. Açık seçimi korunur, geçişten sonra Sepya'ya dönmek de kalıcıdır. Aynı kural ilk boyamadan önce `index.html` içinde de uygulanır, böylece tema yanıp sönmez.
88. **Yazı tipleri:** Cormorant Garamond (500, 600, italik 500) ve Figtree (400, 500, 600) kullanılıyor; Literata kaldırıldı. Okuma metinleri (biyografi, dönem, “Nasıl tanırım?”) Cormorant 19 px, “Notlarımdan” bunun italiği. CLAUDE.md'deki “gövde ≥ 17 px” kuralı okuma metinlerinde korunuyor. Arayüz etiketleri ise mockup ölçülerinde (10,5–16 px).
89. **Durum çubuğu:** `apple-mobile-web-app-status-bar-style` artık `black-translucent`. Sayfa saat/pil çubuğunun altına uzanır ve her yerde `env(safe-area-inset-*)` kullanılır; sahte durum çubuğu yok. Sepya ve Açık'ta durum çubuğunun beyaz yazısı okunsun diye üstte, güvenli alan yüksekliğinde koyu bir şerit var. iOS bu ayarı ana ekrana eklerken okuduğu için README'ye yeniden ekleme notu yazıldı (önce yedek alınmalı).
90. **Akım renkleri** artık yalnızca küçük bir noktada kullanılıyor: Göz At, Pekiştir listesi, İlerleme doğruluk satırları. Bantlar, rozet kenarları ve çubuklar altın rengi. TASARIM.md “yeni görsel fikir yok, altın vurgular” diyor.
91. **Sekme çubuğu** (Bugün / Göz At / Pekiştir / İlerleme), v0'daki gibi 58 px + güvenli alan yüksekliğinde. Arka plan `--bg` .92, üstte saç çizgisi; mockup'taki çizgi ikonlar kullanıldı, etkin sekme altın ve 1,6 çizgili. Pekiştir kartında gizlenir.
    - Göz At'ın alt ekranları (akım, sanatçı) Göz At sekmesinde, Günün sanatçısı Bugün sekmesinde, Ayarlar İlerleme sekmesinde görünür.
    - Ayarlar'a İlerleme başlığındaki dişliden ve Bugün'ün alt satırındaki bağlantıdan gidilir.
    - Pekiştir sekmesi yeni bir **Pekiştir** ekranını (`#/pekistir`) açar: üstte Karışık düğmesi, altında “Döneme göre” listesi. `#/pekistir/donem` de aynı ekranı açar.
92. **Bugün:**
    - Üstte “Bugün” etiketi ve “20 Ekim, Salı” tarihi; sağdaki hap “N tekrar bekliyor” ya da “Bugün tekrar yok” der.
    - Spot ışıklı sahnede Günün sanatçısının en bilinen eseri, altında duvar etiketi: yıllar · akım · Konu N (kurs dışı sanatçıda “Kurs dışı”) ve eserin adı. Kart dokununca Günün sanatçısı bölümünü açar.
    - **Son çalıştıkların** için yeni bir alan eklendi: `ilerleme.sonCalisilanlar`. En yeni başta, en fazla 12 kayıt tutulur. Bir kartın ilk sorusu cevaplanınca güncellenir ve yedeğe girer.
    - Kısa sanatçı adı verisi olmadığı için tam ad yazılıyor; ad, resmin genişliğinde iki satıra kırılır. “Tümü” Göz At'ı açar.
    - CLAUDE.md'deki sayılar (açık sanatçı, doğru oranı, bugünkü kart) altta sakin bir satırda kalıyor. Ekranda görünmeyen bir “Sanat Atlası” başlığı erişilebilirlik için duruyor.
93. **Geniş resim kuralı:** çerçevedeki resmin genişliği `min(kullanılabilir genişlik, sahne yüksekliği × oran)`. Bunu CSS sağlıyor: `max-width` + `max-height`, `width/height: auto`, `object-fit: contain`. Pekiştir'de ve görüntüleyicide resim **hiç kırpılmaz**. Kahraman görseli ve küçük resimler mockup'taki gibi kırpılabilir. Görsel yüklenene kadar çerçeve sabit boyutlu bir kutu tutar, yüklenince resim 0,2 sn'de görünür.
94. **Sanatçı sayfası:**
    - Kenardan kenara 350 px kahraman (dokununca görüntüleyici açılır); ad bunun 46 px üstüne biner.
    - Künye: yıllar · akım (bağlantı) · altın renkli “Konu N”.
    - “Notlarımdan” bölümü `kurs_notu` gösterir, ek sanatçıda `anlatim`. Varsa “Nasıl tanırım?”, ardından “Dönemi” çizelgesi.
    - Kursun İngilizce konu başlığı satırı mockup'ta olmadığı için kaldırıldı.
    - “Eserleri” çerçeveli küçük resimlerden oluşan yatay bir şerit. **Hepsini gör (N)** aynı eserleri iki sütunlu galeriye çevirir (bu kırpmasız, var olan galeri), tekrar dokununca şeride döner. Her eser tam ekran görüntüleyicide açılır.
95. **Dönem çizelgesi** (v0'daki MovementTimeline): önceki ← bu akım → sonraki. Komşular Göz At'ta görünen akımların zaman sırasından gelir (`akimlar.json` `sira`). Ortadaki parça kalın altın çizgi, yanlar saç çizgisi. Adlar ilgili akımın sayfasına bağlanır. Sanatçı, Günün sanatçısı ve akım sayfalarında kullanılır.
96. **Pekiştir kartı:**
    - Sekme çubuğu yok. Üstte kapat düğmesi, “Pekiştir · Karışık · i / n” ve 2 px altın ilerleme çizgisi; ardından spot ışıklı resim, “Soru 1 / 2” etiketi, Cormorant 32 px soru ve A–D harfli dört seçenek.
    - Karışık kartta iki soru artık **sırayla** geliyor (önceden aynı ekrandaydı). Cevaptan sonra doğru seçenek yeşil ✓, seçilen yanlış kırmızı ×, kalanlar soluk görünür.
    - Alttan gelen yaprakta sonuç satırı, bilgi, ipucu ve kaynak satırı, altında “Sanatçı sayfası” ve “Hangi akım? →” / “Sonraki kart →” düğmeleri var. Yanlışta sonuç satırı “Yanlış · bu kart 3–5 kart sonra yine gelecek” der.
    - **Spoiler kuralı:**
      - 1. sorudan sonra yalnızca sanatçı ve eser gösterilir.
      - İpucu (`taninma` / `kurs_notu` / `anlatim`) akımın adını ya da kökünü içeriyorsa (ör. “klasik” → Fransız Klasisizmi, “Hollandalı” → Hollanda Altın Çağı) 1. soruda gizlenir, 2. soruda gösterilir.
      - 2. sorudan sonra akım, sanatçının yılları ve “Komşu akımlar: …” gösterilir.
    - Akım doğru ama sanatçı yanlışsa sonuç “Doğru · sanatçı yanlıştı, bu kart 3–5 kart sonra yine gelecek” olur, çünkü Leitner kartı yine geri getirir.
    - Döneme göre kartında tek soru var (“Soru 1 / 1”).
    - Seçeneklerdeki yıllar mockup'a uymak için kaldırıldı; yıllar yaprakta görünüyor. Kaynak/lisans satırı CLAUDE.md gereği yaprakta duruyor.
    - Yaprak açıkken sayfanın altına yaprak kadar boşluk eklenir ve işaretli seçenekler yaprağın üstünde kalacak şekilde sayfa kaydırılır. Aşama 4'teki kart çevirme animasyonu kaldırıldı.
97. **Çizilmemiş ekranlar** (Göz At, akım, Pekiştir menüsü, İlerleme, Ayarlar, görüntüleyici) aynı parçalarla yapıldı: altın etiketler, Cormorant başlıklar, saç çizgisi ayraçlar, çerçeveli küçük resimler, altın anahtar ve çubuklar, 12 px köşeli düğmeler. **Görüntüleyici** her temada Gece renklerini kullanır; eser karanlık zeminde en iyi görünüyor.
98. **Testler:**
    - Karışık test artık iki adımı izliyor: 1. soruyu cevapla, `[data-ikinci]` ile geç, 2. soruyu cevapla. Yedek testi Koyu yerine Sepya seçiyor ve ilk açılışta Gece'yi bekliyor.
    - Yeni birim testleri: tema geçişi ve “son çalışılanlar”.
    - Yeni `tests/e2e/ekran.spec.js`: 390×844'te Bugün, Sanatçı, Pekiştir (soru, 1. cevap, 2. cevap) ve çizilmemiş ekranların görüntülerini `test-results/ekran/` altına yazar. CI'da fikstürle çalışır; `EKRAN_GERCEK=1` ile gerçek görseller ve yazı tipleri yüklenir.
99. **Mockup karşılaştırması** (gerçek görsellerle 390×844). Mockup'ın satır içi stilleriyle aynı olanlar:
    - Kenar boşluğu 22 px.
    - Sahne 300/290 px, resim yüksekliği 236/242 px.
    - Çerçeve 6 px ve küçük resim çerçevesi 4 px; altın halka .45/.35.
    - Etiketler 10,5–11 px, harf aralığı .18–.22em.
    - Ad 38/44 px, soru 32 px, seçenek 50 px ve 12 px köşe.
    - Yaprak `--raised` ve .3 saç çizgisi; düğmeler 46 px.
    - Sekme çubuğu 58 px + güvenli alan.

    Bilinçli farklar:
    - Mockup 47 px'lik durum çubuğunu da çiziyor. Playwright'ta güvenli alan 0 olduğu için görüntülerde içerik ~46 px daha yukarıda; telefonda aynı hizaya gelir.
    - Örnek sayılar (12 tekrar, 4 / 20) gerçek durumdan geliyor.
    - Mockup'taki sabit resim boyutları yerine gerçek en-boy oranı kullanılıyor: geniş Kandinsky daha alçak bir çerçevede.
100. **Öz-eleştiri turunda düzeltilenler:**
    - Son çalışılanlar ve eser şeridindeki çerçeveler resimden genişti (esnek kutu esnemesi) → çerçeve resmi sarıyor, yazı resim genişliğinde kırılıyor.
    - Günün sanatçısında “Kurs dışı” iki kez yazıyordu → yalnızca hapta.
    - Sanatçı sayfasındaki İngilizce konu başlığı satırı kaldırıldı.
    - Cevap yaprağı işaretli seçenekleri örtüyordu → otomatik kaydırma eklendi.
101. SW 1.5.0; manifest `theme_color` / `background_color` #15120F.

## Tasarım E · “Kadife ve resim rengi” (2026-10-20)

“Gece galerisi” yerine bu tasarım uygulandı. Tema/token altyapısı, sekme çubuğu ve ekran iskeleti korundu; renkler, yazı tipleri ve Bugün, Sanatçı, Pekiştir düzenleri değişti. Bu bölüm 86–101'deki görünüm kararlarının yerine geçer (tema geçişi, sekme çubuğu, spoiler kuralı, kırpmama kuralı ve testler aynen geçerli).

102. **Renkler (Gece):** `--bg #0B0A0B`, `--surface #171517`, `--border #2A272A`, `--ink #F4EFE6`, `--ink-2 #ABA39A`, `--ink-3 #827A72`; doğru `#6FB487` (ikon `#8FD0A2`), yanlış `#D66854` (ikon `#F09A86`). Altın vurgu kaldırıldı. Zemin dokusu: `radial-gradient(rgba(255,255,255,.035) 1px, transparent 1px)`, 3 px ızgara. Sepya ve Açık aynı yerleşimi kullanır; doku orada koyu noktalıdır.
103. **Yazı tipleri:** başlık, isim ve okuma metinleri Bodoni Moda (400, 500, italik 400), arayüz Archivo (400–700). Cormorant ve Figtree kaldırıldı. Okuma metinleri Bodoni 19 px, böylece CLAUDE.md'nin “gövde ≥ 17 px” kuralı korunuyor.
104. **Resim rengi** (`js/renk.js`):
    - Görsel `crossOrigin="anonymous"` ile 64 px'lik bir canvas'a çizilir. Median-cut ile en fazla 6 renk ve her rengin payı çıkarılır.
    - `--vurgu`: payı en az %4 olan renkler arasında açıklığı .25–.72 olan en doygun ton.
    - `--vurgu-acik`: aynı tonun zeminde okunan hali. Gece'de açılarak, Sepya ve Açık'ta koyulaşarak zemine karşı en az 4,5:1'e getirilir.
    - Dolu düğmeler: yazı rengi (koyu ya da beyaz) zeminle en az 4,5:1 olacak şekilde seçilir; yetmezse düğme renginin açıklığı ayarlanır.
    - `--vurgu-koyu`: vurgunun zeminle karışmış çok koyu tonu (cevap yaprağının gradyanı). `--vurgu-rgb`: hale ve gölgeler için.
    - Bütün kurallar birim testlerinde.
105. **Kaynak eser:** Bugün'de ve Günün sanatçısı bölümünde günün eseri, Sanatçı'da sanatçının listedeki ilk eseri, Pekiştir'de sorulan eser. Sekme ekranları (Göz At, akım, İlerleme, Ayarlar, Pekiştir menüsü) Günün sanatçısının rengini taşır. Ekran değişince, geç gelen bir paletin yeni ekranın rengini ezmemesi için istek sırası tutulur.
106. **CORS:** Commons'un `Special:FilePath` yönlendirmesi `Access-Control-Allow-Origin` göndermiyor (denendi); böyle bir görselden palet okunamaz.
    - Palet için dosyanın MD5 yolundan doğrudan `upload.wikimedia.org` küçük resmi alınır (`js/md5.js`, `paletUrl`).
    - Genişlik 330 px, çünkü Wikimedia artık yalnızca standart küçük resim genişliklerini veriyor (200 ve 400 px 400/429 döndü, 330 ve 500 px 200).
    - Müze görselleri kendi adresleriyle denenir; Met ve AIC CORS'a açık.
    - Service worker, CORS kipindeki görsel isteklerine karışmaz; önbellekteki opak yanıtlar CORS isteğini bozardı.
107. **Yedek renk:** palet çıkarılamazsa (CORS, çevrimdışı, 429) istenen şekilde akımın sabit rengi (`akimlar.json` `renk`) tek renkli palet olarak kullanılır. **Pekiştir'de cevaptan önce akım rengi kullanılmaz**, çünkü cevabı ele verir; orada nötr vurguda kalınır. Başarılı paletler IndexedDB'de (`palet` deposu, veritabanı sürümü 2) görsel adresiyle saklanır, başarısızlar saklanmaz.
108. **Bugün:**
    - Günün eseri ekranın üst 520 px'ini (+ güvenli alan) kenardan kenara kaplar (`object-position` üstten); 14 sn'de 1,08'den 1'e yakınlaşır, altta zemine erir.
    - Üstte “GÜNÜN SANATÇISI” (11,5 px, .2em, `--vurgu-acik`) ve sağda “tarih · N tekrar” hapı. Etiket parlak resimlerde okunsun diye hafif gölgeli; üst kenardaki karartma biraz artırıldı.
    - İsim resmin altına biner: ad italik 22 px, soyad Bodoni 400, 64 px; ardından “yıllar · akım · Konu N”.
    - **Ad bölme:** son kelime soyaddır; van/de/da/di/der… ekleri soyada katılır (“Jan / van Eyck”). Tek kelimelik adlar (Caravaggio) yalnızca soyad satırında; parantez içi (Yaşlı) soyada eklenir; “Limbourg kardeşler” bölünmez. Uzun soyadlar satıra sığana kadar 34 px'e kadar küçülür.
    - Altında “RESMİN RENKLERİ” şeridi: 12 px, renk payına göre genişlik, açılışta soldan uzar.
    - Düğmeler: “Pekiştir” ve sayı (bekleyen tekrar; yoksa bugün kalan kart) `--vurgu` dolu, radius 16, yükseklik 54, renkli gölge; “Döneme göre” surface + border.
    - “SON” satırı: üst üste binen yuvarlak küçük resimler + “İsim, İsim +N”. Resimler 40 px ve 2 px zemin çerçevesiyle 44 px dokunma hedefi; adlar soyad kısmı.
    - Sayılar ve Ayarlar bağlantısı altta sakin bir satırda.
109. **Sanatçı:**
    - Üstte geri düğmesi ve akım adı (büyük harf, `--vurgu-acik`, akım sayfasına bağlantı). İsim (ad italik 22, soyad 60) ve “yıllar · Kursta Konu N”.
    - Eserler yatay kaydırmalı galeride: yükseklik 236 px, genişlik oranına göre, kırpma yok, radius 6, altında italik başlık. Dokununca mevcut görüntüleyici açılır. Önceki “Hepsini gör” iki sütunlu galerisi yeni tasarımda olmadığı için kaldırıldı.
    - Sonra Notlarımdan (Bodoni italik 19; ek sanatçıda `anlatim`), varsa “Nasıl tanırım?”, ardından üç sütunlu dönem (4 px çizgiler, ortadaki `--vurgu`). Sol üstte vurgu renginde yumuşak hale var.
    - Günün sanatçısı bölümü aynı düzeni kullanır; üstüne biyografi, dönem metni ve iki düğme eklenir.
110. **Pekiştir:**
    - Üstte kapat, “KARIŞIK” (ya da akım adı / “HEPSİ”) ve “i / n”; altında 3 px `--vurgu-acik` ilerleme çubuğu.
    - Eser yanlarda 12 px boşlukla, radius 10, hiç kırpılmadan gösterilir. Yüksekliği ekrana göre: `clamp(190px, 100dvh − 470px − güvenli alanlar, 430px)`. Arkasında eserin renginde 7 sn'de nefes alan bir hale var.
    - Soru Bodoni 500, 40 px; sağda “SORU 1 / 2”. 390 px'te “Bu eser kimin?” iki satıra kırılıyor; boyut tarifteki gibi bırakıldı.
    - Seçenekler 50 px, radius 14, surface + border. Doğru/yanlış/soluk durumları ve spoiler kuralı aynı.
    - Cevap yaprağı: üst köşeler 24 px, `--vurgu-koyu`'dan `--bg`'ye gradyan; sonuç satırı, Bodoni 25 px bilgi, 8 px palet şeridi, ipucu, kaynak satırı, “Sanatçı” (erişilebilir adı “Sanatçı sayfası”) ve `--vurgu-acik` dolu “sonraki” düğmesi.
111. **Sekme çubuğu** aynı; etkin sekme `--vurgu-acik`. Göz At, İlerleme, Ayarlar ve görüntüleyici aynı token ve yazı tiplerine geçti. Küçük resimler çerçevesiz, 6 px köşeli; anahtarlar ve çubuklar `--vurgu-acik`.
112. **Hareket:** yakınlaşma, şeridin uzaması, hale nefesi, yaprak ve geçişler `prefers-reduced-motion` açıkken kapanır.
113. **Kırık görseller:** yedek boyut da açılmazsa görsel gizlenir, tarayıcının kırık resim simgesi görünmez.
114. **Testler:**
    - Ana sayfa düğmesi artık yalnızca “Pekiştir” yazdığı için testler onu `data-test="pekistir"` ile buluyor.
    - Yeni birim testleri: palet, vurgu seçimi, kontrast, MD5 ve palet adresi.
    - Yeni e2e testi: Bugün paleti çıkarılıyor, `--vurgu-acik` yazılıyor, IndexedDB'ye kaydediliyor ve Pekiştir yaprağında palet görünüyor.
    - Ekran testi Bugün'ün tam sayfa görüntüsünü de alıyor.
115. **Ekran görüntüsü kontrolü** (gerçek görsellerle, 390×844):
    - Bugün'de Kandinsky'nin 6 renkli paleti ve resimden gelen turuncu vurgu çalıştı, Sepya'da da.
    - Bu ortamdan Wikimedia aralıklı 429 (hız sınırı) döndürdüğü için bazı Sanatçı ve Pekiştir görüntülerinde yedek renk görüldü. Adresler ve CORS başlıkları ayrıca doğrulandı; telefonda tek kullanıcıyla bu sınıra takılması beklenmez, takılırsa bir sonraki açılışta yeniden denenir.
116. SW 1.6.0 (yeni `js/renk.js`, `js/md5.js` kabukta); manifest renkleri `#0B0A0B`.

### Birleştirmeden önceki düzeltmeler

117. **Bilinen adlar** (`data/kisa_adlar.json`, `js/adlar.js`): ilk adıyla ya da başka bir kısa adla tanınan sanatçılarda büyük satıra bilinen ad, küçük satıra adın geri kalanı yazılıyor. `sanatcilar.json` taranarak çıkarılan 20 kayıt:
    - **İlk adıyla tanınanlar:** Giotto (di Bondone), Duccio (di Buoninsegna), Arnolfo (di Cambio), Gentile (da Fabriano), Domenico (di Michelino), Piero (della Francesca), Leonardo (da Vinci), Michelangelo (Buonarroti), Daniele (da Volterra), Rosso (Fiorentino), Artemisia (Gentileschi), Rembrandt (van Rijn).
    - **Soyadın bir kısmıyla ya da birleşik adla tanınanlar:** Zurbarán (Francisco de), Goya (Francisco de), Vigée Le Brun (Élisabeth), Baldung Grien (Hans), Holman Hunt (William), Toulouse-Lautrec (Henri de), Puvis de Chavannes (Pierre), Man Ray.
    - Raphael ve Titian listede yok: büyük satırda da verideki adları (Raphael, Titian) görünür; böylece seçeneklerle aynıdır (Emre'nin isteği, ilk sürümdeki Raffaello/Tiziano kaldırıldı). Artemisia, babası Orazio ile “Gentileschi” olarak karışmasın diye ilk adıyla.
    - Listede olmayanlarda eski kural geçerli: son kelime büyük satıra gelir ve van/de/da ekleri ona katılır (Jan / van Eyck, Georges / de La Tour, Vincent / van Gogh).
    - Bilinen ad büyük isim satırlarında (Bugün, Sanatçı, Günün sanatçısı), “SON” satırında ve tüm eserler sayfasının başlığında kullanılıyor. Seçeneklerde, listelerde ve bilgi satırlarında tam ad kalıyor. Ekran okuyucu için isim öğesinin erişilebilir adı her zaman tam ad.
118. **Pekiştir sorusu** 34 px ve tek satır. Sığmazsa JS en fazla 24 px'e kadar küçültür (`sigdir`). 390 px'te “Bu eser kimin?” ve “Hangi akım?” 34 px'te sığıyor.
119. **“Tümü (N)”:** Sanatçı sayfasındaki yatay galerinin sonunda, galeriyle aynı yükseklikte bir kutu. Yeni `#/sanatci/<id>/eserler` ekranını açar: bütün eserler iki sütunlu ızgarada, kırpılmadan, başlık ve yılıyla; dokununca görüntüleyici açılır. Önceki yerinde açılan “Hepsini gör” düzeni yerine ayrı bir ekran seçildi; geri düğmesi sanatçıya döner.
120. Testler: kısa ad birim testleri, “Tümü (N)” → ızgara → görüntüleyici ve sorunun tek satırda kaldığını kontrol eden e2e testleri eklendi. SW 1.6.0'da kaldı (henüz yayınlanmadı); yeni dosyalar kabuk listesinde.
121. Raphael ve Titian `kisa_adlar.json`'dan çıkarıldı (büyük satırda verideki ad). Veri dosyası kabuk önbelleğinde olduğu için telefona ulaşsın diye SW 1.6.1.

## Yarım kalan pekiştirmeye devam (2026-10-20)

122. **Kayıt** (`js/devam.js`): cevap verilmiş bir oturum her adımda IndexedDB'ye (`oturum` deposu, `yarim` anahtarı; veritabanı sürümü 3) yazılır. Yazılan anlar: sanatçı cevabı, “Hangi akım? →”, akım cevabı, “Sonraki kart →” ve yeni kartın gösterilmesi. Kaydedilenler:
    - kip, akım (`hepsi` dahil),
    - kart sırası (tekrar kuyruğuyla birlikte), konum, sanatçı başına tekrar sayacı, doğru/yanlış sayıları,
    - şu anki kart: eser anahtarı, dört seçenek, akım seçenekleri, adım, verilen cevaplar,
    - gösterilen eserler (son 200).
    
    Hiç cevap verilmemiş oturum kaydedilmez; böylece Pekiştir'i açıp çıkmak yarım oturum bırakmaz. IndexedDB yeni sürümde, uygulama kapanınca ya da telefon kilitlenince silinmez.
123. **Devam kartı:** Bugün ekranının en üstünde (Günün sanatçısının üstünde), Pekiştir menüsünde ve Döneme göre ekranında aynı kart görünür: “Kaldığın yerden devam et”, altında “Döneme göre · Gotik · 7 / 20” ya da “Karışık · 3 / 20”, yanında **Devam et** ve **Bitir**. Kart varken Bugün'deki büyük resim üst kenara taşmaz, 460 px'e iner.
124. **Sıra numarası:** şu anki kart tamamlanmışsa (iki soru da cevaplıysa) sıradaki kart gösterilir. 5 kart cevaplanıp yenilenirse devam 6. karttan sürer.
125. **Aynı kart, aynı eser, aynı adım:** yarım kart, kayıttaki eser anahtarıyla bulunur. Seçenekler, adım ve verilen cevaplar aynen geri gelir.
    - Örneğin sanatçı cevaplanmış ama akım cevaplanmamışsa “Soru 2 / 2”den sürer.
    - Yeni kart gösterildiği anda da kayıt yazılır. Böylece cevaplanmamış kart da aynı eserle döner.
126. **Leitner:** verilen cevaplar kayıtta olduğu için yeniden sayılmaz. Cevaplanmış soruların düğmeleri kapalı gelir. Günlük kart sayısı ve yeni sanatçı sayacı da bir kez artar. Devam edilen oturum aynı oturumdur:
    - Yanlışların tekrar kuyruğu ve tekrar sınırı (3) sürer.
    - Tur sonundaki doğru/yanlış özeti bütün oturumu kapsar.
127. **Atlanan kartlar:** sanatçı veride yoksa ya da artık açık değilse (konu işaretinin kaldırılması) kart kuyruktan çıkar. Kayıttaki eser bulunamazsa ya da seçeneklerden biri veride yoksa yarım kart atlanır. Hiç kart kalmazsa kayıt silinir.
128. **Çakışma:** yarım oturum varken yeni bir oturum başlatılırsa sayfa içinde “Yarım kalan oturum silinsin mi?” sorusu çıkar (`confirm()` yok). Düğmeler: “Sil, yeni başla” ve “Hayır, devam et”. Uygulama yarım oturum varken bir oturum adresinde açılırsa (yenileme, yeni sürüm) Bugün'e döner; bu, devam kartını gösterir ve yanlışlıkla soru ekranına düşmeyi önler.
129. **Silme:** “Bitir”e basılınca ya da tur bitince kayıt silinir. 7 günden eski ya da bozuk kayıt açılışta sessizce silinir.
130. **Yedek:** yedek JSON'una `yarimOturum` alanı eklendi (varsa). Geri yüklemede doğrulanır; geçersizse ya da yedekte yoksa mevcut yarım oturum silinir. Yedek biçiminin sürümü değişmedi, eski yedekler aynen yüklenir.
131. **Testler:** `tests/unit/devam.test.mjs` (kayıt, 7 gün, aynı kart/adım, atlama, sayaçlar, özet, yedek) ve `tests/e2e/devam.spec.js`. Uçtan uca testler:
    - 5 kart cevapla, yenile, Devam et ile 6. karttan aynı eserle sür; skor ve günlük sayı değişmesin.
    - Akım sorusundan devam et.
    - Yeni oturumda sayfa içi soru çıksın.
    - Bitir kaydı silsin.
    - 7 günlük kayıt silinsin.
    
    Yedek testi yarım oturumun gidiş-dönüşünü de denetler. SW 1.7.0.

## WikiArt · yedek görsel kaynağı (2026-10-20)

132. **Yalnızca derleme zamanı:** WikiArt'ı yalnızca `scripts/kaynaklar/wikiart.mjs` kullanır. Telefon WikiArt API'sine hiç gitmez, yalnızca `uploads*.wikiart.org` görsellerini indirir; service worker bunları diğer görseller gibi önbelleğe alır.
    - Anahtarlar yalnızca `WIKIART_ACCESS_KEY` ve `WIKIART_SECRET_KEY` ortam değişkenlerinden okunur. Depoya, önbelleğe ve günlüğe yazılmaz; günlüğe giden her metinden silinir.
    - Oturum anahtarı yalnızca bellekte tutulur.
133. **Canlı denenen API** (belge eski):
    - **Çalışanlar:**
      - v2 `GET /en/Api/2/login?accessCode=…&secretCode=…` → `SessionKey`; hesap sınırı saatte 400 istek ve 10 oturum.
      - v2 `GET /en/api/2/Painting?id=…&imageFormat=HalfHD&authSessionKey=…` → tür (`genres`), üslup, malzeme (`media`), müze, eser adresi ve görsel. Görsel adresi HalfHD varsa `…!HalfHD.jpg`, yoksa özgün dosyadır.
      - v2 `PaintingSearch?term=…` (sanatçı adresi tahmini tutmazsa yedek olarak).
      - v2 `PaintingsByArtist?id=<v2 sanatçı kimliği>`: çalışıyor ama kronolojik sıralı ve v2 sanatçı kimliği isteyen bir uç nokta. Belgedeki `artistUrl=` ve `id=<adres>` biçimleri 404 “Artist not found” döndürüyor.
    - **v2'de olmadığı için sitenin eski JSON uç noktaları:**
      - Sanatçı ayrıntısı (v2 belgesinde “TODO”): `GET /en/<adres>?json=2` → ad, özgün ad, doğum ve ölüm.
      - Öne çıkanlar (bilinirlik sırası): `/en/<adres>/mode/featured?json=2&layout=new&page=1&resultType=masonry`.
      - Tam liste: `/en/<adres>/mode/all-paintings?json=2&…&page=N` (kronolojik, görsel boyutlarıyla). Bu listelerdeki eser kimlikleri v2 kimlikleri.
      - `mode/popular` ve `mode/most-viewed` 302 döndürüyor, yok.
    - **Kullanılmayan:** eski `App/Painting/ImageJson/<id>` çalışıyor, ama görsel adresini her zaman `!Large.jpg` veriyor. Özgünü 750×600'den küçük eserlerde bu adres 404 (denendi).
134. **Görsel adresi:** veride v2'nin verdiği adres saklanır (HalfHD ya da küçükse özgün dosya). Uygulama 400 px ve altındaki küçük resimlerde `!HalfHD.jpg` yerine `!Large.jpg` ister. HalfHD varsa Large da vardır, çünkü küçük resimler yalnızca özgün dosya daha büyükse üretilir. WikiArt görselleri CORS'a açık (`*`), bu yüzden resim rengi paleti de çıkarılabiliyor.
135. **Sınırlar:**
    - En çok 3 istek/sn: ardışık istekler arasında ≥ 354 ms.
    - En çok 350 istek/saat ve 8 oturum/saat: kayan pencereyle. Zaman damgaları `scripts/.ham/wikiart/gunluk.json`'da tutulduğu için betik yeniden başlasa da geçerli.
    - Sınır dolunca betik bekler.
    - 429 alınca 60 sn beklenir. 5xx'te üstel geri çekilme yapılır; v2'de 5xx alınırsa oturum bir kez yenilenir. Süresi dolan oturum 500 döndürdü (gözlendi), Magritte/Miró/Bacon ilk çalıştırmada bu yüzden düştü.
    - Ham yanıtlar `scripts/.ham/wikiart/yanit/` altında (git'e girmez). Kesilen çalıştırma aynı komutla kaldığı yerden sürer.
    - Bu iş toplam ≈ 660 istek tuttu.
136. **Hangi sanatçılar:**
    - Pekiştirmede kullanılabilir eseri (WikiArt katkısı çıkarılarak sayılır) 12'den az olanlar.
    - 20. yüzyıl akımları. Veride Fütürizm ve Pop ayrı akım olarak yok; “Fütürizm'den Savaş sonrası/Pop'a” aralığını Kübizm, Dada, Sürrealizm ve Savaş sonrası figürasyon olarak aldım. Kübizm, Fütürizm'in komşusu ve aynı yıllarda.
    - Ekspresyonizm'in kalabalık sanatçıları (Munch, Kirchner, Kandinsky, Marc) dışarıda kaldı. Nolde az eseri olduğu için girdi.
    - `ana_ugras_disi` listesindekiler ve doğum yılı bilinmeyenler (eşleştirilemez) hiç sorgulanmadı.
137. **Eşleştirme:** WikiArt'taki ad, özgün ad ya da “soyad ad” biçimi bizim `ad`/`ad_arama`/Wikidata İngilizce adlarından biriyle aynı olmalı ve doğum yılı ±3 tutmalı.
    - Ölüm yılı da biliniyorsa ±3 tutmalı; tutmazsa eşleşme **şüpheli** sayılır. Yalnızca soyad tutuyorsa ya da antik sanatçıda doğum ±15 ise de şüpheli sayılır.
    - Şüpheli eşleşmenin görselleri puan 5 alır: Göz At'ta görünür, pekiştirmeye girmez.
    - Eşleşmeyen sanatçıdan hiçbir şey alınmaz.
    - Bu çalıştırmada şüpheli eşleşme çıkmadı.
138. **Yalnızca resim:**
    - WikiArt tür sözlüğünden (grup 3) şu türler çıkarılır: heykel, mimari, fotoğraf, enstalasyon, tasarım, performans, video, animasyon, mobil/stabil, takı, süs, eşya, nesne, mobilya, dijital, seramik, mozaik, duvar halısı, reklam, sahte/kopya.
    - Malzemesi yalnızca heykel ya da nesne malzemesi olanlar (mermer, bronz, taş, alçı, cam, metal…) çıkarılır.
    - Fotoğraf malzemesi olanlar (gelatin silver, photogram…) her durumda çıkarılır.
    - Başlığında “film still / photograph / rayograph / readymade” geçenler de çıkarılır.
    - Eser yılı sanatçının çalışma hayatı dışındaysa alınmaz (müzelerdeki kuralın aynısı). Görselin uzun kenarı 400 px'ten kısaysa da alınmaz. Telifli eserlerin WikiArt görselleri çoğunlukla ~350×470 olduğu için ilk düşünülen 500 px sınırı Höch'ü neredeyse boşaltıyordu.
139. **Hangi 40 eser:** önce WikiArt'ın öne çıkardıkları (bilinirlik sırası), sonra tam listeden on yıllara göre sırayla birer eser (her on yılda büyük görsel önce). Böylece 40 eser kariyerin tamamına yayılır.
    - Uzun listelerde en çok 8 sayfa, eşit aralıkla okunur.
    - Sanatçı başına en çok 60 eser ayrıntısı istenir.
    - Kabul edilenler: öne çıkanlar, sonra üslubu akımına uyanlar (ör. Sürrealizm → Surrealism), sonra diğerleri.
140. **Veri:** `data/wikiart.json` sanatçı başına durum ve eser listesi tutar. Her eserde yalnızca başlık, yıl, eser sayfası ve görsel URL'si var; depoda görsel dosyası yok. `data/eserler_onbellek.json`'a ağa gitmeden uygulanır (`UYGULA=1 node scripts/kaynaklar/wikiart.mjs`). Uygulama önce eski WikiArt katkısını siler, bu yüzden tekrar uygulamak sonucu değiştirmez. `scripts/onbellek.mjs` de tam yeniden üretimin sonunda `data/wikiart.json`'ı aynı fonksiyonla (`wikiartiUygula`) ekler.
141. **Kopyalar:** WikiArt eseri mevcut bir eserle başlık + yıl (±5) tutarsa (Türkçe başlık + İngilizce başlık dahil) yeni eser açılmaz, görsel o esere eklenir.
    - İki yıl da bilinmeli. “Self-Portrait”, “Landscape” gibi genel başlıklar yılsız birleşmesin diye.
    - Bir esere en çok bir WikiArt eseri katılır.
    - Aynı başlık ve yılı taşıyan iki WikiArt kaydı da tek esere iner (ör. Arp *The Sun Recircled*). Bu yüzden “alınan” ile “yeni + birleşen” sayısı birkaç farklı olabilir.
142. **Görsel önceliği:** müze taraması (100) > Google Art Project (80) > müze kaynaklı Commons (70) > diğer Commons (50) > **WikiArt (40)** > fotoğraf gibi (10) > elle kötü / şüpheli WikiArt (5). Dalí'nin *Büyük Mastürbatör*'ünde (1929) Commons'taki elle “kötü” işaretli fotoğrafın yerine WikiArt görseli ilk görsel oldu ve eser pekiştirmeye girdi.
143. **Altyazı:** görüntüleyicide “Kaynak: WikiArt · eser sayfası” (WikiArt sayfasına bağlantı), pekiştirme cevap yaprağında da aynı satır. Ayarlar'daki künyeye “WikiArt” eklendi.
    - Lisans: WikiArt'taki 20. yüzyıl eserleri telifli. Kişisel, ticari olmayan çalışma için kullanılıyor; görseller depoya konmuyor, yalnızca bağlantıları var.
144. **Ana uğraşı resim olmayanlar:** Alberti'nin WikiArt'taki tek eseri bronz otoportre kabartması, Brunelleschi'ninki bir makine çizimi. İkisi `ana_ugras_disi` listesine eklendi (Ghiberti ve Cellini için verilen 43. kararla aynı gerekçe). Donatello WikiArt'ta eşleşti ama tür süzgecinden resim çıkmadı.
145. **Bilinen sınır:** Arp'ın ve birkaç Man Ray eserinin WikiArt'ta malzemesi boş. Bunlar arasında boyalı ahşap kabartma ya da asamblaj olabilir, tür alanı “abstract/figurative” dediği için ayıklanamadı. Görüntüleyicideki “Görsel kötü” düğmesiyle tek tek çıkarılabilir.
146. Testler: `tests/unit/wikiart.test.mjs` aşağıdakileri sınar. Uçtan uca testler WikiArt görsellerini fikstürle yanıtlar. SW 1.8.0.
    - adres üretimi, yıl çözme, eşleşme (kesin/şüpheli/eşleşmez),
    - resim süzgeci, aday sırası, sayfa seçimi, hedef seçimi, istek sınırlayıcı,
    - birleştirme (kopya, yeniden uygulama, şüpheli), puan sırası ve uygulamadaki adres ve altyazı.

### WikiArt: sanatçı başına sonuç

Toplam: 13 sanatçıya 388 WikiArt eseri (yeni ya da mevcut esere katılan). Önbellekte artık 6762 eser var. “Pekiştirmede kullanılabilir” sütunu, WikiArt dahil toplam kullanılabilir eser sayısıdır (uygulama pekiştirmede bunların ilk 12'sini kullanır).

| Sanatçı | Akım | WikiArt | Alınan | Yeni eser | Birleşen | Pekiştirmede kullanılabilir (toplam) | Not |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Phidias | Antik Yunan ve Roma | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Polykleitos | Antik Yunan ve Roma | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Myron | Antik Yunan ve Roma | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Hagesandros, Athenodoros ve Polydoros (Laokoon heykeltıraşları) | Antik Yunan ve Roma | atlandı | 0 | 0 | 0 | 0 | doğum yılı bilinmiyor, eşleştirilemez |
| Praxiteles | Antik Yunan ve Roma | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Gislebertus | Romanesk | atlandı | 0 | 0 | 0 | 0 | doğum yılı bilinmiyor, eşleştirilemez |
| Diotisalvi | Romanesk | atlandı | 0 | 0 | 0 | 0 | doğum yılı bilinmiyor, eşleştirilemez |
| Nicola Pisano | Gotik | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Giovanni Pisano | Gotik | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Arnolfo di Cambio | Gotik | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Bonaventura Berlinghieri | Gotik | eşleşmedi | 0 | 0 | 0 | 5 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Domenico di Michelino | Erken Rönesans | eşleşmedi | 0 | 0 | 0 | 11 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Lorenzo Ghiberti | Erken Rönesans | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Donatello | Erken Rönesans | eşleşti (`donatello`) | 0 | 0 | 0 | 0 | resim türünde eser kalmadı |
| Michelozzo | Erken Rönesans | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Leon Battista Alberti | Erken Rönesans | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Filippo Brunelleschi | Erken Rönesans | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Donato Bramante | Yüksek Rönesans | eşleşti (`donato-bramante`) | 9 | 9 | 0 | 14 |  |
| Giambologna | Maniyerizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Benvenuto Cellini | Maniyerizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Andrea Palladio | Maniyerizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Carlo Maderno | İtalyan Barok ve Caravaggizm | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Gian Lorenzo Bernini | İtalyan Barok ve Caravaggizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Louis Le Vau | Fransız Klasisizmi | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| André Le Nôtre | Fransız Klasisizmi | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Jules Hardouin-Mansart | Fransız Klasisizmi | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| André-Charles Boulle | Fransız Klasisizmi | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Jacques-Germain Soufflot | Neoklasisizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Lord Burlington | Neoklasisizm | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Thomas Jefferson | Neoklasisizm | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Horatio Greenough | Neoklasisizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Antonio Canova | Neoklasisizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Charles Barry ve Augustus Pugin | Romantizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Charles Garnier | Akademizm ve Oryantalizm | eşleşmedi | 0 | 0 | 0 | 0 | WikiArt’ta ad + doğum yılı (±3) tutan sanatçı yok |
| Auguste Rodin | Post-Empresyonizm | atlandı | 0 | 0 | 0 | 0 | ana uğraşı resim değil (eser_turleri.json) |
| Emil Nolde | Ekspresyonizm | eşleşti (`emil-nolde`) | 24 | 24 | 0 | 25 |  |
| Pablo Picasso | Kübizm | eşleşti (`pablo-picasso`) | 40 | 33 | 4 | 50 |  |
| Marcel Duchamp | Dada | eşleşti (`marcel-duchamp`) | 40 | 36 | 3 | 40 |  |
| Hannah Höch | Dada | eşleşti (`hannah-hoch`) | 12 | 12 | 0 | 14 |  |
| Jean Arp | Dada | eşleşti (`jean-arp`) | 40 | 36 | 2 | 38 |  |
| Man Ray | Dada | eşleşti (`man-ray`) | 33 | 32 | 1 | 34 |  |
| Salvador Dalí | Sürrealizm | eşleşti (`salvador-dali`) | 40 | 39 | 1 | 40 |  |
| Max Ernst | Sürrealizm | eşleşti (`max-ernst`) | 40 | 40 | 0 | 40 |  |
| René Magritte | Sürrealizm | eşleşti (`rene-magritte`) | 40 | 37 | 2 | 39 |  |
| Joan Miró | Sürrealizm | eşleşti (`joan-miro`) | 40 | 38 | 1 | 39 |  |
| Francis Bacon | Savaş sonrası figürasyon | eşleşti (`francis-bacon`) | 40 | 36 | 2 | 38 |  |

## İş 1 · Ek notlar ve yan yana karşılaştırma (2026-10-20)

1. **İki isteğe bağlı veri dosyası:** `data/tanima_notlari.json` (`{"surum":1,"notlar":{"<sanatciId>":"metin"}}`) ve `data/eser_notlari.json` (anahtar eserin QID'i, QID yoksa `"<sanatciId>|<eser başlığı>"`). Açılışta diğer veri dosyalarıyla aynı anda istenir; yoksa ya da bozuksa boş kabul edilir (`js/karsilastir.js` → `notlariAl`). Service worker bunları isteğe bağlı kabuk dosyası olarak önbelleğe alır. İçerikleri (Kimi K3 ve Qwen taslakları) denetimden sonra ayrıca eklenecek.
2. **"Nasıl tanırım?":** önce sanatçının kendi `taninma` alanı, yoksa `tanima_notlari.json`'daki not. Aynı kural pekiştirmedeki ipucu satırında da kullanılır (karışık kartta akımı ele veren ipucu kuralı değişmedi).
3. **Eser notu:** tam ekran görüntüleyicide başlığın altında. Pekiştirmede cevaptan önce görüntüleyici gizli kipte açıldığı için not da görünmez.
4. **Yan yana karşılaştırma:** `#/karsilastir/<a>/<b>`; sekme çubuğu yok, geri düğmesi tarayıcı geçmişine döner. İki sütun: ad (kısa ad kuralı), yıllar, akım, "Nasıl tanırım?", bilinirlik sırasına göre 4 eser alt alta, kırpılmadan; esere dokununca görüntüleyici (notuyla). Kilitli sanatçıda "Henüz kursta yok" rozeti.
5. **Girişler:** (a) sanatçı sorusunda yanlış cevapta cevap yaprağında "Karşılaştır: Doğru ↔ Seçtiğin" bağlantısı; oturum bellekte kaldığı için geri dönünce kart aynı (cevaplanmış) halde sürer, yarım oturum kaydı değişmez. (b) Sanatçı sayfasında "Karşılaştır" açılır listesi: aynı akım önce, sonra komşu akımlar, doğum yılı farkı ≤ 50, en çok 8 sanatçı.
6. **Test yarışı:** `smoke.spec.js` yedekle/geri yükle testinde, sayfa yenilendikten hemen sonra ilerleme okunuyordu; yük altında uygulama ilerlemeyi henüz yazmamış olabiliyordu. Okumadan önce kaydın oluşması bekleniyor.
7. Sürüm 1.9.0.

## İş 2 · Notların içeriği ve içerik denetimi (2026-10-20)

1. **`data/tanima_notlari.json`:** kursta olup kendi `taninma` alanı olmayan 83 sanatçı için "Nasıl tanırım?" notu. Taslak Kimi K3'ten; Claude her notu okudu, meta cümleleri ("listede…") çıkardı, yanlış ya da belirsiz olanları yeniden yazdı (ör. Domenico di Michelino, Bramante), yabancı adlardan sonraki ekleri düzeltti (Renoir'ın, Ingres'in…).
2. **`data/eser_notlari.json`:** 513 eser notu (sanatçı başına en çok 4 eser, kurs eserleri önce). Taslak Qwen 3.8'den; model "emin değilim" dediği ya da boş bıraktığı 21 not ve Claude'un doğrulayamadığı 1 not (Höch, *Man and Machine*) atıldı; yaklaşık 30 not düzeltildi (ör. Darmstadt Madonnası'ndaki figürler azizler değil Meyer ailesi; Puvis de Chavannes'ın *Yoksul Balıkçı*'sı ağ atmıyor; Ernst'in *Arkadaşlar Buluşması* kolaj değil yağlıboya grup portresi). Anahtar: eserin QID'i, yoksa `sanatçıId|başlık`.
3. **İçerik denetimi:** üç modelin raporları birleştirildi, her iddia Claude tarafından kontrol edildi: 261 düzeltme uygulandı, 198 iddia reddedildi. Tam liste (gerekçeleriyle): `referans/icerik_denetimi_2026-10.md`. Brief §12 `sanatcilar.json`'daki içerik alanlarına dokunmamayı söylüyor; bu düzeltmeler Emre'nin açık isteğiyle yapıldı ve yalnızca açık hatalarla sınırlı tutuldu. `akim`, `konu`, `kaynak`, görsel alanları değişmedi.
4. **En önemli bulgu:** bazı `kurs_notu` alanları ders notlarındaki adaşından kaymıştı (Charles Le Brun/Garnier/Barry ← aktör Charles Laughton; Louis Le Vau ← XV. Louis; Henry Fuseli ← IV. Henri; Thomas Jefferson ← Thomas Aquinas; Francis Bacon ← I. François; Goya ← Francisco Herrera; Blake ← Hogarth; Caillebotte ← Courbet; Pietro Lorenzetti ← Perugino; Orazio ← Artemisia; Ghiberti ← Lorenzo de' Medici). Bu 13 kayıttaki not artık ders notundan değil, Claude'un yazdığı kısa tanımdan oluşuyor.
5. **Wikidata vandalizmi:** Rembrandt'ın *Savurgan Oğlun Dönüşü* kaydının İngilizce etiketi Wikidata'da bozulmuştu; önbellekteki `baslikEn` silindi (uygulamada gösterilmiyordu). `scripts/onbellek.mjs` yeniden çalıştırılırsa Wikidata düzelmediyse geri gelebilir.
6. Sürüm 1.9.1.

## İş 3 · Caravaggio takipçileri (2026-10-20)

1. **Yedi yeni kurs dışı sanatçı**, "İtalyan Barok ve Caravaggizm" akımında, Konu 31 (Caravaggio) ile açılır: Bartolomeo Manfredi, Hendrick ter Brugghen, Gerrit van Honthorst, Dirck van Baburen, Valentin de Boulogne, Jusepe de Ribera, Alessandro Magnasco. Amaç Caravaggio için gerçekten zor yanlış şıklar. Metinleri (anlatim, taninma, önemli eserler) Claude yazdı; emin olunmayan noktalar `emin_degil` alanında.
2. **Ribera** İspanyol Barok'a da konabilirdi; Caravaggio takipçisi olarak tanındığı için Caravaggizm'de tutuldu.
3. **Magnasco** Caravaggio'dan yaklaşık bir asır sonra yaşamış geç Barok bir ressam; Emre'nin isteğiyle eklendi, ayrı bir geç İtalyan Barok akımı olmadığı için bu akıma kondu. Üslubu (küçük, titrek figürler) çok farklı olduğu için onun için zor çeldirici olmaz.
4. **Eser listeleri:** derleme zamanı önbelleğe (`eserler_onbellek.json`) henüz eklenmedi; uygulama bu sanatçıların eserlerini ilk açılışta canlı Wikidata'dan çeker (internet gerekir) ve IndexedDB'de saklar. Önbellek sonraki pakette `node scripts/onbellek.mjs <id…>` ile eklenecek. Biyografi ("Hayatı") bölümü bu sanatçılarda henüz yok.
5. **Caravaggio'nun kurs notu** Degas dersinden kaymıştı ("Gölgelerde kahverengi ve koyu tonlar kullanan eski ressamlar…"); Claude'un yazdığı kısa tanımla değiştirildi.
6. Kısa adlar: Ribera ve Valentin. Sürüm 1.10.0.

## İş 4 · Geç İtalyan Barok ve Bolonya ekolü (2026-10-20)

1. **Yeni akım "Geç İtalyan Barok"** (y. 1640–1750; sıra 15, Fransız Klasisizmi ile Rokoko arasında; komşular: İtalyan Barok ve Caravaggizm, Rokoko, Fransız Klasisizmi; renk #3E7A7A). Sonraki akımların `sira` değeri birer arttı. Akım bilgisi metni Claude taslağı.
2. **Dokuz kurs dışı sanatçı**, Konu 38 (Fransız Barok ve Rokoko) ile, yani Tiepolo ile birlikte açılır: Salvator Rosa, Mattia Preti, Luca Giordano, Giovanni Battista Gaulli (Baciccio), Andrea Pozzo, Francesco Solimena, Giuseppe Maria Crespi, Sebastiano Ricci, Giovanni Battista Piazzetta. Magnasco İş 3'teki geçici yerinden bu akıma taşındı. Ricci, Piazzetta ve Giordano Tiepolo için zor çeldirici olur.
3. **Bolonya ekolü:** Guido Reni ve Guercino, "İtalyan Barok ve Caravaggizm" akımına, Konu 30 (Carracci) ile açılacak şekilde eklendi.
4. **Hata düzeltmesi:** derleme zamanı önbelleği (`eserler_onbellek.json`) varken, önbellekte kaydı olmayan sanatçılar gizleniyordu; İş 3'te eklenen sanatçılar bu yüzden uygulamada görünmeyecekti. Artık önbellekte hiç kaydı olmayan (sonradan eklenmiş) sanatçı "bilinmiyor" sayılıp gösteriliyor ve eserleri canlı Wikidata'dan geliyor; önbellekte boş kaydı olan (heykel, mimari) sanatçılar eskisi gibi gizli.
5. **Günün sanatçısı havuzu:** eser önbelleği varken yalnızca önbellekte kaydı olan sanatçılardan seçilir (görseli çevrimdışı da hazır olsun). Yeni eklenen 16 sanatçı önbellek yenilenince havuza girer. Havuz değiştiği için günün sanatçısı sırası da değişti.
6. **Akım bilgisi kaynak satırı:** denetimden geçen 28 akımda "Qwen denetimi bekliyor" yerine "Qwen ve Kimi ile denetlendi"; yeni akımda "henüz denetlenmedi".
7. Tavan freskleri (Gaulli, Pozzo, Giordano) telefonda küçük görünebilir; görsel denetiminde bakılacak. Sürüm 1.11.0.

## İş 5 · Öğrenme yöntemi: tanışma ve karşıtlık (2026-10-21)

Dayanak: aralıklı tekrar ve karışık (interleaved) çalışma zaten vardı. Eksik iki şey eklendi: yeni sanatçıyla ilk karşılaşmadan önce kısa bir tanışma ve sık karıştırılan ikilileri yan yana görme (Kang ve Pashler 2012, ressam üsluplarının yan yana gösterildiğinde daha iyi ayırt edildiğini bulmuştu).

1. **Tanışma:** Bir sanatçı hiç sorulmamışsa (ne sanatçı ne akım skoru var) ilk kartından önce tanışma ekranı gelir: ad, yıllar, akım, en bilinen 3 uygun eser (dokununca görüntüleyici, eser notuyla) ve "Nasıl tanırım?" metni. Soru, tanışmada gösterilmeyen bir eserle gelir. Yarım oturumdan dönülen kartta tanışma tekrarlanmaz. Ayarlar'da "Yeni sanatçıyla önce tanış" anahtarıyla kapatılabilir (`ayarlar.tanisma`, varsayılan açık). Testlerde `window.__atlasTanismaYok` ile kapalıdır; `tests/e2e/ogrenme.spec.js` açar.
2. **Karıştırılan ikililer:** Sanatçı sorusunda her yanlış cevap `ilerleme.karisanlar` içinde ikili olarak sayılır (`"a|b": { n, son }`, yedeğe dahil). Aynı ikili 2. kez (ve sonrasında) karıştırılınca cevap yaprağında iki sanatçının en bilinen ikişer eseri yan yana gösterilir (sorulan eser hariç); tam karşılaştırma bağlantısı da durur.
3. **İlerleme:** "En çok karıştırdıkların" bölümü: en az 2 kez karıştırılan en fazla 5 ikili, yan yana karşılaştırma ekranına bağlantıyla.
4. Mantık `js/ogrenme.js`'de (birim testli). Sürüm 1.12.0.

## İş 6 · Türkçe eser adları (2026-10-21)

1. **`data/eser_adlari_tr.json`** (`{"surum":1,"adlar":{"<QID ya da sanatçıId|başlık>":"Türkçe ad"}}`): yaklaşık 7.450 eser adı Claude API (Sonnet 5.5, Batch) ile Türkçeleştirildi. Betikler Emre'nin Mac'inde çalışır (`icerik/claude_adlar.py`, `icerik/adlar_uygula.py`); anahtar `~/.claude_api_key`'de, repoda değil. Yerleşik Türkçe adlar tercih edildi; katalog gürültüsü (envanter no, müze adı) atıldı; şüpheli görülenler (çok kısa/uzun, biçim bozuk) dosyaya alınmadı.
2. **Uygulamada:** eser nesnesine `ad` alanı eklenir; galeriler, karşılaştırma, tanışma, cevap yaprağı ve görüntüleyici Türkçe adı gösterir. Görüntüleyicide Türkçe ad özgünden farklıysa özgün ad altında küçük satırda durur (yanlış çeviri fark edilsin diye). `baslik` değişmez: eser notları, yinelenen eser ayıklama ve kayıtlar onu kullanmaya devam eder.
3. Dosya yoksa uygulama özgün adları gösterir. Sürüm 1.13.0.

## İş 7 · Zorluk sıralaması (2026-10-21)

1. **`data/eser_zorluk.json`** (`{"surum":1,"kolaylik":{"<QID ya da sanatçıId|başlık>": 2–10}}`): her sanatçının pekiştirme havuzundaki (en fazla 12) eser, Claude API'ye (Opus 5.5, Batch) görselleriyle birlikte sanatçı başına tek istekte gönderildi. Claude her eseri "üslubu ne kadar tipik gösteriyor" (1–5) ve "ne kadar ünlü" (1–5) diye, aynı sanatçının eserleri arasında karşılaştırarak puanladı. Kolaylık = tipiklik + ünlülük. Betik: `icerik/claude_zorluk.py` (Emre'nin Mac'inde; görseller 512 px'e küçültülüp gönderilir).
2. **Kullanım (öğrenme sırası):** pekiştirmede eser seçilirken sanatçının sanatçı sorusundaki Leitner kutusu seviye sayılır. Kutu 0–1 (yeni ya da yanlış yapılan): puanlı adayların en kolay yarısından. Kutu 2–3: hepsinden. Kutu 4–5: en zor yarısından. Önce tipik ve ünlü eserlerle üslup oturur, sonra az bilinen ve alışılmadık eserlerle sınanır. "Son gösterilenlerden kaçın" kuralı önce uygulanır. Puansız eserler yalnızca orta seviyede gelir; puanlı aday 2'den azsa süzme yapılmaz.
3. **Tanışma** ekranındaki 3 eser artık en kolaylar (en tipik + ünlü); puan yoksa eskisi gibi bilinirlik.
4. Dosya yoksa davranış eskisi gibi (rastgele). Sürüm 1.14.0.

## İş 8 · Başyapıt yakın okumaları (2026-10-21)

1. **Seçim (107 eser):** her kurs sanatçısının en ünlü ve en tipik eseri (İş 7'deki puanlarla; 83 eser) ve her akımdan en ünlü bir kurs dışı eser (24). Liste `icerik/basyapit_secim.json`.
2. **Üretim:** Claude Opus 5.5, görseli (1024 px) ve künyesiyle eser başına iki istek: (a) yazım: "Ne görüyoruz?", "Kompozisyon, ışık ve renk", "Anlam ve semboller", "Neden önemli?" (toplam 250–350 kelime), "Yakından bak" (3 ayrıntı). Emre'nin isteğiyle soru yok: bölüm yalnızca okuma ve bilgi; (b) denetim: aynı görsel ve metin ayrı istekte olgu, tartışmalı yorum ve Türkçe açısından kontrol edilir, düzeltilmiş metin kullanılır. Betik `icerik/claude_okuma.py`.
3. **`data/basyapitlar.json`** (isteğe bağlı; yoksa sayfa "Henüz yakın okuma yok" der). Yalnızca açılınca indirilir.
4. **Ekranlar:** Göz At'ın başında "Başyapıt okumaları" girişi → akımlara göre zaman sıralı liste (`#/basyapitlar`; kursta henüz işlenmemiş sanatçılarda "henüz kursta yok" rozeti, ama okunabilir) → okuma sayfası (`#/basyapit/<anahtar>`; büyük görsel, dokununca görüntüleyici). Sanatçı sayfasında o sanatçının okumasına "Yakın okuma" bağlantısı.
5. Sürüm 1.15.0.

## İş 9 · Konular ve hikâyeleri (2026-10-21)

1. **Neden:** Avrupa resminin büyük kısmı aynı İncil, aziz ve mitoloji hikâyelerini anlatır; hikâyeyi bilmeden resim okunmaz. Aynı konunun farklı ressamlardaki hâlini yan yana görmek üslubu da öğretir.
2. **Üretim** (`icerik/claude_konular.py`): (a) 7.450 eserin konusu adlarından bulundu (Sonnet 5.5, Batch); yerleşik İngilizce konu adlarına indirgendi (ör. "Descent from the Cross" → Deposition). (b) En az 3 eserde geçen en çok 120 konu için Opus 5.5 Türkçe hikâye (kaynağıyla), tek cümlelik özet ve "resimde nasıl tanınır" işaretleri yazdı; ayrı bir istekte denetlendi.
3. **`data/ikonografi.json`** (isteğe bağlı): konular ve her konunun eserleri (`[anahtar, sanatçıId]`, zaman sırasıyla).
4. **Ekranlar:** Göz At'ta "Konular ve hikâyeleri" → türe göre liste (Eski Ahit, Yeni Ahit, Azizler, Mitoloji, Tarih ve edebiyat) → konu sayfası: hikâye, tanıma işaretleri, bu konuyu işleyen bütün eserler (ızgara; dokununca görüntüleyicide aralarında geçiş). Görüntüleyicide eserin konusu varsa "Konu: … →" bağlantısı (cevaptan önceki gizli kipte gösterilmez). Konu verisi açılıştan 1,5 sn sonra arka planda yüklenir.
5. Eser nesnelerine `sid` (sanatçı kimliği) eklendi. Sürüm 1.16.0.

## İş 10 · Hata denetimi (Claude Code)

Kaynak: dış bir hata denetimi raporu ("bazen resimler yüklenmiyor") ve görsel adreslerinin ölçümü. Her madde kodda doğrulandı; düzeltilenler aşağıda. Playwright bu bilgisayarda çalışmadığı için e2e yalnızca güncel tutuldu (`pwa.spec.js` yeni önbellek adını okur); birim testleri geçti (`tests/unit/hata_denetimi.test.mjs`, 146/146). Sürüm 1.17.0.

### Düzeltilenler

1. **Opak hata yanıtları önbelleğe giriyordu (rapor 1).** Doğrulandı: `getir` her `no-cors` yanıtını (`y.type === 'opaque'`) 30 gün saklıyordu; 429/403 de buna dahildi. Şimdi `sw.js` CORS'a açık sunucuları (upload/thumb.wikimedia.org, api.nga.gov, www.artic.edu) `cors` kipiyle ister ve yalnızca `ok` + `image/*` yanıtı saklar; CORS yoksa `no-cors`'a düşer (opak, doğrulanamaz). Opak kaynaklar (WikiArt, Met, Cleveland) için sayfa yüklenemeyen görseli `resim-sil` iletisiyle bildirir, service worker kaydı siler. Eski `atlas-resim` önbelleği yeni ad `atlas-resim-2`'ye geçilerek ve `activate`'te silinerek temizlenir (meta kayıtları da). Bayatlayan kaydı yeniden doğrulama kaldırıldı: görseller değişmeyen dosyalardır, sağlam kaydın üstüne hata yazılamaz. Rapordaki "opak kaynakları da cors dene" önerisini yalnızca CORS'u bilinen dört sunucuyla sınırladım; Met/Cleveland/WikiArt'ın CORS başlığı doğrulanmadı.
2. **Commons standart dışı genişlik (rapor 2).** Doğrulandı (`Special:FilePath?width=400/800/1200`). `gorselUrl` artık doğrudan `upload.wikimedia.org/.../thumb/` adresi üretir, genişlik 330/500/960/1280/1920 basamağına yuvarlanır (400→500, 800→960, 1200→1280); TIFF/PDF/DjVu önekleri ve `paletUrl` aynı işlevi (`commonsKucuk`) kullanır. Özgünden büyük genişlikte bu adres hata verebildiğinden `data-yedek` Commons için eski `Special:FilePath?width=800` adresidir (`gorselYedek`); görüntüleyici de aynı yedeğe düşer. `tahminiBoyut` değişmedi: `width` parametresi olmayan adreslerde 180 KB varsayar, bu kabul edilebilir bir tahmin. Rapordaki "özgün genişliği veriye yaz" önerisi yapılmadı (`data/` değişmez).
3. **İstek yığılması (rapor 3, kısmen).** Service worker'da Wikimedia için eşzamanlılık sınırı (4) ve 429'da (cors kipinde görülebildiğinden) `Retry-After`'a (en çok 5 sn) uyan tek tekrar eklendi. "Çevrimdışı indir" 4 yerine 2 işçi kullanır, `cors` ile istediği için 429/hata artık "indirilemedi" sayılır. Yapılmadı: tüm boyutları iki boyuta indirme (1200/800/400/330 birleştirme); tasarım ve görünüm değişirdi, sorunun asıl kaynakları (2. ve 1. madde) giderildi.
4. **Kota hatası görseli düşürüyordu (rapor 4, 8).** Doğrulandı: `await c.put` fırlatırsa `return y` çalışmıyordu ve yanıt, önbellek ile IndexedDB yazımı bitene kadar bekliyordu. `sakla()` yazımı `e.waitUntil` ile arka plana aldı; yanıt hemen döner. `put` başarısızsa zorla budanıp bir kez daha denenir, yine olmazsa sessizce vazgeçilir. Gerçek boyut yalnızca `content-length` varsa (cors) kullanılır; opak boyutlar tahmin kalır. (Rapordaki `blob()` ile boyut ölçme, görseli belleğe okutacağı için yapılmadı.)
5. **IndexedDB takılması ve sahipsiz girdiler (rapor 5).** Doğrulandı: `tx()` `abort` dinlemiyordu, `dbAc()` reddedilen/kapanan bağlantıyı sıfırlamıyordu, `budama` yalnızca meta listesine bakıyordu. `t.onabort` eklendi, bağlantı kapanınca/reddedilince `db` sıfırlanır, `budama` önbellek anahtarlarından yürür (meta kaydı olmayan girdi `erisim: 0` ile en eski sayılır) ve `budama(true)` önbelleği %10 küçültür.
6. **Görüntüleyicide `kirik` sınıfı kalıyordu (rapor 6).** Doğrulandı: `load` dinleyicisi `kirik`'i kaldırmıyordu, görüntüleyici `goster()` de sıfırlamıyordu. İkisi de düzeltildi; görüntüleyiciye Commons yedek adresi eklendi (madde 2).
7. **`onbellekEseri` `sl` alanını düşürüyordu (rapor 12).** Doğrulandı (`data/eserler_onbellek.json`'da `sl` var, kopyalanmıyordu). `sl: e.sl || 0` eklendi.
8. **Yakalanmayan söz hataları (rapor 13), yalnızca service worker.** `kabuk`, `oncePaket`, `onceAg` içindeki `c.put(...)` çağrılarına `.catch(() => {})` eklendi; görsel yolundaki `budama()` zaten yakalanıyor.

### Düzeltilmeyen / reddedilen

- **Rapor 7 (AIC 403, otomatik görsel geçişi):** Ölçümde AIC 403'ü doğru, ama bunun bir kısmı ölçüm ortamından (Cloudflare bot koruması) olabilir; iPhone'da doğrulanmadı. Yedek zinciri (eserin diğer kaynaklarına geçiş) kartlar, ızgaralar ve pekiştirme mantığına dokunan daha büyük bir değişiklik; bu işte yapılmadı. AIC'yi veride geriye almak `data/` değişikliği olurdu. Önerim: önce iPhone'da Safari Web Denetçisi ile gerçek durum kodu bakılsın. (İlk adım olarak AIC artık `cors` ile istenir; 403 görülür ve önbelleğe girmez.)
- **Rapor 9 (asenkron yarış durumları):** Mantıklı bir örüntü ama `app.js`'in yönlendirme akışına yayılan bir değişiklik; e2e bu bilgisayarda çalıştırılamadığından doğrulayamadan yapmak riskli. Yapılmadı.
- **Rapor 10 (eser listesi geçici hata, bayat dosya):** Kod okunarak mantık doğru görünüyor, ama senaryo (30 günü aşan dosya) henüz gerçekleşmedi ve düzeltme `eserler.js` önbellek akışını değiştirir. Yapılmadı.
- **Rapor 11 (Met/CMA özgün dosya):** "Olası" olarak işaretlenmişti; `data/`'daki adreslerin biçimi kontrol edilmedi ve içeriğe dokunmak istemedim, URL yeniden yazmak ise kırık adres riski taşır. Yapılmadı.
- **Rapor 13 (uygulama tarafı `.then` zincirleri):** Görsel yüklemeyi etkilemiyor; tek tek çağrı yerlerine dokunmak yerine bırakıldı.
- **Rapor "Olası sorunlar":** Ölçüm ortamı ve WebKit opak yanıt dolgusu koddan gösterilemez; yalnızca cihazda doğrulanabilir.
## İş 11 · Görsellerin uygulamayla birlikte yayınlanması (2026-10-21)

1. **Neden:** Görsel ölçümünde (`denetim/hata/gorsel_rapor.json`) Wikimedia isteklerinin yaklaşık %60'ı 429 (hız sınırı), Art Institute of Chicago'nun hepsi 403 döndü. "Bazen resimler yüklenmiyor" şikâyetinin ana kaynağı bu.
2. **`scripts/gorsel_indir.py`** (Mac'te, `sips` ile): pekiştirme havuzundaki (sanatçı başına 12) ve başyapıt okumalarındaki eserlerin ilk görselini kaynağın 1280 px'lik standart küçük resminden indirir (Wikimedia önbellekte tuttuğu için 429 daha az), kendisi küçültür: `gorseller/b/<ad>.jpg` (1280 px; iPhone 13 ekranı 1170 gerçek piksel genişliğinde, bu yüzden 800 px görseller bulanık kalıyordu ve yakınlaştırmada bozuluyordu) ve `gorseller/k/<ad>.jpg` (400 px, ızgara). Toplam ≈ 650–700 MB (GitHub Pages sınırı 1 GB). `data/yerel_gorseller.json` = `{ "gorseller": { "kaynak:kimlik": "ad" }, "buyuk": [anahtar] }`. Yalnızca özgür lisanslı kaynaklar (Commons, müzelerin CC0 görselleri); WikiArt alınmaz. Wikimedia'ya istekler arası en az 1,5 sn bekleme. Engel (429) ya da sunucu hatasında görsel atlanmaz: üst üste her retle bekleme katlanır (30 sn → … en çok 15 dk; Retry-After daha uzunsa o) ve temel bekleme 10 sn'ye kadar artar, başarılarla geri iner; yalnızca 404/410 ya da müze 403'ünde atlanır.
3. **Uygulama:** `gorselUrl` ve `paletUrl` yerel kopya varsa onu döndürür (1200 px istekleri de 800'lük kopyaya gider). Service worker `gorseller/` yolunu sürümden bağımsız görsel önbelleğine (LRU) alır. Galerilerdeki diğer eserler ve konu sayfaları eskisi gibi kaynaktan gelir. Kaynak ve lisans yazısı değişmez.
4. 1280 px kopyalar daha büyük olduğu için service worker'ın görsel önbellek sınırı 300 MB'tan 700 MB'a çıkarıldı (LRU); Ayarlar'daki indirme tahmini görsel başına 300 KB. İş 10'un (hata denetimi) üstüne uygulandı; yerel kopya varsa Commons küçük resim adresinden önce gelir. Sürüm 1.17.1.

## İş 12 · Seviyeler: Kolay, Orta, Zor (2026-10-22)

Emre'nin isteği: “Kolay, orta, zor diye bölümler; birinde %80 başarı olmadan öbürüne geçilmesin ki sanatçılar tam anlaşılsın.” Bu iş önce Emre'nin Mac'indeki bir oturumda başlamıştı, ama o oturumun değişiklikleri GitHub'a gönderilmemişti. Özellik güncel main üzerine baştan yazıldı (`js/seviye.js`, birim testli).

1. **Seviye sanatçı başına tutulur** (`ilerleme.seviyeler[id] = { s: 0–2, son: [1,0,…] }`, yedeğe dahil). Her sanatçı Kolay'dan başlar. Yalnızca sanatçı sorusu sayılır.
2. **Geçiş:** o seviyedeki son 10 cevabın en az %80'i doğru ve en az 5 cevap varsa üst seviyeye geçilir; yeni seviyede sayaç sıfırlanır. Kayan pencere sayesinde erken yanlışlar zamanla düşer. Seviye düşürme yok. Zor'da aynı ölçüt “ustalaştın” olarak gösterilir.
3. **Seviye sorunun zorluğunu belirler:**
   - **Eser:** Kolay'da sanatçının en tipik ve ünlü yarısından, Orta'da hepsinden, Zor'da en az bilinen yarısından (İş 7'deki kolaylık puanları). İş 7'de bu dilim Leitner kutusuna bağlıydı; artık seviyeye bağlı.
   - **Sanatçı şıkları:** Kolay'da aynı ve komşu akımlar yok, dönem sırasında en az 3 akım uzak sanatçılar. Orta'da aynı akım yok, komşu akımlar (±50 yıl). Zor'da eski kural (aynı akım önce; CLAUDE.md §5). Aday yetmezse bir alt kurala düşülür, her zaman 4 şık olur.
   - **Akım şıkları (Karışık):** Kolay'da en az 3 akım uzak akımlar; Orta ve Zor'da eski kural (komşular).
   - CLAUDE.md §5'teki “yanlış şıklar zor olmalı” kuralı bu yüzden yalnızca Zor seviyede birebir geçerli; alt seviyeler Emre'nin yeni isteğiyle kasıtlı olarak daha kolay.
4. **Kilit:** Karışık ve Döneme göre her sanatçıyı kendi seviyesinde sorar; böylece %80 olmadan hiçbir sanatçı zor şıklarla karşılaşmaz. Pekiştir menüsüne “Seviyeye göre” bölümü eklendi: her seviyedeki açık sanatçı sayısı. Seviyede sanatçı yoksa satır kilitli görünür (“bir sanatçı Kolay'da %80 başarınca açılır”). Seviye oturumu (`#/pekistir/seviye/<kolay|orta|zor>`) yalnızca o seviyedeki sanatçıları tek soruyla (sanatçı) sorar.
5. **Geri bildirim:**
   - Soru etiketi “Soru 1 / 1 · Kolay”.
   - Cevap yaprağında “Kolay · son 6 cevapta 5 doğru · Orta için %80”; geçişte “… Orta seviyeye geçti”.
   - Tur özetinde “Seviye atlayanlar”.
   - Sanatçı sayfasında seviye durumu, İlerleme'de seviyelere göre sayılar.
6. **Yarım oturum:** seviye kipi, kartın seviyesi ve seviye sonucu kayda girer (İş “Yarım kalan pekiştirmeye devam”); aynı yerden döner.
7. Testler: `tests/unit/seviye.test.mjs`, `tests/e2e/seviye.spec.js` (Orta kilitli → Kolay'da %80 → geçiş → Orta açılır ve Orta şıklarında aynı akım yok; yanlış cevapta geçilmez). Sürüm 1.18.0.

## İş 13 · Hareket ve yüzen sekme çubuğu (2026-10-22)

1. **Sekme çubuğu:** Emre'nin seçtiği “A · Yüzen hap”. Çubuk ekranın altında havada duran yuvarlak bir hap; seçili sekmenin arkasında resim renginde (vurgu) bir hap kayar. Çubuk bir kez kurulur, sekme değişince yalnızca `--i` ve `aria-current` güncellenir (kayma animasyonu bu yüzden çalışır). Ana içeriğin alt boşluğu ve bildirim konumu `--sekme-alt` ile çubuğa göre ayarlandı.
2. **Ekran geçişi:** `ciz(html, hareket)`. Adres değişince `main[data-hareket='giris']`: doğrudan çocuklar sırayla 12 px yükselerek belirir. Aynı ekranın yeniden çizimi (konu işaretleme, palet) hareketsiz. View Transitions API kullanılmadı: geri çağrısı eşzamansız, `ciz` sonrası DOM'a hemen erişen kodu bozardı.
3. **Pekiştir:** yeni kartta tablo ölçeklenerek belirir, seçenekler sırayla gelir; karışıkta 2. soruda yalnızca başlık ve seçenekler. Cevapta doğru seçenek yaldız ışığıyla parlar ve hafifçe büyür, yanlış seçilen sarsılır. İlerleme çubuğu önceki karttaki değerden dolar (`--onceki`).
4. **Göz At:** zaman çizelgesi solda yaldız bir çizgi, her akım üzerinde bir düğüm (akım rengi). Yüzyıllar Roma rakamıyla (“XIII–XIV. yüzyıl”; `yuzyilAraligi(…, { roma: true })`). Liste öğeleri kaydırdıkça belirir (CSS `animation-timeline: view()`, desteklemeyen tarayıcıda hareketsiz).
5. Hareket azaltma açıkken tüm animasyonlar kapalı (mevcut `prefers-reduced-motion` kuralı). Sürüm 1.19.0.
6. **Emre'nin 2. tur geri bildirimi** ("kaba" bulduğu üç yer):
   - **Bugün:** "Pekiştir" ve "Döneme göre" düğmeleri ile alt satır kalktı. Yerine tek bir "Bugünün turu" bileti var: solda bugünkü kart ilerlemesini gösteren halka, ortasında kalan kart sayısı (`data-test="pekistir"`, karışık tura gider). Döneme göre artık yalnızca Pekiştir sekmesinde. Altında üç küçük sayı (açık sanatçı, doğru oranı, bugün). Kaydırdıkça günün sanatçısı anlatılmaya devam eder: eserleri, Nasıl tanırım?, notlar (5 satıra kısaltılmış), resmin renkleri ve "Hayatı ve dönemi" bağlantısı. Kaydırınca kahraman resim yavaşça aşağı kayar ve kararır, isim yukarı süzülür (`animation-timeline: scroll()`). Ayarlar sayfanın en altında küçük bir bağlantı.
   - **Göz At:** üstteki iki büyük kutu (Başyapıt okumaları, Konular) kalktı. Göz At'ın üstünde üç bölüm var: Akımlar · Başyapıtlar · Konular. Seçili bölümün altındaki elmas işaret önceki bölümden kayarak gelir. Başyapıtlar ve Konular listeleri artık bu bölümlerin içinde, geri düğmesi yok.
   - **Cevap yaprağı:** ekran genişliğindeki koyu kahverengi blok yerine kenarlardan 10 px içeride yüzen, buzlu cam bir "duvar etiketi". Sonuç büyük harfli renkli yazı yerine ikonlu italik serif ("Doğru" / "Yanlış" + küçük not); sonucun rengi yalnızca üst kenarda ince bir ışık. Sanatçı adı ve eser iki satır, palet 4 px, düğmeler yuvarlak.
7. **3. tur:** Emre "Bugünün turu" kartını ve sayıları beğenmedi ("kaydırmayı daha etkili kullan"). Ana sayfa artık bir **sahne**: günün tablosu ekranı kaplar ve kaydırırken yerinde kalır (`position: sticky`). Kaydırdıkça tabloya yaklaşılır (`scale` 1 → 1.35, kararır; `animation-timeline: scroll(root)`), isim silinir, üstünden iki müze duvar etiketi geçer ("Nasıl tanırım?", "Notlarımdan"; `view()` ile alttan belirip yukarıda silinir). Pekiştir düğmesi sekme çubuğunun hemen üstünde, sahne boyunca duran cam bir hap (`position: sticky; bottom`). Sahneden sonra eserler, renkler, "Hayatı ve dönemi" ve en altta tek satırlık sayılar + Ayarlar. Kart ve sayı ızgarası kaldırıldı (`turKarti` yalnızca günün sanatçısı yokken). Desteklemeyen tarayıcıda sahne hareketsiz ama düzen aynı.
8. **Tümünü göster:** yatay eser şeritlerinin (ana sayfa, sanatçı sayfası, Günün sanatçısı) üstünde "Eserleri · N" başlığı ve sağda "Tümünü göster" (`data-test="tumunu-goster"`, `#/sanatci/<id>/eserler` ızgarasına gider). Sanatçı sayfasında şeridin sonundaki "Tümü (N)" kartı da duruyor.
9. **4. tur:** ortalanmış, kırpılmayan tablo denemesi Emre'ye kötü göründü; geri alındı. Onun yerine **Günün sanatçısı dikey eserlerden seçilir**: `scripts/oranlar.mjs` (`npm run oranlar`) uygulamayla gelen küçük kopyaların JPEG başlığından en/boy oranlarını çıkarır ve `data/gorsel_oranlari.json`'a yazar (`oranlar` + dikey eseri olan sanatçılar `dikeyler`, eşik 0,85). Günün sanatçısı havuzu dikey eseri olanlarla sınırlanır (145/187); sahne tablosu o sanatçının en bilinen dikey eseri, yoksa en bilinen eseri. Dosya yoksa eski davranış. Görseller yeniden indirilince betik yeniden çalıştırılmalı.
10. **Tablonun devamı:** tablo altın bir çizgiyle keskin biter (alt kenarda silinme yok). Altındaki bölümün zemini resmin paletinden keskin kenarlı bir mozaik (`paletZemini`, Emre "B · Mozaik"i seçti): dört satır, her satırda iki blok, bölünme yeri iki rengin resimdeki paylarının oranı. Renkler koyu temada %18–38 açıklığa, açık temada en az %80'e çekilip zeminle karıştırılır, böylece yazı okunur kalır. (Önceki denemeler, resmin aynalanmış bulanık kopyası ve yumuşak renk lekeleri, Emre'ye bulanık göründü.) Kaydırırken tablo büyür ama eskisi kadar kararmaz. İlk duvar etiketi "Hayatı" (data/biyografiler.json; yoksa görünmez), sonra "Nasıl tanırım?" ve "Notlarımdan". Sekme ekranlarının rengi de artık sahnedeki eserden (`gununEseri`), ana sayfayla aynı.
11. **Hareket · 2. tur** (Emre: "animasyonlar genel kullanımı çok etkiliyor"):
   - **Açılış perdesi:** uygulama açılınca bir kez (`main.perde`), tablo galeri ışıkları yanar gibi aşağıdan yukarı açılır; ilk ad, soyadı (harf aralığı daralarak netleşir), künye ve Pekiştir hapı sırayla gelir. Sonraki Bugün ziyaretlerinde yalnızca olağan giriş.
   - **Sekme yönü:** sağdaki sekmeye geçince ekran sağdan, soldakine geçince soldan kayar (`main[data-yon]`).
   - **Pekiştir hapı:** 6 saniyede bir üstünden yaldız ışığı geçer.
   - **Mozaik:** kaydırdıkça yukarıdan aşağı açılır (`clip-path`, `view-timeline: --mozaik`).
   - **Pekiştir kartı:** yeni tablo sağdan kayarak gelir (bir sonraki tabloya geçiyormuş gibi).
   - **Tur özeti:** doğru sayısı sıfırdan sayarak gelir; hepsi doğruysa ekranın üstünden yaldız yaprakları süzülür (dekoratif, sabit tohumlu).
   - **İlerleme:** akım çubukları sıfırdan dolar; seviye atlama satırı parlar. Küçük resimler yüklenince hafifçe yerine oturur.
   - Hepsi `prefers-reduced-motion` ile kapanır (sayaç doğrudan yazılır).
12. **Yarım kalan duvar etiketleri (Emre'nin isteği):** Hayatı / Nasıl tanırım / Notlarımdan etiketleri 9 satırda kesilir; metin sığmıyorsa etiket dokunulabilir olur, altında "Devamı ↓" yazar, dokununca tamamı açılır ("Kısalt ↑" ile geri kapanır). Klavyeyle Enter/Boşluk da çalışır.
13. **Mozaik sayfanın sonuna kadar:** "Son" satırı ve küçük sayılar mozaik bölümünün içine alındı; zemin sekme çubuğunun arkasından ekranın en altına kadar iner (`display: flow-root` ile son satırın boşluğu dışarı taşmaz).

## İş 12b · Seviye dönem başına, Giotto Gotik'te (2026-10-22)

Emre'nin geri bildirimi: “kolay orta zor kısımlarını döneme göre yap, rastgele yapma”, ardından seçenekler arasından **dönem başına seviye**yi seçti. Ayrıca “Giotto'yu önceki akımla birleştir, tek başına saçma oldu”. Bu bölüm İş 12'nin 1., 4. ve 5. maddelerinin yerine geçer; geçiş ölçütü, eser ve şık zorluğu (İş 12 madde 2–3) aynı kaldı.

1. **Seviye dönem (akım) başına tutulur:** `ilerleme.seviyeler[akım adı] = { s, son }`. Her dönem Kolay'dan başlar. O dönemin herhangi bir sanatçısına verilen sanatçı cevabı (Döneme göre, Hepsi ya da Karışık fark etmez) o dönemin penceresine yazılır. Son 10 cevabın %80'i doğruysa (en az 5) dönem Orta'ya, sonra Zor'a geçer. Dönemin seviyesi o dönemdeki her sanatçının sorusunu belirler: eser ve şıklar.
2. **Ayrı “Seviyeye göre” bölümü ve `#/pekistir/seviye/…` kaldırıldı.** Seviye artık dönemin bir özelliği: Pekiştir · Döneme göre listesinde her dönemin yanında rozet var (“Kolay · 3/5”, “Orta · 4/6 doğru”, “Zor · usta”). Dönemi seçince tur o dönemin seviyesinde açılır. Alt seviyelere dönüp tekrar seçeneği yok (gerekirse sonra eklenir).
3. **Geri bildirim:** cevap yaprağında “Gotik · Kolay · son 6 cevapta 5 doğru · Orta için %80”; geçişte “Gotik Orta seviyeye geçti”; tur özetinde “Seviye atlayan dönemler”; sanatçı sayfasında “Gotik dönemi: Kolay …”; İlerleme'deki akım doğruluk çubuklarında dönemin seviyesi.
4. PR #21 henüz merge edilmediği için sanatçı başına kayıtlardan geçiş yazılmadı; eski biçimdeki anahtarlar (sanatçı kimlikleri) hiçbir döneme denk gelmez ve kullanılmaz.
5. **Proto-Rönesans kaldırıldı, Giotto Gotik'e taşındı:** tek sanatçılı akım ayrı bir pekiştirme ve şık kaynağı olarak anlamsızdı. `sanatcilar.json`'da yalnızca Giotto'nun `akim` alanı değişti (Emre'nin açık isteği). `akimlar.json`'da akım silindi, `sira` yeniden numaralandı; Gotik'in komşularına Erken Rönesans eklendi, Erken Rönesans'ın komşusu Gotik oldu. `akim_bilgi.json`'da Proto-Rönesans metni Gotik metninin sonuna eklendi (içerik değişmedi). Skorlar sanatçı kimliğiyle tutulduğu için ilerleme kaybolmaz.
6. Veri dosyaları önce-önbellek olduğu için sürüm 1.19.2 (İş 13'ün 1.19.1'inin üstüne).

## İş 14 · Rapor düzeltme paketi: D1, D4, D7, D8 (2026-10-22)

Kaynak: “Sanat Atlası · Yenilik ve kullanılabilirlik raporu”. Emre bu rapordan V1, K5, K6, K7, Ö2, Ö3, Ö7 ve Ö8'i istemedi; geri kalanlar paketler hâlinde yapılıyor. Bu ilk paket.

1. **D1 · Tek kart sayısı.** Bugün'deki Pekiştir hapı, Pekiştir menüsündeki Karışık düğmesi, dönem satırları ve turun sayacı artık aynı sayıyı gösterir: “bu turda kaç kart gelecek”. `turOzeti` (js/oturum.js) `kartlariSec` ile aynı kuralı (günlük kart sayısı, günlük 8 yeni sınırı, aday sanatçılar) kullanır ve türlerini verir; hapta “Pekiştir · 8 kart”, altında “0 tekrar · 8 yeni” (zayıf ve vadesi gelmemiş kartlar “pekiştirme” sayılır). Dönem satırları “7 sanatçı · 5 kart · 2 tekrar”. Sağ üstteki tarih hapındaki tekrar sayısı da aynı hesaptan. Bileşim öncelik sırasına göre hesaplanır; Karışık turda kartlar ağırlıklı rastgele seçildiği için toplam aynı, türlerin dağılımı küçük farklar gösterebilir. Önbellekte ya da kursta eseri olmayan bir sanatçının görseli bulunamazsa tur bir kart kısalabilir (seyrek).
2. **D4 · Büyük soru görseli.** Görsel kalan yüksekliği doldurur (`--soru-resim-h: calc(100dvh − 330px)`, en çok 720 px): dikey resim tam yükseklik, yatay resim tam genişlik. Seçenekler 2×2 ızgara; uzun ad iki satıra kırılır, harf küçük satırda üstte, doğru/yanlış işareti köşede.
3. **D7 · Ad sırası.** `kisa_adlar.json`'daki bilinen ad tam adın başındaysa (Giotto di Bondone, Leonardo da Vinci, Rembrandt van Rijn, Michelangelo Buonarroti…) büyük satır bilinen ad, altında küçük satırda tam ad (“Giotto” / “Giotto di Bondone”). Bilinen ad sonda olanlarda (“Francisco de / Goya”) eski düzen kalır. Karşılaştırma sayfası da aynı.
4. **D8 · Ders notu artıkları.** `notTemizle` (js/yardimci.js) yalnızca gösterimde “slayt/metin/künye/altyazı” notlarını atar: parantez içleri (“1401 (slayt yazısı)” → “1401”), önekler (“Slayta göre Uffizi” → “Uffizi”) ve ders metninin tarihi varken slayttaki tarih (“metinde 1520'ler; slaytta c1500” → “1520'ler”). Eser başlığı (`eserBaslik`), tarihi, müzesi ve başyapıt okumalarının tarih/müze/özgün adı temizlenir. `sanatcilar.json` değişmedi; eşleştirme anahtarları (`sanatçı|başlık`, kolaylık puanı) özgün başlıkla kalır. Birim testi verideki tüm kurs eserlerinde “slayt” kalmadığını ve hiçbir alanın boşalmadığını denetler.
5. **D2 ve D5 yapılmadı (Emre'nin kararı).** D5 için iki seçenek gösterildi: buzlu cam etiketler, Pekiştir hapı ve cevap yaprağı yerine resmin paletinden opak “karton” (koyu ton) ya da “paspartu” (açık ton) yüzeyler; D2 için parlak resimlerde adın altına resmin koyu tonundan keskin bir şerit. Emre ikisini de beğenmedi (“temayı bozmuş, önceki güzeldi”); hepsi geri alındı, mevcut cam görünüm kaldı.
6. **Hata düzeltmesi:** Bugün sahnesinde duvar etiketlerinin sütunu (üst boşluğu ekranın %20'si) bazı günlerde sanatçının adının üstüne biniyor ve ada dokunmayı engelliyordu (Günün sanatçısı testi tarihe göre kırılıyordu). Sütun artık dokunmaları geçirir, yalnızca etiketler dokunulur.
7. Testler: `tests/unit/tur.test.mjs` (önizleme `kartlariSec` ile her kipte aynı sayı), `tests/unit/not_temizle.test.mjs`, `tests/unit/adlar.test.mjs` (D7), `tests/e2e/duzeltmeler.spec.js` (hap = menü = sayaç, 2×2 ve görsel yüksekliği, Giotto adı, slayt notu yok). Sürüm 1.20.0.

## İş 15 · Rapor 2. paket: D3, D6, Ö4, İ3 (2026-10-22)

1. **D3 · Cevap yaprağı eseri kapatmaz.** Cevaptan sonra seçeneklerden yalnızca doğru olan ve senin seçtiğin kalır (ikisi aynıysa tek, tam genişlikte; harfleri A–D korunur). Soru görselinin yüksekliği yaprağa göre yeniden hesaplanır (`yaprakYerlestir`): eser, iki seçenek ve “Sonraki” düğmesi kaydırmadan aynı ekranda; eser en az 140 px. Yaprak en çok ekran − 120 px, sığmazsa kendi içinde kayar. “Nasıl tanırım?” ipucu yaprakta 3 satır; sığmıyorsa altında “Devamı ↓”, dokununca tamamı açılır (“Kısalt ↑”), görsel yeniden yerleşir. Bugün'deki duvar etiketleriyle aynı desen. Cevap yaprağının cam görünümü değişmedi (İş 14 madde 5).
2. **D6 · Türkçe konu adları ve Sıradaki konu.** Yeni `data/konular_tr.json`: 61 konunun kısa Türkçe başlığı ve 9 bölümün Türkçe adı. İlerleme listesinde “Konu 12 · Medici ve Rucellai sarayları”, altında küçük italik satırda özgün İngilizce ad (kursla eşleştirmek için). Dosya yoksa özgün adlar görünür. Sayfanın başında **Sıradaki konu**: kurs sırasında işlenmemiş ilk konu (sanatçısı olmasa da; kurs sırası esas), büyük konu numarası, Türkçe başlık, “N sanatçı açılacak” ve “İşlendi yap” düğmesi. Kutu yok: üstte vurgu renginde, altta ince çizgi. İşlendi yapınca yeni numara alttan kayarak gelir, açılan sanatçılar bildirimde. Bütün konular işlendiyse tek satır.
3. **Ö4 · “Bilmiyorum”.** Seçeneklerin altında metin gibi küçük bir düğme (sanatçı ve akım sorusunda). Yanlış sayılır (Leitner kutu 0, kart 3–5 kart sonra yine gelir), ama `karisanlar`'a yazılmaz ve Karşılaştır bağlantısı çıkmaz. Dönemin seviye penceresine `2` olarak yazılır ve yarım ağırlıkla sayılır: oran = doğru / (doğru + yanlış + ½·bilmiyorum). Böylece “4 doğru + 1 bilmiyorum” %89 olur ve tahmin etmek yerine dürüst cevap cezalandırılmaz, ama hiç bilmeden geçilmez. Cevap yaprağında sonuç “Bilmiyorum”; yalnızca doğru seçenek kalır.
4. **İ3 · Yedek hatırlatması.** `ilerleme.sonYedek` (“YYYY-MM-DD”, yedeğe dahil, doğrulanır) Ayarlar'daki Yedekle ya da hatırlatmadaki düğmeyle yazılır (yedek metni bu tarihi içerir). Son yedekten (hiç yoksa ilk kullanımdan) 14 gün geçtiyse ve en az bir skor varsa Bugün'ün altında, sayı satırının üstünde: “Son yedek 16 gün önce · Yedekle · Paylaş”. Yedekle panoya kopyalar; Paylaş yalnızca `navigator.share` varsa görünür (iOS'ta Notlar'a ya da kendine mesaj). Pano izni yoksa Ayarlar açılır. Dosya indirme yok.
5. Testler: `tests/unit/paket2.test.mjs` (Türkçe başlıklar eksiksiz, hatırlatma günleri, sonYedek doğrulaması), `tests/unit/seviye.test.mjs` (yarım ağırlık), `tests/e2e/yaprak_ilerleme.spec.js` (iki seçenek kalır ve eser yaprağın üstünde, ipucu açılır, Bilmiyorum'un kayıtları, Sıradaki konu, hatırlatma ve pano). Sürüm 1.21.0.

## İş 15b · İlerleme: kitaplık (2026-10-22)

Emre'nin geri bildirimi: “ilerleme kısmındaki neon yazı olmamış, çok parlak, temayı bozuyor; kurs ilerleme kısmı da çok düz kalmış”. Dört öneri gösterildi (zaman çizgisi, kurs haritası, kitaplık, galeri duvarı) ve bir de kitaplık ile galeri duvarının karışımı (işlenen kitabın sırtında eser). Emre düz **kitaplığı** seçti.

1. **Parlak gün rengi İlerleme'den kalktı.** “Sıradaki konu” etiketi, büyük numara, üst çizgi ve “İşlendi yap” düğmesi mürekkep renginde. Düğme çerçeveli, parlamıyor; basınca dolar. Gün rengi (resmin paletinden) diğer ekranlarda olduğu gibi duruyor.
2. **Kurs konuları tek bir kitaplık.** 61 konunun her biri bir kitap sırtı: üstte konu numarası, dikey yazılmış Türkçe kısa başlık. Kitabın boyu konudaki sanatçı sayısına göre değişir (sanatçısız konu en kısa). İşlenen kitap konunun (ilk kurs sanatçısının) akım renginde dolu, iki ince sırt çizgisiyle. İşlenmemiş kitap kâğıt renginde boş sırt. Sıradaki kitap raftan yarı çekilmiş ve eğik duruyor, çizgili. Bölümleri Roma rakamlı eğik kitap destekleri ayırıyor (“IV · 3/7”); bölüm tamamsa destek dolu. Raf tahtaları her 186 px'de bir; kitaplar rafa oturacak şekilde hizalanır. Açılışta kitaplar sırayla rafa kayar (azaltılmış harekette yok).
3. **Konu kartı.** Bir kitaba dokununca kitaplığın altında kart açılır ve görünür alana kayar: büyük numara, Türkçe başlık, özgün İngilizce ad, konunun sanatçıları (açıksa sanatçı sayfasına bağlantı) ve “İşlendi” anahtarı (mürekkep renginde). Aynı kitaba tekrar dokununca kapanır. Kutu yok; iki ince çizgi arasında.
4. Eski açılır bölüm listesi (`details`) ve onun açık bölüm durumu kaldırıldı. Testler: `yaprak_ilerleme.spec.js` (kitap ve destek sayısı, işlenen ve sıradaki kitap, parlak renk yok, karttan işlendi yapma, kartın kapanması), smoke testi ve D6 testi kitaplığa göre güncellendi. Sürüm 1.21.1.

## İş 16 · Rapor 3. paket: T1 · app.js ekranlara bölündü (2026-10-22)

1. **Davranış değişmedi; yalnızca dosyalar.** 2.470 satırlık `js/app.js` yedi modüle ayrıldı: `js/ekranlar/ortak.js` (uygulama durumu `d`, `ekran`, küçük yardımcılar, resim rengi, bildirim, sekme çubuğu, başlık ve `ciz`, Günün sanatçısı seçimi), `bugun.js` (sayımlar, ana sayfa, yedek hatırlatması, Günün sanatçısı sayfası), `gozat.js` (akımlar, sanatçı sayfası, başyapıtlar, konular, karşılaştırma), `pekistir.js` (menü, oturum, kart, cevaplar, yarım oturum, özet, seviyeler), `ilerleme.js`, `ayarlar.js` ve `yonlendirme.js` (adres → ekran). `js/app.js` artık yalnızca giriş: veriyi yükler, dinleyicileri bağlar, yönlendirmeyi başlatır (~95 satır). Sürüm `js/surum.js`'de.
2. Bölme elle değil, bir betikle yapıldı (acorn ile üst düzey tanımlar ve kullanımlar çıkarıldı; her modül yalnızca kullandığı adları içe, başka modülün kullandığı adları dışa aktarır), sonra Prettier ile biçimlendi. Gövdelerin metni değişmedi. İki küçük önhazırlık: `renkIstegi` sayacını başka modülden artırmak mümkün olmadığı için `renkSabitle(palet)` eklendi; Günün sanatçısı seçimi (`gununHavuzu`, `gununEseri`, `gununId`, `enBilinen`, `bilinirlikSirasi`) her ekranın rengi için gerektiğinden `ortak.js`'e taşındı.
3. **Dinleyici sırası korunur.** Ekranların `ekran.addEventListener` çağrıları her modülde `olaylariBagla()` içinde; `app.js` bunları eski dosyadaki sırayla çağırır (ortak, bugün, pekiştir, ilerleme, ayarlar). Modüller arası döngüler (ör. bugün ↔ pekiştir) yalnızca çağrı anında kullanılan fonksiyonlar üzerinden; `ortak.js` hiçbir ekranı içe aktarmaz, böylece ilk o değerlendirilir.
4. Yeni dosyalar service worker kabuğuna eklendi (çevrimdışı açılış). Test: `tests/unit/moduller.test.mjs` (her JS dosyası kabukta, içe aktarılan her ad gerçekten dışa aktarılıyor, `ortak.js` ekran içe aktarmıyor, `app.js` küçük kaldı); sürüm testi `js/surum.js`'i okur. Bütün e2e testleri değişmeden geçti. Sürüm 1.22.0.

## İş 17 · Rapor 4. paket: Ö1 · Ters soru (2026-10-22)

1. **Ne:** “Hangisi bir Paolo Veronese eseri?” Sanatçının adı verilir, dört eserden biri onun. Neden: sınavda ve müzede gereken “bu sanatçının eseri nasıl görünür” bilgisini sınar; eserden sanatçıya giden soru bunu sınamaz.
2. **Ne zaman:** yalnızca Karışık turda, sanatçının dönemi Orta ya da Zor seviyedeyse, kartların yaklaşık dörtte biri (`TERS_ORANI = 0.25`, `js/ters.js`). Kolay seviyede ve Döneme göre turda hiç gelmez. Testler oranı `window.__atlas.tersOrani` ile 1 yapar.
3. **Eserler:** sorulan eser her zamanki gibi seçilir (seviyeye göre zorluk). Üç yanlış eser, normal sorunun şıklarını seçen çeldirici seçicinin (`sanatciSecenekleri`, dönemin seviyesine göre) seçtiği sanatçılardan gelir. Böylece Zor'da aynı akımdan dört resim karşılaşır. Eseri olmayan bir sanatçının yerine seçicinin ikinci turundan biri alınır. Mümkünse çeldiricinin eseri doğru eserle aynı ikonografi konusunu işler (`eserKonusu`, ör. dört Müjde sahnesi), böylece konu ipucu vermez. Konu verisi henüz yüklenmediyse ya da aynı konuda eser yoksa herhangi bir uygun eser seçilir. Üç çeldirici eser bulunamazsa kart normal soru olarak sorulur. Doğruluk kuralı korunur: her eser, gösterilen sanatçının kendi eser listesinden gelir.
4. **Puanlama:** tek soru. Sanatçı skoru (Leitner) ve dönemin seviye penceresi normal soru gibi işlenir; akım sorusu sorulmaz, akım skoru değişmez. Yanlışta seçilen eserin sanatçısı “karıştırılanlar”a yazılır ve Karşılaştır bağlantısı çıkar. “Bilmiyorum” da var (Ö4 kuralları).
5. **Tasarım (Emre'nin seçimi, 6 öneriden):** üstte isim levhası (kalın çizgi, “Hangisi bir”, büyük serif ad, yıllar, “eseri?”), soldan sağa açılarak gelir. Dört eser masaya dağılmış **kartpostallar**: krem kenar, hafif eğik, köşede pul gibi kesik çizgili harf; masaya sırayla düşerler. Küçük görsel sorununa çözüm: karta dokununca kart dokunulan yerden büyüyüp ekranı kaplar, yana kaydırarak dört eser arasında gezilir (noktalar), cevap yalnızca “Bu eser · B” düğmesiyle verilir (yanlışlıkla dokunmak cevap sayılmaz); “Masaya bırak” ya da Esc kapatır. Cevaptan sonra doğru eser büyüyerek sahneye çıkar (yeşil çerçeve), dört kart küçülüp sırayla ters döner, arkalarında sanatçının adı ve yılları (doğru yeşil, seçilen yanlış kırmızı çerçeveli); dokununca eser büyük açılır. Reddedilen öneriler: kare ızgara, salon çerçeveleri, galeri duvarı + renk çizgileri, palet şeritli kareler (“paletler yakışmamış”), kaydırmalı büyük eserler.
6. **Yarım oturum:** ters kartın dört eseri (sanatçı + eser anahtarı) kayda girer; geri yüklenirken biri bile bulunamazsa kart atlanır.
7. Testler: `tests/unit/ters.test.mjs` (ne zaman, dört seçenek, aynı konu tercihi, null durumu, kayıt), `tests/e2e/ters.spec.js` (doğru cevap ve tek soru, yanlış cevapta seçilen sanatçı ve karşılaştır, büyütme ve kapatma, Kolay'da yok, yarım oturum). Sürüm 1.23.0.

## İş 17b · İlerleme kitaplığı: hızlı ve renksiz (2026-10-22)

Emre'nin geri bildirimi: “kurs ilerleme kısmı çok kullanışsız olmuş, her yaptığım değişiklikte sayfa yenileniyor, çok fazla dersi açıp kapamak aşırı uzun sürüyor, kitaplar çok renkli, renksiz bile yapılabilir”. İki renk seçeneği gösterildi (A tam renksiz, B bölümler sırayla koyu ve açık mürekkep); Emre **A**'yı seçti.

1. **Yerinde güncelleme.** Sayfa dört parçadan oluşuyor (`data-parca`: özet satırı, Sıradaki konu, kitaplık, alttaki doğruluk ve zayıflar). Kitaba dokununca yalnızca kitaplık, işaretleyince dört parça yerinde yeniden yazılıyor; sayfanın başı, kaydırma yeri ve odak korunuyor. Kitapların rafa dizilme hareketi yalnızca sayfa ilk açılınca oynuyor (`.kitaplik.durgun`); konu kartı yalnızca açılırken kayıyor, işaretledikten sonra yerinde duruyor.
2. **Toplu işaretleme.** Konu kartında, önceki konulardan işlenmemiş varsa “1–N arası hepsi işlendi” düğmesi. Bildirim 6'dan çok sanatçı açıldıysa ad listesi yerine “N sanatçı açıldı”.
3. **İşaretle kipi.** Kitaplığın üstünde iki sekme: “Dokununca bilgi” (eskisi gibi kart açılır) ve “Dokununca işaretle” (kart açılmaz, her dokunuş konuyu işlendi / işlenmedi yapar). Kip oturum boyunca hatırlanır, kalıcı değildir.
4. **Renksiz kitaplar.** İşlenen kitap mürekkep renginde, yazısı kâğıt renginde; akım renkleri kalktı. İşlenmemiş kâğıt renginde, sıradaki çekili ve çizgili (değişmedi).
5. Test: `yaprak_ilerleme.spec.js` (sayfanın başına konan işaret değişiklikten sonra duruyor, “buraya kadar hepsi”, işlenen kitabın rengi mürekkep, işaretle kipinde kart açılmadan aç/kapa). Sürüm 1.23.1.

## İş 18 · Rapor 5. paket: Ö6 konu turu, Ö5 Hatalarım, Ö9 seviye seçimi (2026-10-22)

1. **Ö6 · Konu işlenince mini ders.** İlerleme'de tek bir konu işlendi yapılınca (kart anahtarı, “İşlendi yap” ya da işaretle kipi) ve yeni sanatçı açıldıysa, bildirim yerine sekme çubuğunun üstünde alttan kayan bir kart çıkar: koyu mürekkep şerit, açılan sanatçıların küçük eserleri yelpaze gibi açılır, “3 yeni sanatçı açıldı · Konu 12 · adlar”, **Tanış** düğmesi ve kapatma. İki seçenekten (A şerit, B kâğıt yaprak) Emre A'yı seçti. “1–N arası hepsi” ile toplu işaretlemede kart çıkmaz (bildirim). Kart sayfadan çıkınca kaybolur.
   - Tanış → yeni kip `#/pekistir/konu/<no>`. Önce konunun hiç sorulmamış sanatçılarıyla tanışma ekranları arka arkaya (kurs sanatçıları önce; mevcut tanışma ekranı yeniden kullanılır, sayaç “Tanışma 2 / 4”, düğme “Sonraki sanatçı →” / “Tura başla →”). Sonra yalnız o konunun açık sanatçılarından kısa tur: en çok 8 kart, hiç görülmemişler önce; 6'dan az sanatçı varsa aynı sanatçılar ikinci kez (başka eserle) gelir ama arka arkaya gelmez (`konuTuru`, `js/turlar.js`). Tanışmada gösterilen eserler turda sorulmaz.
   - Bu kipte günlük yeni sanatçı sınırı (8) uygulanmaz ve bu tanışmalar günlük sayaca yazılmaz. Sorular yalnızca sanatçı sorusu (dönem turu gibi); Leitner ve seviye penceresi normal işler. Tanışma ayarı kapalıysa tanışmalar atlanır.
2. **Ö5 · Hatalarım.** Pekiştir menüsünde Karışık'ın altında, kutusuz bir satır: solda büyük kırmızı sayı (turdaki kart sayısı), “Hatalarım · 5 sanatçı · 2 karıştırılan ikili · son 7 gün”, altında italik ikililer. Hata yoksa satır görünmez. `#/pekistir/hatalar`.
   - **Hatalı sanatçı:** sanatçı sorusu skoru kutu 0, en az bir yanlış ve son görülme son 7 gün içinde (`hataliMi`). Sonra doğru yapılan (kutu ≥ 1) artık hatalı değil. Akım sorusu sayılmaz (tur yalnızca sanatçı sorar).
   - **İkililer:** `ilerleme.karisanlar`'dan son 7 günde karıştırılan, iki sanatçısı da açık olan ikililer; çok karıştırılan önce, en çok 4 ikili, bir sanatçı tek ikilide. İkilinin iki sanatçısı ardışık kartlarda gelir ve her biri ötekinin kartında şıktır (`esiEkle`: eş şıklarda yoksa doğru olmayan bir şıkkın yerine konur). Sonra kalan hatalı sanatçılar; en çok 20 kart. Yanlışlar her turdaki gibi 3–5 kart sonra yine gelir.
3. **Ö9 · Seviye seçimi.** Tek dönemlik turda (Hepsi değil), dönem Kolay'ı geçtiyse soru ekranının üstünde üç hap: Kolay · Orta · Zor. Açılmamış seviye kesik çizgili ve kilitli. Alt seviyeye geçince hapta “ısınma” yazar; cevaplanmamış kart yeni seviyeyle yeniden hazırlanır. Alt seviyede verilen cevap dönemin seviye penceresine yazılmaz (yaprakta “Isınma · Kolay · Gotik Orta penceresine yazılmadı”); Leitner skoru normal işler. Seçim oturuma aittir, yarım oturum kaydına girer; dönemin kendi seviyesine dönünce cevaplar yine sayılır. Menüdeki rozete uzun basma seçeneği yapılmadı (tek yer yeterli).
4. **Yarım oturum:** kipler `donem`, `karisik`, `konu` (akim alanında konu numarası), `hatalar`; kayda seçilen seviye ve ikili eşleri girer. Devam kartı “Konu 12 · 2 / 8”, “Hatalarım · 4 / 9”.
5. Testler: `tests/unit/turlar.test.mjs` (konu turu uzunluğu ve sırası, tanışma sırası, hatalı tanımı, ikililer ve eşler, eş ekleme, seviye seçenekleri ve pencere kuralı, yarım kayıt), `tests/e2e/turlar.spec.js` (konu işlenince kart, kapatma, tanışmalar ve tur; Hatalarım satırı ve ikilinin ardışık gelişi; seviye hapları, ısınma ve pencere). Smoke testi bildirim yerine Tanış kartını bekler. Sürüm 1.24.0.

## İş 19 · Rapor 6. paket: K1 arama, K2 zaman şeridi, K3 akım kimlik kartı (2026-10-22)

1. **K1 · Genel arama.** Göz At'ın başında ince çizgili bir hap: “Sanatçı, eser, konu ara” → `#/ara`. Arama sayfasında kutusuz, alt çizgili büyük serif bir girdi ve temizle düğmesi var. Yazdıkça sonuçlar dört grupta çıkar: Sanatçılar · Eserler · Konular · Başyapıtlar. Her grupta en çok 8 sonuç ve “ve N sonuç daha” notu.
   - **Dizin** (`js/arama.js`, bağımlılık yok): `normallestir` küçük harfe çevirir, Türkçe harfleri sadeleştirir (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u), aksanları atar (é→e) ve noktalamayı boşluk yapar. Sanatçıda tam ad, kısa ad ve `ad_arama`; eserde Türkçe ad ve özgün başlık (“Gece Devriyesi” ve “Night Watch”); konuda Türkçe ve özgün ad; başyapıtta başlık ve özgün ad aranır.
   - **Eşleşme:** her sorgu kelimesi geçmeli. Tam kelime 3, kelime başı 2, kelime içinde (en az 3 harf) 1 puan; bütün sorgu metnin başındaysa ek puan. Eşitlikte bilinen eser (site bağlantısı) önce gelir. Sorgu 2 harften kısaysa sonuç gösterilmez.
   - **Kilitli sanatçılar** bağlantısız ve soluk görünür: “Konu N'de açılır”. Eserler yalnızca açık sanatçılardan gelir. Dizin ilk açılışta kurulur ve işlenen konular değişince yenilenir. Esere dokununca görüntüleyici açılır.
2. **K2 · Zaman şeridi.** Göz At'ta dördüncü bölüm “Zaman” (`#/zaman`).
   - **Görünüm:** yatay kayan tuval, 1250–2000. Üstte eksen var; çentikler yakınlaştıkça 50, 25 ya da 10 yılda bir. Altında akım bantları keskin akım renginde: üyelerin çalışma hayatı, doğum + 20 ile ölüm arası. En altta her sanatçı doğumundan ölümüne akım renginde ince bir çizgi, adı çizginin üstünde.
   - **Yerleşim:** bantlar ve çizgiler, adlarıyla birlikte üst üste binmeyecek şekilde şeritlere açgözlü yerleşir (`js/zaman.js` `seritle`). Antik çağ sanatçıları (1250 öncesi bitenler) şeritte yok. Yılı tek tarafı bilinen sanatçı 60 yıllık ömürle tahmin edilir.
   - **Etkileşim:** iki parmakla yakınlaştırılır (merkezdeki yıl yerinde kalır), + / − düğmeleri de var; ölçek yılda 1,2–14 px arası. Çizgiye dokununca alttan sanatçının küçük kartı açılır: eser, yıllar, akım, “Sayfası”. Kilitli sanatçılar soluk ve kartlarında “Konu N'de açılır” yazar.
   - **Açılış:** şerit açık sanatçıların ortalama doğum yılına kayarak başlar. Kaydırma yeri ve ölçek oturum boyunca hatırlanır. Bantlar ve çizgiler açılırken soldan sağa çizilir (azaltılmış harekette yok).
   - Göz At bölüm çubuğu dört sütun oldu.
   - Emre görünüşü beğenmedi (“çok çirkin”) ama kredisi az olduğu için şimdilik böyle kalmasını istedi; sonra yeniden tasarlanacak.
3. **K3 · Akım kimlik kartı ve akım karşılaştırması.** Akım sayfasında “Dönemi”nin altında kimlik kartı:
   - Akımın ortalama paletinden keskin bir şerit: en bilinen 4 eserin paletleri birleştirilir (`paletBirlestir`, yakın renkler toplanır). Palet derleme anında değil, eserlerin zaten önbelleğe alınan paletlerinden çalışırken hesaplanır. Görsel indirmeye dayalı bir betik gerekmedi.
   - “Nasıl tanınır?”: 3–4 numaralı madde. Yeni veri dosyası `data/akim_ozellikleri.json` (31 akımın hepsi; Claude yazdı, ders kitabı düzeyinde genel bilgi).
   - “Tipik konular”: ikonografi verisinde akımın açık sanatçılarına ait eser sayısı en çok olan 4 konu, sayısıyla.
   - “En bilinen eserler”: her sanatçıdan en çok bir eser, bilinirliğe göre 4 tane; dokununca görüntüleyici.
   - “Karıştırma”: komşu akımlarla (`komsular`) karşılaştırma bağlantıları.
   - **Karşılaştırma sayfası** `#/akim-karsilastir/<a>/<b>`: iki sütun. Her sütunda akımın rengiyle üst çizgi, ad, yüzyıllar, palet, iki eser, özellikler ve tipik konular.
   - **Karışık turda** akım sorusu yanlış cevaplanınca cevap yaprağında “Karşılaştır: Barok ↔ Rokoko” bağlantısı çıkar. “Bilmiyorum”da çıkmaz.
4. **Hata ve düzeltme:** zaman şeridinin sanatçı kartına önce `.zaman-kart` adı verilmişti. Bu ad Göz At'taki akım kartlarıyla çakıştı: sabit konumlu kartlar sayfanın üstüne binip arama hapına dokunmayı engelledi. Ad `.zaman-sanatci` olarak değiştirildi; e2e testi hapa gerçekten dokunuyor. Ayrıca rastgele başarısız olan bir Ö1 testi düzeltildi: kısa ad kaydı nesne olabiliyordu.
5. Testler: `tests/unit/kesif.test.mjs` (normalleştirme, gruplu arama, puan, şerit yerleşimi, palet birleştirme, tipik konular, en bilinen eserler, komşular, özellik dosyası eksiksiz) ve `tests/e2e/kesif.spec.js` (arama hapı, harfsiz arama, kilitli sanatçı, eser görüntüleyici, sonuç yok; zaman şeridi, yakınlaştırma, sanatçı kartı, yatay taşma yok; kimlik kartı, karşılaştırma sayfası, akım sorusunda bağlantı). Sürüm 1.25.0.

## İş 20 — Rapor V2 (eksik biyografiler) ve V3 (akım metni denetimi) · v1.25.1

- **V2:** Raporda biyografisi eksik görünen 18 sanatçı (Reni, Guercino, Utrecht ve Roma Caravaggistleri, Ribera, Geç İtalyan Barok ressamları) ve Francis Bacon için kısa Türkçe biyografi yazıldı. Bulut ortamından Vikipedi API'si 429 verdiği için `scripts/biyografi.mjs` çalıştırılamadı. Metinler Claude tarafından yazıldı (Vikipedi'deki bilinen bilgilere dayanan özet, çeviri değil). Bu yüzden yeni bir `dil: "claude"` değeri eklendi; sayfada "(bilgilerinden Claude özeti)" notu çıkar. Betik bu kayıtları da korur.
- V2'nin geri kalanı (yaklaşık 1.370 eser notu, 374 Türkçe eser adı, 232 zorluk puanı) kredi sınırı yüzünden yapılmadı. Bunlar Emre'nin Mac'inde API ile çalışan bir oturuma bırakıldı.
- **V3:** Geç İtalyan Barok metni denetlendi. Solimena'nın Ribera'dan doğrudan "yola çıktığı" ifadesi yumuşatıldı, kaynak etiketi "denetlendi" oldu. Gotik metninde Proto-Rönesans paragrafının başındaki tekrar ("…başlatacaktır. Proto-Rönesans, … bir dönemdir.") tek bir geçiş cümlesine indirildi.
- Testler: `tests/unit/biyografi_v2.test.mjs` ve `gunun.spec.js` içinde V2 testi.

## İş V2b · V2'nin kalanı (API ile, 2026-10-22)

1. Eksik Türkçe eser adları, eksik zorluk puanları ve eksik eser notları yalnızca eksik olanlar için üretildi; var olan kayıtlara dokunulmadı (`icerik/v2_kalan.py`).
2. Adlar: Claude Sonnet 5.5, önceki kurallarla. Zorluk: Claude Opus 5.5, görselle (sanatçının bütün havuzu birlikte, kolaylık = tipiklik + ünlülük). Notlar: Claude Sonnet 5.5, yalnızca başlık ve künyeye dayanır, eseri kesin tanımadığı yerde boş bırakır; görselle denetlenmedi (kaynak etiketinde belirtildi).
3. Sürüm 1.25.2 (data/ dosyaları sürümlü önbellekte olduğu için yükseltildi).

## İş 21 · Rapor 8. paket: K4, İ1, İ2, İ4, İ5, T2, T3, T4 (2026-10-22 · sürüm 1.26.0)

Sekiz maddenin hepsinin tanımı raporda bulundu. Bu bilgisayarda Playwright çalışmadığı için e2e testleri (`tests/e2e/paket8.spec.js`, `safari.spec.js`) yazıldı ama çalıştırılmadı; GitHub CI çalıştıracak. Birim testleri (`tests/unit/paket8.test.mjs`) geçti. Yeni veri alanları yedeğe dahil; eski yedekler sorunsuz yüklenir (`ilerlemeDogrula` eksikleri tamamlar). **Tasarım onayı bekliyor:** İ1 takvim, İ4 grafikler, K4 işaret ve duvar, İ5 menü ve T4 not için tek seçenek (rapordaki A/B yok) uygulamanın diline uyularak seçildi; ekran görüntüsü gösterilemedi.

1. **K4 · Koleksiyonum.** Görüntüleyicide sol üstte yer imi simgesi (`.gor-isaret`, `aria-pressed`); dokununca eser koleksiyona girer/çıkar, altta “Koleksiyonuna eklendi” yazar. Veri: `ilerleme.koleksiyon = [{a: eser anahtarı, s: sanatçı id, t: tarih}]`, en yeni başta, en çok 500 (`js/koleksiyon.js`). Sanatçısı bilinmeyen eserde (`sid` yok) düğme çıkmaz. **Duvar:** `#/koleksiyon` (`js/ekranlar/koleksiyon.js`), Göz At'ın dört sütunlu bölüm çubuğunu bozmamak için Göz At'a değil **İlerleme'nin başına** bağlandı (“Koleksiyonum · N eser işaretli”). Duvar, sanatçı sayfasındaki eser ızgarasının aynısıdır; görüntüleyiciden işaret kaldırılıp kapatılınca duvar yenilenir. Düğme `goruntuleyiciAc({ koleksiyon })` seçeneğidir; `gorselTercihi()` her çağrıya otomatik ekler, böylece her görüntüleyicide (Göz At, arama, cevap yaprağı, tanışma…) çıkar. **Yapılmadı:** “işaretli eserler tekrar turunda biraz daha sık çıkabilir” (raporda “çıkabilir”, zorunlu değil): eser seçimi sanatçı başına yapılıyor ve Leitner'ı bozma riski var; ayrı bir iş olarak bırakıldı.
2. **İ1 · Çalışma takvimi ve seri.** İlerleme'nin başında, özet satırının altında: son 12 hafta, sütun = hafta (pazartesi başlar), satır = gün; kare rengi o günün en çok çalışılan akımının rengi (parlaklık günlük kart sayısıyla hafifçe artar), boş gün ince çerçeve, gelecek gün kesik çizgi, bugün mürekkep çerçeveli. Yanında “6 günlük seri”. Kutu/bulanıklık yok; karelerin sütun sütun belirme hareketi yalnızca sayfa ilk açılışında (`prefers-reduced-motion` açıkken yok). **Rapordan sapma:** raporda `ilerleme.gunluk["2026-10-22"]` yazıyordu, ama `ilerleme.gunluk` zaten bugünün sayaçlarını (`tarih`, `yeni`, `kart`, `yeniIdler`) tutuyor ve her gün sıfırlanıyor. Çakışmamak için geçmiş **`ilerleme.gecmis["2026-10-22"] = { kart, dogru, akimlar: { Barok: 3 } }`** olarak ayrı alanda (`js/gecmis.js`); kayıt `kartiBitir`de yazılır (tek soruluda cevapta, karışıkta ikinci sorudan sonra; ters soru dahil), eski yedeklerde boş. Seri kuralı: bugün henüz çalışılmadıysa dünden geriye sayılır (gün bitmeden sıfırlanmaz); bir gün atlanırsa sayı sıfırlanır, ceza yok.
3. **İ2 · Simge rozeti.** Ayarlar'da “Simge rozeti” anahtarı (varsayılan kapalı). Açarken `Notification.requestPermission()` istenir (iOS bunu şart koşar); izin verilmezse anahtar geri kapanır ve nedeni yazılır. Tarayıcı `navigator.setAppBadge` desteklemiyorsa anahtar devre dışıdır ve nedeni yazılır. Sayı: uygulama açılınca ve öne gelince **bugünün** vadeli sanatçı sayısı (Bugün'deki “tekrar bekliyor” ile aynı sayım, `vadeSayisi`); uygulama gizlenirken (`visibilitychange: hidden`, `pagehide`) **yarına kadar** vadesi gelenler (`yarinVade`) yazılır. 0 ise rozet temizlenir. Sunucu olmadığı için kapalıyken sayı kendiliğinden değişmez; yalnızca son yazılan kalır (rapordaki sınır). Ayar yedeğe dahil. Gerçek iPhone'da denenmedi (iOS 16.4+ ve ana ekran uygulaması gerekir).
4. **İ4 · Öğrenme eğrisi ve gelecek yük.** İlerleme'de takvimin altında iki el yapımı SVG: (a) son 12 haftanın haftalık doğru oranı çizgisi (0/50/100 çizgileri; kartsız haftada çizgi kopar; son nokta vurgulu; başlıkta “Son hafta: %78”), (b) önümüzdeki 14 gün için günlük vadeli sanatçı çubukları (bugün vurgulu; vadesi geçmişler bugüne yazılır; her sanatçı sanatçı ve akım sorularının en yakın vadesiyle bir kez sayılır; başlıkta “Bugün N · yarın N · 14 günde N sanatçı”). (a) günlük kayıttan, (b) doğrudan Leitner tarihlerinden (`haftalikOran`, `gelecekYuk`). Çizgi çizilerek, çubuklar yükselerek gelir (yalnızca ilk açılışta, azaltılmış harekette yok). Eski kullanıcının geçmişi bu sürümden başlar; ilk haftalarda grafik doludur denemez (raporda da böyle).
5. **İ5 · “Bu görsel hatalı” bildirimi.** Görüntüleyicide “Görsel kötü”nün yanında “⋯” düğmesi; açılan menü: Yanlış sanatçı · Heykel/mimari · Kötü görsel · Yanlış ad. Cevap yaprağında kaynak satırının sağında aynı “⋯” (yaprağı uzatmamak için ayrı satır açılmadı; 44 px hedef). Kutusuz, ince çizgili metin menüsü; seçenekler kırmızı altçizgili. **Davranış** (`js/bildirim.js`): “Kötü görsel” bilinen akıştır: yalnızca gösterilen görsel çıkar, eser başka görselle sürer (eski “Görsel kötü” düğmesi aynen duruyor ve artık aynı kaydı düşüyor; e2e testleri bozulmasın diye kaldırılmadı). Diğer üç neden eserin **bütün görsellerini** `ilerleme.kotuGorseller`e yazar: eser hemen pekiştirmeden çıkar (rapordaki “kotuler” listesi bu; yeni bir dışlama mekanizması icat edilmedi), galeri ve ızgarada görünmeye devam eder. Kayıt `ilerleme.bildirimler = [{a, s, baslik, neden, g, t}]` (aynı eser+neden+görsel tekrarında kayıt tazelenir, en çok 300). **Ayarlar → “Bildirdiğim görseller”:** son 8 bildirim, “JSON olarak kopyala” (`{uygulama, tur: "gorsel-bildirimleri", bildirimler}`; pano reddederse metin kutusunda gösterilir) ve “Listeyi temizle” (dışlamalar kalır). Bildirilen JSON'un `gorsel_kararlari.json`'a işlenmesi Claude oturumuna bırakıldı (raporda böyle); `data/` dosyasına dokunulmadı.
6. **T2 · Açılış yükü.** **Yapıldı:** `data/eser_notlari.json` (~100 KB) artık açılışta beklenmiyor; ilk ekran çizildikten sonra `setTimeout(…, 0)` ile yüklenir (`notlariYukle`). Not yalnızca görüntüleyicide kullanıldığından, görüntüleyici notlardan önce açıldıysa `atlas-notlar` olayıyla başlık yazısını yeniler (`d.eserNotlariHazir` bayrağı). **Yapılmadı:** Türkçe eser adları (`eser_adlari_tr.json`, ~400 KB) ertelenmedi: ilk ekranda (Günün sanatçısı, kartlar) eser adı gösteriliyor, ertelemek adların sonradan değişmesi için ekranı yeniden çizmeyi gerektirir ve oturum ortasında kartı bozabilir; raporun “bu bölümü yapamıyorsan yalnızca yüklemeyi ertele” notuna uyularak yalnızca eser notları ertelendi. Görsel listesi (`yerel_gorseller.json`) ve eser önbelleği (açık sanatçı süzmesi için gerekli) de beklenmeye devam ediyor. **Ölçülmedi:** iPhone'da Safari Web Denetçisi ile açılış kaydı alınmadı; kazanç tahminidir, ölçülmeden iyileşme iddia edilmiyor.
7. **T3 · Gerçek Safari.** `playwright.config.js`'e `projects` eklendi: `chromium` (varsayılan; `npm run test:e2e` artık `--project=chromium`, CI komutu değişmedi) ve `webkit` (`npm run test:webkit`; Mac'te önce `npx playwright install webkit`). WebKit projesi bütün takımı değil yalnızca `tests/e2e/safari.spec.js`'i çalıştırır: service worker ve ağ fikstürü ayrıntıları WebKit'te farklı olduğundan bütün takımı orada koşturmak yanlış alarm üretirdi. Spec: `animation-timeline: scroll()/view()` desteğini rapora yazar, yedi ekranda yatay taşma yok, Bugün sahnesinde kaydırma ve Pekiştir düğmesinin ekranda kalması, görüntüleyici düğmelerinin ≥ 44 px olması. Chromium'da da çalışır. Bu bilgisayarda WebKit çalıştırılmadı.
8. **T4 · Yenilikler.** `js/yenilikler.js` listesi (`YENILIKLER`, en yeni başta; yalnızca düzeltme olan sürümler girmez; yeni sürümde başa satır eklenir — bu sürümün satırı: “1.26 · Koleksiyonum, çalışma takvimi ve seri, …”). Bugün'de, sayfanın altındaki yedek hatırlatmasının üstünde ince çizgili not: kullanıcının son gördüğü sürümden bugünküne kadar olan satırlar; kapatma düğmesi var. `ilerleme.sonSurum` ilk gösterimde hemen yazılır (not o oturumda kapatılana kadar durur, sonraki açılışta yok). Yepyeni kullanıcıya (skor ve geçmiş yok) gösterilmez; bu özellikten önceki kaydı olan kullanıcıya (sonSurum yok) yalnızca bugünün sürümü gösterilir. Ayarlar'ın altında “Yenilikler” listesi her zaman. Önceki sürümlerin satırları (1.21.1, 1.23.0, 1.24.0, 1.25.0) bu KARARLAR kayıtlarından yazıldı.
9. **Dosyalar ve sürüm.** Yeni: `js/gecmis.js`, `koleksiyon.js`, `bildirim.js`, `rozet.js`, `yenilikler.js`, `js/ekranlar/calisma.js` (takvim ve grafikler), `koleksiyon.js`, `bildirim.js` (cevap yaprağı menüsü); hepsi `sw.js` kabuğunda. İki yeni ikon (`daha`, `isaret`). CSS app.css sonunda “Rapor 8. paket” bölümü. Sürüm 1.26.0 (`js/surum.js`, `sw.js`). `tests/unit/depo.test.mjs` yeni `ayarlar.rozet` alanı için güncellendi.

## İş 18 · Pekiştir'de neon sarı vurgu (2026-10-22, v1.26.1)

Emre: "pekiştir sekmesinde yine rengi neon sarı". Sebep bir gerileme değil: vurgu rengi Günün sanatçısının resminden seçiliyor (bugün Hogarth'ın sarı göğü → `#d0c766`), ve paletin en doygun orta tonu seçildiği için sarı-yeşil resimlerde düğmeler neon görünüyordu. `renk.js` içine `yumusat` eklendi. İlk sürümde (altın tonu) Emre "daha yumuşak, yağlı boya renkleri olsun" dedi; son hali: 45–75° arası sarılar okra (≈36–40°) kayar, doygunluk en çok 0,4 (yeşillerde 0,28), açıklık 0,30–0,46 arasında. Böylece vurgu her resimde okr, siena, toprak yeşili, koyu lacivert gibi yağlı boya tonlarında kalır; dolu düğmenin yazı kontrastı (≥ 4.5:1) korunur. Fırça izi dokusu denendi, Emre beğenmedi ("çok kötü"), geri alındı. Onun yerine dolu düğmelerin yazısı nazik bir serif oldu (Bodoni Moda italik 400, 19 px) ve parlama gölgesi kaldırıldı. Test: `tests/unit/renk.test.mjs`.

## İş 22 · Yarım kalanlar: tasarım kontrolü, K4 ve T2'nin eksikleri, hata denetiminin son üç maddesi (2026-10-23, v1.27.0)

1. **8. paketin ekranları 390 px'te çekilip Emre'ye gösterildi** (takvim, iki grafik, Koleksiyonum, görüntüleyicide ⋯ menüsü, cevap yaprağı, Yenilikler notu). Bulunan hata: **gelecek yük grafiğinin çubukları görünmüyordu**. SVG `<rect class="cubuk">`, İlerleme'deki eski 4 px ilerleme çubuğunun `.cubuk { height: 4px }` kuralına takılıyordu (CSS `height`, SVG2'de `rect`in yükseklik özniteliğini ezer); çubuklar 4 px'lik çizgi olarak üstte kalıyordu. Sınıf `yuk-cubuk` oldu; `paket8.spec.js`'e çubuğun gerçekten 20 px'ten yüksek çizildiğini sınayan satır eklendi.
2. **K4 · Koleksiyondaki eserler tekrar turunda iki kat sık.** `eserSec(…, { isaretli })` (js/eserler.js): son gösterilenlerden kaçınma ve seviye dilimi önce uygulanır; kalan adaylar arasında koleksiyondaki eser iki kat ağırlıkla seçilir (`KOLEKSIYON_AGIRLIGI`). Koleksiyonda eser yoksa ya da adaylar arasında değilse seçim eskisiyle aynıdır (aynı rastgele dizi, aynı sonuç; birim testli). Koleksiyondaki eser sanatçının pekiştirme havuzunda (ilk 12) değilse soruya girmez: havuz görsel kalitesi için sınırlı, Leitner sanatçı başına işliyor.
3. **T2 · Açılış.** Ölçüldü (Chromium, Node): `eser_adlari_tr.json` ayrıştırması ~2 ms, `eserler_onbellek.json` ~8 ms. Türkçe adları ertelemek bu yüzden değmez ve ilk ekranda özgün addan Türkçeye sıçrama yaratırdı; yapılmadı. Asıl gecikme sıralı beklemeydi: eser önbelleği (2 MB), kısa adlar, Türkçe konu adları, ilerleme ve yarım oturum, ilk dokuz dosya bitene kadar hiç istenmiyordu. Artık hepsi aynı anda istenir. Ölçüm (4× yavaşlatılmış işlemci, 60 ms gecikme, Playwright): ilk açılış ~2.6 s → ~2.2 s; önbellekten açılışta fark küçük (~1.4 s). iPhone'da ölçülmedi.
4. **Hata denetimi #9 · Yarış durumları.** `ortak.js`'e çizim sayacı (`cizimBaslat` her yönlendirmede, `cizimNo`, `guncelMi`). Beklemeden sonra eski ekranın çizmesi engellendi: Günün sanatçısı (iki bekleme; galeri dinleyicisi artık `onclick`, ikinci dinleyici eklenmez), başyapıt okuması, konu sayfası, Tüm eserler, Pekiştir'de oturum hazırlığı (çevrimdışıyken sanatçı başına 6 sn sürebiliyordu) ve kart hazırlığı (hazırlanan kart kaybolmaz, devamda kullanılır). Sanatçı sayfası, karşılaştırma, akım karşılaştırması, arama ve Koleksiyonum'da adres ya da `isConnected` denetimi zaten vardı. Yeni `tests/e2e/yaris.spec.js` (iki senaryo) eski kodda kırılıyor, yenisinde geçiyor.
5. **Hata denetimi #10 · Eser listesi.** (a) Önbellek dosyası ağ hatasında artık kalıcı `null` kalmaz, sonraki çağrı yeniden dener. (b) Wikidata'ya ulaşılamayınca (çevrimdışı, 429) sanatçının listesi belleğe yazılmaz; 60 sn aynı liste verilir, sonra yeniden denenir (`GECICI_SURE`). (c) Önbellek dosyası 30 günü geçince (bu dosya 2026-10-21'de üretildi, yani 20 Kasım'da) her sanatçı için aynı anda Wikidata yenilemesi başlıyordu; artık arka plan yenilemeleri sırayla, aralarında 1,5 sn ile ve oturum başına en çok 24 sanatçı (`ARKA_PLAN_SINIRI`). Birim testi: `tests/unit/hata_denetimi2.test.mjs` (üçü de eski kodda kırılıyor).
6. **Hata denetimi #11 · Met/CMA özgün dosya.** Veriye bakıldı: 1.218 Met görselinin hepsi `web-large`, 265 CMA görselinin hepsi `_web.jpg`; `original`/`_print` yok. Sorun yok, değişiklik yapılmadı. (Pekiştirme havuzundaki eserlerin küçük resimleri zaten yerel `gorseller/k/` kopyalarından geliyor.)
7. Sürüm 1.27.0; Yenilikler'e satır eklendi.

## İş 22b · Eksik verinin son turu (API, 2026-10-23, v1.27.1)

1. `icerik/v3_kalan.py`; yalnızca eksikler, var olan kayıtlara dokunulmadı. Sağlayıcı: önce Vercel AI Gateway (anthropic/claude-…-5.5), kredi bitince Anthropic.
2. Türkçe adlar: v2'de yalnızca köşeli parantez yüzünden alınmayan 4 Lorenzetti panel adı ([sol panel] → (sol panel)).
3. Zorluk: AIC 403 yüzünden puansız kalan havuz eserleri, depodaki yerel kopyalarla (Opus 5.5, sanatçının bütün havuzu birlikte).
4. Eser notları: v2'de boş kalanlar bu kez görselle (Sonnet 5.5); görselde açıkça görüneni ve başlıkla uyumlu olanı yazar, uymuyorsa boş bırakır.
5. Konular: en az 2 eserde geçen yeni konular (Opus 5.5 hikâye + ayrı istekte denetim, önceki 149 konunun yöntemiyle); var olan konular değişmedi.

## İş 23 · Yolculuk haritası (2026-10-23, v1.28.0)

1. **Neden:** Emre, Mario oyunlarındaki gibi kuş bakışı bir ilerleme haritası istedi: ilerledikçe açılan duraklar, her durakta o dönemden bir resim ya da dönemin temsili. Örnek olarak bir oyun haritası gösterdi; o resim kullanılmadı, haritanın bütün resimleri özgün.
2. **Resimler:** sekiz ada, her biri bir dönem (Orta Çağ · Rönesans · Barok · Klasisizm ve Geç Barok · Rokoko ve Neoklasisizm · Romantizmden Realizme · Empresyonizm ve sonrası · Modern sanat). OpenAI GPT Image 2 ile, Vercel AI Gateway üzerinden çizildi (`icerik/harita_cizim*.py`, Emre'nin Mac'inde): guaj-suluboya hikâye kitabı haritası, kuş bakışı tek ada, üstte ve altta aynı turkuaz deniz (adalar alt alta eklenebilsin), ortada zikzak toprak yol, yazı/insan/karakter yok. İlk ada sonrakilere üslup örneği olarak verildi. Her adada o dönemi temsil eden yapılar: gotik katedral ve surlu kasaba; kubbeli tepe kasabası ve kanal şehri; saray bahçeleri, yel değirmenleri ve liman; Fransız şatosu ve yanardağlı güney kıyısı; Rokoko köşkü, labirent ve Neoklasik tapınak; kayalıklar, yıkık manastır, akademi ve oryantal çarşı; demir köprü, tren, gelincik tarlasında şövaleler ve nilüferli göl; kübist kasaba, modernist kule ve soyut heykeller. `gorseller/harita/<bölge>.webp` (1024×1536, toplam ~2,3 MB; Orta Çağ dışındakiler tembel yüklenir).
3. **Yerleşim:** bir adada en çok 5 durak sığdığı için Barok ve XIX. yüzyıl ikişer adaya bölündü (`js/harita.js` `BOLGELER`). Her adanın boyalı yolunun noktaları elle işaretlendi (`yol`, resmin genişliğine/yüksekliğine oranla); duraklar bu yol boyunca eşit aralıkla (%12–%86) dizilir, levhalar yolun boş tarafına. Yolculuk alttan yukarı: Orta Çağ en altta, Modern en üstte. Adalar birbirinin denizine biner; üst kenar saydamlıkla geçer (bulanıklık yok).
4. **Durum:** açık durak = dönemin açık sanatçısı var (Göz At ile aynı kural, `akimDurumlari`). Durakta dönemin başyapıtı (yakın okuması olan eser, yoksa bir kurs sanatçısının en bilinen eseri), levhada yıldızlar: ★ Orta'ya, ★★ Zor'a geçince, ★★★ Zor'da da %80 (dönem seviyesinden). Kilitli durak gri ve kilitli, levhada açılacağı konu; hiçbir durağı açık olmayan ada gri ("kilitli"). Kursta açılmış en ileri durakta "Buradasın". Geçilen yol boyalı yolun üstünde altın noktalarla akar. Yeni açılan durak (son bakıştan beri; `ilerleme.haritaGorulen`, yedeğe dahil) büyüyerek gelir, yeni açılan ada griden renklenir. Hareketler `prefers-reduced-motion`a uyar.
5. **Küçük pencere** (Emre'nin seçimi): durağa dokununca altta, opak, keskin kenarlı bir levha: başyapıt, eser ve sanatçı, yıldızlar, seviye durumu, açık sanatçı sayısı, "Tura başla" (`#/pekistir/donem/<akım>`) ve "Akım sayfası". Kilitli durakta "Konu N işlenince açılır" ve "İlerleme'ye git". Dışına dokununca ya da Esc ile kapanır.
6. **Giriş:** İlerleme'nin başında "Yolculuk haritası · Buradasın: … · N/29 durak · ★" satırı (`#/harita`). Dikey düzen Emre'nin seçimi; yatay taslak kaldırıldı.
7. Testler: `tests/unit/harita.test.mjs`, `tests/e2e/harita.spec.js`. Yerel test sunucusuna `.webp` türü eklendi. Sürüm 1.28.0.

## İş 24 · Yeni yolculuk haritası ve bölümler (2026-10-24, v1.29.0)

1. **Neden:** Emre İş 23'ün ada haritasını beğenmedi. Her şeyi o seçti; burada yalnızca uygulamaya giren kararlar yazılı. Ayrıntılı seçim günlüğü: `icerik/harita_oyun_kararlari.md`.
2. **Resimler:** sekiz dönem, her biri kendi döneminin üslubunda bir resim (Orta Çağ Grok; Rönesans, Aydınlanma, Romantizm FLUX.2 Pro; Barok, Barok II, Modern GPT Image 2; XIX. yüzyıl Seedream), her birinin gecesi aynı resimden düzenlenerek. Seçim `icerik/harita_secim.json`. Bölgeler sisle birbirine geçer (%12 biner). Gündüz/gece saate göre (07–19), başlıktaki düğmeyle değişir. `gorseller/harita/{bölge}_{gunduz|gece}.webp` 780×1170; durak nesneleri ve yolcular ayrı küçük resimler.
3. **Bölüm:** bir akımın içinde kurs konusuna göre küme (3 sanatçıdan azsa sonraki konuyla birleşir; `js/bolum.js`). Yalnız görünen (resmi olan) sanatçılar: 155 sanatçı, 37 bölüm. Akış: tanıtım (bölümün sanatçılarıyla tanışma) → Kolay 8 soru → Orta 10 soru → isteğe bağlı Zor 10 soru; geçme %75, yalnız ilk denemeler sayılır (yanlış kart Leitner gereği turda yeniden gelir ama puana girmez). Orta geçilince sonraki bölüm açılır; sonraki akım, akımın bölümlerinin ⌈%60⌉'ında Orta geçilince ve kursta konusu işlenince. Kayıt `ilerleme.bolumler[id] = {kolay, orta, zor, tanitim}` (en iyi oran), yedeğe dahil. Bölüm turu dönem seviyesine yazmaz.
4. **Harita:** her bölüm o dönemin boyalı bir nesnesi (Orta Çağ flama, Rönesans kaide, Barok vb.). Kilitli = gri ve soluk; açık durağın altında yalnız yanıp sönen yumuşak ışık; "buradasın" durağında dönemin yolcusu (zıt renk), ışık sütunu, kıvılcımlar ve yer ışığı. Geçilen yol işaretlenmez; yıldızlar yalnız durak penceresinde. Saklı motifler: resimlerdeki 54 görünür motif görünmez düğme; dokununca eserin künyesi ve hikâyesi (`data/harita.json` `eserler`, metinler Claude API ile yazıldı).
5. **Sekmeler:** Bugün · Harita · Pekiştir · İlerleme. Göz At sekmesi haritaya katıldı (durak penceresinden sanatçılara ve akım sayfasına); akım listesi `#/gozat` adresinde durur. Harita sekmesi büyük ve yükseltilmiş. Sekme çubuğu parmağı izler, bırakınca o sekmeye geçer (bağlantı sürükleme ve iOS önizlemesi kapalı).
6. Ekran denetiminde bulunan iki hata: kilitli durağın saydamlığı genel `img.yuklendi { opacity: 1 !important }` kuralına takılıyordu (saydamlık düğmeye taşındı); ışık sütununun yanları köşeliydi (elips + maske).
7. Testler: `tests/unit/harita.test.mjs`, `tests/e2e/harita.spec.js` (bölüm turu baştan sona). Sürüm 1.29.0.

## İş 24b · Göz At sekmesi geri (2026-10-24, v1.29.1)

1. 1.29.0'da Göz At sekmesi haritaya katılmıştı; akım listesi ve sanatçı sayfaları duruyordu ama onlara açılan düğme kalmamıştı. Emre sekmenin geri gelmesini istedi, sırayı o seçti: Bugün · Harita · Göz At · Pekiştir · İlerleme. Harita büyük kalır.
2. Akım, sanatçı, başyapıt, konu, arama ve zaman şeridi sayfaları yine Göz At sekmesinde görünür (1.28.0'daki gibi). Sekme çubuğu 5 sütun (`--sekme-n`).
3. Yenilikler'e satır eklenmedi (yama sürümü).

## İş 25 · Konular kart ızgarası (2026-10-24, v1.29.2)

1. Emre'nin isteği: Konular listesi yazı yazı değil; her konu başlığı ve o konunun en ünlü resmiyle bir kart, dokununca konunun sayfası (hikâye ve öbür resimler). Düzeni o seçti: iki sütun, resim üstte (4:5, kırpılmış), ad altında; Eski Ahit · Yeni Ahit · Mitoloji başlıkları kalır. Kartta özet ve eser sayısı yok; ikisi konu sayfasında.
2. "En ünlü": konunun görseli olan eserleri arasında Wikipedia'da maddesi olan dil sayısı (`sl`) en büyük olan; eşitse kurs eseri, o da eşitse listedeki ilk (`kapakSec`, js/ikonografi.js, birim testli). "Görsel kötü" denen görsel kapakta da kullanılmaz.
3. Sanatçıların eser listeleri sayfa açılınca bir kez yüklenir; kapaklar tembel yüklenir.

## İş 26 · v0 önizlemesi için `npm run dev` (2026-10-24)

1. Emre projeyi v0'a bağladı; v0 önizleme için package.json'da `dev` betiği arıyor ("No Dev Script Found"). `npm run dev` = `node scripts/sunucu.mjs --sw-yok`: uygulamayı yine /sanat-atlasi/ altında sunar, portu `PORT` ortam değişkeninden alır.
2. `--sw-yok`: sw.js 404 döner, service worker kurulmaz. Uygulama kabuğu önbellekten (cache-first) geldiği için, aksi hâlde v0'ın yaptığı değişiklikler önizlemede sürüm değişene kadar görünmezdi. Uygulamanın kendisi ve yayın değişmedi; testler ve `npm run serve` eskisi gibi service worker'lı.
3. v0'da ilk denemede sunucu açılmadı: `PORT` verilmemişti, 4173 doluydu (EADDRINUSE). Artık `npm run dev` portu verilmezse 3000'den başlar, doluysa sıradaki boş portu dener (en çok 20). Port elle ya da `PORT` ile verilmişse eskisi gibi o porttan şaşmaz (testler 4173'te).
4. Sonra önizleme ERR_TOO_MANY_REDIRECTS verdi: v0'ın vekil sunucusu adresi kendi düzenliyor, kökten /sanat-atlasi/'ye yönlendirme döngüye giriyordu. `npm run dev` artık yönlendirmez; uygulamayı kökte (ve /sanat-atlasi/ altında) sunar. `npm run serve` ve testler eskisi gibi.

## İş 27 · v0 tasarımı içeri alındı (2026-10-24, v1.30.0)

1. Emre v0'da (Claude Opus tabanlı, sanat-atlasi-t0 projesi) Pekiştir, İlerleme ve başka ekranları yeniden tasarlattı; v0 değişiklikleri `v0/pekistir-ilerleme-redesign` dalına yazdı. Emre önizlemede beğendi ("güzel oldu"). Ne istendiği v0 sohbetinde; buradaki kontrol yalnız dalın kodu üzerinden.
2. v0'ın getirdikleri (dalın kayıtlarından): Pekiştir ve İlerleme yeni panolar (hafıza merdiveni sonra kaldırıldı, eser yelpazeli düğmeler, halkalar), yeni sekme adları ve simgeleri (Tuval · Yolculuk · Galeri · Atölye · Defter), Bugün'de tablonun önündeki Pekiştir düğmesi kaldırıldı (alttaki günün defteri), Galeri'de başyapıt vitrinleri, konular mozaiği, zaman okuyucu; harita durak penceresi ve sembolleri. index.html'e önizleme ortamının `querySelector('#/…')` hatasını susturan küçük bir koruma.
3. Kontrolde bulunan ve düzeltilen: yeni `js/ekranlar/pano.js` service worker kabuk listesinde yoktu (çevrimdışıyken Pekiştir/İlerleme açılmazdı). Sürüm 1.30.0, Yenilikler satırı.
4. Eski arayüze bağlı 8 uçtan uca test yeni arayüze göre güncellendi (Bugün'deki düğme yerine Pekiştir menüsü; dönem satırları adresiyle; kitaplar renksiz kontrolü renk doygunluğuyla). Testlerin anlamı korundu.

## İş 28 · İlerleme kitaplığında boş kapaklar (2026-10-24, v1.30.1)

1. Emre: kitaplıkta bazı konuların kapağı boş (çizgili). Sebep: kapak, konuya bağlı sanatçının en bilinen eseriydi; 15 konunun görünür (resim yapan) sanatçısı yok. Kimi o sanatçıyı başka konuda anlatan dersler (Leonardo, Raffaello, Michelangelo), kimi heykel/mimari (Ghiberti, Donatello, Bernini, Vatikan), kimi hiç eseri olmayan dersler.
2. Emre'nin kararı: resim yoksa o eserin ya da sanatçının fotoğrafı; hiçbiri yoksa konu kaldırılsın. `js/kurs.js` (`konuKapagi`, `kursKonulari`, birim testli) sırayla: konunun sanatçısı → o dersteki kurs resmi (başlıktaki sanatçınınki önce) → başlığın ilk kelimesi olan sanatçının en bilinen eseri → o dersteki, başlıkta adı geçen sanatçının eserinin fotoğrafı (heykel/yapı olabilir; sorularda ve galeride yine yalnız resim) → herhangi bir ders eseri. Ad eşleşmesi tam kelime (soyadı): "Bernini, David" Jacques-Louis David'e, "Brunelleschi" Le Brun'a gitmez.
3. Kapağı olmayan 4 konu kitaplıkta ve sayılarda gösterilmez: 47 Doğrusal perspektif, 55 Rodin (veride ne eseri ne fotoğrafı var), 60 Teknoloji ve mimari, 61 Amerikan ressamlar. Veri silinmedi; "işlendi" kayıtları durur. Kitaplık 57 konu.
4. Bu kapakların çoğunun yerel kopyası yok, Wikimedia'dan gelir (ilk görülüşten sonra önbellekte).
5. Emre: kapaklar da indirilsin. `scripts/kapaklar.mjs` kitaplıktaki 57 kapağın görselini uygulamanın kendi seçimiyle (js/kurs.js, enBilinen) listeler; `scripts/gorsel_indir.py --kapaklar` yalnız bunları indirir (normal çalıştırma da artık kapakları içerir). Kapak dosya adları çözülmüş biçimde tutulur (`dosyaNormal`), yerel kopya anahtarı tutsun diye. WikiArt'tan gelen 4 kapak (konu 63–66: Picasso, Duchamp, Dalí, Bacon) eski karar gereği indirilmez (telifli olabilir), çevrimiçi kalır.
6. Emre: "boş kalmasın, çirkin duruyor". Kapak görseli yüklenemezse (çevrimdışı ilk açılış ya da çevrimiçi kalan WikiArt kapakları) artık kara kutu değil, yaldız ışıklı bir pano görünür; numara ve konu adı üstünde kalır.

## İş 29 · Kitaplıkta okunmayan yazılar (2026-10-24, v1.30.2)

1. Sebep: kitapların yazı rengi temanın zemin rengiydi (`color: var(--bg)`); koyu temada kararmış resmin üstüne kara yazı düşüyordu. Yazı artık her temada açık renk.
2. Emre: "arka plan daha önemli, büyük ve baskın yazılar olmasın". Numara 30 → 21 px, konu adı 14 → 13 px ve en çok 2 satır, alt satır 9 px; yazının arkasında yalnız altta yumuşak gölge, üstteki karartma azaltıldı; işlenmemiş kapaklar biraz daha aydınlık (parlaklık 0.55 → 0.68).
3. Sanatçısı olmayan (kapağı ders eserinden gelen) konularda yanıltıcı "sanatçı yok" yazısı kaldırıldı.

## İş 30 · Haritada katmanlar (2026-10-24, v1.31.0)

Emre'nin istekleri ve seçimleri:
1. **Kolay:** tanıtımda her sanatçının 5 eseri (eskiden 3) ve Kolay'ın soruları yalnız bu eserlerden; "rastgele başka eser" yok.
2. **Orta:** ilk Orta'dan önce kendi tanıtımı (`tanitimOrta` kaydı; haritadaki pencerede "Orta tanıtımı" bağlantısı, `#/pekistir/bolum/<id>/tanitim-orta`). Kolay'da görülmeyen, orta zorlukta yeni 5 eser; Orta soruları yalnız onlardan.
   Seçim (`bolumEserleri`, js/bolum.js): sanatçının pekiştirme havuzu kolaydan zora (zorluk puanı, yoksa Wikipedia dil sayısı) sıralanır; Kolay = ilk 5, Orta = sonraki 5. Sanatçının 5'ten fazla eseri yoksa Orta, Kolay'ın eserlerini sorar. Seçim belirlenimli: aynı bölüm her açılışta aynı eserleri tanıtır (bir görsel "kötü" işaretlenirse sıradaki gelir). Zor sınırlanmaz.
3. **Şıklar (Kolay ve Orta):** 1 şaşırtmalı (aynı akım, yoksa komşu akım ±50 yıl) + 2 uzak dönemden (`seviye: 'karma'`, js/celdirici.js). Zor eskisi gibi (aynı akım).
4. **Akrabalar her yerde:** aynı soyadlı sanatçılar hiçbir soruda (bütün kipler ve seviyeler, karıştırılan ikili eşi dahil) hedefin şıkkı olmaz, şıklar da birbirinin akrabası olmaz. Soyadı adın son kelimesi ("the Elder/Younger", "il Giovane" atılır). Görünür veride üç çift: Pietro/Ambrogio Lorenzetti, Orazio/Artemisia Gentileschi, Charles Le Brun/Élisabeth Vigée Le Brun (son ikisi akraba değil ama aynı soyad, kural onları da ayırır). Aday yetmezse şıklar birbirinin akrabası olabilir, hedefinki asla (4 şık kalsın diye).
5. Bölüm turunda ayrıca yeni sanatçı tanışması açılmaz (bölümün tanıtımı zaten yapıldı).
6. Testlerde iki eski fikstürün sanatçı adları aynı son kelimeyi paylaşıyordu ("B yakın", "D yakın"); yeni kural yüzünden benzersiz adlar verildi, testlerin anlamı aynı.

## İş 31 · Harita: dönem geçişleri, yolcu, düzenli duraklar, kaydırma (2026-10-24, v1.33.0)

Emre'nin istekleri ve seçimleri:
1. **Dönem geçişi:** dönem resimleri artık üst üste binmiyor; aralarında yarım resim boyu bir geçiş şeridi var (`ARA = 0.5`, js/harita.js; `haritaKur`'un `ara` parametresi, varsayılanı 0 olduğu için eski yerleşim testi geçerli). Şeritte iki resmin kenar renkleri bulanıkça birbirine akar (yüklenen resimden, ek istek yok), ortada sis ve yeni dönemin yüzyılı, adı, bölüm sayısı. Şerit görüş alanının ~%45'ine girince sis iki yana aralanır, ışık süzülür, ad bulanıktan netleşir; şerit ekrandan çıkınca sıfırlanır, her geçişte yeniden oynar. Görülmemiş dönem resmi soluk durur, görülünce renklenir. Hareket azaltma açıksa hepsi durağan.
2. **Yolcu:** 1,6 kat büyük; duraklardaki krem + koyu kontur, altın ışık, arkasında beyaz hale, başının üstünde zıplayan altın ok, hafif yürüme salınımı. Durağın soluna 40 pt aralıkla konur (semboller sağa açılır). "Buradasın" durağının sembolü artık parlamaz ve zıplamaz: parıltı yalnız yolcuda.
3. **Düzenli duraklar:** Rönesans'ta üç durak uzaktaki yolda üst üste, XIX. yüzyılda yedi durak resmin alt yarısındaki kısa yolda dip dipeydi. Bu iki bölgeye `DURAK_DUZENI` (js/harita.js) ile elle noktalar verildi: yolun kenarında, alttan üste kabaca eşit aralıkla, bir sağına bir soluna (Modern'deki gibi). XIX. yüzyıl sembolleri %72 boyutta. data/harita.json değişmedi; öteki bölgeler oradan okunur.
4. **Uçlar:** haritanın altında ve üstünde birer şerit (`UC = 0.42`, `haritaKur`'un `uc` parametresi): altta "Orta Çağ · Yolculuk buradan başlar", üstte "Yolun sonu"; şerit resmin kenar rengiyle başlayıp sayfanın zeminine söner (eskiden resim siyah zeminde keskin kenarla bitiyordu). Haritanın kendi koyu zemini kaldırıldı.
5. **Gündüz/gece:** düğme başlıktan çıkıp sağ üstte yüzüyor (geniş ekranda 620 px'lik sütunun içinde); basınca harita "buradasın"a zıplamaz, olduğu yerde kalır; destekleyen tarayıcıda iki hâl birbirine yumuşakça geçer (View Transitions).
6. **Kaydırma (Emre seçti: konma, derinlik, zaman göstergesi):** duraklar ilk kez ekrana girince yukarıdan küçük gelip sekerek yere konar (açılışta görünenler animasyonsuz); geçiş şeritlerinde sis haritadan hızlı, dönem yazısı yavaş kayar; sağ üstteki gösterge ekranın ortasına en yakın dönemin adını ve yüzyılını yazar, dönem değişince kayarak değişir. Hareket azaltma açıksa konma ve derinlik yok, gösterge durağan.
7. Sürüm önizlemede 1.32.0 olarak görülmüştü; yeni değişiklikler önbellekten gelmesin diye 1.33.0 (1.32.0 yayımlanmadığı için Yenilikler'de tek satır).
8. **Yeni semboller (v1.33.1):** Rönesans'ta düz beyaz kaide yerine mermer büst, Romantizmden Realizme'de yol tabelası yerine kayaya yaslanmış ressam paleti. Resimleri Emre üretti (beyaz zeminli suluboya); Emre büstü ve paleti seçti (kubbe ve fener de denendi). `scripts/sembol_hazirla.py` (rembg): nesne opak, zemin ve suluboya gölge şeffaf (kontur filtresi yarı opak gölgeyi nesne sanıp çevresine çizgi çekiyordu; büstle fenerde model gölgeyi nesneye kattığı için o alan elle kesildi), 3 kat çözünürlük, ayak noktası ölçüsü `DURAK_DUZENI.<bölge>.nesne`'ye. Yeni dosya adları (`nesne_ronesans_bust_*`, `nesne_romantik_palet_*`, `DURAK_DUZENI.<bölge>.dosya`): gorseller/ önbelleği sürümden bağımsız olduğundan aynı adla değişen resim telefonda yenilenmezdi; eski kaide ve tabela dosyaları silindi. Boylar Emre'nin "kaba duruyor" uyarısıyla küçük: büst 46 pt, palet 34 pt. Büst krem rengi olduğu için krem kontur arkasında beyaz leke gibi duruyordu: yalnız ince koyu kontur (`#durak-kontur-ince`); dar olduğundan dokunma alanı iki yana açık. Gece paleti Emre'nin isteğiyle kilitliyken de renkli ve parlayıp sönmez (gece sürümünde doygunluk korunur).
9. **İkinci deneme (v1.33.2):** ilk büst ve palet "olmamış" (beyaz zeminli suluboya eskiz, ötekilerin boyalı oyun taşı görünümüne uymuyordu). Emre yeni istemlerle (mevcut bir sembol stil örneği olarak verildi; dik duran nesne, küçük çimen tabanı) yeniden çizdirdi. Rönesans'ta kaide üstünde yeni büst (52 pt); Romantizmden Realizme'de palet yerine Emre'nin seçtiği sarmaşıklı direkte fener (50 pt; gece sürümünde camdaki ışık yanık kalır, kilitliyken de renkli ve parlayıp sönmez). Betik: `beyaz_zemin` (modelin kestiği dağınık çimen tabanı beyazdan uzaklıkla geri gelir, kenarı toparlanır), `uyum` (renkler bölgenin harita resmine doğru kaydırılır; gece sürümü gece resminin ışığından türer) — Emre'nin "arka planla uyumlu olmuyor" uyarısıyla. Yeni semboller ince koyu konturlu (krem kontur çıkartma gibi gösteriyordu).

## İş 32 · Telefonu eğince Bugün'ün tablosu (2026-10-24, v1.34.0)

Emre'nin isteği: telefonu sağa sola çevirince Bugün'deki ana ekran da dönsün.
1. `js/egim.js`: `deviceorientation` (gamma sağ-sol, beta ön-arka). Sıfır noktası tutuş açısı: ilk ölçüme oturur, sonra yavaşça yeni tutuşa kayar (sabit tutunca tablo ortalanır). 22° eğim tam etki; tablo en çok 5° döner (eğilen kenar geriye gider), 14/10 px kayar; kenarı görünmesin diye resim 28 px taşar. Işık (yumuşak parlama) eğim yönüne kayar. Değerler yumuşatılır (her karede %18). Saf hesap birim testli.
2. Resmin kendi animasyonları (açılış yakınlaşması, kaydırınca yaklaşma) `transform` ve `scale` kullandığından eğim `translate` ve `rotate` ile, adda (animasyonu `translate`) `transform` ile uygulanır: çakışmaz.
3. İzin: iOS hareket verisini yalnız dokunuşun içinden istenen izinle verir. Ayar açıksa (varsayılan açık) Bugün'de ilk dokunuşta istenir (v1.34.6'da değişti, aşağıda 9.); reddedilirse o oturumda bir daha sorulmaz. Ayarlar'da "Telefonu eğince tablo oynasın" anahtarı (açarken izin ister). Hareket azaltma açıksa çalışmaz. Sayfadan çıkınca dinleme biter.
4. **Adın derinliği (v1.34.1, Emre: "ismi de güncelleyelim, derinliği artıralım"):** ad tek parça değil, katman katman ters yöne kayar: alt satır (yıllar · akım) 4/3 px, ilk ad 10/6 px, büyük soyad 18/11 px; tablodan "uzaklaştıkça" daha çok. Soyadın ve ilk adın gölgesi eğim yönüne gider, yazı ile gölgesi arasında boşluk açılır (yazı tablonun üstünde yükselmiş gibi). Açılış animasyonları transform kullandığından katmanlarda translate.
5. **Kesik harf kuyrukları (v1.34.2):** büyük soyadın satır yüksekliği 0.98 ve tek satıra sığdırma için `overflow: hidden` olduğundan g, y, ş gibi harflerin alt kuyruğu kesiliyordu (Emre fark etti). Altta 0.22em, üstte 0.06em iç boşluk ve aynı kadar negatif kenar boşluğu: kuyruk görünür, düzen değişmez; bütün ekranlardaki adlar için.
6. **Kasma ve rastgele zıplama (v1.34.3, Emre fark etti):** (a) Cihaz açıları (beta/gamma) telefon dik tutulunca kararsızlaşıyor (gimbal kilidi; gamma 180° sıçrıyor), ad rastgele yerlere gidiyordu. Kaynak artık jiroskop (`devicemotion` → `rotationRate`, °/sn): dönüş hızı toplanır, 1,6 sn'lik sönümle bırakınca ortaya döner (iPhone duvar kâğıdındaki gibi); her tutuşta aynı çalışır, sağa sola çevirmeyi (dik tutuşta da) algılar. İzin `DeviceMotionEvent.requestPermission` (iOS'ta hareket ve yön tek izin). Jiroskop yoksa açılar yedek olarak, yerçekimi yönünden takla atmayan biçimde kullanılır; titreme süzülür, sıfır noktası 4 kat yavaş izlenir (hızlıyken kısa bir eğimden sonra ad ters yöne fırlıyordu). (b) Gölge her karede değişen text-shadow'du (iPhone'da her karede yazı yeniden çiziliyordu): artık soyadın bir kez çizilen bulanık kopyası (`::before`, `data-ad`), yalnız kaydırılır; kayan katmanlarda `will-change`.
7. **iPhone'da yalnız yukarı aşağı (v1.34.4, Emre fark etti):** `rotationRate` eksenleri standartta beta = yatay eksen, gamma = dikey eksen; iOS Safari kaydırır (alpha = yatay, beta = dikey). Sağa sola çevirme iPhone'da beta'da geldiği için tablo yukarı aşağı oynuyordu. iOS'ta (iPhone/iPad, masaüstü kimlikli iPad dahil) eksenler ona göre okunur (`hizEksenleri`).
8. **Ad yavaş izler (v1.34.5, Emre: "metin çok hızlı kayıyor"):** tablo eğimi her karede %20 yaklaşarak izler, ad ayrı değişkenlerle (`--yzx`, `--yzy`) %6 yaklaşarak: ad tablonun gerisinden ağır ağır gelir; gecikme derinliği de artırır.
9. **"Hareketi aç" düğmesi (v1.34.6, Emre: "bazen izin istiyor bazen istemiyor"):** iOS hareket iznini kalıcı tutmaz (uygulama kapanıp açılınca çoğu zaman unutur) ve web uygulamasının bunu kalıcı yapmasının yolu yok. Eskiden izin Bugün'de ekranın herhangi bir yerine ilk dokunuşta isteniyordu, kutu beklenmedik anda çıkıyordu. Artık açılışta izin dokunuşsuz sorulur: iOS hatırlıyorsa evet der, hareket kutusuz başlar; hatırlamıyorsa (dokunuş gerektiği için reddeder, kutu açılmaz) tablonun sağ üstünde "Hareketi aç" düğmesi belirir, izin yalnız ona dokununca istenir (Emre'nin seçimi). Ayarlar'da hareket anahtarının altında da "Hareket iznini ver" düğmesi (aynı koşulla görünür). Ayrıca soyadın gölge kopyası ekran okuyucuda adı iki kez okutuyordu: `content: attr(data-ad) / ''`.

## İş 33 · Bugün'ün duvar etiketleri tuvalle bütünleşir (2026-10-25, v1.34.7)

Emre'nin isteği: Bugün sahnesindeki yazı kutuları (Hayatı, Nasıl tanırım?, Notlarımdan) "sonradan eklenti gibi" duruyordu. Tasarım tuvalinde üç yön denendi (doğrudan tuvalde, müze etiketi, eriyen cam); Emre A'yı, "doğrudan tuvalde"yi seçti ve sahnedeki bütün etiketlere uygulanmasını istedi.
1. Kutu, kenar çizgisi, altın üst çizgi, gölge ve cam bulanıklığı kalktı; yazı doğrudan tablonun üstünde durur. Okunurluk için arkada kenarı olmayan, ortadan dışa doğru sönen eliptik bir karanlık (`::before`, temanın zemin renginden; Sepya/Açık'ta krem bir sis olur) ve harflerde hafif gölge var.
2. Başlığın (HAYATI vb.) yanından sağa doğru sönen ince altın bir çizgi uzanır; okuma metni 19 px; ilk harf altın renkte ve büyük. "Devamını oku →" artık çizgisiz, 44 px dokunma yüksekliğinde.
3. Kaydırınca tablo biraz daha kararır (parlaklık 0.62 → 0.52): ışıklı tablolarda da yazı okunsun.
4. **Metinler tam açık, Notlarımdan kalktı (v1.34.8, Emre'nin isteği):** sahnedeki etiketler kesilmez, "Devamını oku" ve dokununca açma kalktı (ilgili JS ve CSS silindi). "Notlarımdan" sahneden kaldırıldı (Günün sanatçısı sayfasındaki not yerinde). Uzun biyografi ekrandan uzun olabildiğinden: arkadaki karartma boydan bağımsız (üstte ve altta 90 px'te söner, yanlarda maske), belirip silinme animasyonu da kenarlara bağlı (üst kenar ilk 300 px'te netleşir, alt kenar son 220 px'te silinir) — okunurken solmaz.

## İş 34 · Harita: her dönem geçişinde bölüm kartı (2026-10-25, v1.35.0)

Emre: "harita kısmında kaydırma çok hızlı geçiyor, her dönem geçişinde bir animasyon olsun".
1. Sağ üstteki zaman göstergesinin dönem değişimini algılayan yer (ekranın ortasına en yakın dönem resmi) aynı anda ekranın ortasında **bölüm kartı** oynatır (`bolumKarti`, js/ekranlar/harita.js): kısa süre kararan yumuşak bir hale (kenarsız), açılan iki altın çizgi arasında yüzyıl, dönemin adı (bulanıktan netleşir) ve "N bölüm · M açık / henüz kilitli"; 1,9 sn sonra yukarı doğru silinir. Kart sabit (fixed) olduğu için şerit hızla geçse de ekranda kalır; geçişi yavaşlatma hissi buradan gelir. Kaydırma kilidi ya da yakalama (scroll-snap) eklenmedi: "Buradasın"a kaydırmayı bozar, parmağı tutar.
2. Hızlı kaydırınca her yeni dönemde kart baştan oynar. Kart oynarken şeritlerin kendi dönem yazısı gizlenir (aynı ad iki kez üst üste görünüyordu). Dokunmayı engellemez (`pointer-events: none`).
3. Uygulamanın kendi kaydırması (açılışta "buradasın"a, "Buradasın" düğmesi) kart oynatmaz. Hareket azaltma açıksa kart yok (gösterge yeterli). İlk açılışta da yok.
4. Test: `tests/e2e/harita.spec.js` (Rönesans'a kaydırınca kart Rönesans'ı duyurur, kendiliğinden kapanır).

## İş 35 · v0 dalı içeri alındı: dönem düğmesi, akım sayfası, harita perdesi (2026-10-25, v1.36.0)

Emre v0'da (`v0/donem-gecis-firca-akim`, 7 kayıt, güncel main'in üstünde) değişiklik yaptı ve birleştirilmesini istedi ("sorun varsa diğer dallara da bak").
1. v0'ın getirdikleri: akım sayfası önem sırasına göre (tanıma → eserler → sanatçılar → pekiştir → dönem → karşılaştırma → tipik konular), bölüm başlıkları, ipuçlarının yanında eserden yakın plan "büyüteç"; "Bu dönemi pekiştir" düğmesinde dönemin en bilinen eseri, dönemin tekniğiyle sahnede kurulur (`akimUslubu`, `TEKNIKLER`: vitray, mozaik, perspektif, chiaroscuro…); haritadaki bölüm kartının arkasında dönemin renginde üç katlı perde (ileri giderken alttan, geri dönerken üstten); İlerleme'de fırça izli "İşlendi yap".
2. Denetim: bütün akımların bir üslubu var (`akimlar.json`'daki her ad `USLUPLAR`'da); yeni dosya yok (çevrimdışı kabuk listesi değişmedi); birim 244/244, e2e 82/82; akım sayfası, harita ve İlerleme tarayıcıda açılıp bakıldı, konsolda hata yok.
3. Eksik olan tek şey sürümdü: v0 sürümü artırmamıştı, service worker kabuğu önbellekten verdiği için değişiklikler telefona gelmezdi. 1.36.0 + Yenilikler satırı eklendi.
4. Öteki dallar: birleşmemiş görünen kayıtları olan eski dallar (`claude/pekistirme-devam`, `claude/project-thread-qufexy`, `-vejy41`, `claude/seviyeler`) incelendi; işleri main'e squash ile girmiş (KARARLAR İş 18, devam kartı), alınacak bir şey yok.
5. Not: İş 18'de fırça izi dokusu düğmelerde denenmiş, Emre beğenmemişti; v0'daki fırça izli "İşlendi yap" Emre'nin kendi v0 çalışması olduğu için olduğu gibi alındı.

## İş 36 · Akım sayfasında dönemin hikâyesi (2026-10-25, v1.36.1)

Emre: "dönem açıklamalarını yazdırmıştık, onları dönemin içine ekleyelim ama uzayıp gitmesin, devamını oku şeklinde kısalt".
1. `data/akim_bilgi.json`'daki metin (28 akım, 150–175 kelime; şimdiye kadar akım sayfasında yalnız ilk cümlesi pekiştir düğmesindeydi, tamamı Günün sanatçısı sayfasında) akım sayfasının başına, palet şeridinin altına "Kısaca · Dönemin hikâyesi" bölümü olarak girdi; üstünde dönem ve yer.
2. 6 satırla kısaltılır, alt kenarı söner; altında "Devamını oku ↓" (44 px), açılınca "Kısalt ↑" (`aria-expanded`). Metin 6 satıra sığarsa düğme hiç görünmez. Metin değişmedi.
3. Sürüm 1.36.1 (yalnız ekleme; Yenilikler listesine düzeltme sürümleri girmez). Test: `tests/e2e/kesif.spec.js`.

## İş 37 · Defter: "İşlendi yap" ince çerçeveli hap (2026-10-26, v1.36.2)

Emre v0'daki fırça izli "İşlendi yap" için alternatif istedi; tasarım tuvalinde dört seçenek (mühür, ince çerçeve, kaydırarak onayla, defter işareti) gösterildi, Emre **B · ince çerçeve**yi seçti.
1. Düğme boşken ince vurgu çerçeveli bir hap, solunda boş halka. Dokununca soldan sağa vurgu rengiyle dolar, halka tike döner, yazı "İşlendi" olur; 0,52 sn sonra konu işlenir ve sıradaki konu eskisi gibi kayarak gelir. Dolarken ikinci dokunuş yok sayılır. Hareket azaltma açıksa beklemeden işlenir.
2. Renk sabit altın değil, uygulamanın o günkü vurgusu (`--vurgu-acik`, dolunca yazı `--vurgu-acik-yazi`): üç temada da okunur.
3. Fırça darbesi kaldırıldı (`.firca-iz`, `.firca-yazi` ve onların `@keyframes firca-sur`/`firca-yazi` kuralları). İkinci `firca-sur` tanımı Günün tablosundaki altı çizili yazının aynı adlı animasyonunu eziyordu; o da düzeldi.

## İş 38 · v0 değişiklikleri telefona gelmiyordu: sürüm artırıldı (2026-10-26, v1.36.3)

Emre: "son güncelleme uygulamaya gelmiyor". Sebep: PR #60 (v0: sanatçı tanıtımı, bölüm sonucu) Pages'e doğru yayınlandı (pages build #60 başarılı) ama `sw.js` `SURUM` 1.36.2'de kalmıştı (v0 sürümü artırmamış; İş 35'teki aynı durum). Uygulama kabuğu önbellekten (cache-first, `atlas-kabuk-<SURUM>`) verildiği için sürüm değişmeyince telefon yeni css/js'i hiç çekmez. 1.36.3'e çıkarıldı (`sw.js`, `js/surum.js`, sürüm testleri). Kural: kabuk dosyalarında (css/js/html/data) her değişiklik sürüm artırmalı; v0 dalına her değişiklikten sonra "sürümü artır" denmeli.

## İş 39 · Bölüm sonucunda asılı tablolar eğimle sallanır (2026-10-26, v1.37.0)

Emre (ekran görüntüsüyle): "sallanma efektini bu üstteki resimler için de yap, sağa sola gitsin telefonu eğince". Bölüm sonucunun sergi duvarındaki tablolar (v0'ın PR #60'ı) asılırken bir kez sallanıyordu.
1. `js/sallanma.js`: her tablo yaylı bir sarkaç. Telefon sağa dönünce hedef açı −9°'ye kadar (yerçekimi yerinde kalır, tablo ekrana göre ters yöne salınır); hedef değişince tablo hedefi aşar, birkaç kez gidip gelerek durulur (sürtünme 2,4). Sertlik ip boyuyla ters orantılı (`ipSertligi`): uzun ipli tablo daha ağır sallanır, tablolar aynı anda değil, hafif farklı ritimde salınır. Durulunca döngü durur (pil).
2. Algılayıcı, izin ve "Hareketi aç" Bugün'dekiyle aynı (`egimBaslat`'a isteğe bağlı `degisince` geri çağırması eklendi). iOS izni hatırlamıyorsa duvarın sağ üstünde "Hareketi aç" düğmesi; duvar ona yer açar. Ayarlar'daki hareket anahtarına ve hareket azaltmaya uyar.
3. Salınım `transform: rotate(var(--sal))` olarak tablonun asılış eğimine (`rotate: --egim`) eklenir; asılış animasyonu `rotate`'i tuttuğu için ayrı özellik. Dönme noktası çivi (ipin üstü).
4. Test: `tests/unit/sallanma.test.mjs` (aşma, durulma, ortaya dönüş, ip boyu, büyük adımda kararlılık), `tests/e2e/harita.spec.js` (jiroskop olayıyla tablolar sola salınır). Sürüm 1.37.0 + Yenilikler satırı.

## İş 40 · Haritadaki karakterler netleşti (2026-10-26, v1.37.1)

Emre: "haritadaki karakterler çok bulanık". Sebep: yolcular ekranda ~74 pt boyunda ama dosyaları 92 px'ti (1,25 px/pt); iPhone 13'ün 3 kat ekranında 2,4 kat büyütülüp bulanıklaşıyordu. Orta Çağ, Barok, Barok II, Aydınlanma ve Modern sembolleri 2 px/pt'ydi (1,5 kat büyütülüyordu); Rönesans büstü, Romantizm feneri ve XIX. yüzyıl sembolü zaten ~3 px/pt.
1. Orijinal büyük çizimler depoda olmadığı için mevcut sprite'lar Emre'nin Mac'inde Real-ESRGAN (realesrgan-ncnn-vulkan, `realesrgan-x4plus-anime`) ile 4 kat büyütüldü ve 3 px/pt'ye (yolcu 222 px boy) Lanczos ile indirildi (bu oturumda dış model ağırlığı çalıştırmak izin sistemine takıldığı için Emre kendi bilgisayarında çalıştırdı; komutlar sohbette). Emre `harita-3x` dalına itti; en-boy oranları ve saydamlık korunmuş, ayak noktası oranla ölçüldüğü için `data/harita.json` değişmedi.
2. Yeni adlar `_3x` sonekli (`js/harita.js` `yolcuAdresi`, `nesneAdresi` + `NESNE_3X`): gorseller/ önbelleği sürümden bağımsız, aynı adla değişen resim telefonda yenilenmezdi. Eski 26 dosya silindi.
3. Harita arka plan resimleri 2 px/pt (780×1170); onlardaki küçük boyalı figürler ayrı iş.

## İş 41 · Yolculuk haritası baştan boyandı (2026-10-27, v1.38.0)

Emre: "harita kısmını baştan yapmak istiyorum… seviyelerin duruşu düzeni bozmasın"; her adım onunla seçildi (tuvaller claude.ai'de). Çizimler Vercel AI Gateway üzerinden GPT Image 2 ve Nano Banana Pro ile; betikler `scripts/harita/` (ciz.mjs, bolge.mjs, sprite.mjs, birlestir.py; anahtar `.env`'de, depoya girmez).
1. 9 dönem: Empresyonizm ile Post-Empresyonizm ve Sembolizm ayrıldı (7 seviye tek resme sığınca kalabalık oldu). Her dönem 1024×3072 tek resim; seviye sayısı kadar boş meydan, yol iki kenara kadar kesintisiz. Gece hâlleri aynı resmin Nano düzenlemesi (meydanların kayması ≤4 px ölçüldü).
2. Dönemler aralarında şerit ya da sis olmadan bitişik dizilir (Emre: "direkt ekle, sis de ekleme"). Altın çerçeve, kitap sayfası, fırça darbesi, zaman kapısı, boyanmış geçiş ve köprü denendi, beğenilmedi. Dönemin adı sağ üstteki göstergede ve bölüm kartında.
3. Her seviyenin kendi sembolü (o seviyenin sanatçılarından bir nesne); bulunulan durakta o dönemin kıyafetiyle aynı öğrenci. İkisi de 3 px/pt. Gece sembolleri sıcak fener tonunda, Orta Çağ ve Rönesans'ta serin ay ışığı tonunda.
4. Son açık durağın %7 üstünden yukarısı sepya (CSS filter); sınırın geçtiği resmin üstüne maskeli sepya kopya konur. Duraklar ve saklı motifler sepyada da dokunulabilir. Eski "görülmemiş dönem soluk" kuralı ve sis maskeleri kaldırıldı.
5. Saklı motifler yeni resimlere göre elle kutulandı (40 eser). Hikâye başyapıtlardan (`data/basyapitlar.json` özeti), eski haritadan ya da kısa yeni metinlerden; motif penceresi sanatçıya `sanatci_id` ile bağlanır.
6. `scripts/harita/uygulama_hazirla.py` resimleri, sembolleri ve `data/harita.json`'ı (sürüm 2) üretir. Yeni dosya adları (`donem_`, `sembol_`, `ogrenci_`), çünkü gorseller/ önbelleği sürümden bağımsız. Eski harita silinmedi: `gorseller/harita_eski/` (eski harita.json dahil).
7. Seviye sayısı uygulamanın gösterdiği (görseli olan) sanatçılardan kurulur: Orta Çağ 3, Rönesans 7… Bir ara bütün sanatçılarla sayıp iki döneme fazladan meydan ekledim; yanlıştı, geri alındı.
8. Test: `tests/unit/harita.test.mjs` (meydan ve sembol sayıları, dosyalar, motif hikâyeleri, bitişik yerleşim, sepya sınırı), `tests/e2e/harita.spec.js` (9 dönem, sepya). Bölüm sonucundaki sallanma testi bu ortamda (Playwright 1.63) değişiklikten önce de başarısızdı.

## İş 42 · Geliştirici modu (2026-10-27, v1.39.0)

Emre: "geliştirici butonu ekle her şeyi açsın kapanınca en son haline geri dönsün".
1. Ayarlar'da "Geliştirici modu" anahtarı. Açılınca o anki ilerleme (ve yarım kalan oturum) `ilerleme.gelistirici.yedek` içine kopyalanır; bütün konular işlenmiş, bütün harita bölümlerinin Kolay'ı ve Orta'sı geçilmiş sayılır (Zor da açılır, tanıtımlar ilk girişte yine gösterilir).
2. Kapanınca yedek olduğu gibi geri gelir: mod açıkken verilen cevaplar, bölüm sonuçları, işaretlenen konular atılır. Yalnız ayarlar (tema, kart sayısı…) güncel hâliyle kalır, çünkü onlar ilerleme değil.
3. Yedek ayrı bir anahtarda değil ilerlemenin içinde tutulur: uygulama kapanıp açılınca, IndexedDB yansısında ve "Yedekle" metninde de korunur; bozuk yedek kaydı modu kapatır (asıl ilerlemeye dokunmaz).
4. Test: `tests/unit/depo.test.mjs` (aç → yedek metni → kapat gidiş-dönüşü), `tests/e2e/gelistirici.spec.js` (harita: 1 açık durak → hepsi açık → yeniden açılışta mod sürer → kapatınca yine 1).

## İş 43 · v0 dönem köprüleri denetlendi, bölüm kartı kalktı (2026-10-28, v1.40.1)

Emre v0'da dönemler arasına köprü ekledi (PR #66, v1.40.0): iki resmin kenarı aynalanıp birbirine akar, ortada yeni dönemin adı; köprü yalnız ileri (yukarı) kaydırırken canlanır, ekran kenarları hafifçe kararır (`harita-perde`, renkli değil, koyu hale). Birleşince main'de 3 test kırıldı:
1. `tests/e2e/paket8.spec.js` hâlâ 1.39.0 bekliyordu (v0 yalnız birim testindeki sürümü değiştirmiş): güncellendi.
2. v0 ortadaki bölüm kartını çağırmayı bırakmıştı, adı köprüde yazıyor. Daha önce "kart dursun" dendiği için soruldu; Emre: "Kart kalksın". `bolumKarti`, kart HTML'i ve CSS'i silindi; harita testi köprüyü denetleyecek biçimde yeniden yazıldı (8 köprü, adı, ileri kaydırınca `gorundu`).
3. Kabuk dosyaları değiştiği için sürüm 1.40.1 (düzeltme: Yenilikler'e satır yok).

## İş 44 · v0: köprü kenarındaki dik şerit ve akan bulutlar (2026-10-28, v1.40.2)

Emre v0'da (`v0/harita-bulut-duzeltme`) köprülerin iOS Safari'de kenarında görünen mor dik şeridi düzeltti (bulanık katmanlar yanlardan taşar, köprü `isolation`/`contain: paint` ile kendi içinde boyanır, `mix-blend-mode` kaldırıldı) ve köprüye yavaşça süzülen üç bulut tutamı ile nefes alan ışık ekledi (köprü görününce oynar, hareket azaltmada durur). v0 sürümü artırmadığı için 1.40.2 yapıldı; yoksa telefon yeni css'i çekmezdi (İş 38).

## İş 45 · Köprülerde dönem adının yanındaki macenta çizgi (2026-10-28, v1.40.3)

Emre (iPhone ekran görüntüleriyle): Klasizm ve Geç Barok, Romantizmden Realizme köprülerinde kaydırınca ince pembe dik bir çizgi. Çizgi her köprüde dönem adı bloğunun sağında, blok boyundaydı. Sebep: v0'ın ad animasyonundaki `filter: blur(calc((1 - --k) * 4px))`; --k kaydırmayla her karede değiştiği için iOS Safari bulanık katmanı sürekli yeniden çiziyor ve katman kenarında macenta şerit bırakıyordu (Chromium'da görünmüyor). Ayrıca köprü tam ortada değilken ad yarı bulanık, zor okunur kalıyordu. Bulanıklık kaldırıldı; ad saydamlık ve ölçekle belirir. Köprülerdeki öteki bulanıklıklar sabit (kaydırmayla değişmiyor), dokunulmadı.

## İş 46 · Koleksiyonum duvarı eğimle sallanır (2026-10-28, v1.41.0)

Emre: telefonu hareket ettirince çıkan animasyon (Bugün'ün tablosu, bölüm sonucunun sergi duvarı) daha fazla yerde olsun; önerilen yerlerden ilki seçildi.
1. Koleksiyonum (`js/ekranlar/koleksiyon.js`) iki sütunlu ızgara yerine sergi duvarı görünümünde (`.sergi-duvar.koleksiyon-duvar`): her eser kendi çivisine iple asılı, ip boyu (12–33 px) ve hafif eğrilik (±0,8°) sıradan gelir; her açılışta aynı, el yapımı bir duvar gibi. Resimler kırpılmaz (en çok 240 px boy), etiket çerçevenin altında duvarda sabit; sallanan yalnız ip ve çerçeve (`.asi`).
2. Hareket `js/sallanma.js` ile aynen (sarkaç, uzun ipli daha ağır; izin, "Hareketi aç" düğmesi, Ayarlar'daki anahtar ve hareket azaltma aynı). Dönme noktası çivi (`.asi`'nin üstü). Çerçeveler sergi duvarındakilerin iki katından büyük olduğu için tam eğimde 9° yerine 5° (`sallanmaBaslat`'a isteğe bağlı açı): 9°'de aşmayla alt köşeler duvarın kenarından taşıyordu. Asılış animasyonu var; çok eserde son eser beklemesin diye gecikme 8. eserde sabitlenir.
3. Test: `tests/e2e/paket8.spec.js` K4 testine jiroskop olayıyla tablonun salınması eklendi. Sürüm 1.41.0 + Yenilikler satırı.

## İş 47 · Pekiştir'in destesi eğimle yelpaze açılır (2026-10-28, v1.42.0)

Emre önerilerden "Bugünkü turun destesi"ni seçti ("bu kadar sallanma özelliği yeter").
1. `js/deste.js`: Pekiştir'in başındaki üç kartlık deste telefonu sağa sola çevirince yelpaze açılır (kenar kartlar en çok 11° daha döner, 14 px açılır, deste 6 px kalkar) ve dönüş yönünün tersine 6° yatar. Eğim bırakınca jiroskop toplamı söndüğü için deste kendiliğinden toplanır; açılım ve yatma iki yay (sallanma.js'nin `sarkacAdim`'ı, sertlik 90, sürtünme 6): toplanırken bir iki kez yaylanır. Durulunca döngü durur.
2. Kartların geliş ve "nefes" animasyonları `transform` kullandığından eğim `rotate` ve `translate` ile eklenir. Kök `.pk-sahne`; "Hareketi aç" düğmesi destenin altında (deste `aria-hidden` olduğu için düğme dışında). Ayarlar'daki hareket anahtarına ve hareket azaltmaya uyar; anahtarın açıklaması hareketin bütün yerlerini sayar.
3. Test: `tests/unit/deste.test.mjs` (hedef), `tests/e2e/egim.spec.js` (jiroskop olayıyla deste açılır). Sürüm 1.42.0 + Yenilikler satırı.

## İş 48 · Dönemin çerçevesi, akımın harfi, ressamın imzası (2026-10-28, v1.43.0)

Emre estetik önerilerden üçünü seçti.
1. **Çerçeve** (`js/cerceve.js`): bölüm sonucunun sergi duvarında ve Koleksiyonum'da tablo, döneminin çerçeve geleneğinde: Romanesk/Gotik kemerli altın, Rönesans koyu ahşap ve ince yaldız (tabernakel), Barok kalın oymalı altın, Hollanda Altın Çağı siyah abanoz (dalgalı), Rokoko kıvrımlı açık altın, Neoklasisizm–Realizm düz geniş salon yaldızı, Empresyonizm/Post-Empresyonizm beyaz (Degas, Pissarro), Sembolizm/Secession geometrik altın, Ukiyo-e ince ahşap çıta ve kâğıt, XX. yüzyıl ince çıta, Antik taş. Yalnız CSS (arka plan ve gölge); resim kırpılmaz. Sorularda kullanılmaz: çerçeve dönemi ele verir. Eski kayıtlarda (akımı olmayan sergi) eski altın çerçeve.
2. **Harf** (`js/harfler.js`): akım sayfasının başlığı ve haritadaki köprülerin dönem adı o dönemin yazısına yakın bir Google yazı tipiyle (Gotik Grenze Gotisch, Kuzey Rönesansı Pirata One, Rönesans Cinzel, Venedik EB Garamond italik — Aldus'un italiği, Barok Libre Caslon, Fransız Klasisizmi Cormorant Garamond, Rokoko Petit Formal Script, Neoklasisizm Bodoni, Ukiyo-e Shippori Mincho, Art Nouveau Poiret One, Kübizm Major Mono…). Türkçe harfi (ş, ğ, ı, İ) olmayan yazı tipleri elendi (UnifrakturMaguntia, IM Fell, Federo, Italiana…). Yazı tipi yalnız başlığın harfleri için indirilir (`&text=`, birkaç KB), servis çalışanı saklar; inmezse uygulamanın serifi kalır. Gözle farklı boyda duranlara boy çarpanı. Metinler değişmedi.
3. **İmza** (`js/imza.js`): Wikidata'daki imza görseli (P109) sanatçı sayfasında ve Günün sanatçısı sayfasında adın altında, soldan sağa yazılır gibi belirir. Doğruluk kuralı: yalnız doğrulanmış QID'in (önbellek dosyası ya da canlı Wikidata'nın doğruladığı) kaydından; yoksa hiçbir şey. Görsel tuvalde mürekkep maskesine çevrilir (kâğıt zemini saydam, boş kenarlar kırpılır), maskeyi temanın vurgu rengi boyar: her temada yalnız mürekkep görünür (ilk denemede `mix-blend-mode` isim bloğunun kendi katmanında çalışmadı, zemin kutu olarak görünüyordu). CORS olmazsa düz görsel. Sonuç (imza yok bilgisi dahil) IndexedDB'de 30 gün. `scripts/imzalar.mjs` bütün imzaları önceden `data/imzalar.json`'a yazar (Emre ağ erişimini açınca çalıştırıldı: 187 sanatçıdan 78'inin imzası var; Dürer, Leonardo, Rembrandt, Vermeer, Van Gogh, Monet, Picasso, Hokusai…; Orta Çağ ustalarında genelde yok). Dosya kabukta; yokken uygulama canlı sorar. Görsel yükleme sırası: küçük resim (CORS'lu, maske) → Wikimedia hız sınırına (429) takıldıysa 4 sn sonra bir kez daha → özgün boyut (Special:FilePath; yönlendirmesi CORS vermediği için maskesiz) → hiç. Maskesiz imza koyu zeminde kutu gibi duruyordu; kâğıt etiket denendi, Emre beğenmedi ("Klimt'inki gibi altın yap hepsini, arkadaki beyazlığı değiştir"). Son hâl: imza her zaman yalnız mürekkep, sabit bir yaldız degradesiyle boyanır (Gece'de açık altın, Sepya ve Açık'ta koyu altın), belirdikten sonra üstünden bir kez ışık kayar; maske yapılamazsa imza hiç gösterilmez, beyaz kâğıt yok. Maskeler önceden `scripts/imza_maske.py` ile `gorseller/imza/<id>.png` olarak üretilir (yalnız saydamlık, 120 px boy); uygulama önce bunu kullanır, Wikimedia'ya, hız sınırına ve internete bağlı kalmaz. Bu ortamın IP'si Wikimedia'dan 429 aldığı için maskeleri Emre Mac'te üretti (78 imza, 2,5 MB). Bazı özgün dosyalar çok küçük (Dürer 38 px, Tintoretto 46 px): 3 kat ekranda yine piksel piksel görünürdü. `buyut`: küçük maske 240 px'e büyütülür, hafif bulanıklaştırılıp orta eşikte yumuşak geçişle yeniden keskinleştirilir; basamaklar kaybolur, çizgi pürüzsüz (`--buyut` indirmeden var olanlara uygular; 32 maskeye uygulandı). 9 "imza" dosyası kâğıttaki mürekkep değil, tablonun üstündeki imzanın fotoğrafıydı (Rodin, Morisot, Corot, Velázquez, Georges de La Tour, Ruisdael, van Eyck, Chardin, Signac): maske altın dikdörtgen ya da leke oluyordu. Kural (`fotograf_mi`, js'te de aynı): maskenin yarıdan fazlası dolu ya da %15'ten fazlası ara tonsa fotoğraftır; bunlar `data/imzalar.json`'da imzasız (null) sayılır, gösterilmez. Kalan 69 imza. Emre: "ana sayfada nasıl görünüyor": imza Bugün'ün tablosunun üstünde de adın altında (44→48 px); maskeli öğe gölge taşıyamadığı için imza bir kaba (`.imza-kap`) konur, tablonun üstünde kaba koyu gölge verilir, resmin açık ve hareketli yerlerinde de okunur; eğimde adla birlikte katman olarak kayar. Not: CSS değişkenindeki göreli `url()` stil dosyasına göre çözüldüğünden maske adresi tam adres olarak yazılır.
4. Test: `tests/unit/cerceve_harf.test.mjs`, `tests/unit/imza.test.mjs`, `tests/e2e/estetik.spec.js`. Sürüm 1.43.0 + Yenilikler satırı.

## İş 48b · iPhone'da imza görünmüyordu (2026-10-28, v1.43.1)

Emre güncelledi, imzaları göremedi. Dosyalar yayındaydı; sebep büyük olasılıkla Safari: imzanın genişliği yalnız `aspect-ratio`'dan türüyordu (genişliği içeriğe göre olan kabın içinde boş bir span). Chromium bundan genişlik çıkarıyor (testler geçiyordu), Safari kutuyu sıfır genişlikte bırakabiliyor. Artık genişlik açıkça `boy × oran` (`--oran`, js yazar); maske `-webkit-mask-*` uzun yazılışla (kısaltmanın içindeki var() kimi Safari sürümlerinde çözülmüyor). Kabuk değiştiği için 1.43.1.

## İş 48c · Pikselli imzalar vektörle yeniden çizildi, kalem animasyonu (2026-10-28, v1.44.0)

Emre: "dürerin imzası çok piksel piksel", sonra "sadece dürer değil bu tarz piksel olan hepsini bulup düzelt ve imzayı kalemle çiziyormuş gibi bir animasyon yap".
1. **Pikselliler:** özgün dosyası 160 px'ten kısa olan 22 imza (Dürer 38 px, Tintoretto 46, Veronese 53, Holman Hunt 58, Hogarth 64, van Dyck 65, David 71 … Vigée Le Brun 159; Ruisdael ve Corot zaten ayıklanmıştı). Daha büyük kopya aranamadı (bu ortamın IP'si Commons API'sinden de 429). Her maske vektöre çevrildi: kenar büyütme oranıyla orantılı (0,63 × 240/özgün boy px) bulanıklaştırılıp eşiklendi, potrace (potracer 0.0.4, alphamax 1.3, opttolerance 1.0) ile eğrilere çevrildi, Chromium'da 2 kat çizilip 240 px boya indirildi: çizgiler kalem darbesi gibi pürüzsüz, ince çizgiler korunuyor. Tek seferlik el işi (araç ve Chromium betikte değil): `python3 scripts/imza_maske.py --hepsi` bunları yeniden pikselli üretir; varsayılan çalıştırma ve `--buyut` dokunmaz.
2. **Kalem animasyonu** (`kalemleYaz`): imzanın maskesi ikinci bir maske katmanıyla kesişir (soldan sağa açılan, ucu yumuşak degrade, `--yaz`); maske 64 dikey şeride bölünür, her şeritte mürekkep miktarı ve ağırlık merkezi (`kalemYolu`): parlayan kalem ucu (`.imza-uc`) yazının ucunda mürekkebin yüksekliğinde iner çıkar, mürekkepli yerde yavaşlar, boşlukta hızlanır (`yazmaZamanlari`); süre imzanın uzunluğuyla 1,3–2,6 sn. Bitince uç söner, üstünden bir kez ışık kayar. Eski düz soldan sağa açılma (clip-path) kalktı. Hareket azaltmada imza doğrudan görünür. Ana sayfada ve sanatçı sayfalarında.
3. **Günün sanatçısını değiştirmek** (Emre: "bugünün sanatçısını imzası olan bir sanatçıyla değiştir", sonra "ana sayfaya ekleme ayarlara ekle"): Ayarlar'da "Günün sanatçısı" bölümü, "Başka bir sanatçı getir" o gün için havuzdan rastgele başka birini seçer (`ilerleme.gununDegisim = { tarih, id }`, yedeğe dahil; `gununId` önce ona bakar, ertesi gün kendiliğinden hesaplanana döner). Ana sayfaya dönünce sahne perdeyle açılır.
4. **Ana sayfada yıllar satırı kalktı:** Emre panoda ana sayfa görüntüsündeki "1755–1842 · Neoklasisizm · Kurs dışı" satırını çevreleyip "kaldır" dedi: imza gelince tablonun üstü kalabalıklaşıyordu. Satır sanatçı ve günün sanatçısı sayfalarında duruyor.
5. Test: `tests/unit/imza.test.mjs` (kalem yolu, zaman), `tests/e2e/estetik.spec.js` (yazılır, uç kalkar; Ayarlar'dan değiştirme, ana sayfada yıllar satırı yok). Sürüm 1.44.0 + Yenilikler satırı.

## İş 49 · Sanatçının yüzü ve adının okunuşu (2026-10-28, v1.45.0)

Emre, "gerçek parça" önerilerinden ilk ikisini seçti (imza gibi Wikidata'dan).
1. **Adı nasıl okunur:** sanatçı ve günün sanatçısı sayfasında adın altında "Dinle". Wikidata'da adın gerçek ses kaydı (P443) yalnız 10 sanatçıda var (çoğu Almanca: Dürer, Klimt, Friedrich…); kayıt, sanatçının kendi dilinde değilse kullanılmaz (Vigée Le Brun'ün kaydı İngilizce konuşan birinin). Kayıt yoksa telefon adı sanatçının dilindeki sesle okur (speechSynthesis; dil Wikidata P1412, birden çok dil ya da dil kaydı yoksa `scripts/kunye.py` `DIL` tablosunda elle: van Gogh ve Rubens Hollandaca, Picasso ve Dalí İspanyolca, Kandinsky Almanca…). Yunanca ve Japonca ses Latin harfli adı okuyamadığı için antik ustalarda ve Hokusai/Hiroshige'de düğme yok. Okunan ad Türkçe eklerden arınır ("Pieter Bruegel (Yaşlı)" → "Pieter Bruegel"). Ses kayıtları Commons'un MP3 kopyası (iPhone Ogg çalamaz), `gorseller/ses/`.
2. **Portre:** Wikidata P18 (kişinin görseli), 240 px kare (dikey görselde yüze yakın üstten), yuvarlak madalyon, altın halka. P18 her zaman portre değil (Domenico di Michelino'da kendi Dante tablosu, Valentin de Boulogne'da kendi tablosu, Praxiteles'te XIX. yüzyıl hayalî kabartması): indirilen portreler gözle denetlenir, portre olmayanlar `PORTRE_DEGIL`'e yazılır.
3. `scripts/kunye.py` tek Wikidata sorgusu (sorgu servisi bu ara dakikada bir istek) + dosyalar → `data/kunye.json`. Bu ortamın IP'si Wikimedia'dan sürekli 429 aldığı için yalnız 15 portre ve 1 ses indi; kalanını Emre Mac'te üretir (README). İmza, portre/Dinle satırının altına iner.
4. Test: `tests/unit/kunye.test.mjs`, `tests/e2e/estetik.spec.js`. Sürüm 1.45.0 + Yenilikler.


## İş 49b · Büyük portre, adın arkasında (2026-10-28, v1.46.0)

Emre küçük madalyonu küçük buldu; iki taslaktan (A: büyük oval, B: adın arkasında büyük ve silik) **B**'yi seçti.
1. Portre `.isim-blok`'un arkasında, sağ üstte 250×330 pt, sayfanın sağ kenarına kadar; sola ve aşağı doğru maske ile kâğıda erir, hafif sepya, sepya/açık temada %40, koyu temada %70 görünür. Ad, Dinle ve imza üstünde okunur; dokunmaları engellemez.
2. `scripts/kunye.py` artık 960 px kaynaktan 3:4 dikey kesit (geniş görselde ortadan, uzun görselde yüzün olduğu üstten) alıp 600×792 px JPEG yazar; eski 240 px kare portreleri kendiliğinden büyükleriyle değiştirir. İndirme Emre'nin Mac'inde (Wikimedia bu ortama 429 veriyor).
3. Emre'nin indirdiği 176 portre tek tek gözden geçirildi; portre olmayanlar `PORTRE_DEGIL`'e eklendi, dosyaları silindi: Diotisalvi (kitabe taşı), Georges de La Tour, Bartolomeo Manfredi, Dirck van Baburen (kendi tabloları), Limbourg kardeşler (minyatürden kalabalık ayrıntısı). Praxiteles ile tutarlı olsun diye ölümünden yüzyıllar sonra yapılmış hayalî heykel/büstler de çıkarıldı: Phidias, Giotto, Donatello, Nicola Pisano. Kalır: Alberti madalyası, Ghiberti'nin bronz başı, Masaccio ve Piero'nun freskteki kendi portreleri (çağdaş ya da kendi elinden). 167 portre.
4. Büyük portreler gelene dek eski küçük kareler büyütülerek görünür (biraz yumuşak); Mac'te betik çalışınca bir ara sürümle (dosyalar kabukta değil, ama yeni sürüm önbelleği yeniler) telefona iner.

## İş 49c · "Dinle"ye basınca ses gelmiyordu (2026-10-28, v1.46.1)

Emre: düğmeye basınca ses yok. iPhone'a özgü iki neden düzeltildi (bu ortamda WebKit yok; Chromium'da sınandı):
1. **Konuşma sentezi:** okuma, ses listesi beklendikten (Promise) sonra ve hemen önce `cancel()` çağrılarak başlıyordu; iOS dokunuştan kopan ya da `cancel()`'ın hemen ardından gelen okumayı yutabiliyor. Artık `speak()` dokunuşun içinde, beklemeden çağrılır; `cancel()` yalnız gerçekten okurken; sözce başlayana dek bellekte tutulur; ses listesi sayfa açılırken ısıtılır. iOS 17+'da `navigator.audioSession.type = 'playback'` (sessiz modda da duyulsun). 3 sn içinde okuma başlamazsa "Ses çıkmadı: telefonun sesi açık mı, sessiz mod kapalı mı?" bildirimi.
2. **Ses kayıtları (9 sanatçı):** Safari sesi `Range` ile parça parça ister ve 206 bekler; service worker bütün dosyayı 200 ile verdiği için iOS'ta çalmıyordu. `gorseller/ses/` için ayrı yol: dosya bütün olarak önbelleğe girer, istenen aralık 206 ile verilir (`parcala`, birim testli; e2e çevrimdışı da sınar).
5. Büyük portreler (Emre'nin Mac'i, 600×792) tek tek denetlendi: Jacob van Ruisdael'inki Hamburg Kunsthalle cephesindeki XIX. yüzyıl madalyonu → çıkarıldı (166 portre). Picasso'nunki iki kişilik fotoğraf → yalnız Picasso elle kesildi (278×367; özgün dosya küçük). Mac betiklerinin (`scripts/*.py`) kimlik satırı uygulamanınkiyle aynı (e-posta yok; site adresi).

## İş 49d · Dinle hâlâ sessiz: telefonun okumasından hazır dosyaya (2026-10-28, v1.46.2)

1.46.1'den sonra da Emre'nin iPhone'unda ses yok. Canlı site doğru (1.46.1, mp3'ler sağlam, GitHub Pages Range'e 206 veriyor), ama burada WebKit yok, iPhone'da neyin sustuğu gözlenemiyor. Tek tek tahmin yerine sesi iPhone'un kırılgan yollarından çıkardım:
1. **Çalma Web Audio ile:** dosya `fetch` ile alınır, `decodeAudioData` ile çözülür, `AudioBufferSourceNode` ile çalınır. Ses öğesi (Audio), service worker ve Range istekleri devre dışı. Bağlam dokunuşun içinde açılır, kilidi boş bir sesle çözülür (iOS); iOS 17+'da `audioSession` "playback" (sessiz mod düğmesine takılmasın). Çözülemezse ses öğesine düşer, o da olmazsa uyarı.
2. **Telefonun konuşma sentezi yerine hazır okunuş:** `scripts/kunye.py` Mac'te, gerçek kaydı olmayan her sanatçının adını Mac'in o dildeki sesiyle (`say`, ör. Almanca Anna, Hollandaca Xander, Fransızca Thomas; 150 kelime/dk) `gorseller/ses/<id>.m4a`'ya (AAC, tek kanal, 64 kbps) yazar; `kunye.json`'da `okunus: true`. Konuşma sentezi yalnız dosyası olmayan sanatçıda yedek.
3. Gerçek bir hata da düzeldi: bir ses çalarken başka "Dinle"ye basınca `calan` sıfırlanıp hemen ardından okunuyordu (TypeError), ikinci düğme hiç çalmıyordu.
4. Emre Mac'te betiği çalıştırdı: 170 okunuş dosyası (`.m4a`, 8–23 KB, toplam ~3 MB) + 9 gerçek kayıt. Edvard Munch eksik kaldı: Mac Norveççe sesi `nb` (Bokmål) diye listeliyor, betik `no` arıyordu; betik artık ikisini eş sayar (Munch bir sonraki Mac çalıştırmasında gelir, o zamana dek telefon okur). Sürüm 1.46.3: `kunye.json` kabukta, yeni dosyalar telefona ancak sürümle iner.

## İş 49e · Evrensel okunuş: IPA (2026-10-28, v1.47.0)

Emre: "Dinle"nin yanına adların evrensel okunuşu. Uluslararası Fonetik Alfabe (IPA) yazımı.
1. **Kaynak:** sanatçının İngilizce Vikipedi maddesi (Wikidata sorgusundaki site bağlantısı, yani doğrulanmış QID'nin maddesi), giriş bölümündeki şablonlar: `{{IPA|de|…}}`, `{{IPA-de|…}}`, `{{lang-rus|…|…|IPA}}`, `{{IPAc-en|…}}` (iç içe `{{efn|…}}` içinde de aranır). Seçim: okunuş diliyle (`dil`) aynı dildeki yazım; yoksa İngilizce olmayan ilk yazım (Kandinsky: Rusça, sesi Almanca); İngilizce yalnız sanatçı İngilizce konuşuyorsa ya da dili yoksa. Bulunamazsa gösterilmez (tahmin yok). Wikidata P898 (IPA) kişilerde neredeyse hiç dolu değil, kullanılmadı.
2. **Gösterim:** "Dinle"nin yanında küçük altın "IPA" etiketi + yazım (köşeli ayraç: dilin sesbilgisi; İngilizce /…/), `lang="de-fonipa"`. IPA'nın dili okunuş dilinden farklıysa yanında dil adı ("Rusça"). Uzun yazımlar alt satıra iner.
3. **Üretim:** `scripts/kunye.py` (Mac'te; Wikimedia bu ortama 429 veriyor — Emre: "hata verince betik hazırla, ben çalıştırırım"). `--indirmeden` ya da Vikipedi'ye ulaşılamazsa önceki `kunye.json`'daki IPA korunur.
4. `data/kunye.json` artık service worker'da **önce ağ** (yoksa önbellek): Emre betiği çalıştırıp gönderince portre/okunuş/IPA sürüm artırmayı beklemeden telefona gelir.
5. Emre Mac'te çalıştırdı: 134 IPA (Fransızca 48, İtalyanca 45, Felemenkçe 13…). Denetimde temizlendi (`ipa_duzelt`): birden çok değişkeden yalnız ilki ("ˈtjɛːpolo, ˈtjeː-" → "ˈtjɛːpolo"), Japonca yazımlardaki şablon artığı `{{!}}`, ASCII ile yazılmış bozuk yazım (Polykleitos `/,pOli'klaito:s/`) atıldı. Pontormo ve Daniele da Volterra'nın IPA'sı gerçek soyadları (Carucci, Ricciarelli): ekrandaki adla ve okunuşla uyuşmadığı için gösterilmez (`IPA_DEGIL`). Tam doğum adı veren yazımlar (Degas, Rodin, Raphael) kalır: ekrandaki adı içerir. 131 IPA.

## İş 50 · Kullanım kolaylığı ve cilalama (2026-10-28, v1.47.1)

Emre yeni özellik yerine "kullanım kolaylığı ve hata, cilalama" seçti. Uygulamanın 22 ekranı 390×844'te, yeni kullanıcı ve geliştirici modunda otomatik denetlendi (konsol hatası, yatay taşma, 44 pt altı dokunma alanı, kırık görsel, üç noktasız kesilen metin, açılış süresi) ve üç temada gözle bakıldı.
- **Temiz çıkanlar:** hiçbir ekranda yatay taşma, kırık görsel ya da konsol hatası yok; ekran geçişleri 10–340 ms; önbellekten açılış 4× yavaşlatılmış işlemcide ~1 sn.
- **Dokunma alanları 44 pt:** Göz At bölüm sekmeleri (36), Pekiştir seçim hapları (32), İlerleme küçük hapları (28), akım karşılaştırmada adlar (24) ve konu bağlantıları, zaman çizelgesi yakınlaştırma (40). Görünüm değişmeden: görünmez `::after` genişletmesi (kaydırmalı sekme şeridinde genişletme kırpılmasın diye şeride iç boşluk). Akım sayfasındaki konu bulutu 36–42'de kaldı: satırlar sık, daha fazlası komşu bağlantıyı örter. Zaman çizelgesindeki 19 pt'lik bantlar sık dizildiği için genişletilmedi.
- **Harita:** dört kilitli durağın ortasını görünmez saklı motif düğmeleri örtüyordu (durağa dokununca motifin hikâyesi açılıyordu) → durak motiflerin üstünde (`z-index`, `.harita-katman` içinde kalır). Dar durak sembollerine yanlarda görünmez 10 pt.
- **Göz At sekmeleri:** dördüncü "Zaman" ekran kenarından kesik, varlığı belli değildi → dördü sığar (iç boşluk 14→10, harf aralığı .12→.08em, 11 px).
- **Pekiştir tur başlıkları:** "Pekiştir · Hatalarım" iki satıra taşıyor, geri oku ikinci satıra kayıyordu → kipin adı başlık, "Pekiştir" üstte küçük etiket (öbür ekranlar gibi). Boş turda ("Bu seçim için şu an kart yok") çıkış yoktu → "Karışık tur başlat" ve "Pekiştir'e dön".
- Yanlış alarm çıkanlar (değiştirilmedi): ekran okuyucu için gizli metinler "kesik" göründü; açık temalarda Bugün'deki ad tablonun kâğıda soluklaşan kısmında, okunaklı.
- Test: `tests/e2e/cilalama.spec.js` (dokunma boyları `elementFromPoint` ile ölçülür, harita durakları örtülmez, boş Hatalarım).

## İş 51 · Kullanırken: geri dönüş, sekmeler, başlıklar, okunurluk (2026-10-28, v1.47.2)

İkinci cilalama turu, ekranlar arasında gezinirken çıkan sorunlar.
- **Geri dönünce kaydırma yeri kayboluyordu** (6 senaryonun 6'sında: Göz At → akım → geri listenin en başına ya da yanlış yere). `ciz()` her çizimde en başa kaydırıyordu; tarayıcının kendi geri yüklemesi de içerik çizilirken araya girip yanlış yere götürüyordu. Şimdi: her ekranın kaydırma yeri adresiyle saklanır (`scroll` olayı, rAF ile seyreltilmiş), geri dönüşte ekran çizilince o yere gidilir; görseller ve geç gelen bölümler sayfayı uzattıkça hedefe ulaşana dek denenir (en çok 2,5 sn), kullanıcı dokunur/kaydırırsa bırakılır. `history.scrollRestoration = 'manual'`. Harita ("Buradasın" durağına kendisi kaydırır) ve tur kartları hariç. Chrome'un kaydırma çapası (`overflow-anchor`) geç yüklenen görsellerle yeri 86 px kaydırıyordu; iPhone Safari'de çapa zaten yok, her yerde aynı davransın diye kapatıldı.
- **Sekme çubuğu iPhone gibi:** başka sekmeden dönünce o sekmenin ana ekranı kalınan yerde açılır; açık sekmeye yeniden dokununca yumuşakça en başa.
- **İki satırlık başlıklarda geri oku ikinci satıra iniyordu** ("Art Nouveau ve Viyana Secession", Pekiştir'de "Antik Yunan ve Roma"): `.ust` alta yaslıydı. Düğme artık başlığın ilk satırının ortasında; tek satırlı başlıklar ölçülerek aynı yerde bırakıldı (`:has()` ile etiketli/etiketsiz).
- **Okunurluk:** axe-core kesin ihlal bulmadı (doku gradyanlı zeminlerde "kararsız" kalıyor); kendi ölçümüm 49 aday buldu, gözle bakınca çoğu yanlış alarmdı (görsel üstü yazılar, `color(srgb …)` biçimi). Gerçek iki tane düzeltildi: kilitli akım kartında "Konu N'de açılır" notu kartla birlikte %55'e soluyordu (gece ~3:1) → soluklaşma notun dışındaki parçalarda; akımın kendi rengiyle yazılan küçük yazılar ("Kısaca", "Devamını oku", ipucu numaraları) koyu akımlarda gecede kayboluyordu → akım rengi temanın mürekkebiyle %45/%55 karışır.
- Denetlenip sağlam bulunanlar: uzun adlar (en uzun görünür ad "Giovanni Battista Gaulli (Baciccio)" taşmıyor; Laokoon heykeltıraşları ve Barry–Pugin uygulamada yok, resimsel değil), cevaptan sonraki "Sonraki"/"Hangi akım?" düğmesi başparmak bölgesinde (~770–820 pt), yarım kalan tur yenilemede "Kaldığın yerden devam et" ile geri gelir.
- Test: `tests/e2e/cilalama.spec.js` (geri dönüşte ve sekmeden dönüşte kaydırma yeri, açık sekmeye dokununca en başa).

## İş 52 · Görüntüleyicide sol kenardan geri: görüntüleyici kapanır (2026-10-28, v1.47.4)

Emre: "galeride bir resimdeyim, soldan sağa kaydırınca geri geliyor gibi oluyor, resme geri dönüyor, çıkmıyor."
- **İlk deneme (v1.47.3) yanlış varsayıma dayanıyordu:** ana ekrana eklenen uygulamada iOS'un kenardan geri hareketini vermediğini sanıp hem görüntüleyiciye hem bütün sayfalara kendi kenar hareketimi yazdım. Emre'nin ekran görüntüsü iOS'un kendi geri hareketini (yuvarlak köşeli önceki sayfa kartı) gösterdi: iOS hareketi veriyor, benimkiyle çakışıp üç katman üst üste kayıyordu. Kendi kenar hareketlerim kaldırıldı.
- **Asıl neden:** görüntüleyici `body`'ye eklenen bir katman, geçmişte kaydı yoktu. iOS'un geri hareketi bir önceki adrese (bir önceki sayfaya) dönüyor, görüntüleyici sayfanın üstünde açık kalıyordu ("çıkınca yine resim geliyor").
- **Çözüm:** görüntüleyici açılınca `history.pushState` ile kendi kaydını ekler (adres aynı, yönlendirici `hashchange` dinlediği için tetiklenmez). Geri hareketi / tarayıcı geri tuşu bu kaydı geri alır → `popstate` → görüntüleyici kapanır, sayfada kalınır. X, aşağı kaydırma, Esc ya da ilk eserde sağa kaydırmayla kapanınca kayıt `history.back()` ile geri alınır (geçmişte fazladan adım kalmaz). "Konu:" bağlantısı önce kaydı geri alır, `popstate`'ten sonra konu sayfasına geçer (yoksa geri alma yeni sayfayı geri alırdı).
- İlk eserde ortadan sağa kaydırma kapatır (önceki eser yok) — v1.47.3'ten kaldı. `body`'ye eklenen başka katman yok; sayfa içi katmanlar adres değişince zaten silinir.
- Test: `tests/e2e/cilalama.spec.js` (geri → görüntüleyici kapanır, sayfada kalınır; X'ten sonra geri önceki sayfaya; Konu bağlantısı ve geri).

## İş 53 · iPhone'a özgü dokunuşlar (2026-10-28, v1.47.5)

İş 52'deki yanlış varsayımdan sonra iPhone'un kendi davranışlarıyla çakışan yerler arandı.
- **Yazı alanına dokununca yakınlaşma:** iOS 16 pt altı alanlarda sayfayı yakınlaştırır ve geri uzaklaştırmaz. Ayarlar'daki yedek alanları 13 pt idi → bütün `textarea` 16 pt. Arama kutuları zaten 16 pt ve üstü.
- **Uzun basınca menü:** düğmelerde ve uygulama içi (`#/…`) bağlantılarda metin seçimi ve bağlantı önizleme menüsü kapalı (`-webkit-touch-callout`, `user-select`). Okuma metinleri seçilebilir kalır.
- **Soru görseli cevabı ele verebiliyordu:** tur ekranında görsele uzun basınca iOS "Görsel Arama" ünlü tabloyu tanıyıp ressamı söyleyebiliyor; paylaş menüsü çoğu zaman ressamın adını taşıyan Commons dosya adını gösteriyor. Tur ekranlarındaki (sekme çubuğu yok: `html.sekmesiz`) görsellerde uzun basma menüsü kapalı. Görüntüleyicide zaten kapalıydı.
- **Çift dokununca yakınlaşma (v1.47.6):** Emre: görüntüleyicide ileri okuna hızlıca iki kez dokununca ekran yakınlaşıyor. Önceki denetimde yalnız sayfanın boş yerlerine çift dokunmuştum, düğmelere değil; yanılmışım. `touch-action: manipulation` kökte (`html`) ve düğme/bağlantılarda: kaydırma ve iki parmakla yakınlaştırma serbest, çift dokunma yakınlaştırması kapalı. Görüntüleyici sahnesi (`none`, kendi 2,5× çift dokunuşu JS'te) ve zaman şeridi (`pan-x pan-y`) kendi kurallarıyla kalır.
- Değişmeyenler: dokunma parlaması her yerde kapalıydı. Turun ortasında iOS'un geri hareketi Atölye menüsüne döner, tur kaybolmaz ("Kaldığın yerden devam et").
- Test: `tests/e2e/cilalama.spec.js` (yazı alanları ≥16 pt; kuralın soru görseline uyduğu seçiciden denetlenir, çünkü Chromium `-webkit-touch-callout`'u tanımaz).

## İş 54 · Görüntüleyici: tek dokunuşla sade görünüm, yatay ekranda tam ekran (2026-10-28, v1.48.0)

Emre'nin ekran görüntüsündeki Siena freski gibi geniş eserler dikey ekranda küçük, üstte altta siyah boşluk; insan telefonu yan çevirip büyük görmek ister. Manifest `orientation: portrait` diyor ama iOS ana ekran uygulamasında bunu uygulamıyor: döndürme kilidi kapalıysa uygulama yan döner, yatay için hiç kural yoktu.
- **Yatay ekran (alçak ve geniş, `max-height: 500px`):** açıklama kartı ekranın yarısını kaplıyor, resme ~140 pt kalıyordu → resim bütün ekranı kaplar, açıklama alttan koyuya geçişli şerit olarak resmin üstünde (en çok %48, not iki satır, "Görsel kötü" sağda).
- **Tek dokunuş = sade görünüm** (Fotoğraflar uygulaması gibi, her yönde): oklar, X, kaydet ve açıklama solar, resim bütün ekranı kullanır; bir daha dokununca geri gelir. Çift dokunuşla (2,5×) karışmasın diye tek dokunuş 320 ms bekler, ikinci dokunuş gelirse iptal.
- **Yatay soru ekranı değiştirilmedi:** beş soru türü ve alttan açılan cevap yaprağı yatay için yeniden düzenlenmeli, bozma riski kazançtan büyük; sınav çoğu zaman dik yapılıyor. Emre'ye soruldu.
- Sayfalar yatayda ortada bir sütun, iki yan koyu: kullanılabilir.
- Test: `tests/e2e/cilalama.spec.js` (tek dokunuş sade/geri, çift dokunuş yakınlaştırır ve gizlemez; yatayda sahne tam yükseklik, açıklama altta).

## İş 55 · Konular kısaldı (2026-10-28, v1.48.1)

Emre: "konular kısmını düzenleyelim"; seçenekler arasından "Liste kısalsın" (ve ne olduğunu yazmadığı "başka bir şey"). Galeri › Konular 223 kartı tek sayfada gösteriyordu: 35.044 px, telefonda ~40 ekran boyu.
- Ana Konular sayfasında her grup (Eski Ahit, Yeni Ahit, Azizler, Mitoloji, Tarih ve edebiyat, Diğer) en çok işlenen 6 konuyla açılır (liste zaten eser sayısına göre çoktan aza), altında "Eski Ahit · 28 konunun hepsi →". Üstte gruplar arası şerit. Sayfa 6.569 px (~8 ekran).
- Grubun bütün konuları kendi sayfasında: `#/konular/<tür>` (ör. `#/konular/eski_ahit`), başlıkta "Konular" etiketi ve geri, üstte seçili grubu gösteren şerit. Ayrı adres olduğu için iOS geri hareketi ve kaydırma yeri geri yüklemesi (İş 51) de çalışır.
- Test: `tests/e2e/cilalama.spec.js` (gruplarda en çok 6 kart, "hepsi" grubun bütün konularını açar, geri listeye döner).

## İş 56 · Uzun sayfalar kısaldı: Başyapıtlar ve Defter (2026-10-28, v1.48.2)

Konular'dan (İş 55) sonra her ekranın boyu, her şey açıkken (geliştirici modu) ölçüldü. Harita (~16 ekran) bir yolculuk olduğu için, bir konu grubunun bütün konuları sayfası (~12 ekran) bilerek bütün liste olduğu için, Atölye'nin 29 salonu bir seçim menüsü olduğu için uzun kaldı.
- **Başyapıtlar ~14 → ~5 ekran:** 29 akım satırı vardı, çoğunda 1–3 eser (seyrek ve uzun). Haritanın 9 dönemine göre gruplandı (`bolgeBul(akım sırası)`): başlıkta dönemin adı ve yüzyılı, şeritte dönemin akımları sırayla; her kartın altında akımın renkli noktası ve adı.
- **Defter ~8,7 → ~6 ekran:** "Akımlara göre doğruluk" her açık akımı kart olarak diziyordu, cevap verilmemişleri de "henüz cevap yok" diye tek tek. Artık kart yalnız cevap verilmiş akımlar için; cevapsızlar altta tek bölümde haplar ("Henüz cevap vermediğin N akım"), hapa dokununca o dönemin turu.
- Test: `tests/e2e/cilalama.spec.js`.

## İş 57 · Eseri açıp kapatınca sayfa en başa zıplıyordu (2026-10-28, v1.48.3)

Etkileşimli ekranlarda "aşağıdayken bir şeye dokun, kaydırma yeri değişti mi" ölçüldü. Ayarlar, Atölye ve Defter yerinde kalıyor; üç yerde zıplama vardı:
- **Sanatçı ve akım sayfalarında görüntüleyiciyi açıp kapatınca sayfa en başa gidiyordu.** Hiçbir kod `scrollTo` çağırmıyordu: görüntüleyicinin geçmiş kaydı (İş 52) geri alınırken (`popstate`) tarayıcı kendi kaydırma geri yüklemesiyle sayfayı en başa koyuyordu. `history.scrollRestoration` her geçmiş kaydında ayrı tutuluyor; İş 51'de yalnız açılıştaki kayıt için "manual" yapılmıştı, sonraki kayıtlar "auto" başlayabiliyor. Düzeltme: yönlendirici her adres değişiminde ve görüntüleyici kendi kaydını eklerken yeniden "manual" yapar; ayrıca görüntüleyici açılışta sayfanın kaydırma yerini not eder, kapanınca (X, aşağı kaydırma, Esc, iOS geri hareketi) o yere döner.
- **Koleksiyonum:** görüntüleyici kapanınca duvar yeniden çiziliyor (`ciz()` en başa alır) → kaydırma yeri korunur.
- Test: `tests/e2e/cilalama.spec.js` (X ile ve geri hareketiyle kapanınca kaydırma yeri aynı).

## İş 58 · En büyük görseller Cloudflare R2'de (2026-10-28, v1.49.0)

Mobil veri denetimi: Göz At ilk açılışta ~14 MB, Başyapıtlar ~8 MB indiriyordu (kartlar 400 px'ten büyük çizildiği için 1280'lik kopyalar). Site 945 MB; GitHub Pages'in 1 GB sınırına çok yakın. Kopyaları %80 kaliteyle yeniden sıkıştırmayı denedim (703 → 393 MB, gözle fark yok), ama Emre "resimler önemli, en yüksek kalitede olsun" dedi: geri alındı, hiçbir şey gönderilmedi. Emre büyüklükte de "en büyük olsun" dedi.
- **Barındırma:** uygulama GitHub Pages'te kalır (adres, ilerleme, ana ekran simgesi değişmez); görseller Cloudflare R2'de (ücretsiz katman 10 GB, indirme ücreti yok; Emre'nin hesabı, kova `sanat-atlasi`, herkese açık r2.dev adresi). Cloudflare Pages'e taşımak adresi değiştirirdi (iOS ilerlemeyi adrese bağlı saklar).
- **En büyük kopya:** uzun kenar en çok 4096 px, `sips` kalite 92 (`scripts/devasa_indir.py`, Mac'te; gorsel_indir.py'nin kaynakları ve nazik bekleme/yeniden deneme mantığı). Sınır iPhone'dan: daha büyüğünü Safari açamaz ya da belleği yetmez; 4096 bugünkünün 3 katı çözünürlük. Özgünü küçük olan büyütülmez. Müzelerde büyük boy yoksa bir küçüğü denenir.
- **Yükleme:** `scripts/r2_yukle.py` (boto3, S3 API): `d/<ad>.jpg` (en büyük) ve `b/<ad>.jpg` (1280), `Cache-Control: immutable`; aynı boydakini atlar; kovaya CORS (site ve yerel deneme sunucusu; renk çıkarma için) ve `data/gorsel_kaynagi.json` (`adres`, `buyuk`: 1280'liklerin hepsi yüklendi mi, `devasa`: en büyük kopyası olanlar).
- **Uygulama:** `gorsel.js` `uzakGorselleriAyarla` / `devasaUrl`; `buyuk: true` ise 1280'likler R2'den (gorseller/b depodan çıkarılabilir — telefonda denendikten sonra ayrı adım); küçükler (400) ve renk çıkarma hep depodan. Görüntüleyici önce 1280'liği gösterir, en büyük kopyayı yalnız açılan eser için arkada indirir, gelince yerine koyar (oran aynı; ekrandaki boy ve yakınlaştırma değişmez); komşular için önceden indirmez (veri). Service worker r2.dev görsellerini görsel önbelleğinde tutar; `gorsel_kaynagi.json` önce ağdan.
- Test: birim (`yerel_gorsel.test.mjs`), uçtan uca (`cilalama.spec.js`: büyük kopya yalnız bir kez istenir ve yerine geçer).

## İş 58b–c · İndirmede süre sınırı; müzelerin en büyük kopyaları (2026-10-28, v1.49.1)

Emre: "indirirken süre sınırı koy, üst üste deneyince engellemesin" ve "diğer müzelerden de çeksin, indirme yollarını araştır, garanti olsun".
- **Nazik indirme:** istekler arası en az 4 sn + rastgele 0–2 sn, saatte en çok 500 istek; 429/5xx'te Retry-After'a uyulur, yoksa bekleme katlanır (1 → 2 → 4 … en çok 30 dk) ve bir süre yavaş kalınır. `--saat N` ile N saat sonra kendiliğinden durur. Commons'ta Special:FilePath yerine doğrudan upload.wikimedia.org'un 3840 px küçük resmi (standart basamak, önbellekte hazır) ya da özgün; özgün boyu önce Commons API'sinden (50'şer) sorulur, doğru adres tek istekte.
- **Müze adresleri (buradan denendi):** The Met `web-large` → `original` (ör. 475×624 → 2697×3542); Cleveland açık erişim API'si `images.print` (~3400 px JPEG) ve `images.full` (özgün TIFF; 4096'dan büyükse bu); NGA IIIF `!4096,4096` (sunucu 4096'da keser, 2356×4096 geldi); AIC IIIF bu ortamdan her boyda 403 (Cloudflare), Mac'te 843 çalışmıştı — `!4096,4096` → 3000 → 1686 → 843 sırayla denenir. Anahtar/kayıt: Met, Cleveland, AIC, NGA, Rijksmuseum istemiyor (belgelerinde yazıyor).
- **Commons'ta küçük kalan eserlere müze kopyası:** özgünü 3700 px'ten küçük olan Commons eserlerinde, eserin **kendi Wikidata kaydındaki** müze numarası ile: The Met P3634 (API `isPublicDomain` ve `primaryImage`), AIC P4610 (API `is_public_domain`, `image_id`), NGA P4683 (açık veri tablosu `published_images.csv`: `openaccess=1`, `viewtype=primary`), Cleveland P217 envanter numarası + P195 koleksiyonu (koleksiyon kimliği ezbere yazılmadı, adı "Cleveland Museum of Art" olan; API `share_license_status = CC0` ve envanter numarası birebir). Doğruluk kuralı: eser aynı, sanatçı ataması değişmez; numara yoksa ya da müze kamu malı demiyorsa alınmaz. Ek güvence: müze görselinin en/boy oranı uygulamadaki görselden %8'den fazla farklıysa (başka görünüş, ayrıntı, arka yüz) alınmaz. Hangisi büyükse o kalır.
- **Alınmayanlar:** Getty (P2582) — görsellerin hepsi açık değil, ve Getty'nin açık görselleri zaten Commons'ta tam boyda; Rijksmuseum — API anahtarsız ama nesne numarasından görsele birkaç adımlı Linked Art çözümlemesi gerekiyor, müzenin görselleri Commons'a zaten özgün boyda yüklenmiş. WikiArt hiç (lisans).
- **Kaynak gösterimi:** müzeden gelen kopyalar `gorseller_devasa/kaynaklar.json` → `r2_yukle.py` → `data/gorsel_kaynagi.json` `muze` alanı; görüntüleyici altyazısında "büyük kopya: The Met · CC0". Kartlardaki yazı değişmez (oradaki görsel Commons'tan).
- Deneme: indirme döngüsü sahte Commons/Wikidata ve PIL'le taklit edilen `sips` ile, müze kısmı gerçek adreslerle denendi (Met eşleşmesi alındı, oranı tutmayan NGA görseli alınmadı, Cleveland TIFF'i 4096'ya indi). Birim + uçtan uca test: altyazı.

## İş 58d · En büyük kopyalar büyütülmüştü (2026-10-29)

Emre'nin sayımı: 1726 kopyanın hepsi tam 4096 px. Oysa 893 eserin Commons özgünü 3700 px'ten küçüktü. Sebep: macOS `sips -Z` yalnız küçültmez, küçük görseli de büyütür; ben denemede PIL'in yalnız küçülten `thumbnail`'ını kullanmıştım, göremedim. Büyütülmüş görsel daha keskin değildir, yalnız dosyayı şişirir (7,1 GB'ın bir kısmı), ayrıca müze/Commons karşılaştırması (hepsi 4096 göründüğü için) bozuldu.
- `indir()`: önce özgün boy okunur; 4096'dan büyükse küçültülür, değilse dokunulmaz — JPEG ise baytları olduğu gibi kalır (yeniden sıkıştırma da kayıp), TIFF/PNG yalnız JPEG'e çevrilir. Sonuç özgünden büyükse reddedilir.
- Tek seferlik düzeltme (`.bilgi/buyutme_duzeltildi`): yalnız özgünü 4096 ve üstü olduğu bilinen Commons kopyaları kalır; gerisi (küçük özgünler, müzeler, müzeden gelenler) silinip yeniden iner. Aynı komut; ayrı adım yok.
- `r2_yukle.py`: uzun kenarı 1600 px'ten küçük olan en büyük kopya yüklenmez ve listeye girmez (1280'lik kopyadan anlamlı büyük değil; telefon iki kez indirmesin).
- Deneme: gerçek `sips` gibi büyüten sahte `sips` ile; küçük özgünler kendi boyunda kaldı, büyükler 4096'ya indi, ikinci çalıştırma hiçbir şey indirmedi.

## İş 58e · Baştan sona denetim (2026-10-29, v1.49.2)

Emre: "bu inerken her şeyi tekrar kontrol et". İndirme sürerken bütün zinciri (indirme, yükleme, R2, uygulama, service worker) yeniden denetledim:
- **IIIF sunucuları da büyütüyor:** NGA'da 4094 px'lik görsele `!4096,4096` isteği 4096 döndü. Artık IIIF'te önce özgün boy (info.json, AIC API'si ya da NGA tablosu) alınır, en çok o kadar istenir; yedek boylar özgünden küçük. Tek seferlik düzeltme (`.bilgi/iiif_duzeltildi`): özgünü 4096'dan küçük NGA/AIC kopyaları ve müzeden (NGA/AIC) gelenler silinip yeniden iner; boyu öğrenilemeyene dokunulmaz. AIC kendi kayıtları artık müze API'sinden (eser sayfası numarası) boyuyla birlikte.
- **R2:** CORS doğru (Access-Control-Allow-Origin site adresi), Content-Type ve Content-Length geliyor, r2.dev önbelleklemiyor (aynı adla yeniden yükleme sorun değil; telefon henüz hiçbirini görmedi, `gorsel_kaynagi.json` gönderilmedi).
- **r2_yukle.py:** aynı boyda ama içeriği değişmiş dosya (yeniden inenler) MD5 ile yakalanır (önceden yalnız boy karşılaştırılıyordu); listede olmayan eski en büyük kopyalar kovadan silinir (büyütülmüş eskiler yer kaplamasın); toplam 9,5 GB'ı geçerse yüklemez (ücretsiz katman 10 GB). Sahte S3 istemcisiyle denendi.
- **Service worker:** en büyük kopyalar (3–15 MB) 700 MB'lık ortak görsel önbelleğine giriyordu; birkaç tablo büyütmek çevrimdışı indirilmiş 1280'lik ve küçük kopyaları itecekti. Artık ayrı `atlas-devasa` önbelleğinde, en son açılan 30 tanesi (ekleme sırasıyla eskisi silinir). Uçtan uca test: büyük kopya ayrı önbellekte, ortak önbellekte değil.
- Denetlenip sorun bulunmayanlar: EXIF yönü (Safari ve Chrome `<img>`de uygular), özgün JPEG'ler (dokunulmadan; CMYK Safari'de açılır), Met `original`, Cleveland TIFF → JPEG (yalnız küçültme), Commons 3840 küçük resmi (Wikimedia özgünden büyük üretmez; özgün ≤ 3840 genişlikse özgün alınıyor), görüntüleyicide 4096 px (16,7 MP; iOS sınırının altında).

## İş 59 · Büyütünce arayüz geri gelmesin (2026-10-29, v1.49.3)

Emre: resme dokunup arayüzü gizliyor (sade), iki parmakla büyütünce açıklama yeniden beliriyor. Sebep: kıstırmanın son kalkan parmağı kıpırdamadan ve hızlı kalkınca tek dokunuş sayılıyordu (arayüzü açıp kapatır); iki büyütme üst üste gelince çift dokunuş sayılıp yakınlaştırmayı da sıfırlayabiliyordu. Artık kıstırmadan kalan parmağın kalkışı dokunuş sayılmaz. Uçtan uca test: Chromium'a CDP ile gerçek iki parmak dokunuşu (sade kip kalır, yakınlaştırma kalır); düzeltmeden önce başarısızdı.

## İş 60 · En büyük kopyaları telefona indir (2026-10-29, v1.50.0)

Emre: "büyük kopyaları da indirilebilir yap, yerim çok var". Ayarlar'da yeni bölüm: 1377 en büyük kopyanın hepsi (4,84 GB; R2'den HEAD ile ölçüldü, `gorsel_kaynagi.json` `devasa_bayt`; `r2_yukle.py` artık kendisi yazar).
- Hepsi, yalnız açık sanatçılar değil: Emre'nin yeri bol ve yeni konu açıldıkça yeniden indirmek gerekmesin.
- Service worker: sayfa adresi `?kalici=1` ile ister; SW sorgusuz adresle ayrı **`atlas-devasa-kalici`** önbelleğine yazar (30'luk sınırlı önbellekten farklı olarak kendiliğinden silinmez), yazınca 201, zaten varsa 204, yer kalmadıysa 507 döner. Görüntüleyici önce kalıcı önbelleğe bakar: internet yokken de en büyük kopya açılır.
- Kaldığı yerden sürer (telefondakiler sayılır, yalnız eksikler istenir); üç paralel istek; Durdur; yer kalmazsa durur ve söyler; "Telefondan sil" (onaylı). `navigator.storage.persist()` istenir, ekran açık tutulur (Wake Lock, destekleniyorsa).
- Uçtan uca test: indir → kalıcı önbellekte 3 → ikinci basış hiçbir şey indirmez → R2 kapalıyken görüntüleyici büyük kopyayı açar → sil.

## İş 61 · r2.dev mobil veride açılmıyor (2026-10-29)

Emre: büyük kopyalar yalnız Wi-Fi'de iniyor; R2 adresi Safari'de mobil veriyle açılmıyor. Uygulamada Wi-Fi şartı yok: mobil operatör `*.r2.dev`'i engelliyor olmalı (Türkiye'de Kasım 2025'te `pages.dev` bütünüyle engellenmişti; operatöre göre değişen DNS engelleri). `github.io` açık.
- Hemen: `gorsel_kaynagi.json` `buyuk: false` — 1280'likler yine GitHub Pages'ten (depoda duruyor; "gorseller/b'yi depodan çıkar" adımı iptal). Mobil veride R2 isteği başarısız olup yavaş Commons yedeğine düşüyordu. `r2_yukle.py` 1280'likleri ancak `R2_BUYUK=1` ile R2'ye yönlendirir.
- En büyük kopyalar mobil veride açılmaz; kalıcı çözüm Emre'nin seçimine bırakıldı (engellenmeyen bir adres).

## İş 62 · R2 kendi alan adından: gorsel.noracloud.ai (2026-10-29, v1.50.1)

`*.r2.dev` Emre'nin mobil operatöründe engelli olduğundan (İş 61) kova Emre'nin GoDaddy'deki `noracloud.ai` alan adına bağlandı: alan adı Cloudflare'e (ücretsiz plan, nameserver'lar GoDaddy'de değiştirildi; alan adı GoDaddy'de kayıtlı kalır), R2 → Custom Domains → `gorsel.noracloud.ai` (Active).
- Alan adındaki mevcut site ve e-posta korunarak: Cloudflare'in taradığı 10 kayıt GoDaddy'dekiyle karşılaştırıldı, kaçırdığı iki DKIM CNAME'i (`secureserver1/2._domainkey`) elle eklendi; hepsi "DNS only" (Cloudflare vekil sunucusundan geçmesin; GoDaddy sitesinin sertifikası bozulmasın). DNSSEC kapalıydı. Geçişten sonra NS ve MX doğrulandı.
- Uygulama: `gorsel_kaynagi.json` `adres` = `https://gorsel.noracloud.ai`; service worker bu adı R2 sayar (r2.dev de tanınmaya devam eder); telefona r2.dev adresiyle inmiş en büyük kopyalar SW etkinleşince aynı yolla yeni adrese taşınır (yeniden indirilmez). CORS kova kuralı alan adında da geçerli (denendi). `r2_yukle.py` / README: `R2_GENEL_ADRES=https://gorsel.noracloud.ai`. 1280'likler şimdilik GitHub Pages'te kalır (`buyuk: false`).
- Uçtan uca test: yeni adresten büyük kopya; r2.dev anahtarlı kalıcı kopyalar yeni anahtara taşınır ve görüntüleyici onları açar. Gerçek veriyle: Giotto, Ognissanti Madonnası 2663×4096 `gorsel.noracloud.ai`'den.

## İş 63 · Güncelleme arka plandan dönüşte kendiliğinden (2026-10-29, v1.50.2)

Emre: "Güncelle" bildirimi bir kez geldi, basılmadan uygulamadan çıkıldı, sonra hiç gelmedi; Ayarlar'da hâlâ 1.50.0. Sitede 1.50.1 yayındaydı, kabuğun 79 dosyasının hepsi 200 (kurulum takılmıyor). Sebep: yeni service worker inip devralmıştı (bildirim bundan çıkar) ama sayfa eski kodla açık kaldı; iOS ana ekran uygulaması "çıkınca" kapanmaz, arka plana gider, dönüşte aynı sayfa sürer ve `controllerchange` bir daha gelmez. Artık yeni sürüm devraldıysa sayfa görünür olduğu ilk anda (arka plandan dönüş) kendiliğinden yenilenir. Yarım oturum her cevapta kaydedildiğinden kayıp yok (Bugün'deki devam kartı). Uçtan uca test (düzeltmeden önce başarısız).

## İş 64 · "Yenile"ye iPhone'da dokunulamıyor (2026-10-29, v1.50.3)

Emre'nin ekran görüntüsü: Tuval'de "Uygulamanın yeni sürümü hazır · Yenile" duruyor, düğmeye dokunulamıyor. Chromium'da (iPhone 13 taklidi, dört ekranda) düğme en üstte ve çalışıyor; WebKit burada yok. En olası sebep: Tuval tablosu eğim için 3B döndürülüyor (`perspective` + eksenli `rotate`), WebKit 3B öğeleri z-index'e rağmen dokunuşta öne alabiliyor. Üç önlem: tablo resmi `pointer-events: none` (dokunulacak bir şey değil); bildirim kendi katmanında (`translate3d`) ve z-index 150 (görüntüleyicinin de üstü); eylemli bildirimin tamamı dokunulabilir (yalnız düğme değil). Ayrıca İş 63: yeni sürüm indiyse arka plandan dönüşte kendiliğinden yenilenir, dokunmak gerekmez. Uçtan uca test: bildirimin yazısına dokunmak sayfayı yeniler; tablo dokunuş almaz.

## İş 65 · Güncelleme telefona yarım iniyordu (2026-10-29, v1.50.4)

Emre uygulamayı her seferinde tamamen kapatıp açıyor, yine eski sürüm; "yeni sürüm hazır" bildirimi çıkıyor. Bildirim yeni service worker'ın devraldığını gösteriyor, yani sorun kurulumun içeriği: GitHub Pages dosyaları `Cache-Control: max-age=600` ile verir, Fastly ara sunucuları 10 dakikaya kadar eski kopyayı verebilir. Güncellemeyi gönderir göndermez telefon yeni `sw.js`'i alıp kuruyor, ama kabuğun öbür dosyalarını (js, data, `js/surum.js`) ara sunucudan eski haliyle önbelleğe koyuyordu: telefon "güncellendi" sanıyor, içi eski kalıyordu.
- Kurulum her dosyayı `?v=SURUM` sorgusuyla ister (ara sunucuda ayrı kayıt, hep taze), sorgusuz adresle saklar (sayfa sorgusuz ister).
- Denetim: önbelleğe giren `js/surum.js` bu sürümün değilse kurulum başarısız sayılır; eski sürüm sağlam kalır, sonraki açılışta yeniden denenir.
- Testlerde `data/*.json` yolakları sorgulu adresi de yakalar. Uçtan uca test: kabuk sorguyla istenir; sürüm dosyası eskiyse kurulmaz, tazelenince kurulur.

## İş 66 · Cilalama turu (2026-10-29, v1.50.5)

Uygulama iPhone 13 boyutunda (koyu, Sepya, Açık) baştan sona gezildi; otomatik denetim (17 ekran): konsol hatası yok, yatay taşma yok, küçük görünen dokunma alanlarının hepsi İş 50'de görünmez kenarla büyütülmüş. Görerek bulunanlar:
- **Günün sanatçısı:** sağ üstteki durum hapı ("Kurs dışı") arkadaki silik portrenin altında kalıyordu (portre sonraki konumlu blokta, başlık konumsuz) → başlık üstte (`.sanatci-ust` z-index 1).
- **Pekiştir:** "Bugünkü tur", "kart · ~dk" ve tür lejantı tablonun açık bölgesinde okunmuyordu → zemin renginde ince gölge.
- **İlerleme:** bölüm adları tek satırda kesiliyordu ("Rönesans'tan önce bilinmesi ge…") → iki satıra kadar tam. Cevap yokken "Haftalık doğru oranı" boş eksen, "Önümüzdeki 14 gün" 14 boş çubuk gösteriyordu → kısa satır ("İlk turdan sonra burada", "Tekrarı gelen sanatçı yok").
- Bakılıp bırakılanlar: Karışık'taki "Kolay" seviyede uzak akımlardan seçenekler (seviye gereği); tamamlanan bölüm halkası koyu temada boş halkaya yakın (maske ortayı kestiği için içine işaret konamıyor).

## İş 67 · Günün sanatçısında sağ üstteki durum hapı kalktı (2026-10-29, v1.50.6)

Emre (önce/sonra görüntüsüyle onaylandı): "Kurs dışı" hapı aynı bilgiyi künye satırıyla ("1755–1842 · Neoklasisizm · Kurs dışı" / "· Konu 3") tekrarlıyordu; kaldırıldı. Kaybolan tek bilgi "Henüz kursta yok" (künyede yalnız konu numarası). Çalışma kuralı: bundan sonra değişiklik yayınlanmadan önce Emre'ye önce/sonra ekran görüntüsü gösterilir, onayıyla gönderilir.

## İş 68 · Doğru/yanlış anında tablo da tepki verir (2026-10-29, v1.50.7)

Emre önce/sonra görüntüsüyle onayladı. Pekiştir'de cevaptan sonra: doğruda tablonun çerçevesinden yaldız ışığı yayılır ve ince altın kenar kalır; yanlışta tablo hafifçe sarsılır ve bir an solar (seçenek düğmelerinin kendi parlama/sarsılması aynen). `:has(.sonuc[data-dogru])` ile yalnız CSS (iOS 15.4+); hareket azaltma açıksa yok. Başlık yazı tipi (Cormorant Garamond) önerisi gönderilmedi: Emre daha fazla seçenek görmek istedi.

## İş 69 · Tablonun ışığı (2026-10-29, v1.51.0)

Emre önce/sonra görüntüleriyle seçti. Görüntüleyicide tablonun arkasında, tablonun kendi 400 px kopyası (yerel, önbellekte) çok bulanık (34 px), büyütülmüş (×1,7), hafif doygun ve karartılmış olarak durur; ışık tablonun kendi renkleri ve yerleriyle yayılır. İlk deneme paletten tek renk seçip parlatıyordu: Emre "çok yapay" dedi. İki kez kısıldı (opaklık 0,55, parlaklık 0,75). Eserler arası geçişte söner, yeni tablo yüklenince yanar; "saydamlığı azalt" açıksa yok. Yenilikler'e 1.51 satırı (İş 68 ile birlikte).

## İş 70 · iPhone tarzı geçişler ve sekme çubuğu camı (2026-10-29, v1.52.0)

Emre her birini kare kare görüntüyle seçti, toplu yayın istedi. `js/gecis.js` (yeni) ve görüntüleyici:
- **Görüntüleyici açılış/kapanış:** dokunulan küçük resmin kopyası yerinden büyüyerek tablonun yerine uçar (340 ms); kapanınca küçülerek yerine döner. Başka esere geçildiyse ya da küçük resim ekranda değilse yalnız söner; iPhone'un kenardan geri hareketinde (iOS kendi kaymasını yapar) uçuş yok.
- **Aşağı çekince küçülür:** tablo parmağı izler, %45'e kadar küçülür; zemin şeffaflaşır, alttaki sayfa görünür; düğmeler söner. Bırakınca eskisi gibi (120 px'ten fazlaysa kapanır, uçarak yerine döner).
- **Sayfa kayarak gelir:** derine inişte yeni sayfa sağdan, eski sayfa (içeriğin kopyası) hafifçe sola çekilip kararır; uygulamanın geri okuyla dönüşte eski sayfa sağa çekilir, alttaki aydınlanır (yeni sayfa kaydırılmaz: içindeki sabit öğeler ve geri yüklenen kaydırma yeri bozulmasın). Sekme değişiminde ve iOS'un geri hareketinde yok.
- **Kart büyüyerek açılır:** Başyapıtlar ve Konular kartı (yalnız gidilen adres kartın kendi adresiyse) ekranı kaplayacak kadar büyür, sayfa içinden belirir.
- **Basınca çöker:** eser, konu/akım kartı ve satırlar basılıyken %96,5 (ayrı `scale` özelliği; öğenin kendi transform'u bozulmaz), bırakınca yaylanır.
- **Sekme çubuğu camı:** daha şeffaf, arkasını doygun süzen (blur 22, saturate 1,9), kenarında ışık kırılması olan cam; seçili sekmenin hapı da cam. "Saydamlığı azalt" açıksa eski zemin.
- Hareket azaltma açıksa hiçbiri yok. Otomatik testlerde de kapalı (`navigator.webdriver`; geçiş sırasında eski sayfanın kopyası öğeleri bir an iki kez gösterir); `window.__atlasGecis` ile açan iki uçtan uca test akışın bozulmadığını sınar. Bütün takım geçişler açıkken de koşturuldu: 6 başarısızlığın hepsi kopyanın 380 ms boyunca öğeleri iki kez göstermesi (kullanıcıya etkisi yok; kopya dokunulmaz, kimliksiz).
- Yayından önce denetimde düzeltilenler: aşağı çekme zemini geçersiz renk yazımı yüzünden baştan yarı şeffaftı; açılışta yüklenmeden sonraki esere geçilince uçan kopya 2,5 sn üstte kalabiliyordu; çekme stili düğmelerin diğer saydamlık hâllerini eziyordu; sayfa kopyasında yinelenen kimlikler; kaydırırken dokunulan kartın başka gidişte büyümesi; geri dönüşte sayfanın sabit öğelerinin kayması.

## İş 70b · Kasma ve iki dokunuş; açılış yavaş (2026-10-29, v1.52.1)

Emre: galeride döneme tek dokunuşla girilmiyor, uygulama kasıyor, alttaki sekmeler bazen geçmiyor; büyüyerek açılış çok hızlı.
- **Kasma:** sayfa kayması eski sayfanın kopyasını (cloneNode, bütün sayfa) kullanıyordu; Göz At gibi uzun, resimli sayfada ana iş parçacığını kilitliyordu (4× yavaşlatılmış Chromium'da gezinme başına 200–330 ms uzun görev; sonra ~0). Kopya kaldırıldı: yalnız yeni sayfa sağdan kayarak belirir. Sekme çubuğu camının bulanıklığı 22→16 px, doygunluk 1,9→1,6.
- **Açılış:** görüntüleyicinin küçük resimden açılışı 340→620 ms, iOS yay eğrisi (`cubic-bezier(0.32, 0.72, 0, 1)`); kart büyümesi 640 ms aynı eğriyle. Kapanış 340 ms kaldı. Emre'ye gerçek hızda GIF'le gösterildi.

## İş 71 · Sekme çubuğu dokunuşları kayboluyordu (2026-10-29, v1.52.1)

Sekmelerin arasına, çubuğun 6 px kenar boşluğuna ya da parmak biraz kayıp çubuğun dışında kalkınca dokunuş hiçbir bağlantıya düşmüyor, yok sayılıyordu. Artık dokunuş da sürükleme gibi `pointerup`'ta işlenir (işaretçi yakalamalı): en yakın sekme açılır, açık sekmeye dokunmak başa kaydırır; ardından gelen tıklama ikinci kez gezinmez. Uçtan uca test (düzeltmeden önce başarısız).

## İş 72 · Galeride döneme tek dokunuşla girilmiyordu (2026-10-29, v1.52.2)

İş 70b'den sonra da sürdü. Sebep iOS Safari'nin "üzerine gelme" davranışı: bir bağlantının `:hover` hâli görünüşü değiştiriyorsa (dönem kartında önizleme çerçeveleri kalkıyor, ok kayıyor, kenar rengi değişiyor) ilk dokunuş yalnız hover'ı uygular, bağlantı ikinci dokunuşta açılır. Bütün `:hover` kuralları (35 kural; seçici listesinde `:focus-visible` gibi ortaklar ayrı bırakılarak) `@media (hover: hover)` içine alındı: fareli cihazlarda aynı, dokunmatikte hiç devreye girmez. Birim test: CSS'te bu sorgunun dışında `:hover` kalmasın (eski CSS'te başarısız). Gerçek iPhone'da denenemedi (Chromium hover'ı böyle işlemiyor).

## İş 73 · Yutulan dokunuşlar uygulama tarafından tamamlanır (2026-10-29, v1.52.3)

İş 72'den (hover yalnız fareli cihazlarda) sonra da Göz At'ta Gotik kartı iki dokunuşla açılıyordu. Chromium'da tekrarlanamadı; iOS'un hangi sezgisiyle (üzerine gelme, içerik değişimi, kaydırma) tıklamayı yuttuğu kesinleşmedi. Dolaylı tahmin yerine doğrudan önlem (`js/dokunus.js`): parmakla yapılan kısa (≤700 ms) ve kıpırdamayan (≤10 px) bir dokunuş bağlantıda/düğmede/eserde biterse ve 180 ms içinde o öğeye tıklama gelmezse tıklama uygulama tarafından üretilir. Tıklama geldiyse hiçbir şey yapılmaz (çift gezinme/işlem yok). Görüntüleyici (kendi jestleri), sekme çubuğu (İş 71), giriş alanları hariç. Uçtan uca test: ilk tıklaması yutulan dokunuş dönemi açar (önlem olmadan başarısız); normal dokunuş tek gezinme; kaydıran parmak tıklama sayılmaz.

## İş 74 · Kenardan kaydırarak geri: sayfa baştan yükleniyormuş gibi (2026-10-29, v1.52.4)

Emre'nin ekran görüntüsü: iPhone'un kenardan geri kaydırması sırasında solda (önceki sayfanın yeri) siyah, dönülen sayfa "baştan yükleniyor" gibi; uygulamanın geri okunda normal.
- Geçmişte gezinme her kaydın `history.state.gezi` zaman damgasıyla anlaşılır (yığın tahmini yerine): geri/ileri gezinmede yalnız uygulamanın geri okuyla kendi geçişimiz; iPhone'un kaydırması ve tarayıcı tuşu hareketsiz çizer. Kenardan kaydırarak birden çok adım geri gidilirse yığın dönülen sayfaya kadar kısalır.
- Çizimden sonraki 150 ms içinde yüklenen (önbellekteki) görseller belirme geçişi ve oturma hareketi olmadan görünür (`img.aninda`); dönülen sayfanın resimleri tek tek yeniden belirmez. (İlk denemede bütün hareketleri kapatmıştı; cevap anındaki tablo hareketini de durdurduğu testte görüldü, yalnız bu ikisine daraltıldı.)
- Sayfa kayması saydamlıktan başlamaz (yalnız konum): iPhone önceki sayfanın görüntüsünü bu anda alırsa karanlık çıkıyor olabilirdi. Kaydırma sırasındaki önizlemeyi iOS kendisi gösterir; tamamen denetlenemiyor, gerçek iPhone'da denenmedi.

## İş 74b · Sekme çubuğuna kenarına yakın dokunuş içeriğe gidiyordu (2026-10-29, v1.52.4)

İş 71'in testi ara sıra başarısızdı (6'da 4): çubuğun alt kenarına yakın dokunuş sekme yerine çubuğun altında görünen dönem kartını açıyordu. Telefon (Chromium ve iOS) dokunuşu en yakın tıklanabilir öğeye kaydırıyor; sekme bağlantısı çubuğun 6 px içinde bittiğinden çubuğun hemen dışındaki içerik daha yakın sayılıyordu. Sekme bağlantılarının dokunma alanı (`::before`) çubuğun kenar boşluğunu ve 10 px dışını kapsar; uçtaki sekmeler yanlara da. Sonra 8'de 8.

## İş 75 · Kenardan geri kaydırma uygulamanın kendi hareketi; sayfa belleği (2026-10-30, v1.53.0)

İş 74'ten sonra Emre: "hâlâ solda siyah ekran oluyor, sayfadan çıkışlar yumuşak değil". Sebep: iPhone'un kenardan geri kaydırması tek sayfalık uygulamada "#…" adres değişimlerinin önizlemesini tutmuyor (solda siyah), bırakınca sayfa sıfırdan çiziliyordu. iOS'un kendi hareketi dışarıdan düzeltilemiyor; bu yüzden hareket uygulamaya alındı (İş 74'teki `history.state.gezi` yaklaşımı kaldırıldı).
- Uygulama içi gezinme iPhone'un geçmişine yazılmaz: bağlantılar, sekmeler, geri oku ve görüntüleyici `location.replace` ile adres değiştirir (`js/gecis.js` `gezin`). Geçmişte geri kayıt olmayınca iOS'un siyah önizlemeli hareketi devreye girmez. Geri gidilecek yer uygulamanın kendi yığınında (`d.yigin`). Görüntüleyici de artık geçmişe kayıt eklemez (İş 52'deki kayıt kaldırıldı); kapanınca kaydırma yerine döner.
- Kenardan kaydırma: sol kenarın 24 px'inden başlayan yatay sürükleme uygulamanın hareketi. Şimdiki sayfa parmağı izler, önceki sayfa altta gerçek hâliyle (bellekten) -%30'dan yerine kayarak ve aydınlanarak görünür. Ekranın üçte birini geçince ya da hızlı fiskede geri gidilir, yoksa sayfa yerine döner. Görüntüleyici açıksa önce o kaydırılarak kapanır.
- Sayfa belleği: ileri gidilince ayrılan sayfanın düğümleri (kopya değil, yerinden alınır) kaydırma yeri ve sayfa renkleriyle saklanır (yığındaki sayfalar, en çok 6). Geri dönüşte (kaydırma ya da geri oku) sayfa yeniden çizilmez, bellekten konur: anında, kaldığı yerde, resimleri yüklü. Bellekte yoksa eskisi gibi çizilir.
- Yeniden belgeye konan düğümlerde tarayıcı CSS giriş animasyonlarını baştan oynatıyordu (Göz At'ta 145 animasyon): önceki sayfa altta bir an boş/siyah görünür, geri dönünce "baştan yükleniyor" gibi olurdu. Bu animasyonlar konunca sonlarına atlatılır (sonsuz dönenler hariç); test bunu denetler.
- Geçişler iOS gezinme denetleyicisi gibi: ileri giderken yeni sayfa sağdan gelir, eski sayfa altta sola çekilip kararır (eski sayfanın gerçek düğümleriyle, kopya yok); geri okunda ayrılan sayfa sağa çekilir, önceki altından aydınlanarak çıkar. Hareket azaltma açıksa geçiş yok, bellek ve kendi kaydırma yine çalışır.
- Not: iPhone'da önceki sürümlerden kalan geçmiş kayıtları uygulama tamamen kapatılıp açılana kadar durur; o zamana kadar iOS'un kendi hareketi eski kayıtlara gidebilir. Gerçek iPhone'da denenmedi.

## İş 76 · Sekmelerin ana sayfaları arasında yatay kaydırma; ana sayfalarda geri yok (2026-10-30, v1.54.0)

Emre: "galeriden haritaya geçtim, soldan kaydırınca galeriye geri geçiyor; ana sayfalarda geri çalışmasın, aralarında kaydırmayla geçelim".
- Sekmelerin ana sayfalarında (`#/`, `#/harita`, `#/gozat`, `#/pekistir`, `#/ilerleme`) geri yığını o sayfayla başlar (`d.yigin = [adres]`): kenardan geri kaydırma ve geri yok. Alt sayfalarda (dönem, sanatçı…) geri kaydırma eskisi gibi.
- Ana sayfada yatay sürükleme (sol kenardan başlayan da) sayfalamadır: sola kaydırınca sağdaki sekme, sağa kaydırınca soldaki. Sayfalar yan yana kayar (iOS sayfa görünümü gibi; gölge ve kararma yok); sekme çubuğunun vurgusu parmağı izler. Ekranın %30'u ya da hızlı fiske geçirir; ilk ve son sekmede lastik gibi az gelip döner. Yön kilidi: 12 px yatay ve yatay/dikey > 1,3 olmadan başlamaz; önce dikey kaydırma başladıysa sayfalama yok. Yatay kayan şeritlerde, yazı alanlarında, sekme çubuğunda, görüntüleyicide ve harita penceresi açıkken başlamaz (`data-sayfalama-yok` ile de kapatılabilir).
- Yatay ağırlıklı ilk küçük harekette (≥ 4 px) tarayıcının kaydırması engellenir: yoksa tarayıcı hareketi üstleniyor, sonraki dokunuş olayları iptal edilemiyordu (kenardan geri kaydırmaya da uygulandı).
- Komşu sayfa bellekten gerçek hâliyle gösterilir (sekmelerin ana sayfaları bellekte her zaman tutulur, yığından bağımsız); oturumda hiç açılmamışsa boş sayfa kayar, bırakınca içerik sırayla belirir. Sekme çubuğuyla geçişte de sayfa bellekten konur (kaldığı yerde, anında; geldiği yönden hafifçe belirir).
- Bellekteki sayfalar ilerleme her kaydedildiğinde eskir (`kaydet()` → `bellekEskit()`): cevap, işlendi işareti, ayar değişince dönülen sayfa yeniden çizilir (sayılar güncel); kaydırma sırasında önizleme olarak yine eskisi gösterilir. Harita kendi gözcüleri olduğundan bellekten konmaz, hep yeniden çizilir (önizlemesi bellekten).
- İş 76b: oturumda henüz açılmamış sekmeye kaydırırken boş sayfa yerine önceki oturumdan saklanan önizleme. Uygulama arka plana atılınca (`visibilitychange` gizli, `pagehide`) sekmelerin ana sayfalarının HTML'i ve sayfa renkleri `localStorage`'a (`sanat-atlasi:sekme-onizleme`) yazılır (beşi toplam ~225 KB, yazması ~1 ms; sayfa başına en çok 400 bin karakter). Yalnız önizleme: katman `inert`, bırakınca sayfa güncel hâliyle çizilir (öğeler sırayla belirmez, önizlemenin yerine geçer), en baştan (y = 0) gösterilir çünkü yeni oturumda çizim de en baştan; harita kendi durağına kaydırdığından onunki son kaldığı yerden. Sürüm değişince atılır (sayfa yapısı değişmiş olabilir); Tuval günün sanatçısını gösterdiğinden yalnız aynı gün. İlk kurulumdaki ilk oturumda önizleme yok (boş sayfa). Seçilmeyen yol: ana sayfaları açılışta arka planda çizmek; çizim işlevleri genel `ekran`a yazıyor ve sayfa renklerini, eğim dinleyicisini, harita gözcülerini kuruyor, arka planda çizim ön plandaki sayfayı bozabilirdi.

## İş 77 · 1.54.0 sonrası: Tuval'e dönünce yazılar kayboluyor, geçişler kasıyor (2026-10-30, v1.54.1)

Emre: "bozuldu, geçişler kasıyor, ana sayfaya dönünce yazılar gidiyor".
- Yazılar: bellekten geri konan sayfada CSS animasyonları sonlarına atlatılıyordu (İş 75); kaydırmaya bağlı animasyonlar da (`animation-timeline: scroll()/view()`; Tuval'de ad ve yazılar kaydırdıkça solar) sona atlayınca solmuş kalıyordu. 1.54'te sekme çubuğuyla dönüş de bellekten olduğu için Tuval'de hep görüldü. Artık yalnız zamana bağlı (belge zaman çizelgesindeki) animasyonlar atlatılır. Test: sekmeden ve kaydırarak dönünce adın opaklığı 1 (düzeltme olmadan 0 çıkıyordu).
- Kasma (gerçek iPhone'da ölçülemedi; Chromium'da 4 kat yavaşlatılmış işlemciyle ölçüldü):
  - Yatay ağırlıklı ilk kıpırtıda (≥ 4 px) kaydırma engelleniyordu; iPhone ilk kıpırtı engellenince o dokunuşta sayfayı hiç kaydırmıyor, dikey kaydırma ara sıra "takılıyordu". Artık yalnız açıkça yatayda (≥ 6 px ve yatay > 2 × dikey).
  - Ana sayfalarda her dokunuşta yatay kayan şerit denetimi (atalarda `getComputedStyle`) yapılıyordu; artık yalnız yatay hareket başlarken.
  - Kaydırmanın başında iki komşu sayfa birden katmana yerleştiriliyordu (her biri 15–30 ms stil + yerleşim); artık yalnız açılan yandaki.
  - Sekme çubuğuyla bellekten dönüşteki saydamlık geçişi (bütün sayfada opaklık animasyonu) kaldırıldı: anında, iPhone sekmeleri gibi.
  - Parmak durup bekledikten sonra kalkınca hız durmadan önceki hareketten hesaplanıyordu (kısa kaydırma bile sayfayı geçirebiliyordu): artık yalnız son 100 ms.
  - Denenip bırakılan: komşu sayfaları boştayken gizli katmanlarda önceden hazırlamak. Gizli sayfaların sürekli animasyonları boşta yükü ikiye katlıyordu (2 sn'de 361 → 720 ms); `content-visibility: hidden` ile uyutulunca uyandırmak 12 ms, sıfırdan kurmak 15–18 ms: kazanç küçük, ayrıca gizli sayfalar belge genelindeki aramalara görünüyordu.

## İş 78 · Sekmeler arası kaydırma hâlâ kasıyor: son deneme (2026-10-30, v1.54.2)

Emre (1.54.1): "hâlâ çok kasıyor kaydırırken sayfalar arası; son kez dene, olmazsa kaldıralım". Chromium'da sayfalama sürüklemesi dikey kaydırmayla aynı boyama yükünde; sorun iPhone'un WebKit'ine özgü görünüyor (burada ölçülemiyor). Olası sebepler ve yapılanlar:
- Katman (yandaki sayfa) kendi birleştirme katmanında değildi: WebKit JavaScript ile değişen 2B `transform`'u her karede yeniden boyar (bütün ekran dolusu resim ve yazı). `.sayfa-katman { will-change: transform }` ve `translate3d`.
- Sekme çubuğunun bulanık camındaki vurgu her karede kımıldıyordu (`--surukle`); artık bırakınca kayar.
- Sayfa kaydırılırken ona zemin ve gölge boyanıyordu (`gecis-on`); sayfalar yan yana olduğundan gereksizdi, kaldırıldı.
- Konumlar kare başına bir kez güncellenir (`requestAnimationFrame`); dokunuş olayları kareden sık gelebiliyor. Kenardan geri kaydırmaya da uygulandı.
- Chromium'da (4 kat yavaş işlemci değil, normal) sürükleme sırasında tarama işi ~235 → 130–205 ms (20 kare). Gerçek iPhone'da hâlâ kasarsa özellik kaldırılacak (Emre'nin kararı).

## İş 79 · Sekmeler arası kaydırma kaldırıldı (2026-10-30, v1.54.3)

İş 78'den sonra da gerçek iPhone'da kasıyordu; Emre'nin kararıyla kaldırıldı. Kalanlar:
- Sekmelerin ana sayfalarında geri yok (İş 76): kenardan kaydırma hiçbir şey yapmaz. Kenardan başlayan yatay hareket tarayıcının kendi geri hareketine de bırakılmaz (tarayıcıda açıldığında önceki siteye ya da boş sayfaya gidebiliyordu).
- Sekmelerin ana sayfaları bellekte kalır: sekme çubuğuyla dönünce kaldığı yerde, yeniden çizilmeden (ilerleme kaydedildiyse yeniden çizilir).
- Kaldırılanlar: yatay sürüklemeyle sekme değiştirme, komşu sayfa katmanları, önceki oturumdan saklanan sayfa önizlemeleri (İş 76b; telefonda kalan kayıt açılışta silinir). Yenilikler'deki 1.54 satırı kalan davranışa göre düzeltildi.
- Alt sayfalarda kenardan geri kaydırma (İş 75) aynen; İş 78'deki katman ve kare hızı iyileştirmeleri onda kalır.

## İş 80 · Sayfalardaki görseller iPhone'da bulanıktı (2026-10-30, v1.54.4)

Emre: "resimler kötü geldi, bir sorun var". Ölçüm (390×844, ekran yoğunluğu 3; keskinlik = görselin pikseli / ekranda kapladığı piksel, 1'in altı büyütülmüş):
- Görüntüleyici sorunsuzdu: en büyük kopya (R2, 4096 px) iniyor, keskinlik 2,5.
- Sayfalar bulanıktı: Tuval'in büyük tablosu 0,46 (1280 px kopya ekranı kaplayacak kadar büyütülüyordu); sanatçı sayfasındaki eserler 0,39–0,57 ve dönem sayfasındakiler 0,58–0,68 (400 px kopya); Atölye'nin tablosu 0,62.
- Sebep: kopya seçimi istenen genişliğe göre (≤ 400 → 400 px kopya) ve ekran yoğunluğunu hesaba katmıyordu.
- Çözüm (`js/keskin.js`): görsel yüklenince (ve 0,9 sn sonra, giriş animasyonları bitince bir daha) ekranda kapladığı yere bakılır; keskinlik 0,8'in altındaysa bir üst kopya arkada indirilir, hazır olunca yerine geçer (bu sırada küçüğü görünür; inemezse küçüğü kalır). 400 px → 1280 px; 1280 px → en büyük kopya yalnız ekranın %30'undan fazlasını kaplayan tabloda (en büyük kopyalar 3–5 MB, açılınca bellekte onlarca MB; bir sayfada çok sayıda olunca telefonu zorlar). Telefona indirilmiş en büyük kopyalar service worker'dan gelir.
- Sonra: Tuval 1,50; sanatçı sayfası 1,2–1,8; dönem sayfası 1,9–2,0; Atölye 1,66. Küçük kartlar (dönem çizelgesi, 0,85+) 400 px'te kalır, gereksiz indirme yok. Başyapıtlar'da dikey kartta yatay tablolar 0,6–0,7'de bırakıldı (en büyük kopya her kart için ağır).

## İş 81 · Görüntüleyicide yakınlaştırınca ayrıntı yoktu (2026-10-30, v1.54.5)

Emre: "indirdiğimiz resimler Mac'te telefondakinden çok daha iyi görünüyor". Görüntüleyici en büyük kopyayı (ör. 2994×4096) indiriyordu ama yakınlaştırma yalnız CSS `transform: scale()` ile yapılıyordu ve resim `will-change: transform` ile ayrı katmandaydı: tarayıcı resmi ekrandaki ilk (küçük) boyutunda çizip o çizimi büyütür. iPhone ayrıca büyük resmi kutusunun boyutuna göre yarım çözünürlükte açabiliyor (WebKit alt örnekleme). Sonuç: 4096 px'lik kopya inse de yakınlaştırınca ayrıntı ekran boyutundaki kopyanınki kadardı; Mac'te dosya tam çözünürlükte açılıyor.
- Çözüm: parmak kalkınca (ve çift dokunuş geçişinden sonra) yakınlaştırma kutunun boyutuna işlenir: genişlik ve yükseklik ölçekle çarpılır, `transform`'da yalnız kaydırma kalır, `will-change` kaldırılır; tarayıcı resmi o boyutta tam çözünürlükle yeniden çizer. Parmaklar ekrandayken (akıcılık için) `transform` ile büyütülür; yeni hareket kutunun mevcut ölçeğinden sürer (`olcek / net`). Sıfırlanınca ya da başka esere geçince kutu eski hâline döner.
- Chromium'da 2,5× yakınlaştırmada netlik ölçüsü (Laplace varyansı) 86 → 106. iPhone'daki fark ölçülemedi (alt örnekleme orada daha büyük etki yapıyor olmalı).

## İş 82 · Günün sanatçısında en kaliteli görseller; telefondaki en büyük kopyalar her yerde (2026-10-30, v1.54.6)

Emre: "günün sanatçısı kısmındaki resimlerin kalitesi düştü; en yüksek kaliteli ve iPhone ekranına uygun olanları seçelim" ve "telefonda resimler inili, neden 2–3 MB'lık resimleri kullanmıyoruz".
- Ölçüm (Lorenzetti): şerit en bilinen eserle başlıyordu: Wikidata'da o eserin görseli bir salon fotoğrafı, Wikimedia'dan 500 px (keskinlik 0,53; kalite puanı 5, soru için zaten "uygun değil"). Büyük tablo en büyük kopyadan (1,2–1,5), diğerleri 1280 px (1,4–1,8).
- Görsel kalitesi (`gorselKalitesi`): 3 en büyük kopya (4096 px) var; 2 uygulamayla gelen 1280 px kopya; 1 yalnız Wikimedia/müze; 0 kalite puanı 20'nin altında ya da soru için uygun değil. Günün sanatçısı (Tuval'deki şerit ve Günün sanatçısı sayfası) eserleri kaliteye göre sıralar (aynı kalitede en bilinen önce); en az üç iyi eser varken 0'lar gösterilmez. Büyük tablo (`gununEseri`): dikeyler arasında en kaliteli (187 sanatçının 143'ünde en büyük kopya); dikey yoksa en kaliteli.
- Telefona indirilmiş en büyük kopyalar (Ayarlar) artık küçük yerlerde de kullanılır: 1280 px kopya yetmediğinde (keskinlik < 0,8) ve dosya telefondaysa (indirme yok). Yetiyorsa kullanılmaz: ekran o kadar pikseli gösteremez, 4096 px'lik dosyayı açmak bellek ve işlemci harcar (bir sayfada onlarca olunca telefonu zorlar).
- Wikimedia'dan gelen görsel (yerel kopyası yok) gerekince Wikimedia'nın daha büyük hazır boyutuyla değişir (500 → 960/1280/1920 px; özgünü küçükse küçüğü kalır).

## İş 83 · Günün tablosu ekrana oturan tablo (2026-10-30, v1.54.7)

Emre: "günün sanatçısındaki resimleri ortalı ver; David'in Marat'nın Ölümü çok orantısız duruyor". Tuval'in tablosu ekranı kenardan kenara kaplar (`object-fit: cover`); telefon ekranı dar ve uzun (390/844 ≈ 0,46), Marat'nın Ölümü (0,78) iki yanından %40 kırpılıyordu.
- Denenen: çok kırpılacak tabloyu bütün hâliyle ortaya koyup arkasını aynı tablonun bulanık hâliyle doldurmak. Emre: "böyle olunca da bütün ekrana sığmıyor" — bırakıldı.
- Seçilen: tablo seçimi ekrana göre (`gununEseri`): önce en büyük kopyası olanlar (ekranı kaplayınca keskin kalsın), yoksa 1280 px kopyalılar; aralarında ekranı en çok %30 kırparak dolduranlar varsa en bilineni, yoksa en az kırpılanı. Ekran oranı o anki pencereden. David: Tuileries'deki Çalışma Odasında Napolyon (%24); Vermeer: İnci Küpeli Kız (%46) yerine Açık Pencere Önünde Mektup Okuyan Kız. 148 sanatçının 81'inde tablo en çok %30, 51'inde %30–40, 16'sında daha çok kırpılıyor (ekrana uygun tablosu yok).

## İş 84 · Görsel kalite taraması ve zayıf görseller için daha büyük dosya (2026-10-30, v1.54.8)

Emre: "resimler istediğim netlikte değil"; Google Arts & Culture'dan indirmeyi önerdi. Reddedildi: o yöntem (SerpApi rehberi) yalnız sanatçı listesi ve sanatçı başına bir küçük önizleme verir; eserlerin büyük resimleri şifreli parçalar hâlinde gelir, Google'ın koşulları toplamayı yasaklar, lisans serbest değil. Google'ın serbest bıraktığı taramalar zaten Commons'ta ("Google Art Project"; uygulamada 206 görsel, hepsinin en büyük kopyası var).
- Ölçüm (R2'deki 1377 en büyük kopyanın başlığı okunarak): 1731 görselin uzun kenarı 4096 px: 421, 3000–3999: 578, 2000–2999: 260, 1281–1999: 116, yalnız 1280 px kopya: 356. 2500 px altı 622 (614'ü Commons). Özgün boylar bu ortamda sorulamadı (Wikimedia API 429); örneklemde zayıfların özgünü de küçük: indirme hatası değil, Wikidata'nın gösterdiği dosya küçük.
- `scripts/kalite_tara.py` (Mac): en büyük kopyası 3000 px altındaki Commons görselleri için aynı eserin daha büyük dosyasını arar. Adaylar yalnız eserin kendi Wikidata kaydından (P18 ve P373 Commons kategorisi); kabul için oran farkı ≤ %5, uzun kenar ≥ max(2000, 1,25 × elimizdeki), 120 px küçük hâlinin fark karması bizimkiyle ≤ 12/64 bit (sips ile 9×8 BMP; eser ve sanatçı değişmez, yalnız fotoğraf). Örneklemde 9'da 1 bulundu (Cimabue, Madonna: 1280 → 2424 px); ortaçağ eserlerinde az, ünlü eserlerde daha çok beklenir. Çıktı `data/gorsel_iyilestirme.json`.
- `scripts/devasa_indir.py` o dosyayı indirir (elimizdeki küçükse kenara alınır, yenisi inemezse geri konur). `scripts/r2_yukle.py` yenilenenleri sürüm ekli adla yükler (`d/<ad>-<md5 ilk 8>.jpg`): eski adres önbellekte "immutable" ve telefona indirilmiş; aynı ada yazmak işe yaramazdı. `gorsel_kaynagi.json` → `surumler`; uygulama adresi oradan kurar. Telefondaki kalıcı önbellekte listede olmayan (eski sürüm) kopyalar Ayarlar açılınca silinir.
- Telefonun sınırı 4096 px olarak kalır (Safari daha büyüğünü açamıyor ya da bellek yetmiyor).
- İş 84b (ilk deneme, Emre'nin Mac'i, 10 görsel): 3 bulundu; biri "Pictures & poems pg 21" (bir kitabın sayfası, büyük ihtimalle siyah-beyaz baskı) — fark karması yalnız açık-koyu desenine baktığından geçmişti. Eklendi: renklilik denetimi (9×8 küçük hâlde piksellerin en büyük ve en küçük kanal farkı ortalaması; bizimki renkliyken adayınki %55'in altındaysa elenir) ve inceleme sayfası (gorseller_devasa/iyilestirme.html: elimizdeki ve bulunan yan yana; beğenilmeyenler `--reddet` ile bırakılır, bir daha önerilmez, inmişse kopyası silinip eskisi yeniden iner). Bu ortamdan Wikimedia'ya artık hiç erişilemiyor (robot politikası engeli); adaylar burada görülemedi, onay Emre'de.
- İş 84c: inceleme sayfası yüzlerce çifti tek tek bakmayı gerektiriyordu. Şüphe değerlendirmesi eklendi (9×8 küçük hâllerde): bulunan daha karanlıksa (ortalama parlaklık 22 birimden çok düşük) ya da renkleri kaymışsa (ortalama R−G ve B−G farkının değişimi > 18; müze ışığındaki sarımsı fotoğraf) ağırlık 2; soluk, aşırı doygun, renk farkı, kadraj/desen farkı > 8/64, dosya adı kamera adı gibi (IMG_, DSC…, "müzede çekilmiş fotoğraf olabilir") ağırlık 1. Toplamı 2 ve üstü şüpheli: sayfanın en üstünde, nedeniyle ve işaretli gelir; Emre iyi olanların işaretini kaldırır. Sınamada müze ışığı taklidi (karanlık + sarımsı), soluk ve aşırı doygun kopya şüpheli, aynı görselin büyüğü ve hafif parlağı temiz çıktı. `--sayfa` yalnız sayfayı yeniden kurar.
- İş 84d: ilk tam tur (Emre'nin Mac'i): 704 zayıf görselde 159 aday bulundu; Emre 87'sini reddetti, 72'si kabul edildi. R2'de 72 yeni dosya sürüm ekli adla duruyor (denetlendi: hepsi var), uzun kenarları ortalama 2,4 kat (1,3–6,7) büyüdü; en büyük kopyası olan görsel 1377 → 1411. Hata: `--reddet` henüz inmemiş adayın eserindeki eski büyük kopyayı da siliyordu (boşuna yeniden indi); artık yalnız reddedilen dosyanın boyundaysa siler.

## İş 85 · Tuval'deki "Kaldığın yerden devam et" kartı kaldırıldı (2026-10-30, v1.54.9)

Emre: "üstte çıkan şeyi kaldıralım" (yarım tur varken Tuval'in en üstündeki kart; günün tablosunun üstünü kapatıyordu). Kart Tuval'den kalktı, Atölye'de (Pekiştir menüsü) duruyor. Yarım tur varken uygulama bir tur adresinde açılırsa (yenileme, yeni sürüm) artık Atölye'ye döner (önceden Tuval'e, karta). Testler buna göre.
- Testlerde iki kararsızlık giderildi: GitHub'ın test makinesinde "Zaman" sekmesinin sağ kenarı 390,05 px ölçülüyordu (yazı tipi çizimi; sınır piksel altı payla 390,5); görüntüleyicide çift dokunuş testi makine yüklüyken iki tek dokunuşa dönüşebiliyordu (dokunuşlar artık CDP ile art arda).
- İş 85b: Atölye'deki devam kartı yeniden tasarlandı (Emre: "tasarımını değiştir"): müzik çalardaki "şimdi çalıyor" şeridi gibi tek satır: solda kalınan sorunun tablosu (küçük çerçeve), ortada "Yarım kalan tur" etiketi, tur ve konum (serif), ilerleme çizgisi; sağda yuvarlak altın devam düğmesi; bitir köşede ×. Önceden iki büyük düğmeli (Devam et / Bitir) bir kutuydu.
- İş 85c (Emre: "tuşun rengini değiştir, animasyon ekle, daha sade olsun"): dolu altın düğme yerine ince altın halkalı, içi şeffafa yakın düğme; altın ok. İlerleme çizgisi kaldırıldı, ilerleme düğmenin halkasında (müzik uygulamalarındaki gibi). Kart ekrana girince (IntersectionObserver, %60) halka bulunulan yere kadar dolar (1,1 sn), ok üç kez hafifçe ileri kımıldar ve durur; hareket azaltma açıksa animasyon yok. Sayfa açılınca kart ekranın altında kaldığından animasyon görünürlüğe bağlandı.
- İş 85d (Emre: "eski hali gibi olan başka kısımlar varsa onları da değiştir"): iki büyük düğmeli kutular aynı dile geçti: "Yarım kalan oturum silinsin mi?" (yarım tur kartı + altta "Sil, yeni başla" yazı bağlantısı), "Bu seçim için şu an kart yok" ("Karışık tur başlat" eylem kartı + "Pekiştir'e dön" bağlantısı) ve tur sonu ("Bir tur daha" eylem kartı + "Tuval'e dön" bağlantısı; önceki "Bugün" düğmesi Tuval'e gidiyordu). Eylem kartı: kartın tamamı dokunulur, sağda halkalı düğme (halka tam), görününce halka çizilir ve ok kımıldar. Salon sonu ekranının kendi tasarımı (geçiş kartları) olduğundan değişmedi.
- İş 85e (Emre: "Gotik olanın altındakini değiştir, kötü olmuş"): kartların altındaki ikinci eylem altı çizili yazı bağlantısıydı, sönük ve kopuk duruyordu; ince kenarlı yuvarlak sade düğme oldu (kart kadar baskın değil). "Yarım kalan oturum silinsin mi?" ekranında devam kartının köşesindeki × kaldırıldı ("Sil, yeni başla" ile aynı işi yapıyordu).
- İş 85f (v1.54.10; Emre: tur sonu kartı "ortadakine benzesin"): eylem kartlarına da devam kartındaki gibi solda küçük tablo: tur sonunda "Bir tur daha" (turda son görülen eser, etiket "Yeni tur"), kart yok ekranında "Karışık tur başlat" (açık sanatçılardan birinin en bilinen eseri).

## İş 86 · Sayfalar dokunulan yerden büyüyerek açılır (2026-10-30, v1.55.0)

Emre: "sayfa açılışlarını değiştirelim, yandan açılmasın, tıkladığın yerden büyüyerek gelsin". İleri gezinmede yeni sayfa, dokunulan öğenin (bağlantı, düğme, kart) ortasından büyür: `transform: scale(öğe genişliği / ekran, 0,12–0,6) → 1`, ilk %30'da saydamdan görünüre, köşeler 28 px'ten düzleşir; alttaki sayfa (gerçek düğümleriyle katmanda) %94'e küçülüp kararır. 480 ms. Dokunuş yoksa (programla gezinme) ekranın ortasından. Geri okunda sayfa geldiği yere (adresle saklanan nokta) küçülüp söner, önceki sayfa yerine oturur; noktası bilinmeyende eski kayma. Yalnız transform, opaklık ve filtre (birleştirme katmanında, her karede boyama yok). Başyapıtlar/Konular kartlarının kopyalı büyümesi, kenardan geri kaydırma (parmağı izleyen kayma) ve sekme geçişleri değişmedi.
- İş 86b (v1.55.1; Emre: "açılışı daha yavaş yap, çok hızlı"): büyüyerek açılış 480 → 780 ms, geri dönüşte küçülme 400 → 620 ms.
- İş 86c (v1.55.2; Emre: "hâlâ çok hızlı, Apple gibi animasyon belli olsun"): sorun süre değil eğriydi: EGRI (cubic-bezier(0.32, 0.72, 0, 1)) hareketin ~%80'ini ilk dörtte birde bitiriyordu. Açılış sönümlü yay eğrisiyle (linear() ile 41 nokta; ζ = 0,8, en çok %1,3 taşar, sonda yumuşakça 1'e bağlanır) 950 ms; küçük hâli ilk %12'de görünür olur, büyüme baştan izlenir. linear() desteklenmezse cubic-bezier(0.2, 0.75, 0.25, 1). Geri dönüşte küçülme 720 ms, cubic-bezier(0.3, 0.6, 0.2, 1).
- İş 86d (Emre: "soldan kaydırmada da çıkış bu animasyon olsun"): kenardan geri kaydırma artık sayfayı yana kaydırmıyor: parmak ilerledikçe sayfa açıldığı noktaya doğru küçülür (en çok %45), parmağın üçte biri kadar kayar, köşeleri yuvarlaklaşır; alttaki önceki sayfa %94'ten büyüyüp aydınlanır. Bırakınca (eşik aynı) küçülüp söner (460 ms) ya da geri büyür (380 ms). Açılış noktası bilinmiyorsa ekranın ortası; hareket azaltma açıksa eski yandan kayma; görüntüleyicinin kenardan kapanışı değişmedi.
- İş 86e (Emre: "kaybolurken kaybolduğu nesnenin şeklini alsın, ondan çıktığı ve ona döndüğü belli olsun"): dokunulan öğenin kutusu ve köşe yuvarlaklığı saklanır. Açılışta yeni sayfanın görünen penceresi (clip-path: inset … round) öğenin kutusundan ekranın kenarlarına genişler (yay eğrisi, 950 ms), içerik ilk %18'de belirir; alttaki sayfa %96'ya küçülüp kararır, öğe yerinde kalır. Geri okunda pencere öğenin kutusuna daralır ve söner (760 ms). Kenardan kaydırmada pencere parmakla birlikte öğenin kutusuna daralır (ekranın %60'ında tam şekil), bırakınca içine söner ya da geri açılır. Kutu yoksa önceki ölçekle büyüme. Başyapıt/konu kartlarının kopyalı büyümesinde de kart kutusu saklanır (geri dönüş şekle). WebKit temel şekilli clip-path'i katman maskesiyle işler (her karede sayfa boyanmaz).
- İş 87 (Emre: "açılırken yine hızlı, kenardan çıkınca sayfa siyah zeminde bir şerit kalıyor"): kenardan kaydırmada artık sayfanın kendisi (#uygulama, çok uzun öğe) kırpılmıyor; kaydırma başlayınca şimdiki sayfanın düğümleri ekran boyunda sabit bir üst katmana alınır, kırpma/küçülme o katmanda yapılır. iPhone'da uzun öğeyi kırpmak alttaki önceki sayfanın katmanını göstermiyordu ve her karede yeniden boyuyordu. Vazgeçilirse düğümler yerine konur, sayfa kaldığı yere kaydırılır; iPhone'un touchend göndermediği durumlara karşı yeni dokunuşta, uygulama arka plana geçince ve 1,2 sn sonra yine temizlenir. Alttaki sayfanın karartması `filter: brightness` yerine siyah perdenin opaklığı (her karede boyama yok). Katmanlar içerik ötelemek yerine kendi içlerinde sayfanın kaldığı yere kaydırılır (scrollTop): kaydırmaya bağlı animasyonlar (view()) katmanda da sayfadaki gibi görünür. Açılış 950 ms yay eğrisinden 1250 ms `cubic-bezier(0.5, 0, 0.2, 1)`'e (yarısı ~500 ms'de; yay eğrisinde 270 ms'deydi), içerik ilk %25'te belirir. Açılış bitmeden geri kaydırılırsa önce açılış bitirilir (önceki sayfa belleğe girsin).
- İş 88 (Emre: "açılış sağ tarafta hızlı açılıyor, simetrik değil"): yalnız pencere (clip-path) genişleyince her kenar kendi mesafesini aynı sürede alıyordu; öğeden uzak kenar hızla kayıyor, açılış bir yana çekiliyordu. Artık iPhone'da uygulama açılır gibi sayfa da pencereyle birlikte büyür: öğenin kutusunda sayfanın ortasından öğenin en-boy oranında bir parça, eşit oranla (tek ölçek) küçültülmüş durur ve ekranın sol üst köşesine göre translate + scale ile tam ekrana yakınlaşır; pencere de aynı anda genişler. Aynı dönüşüm geri okunda ve kenardan kaydırmada tersine (sayfa küçülerek öğenin kutusuna girer).
- İş 89 (Emre: "Konular kısmını niye öyle yaptın, oralar normal geçsin, tuhaf duruyor"): Galeri'nin bölüm şeritleri (Akımlar / Başyapıtlar / Konular / Zaman ve konu grupları şeridi) sayfa açmaz, bölüm değiştirir: büyüyerek açılış yok, içerik yerinde değişir (öğeler her zamanki gibi sırayla belirir). Şeridin seçili olduğu sayfada kardeş bölüm yığında yer değiştirir (`bolum`; geri hareketiyle bölümler arasında dolaşılmaz, Galeri'nin bölümleri ana sayfa gibi). Seçilisiz şeritten (Konular sayfasından bir gruba) yığına eklenir ama geçişsiz (`duz`). Büyüyerek açılmamış sayfa geri okunda ve kenardan kaydırmada iPhone'daki gibi yana kayarak kapanır.
- İş 90 (Emre: "haritadaki karakter model olarak net değil, çok hareketsiz, haritaya bir şey katmıyor"; seçtikleri: yolda yürüsün, daha net ve yere bassın, yeni pozlar; "yürürken patikayı kullansın, sakın dışarıdan yürütme"):
  - Patika resimden çıkarılır (`scripts/harita/patika_cikar.py` → `data/harita_patikalar.json`): duraklar ana yolun yanındaki ceplerde olduğundan duraklar arası eğri yolu izlemiyordu. Resim 1/4'e küçültülür, her pikselin durak meydanlarının ortanca rengine (Lab) uzaklığı bulanıklaştırılıp (σ=3, yolun ortası kenarından ucuz) küp alınarak maliyet olur; öğrencinin durduğu yerden bir sonrakine en ucuz yol (skimage MCP) boyalı patikanın ortasından gider. Dokuz dönemde görsel olarak denetlendi.
  - Dönemler arası patika yok: kimi resimde yol son durakta biter, üstü gökyüzü (çıkarılan yol gökyüzünden geçiyordu). Öğrenci dönem değişirken sisin içinde söner, harita yeni dönemin ilk durağına kayar, orada yeni dönemin kıyafetiyle belirir. Yolun dışına hiç adım atmaz.
  - Tetik (İş 92'de değişti, aşağıda): `ilerleme.haritaYolcu` (en son durduğu bölüm). Harita açılınca şimdiki durak bundan ilerideyse eski yerde başlar, 0,9 sn sonra yürür (90 pt/sn; uzun yolda bütün yürüyüş en çok 7 sn; en çok son 4 durak). Kamera izler; parmakla kaydırılınca izlemeyi bırakır. Geri gidişte, ilk açılışta ve hareket azaltmada yürümez. "Buradasın" ışıkları ve hapı yürürken gizli.
  - Görünüm: SVG kontur süzgeci, beyaz hale ve parıltı kalktı (süzgeç iPhone'da düşük çözünürlükte boyanıp bulanıklaştırıyordu, çıkartma gibi duruyordu); ince koyu kenar ve ayağının altında yumuşak gölge. 72 → 80 pt, orijinal ~900 px çizimden 3 katında yeniden üretildi (`yolcu_<dönem>_<poz>_<tur>.webp`; yeni ad, gorseller/ önbelleği sürümden bağımsız). Durakta sembole döner; dururken nefes alır gibi, 5–9 sn'de bir etrafına bakar.
  - Pozlar: `scripts/harita/poz.mjs` (Mac, GPT Image 2) her dönemin öğrencisinden yandan yürüme (2 adım), arkadan yürüme (2 adım) ve eskiz pozlarını çizer (ikinci adım birincinin üstünden: aynı kişi kalsın); `yolcu_hazirla.py` uygulamaya hazırlar. Pozlar gelene kadar tek resim adımda sekip sallanarak yürür; gelince adım adım değişir, yolda yukarı giderken arkadan görünür, dururken arada eskiz yapar.
- İş 91 (Emre: "karakteri hiç beğenmedim, aşırı yapay zekâ ürünü duruyor, itici; temaya uysun"; "her dönemin karakteri farklı olsun"; poz önizlemesinden sonra "yok ya böyle iyi oldu"):
  - Yeni karakterler o dönemin harita resmi örnek alınarak çizildi (`scripts/harita/poz.mjs`): haritanın içinde boyanmış küçük bir figür gibi, gevşek fırça, haritanın renkleri, yüz yalnız birkaç fırça vuruşu; sırtı ya da yanı dönük (Friedrich'in sırtı dönük gezgini gibi), elinde sanatçı eşyası. Önce Rönesans'ta üç fikir çizildi, Emre gezgin-a'yı (bordo tunik, çizim dosyası) seçti.
  - Her dönemin kendi kişisi: Orta Çağ Giotto'nun Mısır'a Kaçış'ındaki Yusuf gibi asalı genç gezgin (Emre gerçek resimlerden seçti; ilk iki fikir — atölye çırağı, genç Giotto gibi çoban — değiştirildi), Barok fenerli Rembrandt öğrencisi (ilk fikir Leyster gibi kadın ressamdı), Klasisizm akademi öğrencisi, Rokoko Vigée Le Brun gibi ressam, Romantizm Friedrich'in gezgini gibi, Empresyonizm Morisot gibi, Post-Empresyonizm Van Gogh'un Tarascon yolundaki ressamı gibi, Modern 1950'lerin sanat öğrencisi.
  - Renkler haritaya %30 yaklaştırılır (`yolcu_hazirla.py`, Lab ortalama/sapma aktarımı). Dosyalar `gezgin-a_<dönem>_<poz>_<tur>.webp` (yeni ad: önbellek); `data/harita_yolcu.json` dönem dönem karakter adı tutar. Eski öğrencinin resimleri silindi.
  - Pozlar (4 karelik yürüyüş, arkadan, eskiz) çizilmedi: Emre tek resimle sekerek yürüyüşü beğendi. Betik hazır (`node poz.mjs gezgin-a hepsi --calistir`); çizilirse uygulama kendiliğinden kullanır.
- İş 92 (Emre: "sürekli yürümesin, bir seviyeye bastığında yürüsün sadece"; ardından "böyle aşırı yavaş olur", "pencere açılınca karakter arkada kalır"; seçtiği: "hızlı koşu, sonra pencere; yakınsa aşırı hızlı gitmesin ama videodakinden hızlı"): harita açılınca yürüyüş yok, dururken kıpırdama (nefes, etrafa bakınma, eskiz) yok. Gezgin en son gönderildiği açık durakta (`ilerleme.haritaYolcu`; yoksa şimdiki durakta) durur. Açık bir durağa dokununca oraya patikadan yürür (ileri ya da geri; `yolcuYolu` iki yönlü): 220 pt/sn, yakın durakta en az 0,9 sn, en çok 1,6 sn, yumuşak kalkış ve duruş; harita yalnız gezgin ekranın üst/alt %18'ine girerse onunla kayar; varınca durağın penceresi açılır. Dönem değişen ya da 1000 pt'den uzun yolda yürümez: söner (0,28 sn), harita gerekiyorsa durağa kayar, durağın yanında belirir, pencere açılır. Bulunduğu durağa ve kilitli durağa dokununca pencere hemen açılır. Yürürken gelen dokunuş beklemez. Hareket azaltmada yürümeden yerine konur. "Buradasın" ışıkları şimdiki durakta kalır.
- İş 93 (Emre: "geri geri gidiş tuhaf duruyor, bunların tersini çizip ekleyelim"): gezginler sırtı dönük çizildiğinden patikada aşağı (önceki duraklara, izleyene doğru) inerken geri geri yürüyor gibiydi. Her dönemin gezgininin önden yürüyen pozu çizildi (`poz.mjs --yalniz on`; aynı kişi, kıyafet ve eşyalar, yüz gölgede ve belli belirsiz). Poz seçimi `yolcuPozu` (js/harita.js, birim testli): aşağı inerken (dy > 0 ve dy > |dx|·0,6) önden; yana ve yukarı sırtı dönük (yönüne göre çevrilir); yürüme kareleri varsa adım adım. Durunca yine sırtı dönük duruş.
- İş 94 (Emre: "haritadaki karakterleri daha belirgin hale getirmek istiyorum", tasarım tuvalinde üç turdan sonra seçtiği: "gezgin gece kendi ışığını taşısın", önce deneme): gece pozu bugüne kadar gündüz pozunun karartılmışıydı (`yolcu_hazirla.py` `tonla`); gece haritasında fenerler ve pencereler yanarken gezgin hiç ışık almıyor, kalabalıkta kayboluyordu. `poz.mjs --gece` var olan her pozu (duruş, önden, varsa ötekiler) Nano Banana Pro ile (gece haritaları gibi: var olan resmi yer kaydırmadan yeniden boyar, kişi aynı kalır) o dönemin gece ışığıyla yeniden boyar: Orta Çağ boynuz fener ve ay ışığı, Rönesans yağ kandili, Barok elindeki fener yanar (Rembrandt gecesi), Klasisizm şamdan, Rokoko kâğıt fener, Romantizm Friedrich'in ay ışığı kenarı, Empresyonizm cam fener, Post-Empresyonizm şapka kenarında mumlar (Van Gogh'un gece resim yaparken yaptığı gibi), Modern cep feneri. Girdi: poz düz mor zeminde (çıktıda zemin silinir) ve o dönemin gece haritasından bir kesit. `<ad>-gece.webp` varsa `yolcu_hazirla.py` gece resmini ondan yapar (`geceYerlestir`: gündüz kutusuna, ayaklar aynı noktada; ışık figürü genişletmişse kutuya sığacak kadar küçülür; renk uyumu yok, zaten gece paletinde), yoksa eskisi gibi karartır (çıktılar değişmez, denetlendi). Deneme yalnız Barok ve Post-Empresyonizm (4 resim, ~0,60 $); beğenilirse öbür dönemler.
  - Sonuç: Barok'ta yanan fener ve Post-Empresyonizm'de şapka kenarında mumlar çizildi (Post-Empresyonizm iki kez; ilkinde mumlar taç gibiydi), gece haritasında yan yana karşılaştırıldı. Yakında güzel ama telefondaki boyda ışık birkaç piksel kalıyor, yeni pozlar karartılmış gündüzden daha koyu; gezgin daha belirgin olmadı. Emre: "olmamış zaten, en iyisi karakteri biraz büyütelim" (mumların kaldırılmasını istemişti). Dört gece pozu daldan silindi (git geçmişinde); `poz.mjs --gece` ve `yolcu_hazirla.py`'nin gece desteği kaldı, dosya yokken hiçbir şeyi değiştirmez.
- İş 95 (Emre: "en iyisi karakteri biraz büyütelim"): gezgin 80 → 96 pt (%20; `YOLCU_PT`, `YOLCU_H`). Pozlar büyütülmedi, ~900 px'lik asıl çizimlerden 3 katında (288 px) yeniden üretildi (İş 40'taki bulanıklık olmasın). Dosya adına boy girdi (`gezgin-a-96_<dönem>_<poz>_<tur>.webp`, `data/harita_yolcu.json` `ad`): gorseller/ önbelleği sürümden bağımsız, aynı adla büyüyen resim telefonda yenilenmezdi; eski 36 dosya silindi. Durak sembolüne uzaklık (`YOLCU_ARA` 34 pt) aynı kaldı: dokuz dönemde telefon boyunda bakıldı, gezgin sembole yaklaşıyor ama binmiyor; değişseydi patikalar (`patika_cikar.py`) yeniden çıkarılmalıydı. v1.56.2.
- İş 96 (Emre: "geriye döndüğünde geri geri yürüyor, bu önden pozlar çıkarılmış"; "geri döndü ya, orada yüzü ekrana baksın, varınca ters dönmesin"): önden pozlar silinmemişti (İş 95'te de duruyor; `main` ile kare kare aynıydı), ama `yolcuPozu` önden pozu yalnız açıkça aşağı inen parçalarda seçtiğinden önceki durağa dönüşün çoğu (yana kıvrılan patika) sırtı dönük, yani geri geri yürüyordu. `yolcuYolu` artık yönü de döndürür (`geri`: önceki durağa dönüş); geri yürüyüşte yalnız açıkça yukarı çıkan parça dışında hep önden poz, vardığında da önden durur (dönem değişip söndüğünde de). Bu kayıtlıdır (`ilerleme.haritaYolcuOn`, yedekten doğrulanır): sekme, gece/gündüz değişince ve uygulama yeniden açılınca da önden durur; ileri gidince ya da hareket azaltmada yerine konunca yine sırtı dönük. İlk gönderimde sürüm artırılmadığı için (1.56.2 kaldı) service worker eski `harita.js`'i vermeye devam etti ve Emre önizlemede değişikliği göremedi ("bak hâlâ aynı"); 1.56.3. Ayrıca gezgin yalnız yatay hareket belirginse (|dx| > |dy|·0,35) aynalanır: aşağı inerken patikanın küçük kıvrımlarında sağa sola titriyordu. Uygulamada Rönesans'ta üç geri, üç ileri yürüyüş kare kare denetlendi.
  - Gece rengi (Emre: "neden karakter sarı oldu, eski haline getir"): renk İş 95'te değişmemişti (eski ve yeni gece pozlarının ortalama rengi aynı), gezgin büyüyünce göze battı. Gece pozu gündüzün sembollerle aynı sıcak fener tonuyla (`gece_sembol_tonu` 0.88/0.70/0.48) çarpılmasıydı; mor-mavi gecelerde sarı-turuncuya dönüyordu. Gezgine ayrı, hafif serin bir karartma (`YOLCU_GECE_TONU` 0.66/0.66/0.74): kendi renkleri kalır. Gece haritasının renklerine Lab uyumu da denendi, figür fazla maviye kaçtı. Orta Çağ ve Rönesans'ın serin ay ışığı tonu kaldı, semboller değişmedi. Dosya adına sürüm girdi (`gezgin-a-96-2_…`): önizlemede 96'lık dosyalar önbelleğe alınmıştı.
- İş 97 (Emre, Günün sanatçısı sayfasının altı: "bu alttaki kısmı değiştirelim, uygulamadaki diğer butonlara da bak, alternatifler ver"; tasarım tuvalinde dört seçenekten "A olsun"): iki düz düğme ("Bu sanatçıyı pekiştirmeye ekle", "Başka bir sanatçı") uygulamanın genel `.dugme`'siydi; uygulamanın kendi dili Atölye'nin yelpazeli "Turu başlat" kartı ve akım sayfasındaki "Bu dönemi pekiştir" kartı. Yeni kart Atölye'ninkinin dilinde: solda sanatçının üç eseri yelpaze (`eserKareleriDoldur`, Atölye'deki gibi), italik Bodoni "Pekiştirmeye ekle" ve "Atölye'deki tekrarlara girer", sağda yuvarlak "+"; kenar ve hafif dolgu o an gösterilen eserin renginden (`--vurgu-rgb`). Eklenince kart "✓ Pekiştirmede · Atölye'de tekrarlarında" kartına döner (eskiden düz yazı "Eklendi: …"), yelpaze desteye toplanır (yalnız ekleme anında, hareket azaltmada yok) ve kart Atölye'ye (`#/pekistir`) götürür. "Başka bir sanatçı" ince çizgili bir liste satırı (yeni `karistir` simgesi). Başlık telefon genişliğine göre küçülür (`clamp`), tek satırda kalır. Koyu ve sepya temada önce/sonra denetlendi. Seçilmeyenler: akım kartı dili (B), iki oyun kartı (C), sekme çubuğunun üstünde hep görünen şerit (D). v1.56.4.
- İş 98 (Emre, ekran görüntüleriyle: "bu semboller altındaki yuvarlak taşın merkezinde değil, kaymış görünüyor, tam ortasına koy"; "Orta Çağ'da boş bir yer var, o boş yer yerine yola koymuşsun"): durak noktaları (`data/harita.json` `duraklar`) iskeletten geliyordu, model meydanları biraz kaydırarak boyamış; sembol noktaya yerleştiği için meydanın köşesinde duruyordu (Modern 4, Post-Empresyonizm 1: ~10 pt). `scripts/harita/meydan_ortala.py` her meydanın merkezini resimden ölçer: noktanın çevresinde, çevresi boyunca taş kenarı en güçlü elips (renk bölütlemesi denendi, yol kolları merkezi yana çekiyordu). 37 durağın denetim görüntüsüne tek tek bakıldı: 26'sı ölçülen merkeze alındı (en çok ~14 pt); kenarı belirgin olmayan 5'i ve ölçümün binaya ya da yol lekesine kaydığı 5'i (Orta Çağ 3 yol kıvrımı, Rönesans 7 kemer, Barok II 2, Romantizm 4–5) yerinde kaldı; Empresyonizm 2 elle (yalnız yatay kayma). Orta Çağ 1 (Meryem ikonası) GPT'nin yolun üstüne açtığı genişlikten yolun sağındaki kol yolun sonundaki boş meydana (bazilikanın önü) taşındı. Patikalar (`patika_cikar.py`) yeni yerlerle yeniden çıkarıldı. Uygulamada 37 durağın ekran görüntüsüyle denetlendi. v1.56.5.
  - Emre önizlemede (ekran görüntüleriyle): Orta Çağ 1 "eski yerine koy" (yoldaki genişliğe döndü); Rönesans 1 "biraz daha sola", Rönesans 3 ve Klasisizm 1 "sol çapraza", Romantizm 2 "biraz daha sola". Kaymalar 10 pt'lik ızgarayla meydanın ortasına göre ölçüldü (3,9–9,4 pt), `meydan_ortala.py` ELLE'ye yazıldı; patikalar yeniden çıkarıldı. v1.56.6.
  - Emre: "Gotik'teki ilk durağı sağ alt çapraza koy": Orta Çağ 1 yoldaki genişliğin merkezine (0.475, 0.878; `ortacag_secim.json` yeni_meydanlar).
- İş 99 (Emre, ekran görüntüsüyle: dönem geçişindeki "yansıma efekti güzel ama seviyedeki taş aşağıda görünüyor, onu kaldır"): geçiş köprüsü üstteki dönemin alt kenarını, alttakinin üst kenarını aynalıyordu; kenara yakın meydanlar (en belirgini resmin en dibindeki Empresyonizm 1) yansımada da görünüyordu. `scripts/harita/yansima_hazirla.py` yansıma için ayrı kenar şeritleri üretir (`gorseller/harita/yansima_<dönem>_<alt|ust>_<tur>.webp`, ARA boyunda, yarı çözünürlükte, 32 dosya ~1,5 MB): meydanların yerine yanlarındaki boyalı alandan aynı biçimde bir parça konur (aday kaydırmalardan sınırı çevresine en iyi uyan, içinde belirgin nesne olmayan ve ortalama rengi çevresine yakın olan; kenarı yumuşak). Önce düz (biharmonik) doldurma denendi: yansımada leke gibi duruyordu. Rönesans 1 (yolların yuvarlak kavşağı, yansımada yol gibi), Orta Çağ 3 ve Rönesans 7 (meydan yok) dokunulmadı. `js/harita.js` `yansimaAdresi`; köprü (`gecisHtml`) bu şeritleri `background-size: 100% 100%` ile kullanır, yansımanın bulanıklığı ve maskeleri aynı. v1.56.7.
- İş 100 (Emre: Tuval'deki günün eseri "hem en kaliteli çözünürlükte hem en telefona uygun hem de en popüler eser olsun"; ardından "en popüler olmasına gerek yok, dediğim şeylere göre oranla, en iyisini seç"): `gununEseri` (js/ekranlar/ortak.js) önce çözünürlüğe, sonra en çok %30 kırpılanlar arasında en bilinene bakıyordu; dikey tabloların çoğu telefonda (oran ~0,46) %35–45 kırpıldığından sınıra giren olmuyor, en az kırpılan, çoğu zaman en az bilinen eser seçiliyordu (145 sanatçının 17'sinde en bilinen eser; Rembrandt'ta 0 dilde maddesi olan Emmaus). Uygulamada (390×844) bütün sanatçıların eserleri ölçülüp birkaç kural denendi: %45 sınırı en bilineni dayatıyordu; Emre'nin isteğiyle üç ölçüt birlikte puanlanır (`gununPuani`): çözünürlük (ağırlığı 2; en büyük kopya 1, 1280 px 0,55), ekrana oturuş (kırpılmayan 1, %60 kırpılan 0) ve bilinirlik (Wikidata dil sayısı, sanatçının en bilinenine oranla, logaritmik); başka seçenek varken %60'tan çok kırpılan seçilmez. Sonuç: seçilenin bilinirliği en bilinenin ortancada %46'sından %64'üne, kırpma ortancası %29'dan %33'e; 144 sanatçının hepsinde en büyük (4096 px) kopyalı eser (ekrana gelince keskin.js yükler). Leonardo'da Mona Lisa, Vermeer'de İnci Küpeli Kız, Munch'ta Çığlık, Gainsborough'da Mavi Çocuk; ekrana iyi oturanlar kalır (Klimt'te Judith I, David'de Napolyon, van Eyck'te Meryem'e Müjde). Uygulamadaki seçim denemeyle 144'ün 143'ünde aynı (Emil Nolde'nin uygun kaliteli eseri yok, eski yola düşer). v1.56.8.
- İş 100 düzeltme (Emre: "günün sanatçısını seçerken dikey olmasına daha çok oran verip tekrar yap, popülerliği azaltıp"): `gununPuani` ağırlıkları kalite 2, oturuş 1→2, bilinirlik 1→0,7. Bütün sanatçılar yeniden ölçüldü: kırpma ortancası %33'ten %30'a, bilinirlik ortancası %64'ten %50'ye (eski kuraldaki %46'nın biraz üstü); 45 sanatçıda seçilen eser %20'den az kırpılıyor. Leonardo'da yine Mona Lisa, Vermeer'de İnci Küpeli Kız; Munch'ta Çığlık yerine Madonna, Velázquez'de Çarmıha Gerilmiş İsa (ikisi de dikey, ekrana tam oturur). v1.56.9.
- İş 101a (Emre: "ismi farklı fakat kopya resimler var, onları teke indirelim, kalitelisini seç"): aynı tablo Wikidata'da birden çok öğe olarak (ya da müze kaydı + Commons) farklı adlarla geliyordu. `scripts/kopya_bul.py` her eserin ilk görselinin algısal özetini (pHash + dHash, 64 bit; yerel kopyadan, yoksa küçük boyu indirerek) çıkarır, aynı sanatçının eserlerini çift çift karşılaştırır (pHash ≤ 12 ve dHash ≤ 18), gözle bakılıp ayrı eser olduğu görülen çiftler `AYRI` listesine yazılır (Hogarth'ın Marriage à-la-Mode dizisi, Artemisia'nın benzer kompozisyonları). Kalan: önce görsel kalitesi (devasa > büyük yerel > yerel > müze > Commons), sonra bilinirlik. Sonuç `data/kopya_eserler.json`; uygulama (`kopyalariAyikla`, js/eserler.js) eser listesini kurarken silinecekleri çıkarır; silinen kurs eseriyse kurs bilgisi ve kurs başlığı kalana geçer, bilinirlik ikisinin büyüğü olur. Dosya yoksa hiçbir şey değişmez. İlk tarama: yerel kopyası olan (R2'dekilerle aynı) 1923 eser ve müze görselleri (Met, NGA, CMA, WikiArt; 1833) — 58 aday çiftin 8'i gözle ayrı eser çıktı (Simone Martini'nin aynı poliptiğin aziz panelleri ve Blake'in Songs of Innocence sayfaları önek kuralıyla `AYRI_ONEK`, Gainsborough'nun iki portresi, Arp'ın iki kolajı), 35 sanatçıda 50 kopya ayıklandı (Mantegna'nın Ölü İsa'sı, Dürer'in gravürlerinin ikinci baskıları, Bosch'un Zevk Bahçesi, Caillebotte'nin Yağmurlu Gün'ü, Seurat'nın Grande Jatte çalışması…). Wikimedia bulut adreslerini 429 ve "robot policy" ile sınırladığı için Commons'tan gelen ~3300 eser (ve küçük boyu 403 veren AIC) bu taramada yok (`--commons-yok`); betik bayraksız ev bağlantısında çalıştırılınca onları da tarar. Ayrıntı görselleri (aynı tablonun bir parçası) özetle yakalanmaz. v1.56.13.
- İş 101b (Emre: haritadaki sanatçıyla tanışmaya adın okunuşu; "ses butonunu yanına yaz ve okunuşunu da ver"): tanışma kartelinde adın altında sanatçı sayfasındaki `.isim-ek` satırı (`dinleEkle`, js/kunye.js): "Dinle" düğmesi ve yanında IPA okunuşu (Vikipedi'den; 187 sanatçının 131'inde). Ses ya da sentez yoksa yalnız IPA, IPA yoksa yalnız düğme.
- İş 100 ikinci düzeltme (Emre: "popülerliği daha da azalt, resmin dik ve kaliteli olması en önemli şey"; ardından "dik olmasını daha da arttır"): ağırlıklar kalite 2,5, oturuş 7, bilinirlik 0,2. Bilinirlik artık yalnız ekrana oturuşu ve kalitesi denk eserler arasında seçer. Ölçümle: kırpma ortalaması %26'dan %24'e, ortancası %30'dan %27'ye; 26 sanatçıda seçilen eser %10'dan az kırpılıyor (önce 22). Leonardo'da Mona Lisa yerine Benois Madonnası, Vermeer'de Açık Pencere Önünde Mektup Okuyan Kız, Monet'de Rouen Katedrali, van Eyck'te Kilisedeki Meryem. Oturuşun ağırlığını 7'nin üstüne çıkarmak seçimi değiştirmiyor. v1.56.10.
- İş 100 üçüncü düzeltme (Emre, Mac'te Titian'da yatay Uyuyan Venüs: "böyle çok yarım resim var, tamamen dik resimler arasından seçim yap"): kırpma pencerenin oranına göre ölçüldüğünden geniş pencerede yatay tablolar az kırpılıyor sayılıyordu (1000×1060'ta 9 sanatçıda yatay, 63'ünde neredeyse kare tablo). Artık (1) dikey tablosu olan sanatçıda yalnız dikey tablolar (en/boy ≤ 0,85) aday olur, (2) kırpma her zaman telefon ekranına (390×844) göre ölçülür: günün tablosu her cihazda aynı ve dikey (Titian'da Meryem'in Göğe Yükselişi). Yalnız bir sanatçının dikey tablosu yok; onda eski yol sürer. v1.56.11.
- İş 100 dördüncü düzeltme (Emre: "dik seçimlerinde de oranı yap, yüksek kalite en önemli, sonra popülerlik"): yalnız dikey adaylar kalır; aralarında kalite 4, bilinirlik 2, oturuş 1. 144 sanatçının 143'ünde en büyük kopyalı eser (önceki 2,5/7/0,2'de 131); 40'ında en bilinen eser (Leonardo'da Mona Lisa, Vermeer'de İnci Küpeli Kız, Munch'ta Çığlık, Gainsborough'da Mavi Çocuk, David'de Marat'nın Ölümü, Titian'da Meryem'in Göğe Yükselişi). v1.56.12.
- İş 102 (Emre: "geri kalan resimlerin de en büyük kalitede indirilmesini istiyorum, onları da R2'ye koyarız"): kovada 3142 dosya vardı (1731 eserin 1280'liği + 1411 en büyük kopya); uygulamanın 7494 eserinin ~5760'ı R2'de değildi. `gorsel_indir.py --hepsi` sanatçı başına 12 sınırı olmadan bütün eserleri indirir (WikiArt telifli olabileceğinden yine alınmaz; pekiştirmeye uygun olmayan ve çok düşük kaliteliler de alınmaz: ~5300 eser). `devasa_indir.py` zaten yerel_gorseller'deki her eseri işler. Tahmini boy ~25 GB: R2'nin ücretsiz 10 GB'ı aşılır (aşan GB ayda 0,015 $, ~0,25 $/ay); `r2_yukle.py` bunu yalnız `--10gb-ustu` ile yapar, 40 GB üstünü hiç yüklemez. GitHub Pages 1 GB sınırı için 1280'likler depodan çıkarıldı (`.gitignore`), hepsi R2'den gelir: `gorsel_kaynagi.json` `buyuk: true` (kendi alan adı mobil veride açılıyor; kovadaki 1731 kopyadan rastgele 150'si denendi, hepsi 200), `r2_yukle.py` bunu artık kendiliğinden yazar (`R2_BUYUK=0` ancak 1280'likler depoya geri konursa işe yarar). Mistral incelemesi (PR #136): kovadaki 1731 kopyanın hepsi denendi (200); R2'de olmayan görselde uygulama zaten Commons/müze adresine düşer (`data-yedek`); yeni eserler `yerel_gorseller.json`'a ancak `r2_yukle.py`'den sonra girer. e2e testleri R2 isteğini yerel kopyayla karşılar (ağa çıkmaz). v1.56.14.
- İş 102 düzeltme (Emre: "önceki yaptığımda hepsini 4096'ya çevirmişti yanlış betik yüzünden, onu da kontrol et"): `gorsel_indir.py` de `sips -Z` ile küçük görselleri 1280'e (ve 400'e) büyütüyordu (İş 58d'de devasa_indir.py'de düzeltilen hata). Artık özgün boy önce okunur, yalnız hedeften büyükse küçültülür; sonuç özgünden büyük çıkarsa atılır. Met'in web-large görselleri (~600 px) olduğu gibi kalır; en büyük kopya aşamasında Met'in özgün taraması iner. Sahte bir `sips` ile (küçüğü de büyüten) denendi. Ayrıca boşluklu müze adresleri kodlanır, geçersiz adres beklemeden atlanır (InvalidURL'de saatlerce yeniden deniyordu).
- İş 104 (Mistral ile Türkçe metin denetimi, ilk tur: akım bilgileri, akım özellikleri, tanıma notları, konu adları; talimat `scripts/metin_denetim/TALIMAT.md`): 10 bulgunun her biri dosyada denendi. Kabul: "heykelimsi" → "heykelsi" (dosyalarda 51'e 6 kullanılan biçim; eser notlarındaki biri de), "bedenleri çok daha heykeltraştır" → "heykelsidir" (sıfat olarak sanatçı adı yanlıştı), konu 18 "Aziz Petrus'un yeniden tasarımı" → "Aziz Petrus Bazilikası: Bramante ve Michelangelo" (başlık en çok 60 harf) (Mistral sorunu gördü ama düzeltmesi "yeniden inşası" yanlıştı: kursun başlığı "Redesign"). Ret: "göşe" ve "Müdje" dosyada yok (alıntı uydurulmuş); "Sevillalı Sucu" doğru (sucu = su satıcısı); Roger Fry'ın terimi 1910 sergisiyle kullanması doğru. Ayrıca "Meryem ürkek geri çekilir" → "ürkerek". v1.56.15.
- İş 103 sonuç (görsel denetimi için model seçimi): cevap anahtarı depoda olmayan iki sınav (`scripts/gorsel_denetim/sinav`, `sinav2`; bilerek eklenmiş kusurlar: siyah-beyaz/sepya, ayrıntı, kalın çerçeve, müze duvarı, eğik, bulanık/karanlık/parlama; ikincide ince kusurlar ve tuzaklar: zaten renksiz gravür/desen, sunak çerçevesi, ince çerçeve). Mistral (1. sınav): 16 kusurun 8'i, yanlış alarm 0; çerçeve ve salonu kaçırdı. Gemini (Argon): 1. sınavda 30/30; 2. sınavda kusurların biri hariç hepsi (kaçırdığı: parlak bulutlara karışan hafif parlama), tek "yanlış alarmı" aslında doğruydu: Masaccio'nun Carnesecchi Triptiği'ni (1923'te çalındı) "renksiz eser" sanmıştım, görsel renkli bir panonun eski siyah-beyaz fotoğrafı. Bu görsel `gorsel_kararlari.json`'a `kotu` olarak işlendi; önbellek yeniden üretilmeden de geçerli olsun diye `eserler_onbellek.json`'daki puanı 5 ve `pekistirme: false` yapıldı (onbellek.mjs'nin üreteceğiyle aynı). Yeni eserlerin görsel denetimi Gemini'yle yapılacak, ilk gerçek parti baştan sona kontrol edilecek. v1.56.16.
- İş 104, 2. tur (Mistral, biyografilerin ilk 75'i): 8 bulgu, bu kez alıntıların hepsi dosyada vardı. Kabul: Baldung'da "1534'te hazırladığı ağaç baskısı eseri için hazırladığı otoportrede" → "1534 tarihli ağaç baskısı otoportresinde"; Corot'da "19. Yüzyılın" → "19. yüzyılın". Mantegna'da "21. yüzyıla kadar kalan" doğruydu (eser bugün duruyor; Mistral'in "20. yüzyıl" önerisi yanlış) ama cümle "Günümüze ulaşan en iyi yapıtı" diye açıldı. Ret: "rakursi" Türkçe sanat yazınında yerleşik (Mistral da emin değildi); "Felemenk/Felemenkçe" → "Flaman" önerisi yanlış (Dürer'in gezdiği Felemenk = Aşağı Ülkeler; van der Weyden adı Felemenkçe; "Flaman'da" yer adı bile değil). v1.56.17.
- İş 104, 3. tur (Mistral, biyografilerin kalanı): 4 bulgu, hepsi dosyada var. Kabul: Cassatt "ailesini bildirdiğinde" → "ailesine", Renoir "Paris' in" → "Paris'in" (aynı hata Bosch'ta da vardı, o da düzeltildi), Seurat'da yersiz noktalı virgül. Ret: Moreau "oğlundaki yeteneği ilk o keşfetti" doğru Türkçe ("ilk kez" anlamı değiştirir). v1.56.18.
- İş 106 (Emre: "doğru/yanlış cevapta hafif titreşim, Ayarlar'dan aç/kapa"): `js/titresim.js`. iPhone'da Safari `navigator.vibrate`'i desteklemiyor; iOS 18'den beri anahtar biçimli onay kutusu (`<input type="checkbox" switch>`) değişince sistem hafif bir "tık" verir: görünmez bir anahtarın etiketine tıklanarak tetiklenir (resmî API değil; çalışmazsa sessizce hiçbir şey olmaz). Android'de `navigator.vibrate`. Doğru: tek tık; yanlış ve "Bilmiyorum": iki tık (110 ms arayla). Sanatçı ve akım sorusunun cevabında (`sanatciCevapla`, `akimCevapla`). Ayarlar'da "Titreşim" anahtarı (varsayılan açık; açınca bir kez titrer ki hissedilip hissedilmediği hemen anlaşılsın); `ilerlemeDogrula` ayarı korur. Dinamik uygulama simgesi fikri yapılmadı: iOS ana ekran simgesini eklendiği anda kopyalar, web uygulaması sonradan değiştiremez (yalnız rozet). v1.57.0.
- Service worker düzeltmesi: her sayfa isteğine (navigate) uygulama kabuğu (index.html) dönüyordu; sitedeki başka bir sayfa (ör. `deneme/titresim.html`) açılınca uygulama o klasörde başlayıp göreli yolları bulamıyor, "Yükleniyor…"da kalıyordu. Artık yalnız kapsamın kökü ve `index.html` kabuktan; diğer sayfalar ağdan (ağ yoksa kabuk). `deneme/titresim.html`: iPhone'da titreşimin hangi yolla çalıştığını bulmak için deneme sayfası (İş 106). v1.57.1.
- İş 106 düzeltme (Emre, iPhone: "titreşim tuşuna bastığımda açılmıyor"): Ayarlar'daki anahtar açılınca deneme için `titret` çağrılıyordu; iPhone'da gizli anahtara kodla tıklamak bastığın anahtarı geri çeviriyor olmalı (Chromium'da sorun yok, iPhone'da denenemedi). Anahtarın değişme olayında artık titretilmez; yanında ayrı "Titreşimi dene" düğmesi. v1.57.2.
- İş 106 asıl neden: dokunuş koruması (`js/dokunus.js`, İş 73) her tıklamayı "son tıklama" diye kaydediyor, dokunuştan 180 ms sonra o öğeye tıklama gelmediyse kendisi tıklıyordu. Titreşim için kodla tıklanan gizli anahtar son tıklama olarak yazılınca asıl düğme/anahtar ikinci kez tıklanıyordu: Ayarlar'daki anahtar geri kapanıyordu. Gizli anahtar `data-titresim-gizli` ile işaretli, dokunuş koruması onu saymaz. Dokunmatik e2e testi: düzeltmesiz 2 tıklama, düzeltmeyle 1. v1.57.3.
- İş 107 (bütün eserlerin 1280'likleri R2'ye çıktıktan sonra ikinci tam kopya taraması, `scripts/kopya_bul.py --commons-yok --yaz`): 100 aday çift çıktı, 50'si yeni. Gözle bakılınca 5'i ayrı eser: Anguissola'nın aynı adlı iki ayrı otoportresi, Artemisia'nın "Pişman Magdalena" ile "Melankoli olarak Magdalena"sı, Kauffman'ın "Abelard ile Heloise'in ayrılışı" ile "Jüpiter ve Kallisto"su, Cassatt'ın "Yalınayak Çocuk" ile "Çocuğunu tutan Berthe"si, Valentin'in "Müzisyenler ve Askerler" ile "Müzikli Topluluk"u. Bunlar `AYRI` listesine eklendi; kalan 95 çift (55 sanatçı) `data/kopya_eserler.json`'da, her çiftin daha kaliteli kopyası kalıyor. Sürüm 1.57.4.
- İş 107, görsel denetimi: R2'ye yeni çıkan eserler için Gemini partileri üretildi (`parti_uret.py --yeni 52a65dd`: o committe zaten yerel olan 1731 görsel, `gorsel_kararlari.json`'da kararı olan Commons dosyaları ve kopya diye ayıklanan eserler atlanır): 5265 eser, 106 parti (`parti_001`–`parti_106`). Gemini yalnız `sonuc_NNN.json` yazar; ilk parti tamamen, sonrakiler örneklenerek kontrol edilip `gorsel_kararlari.json`'a işlenecek.
- İş 106, iPhone sonucu (Emre, ana ekran uygulaması, iOS 27): titreşim çalışmıyor. Kodla tıklanan gizli anahtarın hiçbir biçimi titretmiyor; yalnız parmakla değiştirilen anahtar titretiyor. Deneme sayfasına parmağın doğrudan değdiği üç yöntem eklendi (6: düğme biçimli etiketin içinde saydam anahtar, 7: aynısı display:none, 8: düğmenin üstünü kaplayan saydam anahtar). Biri titrerse cevap düğmeleri o biçime çevrilecek (doğru/yanlış ayrımı olmadan, dokununca tek tık); hiçbiri titremezse özellik kaldırılacak.
- İş 106, iPhone çözümü (Emre deneme sayfasında: 6, 7 ve 8'in üçü de titredi, yani parmağın değdiği etiketin içindeki gizli anahtar titretiyor): cevap seçeneklerine, "Bilmiyorum"a ve Ayarlar'daki "Titreşimi dene"ye düğmeyi tamamen kaplayan bir etiket kondu, içinde `display:none` anahtar (`js/titresim.js` `TIK`, yöntem 7). Belgedeki yakalama dinleyicisi (`tikleriKur`, `js/dokunus.js` kurar) etiketin ve anahtarın tıklamalarını uygulamaya ulaştırmaz, anahtar çevrildikten sonraki turda düğmenin kendisine tıklar: bütün işleyiciler eskisi gibi düğmenin tıklamasını görür, düğme anahtarın tıklaması bitmeden yeniden çizilmez. Tarayıcı anahtara tıklamazsa 60 ms sonra düğme yine tıklanır (cevap kaybolmaz). Klavyeyle (Enter) basılan düğme doğrudan işlenir. Etiket yalnız `navigator.vibrate` olmayan tarayıcıda (iPhone) çizilir; Android ve testlerdeki Chromium cevabı gecikmeden işler (CI: düğmeye tıklayıp hemen skoru okuyan test, gecikmeli işlemede kırılıyordu). Bedeli: iPhone'da doğru/yanlış ayrımı yok, tık parmağın değdiği anda gelir. Titreşim kapalıyken etiket hiç çizilmez. Eski kodla tıklanan gizli anahtar (`iosTik`) kaldırıldı; Android'de `navigator.vibrate` (doğruda bir, yanlışta iki darbe) sürüyor. Sürüm 1.58.0.
- İş 107, Gemini görsel denetiminin ilk 5 partisi (250 eser): Gemini 229 uygun, 20 kötü (siyah-beyaz, ayrıntı, müze salonu, eğik, bulanık), 1 çıkar (Ambrogio Lorenzetti'nin boyalı vergi defteri kapağı) dedi. Claude ilk partinin 50 görselinin hepsine, diğer partilerden uygun bulunmayan ya da emin olunmayan 17 görsele ve "uygun" denenlerden rastgele 48'ine baktı: 115 görselde 2 farklı karar (`isle.py` `DUZELTME`): Gentile'nin "Madonna, Fragment"ı ayrıntı değil, eserin kendisi bir parça (uygun); Simone Martini'nin Avignon sinopyası çok karanlık (kötü). Kararlar `scripts/gorsel_denetim/isle.py` ile `gorsel_kararlari.json`'a ve doğrudan `eserler_onbellek.json`'a işlenir (yeniden çalıştırmak bir şey değiştirmez). Müze görselleri için de karar verilebilsin diye karar anahtarı genişletildi (`birlestir.mjs` `kararAnahtari`: Commons'ta küçük harf dosya adı, müzede "kaynak:adres"). Sonraki partiler aynı yolla, örneklenerek işlenecek.
- İş 107, Gemini görsel denetimi 6–16. partiler (550 eser): 531 uygun, 19 kötü (6 kalın çerçeve, 5 siyah-beyaz, 3 bulanık, 3 ayrıntı, 2 salon). Claude kötü ya da "emin değil" denen 28 görselin hepsine ve uygun denenlerden rastgele 96'sına baktı: farklı karar yok. Gemini 7. partiden sonra `karar` alanını `durum` diye yazdı; `isle.py` ikisini de kabul ediyor, TALIMAT.md'ye alan adları açıkça yazıldı. Sürüm 1.58.1 (veri yenilensin diye).
- İş 107, Gemini görsel denetimi 17–29. partiler (650 eser): 620 uygun, 28 kötü (9 siyah-beyaz, 7 kalın çerçeve, 5 salon, 4 bulanık, 2 eğik, 1 ayrıntı), 2 çıkar: Leonardo'ya bağlanan satranç el yazması sayfası (belge) ve "Suların ve Karaların Ayrılması" diye bağlanan ama Âdem'in Yaratılışı bölgesini gösteren Sistina fotoğrafı (yanlış sahne; doğru cevap başka sahne olurdu). Claude 31 kötü/emin olmayanın hepsine ve 96 rastgele uygun görsele baktı: 2 farklı karar (Tintoretto'nun yaldızlı tavan çerçevesindeki oval "St. Roch in Glory" kötü/çerçeve; Veronese'nin Cleveland'daki Müjde'si ince çerçeveli, uygun). Sürüm 1.58.2.
- Emre (İş 107): "direkt yayınla gemini şeylerini bana sorma" — Gemini görsel denetimi sonuçları, Claude'un kontrolünden ve testlerden (birim, Playwright, CI) geçince sorulmadan birleştirilip yayınlanır.
- İş 107, Gemini görsel denetimi 30–32. partiler (150 eser; Gemini'nin hakkı burada bitti): 149 uygun, 1 kötü (salon). Oran öncekilerden çok düşük olduğu için Claude 150 görselin hepsine baktı: partiler gerçekten temiz (Caravaggio, Artemisia, La Tour, Velázquez; iyi müze fotoğrafları). 1 farklı karar: Artemisia'nın "Judith and Maidservant"ı kalın yaldızlı çerçeve ve duvarla çekilmiş (kötü/çerçeve). Sürüm 1.58.3.
- İş 107, Gemini görsel denetimi 33–41. partiler (450 eser): 446 uygun, 4 kötü: Rubens'in Marie de' Medici döngüsü için Louvre salonunun fotoğrafı (salon), Jan Steen "Sigara içen kadınlar"ın siyah-beyaz fotoğrafı, Rigaud'nun Saint-Simon portresi (kalın yaldız oval çerçeve ve duvar; Gemini "emin değil") ve Poussin'in Dört Mevsim'i (dört tablo ile bir desenin kolajı; "emin değil"). Claude dördüne de baktı ve katıldı; uygun denenlerden rastgele 90'ına da baktı: farklı karar yok (soluk görünen Poussin "Son Yağlama" lavi desenini ve Aynalı Galeri'nin biçimli tavan panosunu yakından denetledi, ikisi de eserin kendisi). Onay sorulmadı (Emre'nin yukarıdaki talimatı). v1.61.3.
- İş 107, Gemini görsel denetimi 42–61, 64, 67, 68, 70, 73, 76, 79, 82, 85, 88. partiler (30 parti, 1500 eser; Emre bu kez Antigravity'deki Gemini ile yaptı, atlanan 35 parti sonraya): 1464 uygun, 33 kötü, 3 çıkar (Ca' Dolfin tavan şeması, Greuze'ün kartvizit baskısı, "Benjamin West Otoportre" diye bağlanmış bir bahçe manzarası). Claude kötü/çıkar ya da "emin değil" denen 41 görselin hepsine ve uygunlardan rastgele 120'sine baktı. Farklı karar 6: ince çerçeveli dört tablo uygun (Claude Lorrain liman, West "Wolfe'un Ölümü", Vigée Le Brun Kontes Kagenek, Fuseli Bir Hanımın Portresi; Veronese örneği gibi), Monet'nin parçalanmış "Kırda Öğle Yemeği"nin sol parçası uygun (eserin bugünkü hâli; Gentile örneği gibi), Boucher'nin Cleveland kaydı kötü (iki ayrı tablo üst üste; Poussin kolajı gibi). Morisot'nun geniş kâğıt kenarlı kuru kazıma baskıları (resim sayfanın küçük bir kısmı) Gemini'nin dediği gibi kötü kaldı. Onay sorulmadı. v1.63.1.
- İş 107, görsel denetiminin son 35 partisi (062, 063, 065, 066, 069, 071, 072, 074, 075, 077, 078, 080, 081, 083, 084, 086, 087, 089–106; 1715 eser; Emre Antigravity'de Gemini Flash ile yaptı): 1600 uygun, 108 kötü, 7 çıkar (başlık sayfası, imza kartı, albüm yazı sayfası, bina ve atölye fotoğrafı, boyalı tef, afiş). Claude kötü/çıkar ya da "emin değil" denen 116 görselin hepsine baktı; Flash "bulanık" ve "çerçeve" demeye eğilimli: 15 karar uygun yapıldı (net görünen 7 "bulanık", Whistler'ın karanlık gece tablosu, düz görünen Signac "eğik", ince çerçeveli 4 tablo, çerçevesiz bir Kandinsky deseni, kemerli biçimi kendinden olan Ribera Musa'sı). Munch, Morisot gibi geniş kâğıt kenarlı baskılar öncekiler gibi kötü kaldı. Böylece 106 partinin (5265 görsel) hepsi denetlendi: 195 kötü (galeride sona, soru olmaz), 13 çıkar. Onay sorulmadı. v1.63.2.
- İş 105 (Emre'nin iki fikri): **Bölüm turu** (`#/pekistir/bolum`, "Bu eser hangi bölümde?") ve **Konu turu** (`#/pekistir/ikonografi`, "Bu eserin konusu ne?"). Sanatçı turlarının oturumu (pekistir.js, 1700+ satır; tanışma, ters soru, seviye, yarım oturum) bu iki farklı soru türüne sıkıştırılmadı: ayrı ve sade bir akış (`js/ekranlar/soruTurlari.js`, mantık `js/soruTurlari.js`), aynı Leitner kutuları (`cevapla`), aynı "yanlışsa 3–5 kart sonra yine" kuyruğu (`Oturum`) ve aynı görünüm sınıfları. Bölüm turu: açık sanatçının bir eseri, sanatçı → kurs konusu → kurs bölümü (`konular.json` `bolum`); şıklar en yakın komşu bölümler; skor `skorlar[id].bolumKart` (haritanın `bolumler` kaydıyla çakışmaz; harita adresi `#/pekistir/bolum/<id>/<seviye>` da çakışmaz). Cevapta bölüm adı + bölüm sanatçılarının etkin yıllarından yüzyıl aralığı. Konu turu: `ikonografi.json`'daki eser → konu bağlantıları, yalnız açık sanatçıların eserleri; şıklar aynı türden konular (yetmezse diğer türler); skor `skorlarKonu[konuId]`; cevapta konu adı, özet, açılır hikâye ve konu sayfası. Kart sırası: vadesi gelen ve zayıf önce, sonra yeni, sonra en uzun süredir görülmeyen; günlük kart sayısı kadar. Yarım kalan tur bu iki türde saklanmaz (kısa turlar). `ilerlemeDogrula` iki yeni skoru da korur (yedek/geri yükleme). İlk yazıldığında (2026-11-02) Emre ayrı bir sekmede yapacağını söyleyince geri alınmıştı; 2026-11-03'te Emre isteyince geri getirildi, cevap düğmelerine iPhone titreşimi (İş 106 `tik`/`titret`) eklendi. v1.59.0.
- İş 108 (Emre, Konu turunun cevap yaprağı için: "bu kısımdaki butonları değiştirmemişiz", "tuşların tasarımını değiştir, çok sıradan, animasyon falan olsun"): Konu/Bölüm turunun yaprağı ana Pekiştir'inkiyle aynı düzene geçti: tablonun paleti (renk şeridi ve düğme rengi), sığmayan özette "Devamı ↓", kaynak satırında "Bu görsel hatalı mı?" menüsü, "Konu sayfası" ve "Hikâyesi" bağlantı satırı olarak (hikâye açılınca kendi içinde kayar, yaprak ekranı doldurmaz), altta iki düğme. Cevap yaprağının düğmeleri (ana Pekiştir dahil) yeniden tasarlandı: yaprak açılınca sırayla yükselerek belirir; ana düğme resmin renginde degrade, üstünden ara ara ışık geçer, sağdaki yuvarlakta ok kıpırdar (bitişte ✓); basınca yaylanarak çöker, ok ileri kayar; "Sanatçı" ince çerçeveli, resmin renginde hafif dolgulu. Hareket azaltma tercihinde animasyonlar kapalı (`ortak.js` `yaprakDugmeYazisi`, css "İş 108").
- İş 109 (Emre: "bütün resimlerin konusunu belirlememiştik ya"; etiketleri "her türlü kullanırız daha sonra"): ikonografi.json'da konusu olmayan 5464 eserin başlığı (sanatçı ve yılıyla) Claude tarafından tek tek okunup etiketlendi; portre/manzara gibi açık başlıklar önce kuralla tahmin edildi, hepsi gözden geçirildi. Sonuç `data/eser_konulari.json` (7451 eser; her eserin türü `t`: portre, otoportre, manzara, deniz, şehir ve mimari, iç mekân, natürmort, gündelik hayat, nü, hayvan, alegori ve simge, soyut, düş ve fantastik, etüt ve eskiz, dini konu, mitoloji, tarih, edebiyat; konusu `k` = ikonografi.json konusu ya da `a` = konu sayfası henüz olmayan konunun Türkçe adı). Dağılım: 1047 portre, 859 gündelik hayat, 579 manzara…; 164 eser mevcut konulara bağlandı (ikonografi.json'a yılına göre eklendi, Konu turunda ve konu sayfalarında görünür; Ester sahneleri mevcut konuya katıldı); 1364 eser konu sayfası olmayan 562 konuda (221'i en az 2 eserde: Kıyamet, Ölüm Dansı, Fuji Dağı'nın Otuz Altı Görünümü, Shakespeare…). Kaynak: `scripts/konu_etiket/` (etiketler.json, tr_adlar.tsv, uret.py). Yeni konuların hikâye sayfaları ayrı iş.
- İş 110 (Emre: "hikaye sayfalarını da yaz ve yazmadan önce aynı konular varsa açılmış onları da kontrol edip birleştir"): İş 109'da konu sayfası olmayan, en az 2 eserde geçen konular önce birleştirildi (`scripts/konu_etiket/birlestirme.json`): `mevcut` — zaten sayfası olan hikâyeye katılanlar (Isaac and Rebecca → Kuyu Başında Rebeka, Bacchanal → Bacchus, Vaftizci Yahya'nın başının kesilmesi → Salome, Havva'nın yaratılışı → Âdem ile Havva, Polyphemos → Galatea, Musalar → Apollon ve Musalar, Mısır'ın belaları → Musa, Brutus, Ester…); `ayni` — aynı yeni konunun farklı adları tek sayfada (Hektor ile Andromakhe, Akhilleus'un Öfkesi, Patroklos'un cenazesi, Agamemnon'un elçileri → İlyada; Titanlar → Devlerin Düşüşü; Oresteia → Orestes; Darius'un ailesi → Büyük İskender'in Öyküsü; Endor cadısı → Saul…); `sayfasiz` — hikâyesi olmayan diziler ve temalar (Fuji'nin Otuz Altı Görünümü, Nilüferler, Oryantalizm…) tür olarak kaldı. Kalan 148 konunun hikâye sayfası Claude tarafından yazıldı (`yeni_konular_01…13.json`: Türkçe ad, özet, kaynak, 3 paragraf hikâye, 3 tanıma işareti; eser listesine bakılarak, eserlerdeki sahneler anlatılacak biçimde). İki farklı kişiyi kapsayan ad tek sayfada ikisini de anlatır (Zenobia: Palmira kraliçesi ve Ermeni kraliçesi). `uret.py` bu dosyaları ikonografi.json'a ekler (eserler yıl sırasıyla), eser_konulari.json'da `a` yerine `k` yazar; ikinci çalıştırma bir şey değiştirmez. Sonuç: konu 223 → 371, ikonografi.json'a 625 eser eklendi; eser_konulari'nda konu sayfalı eser 2800, sayfasız konulu eser 732. Turner'ın Kartaca'yı Kuran Dido'su `k:dido`'ya düzeltildi. v1.60.0.
- İş 111 (Emre: "haritadaki gizli resimler var ya onlara tıklayınca yazı çıkıyor ya biz ordaki her resmin hikayesini yazalım bir de tıklayınca resmin kendisi de çıksın"): haritadaki 40 saklı motifin her birine Claude üç paragraflık hikâye yazdı (ısmarlanışı ve bağlamı; resimde neye bakmalı; sonrası ve bugün nerede). Kaynak `scripts/harita/motif_hikayeleri_1.json` ve `_2.json`, `scripts/harita/motif_hikayeleri.py` bunları `data/harita_motifler.json`'a yazar ve her motifi uygulamadaki eserine bağlar (sanatçı + QID ya da "sanatçı|başlık"; bulunamazsa durur). `data/harita.json` (uygulama_hazirla.py çıktısı, resimler Emre'nin Mac'inde) değiştirilmedi: motif kutuları ve kısa künye orada kalır. Motif penceresinin başında eser, durak penceresinin kapağıyla aynı galeri duvarında (spot ışığı, yaldız çerçeve, künye) asılı; dokununca tam ekran görüntüleyici (büyütme, kaynak, koleksiyona ekleme). 38 motifin eseri uygulamada var; Duchamp'ın Bisiklet Tekerleği ile Picasso'nun Üç Müzisyen'i uygulamada olmadığından yalnız hikâye. Kopya ayıklaması yüzünden iki motif silinen kopyaya bağlıydı (Dante resmi, Turner'ın yangını), kalan kayda bağlandı; e2e testinde her motif penceresinin resmi denetlendi. Uzun hikâyeler harita açılınca arka planda yüklenir, dokunulduğunda hazırdır; yüklenmemişse önce kısa pencere açılır, gelince yerine geçer. v1.61.0.
- İş 112 (Emre: "Duchamp ile Picasso'nun eserlerini de ekleyelim"): haritadaki iki saklı motifin eseri uygulamada yoktu. WikiArt'ın otomatik seçimi (bkz. WikiArt bölümü: sanatçı başına 40 eser, yalnız resim, `readymade` başlıkları çıkarılır) Bisiklet Tekerleği'ni hazır nesne olduğu için, Üç Müzisyen'i (WikiArt adı "Musicians with masks", 1921, MoMA sürümü) 40 eserlik seçime girmediği için almamıştı. `data/wikiart.json`'a üst düzeyde `elle` listesi eklendi ({sanatçıId: [{baslik, yil, sayfa, gorsel, pekistirme?}]}); `wikiartiUygula` bunları otomatik WikiArt eserlerinden sonra ekler (`elleEkle`: eser sınırına takılmaz, aynı eser varsa görsel ona katılır, yeniden uygulamak bir şey değiştirmez); `wikiart.mjs` dosyanın üst düzeyini koruduğu için yeniden çalışınca kaybolmaz. Bisiklet Tekerleği resim olmadığı için `pekistirme: false`: sanatçı sayfasında ve haritada görünür, soru olmaz. Görseller WikiArt sayfalarından alındı (Bisiklet Tekerleği 571×794 özgün, Üç Müzisyen HalfHD 875×800) ve gözle denetlendi. Türkçe adlar (eser_adlari_tr), konu etiketleri (Üç Müzisyen → Commedia dell'arte sayfası, Bisiklet Tekerleği → diğer) ve motif bağlantıları eklendi; artık 40 motifin hepsinde eser var. Telif: öteki 20. yüzyıl WikiArt görselleriyle aynı (kişisel çalışma, depoda görsel yok, yalnız bağlantı). v1.61.1.
- İş 113 (Emre, iPhone ekran görüntüsüyle: "çarpıya tıklayınca çıkmıyor"): saklı motif penceresinin çarpısı pencereyi kapatmıyordu. Neden: İş 111'de açık motifi izlemek için pencere kutusuna `data-motif` yazılmıştı; haritanın tıklama işleyicisi çarpıdan önce `closest('[data-motif]')`'e baktığından pencerenin içindeki her dokunuş (çarpı dahil) motife dokunuş sayılıp pencereyi yeniden açıyordu. İşaretin adı `data-acik-motif` oldu. Testlerde pencere Escape ile kapatıldığı için yakalanmamıştı; e2e'ye uzun hikâye ve eser yüklendikten sonra çarpıyla kapatma eklendi (düzeltmesiz başarısız, düzeltmeyle geçiyor). v1.61.2.
- İş 114 (Emre, iPhone: "bu sayfayı aşağı indirince kapanacak şekilde ayarla çünkü aşağı kaydırmada haritayı kaydırıyor"): harita penceresi (durak ve saklı motif) alttan açılan bir yaprak gibi davranır (`js/surukleKapat.js`). İçerik en üstteyken aşağı çekiş pencereyi parmakla indirir; 90 pt'den fazla çekilince ya da hızlı fırlatılınca (>0,5 pt/ms, en az 24 pt) kapanır, yoksa geri yaylanır. İçerik kaydırılabiliyorsa önce içerik kayar; ucuna gelince sayfa (harita) kaymaz (`touchmove` `preventDefault`, ayrıca `overscroll-behavior: contain`). Tıklamalar ve klavye (Escape) eskisi gibi. Test: birim (karar işlevleri), dokunmatik e2e (CDP ile gerçek sürükleme: az çekiş geri gelir, uzun çekiş kapatır, ikisinde de harita kaymaz; düzeltmesiz başarısız). v1.62.0.
- İş 115 (Emre, Mistral'in dokuz teknik önerisini gösterdi: "incele mantıklı olan varsa uygulayalım"). Kodla karşılaştırıldı:
  - **Uygulandı — yerel hata günlüğü** (`js/hataGunlugu.js`): yakalanmayan hatalar ve reddedilen sözler `localStorage`'a (`sanat-atlasi:hatalar`, son 30; art arda aynı hata sayılır) yazılır; Ayarlar'da "Hata günlüğü" (kopyala/temizle). Hiçbir yere gönderilmez. Resim yükleme hataları sayılmaz (uygulama yedeğe geçiyor). `app.js`'in ilk içe aktarımı olduğu için öteki modüllerin yüklenme hataları da yakalanır. Neden: iPhone'a özgü sorunlar (titreşim, dokunuş, pencere çarpısı) konsol olmadan bulunamıyordu. Normal gezintide (8 ekran) hiç kayıt düşmedi.
  - **Zaten var:** ikonografi.json ve biyografiler.json zaten tembel yükleniyor (konular açılıştan 1,5 sn sonra, biyografiler ekranında); SW katmanlı (kabuk önce paket, resimler sınırlı LRU önbellek); IndexedDB sürümlü (`js/idb.js` `DB_SURUM`, `onupgradeneeded`); e2e testleri ağı fikstürlerle yanıtlıyor (`context.route`); geliştirici modu var.
  - **Yapılmadı:** AVIF'e geçiş (görseller Commons/müze/R2'den; R2 kopyaları Emre'nin Mac'indeki indirme bitince ayrıca düşünülür), CSS'i ekranlara bölmek (14 bin satır ama SW önbelleğinden bir kez yükleniyor; bölmek ekran geçişlerinde gecikme ve bakım yükü getirir), Lighthouse CI bütçesi (kişisel uygulama; CI süresini uzatır, ölçüm GitHub sunucusunda iPhone'u yansıtmaz), sıradaki bölümün görsellerini önceden yüklemek ("Görselleri çevrimdışı indir" zaten var; kendiliğinden indirmek telefonun verisini harcar). v1.63.0.
- İş 116 (Emre: "uygulamayı nasıl daha hızlı çalışır hale getirebiliriz, sayfalar ilk yüklendiğinde daha hızlı açılsın"). Önce ölçüldü (Chromium, 390×844, önbellek dolu, işlemci 4 kat yavaşlatılmış ve normal):
  - Açılış: normalde ~200 ms'de, 4 kat yavaşta ~700–830 ms'de ilk ekran hazır. Ana iş parçacığının toplam işi ~170 ms (stil 31, yerleşim 12, boya 11 ms; en ağır JS işlevi 15 ms); JSON ayrıştırma 2 MB'lık önbellek için 35 ms (4 kat yavaşta). Uygulamanın kendi kodu darboğaz değil.
  - **Denenip geri alınanlar** (ölçülebilir kazanç yok): bütün modüller için `<link rel="modulepreload">` (hazır olma süresi değişmedi, ilk boya ~90'dan ~280 ms'ye gecikti) ve açılış verisini index.html'de erkenden istemek (fark gürültü içinde, ±100 ms).
  - **Yapılanlar:** (1) Harita "buradasın"da açılır ama eskiden hep en alttaki iki dönem resmi (Orta Çağ, Rönesans; her biri ~550 KB) hemen iniyordu; artık odaktaki dönem `fetchpriority="high"` ve iki komşusu hemen, öbürleri kaydırınca (`js/harita.js` `resimYukleme`). İlerlemiş kullanıcıda haritanın ilk açılışında ~1,1 MB daha az. (2) Tam ekran büyük kopyaların sunucusuna (`gorsel.noracloud.ai`, R2) `preconnect`: ilk büyük resimde DNS + TLS beklenmez.
  - Hissedilen yavaşlığın asıl kaynağı resimlerin ilk kez internetten inmesi: ızgara küçükleri uygulamanın kendi adresinden (GitHub Pages, ~41 KB), bir kez görülünce telefonda saklanıyor. Ayarlar'daki "Görselleri çevrimdışı indir" ile hepsi önceden inebilir. v1.63.0 (İş 115 ile aynı sürüm).
- İş 117 (Emre, uygulamadan bildirdiği 37 görsel: "bunlar kaldırılacak resimler, bunları direkt gösterme, ben seçtim"): hepsi "cikar". Kararlar `scripts/gorsel_denetim/emre_kararlari.json`'da; `isle.py` bunları Gemini'nin kararlarından sonra uygular (önce Gemini'nin "kotu" kararı 13'ünün üstüne yazıyordu). Önbellekten 37 görsel atıldı, 31 eser tamamen düştü (Ambrogio Lorenzetti'nin Siena freskleri ve fotoğrafları, Cimabue'nin Assisi freskleri, Gentile'nin Palazzo Trinci salonları, Piero'nun Arezzo döngüsünün genel görünüşleri, Perugino'nun Fuligno Son Akşam Yemeği ve San Pietro poliptiği…). Perugino'nun kurs eseri "Christ Giving the Keys to Saint Peter" (Sistina'nın panoramio fotoğrafı) da düştü: Emre seçti; sanatçının Wikidata eserleri kalıyor. Masaccio'nun kurs eseri "Trinity with Donors"un bildirilen görseli atıldı, öbür görseli kalıyor. Önbellek 30 günü geçince uygulama canlı Wikidata eserlerini ekliyor: kaldırılanlar oradan geri gelmesin diye `isle.py` bütün "cikar" anahtarlarını `data/cikarilan_gorseller.json`'a da yazar (65), `js/eserler.js` `cikarilanlariAyikla` her yoldan gelen listeye uygular (sw kabuğunda). Başka verilerdeki (eser adları, konular, notlar) eski kayıtlar zararsız: eser listede yoksa kullanılmaz.
- İş 118 (README "büyük indirmeden sonra" 6. adım, Emre: "bekleyen adımlara geç"):
  - Kopya eser taraması bütün eserlerle yeniden (`kopya_bul.py --commons-yok`): 96 çift, 1 yeni: Ribera'nın "Aziz Jerome ve Kıyamet Borusu" gravürünün Cleveland ve AIC baskıları (aynı gravür; AIC'deki kalır).
  - Küçük 1280'likler: R2'deki 7028 1280'liğin başı okunarak ölçüldü: 2648'i 1216 px'ten küçük (çoğu 600–1000 px; Met web-large, küçük Commons küçük resmi), 1560'ının en büyük kopyası var. `scripts/b_yenile.py` (Mac, sips) bunları en büyük kopyadan 1280'e küçültür (asla büyütmez), adları `data/b_yenilenen.json`'a yazar; `r2_yukle.py` sürüm ekli adla (`b/<ad>-<md5>.jpg`) yükler ve `gorsel_kaynagi.json`'a `b_surumler` yazar (eski adres önbellekte "hiç değişmez"); `js/gorsel.js` 1280 adresini buradan kurar, `ustKopya` sürümlü adresi de tanır. Emre çalıştırınca devreye girer; o zamana dek değişen bir şey yok.
  - Müze kopyasını her durumda tercih etme: henüz yapılmadı (sıradaki).
Sürüm 1.63.3.
- İş 119 (README 6. adım, "müze kopyasını her durumda tercih et"): bütün eserlerin (5211, QID'li ve yerel kopyalı) Wikidata kayıtlarından müze numaraları toplandı. En büyük kopyası Commons'tan olup açık erişim müze kaydı da olan 191 eser vardı; YCBA'nın 11'i çıkarıldı (Wikidata'daki P4738 eski katalog numarası, Yale IIIF manifest numarasıyla eşleşmiyor: 404; tahmin yok), Getty (50) ve Walters (6) buradan doğrulanamadı (sertifika hatası, 403) ve Getty'nin açık görselleri zaten Commons'ta tam boyda: alınmadı. Kalan 180 eser `data/muze_numaralari.json`'da. `scripts/muze_tercih.py` (Mac): `devasa_indir.py`'nin müze adaylarını (Met, AIC, NGA, Cleveland) ve yeni Rijksmuseum (envanter → Linked Art → `iiif.micr.io`; buradan uçtan uca denendi) ile Yale University Art Gallery (P8583 → IIIF manifesti, CC0) adaylarını kullanır. Güvenceler: oran en çok %3 farklı (Commons'ta küçük kopya için %8'di; burada iyi bir kopyanın yerine geçiyor), uzun kenar ≥ 2000 px ve elimizdekinin ≥ %75'i, Rijksmuseum/Yale'de sanatçı 1955'ten önce ölmüş. Değişen en büyük kopyanın eskisi `gorseller_devasa/.commons/`'ta saklanır, 1280'liği ondan yeniden üretilir; `data/muze_tercih.json` adları `r2_yukle.py`'de sürüm ekli adla yüklenir. Buradan indirmeden denendi: Met, Rijksmuseum, Yale, Cleveland ve AIC'de 115 eserin 81'inde açık görsel bulundu (NGA tablosu Mac'te). Uygulama: altyazıda "Rijksmuseum", "Yale University Art Gallery".
- İş 120 (Emre'nin hata günlüğü, 1.63.3: "büyük resimleri indirme bozuldu, indirirken çöküyor"; `null is not an object (evaluating 'ekran.querySelector('[data-devasa-indir]').disabled = suruyor')`): indirme sürerken Ayarlar ekranda değilken (kenardan kaydırma katmanında ya da geçişte) ilerleme güncellemesi düğmeyi `#uygulama`'da arıyor, bulamayınca hata veriyordu; hata işçiyi düşürüp indirmeyi "sürüyor"da takılı bırakıyordu. Düğmeler artık çubuğun bulunduğu sayfada aranır (yoksa atlanır), ekran güncellemesindeki hata indirmeyi durdurmaz, bitiş her durumda yazılır. Hata eski kodla yeniden üretildi (Defter → Ayarlar → İndir → hemen geri: "Cannot set properties of null", indirme 3 görselde takılı) ve uçtan uca teste kondu.
  - Emre: "uygulama kapalıyken de indirsin": iPhone ana ekran uygulamalarına kapalıyken indirme izni yok (Safari'de Background Fetch yok; uygulama kapanınca ya da bir süre arka planda kalınca iş durur). Yerine: indirme başlatılınca `localStorage` işareti (`sanat-atlasi:devasa-surdur`); indirme biterse, durdurulursa, yer kalmazsa ya da silinirse kalkar. Uygulama kapanınca kalır: bir sonraki açılışta 4 sn sonra kendiliğinden kaldığı yerden sürer (iki işçiyle, ekran açık tutulmadan); başka sayfalarda gezerken arkada iner. Uçtan uca test: indirme sürerken sayfa yeniden yüklenince kendiliğinden sürüp biter.
- İş 121 (Emre: "aynı şeyi iki kez indirilmiş mi onu da kontrol eden bir mekanizma kur"): 5522 en büyük kopyanın 97'si gereksiz iniyordu: 73'ü kopya kayıtların gizlenen tarafı (aynı tablo kalan kaydıyla zaten iner), 24'ü artık hiçbir eserde gösterilmeyen (çıkarılan) görseller. `js/eserler.js` `gosterilenGorseller` önbellekteki bütün eserlerden (çıkarılanlar ve kopyalar ayıklanmış) gösterilen görselleri bulur, `js/gorsel.js` `devasaSuz` indirme listesini ve toplam boyu buna göre süzer. Ayarlar her açılışta telefondaki kalıcı önbellekte listede olmayan kopyaları siler (kopya, çıkarılan, eski sürüm: yer açılır). Aynı adres iki kez inemez (önbellek anahtarı adres, liste tekil). Birim testi gerçek veriyle: gizlenen kopya kayıtların dosyaları listede yok.
Sürüm 1.64.0 (İş 119–121).
- İş 122 (Emre, 1.64.0'a güncellenirken iPhone'da "Safari can't open the page · WebKit encountered an internal error"): uygulamanın sayfası service worker'da önbellekten veriliyordu (`kabuk`); önbellek okunamazsa (telefonda birkaç GB büyük kopya varken depolama dolu ya da bozuk olabilir) söz reddediliyor ve WebKit bu hata ekranını gösteriyordu. Artık kendi adresindeki her istek önbellek hata verirse ağdan gelir. Sürüm 1.64.1.
- İş 123 (Emre: "yine indirirken çöktü"; telefonda 87 GB boş, yani depolama değil): iPhone uygulamayı büyük olasılıkla bellek yüzünden kapatıyordu; üç büyük kopya (3–15 MB) aynı anda indirilip service worker'da önbelleğe yazılıyordu. Artık tek tek, aralarında 250 ms, 50'de bir 2,5 sn dinlenme. Her görselden önce `localStorage`'a iz (`sanat-atlasi:devasa-iz`: kaçıncı görsel, dosya, zaman); indirme biterse silinir, uygulama kapanırsa kalır ve bir sonraki açılışta hata günlüğüne "yarıda kaldı: N. / M görselde" diye yazılır (çökme gerçek cihazda görülebilsin). Bu ortamda iPhone yok; çökme yeniden üretilemedi, önlem tahmine dayalı. Sürüm 1.64.1 (İş 122 ile).
- İş 124 (Emre: "yine çöküyor, indirmeyi parçalara böl"; "tek indirirken daha hızlı çöktü"): tek tek indirince daha hızlı çökmesi sebebin aynı anda indirme değil, her görselle süren bir iş olduğunu gösterdi: her görsel service worker'dan geçiyordu (`?kalici=1`) ve iOS uzun süre durmadan çalışan service worker'ı kapatıyor; uygulama onunla düşüyor ("WebKit encountered an internal error"). Ayrıca binlerce büyük dosya tek önbellekte birikiyordu. Yeni düzen:
  - Görseller service worker'dan geçmez: sayfa kendisi indirir (`fetch`, cors) ve parçanın önbelleğine yazar (`atlas-devasa-kalici-<parça>`). Eski tek önbellek (`atlas-devasa-kalici`) de okunur. `js/devasaOnbellek.js` (yeni) önbellekleri bulur, arar, siler; `sw.js` görüntüleyici için hepsine, `keskin.js` de hepsine bakar.
  - Parça: 100 görsel (~0,4 GB). Bir açılışta yalnız bir parça; parça bitince Ayarlar ekrandaysa uygulama 2,5 sn sonra kendini yeniler (bellek sıfırlanır), açılınca sıradaki parça kendiliğinden başlar ("Parça 3 / 55"). Başka sayfadaysa kullanıcıyı bölmez: sıradaki parça Ayarlar'a dönünce ya da bir dahaki açılışta.
  - Parçada hiç görsel inemezse (internet yok) durur ve söyler: yoksa uygulama aynı parça için durmadan yenilenirdi (WebKit'te CORS'suz adresle denenirken görüldü, düzeltildi).
  - WebKit'te gerçek R2 görselleriyle (5'erlik parça) denendi: 90 sn'de 10 parça, her parçadan sonra yenilenip sürdü, hata yok. Chromium uçtan uca: parçalar arasında yenilenip hepsi iner, her parça ayrı önbellekte, görüntüleyici internetsiz açar; başka sayfada yalnız bir parça, Ayarlar'a dönünce kalanlar. iPhone'da denenmedi. Sürüm 1.64.2.
- İş 125 (Emre: "böyle çok yavaş oldu, daha hızlı yapamaz mıyız"): İş 123'ün ihtiyatları (tek tek, 250 ms mola) çökme service worker'dan olduğu için gereksiz kaldı: sayfa kendisi üç görseli birden, molasız indirir; parça 100'den 200'e (~0,8 GB; daha az yenileme); yenileme 2,5 sn yerine 1 sn sonra, yenilenince Ayarlar'da sıradaki parça 4 sn yerine 1,5 sn sonra başlar. WebKit'te gerçek R2 görselleriyle (15'lik parça): 90 sn'de 273 görsel (İş 124'te 48), hata yok.
- İş 126 (Emre: "sıfırlanmış, 200 tane indirmişti şimdi baştan indiriyor"; "küçük resmi indiri kaldırabiliriz, bir işe yaramıyor"): ilerleme yazısı parça içi sayaçtı ("Parça 3 / 55 · 0 / 100"), her parçada sıfırdan başladığı için baştan iniyor sanıldı; inenler silinmiyor (WebKit denemesinde her yenilemeden sonra telefondaki sayı arttı). Yazı artık toplamı gösterir: "Telefonda 213 / 5425 · Parça 3 / 28". "Görselleri çevrimdışı indir" (pekiştirme görsellerinin 1280'likleri) Ayarlar'dan kaldırıldı: açılan görseller zaten önbelleğe girer, en büyük kopyalar ayrı indirilir. Sürüm 1.64.3.
- İş 127 (Emre: "her seferinde baştan indiriyor"): telefonda inenler gerçekten de siliniyor olabilir: telefondaki kopyalardan indirme listesinde olmayanlar (eski sürüm, kopya) temizleniyordu; liste telefonda bir sebeple farklı hesaplanırsa bu, inenlerin hepsini silerdi. Bu ortamda yeniden üretilemedi (WebKit'te inenler yenilemelerden sonra duruyor). Önlem: listede olmayanlar telefondakilerin %20'sinden (en az 20) fazlaysa hiçbiri silinmez, hata günlüğüne yazılır; telefondaki sayı bir önceki bakıştan 5'ten fazla azalırsa da "önce X, şimdi Y" yazılır. Birim testi sahte önbellekle (`tests/unit/devasa_onbellek.test.mjs`).
- İş 128 (Emre: "hayır öyle değil, üstteki yazıda da sıfırlıyor": "Telefonda: X / Y" de sıfıra dönüyor): inenler telefonda gerçekten kayboluyor ya da sayılamıyor. Bu ortamda (Chromium, WebKit) yenilemelerden sonra duruyorlar; telefona özgü. Önbellek okuma hataları sessizce yutuluyordu (sayım 0 → baştan indirme): artık hata günlüğüne yazılır ("… okunamadı", "Önbelleğe yazılamadı"). İnenlerin kendi defteri (`localStorage` `sanat-atlasi:devasa-inen`, yalnız adlar): önbellek eksik sayılırsa defterdekilerden 12 örnek `match` ile denetlenir; çoğu bulunursa inmiş sayılır (baştan başlamaz, "Önbellek sayımı eksik" yazılır), bulunmazsa gerçekten silinmiştir ("İnen en büyük kopyalar telefondan silinmiş" yazılır, defter düzelir). Birim testi sahte önbellekle (okuma hatası, gerçek silinme). Sürüm 1.64.3.
- İş 129 (Emre'nin iPhone'u, 1.64.3: "Safari can't open the page · WebKit encountered an internal error"; hata günlüğünde her görsel için "Önbelleğe yazılamadı: TypeError", ardından "atlas-devasa-kalici okunamadı: Internal error" ve "-1", "-2" için de aynısı; Ayarlar'da "Telefonda: 0 / 5425 · Görseller indirilemedi"): iPhone'da uygulamanın Cache Storage'ı bozulmuş; hiçbir şey yazılamıyor, var olanlar da okunamıyor. "Her seferinde baştan indiriyor"un asıl sebebi bu. Kota değil (Emre'de 87 GB boş; kota hatası `QuotaExceededError` olurdu). En büyük kopyalar artık Cache Storage'a değil IndexedDB'ye yazılır: `atlas-devasa` veritabanının `g` deposu, anahtar R2 adresi, değer Blob. Blob saklanamazsa `{b: ArrayBuffer, t: tür}` olarak saklanır; Playwright'ın WebKit'i geçici oturumda Blob saklamıyor, bu yedek yol orada denendi. Sayfa indirir ve yazar (`js/devasaOnbellek.js` `kaliciYaz`). Service worker (`devasaDepodan`) ve keskinleştirme (`kalicidaMi`) oradan okur. Service worker'da en büyük kopya isteği önbellek hatası verirse ağa düşer. Eski önbellekler (`atlas-devasa-kalici`, `-1`, `-2` …) açılışta bir kez ele alınır: okunabilenler tek tek IndexedDB'ye taşınıp silinir, okunamayanlar ("Internal error") doğrudan silinir. İçleri zaten okunamıyor; böylece yer açılır ve uygulama bozuk önbelleğe her açılışta dokunmaz. Kullanılmayan `?kalici=1` service worker yolu ve r2.dev taşıması (İş 62) kaldırıldı. Telefona yazılamazsa mesaj "Görseller indi ama telefona kaydedilemedi (hata)" olur, ağ hatasından ayrılır. Günlüğe parça başına yalnız ilk üç hata yazılır; ilkinde depo durumu da yazılır (`navigator.storage.estimate`: kullanılan / izin verilen GB). WebKit'te gerçek R2 görselleriyle denendi: 8'erlik parçalar, 60 sn'de 136 görsel, hata yok; service worker kopyayı IndexedDB'den veriyor. Sürüm 1.64.4.
- İş 130 (Emre: "7k görsel yok muydu", "ekle", "hepsi indikten sonra indirme tuşu kalksın"): uygulamada 7028 görsel var. 5522'sinin en büyük kopyası var; bunların 5425'i gösteriliyor. Kalan 1506'nın kaynağı 1280'den büyük değil, en büyük hâlleri 1280'likleri. "En büyük kopyaları telefona indir" artık gösterilenlerden en büyük kopyası olmayanların (1468 görsel) 1280'liğini de indiriyor (`gorsel.js` `telefonAdresleri`). Bunlar listede en büyük kopyalardan sonra geliyor; böylece inmekte olan parçaların sırası bozulmuyor. Toplam 6893 görsel, ~18,3 GB; 1280'lik başına ~330 KB sayılıyor, bu R2'den alınan örneklerin ortalaması. Aynı IndexedDB deposuna iniyorlar. Service worker R2'den gelen her görselde önce depoya bakıyor. Defterde 1280'likler `b:` önekiyle tutuluyor; en büyük kopyalar eskisi gibi yalnız adla. Gösterilen görseller hesaplanamazsa liste 1280'likleri içermiyor; o zaman telefondakiler temizlenmiyor (`sil: false`), yoksa inen 1280'likler "listede yok" diye silinirdi. Hepsi telefondaysa İndir düğmesi kalkıyor ve yazı "Hepsi telefonda: N görsel" oluyor; Telefondan sil düğmesi kalıyor. Bulunan bir sıra hatası da düzeltildi: liste, gösterilen görseller hesaplanmadan önce okunuyordu; sayı ilk bakışta süzülmemiş listeye göre çıkabiliyordu. Izgaradaki küçük kopyalar (400 px, aynı sunucudan) bu indirmeye girmiyor; onlar açıldıkça önbelleğe giriyor. Sürüm 1.65.0.
- İş 131 (Emre: "resimler çok geç yükleniyor sayfalarda neden öyle, halbuki indirdim hepsini"): sayfalar indirilen en büyük kopyaları göstermiyor. Izgaralar 400'lük kopyaları (aynı sunucu), kartlar ve görüntüleyicinin ilk hâli 1280'likleri (R2) kullanıyor; bunlar telefonda değildi. Emre'nin iPhone'unda Cache Storage bozuk olduğundan önbelleğe de giremiyorlardı: her görselde önbelleğe yazma denenip hata alınıyor, ardından budama çalışıyordu. Üstelik service worker kendi sunucularımıza da aynı anda en çok 4 istek yolluyordu. Yapılanlar: (1) Telefona indirme listesine gösterilen bütün görsellerin 400'lükleri (6893, ~0,3 GB) ve kalan 1280'likleri (5425, ~1,8 GB) eklendi. Sıra: en büyükler, en büyüğü olmayanların 1280'likleri, 400'lükler (sayfaları en çok hızlandıranlar), kalan 1280'likler. Toplam 19211 dosya, ~20,5 GB. İndirilmiş olanlar korunuyor. (2) Parça boyu adetle değil tahmini baytla ölçülüyor (~0,7 GB; bir parçada en çok 1000 dosya). İlerleme GB'ı da dosya türüne göre hesaplanıyor. (3) Service worker aynı kökten ve R2'den gelen her görselde önce IndexedDB'ye bakıyor. Veritabanı bağlantısı her istekte açılmıyor, bir kez açılıp tutuluyor. (4) Önbelleğe yazma kota dışı bir hatayla düşerse (bozuk önbellek) o çalışma boyunca görsel önbelleği atlanıyor, budama yapılmıyor. Önbellek okuma hatasında da ağa düşülüyor. (5) Aynı kökten ve R2'den gelen istekler sınırsız; 4'lük sınır yalnız başka sunuculara (Wikimedia vb.) uygulanıyor. (6) Ayarlar'daki indirme (`cache: 'no-store'`) service worker'dan geçmiyor, görsel önbelleğini boşuna doldurmuyor. (7) Ayarlar açılır açılmaz İndir'e basılınca o indirmenin izi "yarıda kaldı" diye günlüğe yazılıyordu; artık yazılmıyor. WebKit'te gerçek dosyalarla denendi: 400'lükler saniyede ~25 iniyor. Testler indirme akışını yalnız en büyük kopyalarla sınıyor (`__atlasYalnizDevasa`). Sürüm 1.66.0.
- İş 132 (Emre: "ana sayfadaki resmi biraz daha az büyütebilme şansımız var mı"; seçenekleri görünce "tam ekran olsun", "biraz az büyütülmüş hali güzel"): Tuval'deki günün tablosu eğim hareketi açıkken her yandan 28 px taşıyordu (ekran genişliğinin ~%14'ü). Taşma yanda 14, dikeyde 24 px'e indi; tablo yine bütün ekranı kaplıyor (cover), ~%7 daha az büyük. Kayma 14/10 px'ten 4/3 px'e indi; dönüş 5° kaldı. Uç eğimlerde (dokuz yön, 5°) kenar görünmüyor; Chromium'da tablonun arkası pembe boyanarak denetlendi. Seçenek 2 (tablonun çoğu görünsün, kalan yer bulanık) Emre tam ekran istediği için alınmadı. Sürüm 1.66.1.
- İş 133 (Emre: "bi de ismin hareketini azaltalım"): Tuval'de telefon eğilince sanatçının adının katmanları (alt satır, ilk ad, imza, soyad ve gölgesi) yarı yarıya daha az kayıyor. Soyad en çok 18 px yerine 9 px kayıyor. Gecikmeli izleme ve katmanlar arasındaki derinlik farkı duruyor. Sürüm 1.66.2.
- İş 134 (Emre: "v0'da yaptığım değişiklikleri yayınla"): Galeri'deki Başyapıtlar ve Konular'ı Emre v0'da yeniden tasarlattı (prompt bu oturumda yazıldı); v0 `v0/galeri-basyapit-konu-tasarim` dalına 4 commit gönderdi (`css/app.css`, `js/ekranlar/gozat.js`, `js/tasarim.js`). Dal olduğu gibi alındı. Değişiklikler: Başyapıtlar'da dönemler Roma rakamlı salon başlıkları altında çerçeveli kartlarla gösteriliyor. Konular'da her konu kartının arkasında aynı hikâyeden iki resim deste gibi duruyor. Konu sayfası hikâyenin en ünlü tablosuyla açılıyor ve sayfa rengi o tablodan geliyor. Hikâye katlı ("Devamını oku"). "Resimde nasıl tanınır?" ipuçları büyüteçli. Eserler zaman sırasıyla bir şeritte. "Bütün resimler" bütün eserleri kırpmadan iki sütunlu bir duvarda açıyor. Giriş hareketleri ekrana girince (IntersectionObserver) oynuyor; hareket azaltılmışsa yok. Birim ve e2e testleri değişmeden geçti (296, 144). WebKit'te üç ekran açıldı: yatay taşma ve hata yok. Sürüm 1.67.0.
- İş 135 (Emre, ChatGPT'nin uygulama incelemesini yapıştırdı: "bunları değerlendir"): her madde kodla karşılaştırıldı. Gerçek çıkan sorunlar düzeltildi; ötekiler ve gerekçeleri aşağıda.
  - **Düzeltilenler (doğrulandı):**
    - Eski önbellekten taşıma (`js/devasaOnbellek.js` `eskileriTasi`): depoya yazılamayınca (yer yok) önbelleğin tamamı siliniyordu; taşınabilecek görseller de gidiyordu. Artık yazma hatasında taşıma durur, taşınmamışlar eski önbellekte kalır ve bir sonraki açılışta yeniden denenir. Tek görsel okunamazsa yalnız o atlanır (önceden bütün önbellek silinirdi).
    - İlerleme kaydı (`js/depo.js`): (1) localStorage'a yazılamayınca eski kopya yerinde kalıyordu; açılışta önce localStorage okunduğu için IndexedDB'deki yeni kayıt yerine bu bayat kopya gelirdi (ChatGPT'nin görmediği asıl hata). Artık yazılamayınca eski kopya silinir. (2) İki depo da yazamazsa kullanıcıya bir kez bildirim ("Ayarlar’dan yedek al"). (3) Açılışta ilerleme okunamazsa (hata, "kayıt yok" değil) başlangıç ilerlemesi gelir ama bu açılışta kaydedilmez: gerçek kaydın üzerine yazılmasın; bildirimde "Yenile". Yedek geri yüklenince kilit açılır. Bozuk (ayrıştırılamayan) kayıt kilitlemez; IndexedDB'de `ilerleme/bozuk` olarak saklanır. `idbKoy` artık true/false döndürür; yeni `idbAlKesin` hatayı yutmaz.
    - Yavaş ağda açılış (`sw.js` `onceAg`): `kunye.json` ve `gorsel_kaynagi.json` önce ağdan isteniyordu, zaman aşımı yoktu; bağlantı kopmadan sürünürse açılış bekliyordu. Artık önbellekte kopya varsa 2,5 sn (Wikidata 8 sn) beklenir, sonra önbellekteki verilir; ağ isteği arkada sürer ve önbelleği yeniler.
    - Görsel önbelleğinin boyut/erişim kayıtları her sürüm geçişinde siliniyordu (LRU sırası kayboluyordu): artık korunur. Budama her görselden sonra değil, en çok 30 sn'de bir (yer dolarsa yine hemen).
    - İndirme (`js/ekranlar/ayarlar.js`): istek başına zaman aşımı (en büyük kopya 90 sn, ötekiler 30 sn; AbortController). "Durdur" sürmekte olan istekleri de keser; kesilenler hata sayılmaz.
    - İndirme defteri 400'lükleri (`/k/`) tanımıyordu (deftere `null` yazılıyordu): artık `k:<ad>`.
    - Yedek doğrulaması: skor sayaçları negatif olmayan tam sayıya, tarihler `YYYY-MM-DD`'ye düzeltilir; bozuk `sonraki` tarihli kart bugün gelir (önceden "yarın" gibi bir metin kartı hiç getirmeyebilirdi).
    - `gorselSayfasi` yalnız http(s) adres döndürür (bağlantı olarak kullanılıyor).
    - Sekme adları: menü Tuval · Yolculuk · Galeri · Atölye · Defter iken yönlendiren metinler eski adları kullanıyordu ("İlerleme ekranında işaretle", "Pekiştir’e dön", "Bugün’de telefonu çevir"). Artık sekmenin adı. Sayfa başlıkları ve üst etiketler (Pekiştir, Hatalarım) etkinliğin adı olarak kaldı.
    - README'nin kaynak satırı güncel (çok kaynaklı katalog; R2).
  - **Yapılmayanlar ve gerekçeleri:**
    - CSP: uygulamanın bütün verisi kendi deposundan; satır içi betik ve `onload` kaldırılmadan CSP sıkı olamaz, gevşek CSP koruma sağlamaz. Fayda/risk düşük; yapılmadı.
    - `package.json` sürümü (1.0.0): paket yayımlanmıyor, sürümün tek kaynağı `js/surum.js` + `sw.js` (test denetliyor). Değiştirilmedi.
    - CI'da WebKit: Linux'taki Playwright WebKit iPhone'daki WebKit değil; telefondaki hatalar (Cache Storage bozulması, bellekten kapanma) orada üretilemedi (İş 124–129). Depolama/indirme testleri sahte depolarla birim testinde sınanıyor. Eklenmedi.
    - Gövde yazısı 16 px: karar 103 bilerek; okuma metinleri 19 px (CLAUDE.md'nin ≥17 px kuralı onlar için), 16 px ve altı arayüz etiketleri.
    - Büyük modülleri bölmek (pekistir.js 84 KB vb.), JSON şemaları, ilk ekran verisini küçültmek: davranışı değiştirmeyen büyük işler; şu an bir hata gidermiyorlar.
    - İndirmede 400'lükleri öne almak: Emre'nin indirmesi büyük ölçüde bitti; sıra yalnız ilk indirmede fark eder.
    - Arayüz ve estetik önerileri (arama filtreleri, quiz adım göstergesi, Defter'de "Geri al", harita liste görünümü, Ayarlar grupları, hareket seçimi, yazı boyutu, çerçeveleri sadeleştirme …): ürün kararları; Emre'ye seçenek olarak sunuldu, seçtikleri ayrı işlerde yapılacak.
  - Testler: yeni `tests/unit/kayit_guvenligi.test.mjs` (8 test: okunamayan ilerleme üzerine yazılmaz, bayat kopya kalmaz, iki depo yazamazsa uyarı, bozuk kayıt, yedekte bozuk tarih/sayaç, taşımada yer biterse görseller kalır, tek bozuk görsel, `/k/` defter anahtarı). Sürüm 1.67.1.
- İş 136 (Emre, ChatGPT'nin estetik önerilerinden: "tutarlı kart düzeni, sade çerçeveler, eserden alınan rengi yalnızca vurgularda kullanmak; bunları deneyelim"). Hepsi `css/app.css`'in sonunda tek bölümde ("İş 136 · Sade müze dili"); bölüm silinirse eski görünüm geri gelir. Önce/sonra 390×844 görüntüleriyle (gece, sepya) karşılaştırıldı.
  - **Renk yalnız vurguda:** eserin paletinden gelen renk artık seçili sekmede, dolu (birincil) düğmelerde, ilerleme çubuk ve halkalarında, anahtarlarda, odak çizgisinde, baş harflerde ve Galeri başlığındaki italik sözde ("yedi yüzyıl"). Üst etiketler (`.etiket.vurgu`: "Galeri", "Döneme göre", "Bugünkü tur" …), bağlantılar ("Kursta Konu 31", "Tümünü göster"; resmin rengi yalnız alt çizgide), ikincil düğmelerin yüzeyi ve kart kenarları (tur, devam kartı, konu kartı, yaprak, geçiş) temanın nötr tonlarında (`--notr-kenar`, `--notr-yuzey`). Akımın kendi rengi (akım sayfası, akım noktaları) eserin paleti olmadığı için dokunulmadı.
  - **Sade çerçeveler:** başyapıt vitrininde akım renkli kenar yerine ince nötr kenar, daha dar paspartu, daha yumuşak gölge; harita penceresinin kapak eserlerinde 4/3 px yaldız kenar yerine 1 px yaldız çizgi ve zeminle ayrılan ince boşluk; Konular destesinde arkadaki kartlar daha az dönük. Sergi duvarı ve Koleksiyonum'daki dönem çerçeveleri (İş 48: çerçeve dönemin ipucu) aynen kaldı.
  - **Ortak kart düzeni:** sanatçı sayfasındaki eserler, akım sayfasındaki "En bilinen eserler", Başyapıtlar ve Konular aynı sırada: görsel → ad (Bodoni 17 px, dik, en çok iki satır) → sanatçı · yıl ya da eser sayısı (Archivo 13 px, ikincil mürekkep) → küçük ek bilgi (akım). Görselle yazı arası 12 px, satırlar arası 4 px, görsel köşesi 4 px, dokununca aynı hafif basılma (%97). Eser kartında yıl artık adın yanında "· yıl" değil, altında kendi satırında (ad iki satıra kısalınca yıl kesilmesin diye ad `.eser-ad` içinde). "En bilinen eserler"de yıl da eklendi. Konu kartındaki "37 ESER" artık "37 eser".
  - Sürüm 1.68.0 (Yenilikler notu eklendi). İkincil düğme kuralı `:where()` ile düşük özgüllükte; bilerek saydam olan düğmeler (`.dugme.ince`, Defter'deki `.siradaki-dugme`, `.tanis-dugme`, `.zaman-sanatci-dugme`) dışarıda.
  - Seçilmeyenler: Tuval'in yazı yerleşimi (Emre önceki karartma/şerit denemelerini beğenmemişti: D2, D5), Galeri'deki akım koridoru kartları (bölüm kartı, eser kartı değil).
- İş 136b (Emre: Galeri'deki dönem kartlarını sadeleştirme denemesi: "bi deneyelim"): kart üstte tek tablo (2:1), altında ad, "yüzyıl · açık / toplam sanatçı" ve ince doluluk çizgisi olacak şekilde denendi; önce/sonra görüntülerini görünce Emre: "yok önceki hali daha iyi, ama resimleri ortalı değil onu düzelt". Deneme geri alındı (yayınlanmadı). Önce "ortalı değil" küçük eserlerin hizası sanıldı (1.68.1'de küçük eserler ortalanıp ok taşındı); Emre: "hayır, resimde mesela adamın kafası görünmüyor, önemli noktayı vurgulayacak şekilde ortala dedim". O değişiklik geri alındı; asıl iş aşağıda (İş 137).
- İş 137 (Emre: "resimde mesela adamın kafası görünmüyor, önemli noktayı vurgulayacak şekilde ortala"): Galeri'deki dönem kartlarının arkasındaki tablo kartı kaplayacak biçimde ortadan kırpılıyordu; dikey tablolarda baş kesiliyordu (Gotik'te Aziz Franciscus, Yüksek Rönesans'ta İsa). Yeni `scripts/odak.py` 400 px kopyaların hepsinde OpenCV YuNet yüz bulucusunu çalıştırır (güven ≥ 0,75; en büyük yüzün yarısından küçükler sayılmaz; yüzlerin alan × güvenle ağırlıklı ortası) ve `data/gorsel_odak.json`'a yazar: 7028 görselin 4296'sında yüz bulundu (116 KB). 24 rastgele görselde odak elle denetlendi; hepsi yüzün üstünde. Uygulama dosyayı yalnız Galeri açılınca bir kez yükler (`odaklariYukle`; service worker'ın isteğe bağlı listesinde, çevrimdışı da var); kart tablosu `object-position` ve yavaş yakınlaşmanın `transform-origin`'i olarak odağı alır. Yüz bulunmayan görselde (manzara, natürmort) eskisi gibi ortadan. Kart düzeni değişmedi. Odak verisi öteki kırpılan görsellere de (Atölye salonları, konu kapakları) aynı yardımcıyla (`kucukGorsel(e, g, { odak: true })`) verilebilir. Sürüm 1.68.2.
- İş 138 (Emre: "atölyedeki arka plan resmi niye değişmiyor, haritada ilerledikçe o konu ve öncekiler arasında rastgele değişsin, hep aynı resim bu"): Atölye'nin arka planı bugünkü turun ilk kartının sanatçısının en bilinen eseriydi; tur yeni sanatçıları kronolojik sırayla getirdiği için hep aynı tablo (Berlinghieri'nin Aziz Franciscus'u) çıkıyordu. Artık Atölye her açılışta açık sanatçılardan (işlenen konular: bulunulan konu ve öncekiler) rastgele birini seçer, onun en bilinen sekiz eserinden rastgele birini gösterir; bir önceki açılıştaki sanatçı yeniden seçilmez. Tablo yüzün çevresinden kırpılır (İş 137'nin odak verisi). "Turu başlat" düğmesindeki küçük eserler bugünkü turu temsil ettiği için turun ilk sanatçısında kaldı. Sekme belleğinden dönülünce (sayfa yeniden çizilmeden) tablo aynı kalır; yeni çizimde değişir. Sürüm 1.68.3.
- İş 136b'ye dönüş (Emre: "kalsın, çıkartma"): İş 137'de geri alınan küçük eserleri ortalama ve oku kartın sağ ortasına alma yeniden eklendi; yüz odaklı kırpma (İş 137) da duruyor.
- İş 139 (Emre: "hareket eden kartları biraz aşağı çek, resmi çok kapatıyor"): Atölye'deki yelpaze deste (telefonu eğince açılan kartlar) arka plan tablosunun ortasını örtüyordu. Deste 64 px aşağıda: tablonun ortası açılır, kartlar "Bugünkü tur" sayısının sağına iner (390 px'te "kart · ~3 dk" yazısına ve ilerleme çubuğuna değmez; 0/40/70 px karşılaştırıldı). Sürüm 1.68.4.
- İş 140 (Emre: "bu temaları değiştirelim, v0 ile ona çok uğraştım ama beğenmedim, hatta vardır ona bi bak da onun üzerinden gidelim"): v0'ın yayınlanmamış tema denemesi `v0/galeri-basyapit-konu-tasarim` dalında bulundu (4–5 Kasım, 6 commit): Sepya ve Açık kaldırılıp tek "Gündüz"; zemin, kartlar ve sekme çubuğu her gün tablonun paletinden boyanıyor (`zeminiBoya`, suluboya lekeleri `--boya-*`); Tuval'de yazılar tablonun gölge tonunda. Önce/sonra görüntüleriyle Emre'ye iki soru soruldu; seçimleri: **Gece + Gündüz** ve Gündüz'de **sabit nötr kâğıt** zemin.
  - Tanı: şimdiki açık temalarda tabloların üstüne zemin renginde (krem/beyaz) peçe iniyordu (Tuval, Atölye, Defter soluk; Tuval'de ad tabloda kayboluyordu). v0'ın Gündüz'ü tabloyu canlı bırakıyordu ama her ekranın zemini başka renge boyanınca uygulama karışık görünüyordu (İş 136'daki "renk yalnız vurguda"nın tersi).
  - Yapılan: `TEMALAR = ['gece', 'gunduz']`; Sepya ve Açık seçenler Gündüz'e geçer (yedekten yüklenenler de). Gündüz renkleri: zemin `#ECE8E1`, yüzey `#F7F5F1`, kenar `#D6D0C6`, mürekkep `#1F1B17` / `#4C463F` / `#5F5850` (zeminde 14 / 7,6 / 5,7:1). v0'dan alınan: Tuval'de yazıların tablonun en koyu tonuna (`--golge-rgb`, `golgeTonu`) oturması (CSS v0'dan olduğu gibi); Atölye ve Defter'de tablonun peçesiz kalıp içeriğin kâğıt panellere (`.pk-govde`, `.ilr-govde`, takvim, eğri, salonlar) oturması. Alınmayan: zeminin, panellerin, sekme çubuğunun ve etiketlerin tablodan boyanması (`zeminiBoya`, `--boya-*`, `--panel-1..3`); paneller ve zemin hep aynı kâğıt. v0 dalındaki "Başka sorular" ara sayfası (675d78b5) bu işin parçası değil, alınmadı.
  - Atölye'de 64 px aşağı alınan deste (İş 139) Gündüz'de "Bugünkü tur" panelinin üst kenarına oturuyor; hiçbir yazıyı örtmüyor.
  - Ayrıca: GitHub'ın `ubuntu-latest` makinesi 26.04 oldu ve Playwright 1.56.1 orada tarayıcı kuramıyor (main'deki Testler 1.68.4'te bu yüzden düştü); iş akışı `ubuntu-24.04`'e sabitlendi. 1.68.4 birleştirmesini Claude uygulaması yaptığı için GitHub Pages yayını tetiklenmedi (önceki birleştirmeleri Emre yapıyordu); site 1.67.0'da kaldı. Bundan sonra PR'ı Emre birleştirir. Sürüm 1.69.0.
- İş 141 (Emre: "yayınlamadan önce bir de gece temasına da gpt'nin önerilerini deneyelim"; ChatGPT: "Gece: kömür siyahı, kırık beyaz yazı, sınırlı sıcak vurgu; Gece'de fazla parlak vurgudan kaçınırdım"): zemin `#0B0A0B` (morumsu saf siyah) → `#121110` (sıcak kömür), yüzey `#1C1A18`, kenar `#2E2B28`; yazı `#F4EFE6` → `#EBE5DA` (kırık beyaz), ikincil `#ACA498`, üçüncül `#8A8379` (zeminde 15 / 7,6 / 5:1). Eserin paletinden gelen vurgu Gece'de daha az doygun (`renk.js` `sonuk`: doygunluk en çok 0,26; önce 0,4): bugünkü tabloda turuncu anahtarlar ve "Tanıdım" düğmesi kum rengine döndü. Büyük parıltılar kısıldı: Defter ilerleme çizgisinin ışıması, sıradaki kitabın halesi, skor ve yol ışıkları, seçili sekmenin ve dolu düğmelerin dış ışıması. Akımın kendi rengi (akım sayfası, noktalar) dokunulmadı. `theme-color` ve manifest de yeni zemin. Görüntüleyici (`.gor`) Gece renklerini kullandığı için o da kömür. Önce/sonra 14 ekranda karşılaştırıldı. 1.69.0'a (henüz yayınlanmadı) dahil.
- İş 142 (Emre: "haritanın altı boş, harita neden üstten başlıyor, onu da düzelt"): bütün sayfalara sekme çubuğu için verilen alt boşluk (`#uygulama` padding-bottom ≈ 100 px) haritada da kalıyordu; yolculuğun başladığı en alt bölümün altında boş koyu şerit görünüyor, harita ekranın üstüne yapışmış gibi duruyordu. v0'ın denemesindeki çözüm alındı: `#uygulama:has(> .harita) { padding-bottom: 0 }`. Harita ekranın dibine iner (390×844'te alt kenar 844 px), sekme çubuğu tablonun üstünde yüzer; ilk durak çubuğun üstünde kalır (alt kenarı 718 px). 1.69.0'a dahil.
- İş 143 (Emre: Astra'nın 1.68.4 incelemesini yükledi, "bunu da incele"): her madde güncel kodla karşılaştırıldı.
  - **Düzeltilenler (doğrulandı):**
    - 1.1 İlerleme: İş 135'teki çözüm localStorage'a yazılamayınca eski kopyayı siliyordu; IndexedDB'de kopya yoksa ve o da yazamazsa son ilerleme kayboluyordu. Artık hiçbir kopya silinmez: her kayıt artan `kayitNo` alır (yedek geri yüklense de oturumda görülen en büyükten sonra), açılışta iki depodan numarası büyük olan okunur (`enYeniKayit`; eski kayıtlar 0, eşitlikte localStorage). Bekleyen IndexedDB yazımı sayfa gizlenince/kapanınca hemen yapılır. Uyarı (İş 135) duruyor.
    - 1.2 CI: `ubuntu-24.04` (İş 140); birim testleri tarayıcı kurulumundan önce çalışır.
    - 2.1 Galeri dönem kartlarının tablosu ve Atölye arka planı odak verisini (`gorsel_odak.json`) bekliyordu. Artık hemen varsayılan kırpmayla görünür, veri gelince yüze kayar (`odakliGorsel`, `odagaKaydir`); veri hiç gelmese de görünür.
    - 2.2 Galeri ve Atölye: yükleme sürerken başka sekmeye geçilince `isConnected` denetimi görseli eklemiyordu; sayfa bellekten dönünce boştu. Artık belleğe alınmış sayfa da doldurulur.
    - 2.3 Basınca küçülme: İş 70'teki `scale: 0.965` ile İş 136'daki `transform: scale(.97)` aynı kartlarda birlikteydi (~%6,4). Tek kural (`scale`), akım ve galeri eser kartlarına da; Başyapıt vitrini kendi efektinde; hareket azaltmada yok.
    - 4 Tarih: başyapıt verisinde Uzun Boyunlu Meryem `1600` → `1534–1540`, Fra Angelico'nun San Marco Müjde'si `1500` → `y. 1440–1445` (eserlerin kendi açıklamalarındaki tarih). Sorun yalnız bu ikisi değil: önbellekteki 7169 yıllı eserden 106'sının yılı sanatçının yaşamıyla çelişiyor; çoğu Wikidata'daki yüzyıl hassasiyetli tarihin ("15. yüzyıl") 1500 diye okunması. Bu yıllar artık gösterilmez (`yilSupheliMi`: ölümden 2 yıl sonra ya da 12 yaşından önce), düzeltilmez; liste `referans/tarih_inceleme.md`'de (kopya/atölye işi olabilecekler ayrıca işaretli).
    - 5.1 Konular kapakları da yüzün çevresinden kırpılır.
    - 5.4 Atölye arka planı ziyaret boyunca sabit (hedef ya da sıralama değişince menü yeniden çizilir, tablo değişmez); yeni ziyarette yenisi.
  - **Zaten yapılmış:** 1.3 canlı sürüm (İş 140: Pages, Claude'un birleştirmesinde tetiklenmedi; #167'yi Emre birleştirecek).
  - **Yapılmayanlar (seçenek olarak Emre'ye):** 3.1 bölüm ve konu turlarında kaldığı yerden devam (oturum kaydı ayrı bir iş); 3.2 "Günlük hedef" adının tur uzunluğu olduğunu netleştirme (adlandırma kararı Emre'nin); 5.2 elle odak düzeltmesi, 5.3 Atölye arka planına "Eseri incele", 5.5 Atölye'de devam kartını öne alma, 5.6 Defter'de sıradaki konu önce, 5.7 arama filtreleri, 5.8 Konular kompakt görünüm, 6 rehberli eser incelemesi (ayrıntı koordinatları veride yok; editoryal iş). Kronoloji oyunu tarih incelemesinden sonra.
  - Testler: `tests/unit/kayit_guvenligi.test.mjs` (+3: eski kopya korunur, numarası büyük kayıt okunur, şüpheli yıl), yeni `tests/e2e/odak.spec.js` (4: geciken ve gelmeyen odak verisi, ziyaret boyunca sabit arka plan ve sekme dönüşü, tek küçülme). 320 ve 430 px genişlikler ayrıca denenmedi (390 ve 375 px'te bakıldı). Sürüm 1.69.1: #167 (1.69.0) İş 143 gönderilmeden birleştirilip yayınlandı; dal yeni main'den yeniden başlatıldı, İş 143 üstüne alındı.
- İş 144–150 (Emre, öneri listesinden altısını seçti; işin ortasında: "haritayı tam ekran yap, kenarlar beyaz beyaz hep"). Sürüm 1.70.0.
  - **İş 144 · Tuval'de yüz odağı:** günün tablosu önce hep %50 %30'dan kırpılıyordu. Artık odak verisiyle (İş 137) yüz ekranın üstten %36'sına getirilir (`kaplamaKaymasi`: kenarlar hep ekranı kaplar, kayma sınırlı); yakınlaşma ve eğim yüzün çevresinde. Odak verisi beklenmez: tablo önce eskisi gibi, veri gelince yerine kayar. Yüz yoksa eskisi gibi.
  - **İş 145 · Harita kenarları:** harita sayfa boşluğunu 16 px sanıyordu, boşluk 22 px: iki yanda 6 px zemin (Gündüz'de açık şerit) kalıyordu. Artık `--yan` kadar taşar; ekranın iki kenarına kadar.
  - **İş 146 · Köşe dili:** 16 farklı yuvarlaklık üç ölçüye: görseller 4 px, kartlar/düğmeler/paneller 14 px, alttan açılan yapraklar 24 px; haplar tam yuvarlak. İnce çubuklar, palet şeridi ve çerçeve/plaka taklidi yapan öğeler bilerek kendi köşelerinde. Gölgeler ayrıca birleştirilmedi.
  - **İş 147 · Sanatçı sayfası:** "art arda iki uzun italik paragraf" önerisi yanlıştı (benim ölçümümle de): yalnız "Notlarımdan" italik, "Nasıl tanırım?" düz; italik kaldı. Bölümler (Notlarımdan, Nasıl tanırım?, Yakın okuma, Dönemi) arasına daha çok boşluk ve ince çizgi.
  - **İş 148 · Hareket:** Ayarlar'da Tam / Sade / Kapalı (`ayarlar.hareket`, `<html data-hareket>`). Sade: sürekli dönen süs hareketleri (61 sonsuz animasyon: nefes, ışık gezmesi, yaldız akışı, kayan şeritler…) bir kez oynar; geçişler ve cevap anı kalır; ses çalarken dalga sürer. Kapalı: CSS'te bütün animasyon ve geçişler, JS'te sayfa kayması, görüntüleyici uçuşu, eğim ve imza yazımı (`hareketAz`/`azHareket` bu ayara da bakar). Telefonun "Hareketi azalt" ayarı eskisi gibi ayrıca geçerli.
  - **İş 149 · Yazı boyutu:** Ayarlar'da Standart / Büyük (`ayarlar.yazi`). Büyük: gövde 16→17, okuma 19→21, açıklama ve küçük yazılar 15, kart altyazıları 14,5, kart adları 18,5, etiketler 12 px; başlık, sayı ve ad boyları aynı. 320/390/430 px'te on ekranda yeni taşma yok (Defter'in resim duvarı ve Başyapıtlar sayacı standartta da kenardan kırpılıyor, bilerek).
  - **İş 150 · Elle odak (Astra):** geliştirici modunda görüntüleyicide "Odağı işaretle" → tablonun önemli noktasına dokun; odak bu cihazda saklanır (`sanat-atlasi:odak-elle`) ve otomatik yüz odağının önüne geçer (Galeri, Atölye, Tuval, Konular). Ayarlar → "Elle odaklar"dan liste kopyalanıp Claude'a gönderilir, `data/gorsel_odak_elle.json`'a girer (bütün cihazlarda; şimdilik boş). Yüz bulunmayan ya da yanlış yüze odaklanan çok figürlü tablolar için.
  - Testler: yeni `tests/e2e/ayar_gorunum.spec.js` (4: hareket/yazı seçimi ve kaydı, Sade'de sonsuz animasyon yok, Tuval odağı uygulanır, elle odak işaretlenir ve listelenir, geliştirici modu kapalıyken düğme yok).
- İş 151 (Emre: README "Sırada bekleyen işler" 4. maddedeki rehberli eser incelemesini pilot olarak yap ve işi başka bir modelin devam edebileceği biçimde bırak). Sürüm 1.71.0.
  - **Özellik:** görüntüleyiciye (`js/goruntuleyici.js`) `ayrintilar` (eser → kayıt) ve `incelemeyeBasla` seçenekleri. Kayıt varsa alt şeritte "İncele · N nokta"; tablonun üstünde numaralı noktalar (resmin kutusunu ve `transform`'unu birebir kopyalayan `.gor-noktalar` katmanı; noktalar ters ölçekle sabit 44 px). Noktaya dokununca `noktaOdagi` (`js/ayrinti.js`) kutuyu ekranın %78'ine sığdıran ölçeği (1,15–6×) ve kaymayı hesaplar, 560 ms yumuşak geçiş (Hareket Kapalı'da anında), ardından İş 81'in netleştirmesi kutuyu gerçekten büyütür: iPhone 4096'lık kopyayı tam çözünürlükte çizer (kopya zaten görüntüleyici açılınca arkada iniyordu). Altta panel: "n / N · ad", 2–3 cümle, Önceki / Sonraki (vurgu renginde) / Bitir; başparmak alanında. Eser değişince inceleme kapanır. Sade müze dili: yeni yüzey yok, renk yalnız seçili noktada ve Sonraki'de.
  - **Girişler:** Başyapıt sayfasında görselin altında "Rehberli inceleme · N nokta" (doğrudan inceleme kipinde açar); sanatçı ve konu sayfalarının ızgaralarından açılan görüntüleyicide de "İncele" (aynı anahtarla eşleşen eser). Pekiştirmede yok.
  - **Veri:** `data/eser_ayrintilari.json` — anahtar `data/basyapitlar.json`'dakiyle aynı (QID ya da `sanatçıId|başlık`; öteki editoryal dosyalarla tutarlı), `gorsel` noktaların seçildiği görselin yerel adı (görsel değişirse denetleyici hata verir), `noktalar: [{ad, x, y, w, h, metin}]`, kutu görselin en/boyuna oranla 0–1 (fotoğrafta çerçeve varsa o da görselin parçası). 20 eser (istenen sırayla: Arnolfini … Nereden Geliyoruz), 119 nokta. Her nokta 1280'lik kopyada ızgarayla seçildi, 4096'lık kopyadan payla kırpılıp doğrulandı; 11 kutu düzeltildi (Mérode'da çocuk yanlış pencereye konmuştu; Géricault'nun Argus'u kutunun dışında kalmıştı; Bronzino'da iki kutu örtüşüyordu; Holbein'in kurukafası soldan taşıyordu). Fra Angelico'nun Müjde'sinin 4096'lığı yok, 1280'den doğrulandı. Service worker'ın isteğe bağlı listesinde; dosya yoksa uygulama eskisi gibi.
  - **Devir sistemi** (`scripts/ayrinti/`): `denetle.py` (anahtar başyapıtlarda mı, 4–6 nokta, 0–1 ve içeride, kutu ≤ %60, IoU ≤ 0,35, merkezler ≥ 0,04, ad 2–40, metin 60–420 karakter ve 2–3 cümle — kısaltma noktaları "IV.", "S.", "y." sayılmaz; çıkış kodu; birim testi çalıştırır), `durum.py` → `DURUM.md` (akım akım biten/kalan, nokta sayıları, 20'lik 5 parti), `TALIMAT.md` (veri biçimi, iki aşamalı görsel doğrulama, seçim ve yazım kuralları, iyi/kötü örnek, yaşanan hatalar), `DEVIR.md` (rapor, kararlar, emin olunmayanlar, 5 partilik plan, hazır istem), `yardimci/coz.py` (anahtar → görsel adı ve R2 adresleri), `yardimci/izgara.py`, `yardimci/kirp.py`.
  - **Testler:** `tests/unit/ayrinti.test.mjs` (7), `tests/e2e/ayrinti.spec.js` (3: tam akış, kayıt yokken, sanatçı sayfasından ve eser değişince kapanma). Sürüm testleri 1.71.0'a; `js/ayrinti.js` service worker kabuğunda.
  - Seçilmeyenler: Tuval'in günün tablosunda ve pekiştirme cevabında inceleme (ikinci tur); Gündüz temasında görüntüleyici zaten Gece paletinde (İş 141), panel ona göre; gerçek iPhone'da denenmedi.

- İş 152 (Emre: "DEVIR.md'yi oku ve sıradaki partiyi yap"). Sürüm 1.71.1.
  - **Rehberli inceleme, Parti 1:** `data/eser_ayrintilari.json`'a 20 başyapıt daha (Berlinghieri, Cimabue, Duccio, P. Lorenzetti, Simone Martini, Limbourg, Gentile, Michelino, Mantegna, Dürer, Christus, Metsys, Baldung, Cranach, Michelangelo, Bramante, Correggio, Raimondi, Tintoretto, Veronese): 115 nokta, toplam 40 / 107 eser, 234 nokta. Her eserde kaydın `bak` ayrıntıları noktalara alındı; metinler kaydın kendi olgularına dayanır, tartışmalı yorumlar yumuşatıldı.
  - İki aşamalı doğrulama: 1280'de ızgarayla seçim, 4096'dan kontak sayfası; 4 kutu düzeltildi (Simone Martini'nin altın yazısı, Duccio'nun pelerini, Raimondi'nin Zafer'i, Cranach'ın ayakları). 4096'lığı olmayan 5 eser 1280'den doğrulandı. Emin olunmayanlar ve Parti 2 için hazır istem `scripts/ayrinti/DEVIR.md` "Tur 2"de.
  - Kod değişmedi; yalnız veri, DURUM/DEVIR, README satırı ve sürüm (yama: `sw.js`, `js/surum.js`, sürüm testleri). Yenilikler notuna satır eklenmedi (yalnız veri genişlemesi).
- İş 153 (Emre: "scripts/ayrinti/DEVIR.md'yi oku ve sıradaki partiyi yap"; ardından "hayır part ikiyi yapacaksın"). Sürüm 1.71.2 (yalnız veri: Yenilikler listesine girmedi).
  - **Rehberli inceleme, Tur 3 = plan Parti 2:** 20 başyapıt (Salviati → Poussin; Maniyerizm, Barok, Kuzey Barok, Fransız klasisizmi), 115 nokta. Toplam 60 / 107 eser, 349 nokta. İki aşamalı doğrulama yapıldı (1280 ızgara → 4096 kırpıntı); 7 kutu ve 2 metin kırpıntıdan sonra düzeltildi (ayrıntılar `scripts/ayrinti/DEVIR.md` "Tur 3").
  - Parti 1 (İş 152, PR #172) aynı anda başka bir oturumda yapıldı ve önce birleşti; bu iş ona göre İş 153 / 1.71.2 olarak yeniden numaralandı, veri dosyası birleştirildi (anahtarlar çakışmıyor).
  - `durum.py` partileri kalanlardan her seferinde yeniden numaralar: DURUM.md'de artık "Parti 1" plan Parti 3, "Parti 2" plan Parti 4, "Parti 3" plan Parti 5'tir.

- İş 154 (Emre: "DEVIR.md'yi oku ve 3. partiyi yap"; ardından "main'i çek, kendi kayıtlarını sona ekle, İş 154 / 1.71.3 yap, durum.py'yi yeniden çalıştır"). Sürüm 1.71.3 (yalnız veri: Yenilikler listesine girmedi).
  - **Rehberli inceleme, Tur 4 = plan Parti 3:** 20 başyapıt (Claude Lorrain, S. Ricci, Watteau, Boucher, Fragonard, Tiepolo, Chardin, Greuze, B. West, A. Kauffman, David, Vigée Le Brun, Blake, Friedrich, Fuseli, Constable, Delacroix, Goya, Turner, Millais), 117 nokta. Toplam 80 / 107 eser, 466 nokta.
  - İki aşamalı doğrulama: 4 kutu düzeltildi (Goya'da avuçtaki iz öbür eldeydi; Tiepolo'da Antonius kutusunun ortası yanındaki figürdeydi; Greuze'ün aslan başı ve Vigée Le Brun'ün tacı kesiliyordu). 4096'lığı olmayan Boucher ve Kauffman 1280'den doğrulandı. Emin olunmayanlar ve hazır istem `DEVIR.md` "Tur 4"te.
  - Plan Parti 2 (İş 153) ile aynı anda yapıldı; o önce birleşti, bu iş main'in üstüne yeniden kuruldu (kayıtlar dosyanın sonunda, anahtarlar çakışmıyor). DURUM.md'de artık "Parti 1" = plan Parti 4 (Ingres → Munch), "Parti 2" = plan Parti 5.
- İş 155 (Emre: "scripts/ayrinti/DEVIR.md'yi oku 4. partiyı yap", iş sürerken "son resimleri de yap az kaldı zaten"). Sürüm 1.71.4 (yalnız veri: Yenilikler listesine girmedi).
  - **Rehberli inceleme, Tur 5 = plan Parti 4**: 20 başyapıt (Ingres → Munch; Akademizm ve Oryantalizm, Realizm, Empresyonizm, Ukiyo-e, Post-Empresyonizm, Sembolizm, Viyana Secession, Ekspresyonizm), 115 nokta; ardından **plan Parti 5** (Kirchner, Kandinsky, Picasso, Höch, Dalí, Magritte, Bacon): 7 eser, 38 nokta. Toplam (plan Parti 3 ile birlikte) **107 / 107** eser, 619 nokta: bütün başyapıtlar bitti. Kayıtların `bak` ayrıntılarının hepsi bir noktada.
  - İki aşamalı doğrulama yapıldı (1280 ızgara → 4096 kırpıntı); Parti 4'te 12 kutu ve 3 metin, Parti 5'te 7 kutu ve 2 metin kırpıntıdan sonra düzeltildi (ayrıntılar `scripts/ayrinti/DEVIR.md` "Tur 5"). Cézanne'ın en büyük kopyası yalnız 1683 px.
  - Picasso, Höch, Dalí, Magritte ve Bacon'ın görseli R2'de yok, uygulamada WikiArt'tan geliyor (telif kararı, KARARLAR 54): koordinatlar o WikiArt görseline göre, `gorsel` alanı kaynak anahtarı (`wikiart:<adres>`). `denetle.py` yerel kopyası olmayan eserde artık bu anahtarı karşılaştırır (önceden boş sayılıyor, görsel değişimi yakalanmıyordu). Doğrulama WikiArt'ın büyük kopyasından (oranları aynı); Höch'ün görseli yalnız 375×471.
  - Plan Parti 3 (İş 154, PR #174) aynı anda başka bir oturumda yapıldı ve önce birleşti; bu iş main'in üstüne birleştirildi ve İş 155 / 1.71.4 olarak yeniden numaralandı (kayıtlar dosyanın sonunda, anahtarlar çakışmıyor).
  - Uygulama kodu değişmedi; yalnız veri, `denetle.py`'deki görsel adı satırı, DURUM/DEVIR, README satırları ve sürüm (yama: `sw.js`, `js/surum.js`, sürüm testleri).
- İş 156 (Emre: "Galeri'deki tasarımı seviyorum ama etrafımdan sayfanın çok karanlık olduğu, gözü yorduğu dönüşünü aldım; karanlığı azaltmayı ve renkler sağda kaldığı için solu parlatmayı deneyelim"). Sürüm 1.71.5.
  - Önce Galeri'ye geçici bir deneme seçici kondu (Mevcut / Aydınlık / Sol parlak / İkisi; Vercel önizlemesinde telefonda denendi). Emre **Aydınlık**'ı seçti ("aydınlık iyi oldu onu yayına al"); seçici ve öteki varyantlar kaldırıldı.
  - **Yeni varsayılan:** akım kartının perdesi (`.zaman-fon::after`) sol %100 → %78, orta %82 → %52, sağ %35 → %14 zemin; alttaki perde %100 → %80 ve daha kısa (%55 → %45). Tablo `brightness(1.12) saturate(1.05)`. Üst şeritteki küçük resimlerin %80 kararması ve %85 doygunluğu kalktı. Sol hâlâ en koyu bölge (yazı orada). Gece ve Gündüz'de 390×844'te bakıldı.
- İş 157 (Emre: "bazı sanatçıların günün resmi güzel ama bazılarınınki daha iyi olabilir; ben tek tek resimleri seçeceğim resim kötü tuşundan, sen onları o sanatçının günün resmi yap"). Sürüm 1.72.0.
  - **Görüntüleyicide "Günün resmi"** (Görsel kötü'nün yanında; sanatçısı bilinen her eserde, `gizli` kipte yok). Dokununca eser o sanatçının günün resmi olur ("Günün resmi ✓", `aria-pressed`); yeniden dokununca seçim kalkar. Bu cihazda saklanır (`sanat-atlasi:gunun-resmi`, `{sanatçı id: eser anahtarı}`), elle odak (İş 150) gibi: geliştirici modu gerekmez çünkü geliştirici modu ilerlemeyi değiştiriyor.
  - **Kalıcılık:** Ayarlar → "Günün resimleri" (yalnız seçim varken): seçilen sanatçılar, JSON, Kopyala ve "Bu cihazdakileri sil". Emre listeyi gönderince `data/gunun_resimleri.json`'a (`{surum, secim}`) işlenir; bütün cihazlarda geçerli olur. Cihazdaki seçim dosyadakinin önüne geçer.
  - **Kural** (`js/gorsel.js` elle odağın yanında, `ortak.js gununEseri`): seçilen eser sanatçının eser listesinde ve görseli varsa otomatik puanlamanın (İş 83/100) önüne geçer; eser veriden kalkmışsa otomatiğe dönülür. Görsel yine `secilenGorsel` ile (Görsel kötü tercihi geçerli). Seçilen eser yatay da olabilir (Tuval kırpar, Emre'nin kararı). Günün sanatçısı havuzu değişmez (yalnız dikey eseri olanlar): seçim havuzu genişletseydi dosya geç yüklenince günün sanatçısı oturum ortasında değişebilirdi. Dosya `ortak.js gununResimleriYukle` ile bir kez yüklenir; Tuval ve ekran rengi onu bekler (yoksa boş).
  - Görüntüleyicinin eylem satırı artık sarılır: etiketler tek satırda; başyapıtlarda (İncele) ikinci satıra geçer, ⋯ sağda.
  - Testler: `tests/unit/gunun_resmi.test.mjs` (5), `tests/e2e/ayar_gorunum.spec.js` İş 157 (seç → Tuval'de o tablo → Ayarlar'da liste → kaldırınca Mona Lisa'ya dönüş).
- İş 159 (Emre 132 sanatçının günün resmini seçip listeyi gönderdi: "bunları sen kesin ortalayamayacaksın, ben nasıl manuel yapabilirim"). Sürüm 1.72.1 (Yenilikler'e girmedi).
  - `data/gunun_resimleri.json`'a 132 seçim. Hepsi sanatçının eser listesinde bir esere eşleşiyor, hepsi günün sanatçısı havuzunda, hepsinin yerel kopyası var (elle odak işaretlenebilir). 8'i yatay (Bruegel Ölümün Zaferi, Rosso, Th. Rousseau, Canaletto, Ruisdael, Géricault Medusa'nın Salı, Delacroix, Millet): Tuval'de en çok bunlar kırpılır.
  - **Elle ortalama:** Tuval tabloyu `kaplamaKaymasi` ile kırpar; elle odak (İş 150) otomatik yüz odağının önüne geçer ve işaretlenen nokta yatayda ekranın ortasına, dikeyde %36'sına gelir (`TUVAL_HEDEF`; tablonun kenarı ekranın içine giremediği için bazen tam oraya gelemez). "Odağı işaretle" yalnız geliştirici modundaydı (geliştirici modu ilerlemeyi değiştiriyor); artık günün resmi seçilmiş eserde geliştirici modu olmadan da görünür. Mesajı Tuval'deki etkisini söyler. Odaklar yine bu cihazda saklanır, Ayarlar → Elle odaklar'dan kopyalanıp `data/gorsel_odak_elle.json`'a girer.
  - **Sırayla ortala** (Emre: "bunları tekrar bulup mu yapacağım"): Ayarlar → Günün resimleri'nde düğme; depodaki ve bu cihazdaki bütün günün resimleri görüntüleyicide dönem sırasıyla açılır (açıklama satırında "Sanatçı · günün resmi n / N"). 132 eseri tek tek bulmak gerekmez.
  - **Tuval çerçevesi:** odak kipinde tablonun üstünde Tuval'in göstereceği alan çerçevelenir (dışı karartılır), ekran oranından ve odaktan `kaplamaKaymasi` ile aynı hesapla. Kip artık işaretlemeden sonra açık kalır (yeniden dokunup düzeltilir; "Bitti" ile kapanır); kipteyken dokunuş arayüzü gizlemez ve çift dokunuş yakınlaştırmaz. Eser değişince kip kapanır.
- İş 160 (Emre: "Bitti" ve güncel günün resimleri listesi). Sürüm 1.72.2 (yalnız veri: Yenilikler'e girmedi; sürüm, service worker'ın `data/gunun_resimleri.json`'ı yenilemesi için).
  - `data/gunun_resimleri.json` Emre'nin cihazdaki listesiyle aynı yapıldı: 128 seçim. Çıkanlar: Cimabue, Duccio, Pietro Lorenzetti, Botticelli (otomatik seçime döner). Titian: İhtiyatın Alegorisi → Vergi Parası (dikey). Hepsi eşleşiyor, havuzda ve yerel kopyalı.
  - Not: cihazda bir seçimi kaldırmak depodaki seçimi silmez (depodaki geçerli kalır); bu yüzden depo cihazdaki listeye göre yeniden yazıldı.
- İş 161 (Emre: "o kadar uğraştım, değiştirdiğim zaman anlayayım"; "resim kötü tuşunu kaldır, ne işi var orada"). Sürüm 1.73.0.
  - **Odak durumu:** görüntüleyicide odak düğmesi görünen eserde (günün resmi ya da geliştirici modu) durum satırı: "Odak: Elle ortalandı ✓" (bu cihazda; depodakinde "(kalıcı)") ya da "Otomatik (yüz bulma)" / "Otomatik (ortadan)". Sırayla ortala'da yanına sayaç: "ortalanan n / N". Önce hiçbir yerde hangi tablonun elle ortalandığı görünmüyordu.
  - **Sırayla ortala:** odak kipi her eserde kendiliğinden açık (çerçeve hemen görünür, dokunmak yeter); "Bitti" o eserde kipi kapatır. Yeni eserin resmi yüklenince çerçeve yeniden hesaplanır. **Otomatiğe dön** bu cihazdaki elle odağı siler (depodaki elle odak bu düğmeyle silinmez).
  - **"Görsel kötü" düğmesi kalktı:** bütün ana görüntüleyiciler ⋯ menüsünü (`bildir`) taşıyor ve menüde "Kötü görsel" aynı akışı (`kotuGorsel`) çalıştırıyor; ayrı düğme yalnız menüsüz görüntüleyicide kalır (şu an yok; Sırayla ortala'da da yok).
- İş 162 (Emre: Cloudflare Pages'teki yeni adreste iPhone "Response served by service worker has redirections" diyip açmıyor). Sürüm 1.73.1.
  - GitHub hesabı askıya alındı; site Cloudflare Pages'e taşındı (`sanat-atlasi.pages.dev`, Mac'ten `wrangler pages deploy`). Pages `index.html`'i köke 308 ile yönlendiriyor; service worker kabuğu kurarken `index.html`'i izlenmiş bir yönlendirmeyle önbelleğe alıyordu ve sayfa açılışında bu "redirected" yanıtı veriyordu; Safari bunu reddeder (Chromium da: ikinci açılış net::ERR_FAILED, 308 yapan bir yerel sunucuyla yeniden üretildi).
  - Düzeltme (`sw.js`): yönlendirilmiş yanıt önbelleğe temiz kopya olarak yazılır (`yonlendirmesiz`); sayfa açılışında önce kökün kopyası, sonra `index.html`; önbellekte kalmış eski yönlendirilmiş kopya da verilmeden temizlenir. Yerel 308 sunucusunda ikinci açılış, çevrimdışı açılış ve `index.html` çalışıyor.
- İş 163 (Emre 110 elle odak ve 4 günün resmi değişikliğini gönderdi; "hepsini ana sayfada çıkacak resimler için elle ayarladım"). Sürüm 1.73.2.
  - `data/gunun_resimleri.json`: Nolde (Otoportre, WikiArt), Marc (Hayvanların Kaderi) eklendi; Cranach (Salome) ve Michelangelo (Delfi Sibili) değişti: 130 seçim, hepsi eşleşiyor ve havuzda.
  - `data/gorsel_odak_elle.json`: 110 elle odak. 107'sinde tablo Tuval'de boydan boya görünüyor (en/boy ≥ 390/844): orada yalnız yatay konum etkili, Emre de dikeyde hep tablonun altına (%90–100) dokunmuştu. Aynı odak yatay kartlarda (Galeri, Atölye, Konular) object-position olarak kullanıldığından kartlar tablonun dibini gösterecekti. Bu 107'de Emre'nin yatayı aynen, dikey otomatik yüz odağından (yoksa %35); uzun 3 tabloda (dikeyin Tuval'de etkili olduğu) Emre'nin noktası aynen. Tuval kırpması 110 tablonun hiçbirinde değişmiyor (390×844, 375×812, 430×932, 393×852'de hesaplandı); kartların dikey odak ortalaması %95 → %33.
  - Ayarlar → Elle odaklar'a "Bu cihazdakileri sil" (cihazdaki odaklar dosyadakinin önüne geçtiği için, siteye girdikten sonra cihazdakiler silinsin diye).
- İş 164 (Emre: telefondaki ana ekran uygulaması 1.73.1'de kaldı, site 1.73.2). Sürüm değişmedi (sonraki yüklemeyle gider).
  - Canlı sitede yeni kurulum 1.73.2 geliyor (Chromium'da denendi); iPhone ana ekran uygulaması service worker güncellemesini denetlememiş. `js/app.js`: uygulama her öne gelişte `registration.update()` ile yeni sürümü sorar (yeni sürüm zaten indiyse eskisi gibi yenilenir). Emre'ye şimdilik temiz kurulum (yedek → site verilerini sil → yeniden ekle → geri yükle) önerildi; elle odaklar ve günün resimleri sitede olduğu için kayıp yok.
- İş 165 (Emre: "yüksek kalite olmayanlarda yakınlaştırmayı azalt ki görüntü çok bozulmasın"). Sürüm 1.73.3 (İş 164'ün güncelleme denetimiyle birlikte).
  - Rehberli incelemede noktaya yakınlaşmanın üst sınırı görselin çözünürlüğünden (`js/ayrinti.js yakinlasmaSiniri`): bir görsel pikseli en çok 1,5 ekran pikseline yayılır; sınır 1,15–6. En büyük kopyası (4096 px) olan eserde o kopya ekranda değilse onun boyu esas alınır (yakınlaşınca iner). iPhone 13'te (dpr 3) ölçüldü: Arnolfini 2,8–3,8x, Höch (375×471) 1,15x (önce 6x'e kadar). Elle iki parmakla büyütme sınırı değişmedi (6x).
  - "Hikâyesi" bölümü için seçilen 20 resmin görsel kalitesi: 16'sı 4096 px. Uygulamada olmayan Goya *Satürn* ve Bruegel *İkarus* yerine *IV. Carlos ve Ailesi* ve *Felemenk Atasözleri*; 1280 px'lik Artemisia *Judith* (Napoli) yerine Uffizi versiyonu (Q3769169, 4096), Caravaggio *Aziz Matta'nın Çağrılışı* (1280) yerine *Aziz Matta'nın Şehit Edilişi* (Q2338417, 4096) önerildi.
- İş 166 (Emre: 1.73.2'den sonra 1.73.3 de telefona gelmedi). Sürüm 1.73.4.
  - Yerelde Cloudflare gibi 308 yapan sunucuyla yeniden üretildi: dosyalar değişince sayfa yeniden açıldığında yeni service worker arka planda iniyor ama açık sayfa eski kodla kalıyor (yalnız "Yenile" bildirimi); `registration.update()` ile güncelleme sorunsuz kuruluyor. iPhone'da uygulama hızlı kapatılırsa ~100 dosyalık arka plan kurulumunun yarıda kalması da olası.
  - Kayıt ve güncelleme `js/guncelleme.js`'e taşındı (app.js'ten). Ayarlar → **Sürüm → "Yeni sürüm var mı?"**: sitedeki sürümü `sw.js`'ten ağdan okur, farklıysa `update()` ile kurar, bitince sayfayı yeniler; olmazsa hata günlüğüne yazar. `sw.js` kurulumda bir kabuk dosyası inmezse ya da sürüm tutmazsa nedeni sayfaya bildirir (`sw-hata`), sayfa hata günlüğüne yazar; service worker "redundant" olursa da yazılır. Yerelde denendi: 1.73.4 → 1.73.5 düğmeyle kuruldu ve sayfa yenilendi; eksik dosyalı 1.73.6'da günlüğe "Yeni sürüm kurulamadı: css/app.css: 404" düştü.
- İş 167 (Emre: Cloudflare'deki uygulama açılışta siyah ekran, sonra "Safari couldn't open the page because the server stopped responding"; ilk açılış oluyor, kapatıp açınca olmuyor). Sürüm 1.73.5.
  - Neden (güçlü tahmin; iPhone'da denenemedi): Cloudflare Pages yanıtları `content-encoding: br`, `Link` ve 103 Early Hints'le geliyor (GitHub Pages gzip'ti). Service worker kabuk dosyalarını bu başlıklarla önbelleğe yazıyordu; gövde açılmış hâlde saklandığı için WebKit önbellekten verilen kopyayı okurken takılıyor (ilk açılış ağdan, sonrakiler service worker'dan). Cloudflare gibi Brotli + 308 + Link gönderen yerel sunucuda 1.73.4 önbelleğindeki 109 kaydın 105'i `content-encoding: br` başlıklıydı (Chromium bunu tolere ediyor, sorun yeniden üretilemedi).
  - Düzeltme (`sw.js`): önbelleğe yazılan ve sayfaya verilen aynı kökenli yanıtlar yalnız `content-type`, `etag`, `last-modified` başlıklarıyla, yönlendirmesiz yeni yanıt olarak (`temiz`); önbellekte kalmış başlıklı kopyalar verilirken temizlenir (`temizMi`). Sayfa açılışı her zaman temiz kopyadan. `_headers`: `! Link` ile Early Hints/Link başlığı kapatıldı. Aynı yerel sunucuda: 109 kaydın 0'ı başlıklı, 3 yeniden açılış ve çevrimdışı açılış çalışıyor.
- İş 168 (Emre 1.73.5'e geçti, açılış sorunu bitti; hata günlüğünde "Sitede yeni sürüm var ama tarayıcı bulamadı 1.73.4 → 1.73.5"). Sürüm 1.73.6 (sonraki yüklemeyle).
  - Yanlış alarm: öne gelişteki otomatik denetim yeni sürümü düğmeye basılmadan kurmuştu; düğme kurulan bir service worker göremeyince "bulunamadı" yazdı. `guncellemeyiDene(surum)` artık sitedeki sürümün önbelleği (`atlas-kabuk-<sürüm>`) varsa kurulmuş sayar ve sayfayı yeniler.
- İş 169 (Emre: "çoğu resim bir olaya referans olarak yapılıyor ve seyirci bu olayları bilmiyor; bu komplike resimlerin hikâyelerini açıklayıcı şekilde ver"). Sürüm 1.74.0.
  - **Hikâyesi:** `data/eser_hikayeleri.json` (`js/hikaye.js`): eser başına Ne oluyor? (olay), Kim kimdir? (karakter ve nesneler; kutulu olanlar resimde gezilir), Ressamla bağı (varsa), Gözden kaçanlar. Olgu ile yorum ayrılır; tartışmalı yorumlar "düşünülür", "anlatılır", "bir yorum" diye işaretlenir. Anahtar rehberli incelemeyle aynı (QID ya da sanatçı|başlık).
  - **Görüntüleyici:** eserin hikâyesi varsa "Hikâyesi" düğmesi; alttan açılan panel; "Karakterleri resimde gör · N" rehberli incelemenin altyapısıyla (numaralı noktalar, yakınlaşma, Önceki/Sonraki/Bitir) karakterleri gezer. Hikâye bulucu `gorselTercihi`'nde olduğundan her görüntüleyicide (Tuval, Galeri, sanatçı, konu, arama, harita, koleksiyon) çıkar; veri ilk açılışta yüklenir, gelince düğme belirir. Başyapıt sayfasında görselin altında "Hikâyesi" bölümü.
  - **İlk 5 hikâye:** Caravaggio *Golyat'ın Başıyla Davut* (Q2627056), Velázquez *Nedimeler* (Q208758), Géricault *Medusa'nın Salı* (Q212616), Artemisia Gentileschi *Holofernes'in Başını Kesen Judith* (Uffizi, Q3769169), Holbein *Elçiler* (Q1212937). Karakter kutuları: Medusa, Judith ve Elçiler'de rehberli incelemenin doğrulanmış noktaları; Davut ve Nedimeler'de yeni, 1280 px'lik kopyada ızgarayla seçilip kırpılarak doğrulandı. Delacroix'nın Medusa'da poz verdiği figür kesin eşlenemediği için yalnız metinde, kutusuz.
  - Kalan 15 (onaylı liste): Goya *IV. Carlos ve Ailesi*, *3 Mayıs 1808*; David *Marat'nın Ölümü*; Manet *Maximilian'ın İnfazı*; Rembrandt *Gece Devriyesi*, *Müsrif Oğulun Dönüşü*; Botticelli *İlkbahar*; Tiziano *Bakkhus ve Ariadne*; Bruegel *Felemenk Atasözleri*; Delacroix *Sardanapalus'un Ölümü*; Millais *Ophelia*; Caravaggio *Aziz Matta'nın Şehit Edilişi*; Veronese *Kana'da Düğün*; El Greco *Orgaz Kontu'nun Gömülmesi*; Bosch *Dünyevi Zevkler Bahçesi*.
  - `404.html` (İş 169 ile): Cloudflare Pages kökte 404.html yoksa olmayan her dosya için ana sayfayı 200 ile veriyor (tek sayfa uygulaması varsayımı); uygulama isteğe bağlı veri dosyalarının yokluğunu 404'ten anlıyor. 404.html ile gerçek 404 döner.
- İş 170 (Emre: GitHub hesabı yeniden açıldı; "değişiklikleri oradan yapalım", "Vercel işini halledelim, hesap yine sıkıntıya girmesin").
  - Hesap kapalıyken yerelde biriken İş 161–169 commit'leri GitHub'a gönderildi ve main'e birleştirildi.
  - **Yayın otomatik:** `.github/workflows/yayinla.yml` main'e her birleştirmede yalnız sitenin dosyalarını (testler, scripts, tools, referans, tasarim-A, .md'ler hariç; ~7.800 dosya, ~330 MB) Cloudflare Pages'e (`sanat-atlasi.pages.dev`) `wrangler pages deploy` ile yükler. Depo sırrı `CLOUDFLARE_API_TOKEN` yoksa yükleme adımı atlanır. Mac'ten elle yükleme gerekmez.
  - **GitHub'da daha az otomatik iş:** Vercel kalıyor (Emre kullanacak) ama `vercel.json` ile sessiz (`github.silent`): PR'lara ve commit'lere yorum yazmıyor, her güncellemede e-posta gelmesin. Önizleme ve yayın eskisi gibi. Testler artık yalnız PR'da çalışır (main'e birleştirince ikinci kez çalışmıyordu). Değişiklikler daha az PR'da toplanacak.

## İş 171 (Tasarım B, Fable)

Emre `tasarim-B/ONERILER.md`'deki 17 maddenin hepsini onayladı; tek değişiklik: haritadaki durak ve seviye sembolleri aynen kalır, madalyon (halka, yıldız, nabız, kilit) onların çevresine kurulur. Sürüm 1.76.0.

### Grup 1–4 · Bugün yürüyüşü

- **Yürüyüş uygulamada** (`js/yuruyus.js`, `js/ekranlar/bugun.js`): `deneme/yuruyus.html`'deki kamera mantığı aynen taşındı (uzun kenar 4000 birim, kart altta ve üstte denenir, ayrıntının en çok göründüğü yerleşim seçilir, resim hep ekranı kaplar). Sahne ekrana sabit, sayfa pencereyle kayar ve adıma oturur (`scroll-snap`). Yürüyüşü olmayan sanatçıda (ya da `data/yuruyus.json` yoksa) eski tek ekran kalır.
- **Günün eseri = yürüyüş eseri.** Elle seçilen günün resmi (Ayarlar → Günün resimleri) yürüyüşü olan sanatçıda kullanılmaz: noktalar tek bir resme göre çizildi. Açılış karesi yine elle odakla (`gorsel_odak_elle.json`) ortalanır.
- **Günün ressamı 145 sanatçıdan** (`js/gunun.js` → `yuruyusHavuzu`). Dikey resim şartı kalktı: kamera yatay resmi de ekrana kaplıyor. Havuz değiştiği için bugünün ressamı bir kereliğine değişir.
- **Eğim (telefonu çevirince):** yürüyüşte resmin kendisi dönmez (kamerayla çakışıyordu); üstünden geçen ışık, adın katmanlı kayması ve "Hareketi aç" düğmesi eskisi gibi (`js/egim.js` sınıfları ve değişkenleri yürüyüşün köküne de yazar).
- **"Günün resmi" seçimi** (görüntüleyicideki düğme, Ayarlar → Günün resimleri) yürüyüşü olan sanatçıda Bugün'ü etkilemez. `data/gunun_resimleri.json`'daki 130 seçimin 64'ü yürüyüş eserinden farklı; talimat gereği yürüyüş eseri kazanır. Düğmenin kalıp kalmayacağı Emre'ye soruldu. Eski yol (yürüyüşsüz tek ekran, otomatik ve elle seçim) testlerde `window.__atlasYuruyusYok` ile sınanıyor.
- **Sekme çubuğu** yürürken aşağı kayıp gizlenir; yukarı kaydırınca, kapakta ve sonda geri gelir. Kartların altında çubuğun yeri boş bırakıldı ki geri gelince kartı örtmesin.
- **Yürüyüşün sonu:** Hayatı'ndan sonra "Resmi gezdin.", pirinç "Bugünkü tur" kartı, sanatçı sayfası, bütün eserleri, adını dinle. Başlıkta sanatçının adına ek getirmedim (Monet'yi, Goya'yı gibi ekler yabancı adlarda yanlış çıkabiliyor).
- **Okuma yazısı Newsreader** eklendi (`--okuma`), şimdilik yalnız yürüyüşte; diğer ekranlara 5. grupta yayılacak. Pirinç vurgu `--pirinc`.
- **Hareket ayarı:** Kapalı'da ve sistemin "hareketi azalt"ında kamera adıma anında geçer, açılıştaki uzaklaşma olmaz; Sade'de ok zıplamaz.
- Testler: `tests/unit/yuruyus.test.mjs` (havuz, 145 eserin bütün ayrıntılarında kartın ayrıntıyı kapatmaması), `tests/e2e/gunun.spec.js` (adımlar, siyah boşluk yok, sekme çubuğu, son). "Bugün tek ekran, kaydırma yok" testi yeni düzene uyarlandı.

### Grup 5–6 · Tasarım dili ve sekmeler

- **4 sekme:** Bugün · Yolculuk · Galeri · Çalış (`js/ekranlar/ortak.js` → `SEKMELER`). Adresler aynı. Ben (`#/ilerleme`) sekme değil: Bugün'ün sağ üstündeki düğmeden açılır, geri okuyla Bugün'e döner; Ben ve Ayarlar'da Bugün sekmesi seçili görünür. Koleksiyon Galeri sekmesine bağlandı.
- **Çalış rozeti:** bugünkü turda bekleyen kart sayısı (Bugün'ün sonundaki ve Çalış'taki sayıyla aynı hesap, `turBilgisi('karisik')`); 0 olunca kalkar.
- **Başlıklar:** Göz At → Galeri, Pekiştir → Çalış, İlerleme → Ben (sekme adıyla aynı; üstteki küçük etiketler kalktı).
- **Okuma yazısı:** 21 px ve altındaki bütün Bodoni metinler (66 kural) Newsreader'a geçti; Bodoni yalnız başlıklarda ve büyük sayılarda. Kenar boşluğu 22 → 24 px.
- **Pirinç** (`--pirinc`; Gündüz'de koyusu): etkin sekme ve rozet. Düğmeler ve ilerleme çizgileri, o ekranlar yeniden çizildikçe (soru, harita, Çalış, Galeri) pirince geçecek; tablodan gelen renk arka plan ışığında kalıyor. 325 yerde kullanılan `--vurgu` tek seferde değiştirilmedi (kırılma riski).
- Testler: sekme sayısı 5 → 4 (`harita.spec`), "başka sekmeden dönünce" testi Defter yerine Çalış sekmesini kullanır, başlık adları; `cilalama.spec` İş 71 testi çubuğun yerini açılış animasyonu bittikten sonra ölçer (yarı yarıya kırılıyordu: ölçüm animasyonun ortasına denk geliyordu).

### Grup 7 · Soru ve cevap

- Öğrenme mantığına ve soru türlerine dokunulmadı; işaretleme ve `data-test`'ler aynı. Eklenenler: arkada eserin bulanık ışığı (`.soru-isik`, 400'lük kopya), parça parça ilerleme çizgisi (tur 24 karttan uzunsa eski tek çizgi), cevap yaprağında **Leitner satırı** (`kutuSatiri`: altı nokta, "N. kutu · X gün sonra tekrar"; yanlışta "Baştan · bu turda yine gelecek").
- Son nokta yalnız kutu bu cevapla gerçekten ilerlediyse canlanır (vadesi gelmemiş kartta doğru cevap kutuyu ilerletmez; o zaman yazı gerçek tarihi söyler).
- Şıklar 72 px, harf etiketleri (A/B/C/D) gizlendi; ana düğme pirinç ve 58 px.
- Test: `tests/e2e/tasarim_b.spec.js`.

### Grup 8–10 · Harita, durak penceresi, seviye sonu

- **Semboller aynen** (Emre'nin şartı): durakların çizimleri ve dosyaları değişmedi. Madalyon sembolün çevresine, arkasına kuruldu (`madalyonHtml`, `.durak-halka`): pirinç ilerleme halkası (kazanılan yıldız / 3), altında üç yıldız, sıradaki durakta nabız, kilitli durakta kesik halka ve küçük kilit.
- **Sıradaki durağın etiketi:** bölümün adı ve sıradaki iş ("Kolay · 8 soru seni bekliyor"; üç yıldızsa "Üç yıldız tamam"). Durak haritanın en altındaysa etiket sembolün üstüne geçer (sekme çubuğunun altında kalıyordu); kenara yakın duraklarda içe yaslanır.
- **Durak penceresi:** başlıkta aynı sembol madalyonda; seviyeler merdiven: Tanış → Kolay → Orta → Zor (geçilen pirinç tikli, sıradaki vurgulu, kilitli olan neden kilitli olduğunu söyler). "Tanıtım" düğmesi merdivenin ilk basamağı oldu (`data-test="harita-tanitim"` onunla taşındı). Altta tek büyük düğme: sıradaki seviyeye başla (`data-test="harita-basla"`).
- **Seviye sonu:** sergi duvarı, yüzde ve salon yolu aynen duruyor; araya durağın sembolü madalyonda eklendi: halka eski yıldızdan yenisine çizilir, sembol "basılır", yeni yıldız sırayla gelir. Roma rakamlı mühür önerisi sembolle değiştirildi.
- **Gezginin kendiliğinden yürümesi eklenmedi:** İş 90/92'de Emre "sürekli yürümesin, bir seviyeye bastığında yürüsün" demişti; bu davranış korunuyor. Haritaya dönünce ilerleyen şey durağın halkası ve yıldızı.
- Testler: `tasarim_b.spec.js` (madalyon, etiket, merdiven), `harita.spec.js`'e seviye sonu madalyonu.

### Grup 11, 12, 14 · Çalış, Galeri, rozetler

- **Çalış:** bugünkü tur kartı aynen (Emre'nin İş 97'de seçtiği tablo düğmesi korunuyor); altındaki satırlar "Başka turlar" 2×2 ızgarası oldu: Hatalarım (varsa, tam genişlik), Döneme göre (sayfadaki salonlara kaydırır), Bölüm turu, Konu turu. `data-test`'ler aynı.
- **Galeri:** en üstte Başyapıtlar rafı (10 kart; hikâyesi olan, sonra rehberli incelemesi olan, sonra açık sanatçılar önce), altında iki kısayol: Karşılaştır (en çok karıştırılan ikili; yoksa açık ilk iki akım) ve Koleksiyon. Öneride dört haplı üst menünün kalkması vardı; hapları bıraktım: Başyapıtlar, Konular ve Zaman'a tek dokunuşla götürüyorlar ve testler onlara bağlı. Rafın yeri baştan ayrılır (sonradan açılınca sayfa kayıyordu).
- **Rozetler** (`eserRozetleri`, `rozetleriEkle`): hikâyesi olan esere kitap, rehberli incelemesi olana büyüteç. Galeri rafında adıyla ("Hikâye", "6 ayrıntı"), başyapıt listesinde ve sanatçı sayfasındaki eser şeridinde yalnız ikon. Görüntüleyicide düğmeler zaten adlıydı.
- Testler: `tasarim_b.spec.js`'e Galeri/Çalış testi; `cilalama.spec` İş 73 testi ilk akım kartını ekrana kaydırır (artık rafın altında); `soru_turlari.spec` soruyu başlık adıyla arar.

### Grup 13, 15, 16, 17 · Kurs rozeti, hareket, Ben, dönem kutlaması

- **Kurs rozeti** (Yolculuk, sol üstte sabit): "9 / 57 konu · Sıradaki: Konu 12", halkayla. Dokununca alttan panel: sıradaki konunun adı, kaç sanatçı açılacağı ve "İşlendi yap"; işlenince harita olduğu yerde yeniden çizilir ve panel yeni sıradakiyle açık kalır. Bütün konuların listesi (kitaplık) Ben sayfasında kaldı ("Bütün konular" bağlantısı): kitaplığı panele taşımak Ben'deki testli düzeni ikiye bölecekti.
- **Hareket:** büyük sayılar ekran ilk açılınca sayarak gelir (`[data-say]`: Çalış'taki kart sayısı, Ben'deki sanatçı sayısı; Sade ve Kapalı'da doğrudan yazılır). Düğme, satır ve arama kutusu basınca 0,97'ye küçülür. Uygulamanın mevcut geçişleri (dokunulan resmin büyüyerek açılması, sekmeler arası kayma, alttan pencereler) İş 52–86'da zaten vardı; değiştirilmedi.
- **Ben:** Koleksiyonum satırının altına Ayarlar satırı eklendi (dişli ikonu sağ üstte duruyor). Sanatçı, başyapıt ve ayarlar sayfaları 5. gruptaki yazı değişikliğiyle yeni dile geçti; düzenleri aynı.
- **Dönem kutlaması:** bir durağın üçüncü yıldızıyla dönemin bütün durakları üç yıldız olduysa seviye sonunda "… tamamlandı" şeridi çıkar. Haritada büyük mühür ve kamera kayışı yapılmadı (haritanın sepya/renkli açılma düzeni zaten dönemi gösteriyor; ikisi üst üste binecekti).
- Testler: `tasarim_b.spec.js`'e kurs rozeti testi.

### İnceleme sonrası (Emre: eser adları, "Günün resmi" düğmesi, ana ekran denetimi)

- **Eser adları Türkçe:** Bugün'de ve yürüyüşte eser adı `data/eser_adlari_tr.json`'dan (QID ya da "sanatçı|başlık" anahtarı; `yuruyusEserAdi`). 145 eserin 132'sinde Türkçe ad bulundu; kalan 13'ünde kayıttaki ad olduğu gibi (çoğu zaten Türkçe).
- **"Günün resmi" düğmesi kalktı** (görüntüleyici). Ayarlar'daki bölüm "Ana ekranın resimleri" oldu: seçim listesi yok; "Sırayla ortala" yürüyüş eserlerini dönem sırasıyla açar (odak, yürüyüşte kullanılan görselin adına kaydedilir). Elle odaklar (depo ve cihaz) açılış karesinde kullanılmaya devam ediyor. `data/gunun_resimleri.json` ve eski seçim kodu yürüyüşsüz yedek yol için duruyor.
- **Açılış karesi** artık odağı yatayda ortaya, dikeyde ekranın %36'sına koyar (eski Tuval ve "Sırayla ortala" çerçevesiyle aynı; önce ekranın ortasındaydı, yüzler adın arkasına yaklaşıyordu).
- **Büyük kopya karartması düzeltildi:** en büyük kopya devreye girerken resim bir an siyaha düşüyordu (denetimde bazı kareler siyah çıktı). Büyük kopya önce arkada çözülüyor, sonra tek karede yerine geçiyor.
- **Ana ekran denetimi:** 145 açılış karesi 390×844, 375×667 ve 430×932'de çekilip tek tek bakıldı. Düzeltmeler yeni `data/yuruyus_odak.json` dosyasında (anahtar: yerel görsel adı): `odak` (13 eser), `yakin` (açılışta biraz yakınlaşma; ana konu resmin alt yarısındaysa adın arkasında kalmasın, 7 eser), `kirp` (çerçeve, duvar, kâğıt kenarı; 14 eser). Toplam 25 eser. `data/yuruyus.json`'a ve Emre'nin elle odaklarına dokunulmadı; elle odak her zaman önceliklidir (test denetler).
- **Düzeltilmeyenler (Emre'nin elle odakları):** Velázquez (Nedimeler: figürler adın arkasında), Caravaggio (Pavlus yerde, adın arkasında), van Honthorst (müzisyenlerin yüzleri altta), Tintoretto, Mantegna. Bunlar yatay ya da konusu altta olan resimler; istenirse `yakin` ile yakınlaştırılabilir ama elle seçime dokunmamak için bırakıldı.
- **Kırpılamayanlar:** kemerli ya da oval eserler (Parmigianino, El Greco, Salviati, Giotto'nun üçgen tepesi) köşelerdeki boşluk resmin biçiminden; Seurat'nın mavi kenarı ressamın kendi boyadığı çerçeve; Picasso'nun kâğıdı eserin kendisi.
- Temas sayfası: `tasarim-B/ana-ekran-denetim.html` (üç boy, düzeltilenler pirinç çerçeveli).
- Testler: `ayar_gorunum.spec` (düğme yok, ana ekran yürüyüş eserini ve Türkçe adını gösterir, "Sırayla ortala" yürüyüş eserlerini açar), `safari.spec` (düğme listesinden çıktı), `yuruyus.test.mjs` (denetim dosyasının geçerliliği ve odak önceliği).

### Galeri ve sekme çubuğu çizimdeki gibi (Emre: "bu kısımları yapmamışsın")

- **Galeri ana ekranı** `oneri-07-galeri` çizimine göre: haplı üst menü kalktı; arama, Başyapıtlar rafı ("107 eser" bağlantısı Başyapıtlar sayfasına), Akımlar şeridi (küçük resimli kartlar, kilitliler soluk ve "Konu N'de açılır"; "5 / 29 açık" aşağıdaki tam listeye kaydırır), dört kısayol: Konular, Zaman, Karşılaştır, Koleksiyon. Altında eski akım koridoru aynen. Haplar Başyapıtlar, Konular ve Zaman sayfalarında duruyor. `data-test`'ler (`basyapit-giris`, `konu-giris`, `zaman-giris`) yeni bağlantılara taşındı.
- **Sekme çubuğu** çizimdeki ikonlarla (çerçeve, patika, galeri duvarı, kart destesi); kayan hap görünmez, etkin sekmenin ikonu pirinç, yazısı açık ve kalın.
- Testler: `cilalama.spec` dokunma alanı testi Galeri'de dört kısayolu, hapları Başyapıtlar sayfasında ölçer; İş 89 testi (bölüm şeridi geçişsiz) Başyapıtlar sayfasından başlar.

### İş 172 · Bugün'de gezinme, Hızlı ayarlar, Galeri: Müze planı ve Akımlar çarkı (sürüm 1.76.1)

PR 189'daki denemeler örnek alınmadı; main'den yeni dal. Ayarlar, Galeri bölümleri ve akım listesi için çizimler tasarım tuvalinde gösterildi, Emre seçti (Ayarlar "B"; Galeri ve akım listesinin ilk turu beğenilmedi, ikinci turdan "Müze planı" ve "Çark").

- **Bugün · Hayatı düğmesi ve Başa dön:** ismin altındaki sanatçı bağlantısı kalktı (isim zaten aynı sayfayı açıyor); yerinde `data-test="bugun-hayati"`. Yürüyüşün sonunda `data-test="yur-basa"`. Yürüyüşü olmayan resimde Hayatı sanatçı sayfasında olduğu için düğme oraya bağlantıdır.
- **Süzülüş (geçişin kendisi):** düz kaydırma aradaki adımları montaj gibi akıtıyordu, kararan perde de beğenilmedi. Çözüm: sayfa kaydırılmaz. Yazılar yerinde solar, kamera aradaki ayrıntılara uğramadan doğrudan son duruşa süzülür (ortada hafif nefes), buğu yavaşça toplanır ya da dağılır; yazılar görünmezken sayfa tek seferde hedefe konur, yeni yazılar süzülerek gelir. Toplam 2,8 sn (`SUZUL_MS`). Parmak ya da tekerlek araya girerse geçiş hemen yerine oturur. Hareket "Kapalı" ise (ve sistemde hareket azaltma açıksa) doğrudan oraya konur; "Sade"de geçiş kalır (sayfa geçişi sayılır). Kod: `js/yuruyus.js › suzul`.
- **Hızlı ayarlar (seçenek B):** sekme çubuğunun üst kenarında küçük dişli dil (`data-test="hizli-ayar-dil"`, görünen 58×28, dokunma alanı 44 pt). Dokununca ya da yukarı çekince çubuğun arkasından yaprak yükselir: Tema, Hareket, Günlük kart, "Bütün ayarlar". Dil sekme değildir, çubuğun dışında ayrı bir düğmedir (çubuğun sürükleme dinleyicileri dokunuşu sekmeye çevirmesin). Aşağı çekince, perdeye dokununca, Esc ile ve sayfa değişince kapanır. Ayarlar ekranında dil görünmez. Ben sayfasındaki dişli ve Bugün'deki Ben düğmesi yerinde kaldı. Dile yer açmak için Bugün'ün alt yazıları ve aşağı oku 24 px, bildirim 22 px yukarı alındı. Kod: `js/ekranlar/hizliAyar.js`.
- **Galeri · tekrar kalktı:** üstteki Akımlar şeridi, dört kısayol karosu, kayan resim şeridi ve uzun dikey akım listesi kalktı. `data-test="gz-akimlar"` artık çark bölümünde; `konu-giris`, `zaman-giris`, `gz-karsilastir`, `gz-koleksiyon` planın odalarında.
- **Müze planı:** bölümler bir kat planında oda: Zaman koridoru (yüzyıl cetveli; açık yüzyıllar pirinç), Konular kanadı (sahne sayısı ve en çok açık eseri olan konunun kapağı tondo olarak), Karşılaştırma odası (en çok karıştırılan ikili, yoksa açık ilk iki akım; iki çerçeve), Senin odan (Koleksiyon, eser sayısı), Akımlar koridoru (çarka indirir). Duvarlar ızgaranın pirinç zemini, kapılar duvarda açıklık ve çeyrek yay. Başyapıtlar rafı planın üstünde olduğu gibi durur.
- **Akımlar çarkı:** bütün akımlar yatay kayan tek şeritte kemerli kartlar (ortadaki büyük, komşuları soluk); altta parmakla çevrilen çark şeridi izler ve sürer, çarktaki ada dokununca o akım ortaya gelir. Kartların sınıfı `zaman-kart` olarak kaldı (sayfa geçişi testleri ve odak kodu bunu kullanıyor). Galeri'ye dönünce çark son bakılan akımda durur. Galeri yaklaşık 9 ekrandan 2 ekrana indi.
- **Hareket ayarı:** süs hareketleri (plandaki gezen ışık, "Buradasın" nabzı, Başa dön oku) "Sade" ve "Kapalı"da durur; giriş ve yaprak geçişleri "Kapalı"da anlıktır.
- **Kalanlar:** eski listenin CSS'i (`.zaman`, `.gz-perde`, `.gz-akim`, `.gz-kisayol`) dosyada duruyor, kullanılmıyor; ayrı bir temizlikte silinebilir. Süzülüş ve çark gerçek iPhone'da denenmedi (yalnız Chromium).
- **Testler:** yeni `tests/e2e/is172.spec.js` (hızlı ayarlar, plan, çark); `gunun.spec` (Hayatı, Başa dön, süzülüşte sayfanın akmaması), `smoke.spec`, `cilalama.spec` (dokunma alanları planın odalarında; Galeri kısaldığı için kaydırma yerleri 800 px). `harita.spec:85` ve `paket8.spec:25` (asılı tabloların sallanması) bu ortamda bu değişiklikten önce de kırmızıydı.

### 1.76.2 · Sekme çubuğu yine cam (liquid glass)

- Emre'nin isteğiyle Tasarım B'nin "kayan hap görünmez, etkin ikon pirinç" kuralı geri alındı: etkin sekmenin arkasındaki cam hap (İş 24'teki parlak kenarlı, kayarak geçen) yine görünür, etkin ikon ve yazı açık renk. Sekme adları ve ikonları (Bugün, Yolculuk, Galeri, Çalış) ve hızlı ayarlar dili aynen kaldı.

### 1.76.3 · Galeri: açılan hap üst bölümü, ana ekran = çark, kalp, Karşılaştır Çalış'ta

Üç çizim tasarım tuvalinde gösterildi (A · Cam ray, B · Kitabe, C · Açılan hap). Emre "C"yi seçti; önizlemeyi telefonda görünce ikinci turda ana ekranı da değiştirtti: "Başyapıtlar ve Müze planı kısmını değiştirip yeni şekli Galeri yapalım, çarkı resme yaklaştıralım, beğenilenler aramanın yanında küçük kalp, Karşılaştır Çalış'a".

- **Hata:** "Akımlar" hapı Müze planına gidiyordu, akımların kendi sayfası yoktu. Artık Galeri'nin ana ekranı (`#/gozat`) akımların sayfası: üst bölüm + çark + bütün akımların zaman sırasıyla dizini (`data-test="akim-dizin"`, satırlar `akim-dizin-satir`; kilitliler "Konu N'de açılır"). İlk turda açılan ayrı `#/akimlar` adresi birleştirilmeden kalktı.
- **Kalkanlar (Emre'nin isteği):** Galeri ana ekranındaki Başyapıtlar rafı (`gz-raf`, `gz-raf-kart`) ve Müze planı (`gz-plan`, `plan-akimlar`). Başyapıtlar, Konular ve Zaman haplarda (`basyapit-giris`, `konu-giris`, `zaman-giris` korundu).
- **Üst bölüm (Galeri ve alt sayfaları):** "Galeri" başlığı 32 px, arama aynı satırda (kısa yazı "Sanatçı, eser ara"; erişilebilir adı tam), yanında kalp. Altında dört ikon hapı (48 pt): etkin olan genişler, adını ve kısa alt yazısını gösterir; ötekiler yalnız ikon (adları ekran okuyucuya açık). Sınıf `.bolumler` ve bağlantılar korundu (İş 89 geçişsiz bölüm değişimi aynen çalışır); `akimlar-giris` yeni `data-test`.
- **Kalp:** `data-test="gz-koleksiyon"` artık aramanın yanındaki yuvarlak düğme (Koleksiyon'a götürür); koleksiyonda eser varsa dolu.
- **Karşılaştır:** `data-test="gz-karsilastir"` Çalış › Başka turlar ızgarasında bir karo (en çok karıştırılan ikili, yoksa açık ilk iki akım; `karsilastirSecimi` aynen).
- **Çark resme yakın:** kemer 204 → 172 px, kartın altındaki üç küçük resim ve dolu "Salona gir" düğmesi kalktı (yerinde küçük yazı; kartın tamamı salona götürür), çark adın hemen altında. 390×844'te kemer ve çark aynı ekranda (test denetler).
- **Animasyon:** sayfa her bölümde yeniden çizildiği için CSS geçişi yerine anahtar kare: yeni hap açılır, önceki kapanır (aynı eğri, toplam genişlik sabit), yazı hafif gecikmeyle gelir. Aynı bölüm ikinci kez çizilirse ("Yükleniyor…" → içerik) geçiş eksi gecikmeyle kaldığı yerden sürer, bitmişse haplar hareketsiz. Hareket "Kapalı"da ve sistemde hareket azaltma açıkken animasyon yok.
- **Dokunulmayanlar:** alt sekme çubuğu (cam hap), veri dosyaları.
- **Kalanlar:** rafın ve planın CSS'i (`.gz-raf`, `.gz-plan`, `.oda-*`) dosyada duruyor, kullanılmıyor; ayrı bir temizlikte silinebilir. Gerçek iPhone'da yalnız Emre'nin önizlemesiyle görüldü; testler Chromium'da.
- **CI notu:** ilk itişte `cilalama.spec` İş 75 (kenardan geri kaydırma, kaydırma yeri) GitHub'da kırıldı; yerelde 26 denemede 3 kez, main'de 16'da 0. Kök nedeni bulunamadı (geri dönüşte sayfa 890 yerine 589'da kalıyordu, sayfa boyu aynıydı); Müze planı kalkınca yeni ana ekranda 30 denemede görülmedi.
- **Testler:** `is172.spec` (ana ekran: raf/plan yok, kalp, haplar, Çalış'ta Karşılaştır; çark resme yakın; akım dizini; açılan hap), `tasarim_b.spec` ve `cilalama.spec` uyarlandı, `paket8` (sürüm).

### 1.76.4 · Galeri: Başyapıtlar "Vitrin", Konular "Sekmeli ızgara"

Her sayfa için üç çizim tasarım tuvalinde gösterildi (mevcut ekran görüntüsü ve sorun notlarıyla). Emre Başyapıtlar'da "A · Vitrin"i, Konular'da "A · Sekmeli ızgara"yı seçti. Zaman'da "C · Yıl kadranı"nı beğendi ama sıkışık buldu; üç ferah çizim (C1–C3) tuvalde, seçimini bekliyor: Zaman sayfası bu kayıtta değişmedi.

- **Dokunulmayanlar:** Galeri'nin üst bölümü (başlık, arama, kalp, haplar), ana ekrandaki çark, cam sekme çubuğu, veri dosyaları.
- **Başyapıtlar:** yapışkan dönem hapları (`data-test="by-donemler"`; "Hepsi" + haritanın 9 dönemi, sayılarıyla). Altında sahne (`by-sahne`): öne çıkan en çok 4 eser; hikâyesi olanlar başta, kalan yerler açık sanatçıların eserlerinden her gün başka yerden başlayarak dolar (`oneCikanlar`, js/basyapit.js; birim testli). Kartta "Hikâye" ve "N ayrıntı" rozetleri (var olan `eserRozetleri`). "Hepsi"de her dönemden iki eser ve "… eserin hepsi" düğmesi (`by-hepsi`); bir dönem seçilince o dönemin bütün eserleri akım başlıklarıyla, her beşincisi geniş. Seçim sayfa değiştirmez (gövde yerinde çizilir), oturum boyunca hatırlanır.
- **Konular:** gruplar yapışkan sekmeler (`konu-grup-serit` korundu). `#/konular` son bakılan grubu açar; `#/konular/<tür>` aynı sayfanın o sekmesi (eski ayrı grup sayfası ve "hepsi" bağlantısı kalktı). Sekme ya da yana kaydırma grubu değiştirir; yığında yer değiştirir (geri ile gruplar arasında dolaşılmaz). Konular çoktan aza sıralı (veride birkaç yerde sıra bozuktu; görünümde sıralanır, veri değişmedi). İlk konu büyük, kalanı iki sütun; kartın köşesindeki sayı düğmesi (`kn-resimler`) konu sayfasına girmeden "Bütün resimler" duvarını açar. Kapağın arkasındaki deste kalktı (kart sayısı arttı, ekran kalabalıklaşıyordu).
- **Hareket:** Tam'da sahne 6 sn'de bir kendi kendine değişir (CSS; zamanlayıcı yok), resim yavaşça yakınlaşır, kartlar görününce sırayla belirir, grup değişince içerik geçiş yönünden kayar. Sade'de süsler (yavaş yakınlaşma, kendi kendine değişme) durur; noktalar ve kaydırma çalışır. Kapalı'da ve sistemde hareket azaltma açıkken her şey anlık.
- **Temizlik:** eski sayfaların stilleri (`.vitrin*`, `.bsy-*`, `.konu-izgara`, `.konu-deste`, `.konu-kapak`, `.konu-grup*`, `.konu-hepsi`; 85 kural, ~540 satır) css/app.css'ten silindi. `vitrin-kart`, `vitrin-ad`, `vitrin-akim`, `konu-kart` sınıfları kanca olarak kaldı (kart büyüyerek açılma geçişi ve testler kullanıyor).
- **Kalanlar:** bir dönemin sayfası uzun olabiliyor (Rönesans 33 eser ≈ 9 ekran); gerçek iPhone'da denenmedi (yalnız Chromium, 390×844).
- **Testler:** yeni `tests/e2e/galeri_sayfalari.spec.js`; `cilalama.spec` İş 55 (sekmeler) ve İş 89 (konu grupları kardeş bölüm) uyarlandı; `basyapit.test.mjs` (öne çıkanlar), `paket8` (sürüm).

### 1.76.5 · Galeri: Zaman "Yıl kadranı"

Emre: "zaman kısmının içi çok karışık ve işlevsiz; uygulamanın geri kalanıyla uyumlu hale getir". 1.76.4'te beğenilen ama sıkışık bulunan "C · Yıl kadranı" fikri ferah biçimde uygulandı.

- **Kalkanlar:** üst üste binen akım bantları ve sanatçı şeritleri (`zaman-bant`, `zaman-cubuk`), iki parmakla/± ile yakınlaştırma, alttan çıkan sanatçı kartı (`zaman-kart`), `seritle`/`sanatciSeritleri`/`akimBantlari`/`centikler`/`pxSinirla` ve stilleri (~290 satır).
- **Yeni:** üstte yapışkan okuyucu: yüzyıl evresi ("XVI. yüzyıl başı"), büyük serif yıl, "N sanatçı hayatta", iki yanda ‹ › (on yıl). Altında yatay kayan cetvel (yılda 4 px, 1250–2000): her on yılın yoğunluk çubuğu en kalabalık akımın renginde (yalnız kilitli sanatçı varsa soluk), çentikler ve yüzyıl rakamları, ortada çarkınki gibi pirinç elmas ibre. Cetvele dokunulan yıl ibreye gelir; klavyede `role="slider"` (oklar 1 yıl, Page 10 yıl, Home/End).
- **Liste:** o yıl hayatta olanlar akımlarına göre (akım sırasıyla, renk noktası ve sayı), satırda küçük resim, ad, o yılki yaşı ve yılları, hayatının neresinde olduğunu gösteren ince çizgi. Açık sanatçı sanatçı sayfasına götürür; kilitli soluk, "Konu N'de açılır". Kişiler değişmeden yıl ilerlerse yalnız yaş ve çizgiler güncellenir (liste yeniden çizilmez). Seçilen yıl oturum boyunca hatırlanır (`d.zamanYil`).
- **Testler:** `kesif.spec` K2 ve `kesif.test.mjs` K2 yeniden yazıldı; `paket8` (sürüm).
### 1.77.0 · Bugün'ün üstündeki beyaz hale kalktı (Gündüz)

Emre: "ana sayfada gündüz temasında sayfanın en üstündeki beyaz haleyi kaldır". Hale, tarih etiketinin ("12 KASIM") ve üst etiketlerin gölgesiydi: gölge zeminin renginden (`--bg-rgb`) yapılıyordu. Gece'de bu koyu bir gölge ve göze batmıyor; Gündüz'de açık kâğıt rengi olduğu için tablonun üstünde beyaz bir parıltıya dönüşüyordu. Gündüz'de Bugün sahnesinde gölge artık tablonun kendi koyu tonundan (`--golge-rgb`), sahnedeki ad ve düğmelerin gölgesiyle aynı. Üst bölümdeki hap da aynı tona geçti. Gece'ye dokunulmadı.

### 1.77.0 · Renkli Gündüz: renkler günün tablosundan

Emre: "gündüz teması çok beyaz ve parlak … bu bir resim tarihi uygulaması, bu kadar sade olmamalı"; ilk denemede elle çizilen ekranlar için: "daha önce var olan yazıları neden sildin … özünü bozma uygulamanın"; ardından: "renklerin seçimi günün resimlerine göre ayarlansın … tema o renklere göre değişsin, ayarlardan değiştirme seçeneği ekleriz".

- **Yalnız renk değişir.** Düzen, yazılar, çark, Çalış'taki arka plan tablosu, düğmeler aynı. Paletin değişkenleri (`js/gunduzRenk.js`, `paletDegiskenleri`) kökün satır içi stiline yazılır ve temanın sabit Gündüz değerlerinin önüne geçer: zemin, kart, çizgi, mürekkepler, pirinç, durum çubuğu, `--band` (sekme çubuğu, Galeri'deki çarkın diski, dişli), `--altin` (seçili sekmenin cam hapı, çarkın ibresi), `--etiket` (üst etiketler). Öğe kuralları `css/app.css` sonunda `:root[data-tema='gunduz'][data-gunduz]` altında. Görüntüleyici ve Bugün'deki yürüyüş kendi koyu renklerinde (değişkenleri yerel); tablodan gelen `--vurgu` (dolu düğmeler, ilerleme) eskisi gibi o an gösterilen eserden. Yolculuk haritasına dokunulmadı.
- **Ayarlar → Gündüz rengi:** Günün resmi (varsayılan), Lapis, Pompei, Bakır yeşili, Safran, Nötr kâğıt (eski Gündüz). Renk seçmek temayı Gündüz yapar. Ayar `ilerleme.ayarlar.gunduzRenk`; yedekle gider gelir, tanınmayan değer varsayılana döner.
- **Otomatik palet nasıl seçilir:** median-cut paleti (6 renk) renkleri ortalayıp kahverengiye çeviriyordu (Pontormo bile `#795f42`); eski tablolarda renkler ayrıca çok soluk (Pontormo'nun "mavi" cüppesi `rgb(136,143,151)`). Bu yüzden ayrı bir ton hesabı (`js/renk.js` `tonlariHesapla`): sarı vernik yarı yarıya dengelenir (gri dünya), pikseller altı aileye (kırmızı, turuncu, okr, yeşil, mavi, mor) renkliliğin karesiyle ağırlıklı toplanır. **Bant** tablonun kimlik rengi: kırmızı/yeşil/mavi/mor ailesinden payı en az %5 olan en büyüğü; yoksa siena. **Vurgu** banttan en az 45° ayrışan en büyük aile (okr ve turuncu altına çekilir); bant sienaysa tablonun altını. **Kâğıt** tablonun açık alanlarının tonunda. Denenenler: Pontormo ve Tizian lacivert + altın, van Eyck yeşil + kırmızı, Gece Kahvesi şarap kırmızısı + altın, Caravaggio ve Klimt siena + altın, Monet mavi. Açıklıklar sabit aralıkta ve kontrast denetimli (mürekkep ve bant yazısı ≥ 7:1, diğer yazılar ≥ 4,5:1; birim testi 500 rastgele tabloda denetler). Renksiz tablo (gravür) Lapis'e düşer.
- **Ne zaman:** palet günün sanatçısıyla `localStorage` `sanat-atlasi:gunduz-renk`'te saklanır, sonraki açılışlarda beklemeden gelir. Günün sanatçısı değişince (ertesi gün, "başka sanatçı") önce eldeki renkle açılır, tablonun tonları gelince geçer. Görsel açılmazsa (çevrimdışı) saklanmaz, sonra yeniden denenir. Tonlar IndexedDB'de ayrı anahtarla (`ton:<url>`) önbellekli.
- **Önceki karar değişti:** İş 140'ta zemin ve panellerin tablodan boyanması bilerek alınmamıştı (Emre o zaman sabit nötr kâğıt istedi). Emre bu kez açıkça istedi; eski hali "Nötr kâğıt" olarak duruyor.
- **Hazır paletler** tasarım tuvalinden; kontrast testinde düşenler koyulaştırıldı (Lapis ve Safran'da pirinç, Bakır yeşilinde bant).
- **Galeri'nin arkası** (Emre: "galerinin arkasındaki beyazlığa da bir fikir üret"): tuvalde üç fikir gösterildi (salon duvarı, tablonun bulanık ışığı, damask duvar kumaşı). Emre C'yi seçti: "c güzel oldu her dönemin kendine uygun sembolleriyle arka planı yap". Çarkın bölümü (`.cark`) ince bir duvar kumaşı gibi döşenir: haritanın 9 döneminin (js/harita.js `BOLGELER`) her birinin kendi sembolleri (Orta Çağ: Gotik dörtyaprak ve haç; Rönesans: daire içinde kare ve Floransa zambağı; Barok: akantus kıvrımı ve inci; Klasisizm ve Geç Barok: defne çelengi; Rokoko ve Neoklasisizm: deniz kabuğu; Romantizmden Realizme: hilal, yıldız, dalga; Empresyonizm: fırça vuruşları ve ışık noktaları; Post-Empresyonizm ve Sembolizm: sarmal ve göz; Modern: daire, üçgen, kare). Desenler 96×96 SVG karolar, CSS maskesi olarak; renk paletin bandından (Nötr ve Gece'de mürekkep), Gündüz'de %13, Gece'de %7 opaklık. Çark dönüp dönem değişince `data-donem` güncellenir, desen 0,6 sn'de belirir. Karolar tasarım tuvalinde küçük bir üreticiyle hesaplandı (hilal ve sarmal geometrisi), çıktısı css/app.css'te sabit. Gece'de de var (soluk); Emre istemezse yalnız Gündüz'e alınır.

### 1.77.1 · Haritada "Tanış" çalışıyor; kilit dik

Emre: "haritadaki tanış kısmı çalışmıyor, bir de kilit sembolü ters duruyor".
- **Tanış:** durak penceresindeki Tanış (`#/pekistir/bolum/<id>/tanitim`) sorusuz bir tur açıyor, kuyruğu boş. `kartCiz` önce "tur bitti mi?" diye baktığı için tanışma hiç gösterilmeden özete, özet de tanıtımda haritaya geri dönüyordu. Tanışma denetimi bitti denetiminin önüne alındı; tanışma bitince tanıtım işaretlenir ve harita açılır. Kolay/Orta'dan önceki ilk tanışma zaten soru kuyruğu dolu olduğu için çalışıyordu.
- **Kilit:** madalyonun ilerleme halkasını tepeden başlatmak için `.durak-halka svg` -90° döndürülüyordu; seçici içteki kilit ikonunu da yakalıyordu, kilit yan yatıyordu (ve 22 px'e geriliyordu). Seçici `.durak-halka > svg` oldu.
- Yeni `tests/e2e/harita_tanis.spec.js` (iki test, düzeltmeden önce ikisi de düşüyordu). Yalnız düzeltme olduğu için Yenilikler'e satır eklenmedi.
- **Temsil dışı eser:** Emre, Gotik çarkının kemerindeki Bonaventura Berlinghieri'nin Aziz Francesco panosu (Pescia, 1235; Q3947103) için: "bu resmi kullanma hiçbir yerde". Yeni `js/temsil.js` (`TEMSIL_DISI`, `temsilOlabilir`). Bu liste temsil eden her seçicide uygulanır:
  - `enBilinen`: çarkın kemeri ve önizlemeleri, haritadaki durak resmi, Zaman, sayfa rengi;
  - `gununEseri`: günün resmi;
  - `enBilinenEserler`: akım sayfası;
  - `kapakSec`: konu kapakları;
  - Galeri'nin başyapıt yükleyicisi: Başyapıtlar, öne çıkanlar ve vitrin.

  `basyapitlariAl` veri doğrulaması olduğu için ona dokunulmadı. Eser, Berlinghieri'nin eser listesinde ve pekiştirmede kalır; o da kaldırılsın derse listeye bir satır yeter. Gotik'in kemerine şimdi Berlinghieri'nin Uffizi diptiği geliyor. Testler: `tests/unit/temsil.test.mjs` ve `tests/e2e/temsil.spec.js` (e2e düzeltmeden önce düşüyordu).
- **Gotik'in kemer resmi elle:** Diptik de beğenilmedi (Emre: "gotik resmi bi daha değiştir"). `js/temsil.js` `AKIM_KAPAK` ile akımın çarktaki kemer resmi QID ile seçilebiliyor. Gotik'e Duccio'nun Rucellai Madonnası (Q948745, Uffizi, 1285) kondu: dönemin en bilinen panosu, üçgen alınlığı kemere oturuyor. Seçilen eser önizleme çerçevelerinde de başa geçiyor. Simone Martini'nin Annunciation'ı zaten haritadaki durakta kullanıldığı için seçilmedi. Öteki akımlar eskisi gibi: en eski açık sanatçının en bilinen eseri.

### 1.78.0 · Uluslararası Gotik, Gotik'e katıldı

Emre: "uluslararası gotikle normal gotiği uygulamada birleştir, 2 sanatçı çok az ayrı bir sekme için".

- **Veri değişmedi.** CLAUDE.md içerik alanlarına dokunmayı yasaklıyor (`akim` bir içerik alanı). Birleştirme yükleme anında bellekte yapılıyor: `js/birlesme.js` (`BIRLESEN_AKIMLAR = { 'Uluslararası Gotik': 'Gotik' }`). Geri almak ya da başka bir akımı birleştirmek için bu tek satır değişir.
- **Sanatçılar:** Limbourg kardeşler ve Gentile da Fabriano Gotik'te (Gotik 10 → 12 sanatçı). `app.js` sanatçıları ve akımları `sanatcilariBirlestir` ve `akimlariBirlestir` ile alır.
- **Akımlar:** Uluslararası Gotik listeden çıktı. Komşu listelerinde adı Gotik oldu (Kuzey Rönesansı: Gotik, Erken Rönesans, Flaman Barok); Gotik'in kendi komşuları Erken Rönesans ve Romanesk. `sira` değerleri değişmedi, haritanın dönem aralıkları (`BOLGELER`) aynı.
- **Metinler:** `akim_bilgi.json`'daki Uluslararası Gotik metni Gotik metninin sonuna eklenir, dönem "12. yüzyıl – y. 1425" olur. Bu dosya üç yerde yükleniyordu (akım sayfası, Bugün, harita); üçü de `akimBilgisiBirlestir`'den geçer. "Nasıl tanınır?" maddelerinden üçü (kıvrımlı çizgiler ve süslü giysiler, saray hayatı ve doğa, minyatür el yazmaları) "(Uluslararası Gotik)" ekiyle Gotik'in sonuna eklenir. "Altın ve parlak renkler" maddesi alınmadı, çünkü Gotik'teki altın zeminle çakışıyor. Hikâye ve notlardaki "Uluslararası Gotik" geçişleri üslubun adı olarak kaldı.
- **İlerleme:** Uluslararası Gotik'in seviye kaydı Gotik'inkine katılır: yüksek seviye kalır, eşitse son cevaplar birleşir. Bu `ilerlemeDogrula`'da yapılır, yani açılışta ve yedekten geri yüklemede; açılışta kaydedildiği için bir kez kalıcı olur. Çalışma geçmişindeki günlük akım sayıları Gotik altında toplanır. Sanatçıların Leitner kutuları (`sanatci`, `akim`) sanatçıya bağlı olduğu için olduğu gibi kaldı. Limbourg ve Gentile için "Hangi akım?" sorusunun doğru cevabı artık Gotik.
- **Eski adresler:** `#/akim/Uluslararası Gotik` ve `#/pekistir/donem/Uluslararası Gotik` yönlendiricide Gotik'e çevrilir.
- **Bırakılanlar:** `js/cerceve.js`, `js/harfler.js` ve akım sayfasındaki `USLUPLAR`'da Uluslararası Gotik satırları duruyor. Artık kullanılmıyorlar, zararsızlar; birleştirme geri alınırsa hazır kalsınlar diye silinmedi. `tests/unit/celdirici.test.mjs`'deki akım sorusu testi ham `akimlar.json`'la çeldirici mantığını sınıyor, değiştirilmedi.
- **Testler:** yeni `tests/unit/birlesme.test.mjs` (5 test); `paket8` (sürüm).
- **Ek düzeltme (Bugün'ün tablosu):** PR'da GitHub CI'da `ayar_gorunum` İş 144 iki kez düştü; main'de aynı gün geçti, bu bilgisayarda (CI'nın Chromium sürümüyle de) geçiyordu. CI günlüğüne göre tablo önce 1280'likle yükleniyor, sonra `js/keskin.js` onu en büyük kopyayla değiştiriyor. `tuvalOdagi` kaydırmayı yalnız ilk yüklemeden sonra ve bir kez hesaplıyordu; odak verisi bu geçişte gelirse görselin boyu 0 okunuyor, kaydırma hiç uygulanmıyordu. Bu PR yükleme sırasını biraz kaydırdığı için CI bu pencereye düşüyor olmalı (kesin olarak yeniden üretilemedi). Artık kaydırma her `load`'da ve odak verisi gelince yeniden hesaplanıyor; boy belli değilse bir sonraki yüklemeyi bekliyor.

### 1.78.1 · Haritada Uluslararası Gotik durağı geri geldi

Emre: "haritada bir tane sembolü kaldırmışsın, onu geri ekle; içine uluslararası gotik ve normal gotikten sanatçıları koy, hepsini değil de diğer seviyelerde ortalama kaç sanatçı varsa o kadar koy".

- 1.78.0'da Limbourg kardeşler ve Gentile Gotik'in son konu kümesine katılmıştı; Orta Çağ'ın üçüncü durağı (el yazması sembolü, `3-1`) haritadan kalkmıştı.
- `bolumleriKur` (js/bolum.js): akımı birleşmiş sanatçılar (`birlesen`, js/birlesme.js) hedef akımın konu kümelerine girmez; kendi durakları hedef akımın duraklarının sonuna eklenir. Durak, haritadaki bütün durakların ortalama sanatçı sayısına (4,3 → 4; ortanca da 4) hedef akımın zamanca en yakın, yani en geç doğan sanatçılarıyla tamamlanır: Simone Martini (Avignon'daki üslubu Uluslararası Gotik'e zemin hazırladı; basyapitlar.json) ve Ambrogio Lorenzetti. Durak: Limbourg kardeşler, Simone Martini, Ambrogio Lorenzetti, Gentile da Fabriano (konu 6 ve 10).
- Tamamlayan iki sanatçı Gotik'in 2. durağında da kalır. Oradan alınsalardı o durak 2 sanatçıya düşerdi (en az 3); ayrıca `2-1`, `2-2` durakları birleşmeden önceki hâliyle aynı kalır, kayıtlı ilerlemeleri bozulmaz.
- Durağın kimliği birleşmeden önceki `3-1` (`BIRLESEN_DURAKLAR`): o duraktaki yıldızlar ve tanışma kaydı geri gelir. Adı "Gotik · 3. bölüm"; haritadaki yeri ve sembolü `harita.json`'daki Orta Çağ'ın üçüncü yeri (veri değişmedi).
- Testler: `tests/unit/birlesme.test.mjs`'e durak testi; `paket8` (sürüm).

### İş 173 · Zayıf görseller için daha büyük kopyalar (sürüm 1.78.2)

Emre: "uygulamada kaliteli olmayan resimlerin daha kaliteli olanları var mı araştır", ardından "bunları indirmek için bir betik oluştur". Araştırma raporu `reports/Zayıf görseller için yüksek çözünürlük.md`, notlar ve 2.918 zayıf eserin listesi `research_notes/` altında.

- **AIC'deki 843 px tavanı bir kod hatasıydı.** AIC'nin IIIF sunucusu yalnız `843,` `1686,` `3000,` isteklerini geçiriyor. `full/max`, `!s,s` ve başka genişlikler 403 alıyor. `devasa_indir.py` dikey eserlerde genişliği orana göre hesaplıyordu (ör. `2440,`), 403 alıp 843'e düşüyordu. 2026-11-13'te denendi:
  - `3000,` dikey eserde de geçiyor ve uzun kenarı 3000'e sığdırıyor (5257×6464 → 2440×3000).
  - Özgünden büyütmüyor (1646×2250 → 1646×2250).
  - Özgünden geniş `1686,` isteği 843'e yönleniyor.

  Yeni `aic_iiif_adaylari` yalnız bu üç isteği yapar; NGA'nın IIIF yolu değişmedi. Referer taklidi denenmedi ve önerilmez (erişim denetimini aşmak olur).
- **SMK (Statens Museum for Kunst):**
  - Eser eşleşmesi yalnız Wikidata'daki envanter numarasıyla (P217, niteleyicisi P195 = Q671384; adı doğrulandı) yapılır. Birden çok SMK numarası varsa alınmaz.
  - Görsel SMK açık API'sinin `image_native` alanından gelir. Müze kamu malı demeli (`public_domain`, PD Mark 1.0) ve sanatçı 1955'ten önce ölmüş olmalı.
  - Zayıf listedeki 7 eserin hepsinde SMK görseli 1600 px (IIIF taraması yok; bizimki 537–768 px).
  - Küçük hâli `kalite_tara`'nın fark karması ve renk denetiminden geçmeli.
  - Uygulama altyazısında "SMK – Statens Museum for Kunst" (`js/gorsel.js` `KAYNAK_ADI`).
- **Commons'un eser bağlantısı (P6243, "digital representation of"):** `kalite_tara.py` artık `haswbstatement:P6243=<eser QID>` aramasıyla eserin kaydına bağlı Commons dosyalarını da aday alır. Kabul kuralları aynı (oran %5, ≥ 2000 px ve ≥ 1,25 kat, fark karması ≤ 12, renkli, inceleme sayfası). Sonuçlar `gorseller_devasa/.bilgi/kalite_p6243.json`'da saklanır. Başarısız istek saklanmaz. Commons API bu ortamın IP'sine "too many requests" verdiği için arama burada canlı denenemedi; sözdizimi belgelere dayanıyor, Mac'te ilk çalıştırmada görülecek.
- **`scripts/daha_buyuk.py`:** AIC → SMK → `kalite_tara` sırası.
  - Yeni kopya elimizdekinin ≥ 1,25 katı ve ≥ 1600 px olmalı; `r2_yukle` 1600 altını yüklemez. En/boy oranı en çok %3 farklı olmalı.
  - Eski en büyük kopya `gorseller_devasa/.onceki/`'de saklanır. 1280'lik 1280 px'ten küçükse yeni kopyadan yeniden üretilir.
  - Ad `data/daha_buyuk.json`'a yazılır; `r2_yukle.py` bunları sürüm ekli adla yükler.
  - `--dene` yalnız sayar, `--yalniz` adım seçer.
  - Linux'ta sips yerine Pillow ile uçtan uca denendi: iki AIC eseri 1152 → 2250 ve 1037 → 3000 px; iki SMK eseri 768 → 1600 px oldu, benzerlik denetiminden geçti.
- **Bilerek yapılmayanlar:**
  - WikiArt özgünleri: telifli eserler, kopyalamak politika kararı, Emre'nin kararı bekleniyor.
  - Google Arts & Culture: yalnız elle, kamu malı eserlerde.
  - Louvre, NG London, Orsay, Uffizi, Prado: toplu indirmeye açık, lisansı doğrulanmış kaynak bulunamadı.
  - Met: özgünler zaten küçük.
- **Bırakılan bulgu:** Wikimedia 2026'da standart dışı küçük resim genişliklerini kısıtlıyor. Uygulamanın ana yolu standart (`ADIMLAR`), ama yedek adres `gorselYedek` → `resimUrl(g.d, 800)` standart dışı. Ayrı iş olarak düzeltilebilir.
- **Testler:** `tests/py/test_daha_buyuk.py` (20 test, ağsız), CI'da `python3 -m unittest discover -s tests/py`. Sürüm 1.78.2 (yalnız altyazıya SMK adı eklendi; düzeltme sürümü olduğu için Yenilikler'e girmedi).

### 1.78.3 · Çalış · Ders düzeni için altyapı (arayüz yok)

Emre: "fable için işin angarya kısmını yapabileceğin bir bölüm var mı çalışma kısmı için" → "başla". Ders düzeninin arayüzünü ve yeni metinlerini Fable yapacak (tasarım: https://claude.ai/artifact/VFJEDsgn6e7278NmuBgsYF). Bu sürüm yalnız onun üstüne kuracağı veriyi ve mantığı hazırlar; uygulamada görünür bir değişiklik yok, bu yüzden Yenilikler'e satır eklenmedi.

- **Kaynak haritası** `data/ders_kaynaklari.json`. Üreten: `scripts/ders/kaynaklar.mjs`; elle düzenlenmez, veri değişince yeniden çalıştırılır. Yeni içerik yazmaz; her akım için dört adımın hangi mevcut veriden besleneceğini gösterir:
  - **Gör:** yürüyüşü yazılmış eserler (`yuruyus.json`); önce kurs sanatçıları, sonra rehberli incelemesi olanlar.
  - **Öğren:** "Nasıl tanınır?" maddeleri ve her madde için en çok 4 **kanıt adayı**. Aday, maddenin anahtar sözcüklerinin (ilk beş harf; en az 2 ve %40) bir eser metninde (yürüyüş noktası, rehberli inceleme noktası, başyapıt yazısı) birlikte geçtiği cümledir. Adaylar ekranda "bu özellik bu eserde" diye gösterilmeden önce doğrulanmalı. Eşik %40'a çıkınca bariz yanlışlar elendi (ör. "keskin çapraz çizgiler" cümlesi "keskin çizgi, pürüzsüz yüzey" maddesine aday sayılıyordu).
  - **Ayırt et:** görünür komşu akımlar. Her çift için şunlar çıkarılır: iki akımın "Nasıl tanınır?" madde sayısı (fark tablosu, uygulamadaki akım karşılaştırma sayfası gibi, yeni metin yazmadan bunlarla yan yana kurulabilir), `akim_bilgi.json`'da öteki akımın adının geçtiği cümleler ve iki tarafın en bilinen 3 eseri.
  - **Sına · "Neden?":** her sanatçı için `taninma`, tanıma notu ve `kurs_notu` var mı, hangisi kullanılır.
- **Eksik raporu** `referans/ders_eksikler.md` (aynı betik): 28 ders.
  - Gör verisi olmayanlar: Dada, Sürrealizm, Savaş sonrası figürasyon.
  - Kanıt adayı bulunamayan madde: 43 / 115.
  - Karşılaştırma cümlesi olmayan komşu çifti: 27 / 74.
  - "Neden?" kaynağı olmayan sanatçı yok.
- **Ders mantığı** `js/ders.js` (arayüzsüz, birim testli):
  - Kayıt: `ilerleme.dersler[akım] = { gor, ogren, ayirt, sina }`, her adım `{ i: 0–1, t: bitiş günü }`.
  - Adımlar yalnız artar. Sına %75'te (haritadaki geçme sınırı), ötekiler tamamında biter.
  - Adımlar sırayla önerilir ama kilitlenmez: ders öğretmek içindir, sınav kapısı değil.
  - `bugununDersi`: Yolculuk'taki "Buradasın" durağının akımı (dersi bitmediyse), değilse dönem sırasıyla ilk bitmemiş açık akım.
  - `derslerDogrula` `ilerlemeDogrula`'ya bağlı: kayıt yedekle gider gelir, eski yedekler boş dersle yüklenir, birleşen akımın kaydı hedefe katılır.
  - `js/ders.js` kayıt doğrulamasından açılışta yüklendiği için service worker kabuğuna eklendi (sürüm 1.78.3).
- Testler: `tests/unit/ders.test.mjs` (kayıt, bugünün dersi, doğrulama ve yedek, kaynak haritasının uygulama verisiyle tutarlılığı).
- **Kaynaklar genişletildi** (Emre: "hepsini yap ama tasarım kısmına dokunma onu fable yapsın"):
  - Öğren'in kanıt adaylarına eser notları (`eser_notlari.json`, yalnız sanatçının doğrulanmış eser listesindeki eserler) eklendi.
  - Esere bağlı olmayan "genel" adaylar ayrı tutuluyor: `taninma`, tanıma notu, `kurs_notu`, dönem metni. Bunlar kanıt değil, açıklama adayı.
  - Kanıt adayı olmayan madde 43'ten 26'ya indi.
- **Doğrulama** (`data/ders_dogrulama.json`): 513 adayın hepsi (308 esere bağlı, 205 genel) tek tek okundu.
  - Karar madde başına verilir: aynı cümle iki maddeye aday olabiliyor ve maddeye göre karar değişiyor.
  - Sonuç: 395 doğru, 66 belirsiz, 52 yanlış.
  - Yanlışların çoğu karşılaştırma cümleleri (özelliği öteki sanatçıya veren "…'den şununla ayrılır" cümleleri) ve özelliğin tersini söyleyen cümleler (ör. "ten fırça izi bırakmadan boyanmış" → "görünür fırça izi" maddesi; "siyah ayakkabılar" → "siyah yok denecek kadar az" maddesi).
  - Doğrulama cümleye göre yapıldı; görseller ayrıca açılmadı (kaynak metinler zaten denetlenmiş içerik).
  - Doğrulanmış eser kanıtı olmayan madde: 35 / 115. Bunlar Fable'ın ya da Emre'nin yazacağı gerçek eksikler.
  - Kaynak haritasındaki her adayın `durum` alanı var (`dogrulandi` / `belirsiz` / `yanlis`). Ekranda yalnız `dogrulandi` olanlar kanıt olarak gösterilir.
  - Test: her adayın kararı olmalı ve her karar var olan bir adaya ait olmalı. Veri değişip yeni aday çıkarsa test düşer, karar istenir.
- **Ayırt et eserleri** (`data/ders_ayirt_eserleri.json`): her akımdan 1–3 temsilci eser, öncelik sırasıyla (69 eser, 28 akım).
  - Öneri, eserde doğrulanmış özellik sayısından (×3), yürüyüşünden (+2) ve bilinirlikten (`sl`) hesaplandı. Hepsi görsellerinden oluşturulan tabakalarda gözle kontrol edildi.
  - Elle değiştirilenler:
    - Yüksek Rönesans: önerilen gravür ve karakalem hazırlık çizimi yerine Rafael'in Saka Kuşlu Meryem'i, Mona Lisa ve Âdem'in Yaratılışı.
    - İspanyol Barok: Velázquez'in erken ve karanlık "Öğle Yemeği" yerine Las Meninas.
    - Neoklasisizm: Napolyon portresi yerine Horatii'lerin Yemini ve Kauffman'ın Kornelia'sı.
    - Kübizm: önerilen eser Picasso'nun Mavi Dönem gravürüydü; yerine Vollard Portresi ve Üç Müzisyen.
    - Dada: Dada öncesi resimler yerine Höch'ün mutfak bıçağı kolajı, L.H.O.O.Q. ve Arp'ın rastlantı kolajı.
    - Sürrealizm ve Savaş sonrası figürasyon: yerel kopyası yoktu; WikiArt görsellerine bakılarak seçildi (Belleğin Azmi, İmgelerin İhaneti; Bacon'un Papa çalışması ve Çarmıha Geriliş triptiği).
  - Bir çiftte iki akımın birinci eserleri yan yana; ötekiler yedek. Otomatik "en bilinen eser" önerisi kaldırıldı.
- **Bugün'ün tablosu:** yüz odağı verisi ağ hatasıyla yüklenemezse (`odaklariYukle` null döner) 3 sn arayla en çok 3 kez daha denenir. Önceden o açılışta hiç kaydırılmıyordu. Galeri ve Atölye'deki öteki kullanımlar değişmedi.
- **Kullanılmayan CSS silindi:** İş 172'nin Müze planı (`.gz-plan`, `.gz-plan-harita`, `.oda*`) ve İş 171'in Başyapıtlar rafı (`.gz-raf*`), animasyonlarıyla birlikte; 380 satır. Hâlâ kullanılan `.gz-plan-bas` kaldı. Gruplu seçicilerden yalnız kullanılmayan parçalar çıktı (iki seçici yeniden yazıldı). Galeri, Çalış, Bugün ve Yolculuk tam sayfa görüntüleri eski ve yeni CSS ile piksel piksel aynı. Yöntemin farkı yakaladığı bilerek değiştirilmiş bir CSS'le denetlendi.
- **Test:** `is172` (Galeri: kalp aramayla aynı satırda) tam koşuda bir kez düştü: 4,31 px > 4. Üst bölüm açılırken öğeler sırayla kayarak geliyor ve yük altında ölçüm hareketin ortasına denk geliyordu. Tek başına eski ve yeni CSS ile 8/8 geçiyor. Artık hizalama `expect.poll` ile, hareket bitince denetleniyor.
- **Görsel doğrulama** (Emre: "hepsini yap"):
  - Esere bağlı ve "doğru" ya da "belirsiz" olan 278 kanıt adayının eser görselleri, maddeleriyle numaralı tabakalarda tek tek incelendi.
  - Sonuç: 14 belirsiz doğru oldu (ör. Bellini'nin Madonna del Prato'sunun arkasındaki atmosferli manzara, Campin'in Müjde'sindeki zambak, mum ve kitap). 10 belirsiz yanlış oldu (ör. Loredan portresinde ve Bellini'nin koyu fonlu Meryem'inde manzara yok; Tintoretto'nun Son Akşam Yemeği şölen değil). Doğru sayılan 3 aday belirsize çekildi: Limbourg'un Şubat'ı iki maddede (köylüler var, saray hayatı ve süslü giysi yok) ve Masaccio'nun Çarmıha Geriliş'i (altın zemin var, gerçekçi mekân yok).
  - Toplam: 406 doğru, 62 yanlış, 45 belirsiz.
  - Bakılanlar `g: true`, gerekçesi `n`'de ("görselde …"). Görseli olmayan tek eser: Dalí, The Spectre of Sex-Appeal. Esere bağlı olmayan "genel" adaylara görsel bakılmadı.
- **Testlerde zamanlama yarışları:** `expect(await …)` ve sabit beklemeli (`waitForTimeout`) denetimler tarandı.
  - Durumu DOM'la aynı işleyicide yazan yerler güvenli (rozet, harita yolcusu, indirme işareti kodda doğrulandı). "Kaç kez oldu" türü olumsuz denetimlerdeki beklemeler kasıtlı; dokunulmadı.
  - Takım 4 çekirdekte 6 ve 8 işçiyle yük altında koşturuldu, yarışlar böyle ortaya çıkarıldı.
  - Düzeltilenler (cilalama): service worker sürüm testinde sabit 3 sn bekleme yerine önce sürüm isteği, sonra kurulumun bitmesi bekleniyor; yeniden kurulum beklemesi 15 → 30 sn. Görüntüleyicide çift dokunuşla dönüş, Bugün'deki ismin opaklığı ve Galeri önizlemeleri sabit bekleme yerine `expect.poll` ile denetleniyor.
  - `ekran.spec`'in süre sınırı 60 → 120 sn: tam sayfa görüntüleri yük altında 60 sn'yi aşıyordu.
  - Düzeltmelerden sonra takım 6 işçiyle 189/189 geçti.

### İş 174 · Qwen denetimi doğrulaması ve düzeltmeler (sürüm 1.78.4)

Emre Qwen'in master denetim raporunu getirdi: "iyice incele, hata varsa listele", sonra "hepsini düzelt". Raporun her maddesi kodla ve veriyle karşılaştırıldı; sonuç, raporda yanlış bulunanlar ve yapılanlar `referans/qwen_denetim_dogrulama.md`'de.

- **Elle eser düzeltmeleri** yeni veri dosyasında: `data/eser_duzeltmeleri.json`. `sanatcilar.json`'a ve önbelleğe dokunulmadı; önbellek yeniden üretilse de canlı Wikidata listesi gelse de uygulanır (`duzeltmeleriUygula`, `js/eserler.js`). Eşleşme QID ile.
  - `cikar`: sanatçıya ait olmadığı belli 4 eser o sanatçının listesinden çıktı: Courtauld'daki Cimabue sahtesi, Uffizi Medusa'sı (Leonardo), Bulgarini'nin "Madonna of Humility"si (Lorenzetti; 1353, sanatçı 1348'de öldü), Galle'nin Giulio Romano'dan gravürü. Wikidata P170'te hâlâ bağlı oldukları için kural ("yalnız P170") bunları geçiriyordu.
  - `gorsel_cikar`: başka esere ait görseller yalnız o kayıttan çıkar. Campin "Trinity" (Madonna ve Veronica panelleri), Hogarth "Before" ("After" görselleri), Miró'nun 3 eseri (görsel yerine QRpedia tabelası fotoğrafı; kayıt düşer). Görsel aynı dosya başka kayıtta doğruysa orada kalır; bu yüzden `cikarilan_gorseller.json` kullanılmadı.
  - `muze`: 13 kayıtta müze "Führermuseum" ya da "Munich Central Collecting Point" görünüyordu. Wikidata'daki koleksiyon geçmişine bakılarak bugünkü kurum yazıldı; bugünkü yeri bilinmeyen 3 eserde boş. (Rapor 12 sayıyordu; Rigaud'nun sarıklı otoportresi eksikti.)
  - `tarih`: müze kataloğundan bilinen 5 tarih (Boucher 1739, Rogier y. 1435–1440, Bosch y. 1490–1505, Leonardo y. 1512, Chardin 1738). Önceden bu yıllar yaşamla çeliştiği için gizleniyordu (İş 143); artık doğru yıl görünür.
- **Ortak atıf:** aynı QID iki sanatçının listesindeyse (Uyuyan Venüs Giorgione + Tiziano, Tanrıların Ziyafeti, On Bin Şehit, Kleopatra'nın Ölümü) eser iki listede de kalır. Bu eser sorulunca öteki sanatçı şık olmaz (`haric`, `js/celdirici.js`), ters soruda öteki sanatçının yanlış eseri olarak çıkmaz (`js/ters.js`), görüntüleyici künyesinde "Ayrıca atfedilir: …" yazar. Önceden doğru cevabın öteki adı çeldirici olarak çıkabiliyordu.
- **Wikidata sorguları (kök neden):** tarih yalnız en iyi sıradaki (`wikibase:BestRank`) ve yıl ya da daha ince hassasiyetteki iddialardan alınıyor ("15. yüzyıl" artık 1500 okunmuyor). Derleme sorgusunda koleksiyon bitiş tarihli olmayanlardan, Führermuseum ve Münih Toplama Noktası dışında seçiliyor. Önbellek yeniden üretilmedi (ağ sınırı); bir sonraki üretimde geçerli olur. Bosch gibi aynı sırada iki tarihi olan eserde `MIN` hâlâ erken olanı seçer; onlar `tarih` düzeltmesiyle.
- **Service worker:** dış görsel isteğinde yanıt başlıkları 30 sn'de gelmezse istek iptal edilir. Süre yalnız başlıklara kadar: büyük kopyaların gövdesi inerken kesilmez. Zaman aşımında aynı istek yeniden süresiz beklenmez, hata döner; sayfa yedek görsele düşer.
- **Hata ekranı:** "Failed to fetch" gibi teknik iletiler yerine Türkçe açıklama ve "Yeniden dene" (sayfayı yeniler); teknik ayrıntı katlanmış. Bizim yazdığımız Türkçe iletiler olduğu gibi.
- **Bozuk adres:** `#/sanatci/%ZZ` yakalanmamış URIError atıyordu; artık "Bu adres bozuk" hata ekranı. Yerel sunucu da bozuk adreste çökmüyor (400).
- **Erişilebilirlik:** bellekten dönen sayfada odak başlığa gider (önceden BODY'ye düşüyordu). Görüntüleyici açıkken sayfanın geri kalanı `inert`, Tab görüntüleyicinin düğmeleri arasında döner. Yolculuk başlığı odaklanabilir. Ayarlar'daki indirme sayacı indirme sürerken ekran okuyucuda okunmaz (her görselde değişiyordu); sonuç iletisi okunur. Öteki 11 ileti bölgesi kaldı: boşken bir şey okutmazlar, her biri yalnız kendi düğmesinin sonucunu okutur.
- **Yürüyüş:** yürüyüş eserinin yılı da yaşamla çelişiyorsa gösterilmez (yalnız Solimena 1750 etkileniyordu).
- **IndexedDB:** bağlantı sürüm değişikliği isteyince kapanır, tarayıcı kapatırsa sonraki işlem yeniden açar.
- **Yayın:** `research_notes/` ve `reports/` siteye gitmiyor. `deneme/` sayfaları bilerek yayında kaldı: telefonda deneme için (titreşim, yürüyüş prototipi) ve bir test bunlara bakıyor.
- **Yerel sunucu** bütün ağ arayüzlerinde dinlemeye devam ediyor: iPhone'dan aynı ağda denemek için gerekebilir.
- **Belgeler:** README yayının Cloudflare Pages'te olduğunu anlatıyor; P84 artık kullanılmıyor.
- **Yapılmayanlar (karar ya da kapsam dışı):** telif politikası (11 sanatçı TR/AB'de korumalı) Emre'nin kararı. Onboarding, App Store, Capacitor ve dosya ile yedek yapılmadı: CLAUDE.md'deki tek kullanıcılı PWA kapsamının dışında; dosya ile yedek orada açıkça istenmiyor.
- **Testler:** `tests/unit/duzeltmeler.test.mjs` (düzeltme dosyasının her anahtarı var olan bir kayda işaret ediyor; çıkarılanlar listede yok; Führermuseum hiçbir eserde görünmüyor; ortak atıf şıkları; sorgular), `tests/e2e/denetim_dogrulama.spec.js` (bozuk adres, Türkçe hata, geri dönüş odağı, görüntüleyici Tab, ortak atıf künyesi, Medusa yok). Geri dönüş odağı testi düzeltme kaldırılınca düşüyor (denendi). Tam takım: birim 360/360, uçtan uca 195/195 (4 işçi); Yenilikler testi yeni ilk satıra (1.78.4) göre güncellendi.
- **Önbellek üretimi (ek):** Emre `onbellek.mjs`'i başka bir klasörde (`scripts/.ham/` yok) çalıştırdı: NGA CSV'leri eksikti, AIC her istekte 403 verdi (buradan 200; Mac'in IP'si geçici engellenmiş olabilir). Betik atlanan kaynağın eserlerini sessizce bırakıp dosyayı her sanatçıda üzerine yazıyordu: yaklaşık 340 NGA ve 467 AIC eseri kaybolacaktı. Artık bir kaynak atlanırsa betik sonunda eski dosyayı geri yazar ve uyarır (`EKSIK_KABUL=1` ile yine de yazar). `TAZE=wd` yalnız Wikidata yanıtlarını yeniler; müzeler diskteki kopyadan gelir.
- **Önbellek tazelendi (`scripts/wd_tazele.mjs`):** Mac'te müze API'leri (AIC, Met) 403 verdiği ve NGA CSV'leri olmadığı için tam üretim yapılamadı. Yerine yalnız Wikidata'dan gelen yıl ve müze alanları, mevcut dosyada müzelere gitmeden tazelendi; eser eklenmedi, silinmedi, görsellere dokunulmadı.
  - Yıl kuralı: en iyi sıradaki P571; on yıl ya da daha ince hassasiyet olduğu gibi ("1490'lar" → 1490). Daha kabaysa "en erken tarih" (P1319) ya da "başlangıç" (P580) niteleyicisi; o da yoksa değer yuvarlak değilse (1529, 1769 gibi yanlışlıkla yüzyıl hassasiyetiyle girilmiş) değerin kendisi. 1500, 1650, 1700, 2000 gibi yer tutucular alınmaz. İlk denemede yalnız yıl hassasiyeti alınmıştı; "1490'lar" ve en erken tarihli kayıtlar (Dünyevi Zevkler Bahçesi) gereksiz siliniyordu, kural bu yüzden genişletildi. Aynı kural uygulamanın canlı sorgusunda ve derleme sorgusunda.
  - Sonuç: 241 eserin yılı değişti (ör. San Marco Müjdesi 1500 → 1438, Leonardo'nun Aziz Anna'sı 1511 → 1503), 42 yuvarlak yer tutucu silindi (eser yalnız Wikidata'dan geliyorsa; müze kaynağı varsa eski yıl kalır), 43 müze değişti, 2 tarihsel yer silindi. Yaşamla çelişen yıl 109 → 64.
  - Müze kuralı: eski değer bugünkü koleksiyonlardan biriyse dokunulmaz; değilse müze adı gibi olan bugünkü koleksiyon. Yalnız "… collection" türü aday varken müze adı gibi eski değer korunur (Signac'ta Orsay, "Musées Nationaux Récupération" değil). Kurs eserinin yerine dokunulmaz. Örnekler: Ghent Altarı → Aziz Bavo Katedrali, Bosch'un iki triptiği → Gallerie dell'Accademia, Kutsal ve Dünyasal Aşk → Galleria Borghese.
  - Elle eklenenler: Alba Meryemi'nin müzesi (National Gallery of Art; Wikidata'da yalnız "Andrew W. Mellon collection"), Kayalıklar Meryemi 1483–1486 (Wikidata'da tarih kalmamış), Caravaggio "Taking of Christ" 1602 (Wikidata'da yalnız yüzyıl).

### 1.79.0 · Çalış · Ders düzeni (arayüz)

Emre: "Çalış sekmesini ders düzenine çevir." Tasarım: https://claude.ai/artifact/VFJEDsgn6e7278NmuBgsYF. Her akım bir ders, dört adım: Gör → Öğren → Ayırt et → Sına. 1.78.3'ün altyapısının (`js/ders.js`, `data/ders_kaynaklari.json`) üstüne kuruldu; veri dosyalarına ve mevcut içerik alanlarına dokunulmadı.

- **Dosyalar:**
  - `js/dersIcerik.js` (yeni, saf, birim testli): kaynak haritasından ekranda gösterilecek planı seçer. Doğruluk kuralları tek yerde burada.
  - `js/ekranlar/ders.js` (yeni): Çalış'ın girişi, ders sayfası, Gör, Öğren, Ayırt et.
  - `js/ekranlar/pekistir.js`: Sına için yeni tur kipi `ders` (aynı soru motoru).
  - `js/ders.js`: `dersDurumu` ve `bugununDersi` isteğe bağlı adım listesi alır (üç adımlı dersler). Eski çağrılar değişmeden çalışır.
- **Adresler:** `#/pekistir` (giriş), `#/pekistir/ders/<akım>` (ders sayfası), `…/gor`, `…/ogren`, `…/ayirt`, `…/sina`. Birleşen akımın eski adı (Uluslararası Gotik) yönlendiricide Gotik'e çevrilir.
- **Çalış'ın girişi:** yarım kalan tur (varsa) → Bugünün dersi → Günlük tekrar → Dersler → Başka turlar.
  - Bugünün dersi `bugununDersi`: Yolculuk'taki "Buradasın" durağının akımı; dersi bittiyse dönem sırasıyla ilk bitmemiş açık akım. Kartta adım halkaları (biten ✓, süren "3/7", bekleyen sıra numarası), sıradaki adımın tek cümlelik daveti ve tek düğme.
  - Günlük tekrar: bugünkü karışık turun kart sayısı ve bileşimi (Leitner); sekmedeki rozetle aynı sayı. Mockup'taki "~3 dk" mevcut hesaptan (kart başına 20 sn).
  - Dersler: açık akımlar dönem sırasıyla, her birinde adım çizgileri ve hâli (Sırada / Sürüyor / Bitti); altında kilitli ilk ders ("Konu N'de açılır") ve kalan ders sayısı. 24 kilitli dersi tek tek dizmek sayfayı boşuna uzatırdı.
  - Kapak görseli: dersin Ayırt et için elle seçilmiş birinci eseri (`data/ders_ayirt_eserleri.json`); yeni görsel kaynağı yok.
- **Eski turlar kaybolmadı:** "Başka turlar" ızgarası girişin altında (Hatalarım, Döneme göre, Bölüm turu, Konu turu, Karşılaştır). Eski menü (karışık turun destesi, günlük hedef, salonlar ve seviyeler) olduğu gibi `#/pekistir/donem` adresinde, başlığı "Turlar"; "Döneme göre" karosu onu salonlarda açar. Adres zaten vardı, yeni bir sayfa icat edilmedi.
- **Gör:** dersin kaynak sırasındaki ilk 3 eseri (önce kurs sanatçıları, sonra rehberli incelemesi olanlar). Her eserde önce resmin tamamı, sonra `data/yuruyus.json`'daki ayrıntılar; metinler aynen oradan.
  - Üç eserle sınırlı: İtalyan Barok'ta 13 eser × 6 ayrıntı tek adım için çok uzun. Geri kalan yürüyüşler Bugün'de zaten çıkıyor.
  - Kamera aynı resmin içinde kayıp yakınlaşır (CSS geçişi); ayrıntı üst çubukla metin paneli arasındaki alana oturur. Bugün'deki kaydırmalı yürüyüşün (`js/yuruyus.js`) kodu kullanılmadı: o sayfa kaydırmasına bağlı, burada düğmeyle ilerleniyor. Görsel yolu aynı (`yuruyusAdresleri`).
  - Sahne her temada koyu (görüntüleyici gibi): resmin üstündeki yazı Gündüz'de de okunur.
  - İlerleme görülen ayrıntı / toplam ayrıntı. Yarıda bırakılınca kayıtlı orandan sıradaki ayrıntı bulunur (ayrı konum saklanmaz).
- **Öğren:** her "Nasıl tanınır?" maddesi bir sayfa.
  - Kanıt yalnız `durum: "dogrulandi"` olan `kanit_adaylari`. "yanlis", "belirsiz", "bakilmadi" hiçbir yerde çıkmaz; seçim `ogrenPlani`'nde, birim ve uçtan uca testle denetlenir.
  - Bir maddede en çok 3 eser, eser başına bir cümle (aynı eser iki kaynaktan gelirse ilki). Seçili eserin görseli kırpılmadan (`contain`) gösterilir: cümle çoğu kez eserin bütününü anlatıyor.
  - `genel_adaylar` (doğrulanmışlar, en çok 2) "Açıklama" başlığı altında, sanatçıya aitse adıyla. Kanıt gibi sunulmaz.
  - Doğrulanmış kanıtı olmayan 35 madde eser göstermeden: madde, varsa açıklama ve "Bu özellik için doğrulanmış bir eser örneği henüz yok" notu.
  - Doğrulanmış 242 kanıtın hepsi eser listesinde bulunuyor (birim testi). Bulunamazsa cümle yine gösterilir, yalnız görsel çıkmaz.
- **Ayırt et:** her komşuyla bir ikili; iki akımın birinci eserleri (`eserler.kendi[0]`, `eserler.komsu[0]`) yan yana, hangisinin solda duracağı rastgele. Soru: "Hangisi <akım>?".
  - Cevaptan sonra iki akımın "Nasıl tanınır?" maddeleri iki sütunda, varsa `karsilastirma_cumleleri` kaynağıyla ("Dönem metni · <akım>") ve akım karşılaştırma sayfasının bağlantısı.
  - Doğru ya da yanlış cevap ilerlemeyi değiştirmez: ilerleme görülen ikili sayısıdır (adım öğretmek için, sınav Sına'da).
  - Bütün görünür komşular gösterilir, açık olanlar önce; henüz açılmamış komşu "(henüz açılmadı)" diye belirtilir. Yalnız açık komşularla sınırlamak ilk derste (tek açık akım) adımı boş bırakırdı.
- **Sına:** tur kipi `ders`; "Bu eser kimin?", cevap yaprağı ve Leitner aynı kod.
  - Soru sayısı: tek sanatçılı derste 4, ötekilerde sanatçı sayısı (en az 6, en çok 12); herkes en az bir kez sorulur.
  - Şıklar dönemin seviyesinden bağımsız hep en zor düzende (önce aynı akım, sonra komşular; CLAUDE.md §5).
  - Cevaplar Leitner kutularına, günün kart sayısına ve geçmişe işlenir. Dönemin seviye penceresine yazılmaz (şıklar o seviyenin değil) ve günlük yeni sanatçı sınırına sayılmaz (bölüm turu gibi).
  - İlerleme ilk denemelerin doğru oranı; yalnız artar, %75'te biter (`SINA_GECME`). Yanlışta kart 3–5 kart sonra yine gelir ama orana girmez.
  - Yarım oturum olarak saklanmaz ve yarım kalan başka bir turu silmez (kısa tur; bölüm turuyla aynı kural).
  - "Neden?": mevcut tanıma metni (`taninma` → tanıma notu → `kurs_notu`); kaynak haritasındaki `neden_kaynagi` ile aynı sıra. Yanlış cevapta "Öğren'e dön" bağlantısı.
  - Sorudan önce "yeni sanatçı · önce tanış" ekranı çıkmaz: tanıştırma Gör ve Öğren'in işi.
- **Üç adımlı dersler:** Dada, Sürrealizm ve Savaş sonrası figürasyon için yürüyüş yok. Bu derslerde Gör adımı gösterilmez; ders üç adımla ilerler ve üç adımla biter (ders sayfasında kısa not). Adres elle açılırsa "Gör adımı yakında" yazar. Yürüyüş uydurulmadı.
- **Yeni Türkçe metinler:** yalnız arayüz metni yazıldı (düğmeler, başlıklar, sayaçlar, durum notları, Yenilikler satırı). Olgu taşıyan yeni cümle yok; sanat tarihine dair her cümle mevcut veri dosyalarından aynen gelir. Yazılan her metin bir kez de olgu açısından okundu.
- **Bilerek yazılmayanlar / yapılmayanlar:**
  - Kanıtsız 35 maddeye eser aranmadı. Her biri için görsele bakıp `ders_dogrulama.json`'a karar yazmak gerekir; bu sürümün işi arayüzdü, veri ayrı bir iş.
  - Karşılaştırma cümlesi olmayan 27 ikiliye cümle yazılmadı. İki madde listesi yan yana zaten aynı bilgiyi veriyor; listelerden cümle türetmek yeni bilgi katmaz, yanlış genelleme riski taşır.
  - Mockup'taki "Arka plan / Figür / Mekân" fark tablosu yapılmadı: maddeler bu başlıklara ayrılmış değil; ayırmak yeni içerik yazmak olurdu.
  - Mockup'taki "Kıvrımlar gölgeyle değil, ince altın çizgilerle çizilir…" gibi örnek metinler kullanılmadı (tasarım dolgusu). Gotik'in o maddesi için veride buna benzer bir cümle ("Cüppe kıvrımları gölgeyle değil, çizgiyle belirtilir.") "yanlış" işaretli bir aday; madde kanıtsız gösteriliyor.
  - Mockup'taki adım süreleri ("~4 dk") yazılmadı: ölçülmüş bir süre yok.
  - Sına'da "VI. özelliğe dön" gibi maddeye özel bağlantı yok: sanatçı ile madde arasında doğrulanmış bir eşleme yok; bağlantı Öğren'in başına gider.
  - Tek sanatçılı derslerde (Kübizm, Art Nouveau, Savaş sonrası figürasyon) Sına'nın cevabı hep aynı sanatçı; şıklar komşu akımlardan gelir. Akım sorusu eklenmedi (dersin akımı zaten belli); bu dersler konular işlendikçe kalabalıklaşacak.
- **Görünüm:** bütün sınıflar `.ders-` önekli, renkler tema token'larından. Tek vurgu altın; Gündüz'de yazıda koyu pirinç (açık zeminde 4,5:1 üstü, testle denetlenir). Dokunma hedefleri en az 44 px, alt çubuklar safe-area üstünde. Hareket: Gör'de kameranın kayması ve sayfaların ortak giriş hareketi; "Kapalı"da ikisi de durur.
- **Service worker:** `js/dersIcerik.js` ve `js/ekranlar/ders.js` kabukta; `data/ders_kaynaklari.json` (390 KB) isteğe bağlı listede: dersler çevrimdışı da açılır, dosya inmezse kurulum bozulmaz ve Çalış "Dersler yüklenemedi" notuyla, turlarıyla açılır.
- **Testler:**
  - Birim (`tests/unit/ders.test.mjs`, +6): üç adımlı dersler, Gör planı, Öğren'de yalnız doğrulanmış aday (gerçek ve uydurma veriyle), Ayırt et planı (27 cümlesiz ikili), eser eşleştirme (242 kanıt ve bütün birinci eserler bulunuyor), soru sayısı ve kalınan yer.
  - Uçtan uca (`tests/e2e/ders.spec.js`, 11): giriş ve her adımın açılması, Gör'de ilerleme ve kaldığı yerden devam, Öğren'de doğrulanmamış adayın çıkmaması, Ayırt et'te iki eserin yan yana durması, Sına'da ilerleme ve Leitner, %75 altı, yedekle → geri yükle, üç adımlı ders, Turlar sayfası, Gündüz ve Hareket "Kapalı".
  - Eski menüye bakan 7 test `#/pekistir/donem` adresine taşındı (deste, günlük hedef, salonlar, Atölye arka planı).
  - Ana dalla (1.78.4, İş 174) birleştirildi: `pekistir.js`'te ortak atıf şıkları (`haric`) ile ders kipi birlikte; Yenilikler'de 1.79.0 başta.
  - `cilalama` "görüntüleyici kapanınca sayfa kaldığı yerde" testi tam koşuda bir kez düştü (kaydırma yeri 47 px, beklenen > 50): eserler yüklenirken sayfa henüz uzamamıştı. Kaydırma artık `expect.poll` içinde yineleniyor.
  - Son koşu: birim 369/369, uçtan uca 206/206 (4 işçi), Python 20/20. Önceki koşularda Galeri'nin "Konular: yana kaydırınca grup değişir" testi bir kez yük altında düştü; tek başına 15/15 geçiyor, dokunulmadı.
  - `cilalama` İş 80 testi ana dalda da günün sanatçısına göre düşüyordu: yürüyüşü ayrı büyük kopyayla gelen sanatçıda (145'te 8) Tuval'in en büyük kopyası `y/<sanatçı>.jpg`, test yalnız `d/<ad>.jpg` bekliyordu. Test iki yolu da kabul ediyor; uygulama kodu değişmedi.

### 1.80.0 · Pigment düğmeleri (arayüz)

Emre: "uygulamanın içindeki bütün butonları tekrar tasarla; resim tarihiyle uyumlu olsun, sembolik anlam taşısın; neon ve çok parlak renk olmasın; yapmadan önce seçenekleri göster." İki turda altı seçenek gösterildi (Varak, Pigment, Kitabe; Fırça, Vitray, Tüp). Emre **Pigment**'i seçti: https://claude.ai/artifact/86J5kFXb9Ab3Wz6duhRhU4

- **Fikir:** her işlevin tarihî bir boyası var. Malakit = doğru; sinoper = yanlış; okra ve umbra = yardımcı eylemlerin diski. Renkler `--pg-*` token'ları, Gece ve Gündüz için ayrı tonlar (yazı kontrastı 4,5:1 üstü); `.gor` (görüntüleyici) her temada Gece tonlarını kullanır.
- **Uygulama:** `css/app.css`'in sonunda tek bölüm ("Pigment düğmeleri"); eski kurallar silinmedi, üstüne yazıldı. Tek istisna: `.dugme` köşe yarıçapını `--kose-kart`'a bağlayan `:is(...)` listesinden düğmeler çıkarıldı (liste (0,3,0) özgüllükle hap biçimini eziyordu).
- **Neler değişti:** `.dugme` ve türevleri (hap), dolu düğmeler (`vurgu`, `birincil`, `acik`, cevap yaprağındaki "Sonraki kart / Hangi akım?") tablonun renginde; `.dugme.ince` saydam hap ve başında okra damla (simgesi olan düğmede damla yok); `.ders-dugme.dolu` tablonun renginde; cevap seçenekleri (harf umbra halkada, doğru/yanlış işareti malakit/sinoper diskte); Ayarlar'daki seçenek kutuları ve `.secim-hap` seçili hâli tablonun renginde; sayı adımlayıcı yuvarlak; üst çubuktaki geri/kapat/ayar düğmeleri yuvarlak çerçeveli; Bugün'deki cam düğmelerin ve "Başka turlar" kartlarının simgesi boya diskinde.
- **Simgeler (`js/tasarim.js`):** fırça (Çalış sekmesi), portre çerçevesi (Sanatçı), sütun (Akım sayfası), mühür (Yedekle), kum saati (Geri yükle). `pgDisk(ad, renk)` diski üretir.
- **Emre'nin uygulama sırasındaki iki düzeltmesi:** Galeri sekmesinin simgesi ve Ayarlar (dişli) simgesi **değişmedi** (göz ve pergel denendi, geri alındı).
- **Cevap seçeneklerinde düzen:** tasarımda harf diski adın solundaydı; uygulamada seçenekler iki sütun olduğu için disk adın **üstünde** (solda olsaydı uzun adlara ~105 px kalıyordu). Cevaptan sonra harf gizlenir, işaret diski sağda ortalanır.
- **Bilerek dokunulmayanlar:** tablo görselli kartlar (`.tablo-dugme`, `.eser-dugme`, `.donem-dugme`, `.siradaki-dugme`, `.karisik-dugme`) kendi resimleriyle kalır; aç/kapa anahtarları, sekme çubuğunun cam hapı ve rozet, ders adım halkaları ve ilerleme çizgileri tablonun vurgu rengini kullanmayı sürdürür.
- **Asıl düğmenin rengi (Emre'nin ikinci düzeltmesi):** ilk uygulamada dolu düğmeler hep lapisti. Emre: "bu mavi hep aynı kalıyorsa tasarımını değiştirelim; resme göre değişsin." Dolu düğmeler artık `--pg-asil` = `--vurgu-acik` (ekranın tablosundan gelen renk; yazısı `--vurgu-acik-yazi`). Lapis yalnız disklerde kaldı. Ders ekranları daha önce renk istemiyordu (sabit altın): `kapaklariDoldur` büyük kapağın eseriyle `ekranRengi` çağırır; düğme dersin kapak tablosunun rengini alır.
- **Ana sayfada imza geri geldi:** 1.75.0'da ("C1") `.bugun-tek .bugun-alt .imza-kap` gizlenmişti; kod imzayı üretmeye devam ediyordu. Gizleme kaldırıldı. İmzası olan ressamda eserin adı yazmaz (`.bugun-alt:has(.imza-kap) .bugun-eser`; Emre: "ekran çok kalabalıklaşıyor"); imzası olmayanda eserin adı ve yılı görünür. İmza verisi değişmedi (`data/imzalar.json`: 187 sanatçının 69'unda imza var).
- **Cevap yaprağı sadeleşti (Emre: "bu kısım çok kalabalık ve büyük"):** üstte yalnız sonuç, sanatçı ve eser, ipucu, (yanlışta) Karşılaştır ve iki düğme. Tekrar kutusu, seviye satırı, palet, kaynak satırı ve "hatalı mı?" menüsü kapalı bir `<details>` ("Ayrıntılar", `ortak.js` · `yaprakAyrinti`) altında; üç yaprakta da aynı (karışık/dönem, ters soru, yeni soru türleri). CLAUDE.md §4'ün cevaptan sonra istediği her şey (doğru/yanlış, sanatçı, eser ve yıl, tanıma ipucu, Sanatçı sayfası) açıkta kalır. Kaynak/lisans satırı bir dokunuş uzakta: soru ekranında resmin altında değil, yaprağın "Ayrıntılar"ında; sanatçı sayfası ve görüntüleyicide eskisi gibi açıkta.
- **Testler:** birim 369/369. Uçtan uca: `--sal` (tablonun ipinde sallanması) bekleyen iki test (`paket8` K4, `harita` bölüm) bu ortamda **main'de de** düşüyor (ortamdaki Playwright 1.63, depo 1.56.1'e sabitli; cihaz hareketi benzetimi); bu değişiklikle ilgisi yok, dokunulmadı.

### 1.81.0 · Çalış düğmesi, Galeri dizini, akım açılışı (arayüz)

Emre tuvalde (Design) üç şey istedi ve onayladı ("tam istediğim gibi oldu, yayınla hepsini"):

- **Çalış · Gör düğmesi:** "çok yapay zekâ bir renk" dediği bej hap gitti. Bugünün dersi kartındaki düğme (`.gor-dugme`, 136 px) adımı anlatır: içinde dersin kapak eseri önce bütün görünür, sonra odağa (yüz) yakınlaşır, açılır, ikinci bir noktaya yakınlaşır (11 sn'lik döngü; `gor-yuru`). Üstünden yaldız parıltısı geçer, altın ok dairesi nabız atar. Adım açıklaması ("3 eserde 17 ayrıntı") düğmenin ikinci satırında; Gör adımındayken ayrı davet cümlesi yazılmaz (öteki adımlarda kalır). Ders sayfasındaki düğme eski biçiminde.
- **Çalış · Günlük tekrar:** solda açık derslerin kapaklarından en çok üç kartlık deste (yelpaze gibi açılıp kapanır); "Başlat" hapı yerine oklu daire. Sayı, süre, alt yazı ve dağılım çubuğu aynı.
- **Galeri:** tasarım aynı; "Bütün akımlar" dizini kapalı gelir, başlığın sağındaki **Tümünü gör** ile yerinde açılır ("Gizle" ile kapanır). Seçim oturum boyunca hatırlanır (Galeri'ye geri dönünce aynı hâlde). "zaman sırasıyla" yazısı düğmeye yer açmak için kalktı.
- **Akım sayfası:** açılışta dönemin en bilinen eseri (akım kimliğindeki `enBilinenEserler` sıralamasının ilki; yalnız açık sanatçılardan) kenardan kenara durur; yüzyıl etiketi ve başlık resmin altına oturur, geri düğmesi resmin üstünde. Palet şeridi 8 px'e indi; altında "Arkadaki eser: …" künyesi (dokununca görüntüleyicide açılır). Açık sanatçısı ya da görseli olmayan akımda sahne çizilmez, sayfa eskisi gibi. Sahne her temada koyu (görüntüleyici gibi).
- **Hareket:** hepsi `data-hareket` (Sade: bir kez oynar; Kapalı: durur) ve `prefers-reduced-motion` kurallarına uyar.

### İş 175 · Akım dörtlüsü için yakın okumalar, Parti A (sürüm 1.81.1)

Emre: akım sayfalarındaki "En bilinen eserler" dörtlüsünü 107 başyapıtla aynı düzeye getir; bu turda Gotik → Maniyerizm.

- **Seçim betiği:** `scripts/ayrinti/yardimci/akim_secim.mjs` uygulamanın kendi `enBilinenEserler`'ini ve eser boru hattını bütün konular
  açık sayarak çalıştırır; başyapıtta olmayanları `scripts/ayrinti/akim_secim.json`'a yazar (anahtar, sanatçı, akım, yerel görsel adı,
  4096 var mı; yerel görseli olmayanlar ayrı listede). Eşleşme `eserEslestir` gibi QID ya da `sanatçı|başlık` (Bosch'un Zevk Bahçesi
  kopya birleşmesi yüzünden başlıkla eşleşir). İlk ölçüm: 96 eserin 43'ü başyapıttaydı; 46 yerel görselli, 7 görselsiz eksik.
- **9 yeni başyapıt** (Limbourg · Çok Zengin Saatler'in zodyak insanı yaprağı, Giotto · Ognissanti Madonnası, Botticelli · Venüs'ün Doğuşu,
  Piero · Kırbaçlanma, Dürer · Gergedan, Mona Lisa, Giorgione · Uyuyan Venüs, Bellini · Tanrıların Şöleni, Giulio Romano · Ziyaret):
  İş 8 biçiminde yakın okuma (özet, dört bölüm 255–281 kelime, 3 "Yakından bak") ve İş 151 biçiminde 5–6 rehberli inceleme noktası
  (53 nokta). Toplam 116 başyapıt, 672 nokta. Metinler görsele bakılarak yazıldı, yazıtlar 4096'dan okundu, ayrı bir geçişte denetlendi.
  İki aşamalı doğrulamada 12 kutu düzeltildi. Ayrıntılar, emin olunmayanlar ve kalan üç parti `scripts/ayrinti/DEVIR.md` "Tur 6"da.
- **Künye:** önbellekten. Tek bilinçli sapma Dürer: önbellekte 1512 (Wikidata), baskıda okunan ve gerçek tarih 1515 yazıldı.
  Bellini'nin müzesi önbellekte olmadığı için boş. Ziyaret önbellekteki gibi Giulio Romano'ya bağlı; görseldeki "RAPHAEL VRBINAS F"
  yazısı metinde anılır ("Raffaello atölyesinde, büyük ölçüde Giulio Romano'nun elinden çıktığı düşünülür").
- Uygulama kodu değişmedi (sanatçı sayfası birden çok yakın okumayı zaten listeliyor). Yalnız veri, betik, DEVIR/DURUM, README
  satırları ve yama sürümü; Yenilikler listesine girmedi. Birim 369/369; `ayrinti` ve `paket8` uçtan uca 13/14 (düşen K4 `--sal`
  testi 1.80.0 notundaki gibi main'de de düşüyor).

### İş 176 · Akım dörtlüsü, Parti B + C + D: 37 yakın okuma daha (sürüm 1.81.2)

Emre: "devam et hepsini bitir". İş 175'in kalan üç partisi (İtalyan Barok → Dada) tek turda yapıldı.

- 37 yeni başyapıt (Barok 16, Rokoko → Realizm 9, Empresyonizm → Dada 12), İş 8 biçiminde yakın okuma (dört bölüm 250–264 kelime,
  3 "Yakından bak") ve İş 151 biçiminde 4–6 nokta (197 nokta). Toplam **153 başyapıt, 869 nokta**. Akım dörtlüsünde yerel görselli
  eksik kalmadı (96'nın 89'u başyapıt; 7'sinin yerel görseli yok).
- Yaprak/nüsha durumları açıkça yazıldı: Hiroshige kaydının görseli Hara yaprağı; Hokusai görseli Chicago nüshası; Marc'ın tablosu kayıp
  (eski reprodüksiyon). Künye sapması tek: Artemisia'nın Napoli versiyonu için `tarih` 1612–1613 (önbellekteki kurs notu Uffizi versiyonuna ait).
- Doğrulamada 12 kutu düzeltildi (Gece Devriyesi'nde yanlış tanınan "bayraktar" ve Seurat'da maymun yerine köpeği gösteren kutu dahil).
  Ayrıntılar ve emin olunmayanlar `scripts/ayrinti/DEVIR.md` "Tur 7"de.

### İş 177 · Akım dörtlüsünde elle seçim: Puvis için Çölde Mecdelli Meryem (sürüm 1.81.3)

Emre: Sembolizm dörtlüsündeki Puvis eseri (Tatlı Manzara) kötü görünüyor; görseli 500 px. Yerine Çölde Mecdelli Meryem'i istedi.

- **`js/akim.js` · `DORTLU_SECIMI`:** sanatçı id → dörtlüde gösterilecek eserin anahtarı (QID ya da `sanatçıId|başlık`). Sanatçının
  dörtlüdeki sırası yine en bilinen eserinin sl'sine göre hesaplanır (Puvis yerini korur); yalnız gösterilen eser değişir. Seçilen eser
  bulunamazsa (görseli düşmüş, temsil dışı) eski davranış. `enBilinenEserler`'e üçüncü parametre olarak verilebilir; birim testi eklendi.
- **Q19820268 Çölde Mecdelli Meryem** (Städel, 1870; görsel 1726×2553): yakın okuma (260 kelime) ve 6 nokta. Kırpıntıda sol alttaki
  hayvanın yılan değil **kertenkele** olduğu, arka planın deniz değil kayalık bir ova olduğu görüldü; metin buna göre yazıldı.
- Tatlı Manzara'nın başyapıt kaydı ve noktaları yerinde kaldı (Başyapıtlar listesinde görünmeye devam eder). Toplam 154 başyapıt, 875 nokta.

### İş 178 · Zayıf başyapıt görselleri için daha büyük dosyalar (veri; yükleme Mac'te)

Emre: "yap hepsini" (başyapıtlarda görseli 1700 px'in altında kalanlar). 21 zayıf görsel için Commons'ta aynı eserin daha büyük
dosyası arandı: Wikidata kaydı (P18, P373 kategorisi), "digital representation of" (P6243) ve metin araması; oran farkı ≤ %6,
uzun kenar ≥ max(1,25 × elimizdeki, 1600). Adaylar elimizdekiyle yan yana gözle karşılaştırıldı, kadraj SIFT eşleştirmesiyle ölçüldü.

- **Alınanlar (4):** Caravaggio · Matta'nın Çağrılışı (1280 → 8792 px), Simone Martini · Müjde (844 → 10416), Fra Angelico · San Marco
  Müjdesi (955 → 8646), Domenico di Michelino · Dante (1280 → 5477). `data/gorsel_iyilestirme.json`'a eklendi (İş 84 boru hattı).
- **Noktalar:** yeni fotoğrafların kadrajı biraz farklı (Simone Martini'de kenar boşlukları %4–7). Noktalar adayın Commons'taki küçük hâline
  dönüştürülüp kırpıntıyla doğrulandı ve `scripts/ayrinti/bekleyen_koordinatlar.json`'da bekletiliyor; görsel R2'de yenilenince
  `scripts/ayrinti/yardimci/koordinat_uygula.py` yazar (görsel yenilenmeden noktalar değişmez, yanlış yere kaymaz).
- **Alınmayanlar:** Emre'nin daha önce reddettiği dosyalar (Salviati'nin Louvre dosyası, Poussin'in Lyon dosyası); çerçeveli ya da salon
  fotoğrafları (Boucher · Sarışın Odalık, Rosso, Lorenzetti); filigranlı müze fotoğrafı (Artemisia); başka versiyon olabilecekler (Holman
  Hunt adayı eşleşmedi, Cézanne adayı Orsay versiyonu, bizimki değil); Marc'ın kayıp tablosunun yalnız eskizleri var. Puvis · Tatlı Manzara'nın
  en büyük dosyası 1024 px (1600 eşiğinin altında). Preti, Cranach, Ziyaret, Baldung, van Dyck, Metsys, Kauffman: aday yok.
- **Düzeltme (Emre: "emin misin bak"):** `b_yenile.py` 1280'liği yalnız küçükse (< 1216 px) yeniliyordu; Caravaggio ve Michelino'nun
  1280'liği büyük olduğundan eski kadrajda kalacaktı (görüntüleyici önce onu, sonra yeni en büyük kopyayı gösterir: tablo kayar, noktalar
  ilkinde yanlış yerde durur; Michelino'da oran %5 değişiyor). Artık `gorsel_iyilestirme.json`'daki görsellerde 1280'liğin oranı en büyük
  kopyadan binde 3'ten çok farklıysa da yeniden üretilir (sahte dosyalarla denendi). İlk çalıştırmada daha önceki iyileştirmelerden oranı
  değişmiş olanların 1280'likleri de yenilenebilir (yeni adla yüklenir; zararsız). 400 px ızgara kopyaları (`gorseller/k`, depoda) ve
  `gorsel_oranlari.json` eski kadrajda kalır: ızgarada fark yalnız kenarda, birkaç yüzde.
- **Mac'te sıra:** `caffeinate -i python3 scripts/devasa_indir.py` → `python3 scripts/b_yenile.py` → `python3 scripts/r2_yukle.py --10gb-ustu`
  → `python3 scripts/ayrinti/yardimci/koordinat_uygula.py` → `python3 scripts/ayrinti/denetle.py` → gönder (gorsel_kaynagi, b_yenilenen,
  eser_ayrintilari, bekleyen_koordinatlar).

### İş 179 · Akım sayfasındaki en bilinen eserlerde "İncele" (sürüm 1.81.4)

Emre: akım sayfasında Çok Zengin Saatler'i açınca "İncele" gelmedi. İş 175–177'de dörtlünün bütün eserleri rehberli inceleme aldı, ama
akım sayfası (`js/ekranlar/akim.js`) görüntüleyiciye `ayrintilar` vermiyordu (yalnız başyapıt, sanatçı, konu sayfaları ve günün sanatçısı
veriyordu). Şimdi dörtlüden ve akım karşılaştırmasındaki eserlerden açılan görüntüleyici de `ayrintiBulucu` alır; inceleme verisi akım
sayfası çizilirken yüklenir. Uçtan uca test: Sembolizm dörtlüsünün ilk eseri → İncele → noktalar (düzeltmesiz düştüğü görüldü).


### İş 180 · İncele yeniden: yazısız kamera ve buzlu yazı kartı (sürüm 1.82.0)

Emre, İncele'yi Design tuvalinde birkaç turda birlikte çizdi ("1 2 3 gibi değil, ana sayfadaki gibi yakınlaştırma usulüyle"). Varılan
tasarım uygulamaya geçti (`js/goruntuleyici.js`, `css/app.css` sonundaki İş 180 bölümü):
- **İşaret yok:** numaralı noktalar kalktı; tablonun üstünde hiçbir şey çizilmez (köşelikler "çok köşeli", haleler "vazgeçtim" ile
  denendi ve bırakıldı). Ayrıntıların yeri görünmez dokunma alanı olarak durur: genel bakışta ayrıntının üstüne dokununca kamera oraya gider.
- **Karartma yok:** seçili ayrıntının çevresi kararmaz. Tablo bütün ekranı alır; arkasında tablonun kendi bulanık ışığı (İş 69) daha
  belirgin.
- **Yazı kartı:** Bugün'deki yürüyüş kartının dili: yarı saydam, buzlu kart; üst satır ("2 / 6", genel bakışta "6 ayrıntı"), Bodoni
  başlık, Newsreader metin. Her adımda süzülerek belirir. Ayrıntının ortası tablonun alt %38'indeyse kart üste geçer. Başlığa dokununca yalnız
  başlık kalır (kamera ayrıntıyı yeni boşluğa göre yeniden yerleştirir). Genel bakışta kartta eserin adı.
- **Kamera kartın dışına bakar:** `noktaOdagi` artık `alan: { ust, alt }` alır: ayrıntı kartın ve düğmelerin dışındaki boşluğa sığdırılıp
  onun ortasına konur; kenardaki ayrıntı (ör. alttaki imza) için tablo o pay kadar fazladan kayabilir. Yakınlaşmanın çözünürlük sınırı
  (İş 165) aynen geçerli.
- **Gezinme:** altta küçük geri düğmesi, ayrıntı başına bir parçalı ilerleme çubuğu (parçaya dokununca o ayrıntı), ilerlemeyi halkasında
  gösteren yuvarlak ilerle düğmesi. "Bitir" yazılı düğme yerine kapat düğmesinin solunda küçült simgeli yuvarlak düğme. İki parmakla
  yakınlaştırma ve kaydırma görüntüleyicide zaten vardı, aynen çalışır. Otomatik ilerleme denendi; Emre düğmeli ilerlemeyi seçti.
- Hikâye karakterleri (İş 169) aynı görünümü kullanır. Test: `tests/e2e/ayrinti.spec.js` (kart ayrıntıyı kapatmıyor, üste geçiyor,
  katlanıyor, çubukla atlanıyor), `tests/unit/ayrinti.test.mjs` (`alan`).
### İş 181 · Bugün'de "Hareketi aç" resmi de oynatır (sürüm 1.82.1)

Emre: "hareketi aç desen bile resimde hareket oluşmuyor, sadece ışık süzmesi hareket ediyor". İş 171'den beri Bugün yürüyüşünde resmi
kamera taşıyor (`transform`) ve CSS, kamerayla çakışmasın diye eğimin dönüş/kaymasını resme uygulamıyordu (`translate/rotate: none`);
yalnız ışık ve ad oynuyordu. Şimdi kamera her karede eğimi `js/egim.js`'ten (`egimDegeri`) okur: resim telefonla en çok 14 px kayar ve
ekranın ortası çevresinde en çok 3° döner (perspektifli). Kenar görünmesin diye eğim açıkken resim ekrandan her yana 26 px taşar (kamera
kenarı bu payla sınırlar); eğim kapalıyken kamera eskisi gibi. Test: `tests/e2e/egim.spec.js` (jiroskop olayıyla resmin dönmesi).

### İş 182 · Bugün'de "Hareketi aç" yazısız simge anahtarı (sürüm 1.82.2)

Emre: "ana sayfada Hareketi aç tuşu kalkmış, geri ekle ama yazı olarak değil, sadece simge olarak". Düğme yalnız iOS izni unuttuğunda
çıkıyor, izin verilince ya da iOS hatırlıyorsa kayboluyordu. Şimdi tablonun sağ üstünde ("Ben"in altında) yazısız, yuvarlak bir simge
anahtarı hep durur: hareket açıkken simge okra diskte (`aria-pressed="true"`, "Hareketi kapat"), kapalıyken diski boş ("Hareketi aç").
Dokununca hareket kapanır ya da (gerekirse iOS izni istenerek) açılır; seçim Ayarlar'daki "Telefonu eğince tablo oynasın" ayarına yazılır.
Hareket azaltma açıksa ya da cihazda algılayıcı yoksa anahtar görünmez. `js/egim.js` bu düğmenin dokunuşunu artık yönetmez
(`data-egim-anahtar`); Pekiştir ve sergi duvarındaki düğmeler eskisi gibi. Test: `tests/e2e/egim.spec.js`.

### İş 183 · Bugün'de Hayatı bölümü aşağı kaydırılınca başa geri çekmez (sürüm 1.82.3)

Emre: "bu kısımda aşağı inmeye çalışınca yine bu kısma geri geliyor". Bugün yürüyüşünde sayfa adımlara zorunlu oturuyor
(`scroll-snap-type: y mandatory`); son bölüm (Hayatı + "Resmi gezdin" + bugünkü tur) ekrandan uzun olduğu için iOS parmak kalkınca
bölümün başına geri çekiyordu. Şimdi `js/yuruyus.js` kaydırırken Hayatı bölümünün üst kenarına bakar: başına varılınca `html`'e
`yur-serbest` sınıfı konur ve adımlara oturma kapanır (bölüm serbestçe okunur); bölümün başının üstüne çıkınca sınıf kalkar, adımlar
eskisi gibi oturur. Test: `tests/e2e/gunun.spec.js` (İş 183). Bugünkü tur kartı ve sanatçı bağlantılarının yeni tasarımı Emre'nin
seçimini bekliyor (üç öneri: A Deste, B Halka, C Kitap sayfası).

### İş 184 · Bugün'ün sonu: yeni tur kartı ve iki büyük karo (sürüm 1.82.4)

Emre üç öneriden A'yı (Deste) seçti, "bugünkü tur kısmındaki sarılığı kaldır" dedi. Tur artık dolu pirinç değil: koyu cam kart, ince
pirinç çerçeve, solda üç kartlık küçük deste (öndeki kartta sayı), sağda halkalı ok. Altında yan yana iki büyük karo: sanatçının baş harfi
ve kısa adıyla "Sanatçı sayfası", sanatçının ilk dört eserinin küçük resimleriyle "Bütün eserleri" (`eserKareleriDoldur`; resim
gelmezse sıcak kahve kareler). Animasyonlar: dokununca kart/karo küçülür, deste açılır, ok kayar; tur kartının üstünden 4,5 sn'de bir
soluk bir ışık geçer (hareket azaltılmışsa geçmez). Renkler yalnızca var olan paletten (pirinç, `--yur-yazi`, `--yur-ikincil`).

### İş 185 · Eser dersleri uygulamada: kısa + ayrıntılı okuma ve tekrar kartları (sürüm 1.82.5)

107 başyapıtın dersi (`basyapit-dersleri/eserler/<klasör>/`, Qwen yazdı) içerik denetiminden geçti: üç model taraması (deepseek, GLM),
ChatGPT'nin 25 bulgusu, yaklaşık 70 elle düzeltme ve 326 şablon gerekçesinin betikle nötrlenmesi (ayrıntı: `koordinasyon/DEVIR.md`).
Başyapıt sayfasında "Ders · okuma ve kartlar" girişi `#/basyapit/<anahtar>/ders` ekranını açar. Emre'nin kararları:
yalnız **Başlangıç** dersi (kısa anlatım) ve "Daha fazlası" ile **Orta** ders (ayrıntılı anlatım) gösterilir; İleri ders büyük ölçüde
modelin çalışma notu olduğu için gösterilmez. Sorulardan yalnız **tekrar kartları**: çoktan seçmeli, doğru-yanlış, açık uçlu ve gözlem
soruları gösterilmez; künye kartları ("Künye?", "Eser, sanatçı, tarih, yer?") atılır; "Bildim / Bilemedim" işaretlemesi yoktur.
Kanıt etiketleri (`[C012]`), "(belirsiz)/(yorum)/(tartışma)" notları, "bu oturumda" cümleleri ve kimlik/kaynak/etkinlik bölümlerinin
listeleri ekranda gizlenir (`temizle`, `js/eserDersi.js`). Yerleşim Fable'ın taslağından (sekmeler, KISA/AYRINTILI ANLATIM başlıkları,
kart önü/arkası, ilerleme noktaları) uygulamanın kendi renk ve yazı değişkenleriyle. 107 dersin hepsi `data/ders_yayin.json → onayli`'da;
dersler başyapıt sayfası gibi herkese açık (konu kilidine bağlanmadı). Dersler ve kapı önce ağdan gelir (`sw.js`), çevrimdışıyken son
görülen kopya. Yayın (`yayinla.yml`): `basyapit-dersleri/` içinden yalnız `DERS_BASLANGIC.md`, `DERS_ORTA.md` ve JSON'lar gider;
`koordinasyon/`, `resim-ansiklopedisi/` ve `basyapit-dersleri/denetim/` gitmez. Tasarım Fable'a yeniden yaptırılabilir.
Testler: `tests/unit/eser_dersi.test.mjs`, `tests/e2e/eser_dersi.spec.js`.

### İş 186 · Eser dersinden tekrar kartları kaldırıldı (sürüm 1.82.6)

Emre: "kart kısmını direkt kaldıralım". Ders ekranında artık yalnız okuma var: kısa anlatım (Başlangıç) ve "Daha fazlası" ile ayrıntılı
anlatım (Orta). Sekmeler, kart paneli ve "Tekrar kartlarına geç" düğmesi gitti; `SORULAR.json` yüklenmez. Başyapıt sayfasındaki giriş
"Ders" diye yazar. Kart yardımcıları (`kartlariAl`, `kunyeKartiMi`) ve stilleri silindi.

### İş 187 · Ders metninden kaynak ve kod izleri temizlendi (sürüm 1.82.7)

Emre: "NG betimi yazan her şeyi sil, çok yapay duruyor; NG'nin betimlediğine göre gibi tabirleri ve kodları da sil". `temizle`
(`js/eserDersi.js`) artık ekranda göstermeden önce: "Ön koşul / Standart" satırlarını ve `kod` parçalarını atar; NG, WD, wiki,
Commons, föy, envanter, P/Q kodları, "Parti N", ".md", "§" geçen cümleleri bütünüyle siler; "X'in betimlediği gibi:" türü kaynak
kalıplarını cümlenin başından kırpar; başlıklardaki "(NG betimi)" eklerini ve "Şimdi sıra sizde", "Seminer", "Yöntem" bölümlerini
gizler; parantezi yarım kalan cümle parçalarını atar. Ders dosyaları değişmedi; süzme yalnız ekranda. 107 dersin Başlangıç + Orta
metninde bu izlerden hiçbiri kalmıyor (birim testi); metin toplamı ~193 bin kelimeden ~99 bin kelimeye iniyor (atılan bölümler dahil).

### İş 188 · Başyapıt sayfası baştan: tek akış (sürüm 1.83.0)

Emre: "eserlerin içini baştan tasarla; ilk girdiğimizde yazılar var ama ders kısmı da hikâyeyi anlatıyor, rehberli incele de çok
ayrık; daha bütüncül ve kullanıcı dostu olsun". Tasarım tuvalde birlikte kuruldu (önce bölüm numaralı, alt çubuklu bir sürüm:
"çok robotik"; sonra kapaklı, hikâye gibi akan sürüm; zemin için "Akımlar'daki semboller", "daha silik"; "hale güzel oldu").
Uygulanan (`js/ekranlar/basyapit.js`, saf mantık `js/basyapitSayfa.js`, stiller `css/app.css` sonunda `.bsy-*`):

- **Kapak:** tablo kenardan kenara, durum çubuğunun altına kadar; dik tablolarda başlık resmin alt kenarına biner (`.dik`),
  yataylarda altına iner. Üstte iki cam düğme: geri ve koleksiyon kalbi. Başlık ekrandan çıkınca üstte cam çubuk belirir
  (ad + küçük resim; küçük resim başa döndürür).
- **Okuma:** yakın okuma bölümleri (`data/basyapitlar.json`) numarasız, tek sütun. Kısa anlatım artık **bu** metindir; dersin
  Başlangıç metni (aynı şeyi yeniden anlatıyordu) gösterilmez.
- **Ayrıntılar metnin içinde:** rehberli incelemenin noktaları (`data/eser_ayrintilari.json`; 154 başyapıtın hepsinde var)
  kırpım olarak bölümlerin altına girer. Veride nokta–bölüm eşlemesi yok: noktanın adındaki sözcükler bölüm metninde aranır
  (`noktalariYerlestir`; "Tek mum" → "…tek bir mumun yanması…"), en çok geçen bölüm kazanır, hiç geçmeyen ilk bölüme gider.
  Bölümde tek ayrıntı varsa açıklamasıyla büyük kırpım, birden çoksa yana kayan şerit. Kırpım resmin oranından yüzdeyle
  hesaplanır (`kirpim`; boy resim inmeden bellidir). Dokununca görüntüleyici **o ayrıntıda** açılır (`goruntuleyiciAc`'a
  `incelemeNokta`); alttaki cam "Yakından bak · N ayrıntı" düğmesi genel bakışla başlatır. Görüntüleyicinin İncele kipi
  aynen duruyor (İş 180'in kartı); tuvaldeki nokta sırası + "sıradaki ayrıntının adı" düğmesi uygulanmadı.
  Eski "Yakından bak" listesi (`bak`) yalnız ayrıntı kaydı olmayan eserde görünür.
- **Ders aynı sayfada:** `#/basyapit/<anahtar>/ders` ayrı ekranı kalktı (adres duruyor: sayfayı ayrıntılı anlatım açık
  açar). Kısa okumanın sonunda "Daha derine in" kartı Orta dersi (`temizle` + `mdHtml`) bölüm bölüm açar; "Daha az göster"
  kapatır. Yayın kapısı aynı (`data/ders_yayin.json`); onaysız derste kart, sözlük ve künye ekleri çıkmaz.
- **Dersin yapılı verisi** (`DERS.json`) ilk kez ekranda: `temel_kavramlar` → sözlük (terimin sayfadaki ilk geçtiği yer
  noktalı altı çizili düğme, dokununca alttan cam kart; hepsi sonda listede), `kunye.teknik` / `boyut_cm` → künye,
  `karsilastirma_onerileri` → "Karşılaştırmalar" kartları. Karşılaştırılan eser uygulamada başyapıtsa (başlık + sanatçı
  eşleşmesi, `karsilastirmalariAl`) görselli ve dokunulur: iki eser üst üste "yan yana" açılır, "Eserin sayfası" oraya
  götürür. Eşleşmeyen öneri görselsiz düz karttır (doğruluk kuralı: tahminle eser bağlanmaz).
- **Sonda:** künye, sözlük, sıradaki başyapıt (listedeki bir sonraki), mevcut "Metni Claude yazdı…" notu.
- **Zemin:** tablonun rengindeki hale sayfayla kaymaz (sol üst + soluk sağ alt); üstünde eserin döneminin sembolleri
  (Akımlar çarkının desenleri, `:is(.cark, .bsy-desen)[data-donem]`), Gece'de %4, Gündüz'de %4,5 opaklık.
- **Yazı:** uygulamanın üçlüsü (başlık Bodoni Moda, okuma Newsreader, arayüz Archivo); renkler tema değişkenlerinden.
- Tuvalde olup uygulanmayanlar: imza alıntısı (veride yok), "Kendi gözünle" görevleri (Emre kaldırdı).

Silinen: eski başyapıt sayfası (`gozat.js`), ders ekranı (`eserDersiSayfasi`) ve stilleri (`.basyapit-ad…`, `.drsx*`).
Testler: `tests/unit/basyapit_sayfa.test.mjs`, `tests/e2e/basyapit_sayfa.spec.js`; `eser_dersi.spec.js` yeni akışa göre.

### İş 189 · Başyapıtlara 110 eser: seçim ve araştırma düzeni (uygulama değişmedi)

Emre: "başyapıtlar kısmına daha fazla resim eklemek istiyorum; hikâyesi olan ve yüksek çözünürlüklü kaç resim var söyle, en az 100
seç, araştırmayı Qwen'e yaptır, halüsinasyonu engelleyen net bir komut ver."

- **Sayım:** "hikâyesi olan" = konusu `data/ikonografi.json`'da hikâyesiyle yazılı (`eser_konulari.json` `k`); "yüksek çözünürlük" =
  R2'deki en büyük kopyanın uzun kenarı ≥ 3000 px. Depoda piksel boyutu tutulmadığı için 2508 dosyanın boyutu R2'den dosya başlığı
  okunarak ölçüldü. Sonuç: 2771 hikâyeli eserin 2138'inin en büyük kopyası var, **1546'sı ≥ 3000 px**, 1496'sı başyapıt değil.
- **Seçim:** 110 eser, `scripts/basyapit_arastirma/secim.json` (ölçüt ve elle çıkarılanlar `TALIMAT.md`'de). `yil`/`muze` önbellekten;
  künye sayılmaz, araştırma doğrular.
- **Düzen (koordinasyon/DEVIR.md §8'deki saklı yöntem):** kaynak metni modelden önce iner (`kaynak_indir.py`: Wikidata künyesi +
  en/tr Wikipedia düz metni, sürüm numarası ve sha256). Qwen internete çıkmadan yalnız bu dosyalardan `ARASTIRMA.json` yazar: her olgu
  kaynaktan birebir alıntıya bağlı. `dogrula.py` alıntının kaynakta geçtiğini, iddiadaki sayıların alıntıda olduğunu, ihtiyat
  sözlerinin korunduğunu ve kaynağın değişmediğini denetler (uydurma alıntı, yanlış yıl ve kesinleştirme ile denendi: üçünü de yakaladı).
  Betiğin göremediği "iddia alıntıyla aynı şeyi mi söylüyor" sorusunu Gemini denetler. Yakın okumayı araştıran model yazmaz; Claude
  görsele bakarak, geçmiş iddialardan yazar.
- Klasör `scripts/` altında: yayına gitmez (`yayinla.yml` `scripts`'i dışlar). Örnek: `eserler/Q2470123/ARASTIRMA.json` (elle yazıldı).
- Kullanıcı aracısı `ATLAS_UA` ortam değişkeninden; varsayılanında e-posta yok.

### İş 189b · Yeni başyapıtlar, parti 1: 10 yakın okuma (sürüm 1.83.1)

- Araştırma bitti: 110 eserin `ARASTIRMA.json`'u (Qwen `qwen4-max · Medium`, 11 parti + 1 ek eser; Qwen kotası %29,7 → %9),
  hepsi `dogrula.py`'den geçti; Gemini anlam denetiminin ~140 bulgusu tek tek kaynakla karşılaştırıldı, yarısı uygulandı
  (çoğu bölüm taşıması; ~25 gerçek içerik hatası: çeviri kayması, düşen ihtiyat, başka esere ait 3 iddia). Turner'ın Cleveland
  nüshasının Wikipedia maddesi olmadığı için yerine van Eyck · Müjde (NGA) alındı.
- Yakın okumalar `scripts/basyapit_arastirma/okumalar/parti_NN.json`'da yazılır, `birlestir.py` ile `data/basyapitlar.json` ve
  `data/eser_ayrintilari.json`'a eklenir. Olgular yalnız o eserin doğrulanmış iddialarından; resimde görülenler görselden. Ayrıntı
  noktaları TALIMAT'taki iki aşamalı yolla (1280'likte ızgara, 4096'lıktan kırpıp doğrulama).
- Parti 1: Son Yargı, Salvator Mundi, Kayalıklar Meryemi, Marat'nın Ölümü, Azize Anna, Felemenk Atasözleri, Sistina Madonnası,
  Taç Giyme, Alpler'i Geçerken, Caravaggio · Yudit. 52 nokta; doğrulamada düzeltilen: Marat'nın yarası kutunun dışındaydı;
  Atasözleri'nde dört aday kutu yanlış deyimi gösterdiği için çıkarıldı ("gün ışığını sepette taşımak" bulunamadı).
- Uygulama kodu değişmedi; yalnız veri ve yama sürümü (Yenilikler'e girmedi). Birim 388/388; başyapıt, ayrıntı ve galeri
  uçtan uca 13/13. Toplam 164 başyapıt, 929 nokta.

### İş 189b · parti 2: 9 yakın okuma (sürüm 1.83.2)

Sarı İsa, Melencolia I, Rokeby Venüs'ü, Rogier · Çarmıhtan İndiriliş, Saka Kuşlu Meryem, Medusa, Celile Denizi'ndeki Fırtına,
Botticelli · Venüs ve Mars, Aziz Pavlus'un Din Değiştirmesi; 50 nokta. **Dürer · Âdem ile Havva (Q351300) atlandı:** uygulamadaki
görsel 1504 gravürü, araştırma 1507 Prado tablosu; görsel düzeltilmeden yazılmayacak (`scripts/basyapit_arastirma/DEVIR.md`).
Rembrandt'ta "kusan havari" kutusu doğrulanamadığı için çıkarıldı. Yazım sonrası kaynak denetiminde çıkarılanlar: Trémalo'daki
heykelin "ahşap" olduğu, del Monte'nin "kardinal" unvanı, "Macaristan Kraliçesi", Âdem'in Golgota'ya gömülmesi, arıların İtalyanca adı.
Devir için `scripts/basyapit_arastirma/DEVIR.md` (adım adım yöntem, hazır istem) ve `gorsel.py` (indir, kırp, yakın) eklendi.
Birim 388/388; başyapıt, ayrıntı, galeri uçtan uca 13/13. 173 başyapıt, 979 nokta.

### İş 189b · parti 3: 10 yakın okuma (sürüm 1.83.3)

Belşazzar'ın Ziyafeti, Bosch · Aziz Antonius'un Sınanması (Lizbon), Dante'nin Kayığı, Judith I, Hasat Zamanı, Alba Meryemi,
Rembrandt · Danae, Kanon van der Paele'li Meryem, Titian · Flora, Bacchus ve Ariadne; 58 nokta. Alba Meryemi'nin müzesi
`secim.json`'da Hermitage yazıyordu; künyeye göre National Gallery of Art, Washington yazıldı. Delacroix'daki kayıkçı için
kaynaklar çelişiyor (Phlegyas / Kharon); metin ikisini de anıyor. Van Eyck'ta tahttaki oyma, kırpınca Âdem ile Havva değil
Kabil–Habil'e benzer çıktı; metin düzeltildi. Kaynak denetiminde çıkarılanlar: Virgil'in "defne çelengi", Kuzey Tacı'nın "sekiz"
yıldızı, Ampelos'un resimdeki yeri, "devlet satın aldı" (alıcı Forbin). Birim 388/388; uçtan uca 13/13. 183 başyapıt, 1037 nokta.

### İş 189b · Dürer · Âdem ile Havva: Prado panelleri (sürüm 1.83.4)

Emre: "adem ve havva iki resim olarak var tek resim olarak yok resimler bunlar sen devam et". Eserin görseli 1504 gravürüydü,
araştırma 1507 Prado panelleri hakkında. Emre'nin verdiği iki panel (Âdem solda, Havva sağda, aralarında 36 px koyu boşluk)
tek görselde birleştirildi: 1498 × 1920, ad `78e0e776ae7bbef8` (Wikidata'daki "…(Prado)_2.jpg" anahtarına bağlandı; 400'lük
`gorseller/k`'de, 1280'lik ve büyük kopya `scripts/basyapit_arastirma/gorsel_ek/`'te, R2'ye Mac'te `r2_ek_yukle.py` ile yüklenecek).
Gravür bu kayıttan `gorsel_cikar` ile çıkarıldı (başka eser); tarih 1507 (kurs slaytındaki 1504 gravürün). `scripts/ayrinti/denetle.py`
artık `gorsel_cikar`'ı da uyguluyor (uygulamadaki gibi). 6 nokta; 184 başyapıt, 1043 nokta. Birim 388/388, uçtan uca 13/13.

### İş 189b · parti 4: 10 yakın okuma (sürüm 1.83.5)

Diana ve Aktaion, Uccello · San Romano Muharebesi (Uffizi paneli), Botticelli · Müneccimlerin Tapınması, Dürer · Dört Havari,
El Greco · Beşinci Mührün Açılışı, Piero · İsa'nın Vaftiz Edilişi, Rubens · Üç Güzeller, Bouguereau · Dante ve Vergilius,
Bosch (takipçisi?) · İsa'nın Çarmıhı Taşıması (Gent), Gauguin · Vaaz Sonrası Görüntü; 60 nokta. Uccello'nun araştırması seri
hakkında; görsel Uffizi paneli olduğundan Londra paneline ait iddialar (Tolentino'nun şapkası) yazılmadı. Rubens ve Bouguereau'nun
araştırması ince (Wikidata 'betimlenir' satırları): hikâye ve anlam `data/ikonografi.json` konu metninden, resimle uyuşanla.
Kaynak denetiminde çıkarılanlar: Uccello'da "1438", Rubens'te "1635" ve "gerçek boyutlu", Dürer'de "gerçek boyutta";
Uffizi panelinin "ortadaki" olduğu ihtiyatlı yazıldı. Birim 388/388; uçtan uca 13/13. 194 başyapıt, 1103 nokta.

### İş 189b · parti 5: 10 yakın okuma (sürüm 1.83.6)

Rogier · Beaune Son Yargı, Rossetti · Beata Beatrix, Ingres · I. Napolyon İmparatorluk Tahtında, Correggio · Kutsal Gece,
Rubens · Çarmıhtan İndiriliş (Anvers), Goya · Cadı Ayini, Bouguereau · Şafak, Klimt · Kadının Üç Çağı, Tintoretto · Susanna ve
Yaşlılar, Millais · Ana Babasının Evinde İsa; 60 nokta. Napolyon'un müzesi `secim.json`'da Louvre; künyeye göre Musée de l'Armée
yazıldı. Correggio'nun tarihi sipariş–yerleştirme aralığı (1522–1530). Bouguereau · Şafak'ın araştırması ince: anlam
`data/ikonografi.json` "günün saatleri" metninden. Klimt'te "çiçekli saç" kutusu yaşlı kadının eline düşmüştü, düzeltildi.
Kaynak denetiminde çıkarılanlar: güneş saatinin "zamanın akışı" yorumu, Correggio'da Jerome pozunun kesinliği (ihtiyatlı yapıldı),
Rubens'te "Elizabeth", Goya'da "manşon", Birmingham için "Alabama". Birim 388/388; uçtan uca 13/13. 204 başyapıt, 1163 nokta.

### İş 189b · parti 6: 10 yakın okuma (sürüm 1.83.7)

Bruegel · Sürünün Geri Dönüşü, Tintoretto · Kölenin Mucizesi, Vermeer · Marta ile Meryem'in Evindeki İsa, Rubens · Şimşon ve
Dalila, Holbein · Mezardaki Ölü İsa, Giorgione · Yudit, Artemisia Gentileschi · Susanna ve İhtiyarlar, Michelangelo · Defin
Töreni, Correggio · Ganymedes, Rogier · Okuyan Mecdelli Meryem; 59 nokta. İnce araştırmalı eserlerde (Bruegel, Vermeer,
Giorgione, Correggio) hikâye `data/ikonografi.json` konu metninden. Atfı tartışmalı eserler (Rubens · Şimşon, Michelangelo ·
Defin) metinde ihtiyatla yazıldı. Kaynak denetiminde çıkarılanlar: Bruegel'in "hayalî dağlar"ı, Vermeer'in "erken dönem tarih
resmi" cümlesi ve görülmeyen hale, Holbein ve Giorgione için kaynaksız "en sarsıcı / şiirsel" övgüler. Birim 388/388; uçtan uca
13/13. 214 başyapıt, 1222 nokta.

### İş 189b · parti 7: 10 yakın okuma (sürüm 1.83.8)

La Tour · Marangoz Yusuf, Michelangelo (atıf) · Aziz Antonius'un Azabı, Poussin · Altın Buzağıya Tapınma, Tintoretto ·
Samanyolu'nun Kökeni, Ingres · Homeros'un Apoteozu, Bouguereau · İlk Yas, Mantegna · Bahçede Acı Çekme, Botticelli · Mistik
Doğum, Vermeer · Diana ve Nimfleri, Gauguin · Yeşil İsa; 58 nokta. Ingres'te Raphael, Dante ve Poussin büyütülmüş görselde yer
saptanarak kutulandı (Molière kutusu 6 nokta sınırı için çıkarıldı). İnce araştırmalı Bouguereau ve Mantegna'da hikâye
`data/ikonografi.json`'dan. Kaynak denetiminde çıkarılanlar: Poussin'de "onarıldı", Mantegna'da Bellini tablosunun aynı müzede
olduğu ve kuşun "uğursuz" yorumu, Gauguin'de Sarı İsa'yla "öncü" kıyası. Birim 388/388; uçtan uca 13/13. 224 başyapıt, 1279 nokta.

### İş 189b · parti 8: 10 yakın okuma (sürüm 1.83.9)

Perugino · Meryem'in Evliliği, Bellini · Çölde Aziz Franciscus, El Greco · Aziz Martin ve Dilenci, Velázquez · Çarmıha
Gerilmiş İsa, Watteau · Pierrot, Tiepolo · Lekesiz Gebelik, Turner · Dido Kartaca'yı İnşa Ederken, Millais · Isabella,
El Greco · Çobanların Tapınması, Cabanel · Zehirleri Deneyen Kleopatra; 55 nokta. İnce araştırmalı Perugino, El Greco
(Aziz Martin) ve Çobanların Tapınması'nda hikâye `data/ikonografi.json`'dan (Perugino'da çiçek açan değnek, Altın Efsane).
Görsel–eser uyumu: hepsi araştırılan versiyon (Cabanel'de 1887 Anvers tablosu, El Greco'da Washington'daki 193,5 × 103 cm
tuval). Müze künyeden alındı (Cabanel: secim.json'daki "Royal Academy" yerine Anvers). Kaynak denetiminde çıkarılanlar:
Bellini'de "Venedikli", El Greco'da "çağının bir soylusu gibi", Tiepolo'da "kısa süre sonra", Cabanel'de kraliçenin
"gölgede" olduğu; Watteau'da eşeğin ipini tutma yerine yalnız görüleni yazıldı. El Greco'nun Aziz Martin'indeki sağ alttaki
Yunanca yazı imza olarak kaynakta geçmediği için kullanılmadı. Kırpıntıda düzeltilen kutular: Bellini kurukafa ve aziz,
Watteau Doktor ve kırmızılı adam, Tiepolo hilal ve ayna, Millais ceviz kıracağı. Birim 388/388. 234 başyapıt, 1334 nokta.

### İş 189b · parti 9: 10 yakın okuma (sürüm 1.83.10)

Mantegna · Meryem'in Ölümü, Giorgione · Çobanların Tapınması, Veronese · Venüs ve Adonis, Zurbarán · İsa'nın Çarmıha
Gerilişi, Jan van Eyck · Meryem'e Müjde, Piero della Francesca · İsa'nın Doğuşu, Correggio · Parma Katedrali kubbesi,
Rosso Fiorentino · Çarmıhtan İndiriliş, Fra Angelico (ve Filippo Lippi) · Müneccimlerin Tapınması, Fra Angelico · Meryem'in
Taç Giymesi; 54 nokta. İnce araştırmalı Mantegna, Giorgione, Veronese ve Zurbarán'da hikâye `data/ikonografi.json`'dan.
Görsel–eser uyumu: hepsi araştırılan eser; Correggio'da görsel köşelerle birlikte bütün kubbe. Correggio'da Meryem'in figürü
görselde güvenle seçilemediği için noktası yok; merkezdeki figür araştırmaya göre aşağı inen İsa. Coronation'da Egidius ve
Mecdelli Meryem tek tek kutulanmadı (hangi figür oldukları görselden kesin değil), grup kutularıyla anıldı. Yerleri büyütmeyle
bulunanlar: Giorgione'nin dallardaki meleği, Rosso'nun merdivendeki imzası (MDXXI). Kaynak denetiminde çıkarılanlar:
Mantegna'da "kitaptan okuyan" havari, Zurbarán'da belediye önerisinin tabloya bağlanması ve satır sayısı, Rosso'da merdiven
ve adam sayısı, "bağırarak" ve Maniyerizm üzerine eklenen yorum. Birim 388/388. 244 başyapıt, 1388 nokta.

### İş 189b · parti 10: 10 yakın okuma (sürüm 1.83.11)

Bellini · Zeytin Bahçesi'nde Acı Çekme, Veronese · Darius'un Ailesi İskender'in Huzurunda, La Tour · Tövbekâr Mecdelli
Meryem (iki alevli, Met), Velázquez · Müneccimlerin Tapınması, Poussin · Sabin Kadınlarının Kaçırılması (Met versiyonu),
Cimabue · İsa'nın Alaya Alınışı, Veronese · Venüs ve Mars, Holman Hunt · Isabella ve Fesleğen Saksısı, Moreau · Beliriş,
La Tour · Falcı; 57 nokta. Görsel–eser uyumu: hepsi araştırılan versiyon. Müze ve tarih künyeden (La Tour Mecdelli:
secim.json'daki 1625 yerine y. 1640). Bellini'deki kâseli melek araştırmada geçmediği için yalnız görüleni yazıldı;
Petrus büyütmeyle saptandı (pembe giysili, ağzı açık). Velázquez'te Gaspar noktası çıkarıldı (soldaki yaşlı adamın Gaspar
olduğu görselden kesin değil). Kaynak denetiminde çıkarılanlar: Wrightsman'ın eşinin adı, aynanın "tefekkür nesnesi"
yorumu, Poussin'de "kızını", Cimabue'de "askerlerce" ve ters perspektif tanımı, Hunt'ta "Newcastle", Falcı'da bakış yorumu
ve imzanın çevirisi. Birim 388/388. 254 başyapıt, 1444 nokta.

### İş 189b · parti 11: 10 yakın okuma (sürüm 1.83.12) — İş 189b tamamlandı

Poussin · Masumların Katliamı, Ingres · Oidipus ve Sfenks, Manet · Şaşıran Perikızı, Fra Angelico · Cortona Müjdesi,
Perugino · Pietà, Ambrogio Lorenzetti · Tapınakta Sunuluş, Parmigianino · Aziz Hieronymus'un Görümü, Giulio Romano ·
Milvius Köprüsü Savaşı, Artemisia Gentileschi · Danae, Orazio Gentileschi · Danae; 53 nokta. İnce araştırmalı Poussin,
Ingres, Perugino ve Giulio Romano'da hikâye `data/ikonografi.json`'dan. Görsel–eser uyumu: hepsi araştırılan eser; Cortona
Müjdesi ve Lorenzetti'de görsel çerçeve ve predellayla birlikte, Giulio Romano'da boyalı çerçeveli bütün duvar. Giulio
Romano'da Konstantin ve Maxentius figürleri adıyla kutulanmadı (görselde hangileri oldukları kaynakta yok). Kaynak
denetiminde çıkarılanlar: Poussin'de üçgen kompozisyon yorumu, Ingres'te "Paris'e" ve Oidipus'un "kendini gösterdiği",
Manet'de "uzun süre", Cortona'da predella sayısı ve perspektifin Âdem ile Havva'ya götürdüğü, Perugino'da "ayaklarını
tutuyor" ve figür sayısı, Parmigianino'da "öncü" ve 1527, Giulio Romano'da "Hristiyanlığın zaferi" ve "duvar halısı".
Birim 388/388. 264 başyapıt, 1497 nokta. Seçilen 110 yeni başyapıtın hepsi yazıldı (parti 2'nin atlanan Dürer'i 1.83.4'te eklenmişti).
Main ile birleştirmede sürüm 1.87.1 oldu (main 1.87.0'daydı).

### İş 189 · Galeri ve Çalış başyapıt sayfasının dilinde; tasarım dili kaydedildi (sürüm 1.84.0)

Emre: "galeri kısmının genel dış görünüşünü de tasarla… ve çalış kısmının"; tuvaldeki dört ekrandan sonra "diğer kısımları
da yap" ve "bunu yapacaksın" (tuvaldekinin aynısı); "bu tasarım tarzını kaydet". Tasarım dili `TASARIM_DILI.md`'de;
`CLAUDE.md` §8 ona yönlendirir.

- **Zemin:** Galeri'nin bütün bölümleri (`gozAtUst`) ve Çalış (`dersMenusu`) sabit hale + dönemin silik sembolleriyle
  (`sayfaZemini`, `akiminDonemi`, `simdikiDonem`, `zeminDonemi`; `js/ekranlar/ortak.js`). Akımlar'da desen çarkla birlikte
  değişir (çarkın kendi deseni kalktı); Başyapıtlar'da seçili dönemin ya da öne çıkan ilk eserin; Konular ve Zaman'da en
  son açılan akımın; Çalış'ta bugünün dersinin.
- **Galeri üstü:** ikon hapları ("Açılan hap", 1.76.3) yerine tek cam kap içinde yazılı dört sekme; arama ve kalp cam.
- **Akımlar:** "Akımlar çarkı · N / 28 salon açık" satırı kalktı; kemerin altında pirinç küçük yüzyıl yazısı (sıra numarası
  sayaçta), 40 px akım adı, "9 sanatçının hepsi açık" (hepsi açıksa), tek dolu "Salona gir".
- **Başyapıtlar:** dönem hapları alt çizgili sekme; öne çıkan eser 400 px yüksek, 28 px köşeli kart, üst yazısı cümle
  düzeninde; dönem başlıklarında Roma rakamı yok, "… eserin hepsi" düğmesi başlığın sağında "N eser ›".
- **Çalış:** bugünün dersi tek büyük kart; adım halkaları ince çizgiye döndü (sayı ekran okuyucuda kalır); resimli Gör
  düğmesi (1.81.0) tek dolu düğme oldu. Günlük tekrar tek satır: deste · "Günlük tekrar", "N kart", süre ve dağılım · ok.
  Dersler tek gruplu liste; bugünün dersi "Bugün" yazar. Başlık kaybolunca üstte cam "Çalış" çubuğu.
- İşaretleme ve `data-test`'ler korundu; değişiklik çoğunlukla `css/app.css` sonundaki İş 189 bloğunda.

### İş 190 · Akımlar çarkı "Işık": disk kalktı, çark zemine kaynaştı (sürüm 1.85.0)

Emre (ekran görüntüsünde çarkı ve altındaki "Bütün akımlar · Tümünü gör" satırını çizerek): "bu çok aykırı duruyor, bunu
sayfayla daha bütünsel hale getir". Tasarım tuvalinde üç yön gösterildi (https://claude.ai/artifact/JTuhBqFyPDha19CMZJaGch):
A · Ufuk çizgisi, B · Işık, C · Cam şerit. Emre B'yi seçti.

- Dolu disk (yüzey rengi, altın kenar, gölge) yok: iki uca doğru silinen ince pirinç yay ve altında bulanık bir ışık halkası
  (`.cark-disk`, `::after`); çarkın bütünü kenarlarda yumuşakça kaybolur (`.cark-teker` maskesi).
- Altından tablonun ışığı gibi yükselen hafif pirinç parıltı (`.cark-teker::before`); elmas ibre yerine parlayan küçük nokta.
- Çentikler ve akım adları soluk; sayaç 28 px; "Çarkı parmağınla çevir" kalktı.
- "Bütün akımlar · Tümünü gör" satırı kalktı: düğme çarkın içinde, sayacın altında "Bütün akımlar ⌄" (açılınca "Gizle").
- Gündüz paletinde disk bandın rengini alıyordu; artık zemin görünür, sayı ve çentikler kâğıdın mürekkebiyle.
- Geometri tuvaldeki gibi: yarıçap 320 → 700 px (`CARK_R`), iki akım arası 21° → 12° (`CARK_ADIM`; komşu adlar
  köşelerde), çentikler iki derecede bir ince çizgi; ışık çarkın kenarına varmadan söner. Sayı çentiklerin altında.
- Sekme çubuğu da tuvaldeki gibi (Emre: "bu kısmı da aynı yap"): sade cam, ince açık kenar, yumuşak gölge; seçili sekme
  düz, hafif açık bir hap (pirinç parıltı ve renkli kenar kalktı); Gündüz paletinde bandın rengi yerine kâğıt camı. Hızlı
  ayar dili aynı camda. Çalış'taki bekleyen kart rozeti ve hızlı ayar dili tuvalde yoktu; işlevleri olduğu için kaldı.

### İş 191 · Sına kalktı, ders haritanın ön koşulu (sürüm 1.86.0)

Emre: "çalış kısmında sına olmasın artık sistemi değiştirelim bu ders kısmını geçmeden haritada ilerleyemeyelim yani dersi
bitirmeyi bir ön koşul olarak değiştirelim sına kısmı yerine de haritaya geçin". Sonra: "detaylara yakınlaştırıp
uzaklaştıran bir animasyon vardı o kalkmış onu geri getir".

- Ders üç adım: Gör → Öğren → Ayırt et (Gör'ü olmayan derste iki). `DERS_ADIMLARI` artık `['gor','ogren','ayirt']`;
  `SINA_GECME`, `sinaSoruSayisi` ve soru motorundaki `kip: 'ders'` kalktı. Eski kayıtlardaki `sina` alanı doğrulamada atılır.
  Eski adres `#/pekistir/ders/<akım>/sina` dersin sayfasına gider. (`data/ders_kaynaklari.json`daki `sina` alanı veri; dokunulmadı.)
- Sına'nın yerinde "Haritaya geç": ders sayfasında dördüncü satır (ders bitmeden soluk ve kilitli, "Üç adımı bitirince
  dönemin durakları açılır"), Çalış kartında dördüncü halka "Harita", son adımın kapanışında "Haritaya geç" düğmesi.
  Ders bitince ders sayfasının ana düğmesi de haritaya götürür.
- Haritanın ön koşulu (`js/bolum.js` `bolumDurumlari(…, dersBitti)`): bir dönemin durakları, o dönemin dersi bitmeden açılmaz
  (neden `{ tur: 'ders' }`, metin "Çalış’taki X dersini bitirince açılır.", durak penceresinde "Derse git"). Kurs ve önceki
  dönemin %60'ı kuralları aynen sürer; kurs nedeni önce gösterilir. Dersi olmayan dönemde kapı yok.
- Geriye dönük kilit yok: haritada kaydı olan (en az bir seviyesi oynanmış) dönemin durakları, dersi bitmese de açık kalır;
  Emre'nin ilerlemesi kaybolmaz. Ders kaynağı yüklenemezse (çevrimdışı ilk açılış) kapı uygulanmaz.
- Ders kaynağı `js/ekranlar/dersVerisi.js`te bir kez yüklenir (açılışta arka planda); harita ekranı ve bölüm turu onu bekler,
  böylece harita durumu eşzamanlı kalır.
- "Bugünün dersi": haritanın beklediği ders (durağı yalnız dersi yüzünden kapalı dönem) önce; yoksa "Buradasın" durağının dönemi.
- Testler: tarayıcı testlerinin çoğunda ders kapısı kapalı (`window.__atlasDersKapisiYok`, tanışma ekranındaki gibi);
  `tests/e2e/ders.spec.js` açar.
- Yakınlaşma animasyonu (Emre: "detaylara yakınlaştırıp uzaklaştıran animasyon … geri getir"; sonra "animasyonu buraya
  ekleyecektin" diyerek bugünün dersi kapağını gösterdi): Çalış'ta bugünün dersi kapağındaki resim yavaşça ayrıntıdan
  ayrıntıya yakınlaşıp uzaklaşır (`kapak-yuru`, 16 sn, en çok 1,9 kat; hareket azaltılınca durur). Gör düğmesi tuvaldeki
  düz hapta kaldı. "Bugünün dersi" etiketi kapakta açık renk (paletin rengi resimde okunmuyordu).

### İş 192 · Durum çubuğunun arkasındaki şerit hafifledi (sürüm 1.87.0)

Emre (Bugün'de saatin ve "17 KASIM"ın arkasındaki bandı çizerek): "burdaki haleyi azalt, çok dikkat dağıtıyor, her yerde var".
Açık temalarda iOS'un beyaz durum çubuğu yazısı okunsun diye `body::before` güvenli alanı dolu bir renkle boyuyordu; renkli
Gündüz'de bu renk paletin bandıydı (mor-kahve, kırmızı …). Artık nötr koyu, %42 saydam ve aşağı doğru silinen bir gölge
(`--durum-cubugu: rgba(31, 27, 23, 0.42)`, `linear-gradient`). Saat yine okunur; renkli şerit yok. Gece temasında zaten yoktu.
- Sonra (Emre: "buğu gibi olan şeyi kastediyorum"): her sayfanın tepesinde tablonun renginde yayılan hale (`.hale`, `.bsy-hale`,
  İş 188–189'da her sayfaya eklenmişti) üçte birine indi (sol üst %32/%28 → %11/%10, sağ alt %14 → %5). Dönem sembolleri aynı.

## 1.88.0 · Konular, Başyapıtlar düzeninde
Emre: "Konular kısmının tasarımını ve yapısını Başyapıtlar kısmıyla aynı yap." Konular artık Başyapıtlar'ın birebir yapısını
kullanır (`js/ekranlar/gozat.js` `konularCiz`/`knGovdeCiz`): yapışkan `by-haplar` sekmeleri (Hepsi + gruplar), üstte kayan
`by-sahne` (Hepsi'de her grubun en çok işlenen konusu, grupta ilk üç), Hepsi'de her grup bir bölüm (iki kart + "N konu"),
grup seçilince o grubun bütün konuları çoktan aza. Gövde yerinde çizilir, adres `history.replaceState` ile `#/konular/<tür>` olur.
Karttaki ayrı "N eser" düğmesi kalktı (Başyapıtlar kartında yok); bütün resimler konu sayfasındaki "Bütün resimler"den açılır.
1.88.1 (Emre: "kaydırmayı niye kaldırdın, ikisinden de geri getir"): içeriği yana kaydırınca komşu sekme hem Konular'da
hem Başyapıtlar'da (`yanaKaydir`). Sahnenin içinde başlayan kaydırma sahneye, ekran kenarından başlayan geri hareketine kalır;
yeni içerik kaydırma yönünden kayarak gelir.

## 1.88.1 · Konu sayfasında aşağı kaydırınca çökme
Emre: "konulardan içine girince altına kaydırınca çöküyor". Neden: "Aynı hikâye, N kez" şeridi görünür olunca bütün duraklar
(Meryem ve Çocuk'ta 336) aynı anda opaklık/kayma geçişine giriyordu; Chromium'da ~1050 birleştirme katmanı ölçüldü, iOS'ta
bellek dolup WebKit süreci kapanıyordu. Artık yalnız ilk 8 durak canlanır, gerisi düz görünür ve ekran dışındayken çizilmez
(`content-visibility: auto`); katman sayısı 65'e indi. "Bütün resimler" duvarında da yalnız ilk 12 kart canlanır.

## 1.88.2 · Görüntüleyicide sanatçı bağlantısı; Bugün'de sis ve "Hayatı"
- Kaydırma: Emre'nin istediği, "Hepsi"de dönem / konu grubu başlığının altındaki kartların yana kaydırılmasıydı (ekran
  görüntüsüyle gösterdi), sekmeler arası kaydırma değil. 1.88.1'deki sekme kaydırması kaldırıldı; "Hepsi"de her bölüm
  `.by-duvar.serit`: ilk 6 eser yana kayan sıra (iki kart ve sonrakinin ucu, snap), sonunda "Hepsine bak" oku o bölümün
  sekmesini açar (Emre: "hepsini kaydırmaya gerek yok, 5 6 tane olsun, sonunda ok").
- Görüntüleyici altyazısında "Sanatçı: <ad> →" (Konu bağlantısının üstünde, aynı davranış: görüntüleyici kapanır, sayfa
  geçer). Sanatçının kendi sayfasından açılan eserde gösterilmez. Ad `app.js`'te bağlanan bulucudan gelir
  (`sanatciBulucuKoy`), görüntüleyici `ekranlar/ortak.js`'e bağımlı olmasın diye.
- Bugün'ün tepesindeki sis: resmin üstündeki tablonun gölge tonundaki perde %55 → %20 ve %20 → %12'de biter; durum çubuğu
  gölgesi %42 → %24.
- "Hayatı" düğmesi: dört seçenek ekranda gösterildi, Emre "A · Koyu cam"ı seçti (tablonun gölge tonunda %50 buğulu cam, açık
  yazı, ince açık kenar). Eski düğme Gündüz'de açık zemine açık yazıydı (sahne `--ink`'i açığa çeviriyor), okunmuyordu.

## 1.88.3 · Yana kayan sıra dikeyde kaymasın
Emre: "sağa sola gitmek yerine aşağı yukarı da gidiyor". `overflow-x: auto` dikeyi de `auto` yapıyor; kartlar aşağıdan
kayarak (transform 18px) girerken içerik bir an taşınca iPhone sırayı dikeyde de kaydırıyor, yazılar kesiliyordu. Sırada
`overflow-y: hidden` ve kartlar yalnız solarak girer (transform yok).
- Konu sayfası: "Aynı hikâye, N kez" başlığının sağında "Tümünü göster" (Emre istedi); "Bütün resimler" ile aynı galeriyi açar.

## 1.89.0 · Kalabalık duraklarda gruplu tanışma
Emre: "her bölümde çok sanatçı var, tanımayı zorlaştırıyor … haritanın tasarımını bozmak istemiyorum … 6 üstü bölünsün,
her grubun tanışma kısmı ayrı ayrı olsun". Harita (37 durak, yerleri, sembolleri) ve sorular (Kolay/Orta/Zor bütün durağı
sorar) değişmedi. `bolum.js tanismaGruplari`: 6 ve üstü sanatçılı durağın sırası (kursun konu sırası, konu içinde doğum)
3–4 kişilik gruplara bölünür (6 → 3+3, 7 → 4+3, 8 → 4+4, 9 → 3+3+3, 10 → 4+3+3); 2 kişilik grup hiç olmaz. Bugün bölünen
duraklar: Erken Rönesans, Kuzey Rönesansı 1, Yüksek Rönesans, Maniyerizm 2, İtalyan Barok 2, Geç İtalyan Barok,
Empresyonizm 2. Adres `#/pekistir/bolum/<id>/tanitim-<n>` (Orta için `tanitim-orta-<n>`); kayıt `tanitimGrup` /
`tanitimOrtaGrup` (görülen grupların sırası), hepsi görülünce eski `tanitim` / `tanitimOrta` da true olur. Eskiden
bütünüyle tanışılmış durakta bütün gruplar görülmüş sayılır (ilerleme kaybolmaz). Durak penceresinde "Tanış" yerine grup
satırları (grubun sanatçılarının kısa adları); "başla" Kolay sıradayken önce görülmemiş ilk gruba götürür. Kolay'a
doğrudan girilirse önceden görülmemiş grupların sanatçılarıyla tanışılır (eskisi gibi).
- Sonra (Emre: "tanış kısmından sonra soru olsun ki pekişsin"): grubun tanışmasının ardından yalnız o grubun sanatçılarını
  soran kısa tur (`GRUP_SORU_KISI` = 2 soru / kişi, eserler o seviyenin tanıtımda gösterilen eserleri). Grup bu tur bitince
  tamam sayılır (tanışıp çıkan bitirmiş sayılmaz); yıldız vermez. Sonunda grup özeti: doğru sayısı, sıradaki grup ya da
  Kolay / Orta, haritaya dönüş.
- Durak penceresinin düzeni (Emre: "tasarımı değiştirmeden önce organizasyonu yapalım"): 1 · Tanış (grup kartları:
  işaret, "1. grup · tanış · 6 soru / tamam", grubun yüzleri ve kısa adları, Orta açıksa "Orta eserleri"; küçük durakta
  tek kart) → 2 · Sınav (Kolay / Orta / Zor merdiveni) → tek ana düğme → altta yalnız Akım sayfası. Açık durakta ayrı yüz
  şeridi kalktı (adlar iki kez yazıyordu; "Orta tanıtımı · 1 · 2 · 3" alt düğmeleri sığmıyordu). Kilitli durakta şerit
  duruyor. Renk ve görünüş sonraki işte.
- Görünüş (Emre tasarım tuvalinde birkaç turdan sonra "G2"yi seçti; ilkeler: "bütünsellik, elegant, Apple tarzı"):
  pencere tek yüzey, zemini durağın kapak eserinin bulanık kopyası (Apple Music gibi rengini eserden alır), her temada
  koyu. Yukarıdan aşağı: kendi oranında geniş kapak (bölüm sanatçılarının en bilinen eserlerinden en yatayı), "Dönem · N
  sanatçı", Bodoni ad, yıldızlar, tek dolu düğme, sade liste (ince ayırıcılar): tanışma grupları (başta grubun ilk
  sanatçısının en bilinen eseri; biten soluk ve onaylı), Kolay / Orta / Zor (kilitli olan "Kolay’ı geçince"), Orta
  eserleri, Akım sayfası. Önceki düzendeki "1 · Tanış / 2 · Sınav" etiketleri, işaret halkaları, merdiven, madalyon ve yüz
  şeridi kalktı (TASARIM_DILI: numarasız, tek dolu düğme). Reddedilen yönler (tek liste, sıradaki iş, sekmeler, tablo ve
  yol, salonlar, kâğıt pencere, yaldız çerçeve, odak, asılı kart) tuvalde duruyor.

## 1.89.1 · Gör adımında yumuşak geçişler
Emre: "çalıştaki gör kısmında geçişler çok mekanik ve sert". Sertliğin kaynakları: (1) kamera tek bir CSS geçişiydi;
konum ve ölçek ayrı ayrı değiştiği için resim yamuk bir yoldan kayıyor, her adımda aynı süre (0,9 s) ve aynı eğriyle
duruyordu; (2) yazı bir anda değişiyordu; (3) yeni esere geçerken resim sönüp boş karanlıktan yenisi geliyordu;
(4) büyük kopya yüklenince resmin doğal boyu değiştiği için `onload` yeniden çalışıp kamerayı anında yerine atıyordu
(yolun ortasında sıçrama). Çözüm:
- `js/kamera.js` (DOM'suz, birim testli): van Wijk ve Nuij'in yumuşak yakınlaşma yolu (d3'teki `interpolateZoom`
  formülü, ρ = 1,15): uzak iki ayrıntı arasında kamera önce biraz geri çekilir, sonra yaklaşır. Süre yolun uzunluğuna
  göre 0,75–1,9 s; eğri cubic-bezier(0.45, 0.05, 0.2, 1) (yavaş kalkış, uzun iniş). Yol 40 kareye örneklenip Web
  Animations ile oynatılır (çizim iş parçacığında akar); yolda yeni bir dokunuş gelirse kamera bulunduğu yerden döner.
- Yazı: üst satır, başlık ve metin 150 ms'de solar; yeni yazı yazılınca kamera yeni panel boyuna göre yola çıkar, yazı
  10 px aşağıdan, sırayla (70 ms arayla) gelir.
- Eserler arası: yeni resim ayrı katmanda yüklenir, eskisi yerinde bekler; sonra çapraz solarlar. Yeni resim 1,06 kat
  yakından başlayıp yavaşça yerine oturur.
- Resmin CSS boyu ilk kopyanın ölçüsüne sabitlenir; büyük kopya aynı alanı daha keskin doldurur.
- Hareket "Kapalı" (ya da sistemde azaltılmış hareket) iken her şey eskisi gibi anında.

## 1.89.2 · Bugünün dersi: devam kartın son satırı
Emre ekran görüntüsünde kartın içindeki "Gör adımına devam" kapsülünü işaretleyip "bu kısmı tekrar tasarla" dedi. Kapsül
kartın içinde ikinci bir kart gibi duruyordu; yazısı dört satıra bölünüyor, krem halka 72 px'ti. Tasarım tuvalinde dört yön
çizildi (https://claude.ai/artifact/Qpm4NqjPNmmRFysQHF1sGY: A tek krem düğme, B kartın son satırı, C düğme tablonun
üstünde, D sıradaki ayrıntı penceresi); Emre B'yi seçti. Kartın dibinde ince bir çizginin altında tek satır: adımın adı
("Gör adımına devam" / "Öğren adımını aç"), altında sayısı ("9 / 17 ayrıntı · 3 eser"; başlanmamış adımda açıklaması),
sağda 46 px krem ok (ekrandaki tek dolu öğe); satırın tamamı dokunulur. 1.81.0'daki "düğmenin içinde resim yakınlaşır"
fikri (zaten 1.8x'te gizlenmişti) ve CSS'i kalktı. Süren adımın çizgisi artık görülen oranda dolu (en az %6).

## 1.90.0 · İş 193: tanıma kırpımları
Emre: "başyapıtlar kısmına resim eklemek güzel bir eklemeydi … 1 ve 2'yi kesin yapalım" (1: konu maddelerine kırpım,
2: sanatçının "Nasıl tanırım?" notuna kırpım). Veri `data/tanima_kirpimlari.json`, üretim `scripts/tanima_kirpim/`
(ayrıntısı `DEVIR.md`).
- **Kaynak:** yeni kutu çizmek yerine rehberli incelemenin 1497 doğrulanmış ayrıntısından eşleştirme. Maddeyi gerçekten
  gösteren ayrıntı varsa o; yoksa madde resimsiz kalır (büyüteç simgesi durur). Bir maddeye en çok bir kırpım. Açıklama
  metni kopyalanmaz: görüntüleyici eserin inceleme kaydıyla, o ayrıntıda açılır (öbür ayrıntılar da gezilebilir).
  Doğruluk kuralı korunur: eser konunun eser listesinde ya da sanatçının başyapıtı, kutu o görselde doğrulanmış.
- **Denetim:** ilk 644 eşleşmenin hepsine kontak sayfasında (kırpım + madde/özellik metni) bakıldı. Konularda 9 kırpım
  çıktı, 7'si maddeyi daha iyi gösteren başka bir ayrıntıyla değişti; sanatçılarda 8 kırpım çıktı. Çıkanlar maddeyi
  göstermeyen ya da seçilemeyen kırpımlardı: Uccello'nun "kırık mızraklar"ı kırpımda okunmuyordu; Daumier'nin kareleme
  izi, Morisot'nun tülün ardındaki bebeği, Flora'nın çiçekleri, Medusa'nın kalkan kenarı, La Tour'un karanlıkta kalan
  yaşlı Yusuf'u seçilemiyordu.
- **Görünüş:** konu maddesinde büyüteç simgesinin yerine 76 px kare kırpım (köşe 14 px), maddenin altında 13 px soluk
  "Sanatçı · Eser". Sanatçı sayfasında notun altında Başyapıt sayfasının yana kayan kırpım şeridi (`bsy-serit`,
  `bsy-kirp-kucuk`), altında özellik adı ve italik eser adı. Özellik adları notun kendi sözlerinden kısaltıldı
  ("Küçük ışık benekleri", "Alev gibi uzayan figürler").
- **Bant genişliği:** kırpımın resmi kutudan taşan yakınlaştırılmış bir resim olduğu için `keskin.js` onu "ekranı
  kaplayan tablo" sanıp 3–15 MB'lık en büyük kopyayı istiyordu; kırpımda alan artık kutudan ölçülür (en büyük kopya yalnız
  telefona indirilmişse).
- Bugün ekranı da `notBolumleri`'ni kullanır; orada şerit doldurulmaz (yer tutucu boşken gizli).
- Test: `tests/unit/tanima_kirpim.test.mjs` (mantık + veri: konu/madde/eser var, kutu ayrıntıda birebir, görsel adı aynı),
  `tests/e2e/tanima_kirpim.spec.js`. Bulut ortamındaki yeni Playwright'ta (1.63) `harita.spec.js:85` ve
  `paket8.spec.js:25` düşüyor: o Chromium `DeviceMotionEvent.requestPermission` tanımlıyor, uygulama iPhone'daki gibi izin
  düğmesini bekliyor, test düğmeye basmadığı için duvar sallanmıyor. Projenin sabit sürümünde (1.56.1, CI) ikisi de geçer;
  uygulama hatası değil.
- **Yeni kutular (ikinci tur):** kırpımı olmayan 29 sanatçıdan 24'üne eserine bakılarak 47 kutu çizildi
  (`yeni_sanatci.json`; Reni, Guercino, Ribera, Canaletto, Pissarro, Sisley, Signac, Miró, Ernst, Arp…). Metinler yalnız
  resimde gözle görüleni anlatır (ör. "Kanalda gondollar ve kürek çeken küçük figürler"), tarih ve isim eklenmedi;
  her kutu kontak sayfasında denetlendi; Nolde'nin "maske gibi yüz"ü seçilemediği için çıkarıldı (46 kaldı). Kalan 5: dört heykeltıraşın (Praxiteles,
  Giovanni Pisano, Cellini, Canova) önbellekte eseri yok; Man Ray'in notu fotoğraflarını anlatıyor, elde yalnız resmi var.

## 1.90.1 · İş 193: elle çizilen kırpımlara bilgi

Emre: "ama sen sadece betimleme yapıyorsun ben onu istemiyorum daha çok bilgi versin". 46 elle çizilen sanatçı
kırpımının metni yeniden yazıldı. Artık önce kısa bir "bak" cümlesi, ardından bilgi geliyor: konu ve hikâye, teknik,
kimin için yapıldığı, sanatçıyı benzerlerinden ayıran ipucu.

- **Örnekler:**
  - Duchamp'ın öğütücüsünde çizgiler tuvale dikilmiş iplik; makineyi Rouen'de bir vitrinde gördü, Büyük Cam'a taşıdı.
  - Pozzo'nun tonozunda yanılsama, zemindeki işaretli noktadan bakınca tam çalışır.
  - Ribera'nın sakallı kadınını Alcalá Dükü ısmarladı.
  - Pissarro son yıllarında göz hastalığı yüzünden otel pencerelerinden çalıştı.
  - Lorenzetti'nin döşemesi Brunelleschi'den yaklaşık 80 yıl önceki bir perspektif denemesi.
- **Doğruluk:**
  - Yalnız iyi bilinen olgular yazıldı ve sanatçının notuyla çelişmeyenler kaldı.
  - Emin olunmayan şeyler ya yumuşatıldı ya da çıkarıldı. Khnopff'un sfenksi için "Marguerite'e benzetilir" dendi. Ter
    Brugghen'in giysisi "tiyatro kostümü" değil, "eski moda kostüm" diye geçiyor. Reni metninde Caravaggio'nun
    çizmediği bir konuya Caravaggio karşılaştırması yapılmadı.
  - Eser atfı değişmedi.
- **Hazır ayrıntılardan gelen kırpımlar:** 289 sanatçı ve 338 konu kırpımı rehberli incelemenin metniyle açılır. O
  metinler zaten çoğunlukla bilgi veriyor (hikâye, teknik, sipariş), bu turda değiştirilmedi.
- Sürüm 1.90.1. Veri dosyası telefonda önbellekten okunduğu için yeni metinlerin gelmesi sürüm artışına bağlı.

## 1.90.2 · Bilgi turu: bütün ayrıntı açıklamaları

Emre bu kuralın genel olduğunu söyledi: "dediğim şey geneldi sadece bunlar değil". Bu yüzden
`data/eser_ayrintilari.json`'daki 264 eserin 1497 noktasının hepsine tek tek bakıldı.

- **Değişen:** 326 nokta. Bunlar yalnız betimleme yapan ya da betimleme ağırlıklı metinlerdi. Yeni metinler kısa bir "bak"
  cümlesiyle başlıyor, ardından bilgi veriyor:
  - hikâye ya da kaynak metin,
  - kim için, nerede yapıldığı,
  - teknik,
  - sonra kimi etkilediği,
  - sanatçıyı benzerlerinden ayıran ipucu.
- **Değişmeyen:** Zaten bilgi veren 1171 nokta. Kutulara, adlara ve eser atıflarına dokunulmadı.
- **Doğruluk:**
  - Yalnız iyi bilinen olgular yazıldı.
  - Tartışmalı olanlar "düşünülür", "anlatılır", "yorumlanır" diye yumuşatıldı. Örnekler: Rubens'in Şimşon ve Dalila'sının
    atfı, Bramante'nin eğitimi, Salvator Mundi'nin atfı.
  - Emin olunamayan ayrıntılar yazılmadı. Örnekler: müze satın alma yılları, kesin sayılar.
- **Düzeltilen iki eski hata:**
  - Perugino'nun Anahtar Teslimi'nde "Bramante ve Raffaello'nun Tempietto'su" yazıyordu. Tempietto Bramante'nindir;
    Raffaello'nun bu sahneye bağı Meryem'in Evlenmesi'dir.
  - Leonardo'nun Son Akşam Yemeği'nde "dörderli dört grup" yazıyordu. Doğrusu üçerli dört gruptur.
- **Araçlar:** `scripts/ayrinti/bilgi_turu.py` (liste / uygula / durum) ve `BILGI_TURU.md` (kural ve devir notu).
  Tur her 8 eserde bir gönderildi; böylece başka bir oturum kaldığı yerden sürdürebilirdi.
- **Telefon:** Veri dosyası önbellekten okunduğu için yeni metinlerin telefona gelmesi sürüm artışına bağlı (1.90.2).

## 1.90.3 · Tanıma kırpımları: bütün konular

Emre'nin isteği: kırpımı olmayan konu sayfalarındaki "Resimde nasıl tanınır?" maddelerine kırpım çizilsin, en çok eseri
olan konulardan başlansın, yazılar betimleme değil bilgi versin (`scripts/ayrinti/BILGI_TURU.md` kuralı).

- **Kapsam:** 261 konuya 866 kutu elle çizildi (`scripts/tanima_kirpim/yeni_konu.json`). Eseri olan 371 konunun hepsinde
  artık en az bir kırpım var.
- **Denetim:** Her kutu için madde tek, eser konuda ve önbellekte, ad 2–34 karakter, metin 60–420 karakter ve 2–4 cümle,
  kutu resmin %4'ünden büyük ve %60'ından küçük. Her parti kontrol sayfasında tek tek bakıldı; maddeyi açıkça göstermeyen
  kutular kaldırıldı ya da taşındı.
- **Bilerek boş kalanlar:** Resimde seçilemeyen maddeler kırpımsız (ör. Efkaristiya'daki perde ve kadeh, Septimius'taki kılıç).
- **Telefon:** Veri dosyası önbellekten okunduğu için kırpımların telefona gelmesi sürüm artışına bağlı (1.90.3).


## Türkçe metinler 11 · Kalan Atlas metinleri (yayın yok)

Paket: `Atlas-Kalan-Metinler-Claude.zip` (temel af282ec). `uygula.py` güncel main'e çakışmasız uygulandı: 529 kayıt
(371 konu, 76 sanatçı, 31 akımın 124 ipucu, 12 dizi tanıtımı, 5 eser hikâyesi, 34 yeni biyografi). İkinci çalıştırma 0.
Yalnız metin alanları değişti; kimlikler, eser eşleşmeleri, işaret koordinatları, dizi bölümleri aynı kaldı.

- **Akım ipuçları ↔ Çalış dersleri:** `ders_kaynaklari.json` maddeleri `akim_ozellikleri.json`'dan gelir, bu yüzden
  `scripts/ders/kaynaklar.mjs` yeniden çalıştırıldı. Yeni maddeler eski maddelerin birebir karşılığı olmadığı için eski
  kararlar (503) `referans/ders_dogrulama_eski_ipuclari.json`'a alındı; yeni maddelere düşen 189 aday cümleye göre tek
  tek karara bağlandı (görsele bakılmadı, notu `n`'de). Doğrulanmış eser kanıtı olmayan madde 35 → 77. Karşılaştırma
  cümlesi olmayan komşu çifti 27 → 72; bu, Atlas toplu metinlerdeki (#315) `akim_bilgi.json` metinlerinden geliyor.
- **34 yeni biyografi (`dil: ozgun-tr`):** isim, tarih ve eser atıfları web kaynaklarıyla karşılaştırıldı; metinde
  çelişki bulunmadı, metin değişmedi. `kaynak` boş bağlantı yerine karşılaştırılan ilk kaynağı gösterir; bütün
  kaynaklar `karsilastirma` alanında. Kaynak bulunamayan ayrıntılar zaten "anlatılır / tartışılıyor" diye yazılmış.
- **Ses:** Metni değişen 66 rehber parçasının (5 eser hikâyesi) kaydı artık eşleşmiyor; sesler yeniden üretilmedi.

## Berlinghieri çıkarıldı (2026-12-15)

- Emre: "Berlinghieri'yi toptan çıkar". Bonaventura Berlinghieri `data/eser_turleri.json` → `ana_ugras_disi`'ye
  eklendi: sitenin ve uygulamanın ortak süzgeci (`js/resim.js resimSanatcisiMi`, NoraCekirdek `ResimSuzgeci`) onu
  görünen sanatçılardan çıkarır (Galeri, Pekiştir, Yolculuk, günün sanatçısı). Kayıt `sanatcilar.json`'da kalır
  (içerik alanlarına dokunulmaz, ilerleme kayıtları bozulmaz); geri almak için satırı silmek yeter.
- Dante görseli (Emre, 2026-12-17: "bunu kullan, eskisiyle değiştir"): Domenico di Michelino'nun *Dante ve İlahi Komedya*'sında (Q9201581) koyu, kenarları kararmış eski kopya (`1a2e0d27e42761b0`) yerine Emre'nin verdiği 2000×1610 kopya: `cc5ee0df4b390d18` (400'lük `gorseller/k`, 1280'lik ve en büyük `scripts/basyapit_arastirma/gorsel_ek/`; R2'ye Mac'te `r2_ek_yukle.py`). Kadraj aynı (yazıt dahil), yürüyüşün ayrıntı kutuları geçerli; yürüyüş ayrı `y/` kopyası yerine bu görseli kullanır. Odak [58,32] (Dante'nin yüzü).
- Dönem sayfaları için paketteki dört görsel (Emre, 2026-12-17: "evet ekle"; nora-sanat Z21): katalogda karşılığı olmayan ya da başka kırpımda olan, AtlasDonemler paketindeki görseller yerel ad ile eklendi (400'lük `gorseller/k`, 1280'lik ve en büyük `scripts/basyapit_arastirma/gorsel_ek/`, R2'ye Mac'te `r2_ek_yukle.py`; `gorsel_oranlari`, `gorsel_kaynagi.devasa`). Kataloğa eser olarak eklenmedi (yerel_gorseller'de anahtarları yok); yalnız dönem sayfası adla kullanır. `190596ff74f4e8a5` Blake · Günlerin Kadimi (renkli baskı; katalogdaki Q2324840 Europe kopyası başka kırpım), `b14d4c8c6bc70af6` Gros · Bonaparte Yafa'da Vebalıları Ziyaret Ediyor (Louvre; Commons), `f57d0751a57a863a` Degas · Dans Sınıfı (1874, Met 1987.47.1), `672a8a7ac278e640` Giampietrino · Son Akşam Yemeği kopyası (y. 1520, Royal Academy; Commons). Hepsi kamu malı resimler.

## 1.95.12 · Doré: Kutsal Kitap, Perrault Masalları ve Don Kişot tam setleri (2026-12-19)
- Kutsal Kitap 8 → 241 gravür: 1866 Tours İncili levhalarının Internet Archive'daki tam taraması (`gustavedore`, kamu malı). Sıra dosya numarası (Kutsal Kitap'ın kitap sırası); başlıklar dosya adlarındaki İngilizce alt yazılardan Türkçe, yer Yeni Ahit'te dosya adındaki bölümden.
- Perrault Masalları 3 → 41 gravür: 1862 Hetzel levhalarını taşıyan 1873 İsveççe baskının tıpkıbasımı (Internet Archive `charles-perraults-sagor-med-teckningar-a-charles-perrault`, kamu malı işaretli; ön resim + 40 levha). Sıra masal ve sayfa sırası, yer masalın adı; yan basılmış levhalar döndürüldü. Alt yazı yok, başlıklar sahneden. Tasarımın üç levhası Commons görselleriyle yerinde.
- Don Kişot 5 → 354 gravür: 1892 Cassell baskısının Boston Halk Kütüphanesi taraması (Internet Archive `historyofdonquix00cerv_1`, kamu malı); ön resim, 116 tam sayfa levha, 237 metin içi resim. Sıra sayfa sırası, yer "I./II. kısım · N. bölüm". Levha başlıkları levha listesindeki İngilizce alt yazılardan Türkçe, metin içi resimlerinki sahneden. I. kısmın "Zoraida babasıyla gidiyor" levhası taramada yok. Yan basılmış 21 levha döndürüldü, alt yazısı resme yapışık dört levhanın yazısı kırpıldı.
- Kırpmalar kişi sayfalarında tek tek gözle denetlendi. Tasarımın gravürleri ve başlıkları (`eslesme.json`) değişmedi. 620 yeni görsel: 400'lük `gorseller/k`, 1280'lik ve en büyük `scripts/basyapit_arastirma/gorsel_ek/` (`claude/dore-gorsel-ek` dalı; R2'ye Mac'te `r2_ek_yukle.py`), `gorsel_kaynagi.devasa`.
- Doré 266 → 886 eser (871 gravür).

## 1.95.11 · Doré: Kaybolmuş Cennet ve Yaşlı Denizci tam setleri (2026-12-19)
- Kaybolmuş Cennet 4 → 50 gravür: Toronto Üniversitesi taraması (Internet Archive `miltonsparadisel00miltuoft`, kamu malı). Taramada levhalar metin sırasıyla ciltlenmemiş; sıra her levhanın alt yazısındaki kitap ve dize numarasından. Yer "N. kitap".
- Yaşlı Denizcinin Ezgisi 4 → 38 gravür: Commons'taki "Der Alte Matrose b 01–38" dizisi; 8. levha tasarımın albatros dosyasıyla aynı gravür olduğu için o dosya kullanıldı. Commons buluttan indirilemediği için yeni 34 levha yerel kopya olmadan, doğrudan Commons'tan gösterilir (kırpılmamış, kâğıt kenarlı). Alt yazılara erişilemedi, başlıklar resimlerden; kısım bilgisi yalnız tasarımın iki gravüründe var.
- `katalog_yaz.py` tasarımla tam seti görsel kimliğiyle (IA adresi ya da Commons dosya adı) eşler.
- Doré 186 → 266 eser (251 gravür).

## 1.95.10 · Doré: İlahi Komedya'nın tam seti (2026-12-19)
- Cehennem 76 (75 gravür + Dante portresi ön resim), Araf ve Cennet 60 (42 + 18) gravür; Doré 62 → 186 eser.
- Kaynak: Internet Archive HQ taraması (kamu malı). Sıra ve kanto numarası Gutenberg #8800'deki (Cary çevirisi) görsel sırasından; HQ dosyaları f-numarasına göre dizilince tasarımın 12 gravürünün hepsi doğru kantoya düştü.
- Başlıklar Gutenberg alt yazılarından ve gravürlerin kendisinden kısa Türkçe başlıklar. Tasarımın 12 başlığı ve konu bağları aynen korundu.
- Veri `scripts/dore/tam_setler.json`; `katalog_yaz.py` tam seti olan kitabı bu sırayla yazar, tasarımın gravürlerini görsel adresiyle eşler. `eslesme.json` değişmedi (uygulamanın üreticisi tasarım sırasını denetliyor).
- Canto 28'deki Muhammed gravürü "Ayrılık tohumu ekenler" adıyla girdi (Dante'nin bölümünün adı).

## 1.95.9 · Gustave Doré: katalog ve kitaplar (2026-12-19, sanat-atlasi #322)
- Kaynak `scripts/dore/eslesme.json`: Atlas-Claude-Dore paketinin (Emre'nin onayladığı tasarım) 10 kitap · 47 gravür ve 19 tablosu, her biri görsel olarak doğrulanmış açık görselle. Katalogu `scripts/dore/katalog_yaz.py` yazar; Wikidata'dan toplu çekilmedi (Emre: "direkt wiki datadan çekme"). Yalnız `tamam`, `dusuk` ve `degisti` girer: 62 eser (15 tablo, 47 gravür), 10 kitap.
- Görsel önceliği: müze (NGA açık erişim), Internet Archive'daki kitap taramaları (Dante, Kutsal Kitap, Kaybolmuş Cennet, Don Kişot, Haçlı Seferleri), Commons (Perrault, Londra'nın BnF taraması, Yaşlı Denizci, Kuzgun). WikiArt ve Meisterdrucke görseli kullanılmadı; yalnız WikiArt'ta olan üç tablo (Kanyon, İskoçya'dan bir hatıra, Balonlu dağ manzarası) girmedi. Kitap fotoğrafı yerine düz tarama tercih edildi (Trenle Londra'nın üzerinden: YCBA kırpması yerine BnF f277).
- Gravürler kenar ve alt yazıdan kırpıldı, gri tonlu kaydedildi (400 `gorseller/k`; 1280 ve en çok 3200 px `claude/dore-gorsel-ek` dalında, R2'ye Mac'te `r2_ek_yukle.py`). Anahtarlar `yerel_gorseller.json`'da: `ia:<adres>` ve `commons:<dosya>`.
- Yeni alanlar (nora-sanat Z22 sözleşmesi): gravürlerde `kitap`, `kitapSira` (tasarımdaki metin sırası), `kitapYeri`, `konular` (data/ikonografi.json kimlikleri). Yeni dosya `data/kitaplar.json` (yayın yılı sırasıyla; ad, yazar, renk, tanıtım tasarımın metni). Site bu alanları henüz göstermiyor; Doré'nin eserleri sanatçı sayfasında normal eser olarak görünür. Gravürlerin yılı kitabın yayın yılıdır.
- Yeni kaynak türleri `ia` ve `gutenberg` (`KAYNAK_ADI`). Kuzgun'un iki levhası (Lenore'un hatırası, Bir daha asla) yalnız Gutenberg'in küçük kopyasında var; uzak adresten gelir.
- Tasarımla uyuşmayanlar (metne dokunulmadı): Don Kişot "Şövalyenin dönüşü" I.7 değil I.5 (`kitapYeri` düzeltildi); Gözyaşı Vadisi'nin müzesi Wikidata'ya göre Petit Palais (tasarım Strazburg diyor); Perrault "Peri vaftiz anne" için Doré'nin tek Külkedisi levhası cam ayakkabı sahnesi; Emre'nin kararıyla (2026-12-19) "Cam ayakkabı" başlığıyla girdi (eslesme durumu `degisti`); Glynn Vivian'daki ikinci "İsa vali konağından ayrılırken" doğrulanamadı, girmedi. Haçlı Seferleri IV. levhasının taramasında beyaz bir kırışık çizgi var.
