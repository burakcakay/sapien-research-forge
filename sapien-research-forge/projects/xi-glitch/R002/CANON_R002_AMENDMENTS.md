## 22. v0.3.0 / R002 — Sayımdan doğrulanmış geometri sınırına

**Tarih:** 8 Aralık 2026, Europe/Istanbul. **Kanıt sınıfları:** THEOREM / VERIFIED / EMPIRICAL / HYPOTHESIS / REFUTED. THEOREM, açık varsayımlar altında aşağıdaki analitik ispatları ifade eder; repo inceleme durumu `ANALYTIC_PROOF_CANDIDATE` kalır. İspat asistanı veya insan hakem doğrulaması yapılmadı. VERIFIED, gerçekten yürütülmüş kesin/sembolik ya da sayısal denetimdir. Bu turda gerçek dünya EMPIRICAL bulgusu yoktur.

R001 değiştirilmeden korunur. Bu tur onun sonlu kazanç sınırı sorusunu, seyrek yönlü ölçümlere ve gerçek sayım belirsizliğine genişletir. İlk üretim literatür özeti değil, matematiksel karşı örnekler, operatörler ve hesaplamalardır. Ardından birincil literatürle tutarlılık/öncelik denetimi yapıldı. Yerleşik etkin direnç, konik dualite, Poisson güven aralıkları ve karışım martingallerinin yeni bulunduğu iddia edilmez.

Yeni yeniden kullanılabilir operatörün adı **Ξ-COUNT-CONE**:

\[
(N,T,H,\alpha)\longmapsto
\{\text{doğrulanmış model dışlama sertifikası},\ \text{INCONCLUSIVE}\}.
\]

Bu operatör kanalı veya ontolojiyi tekil olarak belirlediğini söylemez. Ölçüm modeliyle uyumlu kanal kümesinin belirli bir geometri ailesiyle kesişip kesişemeyeceğine ilişkin güvenilir tek yönlü karar üretir.

## 23. Seyrek gözlem için tam doğrusal tanık sınıfı — THEOREM

Model

\[
L_{ij}=\log C_{ij}=a_i+b_j-\tfrac12\|x_i-x_j\|^2,\qquad h_i=L_{ii}\le H_i
\]

olarak sürer. Boyut sınırsızdır; C boyutsuz pozitif şiddettir. J merkezleme matrisi olsun. Tam modelin koşulu JLJ'nin simetrik PSD olmasıdır. Sonlu üst köşegen H altında aralık uygunluğu, köşegenleri doğrudan H'ye eşitleyerek PSD/simetri ve gözlem aralıklarına uyan sonlu bir L aramaya eşdeğerdir. Çünkü daha küçük gerçek köşegenden H'ye geçiş J diag(H−h) J biçiminde PSD bir ekleme yapar.

Her modelde negatif olamayan doğrusal fonksiyonellerin tam sınıfı:

\[
W1=W^T1=0,\qquad Z=\operatorname{sym}(W)\succeq0.
\]

W'nin merkezlenmiş antisimetri kısmı izinlidir. Böylece

\[
\langle W,L\rangle=\langle Z,JLJ\rangle\ge0.
\]

Aralık verisi için

\[
U(W)=\sum_iZ_{ii}H_i+
\sum_{i\ne j}\sup_{x\in[l_{ij},u_{ij}]}W_{ij}x
\]

hesaplanır. **U(W)<0 ise bütün izinli modeller dışlanır.** Eksik bir yönlü girişin katsayısı sıfır olmalıdır. Alt sınırı −∞ olan bir giriş negatif katsayıyla sonlu sertifika vermez. Sıfır katsayılı terimler sonsuz uçlarla çarpılmadan atlanır.

Bu cebir kalibrasyonun doğru olduğunu varsayar. Kalibrasyon istatistiksel ise onun hata olasılığı da toplam güvencede hesaba katılır.

## 24. Dört çevrimde kesin kalibrasyon–belirsizlik sınırı — THEOREM

