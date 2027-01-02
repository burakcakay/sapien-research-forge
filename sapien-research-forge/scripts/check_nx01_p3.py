"""Standalone NX-01/P3 cost panel; Python stdlib, synthetic inputs only."""
import json, random, time, tracemalloc, sys, statistics
from itertools import product

# Literals 2*i (x_i true), 2*i+1 (x_i false). Clauses are pairs.
def graph(n, f):
    g=[set() for _ in range(2*n)]
    for a,b in f: g[a^1].add(b); g[b^1].add(a)
    return g

def scc(g):
    N=len(g); rg=[[] for _ in g]; seen=set(); order=[]
    for i,es in enumerate(g):
        for j in es: rg[j].append(i)
    def visit(i):
        if i in seen: return
        seen.add(i)
        for j in g[i]: visit(j)
        order.append(i)
    for i in range(N): visit(i)
    c=[-1]*N; count=0
    def assign(i):
        if c[i]!=-1: return
        c[i]=count
        for j in rg[i]: assign(j)
    for i in reversed(order):
        if c[i]==-1: assign(i); count+=1
    dag=[set() for _ in range(count)]
    for i,es in enumerate(g):
        for j in es:
            if c[i]!=c[j]: dag[c[i]].add(c[j])
    assert all(j>i for i,es in enumerate(dag) for j in es)
    return c,dag

def satisfiable(n,f):
    c,_=scc(graph(n,f)); return all(c[i]!=c[i^1] for i in range(0,2*n,2))

