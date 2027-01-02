#!/usr/bin/env python3
"""Synthetic finite GF(2) degree-language reference; no external dependencies."""
import itertools as it, json, random, time, statistics, hashlib, sys
from math import comb

def monomials(m,d):
    return [sum(1<<i for i in c) for k in range(max(0,min(d,m)+1)) for c in it.combinations(range(m),k)]
def columns(A,m,d):
    return [sum(1<<i for i,x in enumerate(A) if x&u==u) for u in monomials(m,d)]
def basis(vs):
    B={}
    for v in vs:
        while v:
            j=v.bit_length()-1
            if j in B:v^=B[j]
            else:B[j]=v;break
    return B
def residue(v,B):
    for j in sorted(B,reverse=True):
        if v>>j&1:v^=B[j]
    return v
def parity(x):return x.bit_count()&1

def product(A,m,t):return [x|(y<<m) for y in range(1<<t) for x in A]
def fiber_parity(v,n,t):
    r=0
    for y in range(1<<t):r^=(v>>(y*n))&((1<<n)-1)
    return r

def face_masks(m,d):
    for J in it.combinations(range(m),d+1):
        j=sum(1<<i for i in J)
        for x in range(1<<m):
            if x&j==0:
                yield sum(1<<z for z in range(1<<m) if z&~j==x)

def check_witness(A,m,d,r,w):
    if type(w)!=int or w<=0 or w>>len(A):return False
    if not parity(w&r):return False
    return all(not parity(w&c) for c in columns(A,m,d))

def evaluate(A,m,d,r):
    """Row elimination with provenance: returns a valid negative witness or None."""
    ms=monomials(m,d); piv={}
    for i,x in enumerate(A):
        v=sum(1<<j for j,u in enumerate(ms) if x&u==u); b=(r>>i)&1; w=1<<i
        while v:
            j=v.bit_length()-1
            if j not in piv:piv[j]=(v,b,w);break
            a,c,z=piv[j];v^=a;b^=c;w^=z
        if not v and b:return w
    return None

def affine_circuit(q):return [0]+[1<<i for i in range(q)]+[(1<<q)-1]

