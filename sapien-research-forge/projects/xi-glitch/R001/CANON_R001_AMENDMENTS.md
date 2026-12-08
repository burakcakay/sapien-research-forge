## 11. v0.2.0 / R001 — Bağlayıcı düzeltmeler ve kanıt durumu

**Tarih:** 7 Aralık 2026, Europe/Istanbul. **Koordinasyon:** Burak ve AI araştırma ortakları.

Genesis dosyasının tamamı okundu ve başlangıç şartnamesi olarak korundu. Yukarıdaki
01–10 bölümler v0.1.0'ın metnini taşır; bu bölümden sonraki açık kapsam ve
tanımlanabilirlik hükümleri yorumda önceliklidir. Kaynak dosyanın değişmemiş kopyası
`source/` içindedir. Önceki sayısal tablo tarihsel rapor olarak tutulur.

Bu turda gerçek insan, biyoloji, klinik, reenkarnasyon vakası veya bilinmeyen
fiziksel kanal verisi kullanılmadı. İnsan çalışması başlatılmadı. Yerel CPU
hesaplaması, tam rasyonel/sembolik kontroller ve bağımsız AI uygulama denetimleri
yapıldı. GPU kullanılmadı. Birinci araştırma hamlesi hesaplama ve cebirsel
sentezdi; literatür öncelik denetimi bundan sonra yapıldı.

Kanıt sınıfları:

| Sınıf | Bu pakette anlamı |
|---|---|
| THEOREM | Açık varsayımlar altında verilen analitik ispat. |
| VERIFIED | Gerçekten çalıştırılmış kesin veya sayısal uygulama kontrolü. |
| EMPIRICAL | Gerçek dünya ölçümü; bu turda bu sınıfta yeni sonuç yok. |
| HYPOTHESIS | Fiziksel substrat, anomali, gelişimsel erişim veya öznel süreklilik önerisi. |
| REFUTED | Belirli bir iddianın gösterilmiş karşı örnekle reddi; tüm ontolojilerin reddi değildir. |

THEOREM etiketi Lean/Coq doğrulaması, insan hakemliği veya bilimsel öncelik
anlamına gelmez. Depo inceleme durumu ayrıca `ANALYTIC_PROOF_CANDIDATE` olarak
saklanır. Bağımsız AI denetimi insan hakemliği diye adlandırılmaz.

## 12. Tip ve gözlem onarımı

$C_{ij}>0$ başlangıçta bir aktarım şiddeti/pozitif çekirdek girdisidir. Kendiliğinden
olasılık veya geçiş matrisi değildir. Logaritmadan önce birimler aynı referansa
göre boyutsuzlaştırılır. Şu tipler ayrılır:

```
ObservedRecord -> CalibratedTransferEstimate -> LogChannel
LogChannel x ObservationMask -> GainInvariantRelations
GainInvariantRelations x ModelAssumptions -> FeasibleGeometrySet
FeasibleGeometrySet x IndependentCalibration -> TestablePrediction
```

Anlatılardan $C$ matrisinin tahmini, kaynak/alıcı etiketlerinin tanımı, köşegenlerin
ölçülmesi, tekrar sayıları ve hata modeli ayrı problemlerdir. Bu turda çözülmüş
olan koşullu $C\to$ geometri problemini, henüz çözülmemiş $O\to C$ problemiyle
karıştırma. Bilinen stokastik satır toplamı ve bütün köşegen dışı olasılıklar,
köşegeni belirliyorsa aşağıdaki gerçekten eksik köşegen varsayımı geçerli değildir.

## 13. Tam kanal için gerekli ve yeterli sınama — THEOREM

Boyutsuzlaştırılmış $L=\log C$ ve $J=I-\mathbf1\mathbf1^T/n$ için

$$\boxed{C\text{ ayrıştırılabilir kazançlı Gauss/Öklid modelindedir}
\iff T=JLJ\text{ simetrik ve pozitif yarı tanımlıdır}.}$$

