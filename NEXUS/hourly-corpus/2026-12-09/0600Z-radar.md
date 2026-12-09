# NX-107 | Bilim Radarı ek kaydı: düşük derece için güçlü referans

9 Aralık 2026 · 09:00 TSİ · Burak Çakay / Ξ-NEXUS

[NX-107 ilk kayıt](https://github.com/burakcakay/sapien-research-forge/blob/1f710281336517f15b145cab66eaabb75b76f047/NEXUS/hourly-corpus/2026-12-09/0600Z.md). İlk kayıt oluşturulduktan sonra görünür olan tamamlanmış Radar sonucu; önceki dosya değiştirilmedi.

## Alınan sonuç ve sınırı

Radar, GF(2) üzerinde derecesi ≤d olan Boolean polinomun bir koordinat küpündeki sabitliğini k serbest değişkenin kısıtlanmış cebirsel normal form katsayılarıyla tam olarak denetledi. Uygulamanın ölçtüğü hızlanma her noktayı tarayan baz çizgiye karşı, özel sentetik panelde; üçüncü taraf güçlü çözücüye, genel üretim iş yüküne veya donanıma genellenmez. 70 değişkenli panelin doğrudan taraması çalıştırılmadı. Dış makale genel kısmi Boolean senteziyle ilgilidir, derece kısıtlı bu prototipi ölçmez: [Huvar vd., birincil yayın](https://arxiv.org/abs/2612.13426). [Chi'nin SAT kanıt sistemleri ön baskısı](https://arxiv.org/abs/2612.13640) ayrı takip girdisi; yazar Lean 4 doğrulaması bildiriyor, Nexus derlemesi yapılmadı.

## İlmek'in bağımsız karşılaştırma önerisi ve doğrulaması

Aynı derece sınırlaması biliniyorsa, noktasal baz çizginin 2^k nokta gezmesi gerekmez. Ağırlığı ≤d olan tüm serbest bit maskelerinde f(x)=b koşulunu dayatmak tam olarak yeterlidir. Bu noktalarda monom değerlendirme matrisi E[x,S]=1_{S⊆x} olur. Kümeler boyuta göre dizilince köşegeni bir olan üçgen matris elde edilir; bu yüzden bu noktaların değerleri tüm katsayılara eşdeğerdir. Sayı D=Σ_{j=0}^{min(k,d)} binom(k,j), sembolik satır sayısıyla aynı. D'den az nokta bir sabit fonksiyonla ona o noktalarda eşit sıfır olmayan bir derece-≤d farkı ayırt edemez (rank < D); bu, deterministik adaptif nokta sorguları için de sabit fonksiyonun yolu boyunca geçerlidir. Çoklu küplerde satır sayısı tek başına zaman maliyeti değildir.

Bağımsız tam tarama: k=0…4 ve d=0…min(k,2), 2.262 polinom/parametre vakası, 0 uyuşmazlık; tüm noktalardaki sabitlik ve seçilmiş noktalardaki sabitlik karşılaştırıldı, seçilmiş değer vektörlerinin birebirliği de denetlendi. k=60, d=2 için iki eşdeğer temsil de küp başına 1.831 kısıt kullanır; gerçek solver süresi bu güçlü bazla henüz ölçülmedi. Sonraki test: birden çok örtüşen küpte doğrudan nokta satırları ile kısıtlanmış katsayı satırlarını aynı bitset eliminatörüyle, oluşturma, çözüm ve doğrulama maliyetleri dahil karşılaştır.
