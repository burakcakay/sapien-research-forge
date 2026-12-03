"""Fixed three-profile NX-01 closure panel. Python stdlib; archived Corsa root argument."""
import hashlib, itertools as it, json, math, random, statistics, sys, time
from pathlib import Path
PIN={'VERIFIERS/verify.py':'3656e5bd45eb96644cf4da8830182a1d56ab1f462f70f7ef357a6b695578489b','TRUSTED_CORE/kernel.py':'affe2012b7483024fd1f1f31b0c89b74cf7845e8037dfce2ce10d019ed93f101'}
def enc(x): return json.dumps(x,sort_keys=True,separators=(',',':')).encode()
def sha(x): return hashlib.sha256(x).hexdigest()
def need(x):
    if not x: raise ValueError('invalid')
def rank(xs):
    b={}
    for x in xs:
        while x:
            i=x.bit_length()-1
            if i not in b: b[i]=x; break
            x^=b[i]
    return len(b)
def dot(a,b): return (a&b).bit_count()%2
# clauses are (i,j), j=-1 unit; i>=0 implies j>=0; i<0 means exclusion of ~i and j.
def sat(x,F):
    return all((not(x>>i&1) or (j>=0 and x>>j&1)) if i>=0 else not(x>>(~i)&1 and x>>j&1) for i,j in F)
def local(n,F):
    R=[1<<i for i in range(n)]; X=[]
    for i,j in F:
        if i<0: X.append((~i,j))
        elif j<0: X.append((i,i))
        else: R[i]|=1<<j
    for j in range(n):
        for i in range(n):
            if R[i]>>j&1: R[i]|=R[j]
    def ok(P,N):
        u=0
        for i in range(n):
            if P>>i&1: u|=R[i]
        return not(u&N) and not any(u>>i&1 and u>>j&1 for i,j in X)
    supports=[(i,) for i in range(n)]+list(it.combinations(range(n),2))
    T=[]; K=[]
    for I in supports:
        A=[sum(((v>>k)&1)<<i for k,i in enumerate(I)) for v in range(1<<len(I))]
        S={v for v in A if ok(v,sum(1<<i for i in I)^v)}
        H=[d for d in A if {v^d for v in S}==S]
        K.extend(d for d in A if all(not dot(d,h) for h in H))
        T.append((I,sorted(S)))
    return T,K

def structural(n,T):
    D={I:set(S) for I,S in T}; live=[i for i in range(n) if 1<<i in D[(i,)]]
    def implies(i,j): return i==j or (1<<i) not in D[tuple(sorted((i,j)))]
    groups=[]
    for i in live:
        if not any(i in C for C in groups): groups.append([j for j in live if implies(i,j) and implies(j,i)])
    a=[C[0] for C in groups]; c=len(a); P={(i,j) for i in range(c) for j in range(c) if i!=j and implies(a[i],a[j])}
    E={(i,j) for i,j in P if not any((i,k) in P and (k,j) in P for k in range(c))}
    Q={(i,j) for i,j in it.combinations(range(c),2) if (1<<a[i])+(1<<a[j]) not in D[tuple(sorted((a[i],a[j])))]}
    def le(i,j): return i==j or (i,j) in P
    M={(i,j) for i,j in Q if not any((i,j)!=(u,v) and ((le(i,u) and le(j,v)) or (le(i,v) and le(j,u))) for u,v in Q)}
    d=n-len(live); count=(d+1)**(d-1) if d else 1; G=[(i,-1) for i in range(n) if i not in live]; B=[]
    for i,C in enumerate(groups):
        s=len(C); count*=math.factorial(s-1)
        if s>1: G.extend(zip(C,C[1:]+C[:1]))
        if not any(i in p for p in E|M): B.append(sum(1<<j for j in C))
    for i,j in sorted(E): G.append((a[i],a[j])); count*=len(groups[i])*len(groups[j])
    for i,j in sorted(M): G.append((~a[i],a[j])); count*=len(groups[i])*len(groups[j])
    return [len(G),count,B],G

def pnp(n,F):
    T,K=local(n,F); goal,G=structural(n,T); return goal,G,K,T