def main():
    rng=random.Random(20261203)
    counts=dict(full_cube_targets=0,full_cube_negatives=0,product_rank_checks=0,top_only_profiles=0,top_only_label_checks=0,circuit_profiles=0,circuit_deletion_checks=0,circuit_negative_witness_checks=0,mutations_rejected=0)
    # All truth tables on cubes m=1..4, all d<m. Independent membership by column rank.
    for m in range(1,5):
        A=list(range(1<<m))
        for d in range(m):
            C=columns(A,m,d);B=basis(C);faces=list(face_masks(m,d))
            assert all(w.bit_count()==1<<(d+1) and all(not parity(w&c) for c in C) for w in faces)
            # Full dual enumeration for cases with manageable nullity, otherwise dual rank/distance proof is analytic.
            if len(A)<=8:
                W=[w for w in range(1,1<<len(A)) if all(not parity(w&c) for c in C)]
                assert min(w.bit_count() for w in W)==1<<(d+1)
            for r in range(1<<len(A)):
                bad=bool(residue(r,B));face=next((w for w in faces if parity(w&r)),None)
                assert bad==(face is not None)
                counts['full_cube_targets']+=1;counts['full_cube_negatives']+=bad
    # All nonempty subsets of 3-cube, independent product rank and top coefficient membership.
    for mask in range(1,256):
        A=[x for x in range(8) if mask>>x&1];n=len(A)
        ranks={k:len(basis(columns(A,3,k))) for k in range(-2,6)}
        for t in range(3):
            D=product(A,3,t);N=len(D)
            for d in range(0,4+t):
                B=basis(columns(D,3+t,d));pred=sum(comb(t,j)*ranks[d-j] for j in range(t+1))
                assert len(B)==pred;counts['product_rank_checks']+=1
                k=d-t
                if k>=0 and ranks[k+1]==n and ranks[k]<n:
                    counts['top_only_profiles']+=1;BA=basis(columns(A,3,k))
                    for _ in range(12):
                        r=rng.getrandbits(N);bad=bool(residue(r,B));g=fiber_parity(r,n,t)
                        assert bad==bool(residue(g,BA));counts['top_only_label_checks']+=1
                        w=evaluate(A,3,k,g)
                        if bad:
                            assert w is not None
                            W=sum(w<<(y*n) for y in range(1<<t));assert check_witness(D,3+t,d,r,W)
                        else:assert w is None
    # Explicit circuit lift: rank N-1 and sole dependency all rows; all proper subsets extend.
    family=[]
    for q in (2,4,6,8,10):
        A=affine_circuit(q)
        for d in range(1,5):
            t=d-1;D=product(A,q,t);N=len(D);m=q+t;C=columns(D,m,d);B=basis(C)
            assert len(B)==N-1 and all(not parity(c) for c in C)
            assert len(basis(columns(D,m,d+1)))==N
            counts['circuit_profiles']+=1
            for i in range(N):
                # Remove coordinate i by puncturing columns, verify surjectivity independently.
                low=(1<<i)-1;P=[(c&low)|((c>>(i+1))<<i) for c in C]
                assert len(basis(P))==N-1;counts['circuit_deletion_checks']+=1
            for _ in range(5):
                r=rng.getrandbits(N);r^=1^parity(r);W=(1<<N)-1
                assert check_witness(D,m,d,r,W) and evaluate(D,m,d,r)==W
                counts['circuit_negative_witness_checks']+=1
                for bad in (W^1,W^2,W|(1<<N),0):
                    assert not check_witness(D,m,d,r,bad);counts['mutations_rejected']+=1
            family.append(dict(q=q,m=m,d=d,rows=N,rank=len(B),full_cube_min=1<<(d+1),ratio=N/(1<<(d+1))))
    # Strong baseline: generic bitset column elimination for existence. Specialized parity only under checked family scope.
    bench=[]
    for q,d in ((4,2),(8,3),(10,4)):
        A=affine_circuit(q);D=product(A,q,d-1);N=len(D);m=q+d-1;targets=[rng.getrandbits(N) for _ in range(256)]
        build=[];scan=[];fast=[];verify=[]
        for _ in range(5):
            t0=time.perf_counter_ns();C=columns(D,m,d);B=basis(C);build.append(time.perf_counter_ns()-t0)
            t0=time.perf_counter_ns();a=[bool(residue(r,B)) for r in targets];scan.append(time.perf_counter_ns()-t0)
            t0=time.perf_counter_ns();b=[bool(parity(r)) for r in targets];fast.append(time.perf_counter_ns()-t0);assert a==b
            # Same precomputed column rights, validates rank and all-one orthogonality.
            t0=time.perf_counter_ns();assert len(basis(C))==N-1 and all(not parity(c) for c in C);verify.append(time.perf_counter_ns()-t0)
        bench.append(dict(m=m,d=d,rows=N,queries=len(targets),repeats=5,build_ns=statistics.median(build),generic_cached_ns=statistics.median(scan),family_parity_ns=statistics.median(fast),family_algebraic_check_ns=statistics.median(verify),packed_columns_bytes=len(C)*((N+7)//8),packed_witness_bytes=(N+7)//8))
    print(json.dumps(dict(status='ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_EXPERIMENT',python=sys.version,seed=20261203,source_sha256=hashlib.sha256(open(__file__,'rb').read()).hexdigest(),counts=counts,family=family,bench=bench,unmeasured=['input read/serialization','peak RAM','energy','network','dependency authentication','discovery/development','actual Corsa','formal proof'],scope='Static distinct signatures, Boolean GF(2) squarefree polynomials; product-family parity query is not a generic solver.'),indent=2))
if __name__=='__main__':main()