Modelde $L_{ij}=u_i+v_j+x_i^Tx_j$ yazılabildiğinden merkezleme $T=(JX)(JX)^T$
verir. Tersine $T=XX^T$ ayrıştırması ve $J(L-T)J=0$, kalan matrisin satır ve sütun
terimlerine ayrıldığını gösterir; bu terimlere $\|x_i\|^2/2$ ekleyerek log
kazançlar elde edilir. Asgari normalize gömme boyutu $\operatorname{rank}T$'dir.

İki ayrı sınama gerekir:

$$J\operatorname{sym}(L)J\succeq0,$$
$$L_{ij}-L_{ji}=q_i-q_j.$$

İkinci koşul, yönlü log-oranların her çevrimde sıfır toplam vermesidir. Yalnız
uzaklık/PSD sınaması yetmez. Üç noktalı tam rasyonel karşı örnekte uzaklıklar ve
$\{0,1/3,1\}$ Gram spektrumu korunurken yönlü üçgen dolaşımı $1$ olur. Bu,
kanonun açıkça söylemediği bir yeterlilik iddiasına karşı örnektir; Genesis'in
uzaklık özdeşliğinin yanlışlandığı anlamına gelmez.

**Kanıt ve bağımsız kontrol:** `benchmark_agent/BENCHMARK_AND_PROOFS.md`,
`benchmark_agent/exact_audit.py`; uygulanabilir arayüz `core/operators.py`.

## 14. Köşegen kaybının tam belirsizlik ailesi — THEOREM

Burada $D^{(2)}$ karesel uzaklıktır. İki model bütün köşegen dışı gözlemlerde
aynıysa, $u_i=L'_{ii}-L_{ii}$ için

