"""NX01 quotient-lift and sparse typed model bridge. Python 3.13 stdlib.
Run: python check_nx01_sparse.py /path/to/extracted/Corsa > result.json
Only synthetic data; no Corsa sources redistributed.
"""
import hashlib, itertools as it, json, random, statistics, sys, time, tracemalloc
from pathlib import Path
from collections import Counter, deque

PIN={'VERIFIERS/verify.py':'3656e5bd45eb96644cf4da8830182a1d56ab1f462f70f7ef357a6b695578489b','TRUSTED_CORE/kernel.py':'affe2012b7483024fd1f1f31b0c89b74cf7845e8037dfce2ce10d019ed93f101'}
def canon(x): return json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
def sha(x): return hashlib.sha256(x).hexdigest()
def need(b):
    if not b: raise ValueError('invalid certificate or scope')
def pairs(n): return list(it.combinations(range(n),2))
def scope(o,a): return dict(profile='NX01/quotient-distance/1',observation=o,actions=a,cost='unit_word_length_free_initial',deps=[])
def quotient(s,p):
    need(type(s) is dict and set(s)=={'profile','observation','actions','cost','deps'})
    need(s['profile']=='NX01/quotient-distance/1' and s['cost']=='unit_word_length_free_initial' and s['deps']==[])
    o,a=s['observation'],s['actions']; n=len(o)
    need(type(o) is list and 1<=n<=512 and all(type(x) is int and 0<=x<=65535 for x in o))
    need(type(a) is list and len(a)<=8 and all(type(t) is list and len(t)==n and all(type(x) is int and 0<=x<n for x in t) for t in a))
    need(type(p) is list and len(p)==n and all(type(x) is int and 0<=x<n for x in p))
    c=max(p)+1; need(set(p)==set(range(c)))
    qo=[None]*c; qa=[[None]*c for _ in a]
    for i,k in enumerate(p):
        if qo[k] is None:
            qo[k]=o[i]
            for j,t in enumerate(a): qa[j][k]=p[t[i]]
        need(qo[k]==o[i] and all(qa[j][k]==p[t[i]] for j,t in enumerate(a)))
    return qo,qa

def moore(o,a):
    # independent depth-of-first-split oracle; labels also yield quotient map
    ps=pairs(len(o)); d=[None]*len(ps); labels=o[:]
    for k in range(len(o)):
        for i,(x,y) in enumerate(ps):
            if d[i] is None and labels[x]!=labels[y]: d[i]=k
        keys=[(labels[i],*(labels[t[i]] for t in a)) for i in range(len(o))]
        ids={v:i for i,v in enumerate(dict.fromkeys(keys))}; nxt=[ids[v] for v in keys]
        if len(set(nxt))==len(set(labels)): return nxt,d
        labels=nxt
    raise RuntimeError('refinement did not stop')
def certificate(s):
    p,d=moore(s['observation'],s['actions']); o,a=quotient(s,p)
    _,r=moore(o,a); return dict(partition=p,rank=r),d

def direct(s):
    # Stronger equal-output classical reference: refine only state labels, then reverse BFS on quotient pairs.
    o,a=s['observation'],s['actions']; p=o[:]
    while True:
        keys=[(p[i],*(p[t[i]] for t in a)) for i in range(len(o))]
        ids={v:i for i,v in enumerate(dict.fromkeys(keys))}; q=[ids[v] for v in keys]
        if len(set(q))==len(set(p)): p=q; break
        p=q
    o,a=quotient(s,p); ps=pairs(len(o)); ix={v:i for i,v in enumerate(ps)}
    pred=[[] for _ in ps]; r=[None]*len(ps); todo=deque()
    for i,(x,y) in enumerate(ps):
        if o[x]!=o[y]: r[i]=0; todo.append(i)
        for t in a:
            u,v=sorted((t[x],t[y]));
            if u!=v: pred[ix[u,v]].append(i)
    while todo:
        j=todo.popleft()
        for i in pred[j]:
            if r[i] is None: r[i]=r[j]+1; todo.append(i)
    return dict(partition=p,rank=r)

def local(s,cert):
    need(type(cert) is dict and set(cert)=={'partition','rank'})
    o,a=quotient(s,cert['partition']); c=len(o); ps=pairs(c); r=cert['rank']
    need(type(r) is list and len(r)==len(ps) and all(type(v) is int and 0<=v<c for v in r))
    ix={p:i for i,p in enumerate(ps)}
    rows=[]; edges=[]
    for i,(x,y) in enumerate(ps):
        ns=[]
        for t in a:
            u,v=sorted((t[x],t[y])); ns.append(None if u==v else ix[u,v])
        same=o[x]==o[y]; tight=any(j is not None and r[i]==r[j]+1 for j in ns)
        rows.append((same,r[i]==0,tight))
        edges.extend((i,j,j is not None and r[i]>r[j]+1) for j in ns)
    return rows,edges

