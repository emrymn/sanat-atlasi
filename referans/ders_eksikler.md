# Çalış · Ders düzeni: kaynak ve eksik raporu

`scripts/ders/kaynaklar.mjs` üretir (elle düzenlenmez). Kaynak haritası: `data/ders_kaynaklari.json`.

- **Gör:** dönemin yürüyüşü yazılmış eserleri (`yuruyus.json`).
- **Öğren:** "Nasıl tanınır?" maddeleri (`akim_ozellikleri.json`). "Kanıt adayı": maddenin anahtar sözcüklerinin bir eser metninde birlikte geçtiği cümle. Adaylar `data/ders_dogrulama.json`'da elle doğrulandı (cümleye göre; görsel ayrıca açılmadı). Ekranda yalnız `durum: dogrulandi` olanlar "bu özellik bu eserde" diye gösterilir; "Genel" adaylar esere bağlı değildir (sanatçının tanıma metni ya da dönem metni), açıklama olarak kullanılabilir.
- **Ayırt et:** komşu akımlar (`akimlar.json`). Fark tablosu yeni metin yazmadan iki akımın "Nasıl tanınır?" maddeleriyle yan yana kurulabilir (uygulamadaki akım karşılaştırma sayfası da böyle). Karşılaştırma cümlesi: `akim_bilgi.json`'da öteki akımın adının geçtiği cümle.
- **Sına · "Neden?":** sanatçının `taninma`, tanıma notu ya da `kurs_notu` metni.

## Özet

| Akım | Sanatçı | Gör (yürüyüş) | Öğren (doğrulanmış eser kanıtı olan / madde) | Ayırt et (cümlesi olan / komşu) | Sına ("Neden?" kaynağı olmayan) |
|---|---|---|---|---|---|
| Gotik | 9 | 9 eser | 1 / 7 | 0 / 1 | – |
| Erken Rönesans | 8 | 8 eser | 3 / 4 | 0 / 3 | – |
| Kuzey Rönesansı | 11 | 11 eser | 3 / 4 | 0 / 3 | – |
| Yüksek Rönesans | 6 | 6 eser | 1 / 4 | 0 / 3 | – |
| Venedik Rönesansı | 5 | 5 eser | 0 / 4 | 0 / 2 | – |
| Maniyerizm | 9 | 9 eser | 1 / 4 | 0 / 3 | – |
| İtalyan Barok ve Caravaggizm | 13 | 13 eser | 2 / 4 | 0 / 5 | – |
| İspanyol Barok | 2 | 2 eser | 1 / 4 | 0 / 2 | – |
| Flaman Barok | 2 | 2 eser | 1 / 4 | 0 / 2 | – |
| Hollanda Altın Çağı | 5 | 5 eser | 2 / 4 | 0 / 3 | – |
| Fransız Klasisizmi | 4 | 4 eser | 1 / 4 | 0 / 4 | – |
| Geç İtalyan Barok | 10 | 10 eser | 1 / 4 | 0 / 3 | – |
| Rokoko | 9 | 9 eser | 2 / 4 | 0 / 3 | – |
| Neoklasisizm | 4 | 4 eser | 3 / 4 | 0 / 3 | – |
| Romantizm | 8 | 8 eser | 3 / 4 | 0 / 3 | – |
| Prerafaelitler | 3 | 3 eser | 0 / 4 | 0 / 3 | – |
| Akademizm ve Oryantalizm | 4 | 4 eser | 2 / 4 | 0 / 3 | – |
| Barbizon ve Realizm | 5 | 5 eser | 1 / 4 | 0 / 2 | – |
| Empresyonizm | 9 | 9 eser | 3 / 4 | 1 / 2 | – |
| Ukiyo-e (Japon baskısı) | 2 | 2 eser | 2 / 4 | 0 / 2 | – |
| Post-Empresyonizm | 6 | 6 eser | 4 / 4 | 1 / 3 | – |
| Sembolizm | 5 | 5 eser | 0 / 4 | 0 / 3 | – |
| Art Nouveau ve Viyana Secession | 1 | 1 eser | 0 / 4 | 0 / 2 | – |
| Ekspresyonizm | 5 | 4 eser | 0 / 4 | 0 / 3 | – |
| Kübizm | 1 | 1 eser | 0 / 4 | 0 / 2 | – |
| Dada | 4 | **yok** | 1 / 4 | 0 / 2 | – |
| Sürrealizm | 4 | **yok** | 0 / 4 | 0 / 2 | – |
| Savaş sonrası figürasyon | 1 | **yok** | 0 / 4 | 0 / 2 | – |

Toplam: 28 ders. Gör verisi olmayan akım: Dada, Sürrealizm, Savaş sonrası figürasyon. Doğrulanmış eser kanıtı olmayan "Nasıl tanınır?" maddesi: 77 / 115. Adayların doğrulaması: yanlis 56, dogrulandi 120, belirsiz 23. Karşılaştırma cümlesi olmayan komşu çifti: 72 / 74. "Neden?" kaynağı olmayan sanatçı: 0.

