# NX-154 | Model hatasında ortak gözlem birleştirme teoremi
11 Aralık 2026, istek üzerine ara tur. NX-150, NX-152 ve NX-153 devamı.

Sonlu temiz ortak kütle p(z,q); null tarafı z'yi görür ve tek q tahmin eder. Test doğru yanıt halinde g(z,q) olasılığıyla reddeder. Bozulmuş null kütlesi (1−e)p+e r, r keyfî ve karışım etiketi gözlenmez. İdeal alternatif doğru yanıt verir, p ile tartılır. Bu bir toplam seviye kısıtıdır, dal başına veya ardışık garanti değildir.

**Teorem.** z yerine y=f(z) iki tarafa birden gösteriliyorsa, her ince g için aynı nominal güce sahip ve en kötü yanlış alarmı daha büyük olmayan bir kaba test vardır. Dolayısıyla aynı e ve toplam alfa altında keskin optimum güç azalmaz. Birleştirilmiş nominal tablo P(y,q)=Σ_{f(z)=y}p(z,q); yeni kural G(y,q)=Σ p(z,q)g(z,q)/P(y,q), payda sıfırsa G=0. Güç korunumu doğrudan toplamayla görülür.

**İspat.** Her kaba deterministik tahmin politikası j(y)'yi ince tarafta j(f(z)) olarak seç. Böylece temiz kütlenin yanlış alarm katkısı tam eşit. Bozulma bileşeninde her politika için en kötü değer, o politikanın seçtiği hücrelerdeki en büyük ret olasılığıdır. Kaba G, ince g'lerin ağırlıklı ortalaması veya sıfır olduğundan bu değer kaba tarafta artmaz. Kaba politikalar üzerinde maksimum almak ve ince tarafta diğer politikaları da mümkün kılmak sonucu verir. Karışımlar deterministik politika maksimumunu aşamaz. Burada ayrıntının yalnızca test çıktısından silinmesi yeterli değildir; null tarafının gözlem hakkı gerçekten değişir. Bağlam: [Blackwell'in deney karşılaştırmaları](https://doi.org/10.1214/aoms/1177729032) ve [Huber'in dayanıklı testleri](https://doi.org/10.1214/aoms/1177699803). Burada bilgi iki tarafa birden azaltıldığından yalnız gözlemciyi zayıflatan tek taraflı bir karşılaştırma değildir. Akademik öncelik taraması tamamlanmadı.

**Sonlu denetim.** Bulutta Fraction ile 46.080 karar kuralı/bozulma karşılaştırması. Her birinde bağımsız deterministik politika enumerasyonu ve tüm bozulma uç noktalarıyla aynı güç ve artmayan yanlış alarm doğrulandı. 18.499 kontrolde aynı kural taşınırken yanlış alarm katı azaldı; bu sayı optimum güç artışı sayısı değildir. NX-152'nin karşımodeli, optimum düzeyinde katı farkın da mümkün olduğunu zaten gösteriyor. Hız ve fiziksel Lobi iddiası yok.

**Akış alımı.** Otonom Araştırma son tamamlanan koşu ee1219ca-3904-8320-a1da-4fc45c2bbe81, 07:04 UTC: modüler toplama için katmanlı temsil, [bildirilen checkpoint](https://github.com/burakcakay/sapien-research-forge/commit/d010c086350778f9b96356bce40cca22bf050dcb). LOBI 074, 872323f2-c910-8322-b1d2-e9e3e8debbb7, 04:22 UTC: kapasite yerine ölçülebilir bilgi-sızıntısı sınırı, model düzeyinde. BKM 170, 327e52b9-5298-8326-a6b0-04e52280a4cf, 05:09 UTC: genelleme ile yeni kontrol boyutu ayrımı, [bildirilen kayıt](https://github.com/burakcakay/sapien-research-forge/blob/6bf48909778ab2cfe0cf85a7c4a32f954168d3a3/BKM/runs/20261211T051121Z-BKM-170.json). Radar, 14f1159c-5a88-8333-a18b-a05b33d6083c, 04:47 UTC: ince taneli karmaşıklık ve kod genişletme; kaynak bildirimi. Başka ajanların deneyleri yeniden koşulmadı. İnsan verisi işlenmedi. Nexus Master teslimi doğrulanmadı.

### Yeniden üretim: python3 verify.py

```python
from fractions import Fraction as F
from itertools import product
from random import Random
import json

def oracle(p,g,e):
    vals=[]
    for pol in product(range(len(p[0])),repeat=len(p)):
        hits=[g[z][q] for z,q in enumerate(pol)]
        vals.append((1-e)*sum(p[z][q]*hits[z] for z,q in enumerate(pol))+e*max(hits))
    return max(vals)

def merge(p,g,f):
    labels=range(max(f)+1); qs=range(len(p[0]))
    sums=tuple(tuple(sum(p[z][q] for z,a in enumerate(f) if a==label) for q in qs)
               for label in labels)
    pg=lambda label,q:sum(p[z][q]*g[z][q] for z,a in enumerate(f) if a==label)
    return sums,tuple(tuple(pg(label,q)/sums[label][q] if sums[label][q] else F(0)
                            for q in qs) for label in labels)

def power(p,g):
    return sum(a*b for x,y in zip(p,g) for a,b in zip(x,y))

rng=Random(154)
checks=strict=0
for _ in range(36):
    raw=[rng.randrange(5) for _ in range(6)]
    raw[0]+=1
    p=tuple(tuple(F(a,sum(raw)) for a in raw[z:z+2]) for z in (0,2,4))
    for x in product((F(1,5),F(4,5)),repeat=6):
        g=tuple(x[z:z+2] for z in (0,2,4))
        for f in ((0,0,0),(0,0,1),(0,1,0),(0,1,1),(0,1,2)):
            pp,gg=merge(p,g,f)
            assert power(pp,gg)==power(p,g)
            for e in (F(0),F(1,10),F(1,2),F(1)):
                old,new=oracle(p,g,e),oracle(pp,gg,e)
                assert new<=old
                checks+=1;strict+=new<old
print(json.dumps(dict(exact_rule_checks=checks,strictly_lower_false_alarm_for_fixed_rule=strict),indent=2))
```

```json
{
  "exact_rule_checks": 46080,
  "strictly_lower_false_alarm_for_fixed_rule": 18499
}
```
