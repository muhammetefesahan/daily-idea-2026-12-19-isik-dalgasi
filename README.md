# ✨ Işık Dalgası

![Işık Dalgası bilgisayarda](ekran.png)

![Işık Dalgası telefonda](ekran-telefon.png)

Aklıma bu geldi: bugün Japonya'da konserlerde ışık çubuklarının hep birlikte renk değiştirmesi konuşuluyordu. Ben de herkesin elinde zaten olan telefonla aynısını yapmak istedim. Bir kişi gösteriyi kurup kısa bir kod veriyor. Herkes kodu ve koltuk numarasını giriyor. Telefonlar internet olmadan, sadece kendi saatlerine bakarak aynı dalgayı, nabzı ya da gökkuşağını çiziyor.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor. Gösteri sırasında da internet gerekmiyor.
2. **Gösteriyi kur** kartında bir desen seçiyorum:
   - **Renk değişimi:** herkes aynı renkte, her 4 vuruşta bir sonraki renge geçiliyor.
   - **Nabız:** her vuruşta herkes birden parlıyor ve sönüyor.
   - **Dalga:** ışık sıranın bir ucundan öbür ucuna koltuk koltuk akıyor.
   - **Gökkuşağı:** sıra boyunca bütün renkler yan yana diziliyor ve kayıyor.
   - **Kovalamaca:** koltuklar gruplara ayrılıyor, her vuruşta sıradaki grup yanıyor.
3. En çok 6 renk seçiyorum; seçme sırası renklerin sırası oluyor. Tempoyu kaydırıcıyla ayarlıyorum ya da şarkıyı dinlerken **Vuruşa dokun** düğmesine ritimle dokunuyorum. Dalganın hızını, genişliğini ve bir sıradaki koltuk sayısını da yazıyorum.
4. **Kodu herkese ver** kartı kodu ve gösterinin başlama saatini gösteriyor. Başlangıç, herkese kodu girecek vakit kalsın diye en az 30 saniye sonraya ayarlanıyor. Kodu ya da kodun içinde olduğu bağlantıyı kopyalayıp paylaşıyorum.
5. **Katıl ve ışığı yak** kartında kodu ve koltuk numaramı yazıp **Işığı yak** diyorum. Telefon tam ekrana geçiyor, ekran kapanmıyor ve gösteri başlayana kadar geri sayıyor. Çıkmak için ekrana iki kez dokunuyorum ya da ✕'e basıyorum.
6. Işığım komşularımdan önce ya da sonra yanıyorsa **Saat düzeltmesi** ile birkaç yüz milisaniye kaydırıyorum.
7. **Tribünden görünüş** kartı beş sıralık bir kalabalığın o anda nasıl göründüğünü canlı çiziyor; benim koltuğum işaretli.
8. Ayarlarım sadece bu tarayıcıda saklanıyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
- `core.mjs` bütün hesabı içeriyor, `app.mjs` sadece ekranı çiziyor.
- **Neden sunucu yok:** her telefon "başlangıçtan beri kaç milisaniye geçti, ben kaçıncı koltuktayım" diye bakıp rengini kendisi hesaplıyor. Aynı kod, aynı koltuk ve aynı an her telefonda aynı rengi veriyor. Telefon saatleri internetten ayarlandığı için genelde birbirine çok yakındır.
- **Desenler:**
  - Nabız her vuruşun başında tam parlaklıkta başlayıp üstel olarak sönüyor.
  - Dalganın tepesi saniyede seçilen sayıda koltuk ilerliyor. Tepenin iki yanı kosinüs biçiminde yumuşak.
  - Gökkuşağında renk tonu koltuk numarasına ve zamana göre dönüyor.
  - Kovalamacada koltuk numarasının grup sayısına göre kalanı hangi vuruşta yanacağını belirliyor.
- **Kod:** desen, tempo, renkler, hız, genişlik, sıra uzunluğu ve 2026 başından beri geçen saniye cinsinden başlangıç saati, 36'lık sayı tabanında kısa parçalara yazılıyor. Örneğin `A-3C-024-C-3-14-I520K-MZ`.
- **Sağlama:** kodun sonundaki iki hane, her harfin değeri ile sırasının çarpımlarının 1259'a (bir asal sayı) bölümünden kalan. Böylece tek bir harfin yanlış yazılması ya da yan yana iki harfin yer değiştirmesi her zaman yakalanıyor.
- **Ekran açık kalsın:** tarayıcı izin veriyorsa ekranın kapanmasını engelleyen Wake Lock özelliğini ve tam ekranı kullanıyorum.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **11 kontrol** geçti.

