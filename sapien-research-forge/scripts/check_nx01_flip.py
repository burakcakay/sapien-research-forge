"""NX-01/P3: shared 2-CNF extension certificates; Python stdlib, archived Corsa root argument."""
import hashlib, itertools as it, json, random, statistics, sys, time
from pathlib import Path
from collections import deque
PIN={'VERIFIERS/verify.py':'3656e5bd45eb96644cf4da8830182a1d56ab1f462f70f7ef357a6b695578489b','TRUSTED_CORE/kernel.py':'affe2012b7483024fd1f1f31b0c89b74cf7845e8037dfce2ce10d019ed93f101'}
def need(v):
    if not v: raise ValueError('invalid')
def enc(x): return json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
def sha(x): return hashlib.sha256(x).hexdigest()
def bits(x):
    while x:
        b=x&-x; yield b.bit_length()-1; x^=b
def lit(x,l): return bool(x&(1<<(abs(l)-1)))==(l>0)
def sat(x,F): return all(lit(x,a) or lit(x,b) for a,b in F)
def graph(n,F,b):
    need(type(n) is int and 1<=n<=128 and type(b) is int and 0<=b<1<<n)
    need(all(len(c)==2 and all(type(l) is int and 1<=abs(l)<=n for l in c) for c in F) and sat(b,F))
    g=[set() for _ in range(n)]; X=[0]*n
    for a,d in F:
        if not lit(b,a): a,d=d,a
        i,j=abs(a)-1,abs(d)-1
        if lit(b,d): X[i]|=1<<j; X[j]|=1<<i
        else: g[i].add(j)
    return g,X
def produce(g):
    out=[]
    for s in range(len(g)):
        r=[-1]*len(g); r[s]=0; q=deque([s])
        while q:
            i=q.popleft()
            for j in g[i]:
                if r[j]<0: r[j]=r[i]+1; q.append(j)
        out.append(r)
    return out
def checks(g,R):
    n=len(g); need(len(R)==n and all(len(r)==n and all(type(d) is int and -1<=d<n for d in r) for r in R))
    out=[]
    for s,r in enumerate(R):
        tight=set()
        for i,es in enumerate(g):
            if r[i]>=0:
                for j in es:
                    out.append(r[j]>=0)
                    if r[j]==r[i]+1: tight.add(j)
        out.extend((d==0 if i==s else d==-1 or (d>0 and i in tight)) for i,d in enumerate(r))
    return out
def compile_rows(R,X):
    C=[sum(1<<i for i,d in enumerate(r) if d>=0) for r in R]; B=[]
    for c in C:
        z=0
        for i in bits(c): z|=X[i]
        B.append(z)
    return C,B
def query(table,P,N):
    C,B=table; u=z=0
    for i in bits(P): u|=C[i]; z|=B[i]
    return None if u&(N|z) else u
def direct(g,X,P,N):
    u=P; q=list(bits(P))
    for i in q:
        for j in g[i]:
            if not u>>j&1: u|=1<<j; q.append(j)
    return None if u&N or any(X[i]&u for i in bits(u)) else u
def path(g,R,s,t):
    r=R[s]; p=[t]; need(r[t]>=0)
    while p[-1]!=s:
        j=p[-1]; p.append(next(i for i in range(len(g)) if j in g[i] and r[i]>=0 and r[i]+1==r[j]))
    return p[::-1]
def explain(g,X,R,P,N):
    C,B=compile_rows(R,X); U=0
    for s in bits(P): U|=C[s]
    def witness(i): return path(g,R,next(s for s in bits(P) if C[s]>>i&1),i)
    if U&N: return [witness(next(bits(U&N)))]
    i=next(i for i in bits(U) if X[i]&U); j=next(bits(X[i]&U)); return [witness(i),witness(j)]
def verify_negative(g,X,P,N,ps):
    if len(ps) not in (1,2) or not all(p and P>>p[0]&1 and all(j in g[i] for i,j in zip(p,p[1:])) for p in ps): return False
    return bool(N>>ps[0][-1]&1) if len(ps)==1 else bool(X[ps[0][-1]]>>ps[1][-1]&1)