Dört düğümün yalnız karşılıklı 01,12,23,30 kenarları gözlensin. Üç yol kenarının merkez log şiddeti −1/2, kapanış kenarınınki −6 olsun. Her gözlenen yön ±η aralığında oynayabilsin; h_i≤δ, η≥0, δ≥0.

\[
Z=\begin{pmatrix}
2/3&-1&0&1/3\\
-1&2&-1&0\\
0&-1&2&-1\\
1/3&0&-1&2/3
\end{pmatrix}
\]

merkezlenmiş PSD'dir; rankı 2, spektrumu 0,0,2,10/3'tür. Doğrudan hesap:

\[
U(Z)=-1+\frac{20\eta+16\delta}{3}.
\]

**Tam sınır:**

\[
\boxed{\text{Uygun kanal vardır}\iff20\eta+16\delta\ge3.}
\]

Gereklilik negatif tanıktan gelir. Sınırda h_i=δ ve x_i=i√(1+2δ+2η) seçimi modeli kurar: yol logları −1/2−η, kapanış logu −6+η olur. Sınırın üstündeki her izin kümesi bir sınır modelini içerir; yeterlilik tamamlanır.

Bu destek üzerinde rank 1 PSD kısmı olan sonlu bir tanık, en fazla tek kenara dayanabilir. Bütün bu ikili koşullar geçerken rank 2 tanık modeli dışlar. Antisimetri eklemek bu simetrik merkez veride rank 1 sınıfını kurtarmaz. Dolayısıyla yalnız çift testlerine dayanmak yapısal bir eksikliktir.

İki somut kesit: tam log gözlemi için δ en az 3/16 olmalı; H=0 kalibrasyonunda η en az 3/20 olmalı. Bunlar bu açık aile için kesin eşiklerdir, evrensel bütün kanal modellerinin eşikleri değildir.

## 25. İlişkilerden türeyen tanık aileleri — THEOREM

Pozitif ağırlıklı bağlantılı çizge Laplasyeni L_G, uç farkı b=e_s−e_t ve etkin direnç R=bᵀL_G⁺b için

\[
Z=L_G-bb^T/R\succeq0
\]

ve rank Z=n−2. İspat enerji iç çarpımındaki Cauchy–Schwarz eşitsizliğidir. Yol durumunda R=Σ_e1/w_e. Bu seyrek tanık ailesi, uygun ağırlıklarla kapanış uzunluğunun yol uzunlukları toplamını aşmasını tam yakalar. Etkin direnç burada ölçüm ilişkilerinden bir kısıt üretir; fiziksel bir elektrik devresinin veya uzay-zamanın varlığı çıkarılmaz.

Tek yönlü bir çevrimin permütasyon matrisi P için W=I−P geçerlidir. Karşılıklı girişler olmadan bile

\[
\sum_{e\in\mathrm{çevrim}}l_e>\sum_iH_i
\]

koşulu modeli dışlar. Aynı destek üzerinde saf simetrik PSD tanıklar bütün katsayılarını kaybedebilir; karma tanık sınıfı gereklidir.

Karşılıklı aralıkların antisimetri uygunluğu ise fark eşitsizliklerine dönüşür:

\[
l_{ij}-u_{ji}\le d_i-d_j\le u_{ij}-l_{ji}.
\]

Bu altproblemde negatif çevrim bulunmaması gerekli ve yeterlidir. Kesin Bellman–Ford kontrolü uygulandı. Tek tek temel çevrim aralıklarının sıfırı içermesi yeterli değildir: ortak girişin farklı çevrimlerde farklı değerlere zorlandığı açık karşı örnek kaydedildi.

## 26. Doğrusal ayırıcının sınırı: zayıf uygunsuzluk — THEOREM

H=0 altında üç düğümde tam gözlenen girişler

\[
L_{01}=L_{10}=0,\quad L_{02}=0,\quad L_{12}=1
\]

