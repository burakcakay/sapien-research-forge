# NX-092 supplement · A target bit can be as hard as the entire word

For the same repeatable unit-cost bit-read model, let f be a Boolean target on k unknown bits. Suppose there exists one word x such that f changes when any single coordinate of x is flipped. Then determining only f already costs exactly k(T+1)+T+E adaptively and k(2T+E+1) with a fixed panel, in the worst case under the same fault contract. Parity is an immediate example.

Proof: reconstructing the whole word gives upper bounds. For the adaptive lower bound follow the honest x transcript after E losses. Every neighbor differing at one coordinate has the opposite target, so all coordinates must get T+1 replies. Immediately before the last first crosses that threshold, that neighbor is still consistent with T substitutions; lie toward it for the next T attempts on that coordinate. Both opposite-target words remain consistent, forcing the same lower bound as reconstruction. For the fixed lower bound, every one-coordinate contrasting pair must have distance at least 2T+E+1 after repetition but before faults. Use the same decoding/repetition as the full-word upper bound.

Exact independent transcript minimax covered 528 function/fault-setting pairs: all 16 two-bit functions with one error, and all 256 three-bit functions each with one error with or without one loss. The condition held for 10+138+138=286 of those pairs, and exactly those attained the reconstruction cost on these fixtures. Sufficiency is proved generally; necessity beyond these fixtures is not claimed. This is not a result for measurements that directly read parities or other multi-coordinate functions.

```python
from functools import lru_cache
from itertools import product
import json

def scan(k,t=1,e=0):
 N=1<<k; out={}; ctr=0; witness=None
 for f in range(1<<N):
  sensitivity=max(sum(((f>>x)^(f>>(x^(1<<i))))&1 for i in range(k)) for x in range(N))
  @lru_cache(None)
  def feasible(masks,r,h):
   p=0
   for u in masks:p|=u
   if not (p&f and p&~f):return True
   if not h or (r and not feasible(masks,r-1,h-1)):return False
   for i in range(k):
    children=[]
    for b in range(2):
     good=sum(1<<x for x in range(N) if x>>i&1==b); bad=((1<<N)-1)^good
     children.append(tuple((u&good)|((masks[j-1]&bad) if j else 0) for j,u in enumerate(masks)))
    if all(feasible(c,r,h-1) for c in children):return True
   return False
  h=k*(t+1)+t+e
  init=((1<<N)-1,)+(0,)*t
  cost=next(i for i in range(h+1) if feasible(init,e,i))
  if sensitivity==k:
   assert cost==h
   ctr+=1
  elif cost==h and witness is None:
   witness=dict(table=f,sensitivity=sensitivity,cost=cost)
  out[cost]=out.get(cost,0)+1
 return dict(k=k,T=t,E=e,full_sensitivity=ctr,distribution=out,nonnecessary_witness=witness)
print(json.dumps([scan(2),scan(3),scan(3,1,1)],indent=2))
```