- **Renk dönüşümleri:** palet geçerli; renk tonu dönüşümü kırmızı, yeşil ve maviyi doğru veriyor.
- **Kod gidip geliyor:** rastgele 500 gösteride kod çözülünce aynı gösteri çıkıyor. Küçük harf ve boşluk sorun olmuyor.
- **Yazım hatası:** örnek koddaki her haneyi 35 başka haneyle tek tek değiştirdim (560 deneme) ve her yan yana iki haneyi yer değiştirdim. Hepsi yakalandı.
- **Geçersiz gösteri:** aralık dışı tempo, renksiz gösteri, olmayan renk, tek koltuklu sıra ve bilinmeyen desen reddediliyor. Sağlaması doğru ama temposu aralık dışı bir kod da reddediliyor.
- **Sınırlar:** başlamadan önce bütün telefonlar karanlık; 3.000 rastgele durumda bütün renkler 0–255 arasında tam sayı.
- **Renk değişimi:** herkes aynı renkte, 120 vuruş/dk'da renk her 2 saniyede bir değişiyor.
- **Nabız:** her vuruşun başında tam parlak, vuruş aralığıyla tekrarlıyor, vuruş içinde sürekli sönüyor.
- **Dalga:** tepe her koltuğa hesaplanan anda varıyor; koltuklar sırayla yanıyor; 40 koltukluk sırayı 4,6 saniyede geçiyor; her yeni dalga bir sonraki renkte.
- **Gökkuşağı:** desen saniyede tam seçilen koltuk sayısı kadar kayıyor; sıra uzunluğu kadar ötedeki koltuk aynı renkte.
- **Kovalamaca:** her vuruşta yalnızca bir grup yanıyor.
- **Başlangıç saati:** her zaman en az 30, en çok 40 saniye sonraki ilk tam 10 saniye.

Ben uygulamayı tarayıcıda da açtım:

- Aynı kodla üç ayrı "telefon" açtım: ikisi 10. koltukta, biri 14. koltukta. 10. koltuktaki iki telefon 140 ölçümün hepsinde aynı rengi gösterdi. 14. koltuk dalganın tepesini 10. koltuktan yaklaşık 0,8 saniye sonra yakaladı. Hesaba göre bu süre 1 saniye; fark, ölçümleri 100 milisaniyede bir almamdan geliyor.
- Kodun son hanesini değiştirince "yazım hatası var" uyarısı çıktı ve **Işığı yak** düğmesi kapandı.
- Kodun içinde olduğu bağlantıyı açınca, kayıtlı ayarlar silinmiş olsa bile gösteri koddan yüklendi.
- **Vuruşa dokun** düğmesine 400 milisaniye arayla dokununca tempo 149 vuruş/dk çıktı (beklenen 150).
- 99. koltuğu yazınca "Koltuk 1 ile 40 arasında olmalı" uyarısı çıkıyor.
- Dosyaya çift tıklar gibi `file://` adresiyle açıp ekran görüntüsü aldım; çalışıyor.
- 375 piksellik bir çerçevede açıp ölçtüm; hiçbir şey yana taşmıyor. Telefonda önce **Katıl** kartı geliyor.

Denerken bulduklarım:

- **Saatin ardından gelen ek:** geri sayım yazısı "14:32:10'te başlıyor" diyordu; ek, saatin okunuşuna göre değiştiği için bazen yanlış oluyordu. Cümleyi "Başlangıç saati 14:32:10" diye eksiz kurdum.
- **Eski bağlantı ayarları eziyordu:** bağlantıyla gelip ayarları değiştirince sayfayı yenileyen kişi yine eski koda dönüyordu. Ayar değişince adres çubuğundaki eski kodu siliyorum.
- **Görünmeyen önizleme:** tribündeki telefonlar çok küçük çiziliyordu ve dalga neredeyse görünmüyordu. Telefonları büyüttüm, varsayılan dalgayı 5 koltuk genişliğe çıkardım.
- **Arka plandaki sayfa:** tarayıcı paneli arkadayken animasyon durduğu için ilk eşzamanlılık ölçümüm hep aynı rengi okudu. Paneli öne alıp yeniden ölçtüm.

Benim sınırlarım var:

- Eşzamanlılık telefonların saatine bağlı. Saati elle ayarlanmış ya da internete hiç bağlanmamış bir telefon birkaç saniye kayabilir; bunun için saat düzeltmesi var.
- Her sıra aynı deseni gösteriyor. Sıra numarasını hesaba katan desenler (çapraz dalga gibi) yok.
- Tarayıcı Wake Lock özelliğini desteklemiyorsa telefonun ekran kapanma süresini elle uzatmak gerekiyor.
- Hızlı yanıp sönen ışık bazı kişilerde rahatsızlık yaratabilir; nabız ve kovalamacada tempoyu çok yükseltmemek gerekiyor.

## Ben bunları nereden öğrendim?

- Ortak bir saate göre herkesin aynı şeyi kendi başına hesaplaması: dağıtık sistemlerde saat eşzamanlaması ve telefonların internet saatini (NTP) kullanması.
- Sağlama haneleri: ISBN gibi kodlarda kullanılan ağırlıklı toplamın bir asal sayıya göre kalanı yöntemi.
- Renk tonu, doygunluk ve parlaklıktan (HSV) kırmızı-yeşil-mavi renge dönüşüm.
- Ekranın kapanmasını engelleyen Screen Wake Lock ve Fullscreen web özellikleri.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 19 Aralık 2026 saat 18.31 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada bir müzik grubunun Japonca yayın etiketi vardı. Otuz sekizinci sırada Japonca "サイリウムチェンジ" vardı; konserde ışık çubuklarının hep birlikte renk değiştirmesi. Benim fikrim buradan çıktı; gösteriyi ışık çubuğu yerine telefonla yaptım. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 14 repo arasında ilk sıradaki repo "bugün 329 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 18.31'de denedim; Reddit isteğimi 403 hatasıyla geri çevirdi. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