## Ayrıntı

### Gotik

- Gör: Saint Francis of Assisi and scenes of his life (bonaventura-berlinghieri, 1235; 6 nokta, rehberli inceleme de var) · Lamentation (giotto-di-bondone, 1305; 6 nokta, rehberli inceleme de var) · Annunciation (triptik) (simone-martini, 1333; 6 nokta, rehberli inceleme de var)
- Öğren 1. "Sivri kemerler bakışı yukarı taşır.": Tarlati Polyptych (eser_notlari.json, eser notu) · Polyptych of Saint Dominique (eser_notlari.json, eser notu) · Tapınakta Sunuluş (basyapitlar.json, Kompozisyon, ışık ve renk) · Madonna with Child and Two Angels (eser_notlari.json, eser notu) · genel açıklama 1
- Öğren 2. "Kaburgalar tonozun nasıl kurulduğunu gösterir.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Geniş vitraylar iç mekâna renkli ışık verir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Panolarda altın zemin korunurken yüzlerde ve duruşlarda duygu belirginleşir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 5. "İnce uzun figürlerin giysileri kıvrılarak yere dökülür. (Uluslararası Gotik)": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 6. "Av, şölen ve yolculuk sahneleri saray hayatından ayrıntılar taşır. (Uluslararası Gotik)": **doğrulanmış eser kanıtı yok**
- Öğren 7. "Küçük bir kitap sayfasında bile hayvanlar ve bitkiler türlerine kadar ayırt edilebilir. (Uluslararası Gotik)": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Erken Rönesans: The Madonna and Child in Majesty Surrounded by Angels ↔ The Tribute Money; 0 karşılaştırma cümlesi; özellik maddeleri 7 / 4

### Erken Rönesans

- Gör: Coin in the fish's mouth (masaccio, 1420; 6 nokta, rehberli inceleme de var) · İsa'nın Anahtarları Petrus'a Vermesi (Perugino) (pietro-perugino, 1480; 5 nokta, rehberli inceleme de var) · Dante Alighieri with Florence and the Realms of the Divine Comedy (Hell, Purgatory, Paradise) (domenico-di-michelino, 1465; 6 nokta)
- Öğren 1. "Yer karoları ve tavan çizgileri ortak bir noktaya yönelir.": İsa'nın Kırbaçlanması (basyapitlar.json, Kompozisyon, ışık ve renk) · Coin in the fish's mouth (yuruyus.json, Yapının perspektifi) · genel açıklama 1
- Öğren 2. "Işık figürlere hacim verir, ayakların altında gölge belirir.": Vergi Parası (basyapitlar.json, Kompozisyon, ışık ve renk)
- Öğren 3. "Bedenin ağırlığını hangi bacağın taşıdığı anlaşılır.": Coin in the fish's mouth (yuruyus.json, Sırtı dönük tahsildar) · Venüs'ün Doğuşu (eser_ayrintilari.json, Utangaç Venüs duruşu)
- Öğren 4. "Kutsal olaylar dönemin İtalyan kentlerine benzeyen yerlerde geçebilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Gotik: The Tribute Money ↔ The Madonna and Child in Majesty Surrounded by Angels; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 7
- Ayırt et ↔ Yüksek Rönesans: The Tribute Money ↔ Madonna of the Goldfinch; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Venedik Rönesansı: The Tribute Money ↔ Venus of Urbino; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Kuzey Rönesansı

