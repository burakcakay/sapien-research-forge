"""NX01 operational copy orbit and Corsa batches; Python stdlib; argument: extracted Corsa root."""
import itertools as I, json, hashlib, sys, time, random, statistics
from pathlib import Path
PIN={'VERIFIERS/verify.py':'3656e5bd45eb96644cf4da8830182a1d56ab1f462f70f7ef357a6b695578489b','TRUSTED_CORE/kernel.py':'affe2012b7483024fd1f1f31b0c89b74cf7845e8037dfce2ce10d019ed93f101'}
def need(b):
    if not b: raise ValueError('invalid')
def enc(x): return json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
def sha(x): return hashlib.sha256(x).hexdigest()
def canonical(rows,orbit):
    rows=tuple(sorted(set(rows)))
    if not orbit: return rows
    cols=[j for j in range(len(rows[0])) if len({r[j] for r in rows})>1]
    return min(tuple(sorted(tuple(r[j] for j in p) for r in rows)) for p in set(I.permutations(cols)))
def graph(s,orbit):
    o,a,k=s; n=len(o); need(1<=n<=8 and 1<=k<=5 and len(a)==2 and all(len(t)==n and all(type(x)==int and 0<=x<n for x in t) for t in a) and all(type(x)==int and x in (0,1) for x in o))
    states=[]; ids={}; edges=[]
    def add(r):
        r=canonical(r,orbit)
        if r not in ids: need(len(states)<50000); ids[r]=len(states); states.append(r)
        return ids[r]
    roots=[add([(i,)*k for i in range(n) if o[i]==b]) for b in sorted(set(o))]
    for rows in states:
        es=[]
        if len(rows)>1:
            for j in range(len(rows[0])):
                for t in a:
                    branches={}
                    for r in rows:
                        u=r[:j]+(t[r[j]],)+r[j+1:]; branches.setdefault(o[u[j]],[]).append(u)
                    es.append(tuple(add(branches[b]) for b in sorted(branches)))
        edges.append(es)
    return states,edges,roots
def goal(g,v,h): return [sum(v[i] for i in g[2]),max(h[i] for i in g[2])]
def solve(g):
    n=len(g[0]); v=[1]*n; h=[0]*n
    for d in range(1,n+2):
        w=[max([1]+[sum(v[j] for j in e) for e in es]) for es in g[1]]
        if w==v: return v,h
        for i in range(n):
            if w[i]!=v[i]: h[i]=d
        v=w
    raise ValueError('did not converge')
def obligations(g,v,h,target):
    n=len(g[0]); need(len(v)==len(h)==n and all(type(x)==int for x in v+h)); out=[]
    for i,es in enumerate(g[1]):
        out.append(1<=v[i]<=len(g[0][i]) and 0<=h[i]<=n and ((h[i]==0)==(v[i]==1)))
        witness=v[i]==1
        for e in es:
            q=sum(v[j] for j in e); d=1+max(h[j] for j in e)
            out.append(q<=v[i] and (q!=v[i] or h[i]<=d)); witness |= q==v[i] and h[i]==d
        out.append(witness)
    out.append(goal(g,v,h)==target); return out
def packets(s,v,h,target):
    rows=obligations(graph(s,True),v,h,target); binding=sha(enc([s,v,h,target,'operational-orbits/1']))
    for offset in range(0,len(rows),128):
        chunk=rows[offset:offset+128]; names=[f'r{i}' for i in range(len(chunk))]; domains={'Row':names}
        claim=dict(context={'semantics':'negative-free-v1','signature':{'__sorts__':domains,'__predicates__':{'Good':['Row']}}},assumptions=[],goal=['forall','Row',['pred','Good',[['bvar',0]]]])
        p=dict(protocol='OMEGA-LANG',version='0.1.1',id=sha(enc([binding,offset,len(rows)])),actor='NX01',force='QUERY',**claim,evidence={'kind':'FINITE_MODEL','model':{'domains':domains,'predicates':{'Good':[[name] for name,b in zip(names,chunk) if b]},'env':{}}},deps=[])
        yield p,claim