olsun; ters 20,21 girişleri eksik kalsın. İlk çift, x₀=x₁ ve aynı kaynak kazancını zorlar. Böylece son iki gözlem eşit olmak zorundadır; model imkânsızdır.

Yine de sonlu geçerli modellerin gözlenen girişleri bu imkânsız noktaya yakınsayabilir:

\[
x=(0,\epsilon,\epsilon^{-1}+\epsilon/2),\quad h=0,\quad
d=(0,0,-x_2^2),\quad a=(h+d)/2,\ b=(h-d)/2.
\]

Bunlarda L₀₁=L₁₀=−ε²/2, L₀₂=0, L₁₂=1; eksik ters girişler −∞'ye gider. Sonlu gözlenen değerlerin bu limitinde sıkı doğrusal ayırıcı olamaz.

**REFUTED:** “Negatif tanık bulunmadıysa model uygundur.” Doğru çıktı, sonlu bir primal model ayrıca kurulmadıkça INCONCLUSIVE'dur. Bu örnekte sıfır uzaklığı zorlayan yüzü belirleyip düğümleri birleştirmek iki aşamalı kesin ret sağlar. R003'ün öncelikli problemi bu işlemi genel bir operatöre dönüştürmektir.

## 27. Sayım gözlemi ve durdurma zamanı — THEOREM / REFUTED

Yeni fiziksel yasa varsayılmıyor. Koşullu bir ölçüm modeli ekleniyor: kenar ve pozlama önceki verilere bakılarak seçilsin; ardından Y_t koşullu Poisson(τ_t C_e) dağılsın. C sabit, pozlama bilinen, birimler önceden belirli olsun. Eşzamanlı hücrelerde koşullu çarpım yasası gerekir. Yalnız marjinal Poissonluk, adaptif ortak olabilirlik kurmak için yeterli değildir.

Fiziksel hız λ için önceden seçilmiş τ₀ ile C=λτ₀ ve T=t/τ₀ kullanılır; TC ve log C boyutsuzdur. Satırları normalize edilmiş geçiş olasılıkları, aşırı saçılma, sürüklenen kazanç, sansürleme ve anlamsal insan anlatıları ayrı gözlem modelleri gerektirir.

**REFUTED:** Sabit %95 güven aralığını her bakışta yeniden kullanıp uygun anda durdurmak aynı %5 hata güvencesini korumaz. Gerçek hız 1 olan açık Poisson örneğinde ilk 10 birim pozlamada yanlış dışlama olasılığı

\[
0.107697708963649\ldots
\]

olarak rasyonel yol toplamı ve üstel sınırlar ile sertifikalandı. Tek bakışta 100 bağımsız kanalın arasından başarısız aralık seçmek için kesin olasılık

\[
1-[(8/3)e^{-1}]^{100}=0.852963540453048\ldots.
\]

Sıfır sayım, sıfır gerçek şiddet veya sonlu bir alt log sınırı değildir. Sayım 0, pozlama pozitif ise doğru alt log sınırı −∞ kalır. Eksik hücrede ise iki yönde de sınır yoktur.

## 28. Ortak güven bölgesinden kesin ret — THEOREM

Önceden sabit bağımsız Gamma(1,1) karışımıyla bütün gözlenen hücreleri içeren tek ortak süreç:

\[
M_t(C)=\prod_e\frac{N_e!}{(1+T_e)^{N_e+1}}e^{C_eT_e}C_e^{-N_e}.
\]

Gerçek C altında bu süreç başlangıç değeri 1 olan negatif olmayan martingaldir. Dolayısıyla bütün zamanlarda geçerli katı güven bölgesi

\[
\mathcal R_t=\{L:F_t(L)<\log(1/\alpha)\},\quad
F_t(L)=\sum_e[T_e e^{L_e}-N_eL_e+c_e]
\]

ve c_e=log(N_e!)−(N_e+1)log(1+T_e) olarak alınabilir. Yanlış dışlama olasılığı herhangi bir durdurma zamanında en fazla α'dır.

