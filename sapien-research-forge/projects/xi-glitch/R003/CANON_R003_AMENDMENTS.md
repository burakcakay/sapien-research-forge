## 32. v0.4.0 / R003 — Sonsuza kaçışı engelleyen gözlem koşulu

**Tarih:** 8 Aralık 2026, Europe/Istanbul. R001 ve R002 değiştirilmeden korunur. Kanıt düzeyleri ve fiziksel çıkarım sınırları sürer. Bu tur, R002'nin kapalı olmayan gözlem izdüşümü ve eksik sertifika sorusuna genel bir yeterli koşul verir. Teoremler koşullu analitik ispatlardır; `ANALYTIC_PROOF_CANDIDATE` inceleme durumu, ispat asistanı/insan hakem denetimi bulunmaması ve küresel özgünlük iddiası yapılmaması geçerlidir.

§§33–36'nın açık kapsamı: ortam boyutu/rank için ek üst sınır yoktur; ayrılabilir kaynak ve alıcı kazançları belirtilen h≤H dışında serbesttir; gözlemler köşegen dışındadır; köşegen yalnız dışarıdan gerekçelendirilmiş öz-log üst sınırlarıyla kısıtlanır. Köşegen sayım olabilirliği, sabit düşük rank veya kazançlar üzerinde başka bağlı koşullar bu teoremlere otomatik eklenemez.

Gözlenen yönlü kenarlar E, sonlu kazanç üst sınırları H_i ve

\[
\mathcal P_H(E)=\{(L_{ij})_{(i,j)\in E}:L\text{ izinli Gaussian kanal},\ h_i\le H_i\}
\]

tanımlansın. Etiketli düğümlerin geometrik konumlarının çakışmasına izin verilir; noktaların mutlaka ayrı olmasını isteyen ek koşul bu teoremlerin kapsamına girmez. **Güçlü bağlılık**, her düğümden diğer her düğüme gözlenen kenarları izleyen yönlü bir yol bulunmasıdır. Karşılıklı her çiftin ölçülmesi gerekmez; tek yönlü bir çevrim yeterli olabilir. Bu bir gözlem tasarımı özelliğidir, uzay-zamanın yapısı hakkında iddia değildir.

## 33. Kapalı gözlem ailesi ve tam sonlu-kutu sertifikası — THEOREM

E güçlü bağlı ve bütün H_i sonlu ise \(\mathcal P_H(E)\) **kapalı ve konveks** bir kümedir. Her kenarda sonlu alt log sınırı konduğunda, bu sınıfın o alt sınırları sağlayan gözlem kesiti ayrıca kompakttır.

**İspat mekanizması.** R002'nin köşegen yükseltme işlemiyle h=H seçilebilir; gözlenen offdiagonal girişler değişmez. Kaynak/alıcı fark potansiyeli q için

\[
2L_{ij}=H_i+H_j+q_i-q_j-D_{ij}^2.
\]

Bir yönlü çevrimde potansiyeller birbirini götürür:

\[
\sum_{e\in\gamma}L_e=\sum_{i\in\gamma}H_i-\frac12\sum_{e\in\gamma}D_e^2.
\]

Sonlu alt gözlem sınırları, çevrimdeki uzaklık karelerini üstten sınırlar. Güçlü bağlılık her kenarı bir dönüş çevrimine yerleştirir. Yollar boyunca uzaklıkların sınırlı olması, bir noktanın yerini sabitledikten sonra bütün koordinatları sınırlar. Potansiyel farkları da sınırlanır; q₀=0 seçilince bütün q değerleri sınırlıdır. n nokta en fazla n−1 boyutta temsil edilebilir. Böylece sonlu boyutlu, kapalı ve sınırlı bir temsil kümesi elde edilir. Süreklilik, gözlemlerin limitinin yine bir model olduğunu verir. Konvekslik merkezlenmiş Gram matrisi ve q üzerindeki doğrusal gösterimden gelir.

**Tam ayırıcı sonucu.** E güçlü bağlıyken boş olmayan, sonlu, kapalı bir log aralık kutusu B için:

\[
\boxed{
\mathcal P_H(E)\cap B=\varnothing
\iff
\exists W:\ W1=W^T1=0,\ \operatorname{sym}W\succeq0,\ U_B(W)<0.
}
\]