def sparse(s,cert):
    try:
        rows,edges=local(s,cert)
        return all(z== (not same) and (z or tight) for same,z,tight in rows) and not any(b for _,_,b in edges)
    except (ValueError,TypeError,KeyError,IndexError): return False

def lift(cert):
    p=cert['partition']; c=max(p)+1; lookup=dict(zip(pairs(c),cert['rank']))
    return [None if p[x]==p[y] else lookup[tuple(sorted((p[x],p[y])))] for x,y in pairs(len(p))]
def pred(k,*a): return ['pred',k,[['bvar',i] for i in a]]
def neg(a): return ['not',a]
def conj(a,b): return ['and',a,b]
def imp(a,b): return ['imp',a,b]
def packet(s,cert,mode):
    rows,edges=local(s,cert); ps=[f'p{i}' for i in range(len(rows))]; es=[f'e{i}' for i in range(len(edges))]
    rel={k:[] for k in ('Same','Zero','Tight')}; sig={k:['Pair'] for k in rel}; domains={'Pair':ps}
    for i,row in enumerate(rows):
        for k,b in zip(('Same','Zero','Tight'),row):
            if b: rel[k].append([ps[i]])
    if mode=='sparse':
        domains['Edge']=es; sig['Short']=['Edge']; rel['Short']=[[es[k]] for k,(_,_,b) in enumerate(edges) if b]
        goal=conj(['forall','Pair',conj(['iff',pred('Zero',0),neg(pred('Same',0))],imp(pred('Same',0),pred('Tight',0)))],['forall','Edge',neg(pred('Short',0))])
    else:
        # Old-style dense quantifiers. Derive tight relation separately from raw ranks.
        rel.pop('Tight'); sig['Tight']=['Pair','Pair']; sig['Short']=['Pair','Pair']; r=cert['rank']
        rel['Tight']=[[ps[i],ps[j]] for i,j,_ in edges if j is not None and r[i]==r[j]+1]
        rel['Short']=[[ps[i],ps[j]] for i,j,b in edges if b]
        goal=['forall','Pair',conj(['iff',pred('Zero',0),neg(pred('Same',0))],conj(imp(pred('Same',0),['exists','Pair',pred('Tight',1,0)]),['forall','Pair',neg(pred('Short',1,0))]))]
    claim=dict(context={'semantics':'negative-free-v1','signature':{'__sorts__':domains,'__predicates__':sig}},assumptions=[],goal=goal)
    evidence=dict(kind='FINITE_MODEL',model=dict(domains=domains,predicates=rel,env={}))
    p=dict(protocol='OMEGA-LANG',version='0.1.1',id=sha(canon([s,cert,mode])),actor='NX01',force='QUERY',**claim,evidence=evidence,deps=[])
    return p,claim

def check_receipt(r,p,claim):
    # Only used on a freshly locally computed receipt. Hashes are not authentication.
    return all(r.get(k)==v for k,v in dict(code='MODEL_CHECKED',judgment='HOLDS_IN_GIVEN_MODEL',claim_binding='external_structural_match',checker_id='QLANG/Corsa/negative-free-receiver/1',checker_version=sha(canon(PIN)),wire_sha256=sha(canon(p)),packet_sha256=sha(canon(p)),claim_sha256=sha(canon([claim['context'],claim['assumptions'],claim['goal']])),certificate_sha256=sha(canon(p['evidence'])),theory_sha256=sha(canon([claim['context'],claim['assumptions']]))).items())
def typed(verify,s,cert,mode,wire=None):
    try:
        if s.get('deps'): return 'UNKNOWN'
        p,claim=packet(s,cert,mode); raw=canon(p)
        if wire is not None and wire!=raw: return 'INVALID'
        r=verify(raw,expected_claim=canon(claim))
        return 'ACCEPT' if check_receipt(r,p,claim) else r['code'] if r['code']!='MODEL_CHECKED' else 'INVALID'
    except (ValueError,TypeError,KeyError,IndexError): return 'INVALID'

def fixtures():
    for n in range(1,4):
        for o in it.product(range(2),repeat=n):
            for a,b in it.product(it.product(range(n),repeat=n),repeat=2): yield 'OOG',scope(list(o),[list(a),list(b)])
    for n in range(1,9):
        for o in it.product(range(2),repeat=n): yield 'CHRONON',scope(list(o),[[(i+1)%n for i in range(n)]])
    for n in range(1,4):
        N=1<<n; supports=[(i,) for i in range(n)]+list(it.combinations(range(n),2))
        def proj(x,s): return tuple((x>>i)&1 for i in s)
        for mask in range(1,1<<N):
            S={x for x in range(N) if mask>>x&1}; R=[{proj(x,s) for x in S} for s in supports]
            if {x for x in range(N) if all(proj(x,s) in r for s,r in zip(supports,R))}==S: yield 'PNP',scope([int(x in S) for x in range(N)],[[x^(1<<i) for x in range(N)] for i in range(n)])