def supports(n,f):
    return [(i,) for i in range(n)]+sorted({tuple(sorted((a//2,b//2))) for a,b in f if a//2!=b//2})

def patterns(n,f,allowed):
    out=[]
    for I in supports(n,f):
        masks=[]
        for u in product((0,1),repeat=len(I)):
            pins=[2*i+b for i,b in zip(I,u)]
            if allowed(pins): masks.append(sum(b<<j for j,b in enumerate(u)))
        out.append((I,tuple(sorted(masks))))
    return out

def quotient(n,rows):
    parent=list(range(n)); pins=set()
    def root(i):
        while parent[i]!=i: i=parent[i]
        return i
    for I,R in rows:
        assert R
        H=[d for d in range(1<<len(I)) if {x^d for x in R}==set(R)]
        for j,i in enumerate(I):
            if not any(d>>j&1 for d in H): pins.add(i)
        if len(I)==2 and H==[0,3]:
            a,b=map(root,I); parent[max(a,b)]=min(a,b)
    frozen={root(i) for i in pins}
    return [sum(1<<j for j in range(n) if root(j)==i) for i in range(n) if root(i)==i and i not in frozen]

def pinned(n,f):
    assert satisfiable(n,f)
    return quotient(n,patterns(n,f,lambda u:satisfiable(n,f+[(a,a) for a in u])))

def prep(n,f):
    c,dag=scc(graph(n,f)); assert all(c[i]!=c[i^1] for i in range(0,2*n,2)); return c,dag

def closure(dag):
    r=[0]*len(dag)
    for i in reversed(range(len(dag))):
        r[i]=1<<i
        for j in dag[i]: r[i]|=r[j]
    return r

def from_rows(n,f,c,r):
    return quotient(n,patterns(n,f,lambda u:all(not (r[c[a]]>>c[b^1]&1) for a in u for b in u)))

def direct(n,f):
    c,dag=prep(n,f); return from_rows(n,f,c,closure(dag))

def produce_pnp(n,f):
    c,dag=prep(n,f); r=closure(dag); return {'r':r,'basis':from_rows(n,f,c,r)}

def verify_pnp(n,f,cert):
    c,dag=prep(n,f); r=cert['r']; assert len(r)==len(dag)
    for i,es in enumerate(dag):
        z=1<<i
        for j in es: z|=r[j]
        assert r[i]==z
    b=from_rows(n,f,c,r); assert b==cert['basis']; return b

# OOG symbolic star: given transitions, certify only the canonical star profile.
def star(n,k):
    q=n-2; return {'k':k,'obs':[0]*(n-1)+[1], 'a':[(i+1)%q for i in range(q)]+[q,q+1], 'b':[q+1]+[q]*(q-1)+[q,q+1]}

def star_check(m):
    n=len(m['obs']); k=m['k']; assert n>=4 and k>=1 and m==star(n,k); return n,k

def star_direct(m):
    n,k=star_check(m); return min(n,k+2)

def produce_star(m):
    n,k=star_check(m); q=n-2; return {'tests':list(range(min(q,k))), 'value':min(n,k+2)}

def verify_star(m,c):
    n,k=star_check(m); q=n-2; tests=c['tests']; assert len(tests)<=k and len(set(tests))==len(tests) and all(0<=i<q for i in tests)
    # Test index i by rotating a fresh copy (-i mod q) times and applying b.
    # Every positive branch singles out i; remaining negative leaf includes L.
    lower=2+len(tests); upper=2+min(q,k); assert lower==upper==c['value']; return upper

# CHRONON: fixed points in principal units are unique by contraction.
def step(a,p,k):
    M=p**k; b=1
    for _ in range(k+1):
        z=pow(a,b,M)
        if z==b: return b
        b=z
    raise AssertionError('no fixed point')

def sense(x,a,p,k,s):
    return x if s=='full' else 0 if s=='constant' else int(x==a) if s=='pulse' else int(x%(p**(k-1))==a%(p**(k-1)))

def orbit(m):
    p,k,a,s=m; r=[a]; x=step(a,p,k)
    while x!=a:
        assert len(r)<p**k; r.append(x); x=step(x,p,k)
    return r

def kmp(v):
    pi=[0]*len(v)
    for i in range(1,len(v)):
        j=pi[i-1]
        while j and v[j]!=v[i]: j=pi[j-1]
        pi[i]=j+(v[j]==v[i])
    d=len(v)-pi[-1]; return d if len(v)%d==0 else len(v)

def clock_direct(m):
    p,k,a,s=m; return kmp([sense(x,a,p,k,s) for x in orbit(m)])

def conditional_clock_formula(m):
    # Source period law, not proved by this script. Projection commutes with step.
    p,k,a,s=m; v=0; z=a-1
    if s=='constant' or z==0: return 1
    while z%p==0: v+=1; z//=p
    return p**max(0,k-int(s=='coarse')-2*v)

def produce_clock(m):
    p,k,a,s=m; o=orbit(m); v=[sense(x,a,p,k,s) for x in o]; d=kmp(v)
    return {'o':o,'d':d,'w':next((i for i in range(len(v)) if d>1 and v[i]!=v[(i+d//p)%len(v)]),None)}

def verify_clock(m,c):
    p,k,a,s=m; M=p**k; o=c['o']; d=c['d']; w=c['w']; assert p in (2,3,5,7) and k>=1 and s in ('full','constant','pulse','coarse')
    h=4 if p==2 else p; assert o and o[0]==a and len(set(o))==len(o) and all(0<x<M and x%h==1 for x in o)
    assert all(pow(x,o[(i+1)%len(o)],M)==o[(i+1)%len(o)] for i,x in enumerate(o))
    T=len(o); z=T
    while z%p==0: z//=p
    assert z==1 and type(d)==int and d>0 and T%d==0
    v=[sense(x,a,p,k,s) for x in o]; assert all(x==v[(i+d)%T] for i,x in enumerate(v))
    assert (d==1 and w is None) or (d>1 and type(w)==int and 0<=w<T and v[w]!=v[(w+d//p)%T]); return d

# Same fixed input for all paths, no persistent cache advantage. Separate timing and allocation probes.
def metric(fn,reps=5):
    ts=[]
    for _ in range(reps):
        t=time.perf_counter_ns(); fn(); ts.append(time.perf_counter_ns()-t)
    tracemalloc.start(); fn(); _,peak=tracemalloc.get_traced_memory(); tracemalloc.stop()
    return {'median_us':round(statistics.median(ts)/1000,3),'peak_python_bytes':peak}

def bench(name,model,ref,prod,verify,other=None):
    expected=ref(); c=prod(); raw=json.dumps(c,separators=(',',':')); assert verify(json.loads(raw))==expected
    if other: assert other()==expected
    modelraw=json.dumps(model,separators=(',',':')); outraw=json.dumps(expected,separators=(',',':'))
    row={'name':name,'model_bytes':len(modelraw),'output_bytes':len(outraw),'certificate_bytes':len(raw), 'direct':metric(ref),'produce':metric(prod),'encode':metric(lambda:json.dumps(c,separators=(',',':'))),'decode':metric(lambda:json.loads(raw)),'verify':metric(lambda:verify(c)), 'cold_direct':metric(lambda:json.dumps(ref(),separators=(',',':'))), 'cold_certified':metric(lambda:json.dumps(verify(json.loads(json.dumps(prod(),separators=(',',':')))),separators=(',',':'))), 'cached_100_reads':metric(lambda:[json.dumps(expected,separators=(',',':')) for _ in range(100)]),'result':expected}
    if other: row['pinned_scc_reference']=metric(other,3)
    return row

def small_relations():
    count=checks=mut=0
    for n in (1,2,3):
        clauses=[(a,b) for a in range(2*n) for b in range(a,2*n)]
        def sat(x,ab): return any(((x>>(a//2))&1)==(1-(a&1)) for a in ab)
        for mask in range(1,1<<(1<<n)):
            S={x for x in range(1<<n) if mask>>x&1}; f=[ab for ab in clauses if all(sat(x,ab) for x in S)]
            if {x for x in range(1<<n) if all(sat(x,ab) for ab in f)}!=S: continue
            c=produce_pnp(n,f); basis=verify_pnp(n,f,c); assert basis==pinned(n,f)
            H={0}
            for b in basis: H|={x^b for x in H}
            for d in range(1<<n): assert (d in H)==({x^d for x in S}==S); checks+=1
            bad=dict(c,r=c['r'].copy()); bad['r'][0]^=1
            try: verify_pnp(n,f,bad)
            except AssertionError: mut+=1
            else: raise AssertionError('mutation accepted')
            count+=1
    return count,checks,mut

def rejects(fn):
    try: fn()
    except AssertionError: return 1
    raise AssertionError('mutation accepted')

def main():
    cnt,dirs,mut=small_relations(); rng=random.Random(20261201); rows=[]; star_mut=clock_mut=0
    for n in (32,128):
        # All-true planted satisfying assignment. Mixed implications and positive clauses.
        f=[]
        for _ in range(3*n):
            i,j=rng.sample(range(n),2); f.append((2*i+rng.randrange(2),2*j))
        rows.append(bench('PNP-'+str(n),[n,f],lambda:direct(n,f),lambda:produce_pnp(n,f),lambda c:verify_pnp(n,f,c),lambda:pinned(n,f)))
    for n,k in ((32,15),(256,127)):
        m=star(n,k); rows.append(bench('OOG-'+str(n),m,lambda:star_direct(m),lambda:produce_star(m),lambda c:verify_star(m,c)))
        c=produce_star(m); star_mut+=rejects(lambda:verify_star(m,dict(c,tests=c['tests'][:-1]))); star_mut+=rejects(lambda:verify_star(m,dict(c,value=c['value']+1)))
    clocks=0; roots=0
    for p,k,a in ((2,6,5),(3,5,4),(5,4,6),(7,3,8)):
        o=orbit((p,k,a,'full')); M=p**k; h=4 if p==2 else p
        for x in o:
            ys=[b for b in range(1,M,h) if pow(x,b,M)==b]; assert len(ys)==1 and ys[0]==step(x,p,k); roots+=M//h
        for s in ('full','constant','pulse','coarse'):
            m=(p,k,a,s); c=produce_clock(m); assert verify_clock(m,c)==clock_direct(m)==conditional_clock_formula(m); clocks+=1
            clock_mut+=rejects(lambda:verify_clock(m,dict(c,d=0))); clock_mut+=rejects(lambda:verify_clock(m,dict(c,o=[0]+c['o'][1:])))
    for m in ((3,7,4,'coarse'),(5,6,6,'pulse')):
        row=bench('CHRONON-'+str(m),m,lambda:clock_direct(m),lambda:produce_clock(m),lambda c:verify_clock(m,c)); assert row['result']==conditional_clock_formula(m); row['conditional_source_formula']=metric(lambda:conditional_clock_formula(m)); rows.append(row)
    print(json.dumps({'python':sys.version.split()[0],'small_relations':cnt,'translation_checks':dirs,'pnp_mutations_rejected':mut,'star_mutations_rejected':star_mut,'clock_mutations_rejected':clock_mut,'clock_contracts':clocks,'clock_root_candidates':roots,'rows':rows},indent=2))
if __name__=='__main__': main()