W gözlenmeyen offdiagonal girişlerde sıfırdır. Gereklilik, kapalı konveks model kümesiyle kompakt kutunun sıkı ayrılmasından gelir. Ayırıcının potansiyel yönlerindeki serbestliği, yönlü katsayıların akış dengesini zorlar; köşegen katsayısı eksi dış akış olarak seçilince W merkezlenir. Gram yönlerindeki negatif olmayan eşleme simetrik kısmın PSD olmasını verir. Böylece soyut ayırıcı, R002'nin tam tanık sınıfına çevrilir.

Sıkı bir ayırıcı matrisi rasyonel de seçilebilir: güçlü bağlı çizgede her kenarı kapsayan tamsayı çevrim dolaşımı, merkezlenmiş altuzayda pozitif tanımlı bir yardımcı tanık sağlar. Küçük bir yardımcı ekleme PSD marjı açar; destek ve akış dengesini tam koruyan rasyonel yaklaşım ret marjını korur. Bu sonuç tanığın **varlığını** söyler. R002'nin önceden seçilmiş bir tanığı yalnız bir skalerle ölçekleyen kodu bütün W uzayını taramaz; bu yüzden mevcut uygulama kendiliğinden tam çözücüye dönüşmez. Güçlü bağlılık yeterlidir, gerekli olduğu iddia edilmez. Genel seyrek destekte R002'nin zayıf uygunsuzluk karşı örneği hâlâ geçerlidir.

## 34. Yalnız alt sınırın kesin çizge çözümü — THEOREM

Sadece L_ij≥l_ij ve h≤H verildiğinde, herhangi bir yönlü destek için

\[
c_{ij}=H_i+H_j-2l_{ij},\qquad q_j-q_i\le c_{ij}
\]

fark kısıtları elde edilir. **Negatif yönlü çevrim yoksa ve ancak yoksa bir model vardır.**

Gereklilik D²≥0'dan gelir. Yeterlilik daha güçlüdür: fark kısıtlarını sağlayan q bulununca bütün x_i=0 ve h=H seçilebilir. Böylece rank 0 geometriyle bütün alt sınırlar sağlanır. Bellman–Ford negatif çevrim döndürürse bu çevrim açık ret belgesidir; döndürmezse q açık primal model verir.

Dolayısıyla yalnız bu tür alt sınırlar, zorunlu pozitif gizli boyutu kanıtlayamaz. Daha zengin gözlem, üst sınır veya başka fiziksel kısıt gerekir. Bu sonuç, çizge algoritmasını bir benzetme olarak değil doğrudan doğrulanabilir bilimsel operatör olarak kullanır.

## 35. Pozitif sayım desteği, erişilen minimum ve benzersiz kanal kestirimi — THEOREM

R002'nin bütün gözlenen hücreleri içeren ortak Poisson skoru F kullanılsın. Pozitif sayımlı kenar altgrafı

\[
E_+=\{(i,j):T_{ij}>0,\ N_{ij}>0\}
\]

güçlü bağlı olsun; bütün H_i sonlu kalsın. Her pozitif sayımlı terim

\[
f_e(l)=T_e e^l-N_el+c_e
\]

iki yönde de sonsuza büyür. Diğer terimlerin sonlu alt sınırları bulunduğundan F≤b, E₊ üzerindeki her log şiddeti sonlu aralığa sıkıştırır. §33'ün mekanizması bütün koordinatları ve potansiyelleri sınırlar.

Sonuçlar:

1. **Kapalı** model alt düzey kümeleri F≤b, gösterim serbestlikleri sabitlendikten sonra kompakttır.
2. Model üzerindeki F minimumu sonlu bir kanalda gerçekten alınır.
3. Bütün gözlenen hücrelerde T>0 olduğundan F bu gözlenen log vektöründe sıkı konvekstir. Bu nedenle en iyi gözlenen log-kanal kestirimi **tektir**.

Gizli koordinatlar, tamamlanmamış kanal, fiziksel taşıyıcı ve ontoloji bu tekillik sonucuna dahil değildir. Açık karşı örnek: üç çevrimde H=1, N=T=1 ve gözlenen optimum L=0 iken q=0 seçimi uzaklık kareleri (2,2,2), q=(1/2,0,−1/2) seçimi (5/2,5/2,1) verir. İki geçerli, eşlenik olmayan üçgen bütün gözlenen girişlerde aynıdır; eksik ters kanallar farklıdır. Sıkı güven bölgesi F<b genellikle kompakt değildir; kompaktlık iddiası özellikle F≤b içindir. Gözlenmiş olmak ile pozitif sayım içermek farklı koşullardır.