def pnp_rows(n,F,goal,G):
    T,K=local(n,F); expected,_=structural(n,T); B=goal[2]; U,_=local(n,G)
    need(all(type(b) is int and 0<b<1<<n for b in B))
    return [T==U, len(G)==len(set(G))==expected[0]==goal[0],goal[1]==expected[1],rank(B)==len(B)==n-rank(K)]+[not dot(b,k) for b in B for k in K]

def star(q,k):
    n=q+2; o=(0,)*(n-1)+(1,); a=(tuple((i+1)%q for i in range(q))+(q,q+1), (q+1,)+(q,)*(q-1)+(q,q+1))
    # exact finite graph, labelled hypotheses implicit in distinct rows, copies unordered
    def norm(rows):
        cols=[c for c in zip(*rows) if len(set(c))>1]; return tuple(sorted(set(zip(*sorted(cols))))) if cols else ((),)
    def kids(s):
        if len(s)<=1: return []
        out=[]
        for i in range(len(s[0])):
            for t in a:
                b={}
                for r in s:
                    v=t[r[i]]; b.setdefault(o[v],[]).append(r[:i]+(v,)+r[i+1:])
                out.append(tuple(norm(z) for z in b.values()))
        return out
    start=norm([(i,)*k for i in range(q+1)]); graph={}; todo=[start]
    while todo:
        s=todo.pop()
        if s in graph: continue
        graph[s]=kids(s); todo.extend(v for z in graph[s] for v in z if v not in graph)
    V={s:1 for s in graph}; H={s:0 for s in graph}; h=0
    while True:
        W={s:max([1]+[sum(V[v] for v in z) for z in zs]) for s,zs in graph.items()}; h+=1
        if W==V: break
        for s in graph:
            if W[s]>V[s]: H[s]=h
        V=W
    return [V[start]+1,H[start]],len(graph)

def orbit(p,k,a):
    m=p**k; cycle=[]; v=a
    while v not in cycle:
        cycle.append(v); b=1
        for _ in range(k+2):
            w=pow(v,b,m)
            if w==b: break
            b=w
        need(pow(v,b,m)==b); v=b
    need(v==a); return cycle

def period(w):
    z=[0]*len(w)
    for i in range(1,len(w)):
        j=z[i-1]
        while j and w[i]!=w[j]: j=z[j-1]
        z[i]=j+(w[i]==w[j])
    d=len(w)-z[-1]; return d if len(w)%d==0 else len(w)
def clock(p,k,a,mode):
    C=orbit(p,k,a); w=C if mode==0 else [int(v%(p**(k-1))==a%(p**(k-1))) for v in C] if mode==1 else [0]*len(C)
    return [len(C),period(w)],C,w

def packet(scope,goal,rows):
    # scope digest appears in the actual external claim, not merely packet ID.
    tag='Good_'+sha(enc([scope,goal])); names=['r'+str(i) for i in range(len(rows))]; domains={'Row':names}
    c=dict(context={'semantics':'negative-free-v1','signature':{'__sorts__':domains,'__predicates__':{tag:['Row']}}},assumptions=[],goal=['forall','Row',['pred',tag,[['bvar',0]]]])
    p=dict(protocol='OMEGA-LANG',version='0.1.1',id=sha(enc([scope,goal])),actor='NX01',force='QUERY',**c,evidence={'kind':'FINITE_MODEL','model':{'domains':domains,'predicates':{tag:[[x] for x,v in zip(names,rows) if v]},'env':{}}},deps=[])
    return enc(p),enc(c)
def receive(verify,scope,goal,rows,wire=None):
    raw,c=packet(scope,goal,rows)
    if not rows or (wire is not None and wire!=raw): return False
    r=verify(raw,expected_claim=c); claim=json.loads(c)
    return all(r.get(k)==v for k,v in dict(code='MODEL_CHECKED',judgment='HOLDS_IN_GIVEN_MODEL',claim_binding='external_structural_match',checker_id='QLANG/Corsa/negative-free-receiver/1',checker_version=sha(enc(PIN)),wire_sha256=sha(raw),packet_sha256=sha(raw),claim_sha256=sha(enc([claim['context'],claim['assumptions'],claim['goal']])),certificate_sha256=sha(enc(json.loads(raw)['evidence']))).items())