- Gör: Mérode Altarpiece (robert-campin; 6 nokta, rehberli inceleme de var) · Arnolfini Portrait (jan-van-eyck, 1434; 6 nokta, rehberli inceleme de var) · The Moneylender and his Wife (quentin-metsys, 1514; 6 nokta, rehberli inceleme de var)
- Öğren 1. "İnce boya katmanları camın ve metalin parıltısını ayırır.": Tefeci ve Karısı (basyapitlar.json, Kompozisyon, ışık ve renk) · Mérode Triptiği (basyapitlar.json, Kompozisyon, ışık ve renk) · Arnolfini Portrait (yuruyus.json, Tek mum) · Arnolfini Portresi (eser_ayrintilari.json, Tek mum) · Arnolfini Portresi (Arnolfini Portrait) (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 2
- Öğren 2. "Aynalar ve pencereler ana sahnenin dışını da gösterir.": Okuyan Mecdelli Meryem (eser_ayrintilari.json, Pencere manzarası) · A Goldsmith in His Shop (yuruyus.json, Bükey ayna)
- Öğren 3. "Ev eşyaları dinî bir anlam taşıyabilir.": Mérode Altarpiece (yuruyus.json, Masadaki zambak ve mum) · Mérode Triptiği (basyapitlar.json, Anlam ve semboller)
- Öğren 4. "Portrelerde kırışıklıklar, benler ve sakal telleri korunur.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Gotik: Arnolfini Portrait ↔ The Madonna and Child in Majesty Surrounded by Angels; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 7
- Ayırt et ↔ Erken Rönesans: Arnolfini Portrait ↔ The Tribute Money; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Flaman Barok: Arnolfini Portrait ↔ The Rape of the Daughters of Leucippus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Yüksek Rönesans

- Gör: Christ at the Column (donato-bramante, 1487; 6 nokta, rehberli inceleme de var) · The Judgment of Paris (baskı) (marcantonio-raimondi, 1510; 6 nokta, rehberli inceleme de var) · The School of Athens (Atina Okulu) (raphael, 1512; 6 nokta, rehberli inceleme de var)
- Öğren 1. "Kalabalık sahnelerde bile ana grup kolayca seçilir.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Figürlerin bakışları ve elleri gruplar arasında bağ kurar.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Üçgen düzen hareketli bedenleri dengeler.": Saka Kuşlu Meryem (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 1
- Öğren 4. "Yüzlerde ve bedenlerde ışıkla gölge arasında yumuşak geçişler görülür.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Erken Rönesans: Madonna of the Goldfinch ↔ The Tribute Money; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Venedik Rönesansı: Madonna of the Goldfinch ↔ Venus of Urbino; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Maniyerizm: Madonna of the Goldfinch ↔ Deposition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Venedik Rönesansı

- Gör: Bacchus ve Ariadne (titian, 1520; 7 nokta, rehberli inceleme de var) · Saint George and the Dragon (tintoretto, 1555; 5 nokta) · The Feast of the Gods (giovanni-bellini, 1514; 6 nokta, rehberli inceleme de var)
- Öğren 1. "Renk değiştikçe nesnenin hacmi belirginleşir.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Aynı ışık ten, kumaş ve manzara üzerinde farklı yansır.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Uzakta renkler soğur, yapılar pus içinde erir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Tuval yüzeyinde üst üste gelen boya izleri seçilebilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Yüksek Rönesans: Venus of Urbino ↔ Madonna of the Goldfinch; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Maniyerizm: Venus of Urbino ↔ Deposition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Maniyerizm

- Gör: Anguissola kardeşlerin portresi (oyun oynayan kardeşler) (sofonisba-anguissola, 1555; 6 nokta, rehberli inceleme de var) · The Burial of the Count of Orgaz (el-greco, 1586; 6 nokta, rehberli inceleme de var) · The Vision of Saint Jerome (parmigianino, 1526; 5 nokta, rehberli inceleme de var)
- Öğren 1. "Boyunlar, eller ve gövdeler alışılmadık ölçüde uzar.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Figürün omuzları ve kalçası farklı yönlere döner.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Birbirine yakın kişiler arasında beklenmedik boy farkları görülür.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Pembe, yeşil ve mavi gölgeler aynı kumaşta buluşabilir.": Çarmıhtan İndiriliş (eser_ayrintilari.json, Bayılan Meryem) · Aziz Thomas'ın Şüphesi (eser_ayrintilari.json, Cangiante örtü) · genel açıklama 2
- Ayırt et ↔ Yüksek Rönesans: Deposition ↔ Madonna of the Goldfinch; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Venedik Rönesansı: Deposition ↔ Venus of Urbino; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ İtalyan Barok ve Caravaggizm: Deposition ↔ Supper at Emmaus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### İtalyan Barok ve Caravaggizm

- Gör: The Lute Player (orazio-gentileschi, 1612; 6 nokta, rehberli inceleme de var) · The Conversion of Saint Paul (caravaggio, 1600; 5 nokta, rehberli inceleme de var) · Assumption of the Virgin (annibale-carracci, 1587; 5 nokta)
- Öğren 1. "Karanlığın içinden gelen ışık birkaç yüzü ve eli seçer.": Aziz Pavlus'un Din Değiştirmesi (eser_ayrintilari.json, Yere düşen Saul) · Apparation of Christ before Mary Magdalene (yuruyus.json, İsa) · Woman Playing the Guitar (eser_notlari.json, eser notu) · Holofernes'in Kafasını Kesen Judith (eser_ayrintilari.json, Holofernes'in yüzü) · Pezevenk Kadın (eser_ayrintilari.json, Gülen kadın) · Christ with the crown of thorns (eser_notlari.json, eser notu) · genel açıklama 1
- Öğren 2. "Figürler çoğu kez resmin ön kenarına yaklaşır.": Samson Captured by the Philistines (yuruyus.json, Ayak) · Pezevenk Kadın (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 3
- Öğren 3. "Dinî sahnelerde dönemin sıradan giysileri görülür.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Bir el hareketi olayın dönüm noktasını işaret edebilir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Ayırt et ↔ İspanyol Barok: Supper at Emmaus ↔ Agnus Dei; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Flaman Barok: Supper at Emmaus ↔ The Rape of the Daughters of Leucippus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Hollanda Altın Çağı: Supper at Emmaus ↔ Açık Pencere Önünde Mektup Okuyan Kız; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Maniyerizm: Supper at Emmaus ↔ Deposition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Geç İtalyan Barok: Supper at Emmaus ↔ Apotheosis of Saint Ignatius; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### İspanyol Barok

- Gör: Las Meninas (The Maids of Honor) (diego-velazquez, 1656; 6 nokta, rehberli inceleme de var) · The Defense of Cadiz Against the English (francisco-de-zurbaran, 1634; 5 nokta)
- Öğren 1. "Koyu zemin önündeki açık kumaşlar belirginleşir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 2. "Azizlerin yüzleri yaşayan bir modelden yapılmış portreleri andırır.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Bir kap ya da ekmek parçası en az figür kadar özenle işlenebilir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Saray portrelerinde uzaktan ayrıntılı görünen yüzeyler yakından birkaç vuruşa ayrılır.": Nedimeler (Las Meninas) (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 1
- Ayırt et ↔ İtalyan Barok ve Caravaggizm: Agnus Dei ↔ Supper at Emmaus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Hollanda Altın Çağı: Agnus Dei ↔ Açık Pencere Önünde Mektup Okuyan Kız; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Flaman Barok

- Gör: The Fall of the Damned (peter-paul-rubens, 1621; 4 nokta) · The Vision of the Blessed Hermann Joseph (anthony-van-dyck, 1629; 4 nokta)
- Öğren 1. "Çapraz uzanan kollar ve kumaşlar bakışı resmin içinde dolaştırır.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Tenin gölgelerinde sıcak renkler kalır.": Romulus and Remus (eser_notlari.json, eser notu)
- Öğren 3. "Kalabalık gruplar birbirine geçen hareketlerle birleşir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Çiçek, hayvan ve figürler aynı tabloda farklı uzmanların elinden çıkabilir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Ayırt et ↔ Hollanda Altın Çağı: The Rape of the Daughters of Leucippus ↔ Açık Pencere Önünde Mektup Okuyan Kız; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ İtalyan Barok ve Caravaggizm: The Rape of the Daughters of Leucippus ↔ Supper at Emmaus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Hollanda Altın Çağı

- Gör: The Return of the Prodigal Son (rembrandt-van-rijn, 1668; 6 nokta, rehberli inceleme de var) · Açık Pencere Önünde Mektup Okuyan Kız (johannes-vermeer, 1658; 5 nokta) · The Happy Family (jan-steen, 1668; 6 nokta)
- Öğren 1. "Pencere ışığı odanın derinliğini gösterir.": Süt Boşaltan Kadın (eser_ayrintilari.json, Eğik baş) · The Astronomer (eser_notlari.json, eser notu)
- Öğren 2. "Grup portrelerinde kişiler kendi işleriyle ayırt edilir.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Manzarada ufuk alçaldıkça gökyüzüne geniş yer açılır.": Wheat Fields (eser_notlari.json, eser notu) · Wijk bij Duurstede'deki Yel Değirmeni (basyapitlar.json, Sanat tarihindeki yeri)
- Öğren 4. "Natürmortta cam, metal ve meyve kabuğu ışığı farklı yansıtır.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Flaman Barok: Açık Pencere Önünde Mektup Okuyan Kız ↔ The Rape of the Daughters of Leucippus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ İspanyol Barok: Açık Pencere Önünde Mektup Okuyan Kız ↔ Agnus Dei; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ İtalyan Barok ve Caravaggizm: Açık Pencere Önünde Mektup Okuyan Kız ↔ Supper at Emmaus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Fransız Klasisizmi

- Gör: Portrait of Louis XIV (hyacinthe-rigaud, 1701; 6 nokta, rehberli inceleme de var) · The King governs by himself, 1661 (charles-le-brun, 1681; 5 nokta) · The Agony in the Garden (nicolas-poussin, 1626; 4 nokta)
- Öğren 1. "Figürler okunaklı gruplara ayrılır.": Sabin Kadınlarının Kaçırılması (basyapitlar.json, Kompozisyon, ışık ve renk)
- Öğren 2. "El hareketleri öykünün sırasını izlemeyi kolaylaştırır.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Antik yapılara benzeyen sütunlar sahnenin sınırlarını çizer.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Arka arkaya sıralanan düzlemler derinliği ölçülü biçimde kurar.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Rokoko: Et in Arcadia Ego ↔ The Swing; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ İtalyan Barok ve Caravaggizm: Et in Arcadia Ego ↔ Supper at Emmaus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Neoklasisizm: Et in Arcadia Ego ↔ The Oath of the Horatii; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Geç İtalyan Barok: Et in Arcadia Ego ↔ Apotheosis of Saint Ignatius; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Geç İtalyan Barok

- Gör: Allegory of Fortune (salvator-rosa, 1658; 4 nokta, rehberli inceleme de var) · Amor and Psyche (Crespiego) (giuseppe-maria-crespi, 1709; 6 nokta) · Rebecca at the Well (giovanni-battista-piazzetta, 1740; 6 nokta)
- Öğren 1. "Boyalı sütunlar gerçek mimarinin devamı gibi görünür.": Apotheosis of Saint Ignatius (eser_notlari.json, eser notu) · genel açıklama 1
- Öğren 2. "Aşağıdan görülen bedenlerin ayakları başlarına göre büyür.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Bulutlar tavanla gökyüzü arasındaki sınırı örter.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Doğru bakış noktasından uzaklaşınca yanılsama çözülür.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ İtalyan Barok ve Caravaggizm: Apotheosis of Saint Ignatius ↔ Supper at Emmaus; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Rokoko: Apotheosis of Saint Ignatius ↔ The Swing; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Fransız Klasisizmi: Apotheosis of Saint Ignatius ↔ Et in Arcadia Ego; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Rokoko

- Gör: Pilgrimage to the Island of Cythera (jean-antoine-watteau, 1717; 6 nokta, rehberli inceleme de var) · The Triumph of Venus (francois-boucher, 1740; 5 nokta) · Before (william-hogarth, 1731; 4 nokta)
- Öğren 1. "Kıvrımlı çizgiler süslemeden figürlerin duruşuna geçer.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Açık pembe, krem ve mavi tonları yan yana gelir.": Banyodan Çıkan Diana (eser_ayrintilari.json, Arkadaşı) · Juno in the Clouds (eser_notlari.json, eser notu) · The Triumph of Venus (eser_notlari.json, eser notu) · Venus Consoling Love (eser_notlari.json, eser notu) · The Birth of Venus (eser_notlari.json, eser notu) · genel açıklama 1
- Öğren 3. "Bahçe eğlenceleri ve özel odalar sık görülür.": Salıncak (L'Escarpolette) (basyapitlar.json, Sanat tarihindeki yeri) · genel açıklama 1
- Öğren 4. "Bir bakış ya da küçük bir eşya sahnedeki şakayı açıklayabilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Fransız Klasisizmi: The Swing ↔ Et in Arcadia Ego; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Neoklasisizm: The Swing ↔ The Oath of the Horatii; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Geç İtalyan Barok: The Swing ↔ Apotheosis of Saint Ignatius; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Neoklasisizm

- Gör: İmparator Napolyon Tuileries'deki Çalışma Odasında (jacques-louis-david, 1812; 5 nokta) · Colonel Guy Johnson and Karonghyontye (benjamin-west, 1776; 4 nokta) · Telemachus and the Nymphs of Calypso (angelica-kauffman, 1782; 4 nokta)
- Öğren 1. "Keskin dış çizgiler figürleri birbirinden ayırır.": Sokrates'in Ölümü (basyapitlar.json, Kompozisyon, ışık ve renk)
- Öğren 2. "Bedenlerin duruşu antik heykelleri hatırlatır.": Sokrates'in Ölümü (basyapitlar.json, Kompozisyon, ışık ve renk)
- Öğren 3. "Sade mimari, el hareketlerinin gerisinde kalır.": Horas Kardeşlerin Yemini (eser_notlari.json, eser notu)
- Öğren 4. "Tarihî bir olay çoğu kez karar anında gösterilir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Ayırt et ↔ Rokoko: The Oath of the Horatii ↔ The Swing; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Akademizm ve Oryantalizm: The Oath of the Horatii ↔ La Grande Odalisque (Large Odalisque); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Romantizm: The Oath of the Horatii ↔ Bulutların Üzerinde Yolculuk; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Romantizm

- Gör: Bulutların Üzerinde Yolculuk (caspar-david-friedrich, 1818; 6 nokta, rehberli inceleme de var) · The Raft of the Medusa (theodore-gericault, 1819; 6 nokta, rehberli inceleme de var) · The Barque of Dante (eugene-delacroix, 1822; 5 nokta, rehberli inceleme de var)
- Öğren 1. "Doğa karşısında insan çok küçük kalabilir.": Sis Denizi Üzerinde Gezgin (Der Wanderer über dem Nebelmeer) (eser_ayrintilari.json, Ağaçlı tepeler) · Mountain Landscape with Rainbow (eser_notlari.json, eser notu) · Deniz Kenarında Keşiş (eser_notlari.json, eser notu)
- Öğren 2. "Fırtına, sis ve ateş sahnenin duygusunu belirler.": Snow Storm: Steam-Boat off a Harbour's Mouth (eser_notlari.json, eser notu) · Köle Gemisi (The Slave Ship) (basyapitlar.json, Kompozisyon, ışık ve renk)
- Öğren 3. "Çapraz hareketler kalabalığı bir yöne sürükler.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 4. "Güncel bir felaket büyük bir tarih resmi boyutunda işlenebilir.": Halka Yol Gösteren Özgürlük (basyapitlar.json, Sanat tarihindeki yeri)
- Ayırt et ↔ Neoklasisizm: Bulutların Üzerinde Yolculuk ↔ The Oath of the Horatii; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Prerafaelitler: Bulutların Üzerinde Yolculuk ↔ Mariana; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Barbizon ve Realizm: Bulutların Üzerinde Yolculuk ↔ The Gleaners; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Prerafaelitler

- Gör: The Awakening Conscience (william-holman-hunt, 1853; 6 nokta) · Ecce Ancilla Domini (dante-gabriel-rossetti, 1850; 6 nokta) · Mariana (john-everett-millais, 1851; 5 nokta)
- Öğren 1. "Bitkiler tek tek ayırt edilir.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Öndeki ve uzaktaki ayrıntılar benzer netlikte olabilir.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Parlak renkler açık bir zemin üzerinde belirginleşir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Çiçekler ve nesneler şiirdeki ya da efsanedeki ayrıntılara karşılık gelebilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Romantizm: Mariana ↔ Bulutların Üzerinde Yolculuk; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Sembolizm: Mariana ↔ The Apparition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Akademizm ve Oryantalizm: Mariana ↔ La Grande Odalisque (Large Odalisque); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Akademizm ve Oryantalizm

- Gör: The Dream of Ossian (jean-auguste-dominique-ingres, 1813; 4 nokta) · The Carpet Merchant (jean-leon-gerome, 1887; 4 nokta) · Dante and Virgil in Hell (william-adolphe-bouguereau, 1850; 5 nokta, rehberli inceleme de var)
- Öğren 1. "Bedenlerde kaslar ve eklemler dikkatle modellenir.": Dante and Virgil in Hell (yuruyus.json, Kaslı bedenler)
- Öğren 2. "Boya yüzeyi çoğu kez pürüzsüzdür.": The Source (eser_notlari.json, eser notu) · Köle Pazarı (eser_ayrintilari.json, İmza) · Venus Rising (eser_notlari.json, eser notu) · Venüs'ün Doğuşu (eser_ayrintilari.json, Kabuk ve ayaklar) · Şafak (eser_ayrintilari.json, Savrulan tül)
- Öğren 3. "Doğu konulu sahnelerde çini, kumaş ve mimari ayrıntılar öne çıkar.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Bir mekânın ayrıntılı çizilmesi ressamın orayı gördüğünü kanıtlamaz.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Neoklasisizm: La Grande Odalisque (Large Odalisque) ↔ The Oath of the Horatii; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Romantizm: La Grande Odalisque (Large Odalisque) ↔ Bulutların Üzerinde Yolculuk; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Prerafaelitler: La Grande Odalisque (Large Odalisque) ↔ Mariana; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Barbizon ve Realizm

- Gör: Ornans'ta Cenaze (gustave-courbet, 1840; 6 nokta, rehberli inceleme de var) · The Connoisseur (honore-daumier, 1855; 4 nokta) · The Gleaners (jean-francois-millet, 1857; 6 nokta, rehberli inceleme de var)
- Öğren 1. "Belirli orman yolları ve ağaçlar tekrar tekrar çalışılır.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 2. "Tarla ve atölye işlerinde bedenin harcadığı güç hissedilir.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Gündelik olaylara büyük tuvaller ayrılır.": Başak Toplayanlar (Des glaneuses) (basyapitlar.json, Sanat tarihindeki yeri) · Ornans'ta Cenaze (eser_ayrintilari.json, Haç) · genel açıklama 1
- Öğren 4. "Toprak tonlarıyla kalın boya izleri yüzeyi belirginleştirebilir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Ayırt et ↔ Romantizm: The Gleaners ↔ Bulutların Üzerinde Yolculuk; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Empresyonizm: The Gleaners ↔ Impression, Sunrise (Impression, Soleil Levant); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Empresyonizm

- Gör: A Bar at the Folies-Bergère (edouard-manet, 1882; 6 nokta, rehberli inceleme de var) · Impression, Sunrise (claude-monet, 1872; 6 nokta, rehberli inceleme de var) · Paris Street; Rainy Day (gustave-caillebotte, 1877; 6 nokta, rehberli inceleme de var)
- Öğren 1. "Kısa fırça vuruşları uzaktan birleşir.": Boulevard Montmartre, Mardi Gras (eser_notlari.json, eser notu) · İzlenim, Gün Doğumu (eser_ayrintilari.json, Sudaki yansıma) · Haystacks (eser_notlari.json, eser notu) · İzlenim, Gün Doğumu (Impression, soleil levant) (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 1
- Öğren 2. "Gölgelerde mavi ve mor gibi renkler seçilir.": The Magpie (eser_notlari.json, eser notu) · Moulin de la Galette'de Balo (eser_ayrintilari.json, Benekli ışık) · Moulin de la Galette'de Balo (Bal du moulin de la Galette) (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 1
- Öğren 3. "Aynı görünüm farklı saatlerde yeniden çalışılır.": Pont Boieldieu in Rouen, Rainy Weather (eser_notlari.json, eser notu) · Boulevard Montmartre, Mardi Gras (yuruyus.json, Bulvar) · genel açıklama 2
- Öğren 4. "Bulvarlar, trenler ve açık hava eğlenceleri dönemin kent hayatını gösterir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Barbizon ve Realizm: Impression, Sunrise (Impression, Soleil Levant) ↔ The Gleaners; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Post-Empresyonizm: Impression, Sunrise (Impression, Soleil Levant) ↔ Yıldızlı Gece; 1 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Ukiyo-e (Japon baskısı)

- Gör: Sudden Shower over Shin-Ōhashi Bridge and Atake (utagawa-hiroshige, 1857; 6 nokta, rehberli inceleme de var) · Kanagawa Oki Nami Ura (katsushika-hokusai, 1830; 5 nokta, rehberli inceleme de var)
- Öğren 1. "Keskin çizgiler düz renk alanlarını ayırır.": Sundai, Edo (eser_notlari.json, eser notu) · Fuji Dağı'nın 36 Manzarası (basyapitlar.json, Kompozisyon, ışık ve renk) · Kanagawa Açıklarında Büyük Dalga (Kanagawa oki nami ura) (basyapitlar.json, Kompozisyon, ışık ve renk) · Okitsu (eser_notlari.json, eser notu)
- Öğren 2. "Öndeki bir ağaç ya da köprü uzak manzarayı kesebilir.": **doğrulanmış eser kanıtı yok** · genel açıklama 2
- Öğren 3. "Gökyüzünde ve suda renk bir uçtan diğerine kademeli açılır.": Shin-Ōhashi Köprüsü ve Atake'de Ani Sağanak (basyapitlar.json, Kompozisyon, ışık ve renk)
- Öğren 4. "Kartuşlardaki yazılarla mühürler baskının kimliğine dair bilgi verir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Empresyonizm: 36 Fuji Dağı Manzarası (Hokusai) ↔ Impression, Sunrise (Impression, Soleil Levant); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Post-Empresyonizm: 36 Fuji Dağı Manzarası (Hokusai) ↔ Yıldızlı Gece; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Post-Empresyonizm

- Gör: Nereden geliyoruz? Neyiz? Nereye gidiyoruz? (paul-gauguin, 1897; 6 nokta, rehberli inceleme de var) · The Card Players (paul-cezanne, 1890; 5 nokta, rehberli inceleme de var) · Gece Kahvesi (vincent-van-gogh, 1888; 5 nokta)
- Öğren 1. "Seurat’da yan yana renk noktaları uzaktan birleşir.": Grande Jatte (eser_ayrintilari.json, Beyaz elbiseli kız) · Grande Jatte Adası'nda Bir Pazar Öğleden Sonrası (basyapitlar.json, Kompozisyon, ışık ve renk) · The Circus (yuruyus.json, Noktalar)
- Öğren 2. "Cézanne’da renk düzlemleri nesnelere kütle kazandırır.": Kâğıt Oynayanlar (Les Joueurs de cartes) (basyapitlar.json, Sanat tarihindeki yeri) · genel açıklama 1
- Öğren 3. "Van Gogh’ta fırça izlerinin yönü hareketi belirler.": Yıldızlı Gece (basyapitlar.json, Kompozisyon, ışık ve renk) · genel açıklama 1
- Öğren 4. "Gauguin’de koyu çizgiler geniş renk alanlarını çevreler.": Nereden Geliyoruz? Neyiz? Nereye Gidiyoruz? (basyapitlar.json, Kompozisyon, ışık ve renk) · Vaaz Sonrası Görüntü (eser_ayrintilari.json, Dua eden eller) · Tahitili İki Kadın (eser_notlari.json, eser notu) · genel açıklama 1
- Ayırt et ↔ Empresyonizm: Yıldızlı Gece ↔ Impression, Sunrise (Impression, Soleil Levant); 1 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Sembolizm: Yıldızlı Gece ↔ The Apparition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Ekspresyonizm: Yıldızlı Gece ↔ Çığlık (tablo); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Sembolizm

- Gör: The Cyclops (odilon-redon, 1914; 5 nokta, rehberli inceleme de var) · The Sacred Grove, Beloved of the Arts and the Muses (pierre-puvis-de-chavannes, 1886; 5 nokta) · The Apparition (gustave-moreau, 1876; 5 nokta)
- Öğren 1. "Bir düş, efsane ya da şiir görüntüye kaynaklık edebilir.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Nesnelerin boyutları gerçek dünyadaki ilişkilerinden kopar.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Renkler sahnedeki duyguyu taşıyabilir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Aynı simge farklı eserlerde başka anlamlara gelebilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Post-Empresyonizm: The Apparition ↔ Yıldızlı Gece; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Prerafaelitler: The Apparition ↔ Mariana; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Art Nouveau ve Viyana Secession: The Apparition ↔ Öpücük; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Art Nouveau ve Viyana Secession

- Gör: Öpücük (gustav-klimt, 1907; 6 nokta, rehberli inceleme de var)
- Öğren 1. "Saç, çiçek ve harfler aynı çizginin devamı olabilir.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 2. "Afişlerde yazı resmin düzenine katılır.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Viyana örneklerinde kareler, daireler ve altın yüzeyler öne çıkar.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Ayrıntılı yüzlerle düz desenli giysiler yan yana gelebilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Sembolizm: Öpücük ↔ The Apparition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Ekspresyonizm: Öpücük ↔ Çığlık (tablo); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Ekspresyonizm

- Gör: Çığlık (tablo) (edvard-munch, 1893; 5 nokta, rehberli inceleme de var) · Street, Berlin (ernst-ludwig-kirchner, 1913; 6 nokta) · Composition VII (wassily-kandinsky, 1913; 5 nokta, rehberli inceleme de var)
- Öğren 1. "Yüzdeki renkler kişinin ruh hâline göre değişebilir.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Sokaklar ve yapılar eğik açılarla sıkışır.": **doğrulanmış eser kanıtı yok** · genel açıklama 1
- Öğren 3. "Ağaç baskılarda oyma izleri özellikle görünür bırakılır.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Kesik çizgilerle sert renk geçişleri figürlere gerilim verir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Post-Empresyonizm: Çığlık (tablo) ↔ Yıldızlı Gece; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Art Nouveau ve Viyana Secession: Çığlık (tablo) ↔ Öpücük; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Kübizm: Çığlık (tablo) ↔ Portrait of Ambroise Vollard; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Kübizm

- Gör: The Saltimbanques (pablo-picasso, 1905; 5 nokta)
- Öğren 1. "Aynı nesnenin önü ve yanı birlikte görülebilir.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Kenarlar parçalanır, figürle zemin birbirine geçer.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Gazete parçaları ve harfler hem biçim hem yazı olarak kullanılır.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Yapıştırılmış gerçek kâğıt, boyayla yapılmış yüzeyin yanına gelir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Ekspresyonizm: Portrait of Ambroise Vollard ↔ Çığlık (tablo); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Dada: Portrait of Ambroise Vollard ↔ Cut with the Kitchen Knife Through the Beer-Belly of the Weimar Republic; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Dada

- Gör: **yürüyüş yok**
- Öğren 1. "Gündelik bir eşya sergilenince yeni bir anlam kazanır.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Fotoğraflar ve gazete başlıkları kesilip yeniden birleştirilir.": Mutfak Bıçağıyla Kesmek (eser_ayrintilari.json, dada yazısı) · genel açıklama 1
- Öğren 3. "Parçaların yerini rastlantı belirleyebilir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Tanıdık simgeler bir şakanın ya da siyasi eleştirinin parçası olur.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Kübizm: Cut with the Kitchen Knife Through the Beer-Belly of the Weimar Republic ↔ Portrait of Ambroise Vollard; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Sürrealizm: Cut with the Kitchen Knife Through the Beer-Belly of the Weimar Republic ↔ The Persistence of Memory; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Sürrealizm

- Gör: **yürüyüş yok**
- Öğren 1. "Tanıdık nesneler beklenmedik ilişkiler kurar.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Ölçek, yerçekimi ve zaman gündelik kurallara uymayabilir.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Düşsel bir olay son derece gerçekçi boyanabilir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Bazı çalışmalarda serbest çizgilerden sonradan tanınan biçimler çıkar.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Dada: The Persistence of Memory ↔ Cut with the Kitchen Knife Through the Beer-Belly of the Weimar Republic; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Sembolizm: The Persistence of Memory ↔ The Apparition; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4

### Savaş sonrası figürasyon

- Gör: **yürüyüş yok**
- Öğren 1. "İnsan bedeni resmin odağında kalır.": **doğrulanmış eser kanıtı yok**
- Öğren 2. "Yüz ya da gövde silinmiş, bükülmüş ya da katmanlara ayrılmış görünebilir.": **doğrulanmış eser kanıtı yok**
- Öğren 3. "Boşluk ve çevre çizgileri figürü dar bir alana sıkıştırabilir.": **doğrulanmış eser kanıtı yok**
- Öğren 4. "Fotoğraflar ve eski ustaların portreleri yeni yorumlara kaynaklık edebilir.": **doğrulanmış eser kanıtı yok**
- Ayırt et ↔ Sürrealizm: Study after Velazquez's portrait of Pope Innocent X ↔ The Persistence of Memory; 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
- Ayırt et ↔ Ekspresyonizm: Study after Velazquez's portrait of Pope Innocent X ↔ Çığlık (tablo); 0 karşılaştırma cümlesi; özellik maddeleri 4 / 4
