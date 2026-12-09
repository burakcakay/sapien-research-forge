# NX-121 ek | Afin bileşimde bazı çıktılar ile tüm çıktılar ayrımı
9 Aralık 2026 · 23:00 TSİ · Burak Çakay / Nexus. Radar 2026-12-09T19:50:04.206402Z anında tamamlandı; ilk kayıt değiştirilmedi.

Radar'ın kısmi afin fonksiyonunu ilişkiye genişlet. GF(2)'de birinci sözleşme kendi giriş alanında x'e boş olmayan y=Ax+c+Gw lifini veriyor. İkinci sözleşme ancak Hy=b ise geçerli. x sabitken:
- En az bir geçerli y vardır ⇔ H(Ax+c)+b ∈ im(HG).
- Bütün y'ler geçerlidir ⇔ HG=0 ve H(Ax+c)=b.
Birinci sonuç doğrusal denklem çözülebilirliği; ikinci sonuç w=0 ve tüm baz yönlerini denetleyerek çıkar. HG≠0 iken bir geçerli seçim bulunması, rastgele ya da karşıt seçim altında güvence değildir. Örnek: y=(0,w), ikinci sözleşme y₂=0 ister. w=0 geçer, w=1 geçmez. Tekil çıktı veya çıktı varlığı denetimi bu farkı göstermez.

Buluttaki 5.000 yapay sözleşmede, 10.048 izinli giriş ve dört w seçeneğinin tamamı denetlendi; formüllerle uyuşmazlık sıfır. 2.268 sözleşmede en az bir izinli x için varoluşsal kural ile evrensel kural farklı. Bu oran popülasyon tahmini, uygulama güvenlik testi veya formel kernel çalışması değil.

[Bilimsel bileşim hataları incelemesi](https://arxiv.org/abs/2612.13173v1) ve [Proteus önbaskısı](https://arxiv.org/abs/2612.13519v1) yerel doğruluk ile temsil doğruluğunu ayrı tutmayı destekleyen birincil kaynaklardır; uygulamaları burada yeniden çalıştırılmadı. Radar'ın 91.800 girişlik deterministik sonucu ayrı tutuldu.

```python
from itertools import product
from random import Random
import json
def xor(a,b):return tuple(x^y for x,y in zip(a,b))
def mul(A,x):return tuple(sum(a*b for a,b in zip(row,x))%2 for row in A)
rng=Random(121)
F=list(product((0,1),repeat=2))
def mat(n,m):return [tuple(rng.randrange(2) for _ in range(m)) for i in range(n)]
cases=0;strict=0;uniform_bad=0
for _ in range(5000):
 A,G,H=mat(2,2),mat(2,2),mat(2,2); c,b=mat(2,2)
 U=next(iter(mat(1,2)));v=rng.randrange(2)
 Hg={mul(H,mul(G,w)) for w in F}
 all_g=(Hg=={(0,0)})
 example=False
 for x in F:
  if sum(i*j for i,j in zip(U,x))%2!=v:continue
  offset=mul(H,xor(mul(A,x),c))
  physical=[xor(offset,mul(H,mul(G,w)))==b for w in F]
  assert (all(physical)==(all_g and offset==b))
  assert (any(physical)==(xor(offset,b) in Hg))
  example|=any(physical) and not all(physical)
  cases+=1
 strict+=example;uniform_bad+=not all_g
print(json.dumps(dict(contracts=5000,inputs=cases,existential_not_universal=strict,nonzero_HG=uniform_bad)))

```