def packets(n,F,b,R):
    g,X=graph(n,F,b); rows=checks(g,R); binding=sha(enc(['NX01/flip/1',n,F,b,R,[]]))
    for off in range(0,len(rows),128):
        chunk=rows[off:off+128]; names=[f'r{i}' for i in range(len(chunk))]; domains={'Row':names}
        c=dict(context={'semantics':'negative-free-v1','signature':{'__sorts__':domains,'__predicates__':{'Good':['Row']}}},assumptions=[],goal=['forall','Row',['pred','Good',[['bvar',0]]]])
        p=dict(protocol='OMEGA-LANG',version='0.1.1',id=sha(enc([binding,off,len(rows)])),actor='NX01',force='QUERY',**c,evidence={'kind':'FINITE_MODEL','model':{'domains':domains,'predicates':{'Good':[[x] for x,v in zip(names,chunk) if v]},'env':{}}},deps=[])
        yield p,c
def typed(verify,n,F,b,R,wires=None):
    try:
        ps=list(packets(n,F,b,R)); need(wires is None or wires==[enc(p) for p,c in ps]); need(bool(ps))
        for p,c in ps:
            raw=enc(p); r=verify(raw,expected_claim=enc(c)); expected=dict(code='MODEL_CHECKED',judgment='HOLDS_IN_GIVEN_MODEL',claim_binding='external_structural_match',checker_id='QLANG/Corsa/negative-free-receiver/1',checker_version=sha(enc(PIN)),wire_sha256=sha(raw),packet_sha256=sha(raw),claim_sha256=sha(enc([c['context'],c['assumptions'],c['goal']])),theory_sha256=sha(enc([c['context'],c['assumptions']])),certificate_sha256=sha(enc(p['evidence'])))
            if not all(r.get(k)==v for k,v in expected.items()): return False
        return True
    except (ValueError,TypeError,KeyError,IndexError): return False
def census():
    for n in range(1,4):
        lits=[i for j in range(1,n+1) for i in (j,-j)]; clauses=list(it.combinations_with_replacement(lits,2))
        for m in range(1,1<<(1<<n)):
            S=[x for x in range(1<<n) if m>>x&1]; F=[c for c in clauses if all(sat(x,[c]) for x in S)]
            if [x for x in range(1<<n) if sat(x,F)]==S: yield n,F,S

def planted(rng,n,m,b):
    F=set()
    while len(F)<m:
        c=tuple(sorted(rng.choice((-1,1))*rng.randrange(1,n+1) for _ in range(2)))
        if sat(b,[c]): F.add(c)
    return sorted(F)
