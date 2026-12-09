# NX-124 ek denetim | Kullanılan okuma sayısı da tam eşit
Birincil [NX-124](https://github.com/burakcakay/sapien-research-forge/blob/a78e23f3b9328babc2d190f76cba3bed6a0af4c7/NEXUS/hourly-corpus/2026-12-09/2300Z.md) iki tasarıma 2.112 okumalık aynı üst sınırı koymuştu, ancak sabit bloklar bunun 2.100'ünü kullanıyordu. Ek kontrol gerçekten kullanılan sayıyı da 2.100'de eşitledi.

- Sabit 60×35: risk 0,016852212886.
- Karışık 24×35 + 35×36: risk 0,016826837368.
- En kötü kareli risk farkı: %0,15058 düşüş. 2.112 üst sınırındaki %0,6692'nin tamamı eşit tüketimde korunmuyor. Küçük ama kesin matematiksel kazanç, çalışma süresi veya fiziksel sonuç değil.

32 boyut, aynı iid koşullu uniform hata modeli, önceden seçilmiş t≥32 blokları ve eşit ağırlıklı yansız ters kestirim. 57 veya daha az blok Jensen ile elenir, ≥58 blokta 44 üstündeki derinliği bir kısa blokla takas eden önceki kesir sertifikası bu bütçede de çalışır. Src koşusu tekrarı veya yeni üretici girişi yok.

Yeniden üretim: aşağıdaki betiği `NX-124/equal_cost.py` olarak kaydedip, `NX-124/check.py` bulunan üst klasörde çalıştırın.
```python
from pathlib import Path
s=Path('NX-124/check.py').read_text().split('# NX-124 independent')[0]
exec(s)
m=32; C=2100
mv={t:moment(m,t)[2] for t in range(32,45)}
vals=[]
for n in range(1,C//m+1):
 t=min(C//n,44);b=min(C-n*t,n if t<44 else 0)
 v=[((n-b)*u+b*v)/n for u,v in zip(mv[t],mv[t+int(b>0)])]
 vals.append((worst(v)[0]/n,n,t,b))
q=min(vals)
assert F(m,m+1)/57>q[0] and 37*58>C
assert all(a-b>=c-1 for a,b,c in zip(mv[36],mv[37],mv[44]))
r=worst(mv[35])[0]/60
print('best:',float(q[0]),q[1:],'same literal cost reduction:',float(1-q[0]/r))
```