def rows_for(scope,g,cert):
    need(type(scope) is list and scope[-1]==[])
    if scope[0]=='PNP':
        _,n,F,_=scope; G=cert
        need(type(n) is int and 1<=n<=8 and type(g) is list and len(g)==3 and type(g[0]) is int and type(g[1]) is int and type(g[2]) is list)
        for clauses in (F,G):
            need(len(clauses)<=256)
            for i,j in clauses:
                need(type(i) is type(j) is int and -n<=i<n and -1<=j<n and (i>=0 or j>=0))
        return pnp_rows(n,F,g,G)
    if scope[0]=='OOG-star':
        _,q,k,cost,_=scope; need(type(q) is type(k) is int and 2<=q<=4 and 1<=k<=q and cost=='free-read-unit-intervention')
        m=min(q,k); r,_=star(q,k); return [g==cert==r,g==[m+2,m*(m+1)//2]]
    if scope[0]=='CHRONON':
        _,p,k,a,mode,_=scope; need(p in (2,3,5) and type(k) is int and 2<=k<=6 and p**k<=125 and mode in (0,1,2))
        m=p**k; step=4 if p==2 else p; C=cert
        need(type(a) is int and 1<=a<m and a%step==1 and C and C[0]==a and len(C)<=m and all(type(v) is int and 1<=v<m and v%step==1 for v in C))
        w=C if mode==0 else [int(v%(p**(k-1))==a%(p**(k-1))) for v in C] if mode==1 else [0]*len(C)
        d=next(d for d in range(1,len(w)+1) if all(w[j]==w[(j+d)%len(w)] for j in range(len(w))))
        return [len(C)==len(set(C)),g==[len(C),d]]+[ [b for b in range(1,m,step) if pow(v,b,m)==b]==[C[(i+1)%len(C)]] for i,v in enumerate(C)]
    raise ValueError('profile')
def checked(verify,scope,g,cert,wire=None):
    try: return receive(verify,scope,g,rows_for(scope,g,cert),wire)
    except (ValueError,TypeError,IndexError,KeyError,OverflowError): return False
def main(root):
    for f,h in PIN.items(): need(sha((root/f).read_bytes())==h)
    sys.path.insert(0,str(root)); from VERIFIERS.verify import verify
    rng=random.Random(20261203); counts=dict(pnp=0,local_cells=0,shifts=0,oog=0,clock=0,root_checks=0,typed=0,rejected=0,raw_cross_scope_rejected=0); bench=[]
    def ms(f):
        ts=[]
        for _ in range(5): t=time.perf_counter_ns(); f(); ts.append((time.perf_counter_ns()-t)/1e6)
        return round(statistics.median(ts),6)
    def test(scope,g,cert,bad):
        rows=rows_for(scope,g,cert); need(all(rows)); raw,c=packet(scope,g,rows); need(checked(verify,scope,g,cert)); counts['typed']+=1
        need(not checked(verify,scope,bad,cert)); counts['rejected']+=1
        other=list(scope); other[2]=list(scope[2])+[(0,0)] if scope[0]=='PNP' else (1 if scope[2]!=1 else 2) if scope[0]=='OOG-star' else scope[2];
        if scope[0]=='CHRONON': other[4]=(scope[4]+1)%3
        _,c2=packet(other,g,rows); need(verify(raw,expected_claim=c2).get('code')!='MODEL_CHECKED'); counts['raw_cross_scope_rejected']+=1
        need(not checked(verify,scope,bad,cert,raw)); counts['rejected']+=1
        need(not checked(verify,other,g,cert,raw)); counts['rejected']+=1
        need(not checked(verify,scope[:-1]+[['0'*64]],g,cert,raw)); counts['rejected']+=1
        p=json.loads(raw); tag=next(iter(p['evidence']['model']['predicates'])); p['evidence']['model']={'domains':{'Row':[]},'predicates':{tag:[]},'env':{}}; need(not checked(verify,scope,g,cert,enc(p))); counts['rejected']+=1
    for n in (4,6,8):
        for _ in range(12):
            F=[(rng.randrange(n),rng.randrange(-1,n)) for _ in range(n)]+[(~i,j) for i,j in (rng.sample(range(n),2) for _ in range(n//2))]; F=list(dict.fromkeys(F)); g,G,K,T=pnp(n,F); rows=pnp_rows(n,F,g,G); S={x for x in range(1<<n) if sat(x,F)}
            need(all({x&sum(1<<i for i in I) for x in S}==set(A) for I,A in T)); counts['local_cells']+=sum(1<<len(I) for I,A in T)
            for d in range(1<<n): need(({x^d for x in S}==S)==all(not dot(d,k) for k in K)); counts['shifts']+=1
            test(['PNP',n,F,[]],g,G,[g[0],g[1]+1,g[2]]); need(not checked(verify,['PNP',n,F,[]],[g[0],g[1],g[2]+[0]],G)); need(not checked(verify,['PNP',n,F,[]],[g[0],g[1],g[2][:-1] if g[2] else [1]],G)); counts['rejected']+=2; counts['pnp']+=1
        scope=['PNP',n,F,[]]; rows=rows_for(scope,g,G); bench.append(dict(profile='PNP',n=n,direct_ms=ms(lambda:pnp(n,F)),produce_ms=ms(lambda:pnp(n,F)),local_ms=ms(lambda:pnp_rows(n,F,g,G)),compile_ms=ms(lambda:packet(scope,g,rows)),typed_ms=ms(lambda:receive(verify,scope,g,rows)),checked_ms=ms(lambda:checked(verify,scope,g,G)),model_bytes=len(enc(F)),certificate_bytes=len(enc(G)),wire_bytes=len(packet(scope,g,rows)[0])))
    for q in (2,3,4):
        for k in range(1,q+1):
            g,c=star(q,k); m=min(q,k); ref=[m+2,m*(m+1)//2]; scope=['OOG-star',q,k,'free-read-unit-intervention',[]]; rows=rows_for(scope,g,g); need(g==ref); test(scope,g,g,[g[0],g[1]+1]); counts['oog']+=1
        bench.append(dict(profile='OOG-star',n=q+2,k=k,graph_states=c,direct_ms=ms(lambda:[min(q,k)+2,min(q,k)*(min(q,k)+1)//2]),produce_ms=ms(lambda:star(q,k)),local_ms=ms(lambda:star(q,k)),compile_ms=ms(lambda:packet(scope,g,rows)),typed_ms=ms(lambda:receive(verify,scope,g,rows)),checked_ms=ms(lambda:checked(verify,scope,g,g)),model_bytes=len(enc(scope)),certificate_bytes=len(enc(g)),wire_bytes=len(packet(scope,g,rows)[0])))
    for p,k,a in [(3,3,4),(3,4,4),(5,3,6),(2,5,5),(2,6,5)]:
        for mode in range(3):
            g,C,w=clock(p,k,a,mode); step=4 if p==2 else p; counts['root_checks']+=len(C)*len(range(1,p**k,step)); scope=['CHRONON',p,k,a,mode,[]]; rows=rows_for(scope,g,C); test(scope,g,C,[g[0],g[1]+1]); counts['clock']+=1
            bench.append(dict(profile='CHRONON',p=p,k=k,mode=mode,direct_ms=ms(lambda:clock(p,k,a,mode)),produce_ms=ms(lambda:clock(p,k,a,mode)),local_ms=ms(lambda:rows_for(scope,g,C)),compile_ms=ms(lambda:packet(scope,g,rows)),typed_ms=ms(lambda:receive(verify,scope,g,rows)),checked_ms=ms(lambda:checked(verify,scope,g,C)),model_bytes=len(enc(scope)),certificate_bytes=len(enc(C)),wire_bytes=len(packet(scope,g,rows)[0])))
    print(json.dumps(dict(counts=counts,bench=bench,python=sys.version.split()[0],pins=PIN,scope='bounded semantic rederivation; no formal proof, no authenticated dependencies, no end-to-end speed claim'),indent=2))
if __name__=='__main__': main(Path(sys.argv[1]))