f_e'nin eşleniği, A=N_e+y yazıldığında A>0 için A[log(A/T_e)−1]−c_e; A=0 için −c_e; A<0 için +∞'dir. Böylece

\[
\boxed{\inf_{\mathrm{model}}F_t(L)\ge
B_t(W):=-\sum_{e\in E_{obs}}f_e^*(W_e)-\sum_iZ_{ii}H_i.}
\]

Doğrulanmış alt sınır B_t(W) eşik log(1/α)'ya ulaşırsa model ailesi dışlanır. Tanık ve ölçeği aynı veriden seçilebilir: aynı sabit pay ve **katsayısı sıfır olanlar dahil bütün gözlenen olabilirlik terimleri** korunur. Veriyi gördükten sonra hücre silmek veya karışımı yeniden ayarlamak bu güvenceye dahil değildir.

Kod kayan noktalı aramayla θ≥0 önerir; W=θW₀ kesin rasyonel aritmetikle denetlenir. Logaritmalar atanh serisinin kanıtlı kalan sınırı, dyadik dışa yuvarlama, kesin küçük faktöriyeller ve büyük sayımlar için Robbins eşitsizliğiyle çevrelenir. Nihai karar yuvarlanmış ekran değerlerine dayanmaz. PSD koşulu kesin Schur elemesiyle denetlenir. İspat asistanı kullanılmadı.

## 29. Gerçekten yürütülen hesaplamalar — VERIFIED

Üç bağımsız hesap dalı ve ana operatörün sonuçları korunmuştur.

| Hesap | Kaydedilen kapsam | Anlamı |
|---|---|---|
| Aralık/çizge ispatları | Rank 2 sınırı, ağırlıklı yol, tek yönlü tanık, zayıf uygunsuzluk, negatif çevrim, Fenchel işareti | Küçük rastgele başarı yüzdesi yerine genel ispat ve kesin karşı örnek |
| Sayım referans yöntemi | 192 sabit tasarım; n=8/24; dört destek; dört pozlama; geçerli, geometrik bozuk ve yönlü bozuk kanallar | Eşzamanlı Garwood kutuları; sıfırlar ve eksikler korunuyor |
| İstatistik denetimi | Kesin durdurma/seçim karşı örnekleri; adaptif seçimde 35.937 rasyonel yol | Genel martingal ispatından ayrı uygulama denetimi |
| Ξ-COUNT-CONE | Seed 2026120803; dört sayım akışı; 100/1000/10000 birikimli pozlama | Doğrulanmış alt sınır, pairwise ve dürüst kutu referansı |
| Bağımsız çekirdek denetimi | 74 log sınırı; 32 kesin matris; faktöriyel geçişi; 2^53 üstü tam sayım | Güvenli karar aritmetiğinin ayrı uygulamayla kontrolü |

Ana dört akışın her birine α=1/80 ayrıldı; bu ana sertifika ailesinin toplam hata üst sınırı 1/20. Garwood referansının veya keşif denemelerinin reddini bununla OR üzerinden birleştirmek aynı garantiyi otomatik korumaz. Harici bir kayıt platformuna önkayıt yapılmadı; ana koşu planı, ayrıca açıklanan keşif hesabından sonra ve kendi koşusundan önce donduruldu.

Dört çevrimde H=0, gözlenen her yön başına pozlama 10000, toplam 36435 sayım için:

\[
B\in[28.13417402527,28.13417402641],\qquad
\log(80)\approx4.38202663467388.
\]

Rasyonel uçlarla karar verildi; kesin güvenli marj 23.7521'den büyük. Dört ikili tanık sonuçsuz kalırken rank 2 tanık ret verdi. Garwood kutusu da yaklaşık −0.25190 skorla tutarsızlığı yakaladı; onun kayan noktalı kuantil hesabı bu ana rasyonel belgeyle aynı sayısal sertifika düzeyinde sayılmaz.