def main(root):
    for f,h in PIN.items(): need(sha((root/f).read_bytes())==h)
    sys.path.insert(0,str(root)); from VERIFIERS.verify import verify
    rng=random.Random(20261203); count=dict(relations=0,base_cases=0,queries=0,positive=0,negative=0,typed_chunks=0,rejected=0,random_formulas=0,local_cells=0,shift_checks=0)
    cases=list(census())
    for n in range(4,9):
        for _ in range(16):
            F=planted(rng,n,3*n,rng.randrange(1<<n)); cases.append((n,F,[x for x in range(1<<n) if sat(x,F)])); count['random_formulas']+=1
    for idx,(n,F,S) in enumerate(cases):
        count['relations']+=int(n<=3)
        for b in (S if n<=3 else S[:2]):
            g,X=graph(n,F,b); R=produce(g); need(all(checks(g,R))); T=compile_rows(R,X); count['base_cases']+=1
            for pin in it.product(range(3),repeat=n):
                P=sum(1<<i for i,v in enumerate(pin) if v==1); N=sum(1<<i for i,v in enumerate(pin) if v==2); u=query(T,P,N)
                candidates=[x^b for x in S if (x^b)&P==P and not (x^b)&N]
                need(u==direct(g,X,P,N)); count['queries']+=1
                if candidates:
                    need(u in candidates and all(u&v==u for v in candidates)); count['positive']+=1
                else:
                    need(u is None and verify_negative(g,X,P,N,explain(g,X,R,P,N))); count['negative']+=1
            if b==S[0]:
                supports=sorted({(i,) for i in range(n)}|{tuple(sorted({abs(a)-1,abs(d)-1})) for a,d in F})
                rel=[]
                for I in supports:
                    mask=sum(1<<i for i in I); A={p for p in range(1<<n) if not p&~mask and query(T,p,mask^p) is not None}
                    need(A=={(x^b)&mask for x in S}); rel.append((mask,A)); count['local_cells']+=1<<len(I)
                for d in range(1<<n):
                    need(all({p^(d&mask) for p in A}==A for mask,A in rel)==({x^d for x in S}==set(S))); count['shift_checks']+=1
                ps=list(packets(n,F,b,R)); wires=[enc(p) for p,c in ps]; need(typed(verify,n,F,b,R)); count['typed_chunks']+=len(ps)
                bad=[r[:] for r in R]; bad[0][0]=-1
                for rr,ww in [(bad,None),(R[:-1],None),(R,wires[:-1]),(R,[b'{}']+wires[1:])]:
                    need(not typed(verify,n,F,b,rr,ww)); count['rejected']+=1
                # Same claim shape, wrong external formula (always false at the supplied base).
                a=1 if b&1 else -1; need(not typed(verify,n,F+[(-a,-a)],b,R,wires)); count['rejected']+=1
    # Non-bijunctive 3-CNF counterexample: (not y1 or not y2 or y3), seed {1,2}, no unary edges.
    horn3=lambda x: not (x&3)==3 or bool(x&4)
    need(all(horn3(x) for x in (0,1,2,7)) and not horn3(1|2))
    g,X=graph(2,[(1,-1)],0); bad=produce(g); bad[0][1]=1
    need(not typed(verify,2,[(1,-1)],0,bad)); count['rejected']+=1
    g,X=graph(2,[(-1,2)],0); bad=produce(g); bad[0][1]=-1
    need(not typed(verify,2,[(-1,2)],0,bad)); count['rejected']+=1
    n,F,b=2,[(-1,2)],0; R=produce(g); ps=list(packets(n,F,b,R)); p,c=ps[0]; p['evidence']['model']={'domains':{'Row':[]},'predicates':{'Good':[]},'env':{}}
    need(not typed(verify,n,F,b,R,[enc(p)]+[enc(q) for q,_ in ps[1:]])); count['rejected']+=1
    bench=[]
    def ms(f):
        a=[]
        for _ in range(5): t=time.perf_counter_ns(); f(); a.append((time.perf_counter_ns()-t)/1e6)
        return round(statistics.median(a),4)
    for n,m in [(32,48),(64,96),(64,512)]:
        b=rng.randrange(1<<n); F=planted(rng,n,m,b); g,X=graph(n,F,b); R=produce(g); T=compile_rows(R,X)
        qs=[(sum(1<<i for i in rng.sample(range(n),2)),1<<rng.randrange(n)) for _ in range(4096)]
        need([query(T,*p) for p in qs]==[direct(g,X,*p) for p in qs]); need(typed(verify,n,F,b,R))
        bench.append(dict(n=n,m=m,queries=len(qs),direct_ms=ms(lambda:[direct(g,X,*p) for p in qs]),query_ms=ms(lambda:[query(T,*p) for p in qs]),produce_ms=ms(lambda:produce(g)),local_ms=ms(lambda:all(checks(g,R))),compile_ms=ms(lambda:compile_rows(R,X)),typed_ms=ms(lambda:typed(verify,n,F,b,R)),rank_bytes=len(enc(R)),table_bytes=len(enc(T)),wire_bytes=sum(len(enc(p)) for p,c in packets(n,F,b,R))))
    print(json.dumps(dict(counts=count,benchmark=bench,pins=PIN,python=sys.version.split()[0]),indent=2))
if __name__=='__main__': main(Path(sys.argv[1]).resolve())