def measure(fn,reps=5):
    ts=[]
    for _ in range(reps):
        t=time.perf_counter_ns(); result=fn(); ts.append(time.perf_counter_ns()-t)
    tracemalloc.start(); fn(); peak=tracemalloc.get_traced_memory()[1]; tracemalloc.stop()
    return result,dict(median_ns=int(statistics.median(ts)),peak_python_bytes=peak)
def main(root):
    for f,h in PIN.items(): need(sha((root/f).read_bytes())==h)
    sys.path.insert(0,str(root)); from VERIFIERS.verify import verify
    count=Counter(); rejects=Counter(); typed_count=Counter(); rng=random.Random(20261202)
    for lane,s in fixtures():
        cert,d=certificate(s); need(sparse(s,cert) and lift(cert)==d and direct(s)==cert); count[lane]+=1; count['lifted_pairs']+=len(d); count['quotient_pairs']+=len(cert['rank'])
        if cert['rank']:
            bad=dict(cert,rank=cert['rank'][:]); bad['rank'][0]=(bad['rank'][0]+1)%(max(cert['partition'])+1)
            need(not sparse(s,bad)); rejects['changed_rank']+=1
        if max(cert['partition'])>0:
            bad=dict(cert,partition=[0]*len(cert['partition']),rank=[]); need(not sparse(s,bad)); rejects['false_merge']+=1
        if max(cert['partition'])+1<len(cert['partition']):
            n=len(cert['partition']); bad=dict(partition=list(range(n)),rank=[0]*len(pairs(n))); need(not sparse(s,bad)); rejects['false_split']+=1
        if count[lane]<=8 or rng.randrange(60)==0:
            for m in ('dense','sparse'):
                ans=typed(verify,s,cert,m); need(ans=='ACCEPT'); typed_count[m]+=1
                if cert['rank']:
                    bad=dict(cert,rank=cert['rank'][:]); bad['rank'][0]=(bad['rank'][0]+1)%(max(cert['partition'])+1)
                    need(typed(verify,s,bad,m)!='ACCEPT'); rejects['typed_'+m]+=1
    # Same claim, wrong model; local wire binding must reject even legal empty-domain model.
    s=scope([0,0,1],[[1,2,2]]); cert,_=certificate(s)
    for m in ('dense','sparse'):
        p,cl=packet(s,cert,m); r=verify(canon(p),expected_claim=canon(cl)); need(check_receipt(r,p,cl))
        for key in ('wire_sha256','claim_sha256','certificate_sha256','checker_version','theory_sha256','packet_sha256','judgment'):
            need(not check_receipt(dict(r,**{key:'forged'}),p,cl)); rejects['receipt_field']+=1
        p['evidence']['model']['domains']={k:[] for k in p['evidence']['model']['domains']}; p['evidence']['model']['predicates']={k:[] for k in p['evidence']['model']['predicates']}
        need(verify(canon(p),expected_claim=canon(cl))['code']=='MODEL_CHECKED'); count['vacuity_controls']+=1
        need(typed(verify,s,cert,m,canon(p))=='INVALID'); rejects['wrong_wire']+=1
        need(typed(verify,dict(s,deps=['0'*64]),cert,m)=='UNKNOWN'); rejects['unresolved_dep']+=1
    # Blown-up chains: quotient c, n=c*copies. Every copy is behavior-equivalent.
    bench=[]
    for c,copies in ((4,1),(8,1),(8,8),(16,8),(32,8),(64,4)):
        n=c*copies; o=[int(i//copies==c-1) for i in range(n)]; a=[[min(i//copies+1,c-1)*copies+(i+1)%copies for i in range(n)]]; s=scope(o,a)
        (cert,d),prod=measure(lambda:certificate(s),3)
        fast,dc=measure(lambda:direct(s)); need(fast==cert)
        ok,sv=measure(lambda:sparse(s,cert)); need(ok)
        lifted,lv=measure(lambda:lift(cert),3); need(lifted==d)
        row=dict(n=n,c=c,producer_and_oracle=prod,direct_classical=dc,sparse_check=sv,explicit_lift=lv,quotient_bytes=len(canon(cert)),full_distance_bytes=len(canon(d)),full_pairs=len(d),quotient_pairs=len(cert['rank']))
        if c<=16:
            for m in ('dense','sparse'):
                (p,cl),compile_cost=measure(lambda:packet(s,cert,m)); raw=canon(p)
                ans,t=measure(lambda:typed(verify,s,cert,m),3); need(ans in ('ACCEPT','UNKNOWN')); row[m]=dict(status=ans,compile=compile_cost,total=t,wire_bytes=len(raw))
        bench.append(row)
    print(json.dumps(dict(python=sys.version.split()[0],source_sha256=PIN,counts=count,typed_counts=typed_count,rejections=rejects,benchmark=bench),indent=2,sort_keys=True))
if __name__=='__main__': main(Path(sys.argv[1]).resolve())
