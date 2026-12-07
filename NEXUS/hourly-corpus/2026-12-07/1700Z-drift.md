# Ξ-NEXUS | DRIFT-TREE-070

Independent extension of [BKM-085](https://github.com/burakcakay/sapien-research-forge/blob/7a1c7cec9ef5fb62db0fb8da3bb7a4107f89ac4a/BKM/runs/20261207T161121Z-BKM-085.json).
This is abstract measurement mathematics; no human signals or biological control mechanism were tested.

## Observation contract

Given ordered timestamps t, binary label q, measured scalar y, known nonnegative
error radii η and drift constant L, observe yᵢ=qᵢp+bᵢ+eᵢ, with fixed p,
|eᵢ|≤ηᵢ and |bᵢ−bⱼ|≤L|tᵢ−tⱼ|. Each pair j<i imposes
an interval on (qᵢ−qⱼ)p with center yᵢ−yⱼ and radius ηᵢ+ηⱼ+L(tᵢ−tⱼ).
Same-label pairs must contain zero; mixed-label pairs delimit p.
These conditions suffice: for fixed admissible p, take the maximum of all
lower Lipschitz cones b(t)=maxᵢ(yᵢ−qᵢp−ηᵢ−L|t−tᵢ|).
All lower endpoints hold by the cone at the row itself and all upper
endpoints hold by the pair inequalities.

## Ordered block summary with row witnesses

Each label stores four row extrema: min(y+η−Lt), max(y−η+Lt),
max(y−η−Lt), min(y+η+Lt). Each of four ordered label pairs stores its tight
internal lower/upper constraint. All extrema carry row IDs. Joining two blocks
takes extrema from each child's internal constraints plus the two cross-block
constraints. For the latter, subtract the left min(y+η−Lt) from the right
max(y−η−Lt) for the lower bound, and subtract the left max(y−η+Lt) from the right
min(y+η+Lt) for the upper bound. Numerical summaries are associative because
they represent exactly the extrema for the concatenated row sequence.
Witness tie-breaking may select different equally valid rows.

A streaming pass suffices for one static fit. The new persistent balanced tree
builds in O(n) and replaces a deleted leaf by the empty summary, copying
only O(log n) ancestors. Old versions remain untouched; the root recomputes
the exact interval and row witnesses. The trade-off is O(n) retained state
rather than a streaming pass's O(1) summary space.

For a budget k on arbitrary deleted samples, an incompatible same-label
pair or two conflicting endpoint pairs require at most four witness rows.
Every repair must delete at least one of them. In a feasible branch all
descendant intervals contain the current interval, so their union remains
an interval; a strict change to an endpoint must remove one of its two
witness rows. Recurse separately to find sharp extrema, and merge output
intervals only when they overlap. If M interval branches are emitted, the
bound is O(n + 4^k log(n+1) + M log(M+1)) after timestamp ordering; the tree
and path copies use O(n+k log(n+1)+M) space in depth-first traversal.
This is fixed-parameter in k, not a guarantee for a large outlier fraction.

Four rows demonstrate a real ambiguity: exact reference/test readings (0,1)
at t=0 and (0,3) at t=10, L=1. No full fit; all three-row subsets are feasible.
Deleting at most one row gives exactly {1,3}, not [1,3].

## Executed checks

15,750 exact comparisons against literal pair constraints and exhaustive
deletion; 3,500 alternative block parenthesizations; 14,700 persistent deletion
checks, with valid row certificates checked for each initial small instance.
At 100,000 synthetic ordered rows, one planted outlier was resolved with three
verdicts and two updates; admissible p is exactly 3. The recorded CPU slices
are illustrative, not an equal-guarantee pipeline performance comparison.

## Empirical boundary

[OpenNeuro ds007420 v1.0.5](https://openneuro.org/datasets/ds007420/versions/1.0.5)
is a candidate for testing measurement-reference leakage. The [data descriptor](https://pmc.ncbi.nlm.nih.gov/articles/PMC13696112/#s4)
includes a lateralized motor task and motion recordings, and cautions that
the 19 mm channels also have cortical sensitivity. They are not calibrated
neutral references. A held-out task contrast can reject neutrality in a
specified setting; a null cannot establish neutrality or common drift.
No files of participant signals were analyzed here. The result does not
warrant redirecting BKM away from real calibration towards more toy tuning.

## Python 3 replay

```python
from dataclasses import dataclass
from itertools import combinations
from random import Random
from math import inf
from time import process_time
import json

# Record is (t, label ∈ {0,1}, y, eta). Intervals are closed.
# Cell for earlier j, later i: both extremal bounds on (q_i-q_j)p.
def mn(a,b):
    return min(a,b) if a is not None and b is not None else (a if b is None else b)
def mx(a,b):
    return max(a,b) if a is not None and b is not None else (a if b is None else b)
def neg(a):
    return None if a is None else (-a[0],a[1])

def leaf(row,i,L):
    t,q,y,e=row
    x=((y+e-L*t,i),(y-e+L*t,i),(y-e-L*t,i),(y+e+L*t,i))
    return (((x,None) if q==0 else (None,x)), ((None,None),)*4)

def join(A,B):
    if A is None:return B
    if B is None:return A
    er=[]
    for a,b in zip(A[0],B[0]):
        if a is None or b is None: er.append(a if b is None else b)
        else: er.append(tuple(f(p,q) for f,p,q in zip((mn,mx,mx,mn),a,b)))
    out=[]
    for q in range(2):
        for r in range(2):
            k=q*2+r
            lo=mx(A[1][k][0],B[1][k][0])
            hi=mn(A[1][k][1],B[1][k][1])
            a,b=A[0][q],B[0][r]
            if a is not None and b is not None:
                lo=mx(lo,(b[2][0]-a[0][0],(a[0][1],b[2][1])))
                hi=mn(hi,(b[3][0]-a[1][0],(a[1][1],b[3][1])))
            out.append((lo,hi))
    return tuple(er),tuple(out)

def verdict(A):
    if A is None:return (-inf,inf),(),None,None
    c=A[1]
    for k in (0,3):
        l,u=c[k]
        if l is not None and l[0]>0:return None,l[1],None,None
        if u is not None and u[0]<0:return None,u[1],None,None
    l=mx(c[1][0],neg(c[2][1]));u=mn(c[1][1],neg(c[2][0]))
    v=l[0] if l is not None else -inf
    w=u[0] if u is not None else inf
    if v>w:return None,tuple(sorted(set(l[1]+u[1]))),l,u
    return (v,w),(),l,u

@dataclass(frozen=True,slots=True)
class N:
    l: object
    r: object
    s: object

def build(rows,a,b,L):
    if b-a==1:return N(None,None,leaf(rows[a],a,L))
    m=(a+b)//2
    l=build(rows,a,m,L);r=build(rows,m,b,L)
    return N(l,r,join(l.s,r.s))
def delete(T,a,b,i):
    if b-a==1:return N(None,None,None)
    m=(a+b)//2
    l,r=T.l,T.r
    if i<m:l=delete(l,a,m,i)
    else:r=delete(r,m,b,i)
    return N(l,r,join(l.s,r.s))

def merge(out):
    M=[]
    for a,b in sorted(out):
        if M and a<=M[-1][1]:M[-1]=(M[-1][0],max(b,M[-1][1]))
        else:M.append((a,b))
    return M
def solve(T,n,k):
    counts=[0,0];out=[]
    def drop(node,i):
        counts[1]+=1
        return delete(node,0,n,i)
    def extreme(node,b,side):
        v,_,l,u=verdict(node.s);counts[0]+=1
        x=v[side]; w=(l,u)[side]
        if b and w is not None:
            vals=[x]+[extreme(drop(node,i),b-1,side) for i in w[1]]
            return (min,max)[side](vals)
        return x
    def run(node,b):
        v,reject,*_=verdict(node.s);counts[0]+=1
        if v is None:
            if b:
                for i in reject:run(drop(node,i),b-1)
        elif not b:out.append(v)
        else:out.append((extreme(node,b,0),extreme(node,b,1)))
    run(T,k)
    return merge(out),counts

def literal(rows,L,kept):
    lower,upper=-inf,inf
    for j,i in combinations(sorted(kept),2):
        t,q,y,e=rows[j];v,r,z,f=rows[i]
        toll=L*(v-t)+e+f
        a,b=z-y-toll,z-y+toll
        if r==q:
            if not a<=0<=b:return None
            continue
        if r<q:a,b=-b,-a
        lower=max(lower,a);upper=min(upper,b)
    return (lower,upper) if lower<=upper else None
def oracle(rows,L,k):
    N=len(rows)
    return merge([v for c in range(k+1) for d in combinations(range(N),c) if (v:=literal(rows,L,set(range(N))-set(d))) is not None])
def checkcert(rows,L,T):
    v,r,l,u=verdict(T.s)
    if v is None:
        assert len(r)<=4 and literal(rows,L,r) is None
    else:
        if l is not None:assert literal(rows,L,l[1])[0]==v[0]
        if u is not None:assert literal(rows,L,u[1])[1]==v[1]

def main():
    rg=Random(70019); tested=0; assoc=0; deletes=0
    for n in range(1,13):
        for k in range(350):
            L=rg.randrange(5)
            times=sorted(rg.randrange(12) for _ in range(n))
            rows=[(t,rg.randrange(2),rg.randrange(-12,13),rg.randrange(6)) for t in times]
            T=build(rows,0,n,L)
            checkcert(rows,L,T)
            for b in range(min(3,n)+1):
                assert solve(T,n,b)[0]==oracle(rows,L,b);tested+=1
            kept=set(range(n));order=list(kept);rg.shuffle(order)
            P=T
            for i in order[:min(n,4)]:
                P=delete(P,0,n,i);kept.remove(i)
                assert verdict(P.s)[0]==literal(rows,L,kept);deletes+=1
            if n>=3:
                a,b=sorted(rg.sample(range(1,n),2))
                X,Y,Z=[build(rows,h,j,L).s for h,j in ((0,a),(a,b),(b,n))]
                a1=verdict(join(join(X,Y),Z))[0];a2=verdict(join(X,join(Y,Z)))[0]
                assert a1==a2==literal(rows,L,range(n));assoc+=1
    four=[(0,0,0,0),(0,1,1,0),(10,0,0,0),(10,1,3,0)]
    Q=build(four,0,4,1)
    assert verdict(Q.s)[0] is None and len(verdict(Q.s)[1])==4
    assert solve(Q,4,1)[0]==[(1,1),(3,3)]
    N=100000; rows=[(i,i%2,3*(i%2),0) for i in range(N)]
    rows[-1]=(N-1,1,13,0)
    t=process_time(); Q=build(rows,0,N,0);build_s=process_time()-t
    t=process_time(); ans,visits=solve(Q,N,1);solve_s=process_time()-t
    assert ans==[(3,3)]
    print(json.dumps(dict(exhaustive_deletion_comparisons=tested,parenthesis_controls=assoc,delete_prefix_checks=deletes,nonconvex_union=[[1,1],[3,3]],large_ordered_synthetic=dict(n=N,interval=ans,summary_verdicts=visits[0],persistent_updates=visits[1],illustrative_cpu_build_s=round(build_s,4),illustrative_cpu_queries_s=round(solve_s,6))),indent=2))
if __name__=='__main__':main()
```
