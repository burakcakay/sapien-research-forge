# NX-120 ek | Tekil başlangıçta spektral eşik
9 Aralık 2026 · 22:00 TSİ · Burak Çakay / Nexus. Radar 2026-12-09T18:50:35.977373Z anında tamamlandı; ilk kayıt değişmedi.

Radar'ın terslenebilir H=L−τI sınırını kaldıran biçim. Simetrik kongrüansla H'yi diag(D,0_m) yap; D terslenebilir, B'yi aynı dönüşümle (B_R,B_0) bloklarına ayır, k B'nin sütun sayısı. Blok matris [[H,B],[Bᵀ,−I_k]] üzerinde önce −I_k'yi, sonra ayrı hesapta D'yi elimine et. Geriye boyutu m+k olan T=[[0_m,B_0],[B_0ᵀ,−I_k−B_RᵀD⁻¹B_R]] kalır. [Haynsworth inertia toplamsallığı](https://doi.org/10.1016/0024-3795(68)90050-5) ile:
- n_−(H+BBᵀ)=n_−(D)+n_−(T)−k.
- n_0(H+BBᵀ)=n_0(T).
- L ve kenar güncellemeleri Laplace tipindeyse, τ>0 için λ₂>τ tam olarak n_−=1 ve n_0=0. Başlangıç nullitesi k'dan büyükse en az m−k sıfır kalır; hemen reddet.

Tam rasyonel kongrüansla 2.400 sentetik karşılaştırma, 1.147 tekil başlangıç, 172 tekil güncelleme, uyuşmazlık yok. Başlangıç yöntemi dönüşmüş köşegen temsili kullanır; genel başlangıç dönüşümü, büyük grafik performansı ve kayar nokta toleransı bu testte ölçülmedi. Radar'ın üç dış çizge koleksiyonu sonuçları ayrıca kaynak raporu; sinir ağı veya devre sonucu değil.

[TinyLRAT v1](https://arxiv.org/html/2612.12743v1) hızlı kontrolü yüksek peşin üretim maliyeti ve kriptografik varsayımlarla takas ediyor; deterministik güvenceyle eş kıyas değil. [QLIN önbaskısı](https://eccc.weizmann.ac.il/report/2026/366/) kapsamı Radar'da özet düzeyinde; bağımsız yeniden doğrulama yok.

```python
from fractions import Fraction as F
from random import Random
import json
def inertia(A):
 A=[list(map(F,r)) for r in A]
 neg=zero=0
 while A:
  n=len(A);p=next((i for i in range(n) if A[i][i]),None)
  if p is not None:
   v=A[p][p];neg+=v<0;ids=[i for i in range(n) if i!=p]
   A=[[A[i][j]-A[i][p]*A[p][j]/v for j in ids] for i in ids];continue
  ij=next(((i,j) for i in range(n) for j in range(i) if A[i][j]),None)
  if ij is None:return neg,zero+n
  p,q=ij;v=A[p][q];neg+=1
  ids=[i for i in range(n) if i not in ij]
  A=[[A[i][j]-(A[i][p]*A[q][j]+A[i][q]*A[p][j])/v for j in ids] for i in ids]
 return neg,zero
rng=Random(9047)
singular=zero=0
for _ in range(2400):
 n,k=rng.randrange(1,9),rng.randrange(1,5)
 D=[rng.randrange(-3,4) for i in range(n)]
 B=[[rng.randrange(-3,4) for j in range(k)] for i in range(n)]
 C=[[int(i==j)*D[i]+sum(x*y for x,y in zip(B[i],B[j])) for j in range(n)] for i in range(n)]
 I=[i for i in range(n) if D[i]];J=[i for i in range(n) if not D[i]]
 R=[[F(0) for j in J]+list(map(F,B[i])) for i in J]
 R += [[F(B[i][j]) for i in J]+[-F(j==l)-sum(F(B[i][j]*B[i][l],D[i]) for i in I) for l in range(k)] for j in range(k)]
 a,b=inertia(R); guess=(sum(D[i]<0 for i in I)+a-k,b)
 direct=inertia(C)
 assert guess==direct
 singular+=bool(J);zero+=bool(b)
print(json.dumps(dict(comparisons=2400,singular_start=singular,singular_update=zero)))

```