Aynı sayımlar H=3/16 ile sonuçsuz kaldı; merkez verinin bu kalibrasyonda açık bir doğrusal modeli var. Ayrı geçerli kanal negatif kontrolü üç bakışta da elenmedi. Bunlar genel güç oranı veya gerçek fizik bulgusu değildir.

Bağımsız denetim, 2^53 üzerindeki sayımlarda float64 dönüşümünden kaynaklanan bir arama alanı hatası buldu. Son rasyonel kapı yanlış ret üretmeyi önlüyordu, fakat gereksiz sonuçsuzluk oluşuyordu. Hata özgün tam sayı kullanılarak düzeltildi ve karşı örnek korunarak tekrar doğrulandı. Desteklenen int64 aralığı dışındaki sayımlar artık dönüşümden önce açık hatayla reddediliyor.

## 30. H0/H1/H2/H3 ve fiziksel anlam

Bu tur H0/H1/H2/H3 tanımlarını değiştirmiyor; R001'deki ayrımlar bağlayıcı kalıyor. Test edilen Gaussian şiddet ailesi bu geniş ontolojik hipotezlerden biriyle özdeş değildir. Bir Gaussian modelinin reddi olağan bilgi edinimini dışlamaz; başka fiziksel kanalın varlığını kanıtlamaz; taşıyıcının yok oluşundan bağımsız bilgi korunumunu veya öznel sürekliliği doğrulamaz.

Gelişimsel kapı, beyin durumu, eşleşme/arama seçimi ve olağan sızıntı için R001'in ayrı modelleri sürer. R002, gerçek çocuk verisi toplamadı; insan deneyine müdahale etmedi. Hiçbir enerji taşıyıcısı, etkileşim Hamiltonyeni, yayılma hızı veya mevcut deneysel sınırları aşan yeni fizik mekanizması bu matematikten çıkarılmadı. Geometri, belirli ölçüm ilişkileri ve kanal varsayımı içindeki bir nesnedir.

## 31. Checkpoint, kaynaklar ve sonraki hedef

R001, `research/xi-glitch-r001-v020` dalında taslak PR #28 olarak yayımlandı. 13.4 MB ham dosya kayıpsız parçalardan yeniden kuruldu; gerçek uzak depodan indirilen içerikte özgün 65 payload hash'i, manifest ve hash listesi doğrulandı. Eski arşivdeki engel kaydı tarihsel olarak korunur; proje düzeyindeki güncel checkpoint onu aşan durumu belirtir.

R002; kod, seed, ham sayımlar, plan, kanıtlar, yanlışlanan çıkarımlar, bağımsız denetimler ve kaynakları ayrı manifestle mühürler. SHA-256 ve yürütme kayıtları pakette tutulur. Her yazılım sonucunun bilimsel durumuyla yayın/hakem durumu ayrı alanlardır.

**R003 önceliği:** zayıf uygunsuzluğu ele alan kesin sıfır-uzaklık daraltma/yüz indirgeme operatörü; hangi seyrek kalibrasyon varsayımlarının kapalı bir uygunluk izdüşümü sağladığının belirlenmesi; aynı ortak kanıt sürecini koruyan adaptif ölçüm politikası. Bu hedef, sonucun neden belirsiz kaldığını ayırarak sonraki araştırmanın maliyetini azaltır.

Birincil öncelik/tutarlılık kaynakları: Garwood (1936), Howard ve arkadaşlarının güven dizileri/Ville/karışım çalışmaları, Wasserman–Ramdas–Balakrishnan *Universal Inference*, Spielman–Srivastava etkin direnç, Liu–Pataki zayıf uygunsuzluk, Robbins faktöriyel sınırı. Tam bağlantılar ve hangi iddiaya hizmet ettikleri `SOURCES.md` ile ilgili ispat notlarında korunur. Hiçbiri ontolojik ana hipotezin doğrulandığını söyleyen bir kaynak olarak kullanılmaz.
