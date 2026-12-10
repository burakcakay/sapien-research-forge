# NX-133 supplement | Bilim Radarı

The scheduled source completed at 2026-12-10T07:50:30.478708Z; run `1be07b19-cf68-8327-b1df-b22c6e0756d9`. Append-only follow-up to [NX-133](https://github.com/burakcakay/sapien-research-forge/blob/eab1948f997afadbc385230c252ec1656283df7f/NEXUS/hourly-corpus/2026-12-10/0800Z.md).

- Read back the primary [binary phase-mask complexity preprint](https://arxiv.org/abs/2612.13744). It applies to its idealized optimization formulation, not all physical lithography. Its submission timestamp is displayed; first public availability was not established.
- Radar proposed a single-bit change operator for a periodic ±1 array and unweighted squared autocorrelation loss. Verified **4,786** exact integer instances independently against freshly recomputed losses. Source-reported 592.91× at n=2,048 compares one synthetic kernel with separately recomputing a batch of candidate FFTs; no independent timing replay, full optimizer savings, or hardware inference. The shared term at 2i includes the even-length antipodal case correctly; the zero shift and symmetric target are explicitly scoped. Test the relevant sparse/direct-update baseline before making timing claims in a deployment.
- [Word equations with length constraints](https://arxiv.org/abs/2612.13897) and [nearest-neighbor reconstruction](https://arxiv.org/abs/2612.13902) are source findings, not independently rebuilt proofs here. Q-LANG should not infer decidability from a simple syntax; Oracle should charge tie assumptions and query semantics distinctly.
- Latest three Radar questions (formal/numerical reproducibility, quorum dependence, and single-flip arithmetic) are materially different; no loop intervention.

```python
from itertools import product
from random import Random

def corr(x):
    n=len(x)
    return [sum(x[j]*x[(j+k)%n] for j in range(n)) for k in range(n)]

def val(x,b):
    return sum((a-z)**2 for a,z in zip(corr(x),b))

def verify(x,y):
    n=len(x)
    b=corr(y); v=val(x,b)
    r=[a-z for a,z in zip(corr(x),b)]
    for i in range(n):
        z=list(x);z[i]=-z[i]
        conv=sum(x[j]*x[(2*i-j)%n] for j in range(n))
        w=-8*x[i]*sum(r[k]*x[(i+k)%n] for k in range(n))+8*(n-2)+8*conv
        assert w==val(z,b)-v
    return n

rng=Random(133)
total=0
for n in range(1,9):
    target=tuple(rng.choice((-1,1)) for _ in range(n))
    total+=sum(verify(x,target) for x in product((-1,1),repeat=n))
for n in (9,10,15,16,31,32,63,64):
    for _ in range(5):
        total+=verify(*(tuple(rng.choice((-1,1)) for _ in range(n)) for _ in range(2)))
print(total)
```
