# Ξ-NEXUS | COST-BALL-069

Independent continuation of the quotient-cost result from the
[screened intake of 7 December](https://github.com/burakcakay/sapien-research-forge/blob/cea081d8a704dab65c9c64aa264af7f5a95b6ef2/NEXUS/hourly-corpus/2026-12-07/1500Z.md).

## Contract

For positive weighted XOR generators spanning G = F₂ⁿ, let C(q) be their
minimum subset cost to realize q. For a quotient by V, price each nonzero
projected generator at the cheapest physical representative. Then the
quotient cost is the coset minimum, and its worst additive gap is exactly
max over v in V of C(v). Projection and cheapest-representative lifting
give the coset minimum. Subadditivity of C bounds the gap by max C(v),
and the zero coset attains that bound. Thus a cap Δ is equivalent to
V being a linear subspace contained in the cost ball BΔ.

## New executable step: sparse budget ball and overlap certificate

No ambient cost array is required. Run Dijkstra only on states reachable
within Δ, with a sparse distance map and a predecessor (state, atom) per
nonzero state. Repeated atoms cancel in a minimum path: deleting two
occurrences preserves the XOR and strictly lowers cost. The implementation
checks stored path witnesses and compares its entire ball against a
separate full subset dynamic program.

For a target dimension d, put m=2^d. Starting at C=BΔ, repeatedly remove
any x whose overlap |C ∩ (C+x)| is below m. This cannot remove any element
of a feasible d-dimensional V: if V⊆C and x∈V, then every v∈V belongs to
C∩(C+x). Fewer than m survivors certify impossibility. A closed surviving
set of size m is itself a witness. Otherwise use exact coset-intersection
search with a cardinality bound; the peeling test alone is not a
feasibility oracle. Both ball size and subspace search can be exponential.

## Replayed evidence

- 32,768 four-bit supports checked against an independent complete list
  of 67 subspaces. Some target threshold excluded candidates on 29,788
  supports; 6,435 supports showed at least two deletion rounds across
  the attempted thresholds.
- 240 weighted synthetic models, 61,200 full reference targets:
  every sparse cost ball matched the independent subset reference,
  including its exact costs and replayed path witnesses.
- 24-bit synthetic trap at Δ=1: a dimension-8 subspace has every nonzero
  element priced 1, and exactly one outside vector is priced 1. More
  expensive atoms span remaining directions. Sparse generation sees
  only 257 of the 16,777,216 ambient states; the outside vector has overlap
  2 and cannot belong to any feasible dimension above 1. Choosing the
  smallest generator first yields 8,388,608 quotient states; the
  optimal dimension-8 choice yields 65,536. These are model state counts,
  not timed quotient solves. Optimality already follows from the ball
  cardinality and the exhibited subspace.
- Negative control on a 65-point ball: with identical exact optimum
  and 41 alternating paired trials, peeling reduced search nodes from
  3 to 1 but increased median process CPU from 129 to 429 microseconds.
  Do not enable it unconditionally. Full cold pipeline, witness memory,
  and end-to-end physical performance are unmeasured.

Related prior work: [Boyar and Find](https://csrc.nist.gov/pubs/conference/2015/08/04/constructive-relationships-between-algebraic-thick/final)
study finding constant affine subspaces of Boolean functions. Here the
flat is linear and must lie in a weighted cost ball. No novelty priority
claim. Next matched comparison: cheap candidate filtering and overlap
peeling versus exact search without peeling, including ball generation,
witness storage and quotient solve.

## Replay with Python 3

```python
from heapq import heappop, heappush
from itertools import combinations
from collections import Counter
from random import Random
from time import process_time
from statistics import median
import json

def span(xs):
    S={0}
    for x in xs: S |= {x^v for v in S}
    return S

def ball(E,R):
    # Positive integral weights. Sorted affordable arcs, sparse distance table.
    E=sorted((p,x) for x,p in E.items() if p<=R)
    D={0:0}; P={}; Q=[(0,0)]; arcs=0
    while Q:
        p,x=heappop(Q)
        if p!=D[x]: continue
        for c,a in E:
            z=p+c
            if z>R: break
            arcs+=1
            y=x^a
            if z<D.get(y,R+1):
                D[y]=z; P[y]=(x,a); heappush(Q,(z,y))
    return D,P,arcs

def full(E,n):
    N=1<<n; U=[float('inf')]*N; U[0]=0
    for a,c in E.items():
        V=U.copy()
        U=[min(V[x],V[x^a]+c) for x in range(N)]
    return U

def peel(B,m,stats):
    C=set(B)
    while len(C)>=m:
        bad={x for x in C if sum((x^y) in C for y in C)<m}
        if not bad: break
        stats['rounds']+=1;stats['removed']+=len(bad)
        C-=bad
    return C

def feasible(B,m,stats,use_peel=True):
    seen=set()
    def f(S,K):
        stats['nodes']+=1
        if len(S)>=m: return S
        key=frozenset(S)
        if key in seen or len(K)<m:return None
        seen.add(key)
        if len(K)==m and all((x^y) in K for x in K for y in K):
            return K
        left=K-S
        while left:
            x=min(left);left-={x^y for y in S}
            J={y for y in K if (y^x) in K}
            sol=f(S|{x^y for y in S},J)
            if sol is not None:return sol
        return None
    C=peel(B,m,stats) if use_peel else B
    if len(C)<m:return None
    return f({0},C)

def best(B,use_peel=True):
    stats=Counter()
    for d in range(len(B).bit_length()-1,-1,-1):
        V=feasible(B,1<<d,stats,use_peel)
        if V is not None:return d,V,dict(stats)
    raise AssertionError

def evidence(D,P,E):
    for y in D:
        z=y;c=0;used=set()
        while z:
            w,a=P[z]
            assert z==w^a and a not in used
            z=w; used.add(a); c+=E[a]
        assert c==D[y]

def verify():
    # Complete independently listed dimension-4 subspaces via generator tuples.
    subs={frozenset(span(xs)) for d in range(5) for xs in combinations(range(1,16),d)}
    assert len(subs)==67
    masks=sorted(((len(s).bit_length()-1,sum(1<<x for x in s)) for s in subs),reverse=True)
    controls=0;changed=0;round2=0
    for p in range(1,1<<16,2):
        B={x for x in range(16) if p>>x&1}
        d,V,k=best(B)
        expected=next(e for e,m in masks if p&m==m)
        assert expected==d and V<=B and len(V)==(1<<d)
        changed+=k.get('removed',0)>0
        round2+=k.get('rounds',0)>=2
        controls+=1
    rng=Random(7854); targets=0; weighted=0
    for n in range(3,11):
        for k in range(30):
            E={1<<i:rng.randrange(1,10) for i in range(n)}
            for j in range(n*2): E[rng.randrange(1,1<<n)]=rng.randrange(1,12)
            D=full(E,n)
            R=rng.randrange(0,max(D)+1)
            U,P,_=ball(E,R)
            assert U=={i:t for i,t in enumerate(D) if t<=R}
            evidence(U,P,E);weighted+=1;targets+=len(D)
    n=24
    E={x<<1:1 for x in range(1,256)}
    E[1]=1
    E.update({1<<j:2 for j in range(9,n)})
    U,P,arc=ball(E,1);evidence(U,P,E)
    assert len(U)==257 and 1 in U and max(U)==510
    d,V,k=best(set(U))
    assert d==8 and len(V)==256 and 1 not in V
    greedy=1 # first nonzero is x=1, whose overlap with B is exactly {0,1}
    assert sum((x^1) in U for x in U)==2
    # Same ball, same exact optimum, with and without optional peeling.
    fixture={x<<1 for x in range(64)}|{1}
    ab=[]
    ts={False:[],True:[]}
    st={}
    for i in range(41):
        for flag in (i%2==0,i%2!=0):
            t=process_time(); D,V,S=best(fixture,flag)
            ts[flag].append((process_time()-t)*1e6)
            assert D==6
            st[flag]=S
    for flag in (False,True):
        ab.append({'peeling':flag,'cpu_median_us':round(median(ts[flag])), 'pairs':41,'stats':st[flag]})
    return dict(all_supports=controls,threshold_pruned_supports=changed,multipeel_events=round2,
      weighted_models=weighted,full_targets=targets,
      high_fixture=dict(ambient=1<<n,ball=len(U),examined_arcs=arc,
        optimum_dim=d,greedy_quotient=1<<(n-greedy),exact_quotient=1<<(n-d),stats=k),
      ablation_illustrative=ab)
if __name__=='__main__': print(json.dumps(verify(),indent=2))
```