$$D'^{(2)}_{ij}-D^{(2)}_{ij}=u_i+u_j\quad(i\ne j),$$
$$\boxed{K'=K+J\operatorname{diag}(u)J.}$$

Tersine, sağdaki matris PSD ise uygun yeni geometri ve
$\alpha'_i=\alpha_i+u_i/2$, $\beta'_i=\beta_i+u_i/2$ kazançları aynı gözlemleri
üretir. Her $u_i\ge0$ için yapıcı gerçekleştirim
$x'_i=(x_i,\sqrt{u_i}e_i)$'dir. Ölçülen köşegenlerde $u_i=0$ seçilebilir.
Boyut sınırı yoksa tek bir eksik köşegen bile genel benzersizlik garantisini
engeller. Boyutun biliniyor olması da her örnekte tek başına yeterli değildir:
dört etiketli tek boyutlu noktanın birbirine eş olmayan iki yerleşimi kesin
aritmetikle aynı gözlemleri üretir.

### Evrensel uyum sınırı

$n\ge2$, kazançlar serbest pozitif, boyut sınırsız ve bütün köşegenler gerçekten
bilinmiyor olsun. Yönlü çevrim koşulunu sağlayan **her** pozitif köşegen dışı
tablo, en fazla $n-2$ boyutlu bir Gauss/Öklid modeliyle açıklanabilir. Çakışan
noktalara izin verilir.

İnşa: $S_{ij}=(L_{ij}+L_{ji})/2$, $S_{ii}=0$;
$t=-\lambda_{\min}(JSJ|_{\mathbf1^\perp})$ ve $K=JSJ+tJ$ seçilir.
Sonra $D^{(2)}_{ij}=2(t-S_{ij})$ ve uygun kazançlar bütün girişleri üretir.

Bu durumda simetrik veriye iyi geometrik uyumun kendisi modeli sınamaz.
Yönlü çevrim koşulu hâlâ sınanabilir. Sonucun spektral sabit-ekleme mekanizmasının
Guttman–Lingoes geleneğinde klasik öncülü vardır. Küresel yeni keşif iddiası yoktur.

**Tam ispatlar:** `proofs_agent/IDENTIFIABILITY_PROOFS.md`, T1–T3.

## 15. Tanımlanabilirliği geri getiren ölçümler — THEOREM

### 15.1. Kalibre çapa yöntemi

Bağımsız olarak gerekçelendirilmiş boyut üst sınırı $d$ altında, afin bağımsız
$d+1$ çapanın öz-kanalları ve her noktadan bu çapalara karşılıklı ölçümler
yeterlidir. Çapa dışı çiftler rekonstrüksiyon için gerekmez.

Çapa $a_0=0$, diğer çapa vektörlerini satırlarında taşıyan terslenebilir $A$ ve
$h_j=L_{jj}$ için

$$q_{ij}=-L_{ij}-L_{ji}+h_j=D^{(2)}_{ij}-h_i,$$
$$Ax_i=\frac12[\|x_{a_p}\|^2-q_{ia_p}+q_{ia_0}]_{p=1}^d,$$
$$h_i=\|x_i\|^2-q_{ia_0}.$$

Koordinat hesabı $O(d^3+nd^2)$, saklama $O(nd)$ düzeyindedir. Bütün $n^2$
uzaklıkları ayrıca üretmek $O(n^2d)$ maliyet getirir. Ayrılan çapa dışı ölçümler
önceden hesaplanan $L_{ij}+L_{ji}=h_i+h_j-\|x_i-x_j\|^2$ öngörüsünü sınar.

**Ölçekli doğrulama:** $n=4096,d=8$, 9 çapa, 73.647 farklı yönlü kanal girdisi;
tam tablo 16.777.216 girdidir. İyi koşullu örnekte 9.999 ayrılmış çiftte azami
karesel uzaklık hatası $9.24\times10^{-14}$, log-kanal öngörü hatası
$2.84\times10^{-14}$ oldu. Bunlar sentetik modelin uygulama doğrulamasıdır.

### 15.2. Köşegensiz üç simpleks yöntemi

Boyut sınırı $d$ altında üç ayrık afin bağımsız $d$-simpleks, köşegen olmadan
geometriyi belirlemeye yeterlidir. $k=d+1$ için yeterli yönlü gözlem sayısı
$kn+k^2+2k$'dir; keskin minimum iddiası yoktur.

$$Q(i,i_0;j,j_0)=L_{ij}-L_{ij_0}-L_{i_0j}+L_{i_0j_0}
=(x_i-x_{i_0})^T(x_j-x_{j_0}),$$
$$\boxed{G_A=H_{AB}H_{FB}^{-1}H_{FA}.}$$

Tam inşa simplekslerin göreli ötelemelerini de çözer. $n=10,d=2$ örneğinde
yalnız 45 yönlü giriş kullanıldı; bütün öteki girişler sembolik bilinmeyenlerle
değiştirildiğinde çıktı bu sembolleri hiç içermedi ve uzaklıklar tam eşit çıktı.

### 15.3. Boyut bilinmezse belirlenen şey

Kalibre çapa operatörü, ortamın toplam boyutu bilinmese bile çapa uzayına
izdüşümleri belirler. $x_i=p_i+r_i$, $r_i\perp$ çapa uzayı için

$$h_i=h_{i,\min}+\|r_i\|^2,$$
$$\frac{L_{ij}+L_{ji}}2-
\frac{h_{i,\min}+h_{j,\min}-\|p_i-p_j\|^2}{2}=r_i^Tr_j.$$

Kalan problem köşegeni bilinmeyen bir Gram tamamlama problemidir. İzdüşümün
bulunması bütün gizli boyutların bulunduğu anlamına gelmez.

**İspatlar:** T4–T6; kesin kod `proofs_agent/exact_proofs.py`, ölçekli kod
`core/anchor_benchmark.py`.

## 16. Boyut seçmeden sonlu kazanç sınırlarıyla ret sertifikası — THEOREM

Bütün köşegen dışı girişler gözlenmiş ve her eksik köşegen için bağımsız sonlu
$h_i=\log(a_i b_i)\le H_i$ sınırı olsun. Ölçülen köşegenleri tam değerleriyle
koru; ötekileri $H_i$ ile doldurarak $L^{\max}$ oluştur.

$$\boxed{\text{Bu çarpım sınırlarına uyan bir model vardır}
\iff JL^{\max}J\text{ simetrik PSD}.}$$

Gereklilik: olası herhangi bir $h\le H$ çözümünden
$J\operatorname{diag}(H-h)J\succeq0$ ekleyerek maksimal köşegene geçilir.
Yeterlilik: $h=H$ seçimi tam kanal teoremiyle bir model verir.

Bu teorem sınırsız boyut içindir. Sabit düşük boyut sınırı veya $a_i,b_i$ için
ayrı ve birbiriyle bağdaşmayan kısıtlar eklenirse aynı yeterlilik iddia edilmez.
Sınırların veriye uydurulması onları bağımsız kalibrasyon yapmaz.

**Kesin küresel karşı örnek:** üç gizli artık vektörünün varsayılan Gram
matrisinde köşegenler $1$, diğer girdiler $-3/4$ olsun. Bütün ikili sınırlar
geçer; fakat özdeğerler $-1/2,7/4,7/4$'tür. İki çapa eklenen açık $5\times5$
kanal örneğinde $v=(-3,0,1,1,1)^T$ için

$$\boxed{v^TJL^{\max}Jv=-3/2.}$$

Bu, yuvarlama toleransına ihtiyaç duymayan bir imkânsızlık tanığıdır. Artık
köşegen sınırını $3/2$'ye yükseltmek modelin mümkün olması için tam eşiktir.
İkili testler $3/4$'ten itibaren geçerken küresel koşul hâlâ başarısızdır.

**İspat ve kod:** T7; `core/gain_bounds.py`.

## 17. Seyrek ilişkilerden geometri öncesi gözlenebilir nesne

Alıcı ve kaynakları ayrı düğümler yapan iki parçalı ölçüm grafiğinde $m$ ölçüm,
$v$ düğüm, $c$ bileşen bulunsun. Yönlü insidans $B$ için kazanç değişimi $B\theta$
biçimindedir. Bir ormanın dışındaki her kenardan bir çevrim kontrastı kurulur:

$$QB=0,\qquad QL=QL'\iff L'-L\in\operatorname{im}B,$$
$$\boxed{\dim(\text{kazançtan bağımsız ilişkiler})=m-v+c.}$$

Eşdeğer ortogonal nesne $P_E L=(I-BB^+)L$'dir. Bu nesne tanımlanırken herhangi
bir koordinat uzayı seçilmez. Geometrik aileler bu ölçülebilir ilişkileri
açıklamaya çalışan ayrı modellerdir.

Ağaç desteğinde kontrast yoktur. Bir çevrimi kapatan yeni ölçüm bir bağımsız
kontrast ekler; iki bileşeni bağlayan köprü eklemez. Bu, ölçüm bütçesini yapısal
olarak yönlendiren kuraldır; her kontrastın gizli fizik hakkında bilgi verdiği
anlamına gelmez. Tamsayı çevrim operatörü 594 küçük desteğin tümünde, ayrıca
256 alıcı/256 kaynak ve 4.096 ölçümlü örnekte kontrol edildi. Genel sonuç
örneklerden değil insidans-rank ispatından gelir.

İki bilinen etkileşim ölçeğinde kazançlar bağımsız olarak sabitse, log-kanal
farkı köşegen olmadan karesel uzaklıkları verir. Ölçeğe bağlı kazanç kayması aynı
gözlemleri taklit edebilir; üç ölçekli doğrusal uyum bu olasılığı tek başına
elemez. Bu deney tasarımı için gerçek bir biyolojik kontrol değişkeni henüz yoktur.

## 18. Gürültü, alternatif kanal ve güçlü referans yöntem

$\widetilde L=L+E$ için

$$\Delta K=J\operatorname{sym}(E)J,$$
$$\|\Delta K\|_2\le\|E\|_2,\quad
\max_{ij}|\Delta D^{(2)}_{ij}|\le4\|E\|_{\max}.$$

Bağımsız $N(0,\sigma^2)$ log-gürültüsünde

$$\mathbb E\left[n^{-2}\|\widetilde D^{(2)}-D^{(2)}\|_F^2\right]
=4\sigma^2(1-1/n).$$

Köşegen hatalarını paylaşan uzaklıklar bağımsız değildir. Bir özdeğerin pozitif
olması tek başına yeni boyut kanıtı değildir. $n=128,d=8,\sigma=.02$ örnek
ailesinde düz pozitif-özdeğer sayısı ortalama 67,5 oldu.

216 kayıtlı gürültü örneğinde, klasik ve gerçek boyutu önceden verilen rank-$d$
PSD izdüşümü güçlü referans yöntem olarak kullanıldı. Aynı $128/8/.02$ grubunda
ortalama karesel-uzaklık RMSE'si doğrudan operatörde 0,04003136, rank-$d$
yönteminde 0,01388724'tür. Bu ikinci yöntem gerçek boyutu bilen oracle karşılaştırmasıdır;
boyutun veriden öğrenildiği veya yeni yöntemin literatürü geçtiği iddia edilmez.

Çapalar tam kalibre ve her yönlü log-ölçüm hatası en çok $\epsilon$ ise

$$\|\widehat p_i-p_i\|_2\le
\frac{2\sqrt d\,\epsilon}{\sigma_{\min}(A)}.$$

4.096 noktalı deneyde en küçük çapa tekil değerini $1$'den $.001$'e düşürmek,
aynı $10^{-4}$ sınırlı ölçüm gürültüsünde azami konum hatasını yaklaşık
$0.0003545$'ten $0.1874$'e çıkardı. Kötü koşulluluk başarı tablosundan çıkarılmadı.

Alternatif kanal da korundu: 3 boyuttaki sekiz noktada Laplace çekirdeği
$e^{-\|x_i-x_j\|}$, 7 boyutlu Gauss modeliyle aynı gözlemleri verir. Bu,
Schoenberg'in bilinen kesirli-uzaklık gömme mekanizmasına uyar. Başarılı
Gauss rekonstrüksiyonu gerçek kanal yasasını veya fiziksel boyutu belirlemez.

Genesis'in eski özdeğer, örnek sayısı ve hata sayıları ham koşu bulunmadığı için
`LEGACY_UNREPRODUCED` kaldı. Yeni koşu aynı analitik etkiyi bağımsız üretti;
eski sayıların aynı tohumla tekrar edildiği söylenmez.

## 19. Ξ-GATE ve H0/H1/H2/H3 onarımı

H0/H1 başlangıçta örtüşebilir; H3, H2'ye ek bir öznel kimlik iddiasıdır. Bunlar
kendiliğinden dört ayrık istatistiksel model değildir.

| Sınıf | Operasyonel gereklilik |
|---|---|
| H0 | Olağan ortak nedenlere koşullu, kaynak-özgül erişim içermeyen bütün eşleştirme hattı. |
| H1(ε) | Olağan bilgi erişimi/sızıntısı için bağımsız gerekçelendirilmiş üst sınır. |
| H2(θ) | H1 sınırını aşan, önceden dondurulmuş ek kanal öngörüsü. |
| H3 | Öznel sürekliliğin farklılaştırdığı ek gözlenebilir yasa. |

Sızıntı sınırsızsa H1, H2'nin herhangi bir gözlem çekirdeğini aynen taklit
edebilir; yaş/plastisite eğrisi bunu tek başına çözmez. H2 ve H3 aynı gözlem
yasasına sahipse kimlik etiketi tanımlanamaz.

Tam araştırma biriminin temiz başarı üst sınırı $q_i$, sızıntı üst sınırı
$\epsilon_i$ ise keskin toplam sınır

$$\boxed{b_i=\epsilon_i+(1-\epsilon_i)q_i}.$$

$q_i$ tek ayrıntıya değil bütün aday aramasına uygulanır. Bağımlı ayrıntıları
bağımsız deneme sayma. Koşullu sınırlar geçerliyse önceden seçilen alternatifler
ile negatif olmayan bir test süpermartingali kurulur; istenen anda durdurmada
yanlış ret olasılığı denetlenir. Bu bilinen martingal teorisinin açık bir
uygulamasıdır; ontolojinin posterior olasılığı değildir.

Gelişimsel kapı için ölçülen kovaryatlar yaş, göreve özgü öğrenme, ifade kapasitesi,
olağan maruziyet ve rapor gecikmesidir. Tek bir evrensel plastisite sayısı elde
edildiği iddia edilmez. Örnek fenomenolojik model

$$g(z)=\sigma(\beta_0+\beta^Tz),\quad
h(T)=1-e^{-\lambda_0g(z)T}$$

birim bakımından tutarlıdır: $\lambda_0$ zaman$^{-1}$, $T$ zaman birimlidir.
Parametreler yalnız keşif kümesinde öğrenilip doğrulamada sabitlenir. Bu bir
fiziksel etkileşim yasası değildir; enerji kaynağı, Hamiltonyen, kuplaj ve
nedensel gecikme modeli verilmediğinden fiziksel enerji muhasebesi UNKNOWN'dur.

Çocuklarla ilgili olası veri toplama yalnız gönüllü, yaşa uygun rızalı,
mahremiyeti koruyan ve yönlendirmesiz gözlemsel protokolle tasarlanır. Hipnoz,
anı telkini veya geçmiş yaşam kimliği önerme protokolün parçası değildir.
Bu turda böyle bir çalışma başlatılmadı.

**Tam ispat, veri protokolü, tipli AST ve kaynaklar:** `gate_agent/XI_GATE_CERT_v0.2.0.md`.

## 20. Fiziksel ve ontolojik çıkarım sınırı

Tersinir $(X,0)\to(0,X)$ örneği, yerel kayıp ile daha büyük sistemde korunmanın
matematiksel olarak ayrılabildiğini gösterir. Sonraki alıcıya erişim sağladığını
göstermez. $X\to E\to R$ nedensel zincirinde veri işleme eşitsizliği
$I(X;R)\le I(X;E)$'dir. Belirli kaynakları doğru ayırt etmek için gereken bilgi
miktarı Fano tipi sınırla altlanır. Bunlar kanalın ontolojisini belirlemez.

Kuantum no-hiding sonuçları kendi üniterlik ve alt-sistem koşulları içindedir;
biyolojik anı arşivi veya öznel süreklilik kanıtı olarak kullanılmaz. Jeoloji,
kozmoloji ve diğer alanlar ancak belirli ölçülebilir mekanizmanın parametresini
veya yanlışlanabilir öngörüsünü değiştirdiklerinde sonraki modele katılır.

## 21. Son doğrulanmış nokta ve sonraki zor problem

**Tamamlanan:** koşullu model üyeliği; eksik köşegenin kesin belirsizlik ailesi;
karşı örnekler; üç simpleks/kalibre çapa rekonstrüksiyonu; boyutsuz ön ilişki
operatörü; sonlu kazanç üst sınırlarında küresel ret sertifikası; açık gürültü
sınırları; olağan sızıntıya duyarlı gözlem protokolü.

**Açık:** gerçek $O\to C$ ölçümü; gürültülü seyrek destek altında ortak güven
bölgesi; çapa kalibrasyon hatası; seçilmemiş boyut için geçerli belirsizlik;
en küçük ölçüm bütçesi; gerçek ayırt edici fiziksel dinamik; bilgi korunumu ve
erişimin biyolojik gerçekleşmesi; öznel süreklilik.

**R002 hedefi:** sonlu örnekli sayım gözlemlerinden, kazanç kalibrasyonu ve
seyrek destekle birlikte, kapsama garantili bir olabilir geometri kümesi üret.
Çıktı tek bir güzel gömme değil; dışlanan modellerin sertifikası, kalan eşdeğerlik
sınıfı ve hangi yeni ölçümün sınıfı daraltacağı olsun. Önce sayım modeli ve
negatif kontrolleri kesinleştir; sonra bağımsız kalibre edilebilir sensör/kanal
verisinde sınama tasarla. Gözlenebilir ölçüm modeli kurulmadan insan anlatılarını
doğrudan kanal matrisi gibi işleme.

Bu hedef `NEXT.md` ve `CHECKPOINT.json` içinde sürümlendi. Arka planda zamanlanmış
veya kesintisiz yürütme başlatıldığı iddia edilmez; devam, son doğrulanmış arşivden
yapılır. İçerik dosyalarının SHA-256 değerleri `MANIFEST.json` ve `SHA256SUMS` içindedir.