def typed(verify,s,v,h,target,wires=None):
    try:
        ps=list(packets(s,v,h,target)); need(wires is None or wires==[enc(p) for p,c in ps]); unknown=False
        for p,c in ps:
            raw=enc(p); r=verify(raw,expected_claim=enc(c))
            if r['code']=='UNKNOWN': unknown=True; continue
            expected=dict(code='MODEL_CHECKED',judgment='HOLDS_IN_GIVEN_MODEL',claim_binding='external_structural_match',checker_id='QLANG/Corsa/negative-free-receiver/1',checker_version=sha(enc(PIN)),wire_sha256=sha(raw),packet_sha256=sha(raw),claim_sha256=sha(enc([c['context'],c['assumptions'],c['goal']])),theory_sha256=sha(enc([c['context'],c['assumptions']])),certificate_sha256=sha(enc(p['evidence'])))
            if not all(r.get(k)==x for k,x in expected.items()): return 'INVALID'
        return 'UNKNOWN' if unknown else 'ACCEPT'
    except (ValueError,TypeError,KeyError,IndexError): return 'INVALID'
def star(n,k):
    q=n-2; return [[0]*(n-1)+[1],[[ (i+1)%q if i<q else i for i in range(n)],[n-1 if i in (0,n-1) else n-2 for i in range(n)]],k]
def main(root):
    for f,h in PIN.items(): need(sha((root/f).read_bytes())==h)
    sys.path.insert(0,str(root)); from VERIFIERS.verify import verify
    rng=random.Random(20261202); cases=[]; seen=set()
    for n in (2,3,4):
        while len([s for s in cases if len(s[0])==n])<80:
            s=[[rng.randrange(2) for _ in range(n)],[[rng.randrange(n) for _ in range(n)] for _ in range(2)],rng.randint(1,3)]
            if enc(s) not in seen: seen.add(enc(s)); cases.append(s)
    cases += [star(n,k) for n in range(4,7) for k in range(1,n-1)]
    counts=dict(models=0,ordered_states=0,orbit_states=0,typed_packets=0,rejected=0)
    for s in cases:
        a,b=graph(s,False),graph(s,True); v,h=solve(b); target=goal(b,v,h); need(target==goal(a,*solve(a))); need(all(obligations(b,v,h,target))); need(typed(verify,s,v,h,target)=='ACCEPT')
        ps=list(packets(s,v,h,target)); wires=[enc(p) for p,c in ps]; counts['typed_packets']+=len(ps); counts['models']+=1; counts['ordered_states']+=len(a[0]); counts['orbit_states']+=len(b[0]);
        for vv,hh,tt,ww in [(v,h,[target[0]+1,target[1]],None),(v,h[:-1],target,None),(v,h,target,wires[:-1]),(v,h,target,[b'{}']+wires[1:]),([v[0]+1]+v[1:],h,target,None), (v,[h[0]+1]+h[1:],target,None)]:
            need(typed(verify,s,vv,hh,tt,ww)=='INVALID'); counts['rejected']+=1
    # Raw vacuous model deliberately valid in negative-free semantics; outer exact wire binding rejects it.
    s=star(4,2); v,h=solve(graph(s,True)); target=goal(graph(s,True),v,h); ps=list(packets(s,v,h,target)); p,c=ps[0]; p['evidence']['model']={'domains':{'Row':[]},'predicates':{'Good':[]},'env':{}}
    need(verify(enc(p),expected_claim=enc(c))['code']=='MODEL_CHECKED'); need(typed(verify,s,v,h,target,[enc(p)]+[enc(q) for q,_ in ps[1:]])=='INVALID'); counts['rejected']+=1
    s=star(6,4); g=graph(s,True); v,h=solve(g); target=goal(g,v,h); wires=[enc(p) for p,c in packets(s,v,h,target)]; need(len(wires)>1)
    for bad in [wires[::-1],[wires[0]]+wires[:-1]]:
        need(typed(verify,s,v,h,target,bad)=='INVALID'); counts['rejected']+=1
    bench=[]
    def ms(f):
        vals=[]
        for _ in range(3): t=time.perf_counter_ns(); f(); vals.append((time.perf_counter_ns()-t)/1e6)
        return round(statistics.median(vals),4)
    for n,k in [(4,2),(5,3),(6,4)]:
        s=star(n,k); a,b=graph(s,False),graph(s,True); v,h=solve(b); target=goal(b,v,h); ps=list(packets(s,v,h,target)); bench.append(dict(n=n,k=k,goal=target,ordered=len(a[0]),orbit=len(b[0]),chunks=len(ps),wire_bytes=sum(len(enc(p)) for p,c in ps),ordered_ms=ms(lambda:solve(graph(s,False))),orbit_ms=ms(lambda:solve(graph(s,True))),local_ms=ms(lambda:obligations(graph(s,True),v,h,target)),typed_ms=ms(lambda:typed(verify,s,v,h,target))))
    print(json.dumps(dict(counts=counts,benchmark=bench,pins=PIN,python=sys.version.split()[0]),indent=2))
if __name__=='__main__': main(Path(sys.argv[1]).resolve())