## 36. Optimal dualin açık biçimi — THEOREM

§35 koşullarında minimumu veren gözlenen log vektörü L* olsun. Her gözlenen kenarda

\[
g_e=T_e e^{L_e^*}-N_e
\]

alınsın. Gözlenen offdiagonal W_e=g_e, eksik offdiagonal W_e=0 ve W_ii=−Σ_jg_ij seçilsin. Bu W geçerli model dualidir ve

\[
\boxed{B(W)=F(L^*)=\min_{L\in\mathcal P_H(E)}F(L).}
\]

İspat: Model kümesini v+K biçiminde konveks koni görüntüsü olarak yaz. Optimumdaki varyasyon eşitsizliği g∈K* ve g·(L*−v)=0 verir. Serbest potansiyel yönleri giriş/çıkış akışlarını eşitler; Gram yönleri simetrik W'nin PSD olmasını zorlar. Ayrıca N+g=T exp(L*)>0 olduğundan Fenchel eşitliği sonlu noktada sağlanır. Tamamlayıcılık eşitliği modelin bütün farkını kapatır.

Bu özel yapıya ait açık ispat, genel SDP problemlerinde varsayımsız dual erişim iddiası değildir. Optimal gerçek W'nin sonlu rasyonel temsili veya R002'nin sabit hassasiyetli aramasının her eşik durumunu çözmesi ayrıca garanti edilmez.

## 37. Kesin optimum kontrolü ve yeni sınır

Tek yönlü üç çevrimde her T=1, her N=10, H=0 seçimi için açık optimum L*=0'dır. Bütün noktaların çakıştığı ve q=0 olan sonlu model bu optimumu gerçekleştirir. Geçerli dual W=9(I−P) aynı değeri verir:

\[
F^*=3[1+\log(10!)-11\log2].
\]

Her çevrim modelinde s=ΣL≤0; Jensen ile Σexp L≥3exp(s/3). Dolayısıyla amaç 3exp(s/3)−10s+3c ile aşağıdan sınırlanır. s≤0 üzerinde bu ifade s=0'da en küçüktür; eşitlik bütün L=0 iken sağlanır. Bu, bir çözücünün başarısına bakarak optimum ilan etmek yerine eşleşen primal ve dual ispatıdır.

Karşı örnek: aynı gözlenen çevrimde bütün N=0 olduğunda infimum −3log2'dir; bütün hızlar sıfıra yaklaşırken bu değere yaklaşılır, fakat sonlu pozitif hızda alınmaz. Bu örnekte dual optimum yine W=0 ile alınır: primal ve dual erişim aynı iddia değildir. Gözlenen grafın güçlü bağlı olması, **pozitif sayım grafı** koşulunun yerine geçirilemez.

Sonlu kazanç koşulu da önemlidir. 0↔1↔2 yolunda N=T=1, iki uç arasındaki yönlerde N=0,T=1 olsun. Yalnız orta düğümün kazancına sonlu üst sınır konmazsa h=(0,s²,0), q=0, x=(0,s,2s) seçimi pozitif-sayımlı yol loglarını 0 tutarken uç loglarını −2s²'ye iter. Sabit terimleri çıkarılmış amaç 4+2exp(−2s²) olup infimumunu sonlu s'de almaz. Pozitif sayım desteği güçlü bağlı olsa bile bir sınırsız kazanç, bu örnekte sonsuza kaçışı geri getirir.

Hesaplar, ham kesin girdiler, grafikler, kaynaklar ve bağımsız kontroller R003 arşivinde korunur. Yeni fizik veya insan verisi eklenmemiştir. Sonraki hedef, bu varlık/kompaktlık sonuçlarını tüm dual uzayında doğrulanmış bir aramaya ve önceden tanımlanmış adaptif ölçüm politikasına dönüştürmektir. Tam genel çözüm veya tüm gözlem desteklerinin sınıflandırılması henüz elde edilmedi.
