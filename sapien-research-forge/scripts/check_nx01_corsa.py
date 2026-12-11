"""NX-01: local shortest-word certificates via the real Corsa 0.2.133 receiver.
Run: python check_nx01_corsa.py /path/to/extracted/Q-LANG-Corsa-0.2.133
No source code from Corsa is redistributed. Synthetic fixtures only.
"""
import hashlib, itertools as it, json, sys, time
from collections import deque, Counter
from pathlib import Path
from copy import deepcopy

PIN = {'VERIFIERS/verify.py':'3656e5bd45eb96644cf4da8830182a1d56ab1f462f70f7ef357a6b695578489b',
       'TRUSTED_CORE/kernel.py':'affe2012b7483024fd1f1f31b0c89b74cf7845e8037dfce2ce10d019ed93f101'}
def require(ok, msg):
    if not ok: raise ValueError(msg)
def sha(b): return hashlib.sha256(b).hexdigest()
def canon(x): return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
def pairs(n): return list(it.combinations_with_replacement(range(n),2))
def pair(i,j): return (min(i,j),max(i,j))
def p(name,*args): return ['pred',name,[['bvar',i] for i in args]]
def both(a,b): return ['and',a,b]
def imp(a,b): return ['imp',a,b]
def neg(a): return ['not',a]
# All quantifiers are over the exact unordered-pair carrier constructed locally.
GOAL=['forall','Pair',both(
    imp(p('E',0),both(p('Same',0),['forall','Pair',imp(p('Edge',1,0),p('E',0))])),
    imp(neg(p('E',0)),both(['iff',p('Zero',0),neg(p('Same',0))],both(
        imp(p('Same',0),['exists','Pair',p('Tight',1,0)]),
        ['forall','Pair',neg(p('Short',1,0))]))))]

def graph(obs,actions):
    n=len(obs); ps=pairs(n); idx={v:i for i,v in enumerate(ps)}
    nxt=[sorted({idx[pair(a[i],a[j])] for a in actions}) for i,j in ps]
    same=[obs[i]==obs[j] for i,j in ps]
    return ps,nxt,same

def producer(obs,actions):
    ps,nxt,same=graph(obs,actions); pred=[[] for _ in ps]; d=[None if b else 0 for b in same]
    for i,ns in enumerate(nxt):
        for j in ns: pred[j].append(i)
    q=deque(i for i,x in enumerate(d) if x==0)
    while q:
        j=q.popleft()
        for i in pred[j]:
            if d[i] is None: d[i]=d[j]+1; q.append(i)
    return d

def oracle(obs,actions):
    # Moore refinement, independent of reverse pair BFS. First split depth is exact.
    n=len(obs); ps=pairs(n); d=[None]*len(ps); labels=list(obs)
    for k in range(n):
        for t,(i,j) in enumerate(ps):
            if d[t] is None and labels[i]!=labels[j]: d[t]=k
        keys=[(labels[i],*(labels[a[i]] for a in actions)) for i in range(n)]
        dic={x:i for i,x in enumerate(dict.fromkeys(keys))}; new=[dic[x] for x in keys]
        if len(set(new))==len(set(labels)): break
        labels=new
    return d

def packet(scope,rank):
    require(type(scope) is dict and set(scope)=={'profile','obs','actions','partition','deps'},'scope fields')
    require(scope['profile']=='NX01/finite-shortest-word/1','profile')
    require(scope['deps']==[],'dependencies unsupported')
    obs,actions,part=scope['obs'],scope['actions'],scope['partition']; n=len(obs)
    require(type(obs) is list and 1<=n<=8 and all(type(x) is int and x>=0 for x in obs),'observations')
    require(type(actions) is list and len(actions)<=3 and all(type(a) is list and len(a)==n and all(type(x) is int and 0<=x<n for x in a) for a in actions),'actions')
    require(type(part) is list and len(part)==n and all(type(x) is int and 0<=x<n for x in part),'partition')
    ps,nxt,same=graph(obs,actions); names=[f'p{i}' for i in range(len(ps))]
    eq=[part[i]==part[j] for i,j in ps]
    require(type(rank) is list and len(rank)==len(ps),'rank length')
    require(all((r is None and e) or (not e and type(r) is int and 0<=r<n) for r,e in zip(rank,eq)),'rank/partition mismatch')
    rel={k:[] for k in ('E','Same','Zero','Edge','Tight','Short')}
    for i,ns in enumerate(nxt):
        for k,b in [('E',eq[i]),('Same',same[i]),('Zero',rank[i]==0)]:
            if b: rel[k].append([names[i]])
        for j in ns:
            row=[names[i],names[j]]; rel['Edge'].append(row)
            if rank[i] is not None and rank[j] is not None:
                if rank[i]==rank[j]+1: rel['Tight'].append(row)
                if rank[i]>rank[j]+1: rel['Short'].append(row)
    context={'semantics':'negative-free-v1','signature':{'__sorts__':{'Pair':names},'__predicates__':{k:['Pair']*(1 if k in ('E','Same','Zero') else 2) for k in rel}}}
    claim={'context':context,'assumptions':[],'goal':GOAL}
    model={'domains':{'Pair':names},'predicates':rel,'env':{}}
    return dict(protocol='OMEGA-LANG',version='0.1.1',id=sha(canon(scope)),actor='NX01',force='QUERY',**claim,evidence={'kind':'FINITE_MODEL','model':model},deps=[]),claim

def receive(verify,scope,rank,wire=None):
    # Build from the external scope; never let supplied model/claim bytes replace it.
    try:
        obj,claim=packet(scope,rank); raw=canon(obj)
        if wire is not None: require(type(wire) is bytes and wire==raw,'external model/wire mismatch')
        r=verify(raw,expected_claim=canon(claim))
        ok=(r['code']=='MODEL_CHECKED' and r['judgment']=='HOLDS_IN_GIVEN_MODEL' and r.get('claim_binding')=='external_structural_match')
        return ('ACCEPT' if ok else r['code']),r
    except (ValueError,TypeError,KeyError,IndexError): return 'INVALID',{}

def scope_from(obs,actions,d):
    ps=pairs(len(obs)); lookup=dict(zip(ps,d)); part=[min(j for j in range(len(obs)) if lookup[pair(i,j)] is None) for i in range(len(obs))]
    return dict(profile='NX01/finite-shortest-word/1',obs=obs,actions=actions,partition=part,deps=[])

def cases():
    # Every nonempty relation definable by unary/binary clauses, n<=3.
    for n in range(1,4):
        N=1<<n; supports=[(i,) for i in range(n)]+list(it.combinations(range(n),2))
        def proj(x,s): return tuple((x>>i)&1 for i in s)
        for mask in range(1,1<<N):
            S={x for x in range(N) if mask>>x&1}; projs=[{proj(x,s) for x in S} for s in supports]
            if {x for x in range(N) if all(proj(x,s) in R for s,R in zip(supports,projs))}!=S: continue
            yield 'PNP',[int(x in S) for x in range(N)],[[x^(1<<i) for x in range(N)] for i in range(n)]
    # All labelled binary-sensor two-action machines up to three states.
    for n in range(1,4):
        for obs in it.product(range(2),repeat=n):
            for a,b in it.product(it.product(range(n),repeat=n),repeat=2): yield 'OOG',list(obs),[list(a),list(b)]
    # All binary cyclic observation words of lengths 1..8.
    for n in range(1,9):
        for obs in it.product(range(2),repeat=n): yield 'CHRONON',list(obs),[[(i+1)%n for i in range(n)]]

def main(root):
    for name,h in PIN.items(): require(sha((root/name).read_bytes())==h,'source pin mismatch')
    sys.path.insert(0,str(root)); from VERIFIERS.verify import verify
    counts=Counter(); timing=Counter(); bytes_total=0; max_bytes=0; rejected=Counter(); samples={}
    for lane,obs,acts in cases():
        t=time.perf_counter_ns(); d=producer(obs,acts); timing['producer_ns']+=time.perf_counter_ns()-t
        t=time.perf_counter_ns(); ref=oracle(obs,acts); timing['moore_ns']+=time.perf_counter_ns()-t
        require(d==ref,'oracle disagreement'); scope=scope_from(obs,acts,d)
        t=time.perf_counter_ns(); obj,claim=packet(scope,d); raw=canon(obj); timing['compile_encode_ns']+=time.perf_counter_ns()-t
        t=time.perf_counter_ns(); r=verify(raw,expected_claim=canon(claim)); timing['receiver_ns']+=time.perf_counter_ns()-t
        require(r['code']=='MODEL_CHECKED' and r['judgment']=='HOLDS_IN_GIVEN_MODEL','Corsa rejection: '+str(r.get('reason')))
        counts[lane]+=1; counts['pair_distances']+=len(d); bytes_total+=len(raw); max_bytes=max(max_bytes,len(raw))
        if lane not in samples and any(x is not None and x>0 for x in d): samples[lane]=(scope,d)
        # Every nonzero finite label is tested one unit too high (one mutation per case).
        i=next((i for i,x in enumerate(d) if x is not None and 0<x<len(obs)-1),None)
        if i is not None:
            bad=d[:]; bad[i]+=1; require(receive(verify,scope,bad)[0]!='ACCEPT','inflated distance accepted'); rejected['inflated_rank']+=1
    for scope,d in samples.values():
        obj,claim=packet(scope,d); raw=canon(obj)
        require(receive(verify,scope,d,raw)[0]=='ACCEPT','wire accept')
        # Same expected claim, substituted empty actual domain: legal negative-free model,
        # not a statement about the external model. The bridge must reject it.
        empty=deepcopy(obj); empty['evidence']['model']['domains']['Pair']=[]
        for k in empty['evidence']['model']['predicates']: empty['evidence']['model']['predicates'][k]=[]
        fake=verify(canon(empty),expected_claim=canon(claim)); require(fake['code']=='MODEL_CHECKED','expected vacuity control')
        counts['raw_model_substitution_controls']+=1
        require(receive(verify,scope,d,canon(empty))[0]=='INVALID','substituted model accepted'); rejected['model_substitution']+=1
        wrong=deepcopy(claim); wrong['goal']=['top']; require(verify(raw,expected_claim=canon(wrong))['code']=='INVALID','external goal swap'); rejected['goal_swap']+=1
        dep=deepcopy(obj); dep['deps']=['0'*64]; require(verify(canon(dep),expected_claim=canon(claim))['code']=='UNKNOWN','dependency fail-open'); rejected['unresolved_dep']+=1
        dep_scope=deepcopy(scope); dep_scope['deps']=['0'*64]; require(receive(verify,dep_scope,d)[0]=='INVALID','scope dependency accepted'); rejected['scope_dependency']+=1
        # The outer bridge's raw packet is canonical, whereas the core accepts formatting variants.
        require(receive(verify,scope,d,b' '+raw)[0]=='INVALID','noncanonical wrapper wire accepted'); rejected['wire_variant']+=1
        duplicate=raw.replace(b'"actor":"NX01"',b'"actor":"NX01","actor":"NX01"',1)
        require(verify(duplicate,expected_claim=canon(claim))['code']=='INVALID','duplicate key accepted'); rejected['duplicate_key']+=1
        bad=deepcopy(obj); bad['actor']='e\u0301'; require(verify(canon(bad),expected_claim=canon(claim))['code']=='INVALID','non-NFC accepted'); rejected['non_nfc']+=1
        require(verify(raw,steps=0,expected_claim=canon(claim))['code']=='UNKNOWN','budget fail-open'); rejected['zero_budget']+=1
        # Merged partition claims (ranks chosen to match that partition) must fail.
        merged=deepcopy(scope); merged['partition']=[0]*len(scope['obs']); require(receive(verify,merged,[None]*len(d))[0]!='ACCEPT','false merge'); rejected['false_merge']+=1
        # Overrefinement with all distinct states and invented finite labels, if applicable.
        if any(x is None for (i,j),x in zip(pairs(len(scope['obs'])),d) if i!=j):
            split=deepcopy(scope); split['partition']=list(range(len(scope['obs']))); dd=[None if i==j else (1 if x is None else x) for (i,j),x in zip(pairs(len(scope['obs'])),d)]
            require(receive(verify,split,dd)[0]!='ACCEPT','false split'); rejected['false_split']+=1
    # A constant sensor cannot distinguish even on a cyclic model.
    scope=dict(profile='NX01/finite-shortest-word/1',obs=[0,0],actions=[[1,0]],partition=[0,1],deps=[])
    require(receive(verify,scope,[None,1,None])[0]!='ACCEPT','false split accepted'); rejected['false_split']+=1
    # A descending witness proves only an upper bound; shorter edges must also be checked.
    obs=[0,0,0,1]; acts=[[1,2,3,3],[0,3,3,3]]; d=producer(obs,acts); s=scope_from(obs,acts,d)
    i=pairs(4).index((0,1)); require(d[i]==1,'shortcut fixture'); bad=d[:]; bad[i]=2
    require(receive(verify,s,bad)[0]!='ACCEPT','nonminimal witness accepted'); rejected['shortcut_rank']+=1
    obj,claim=packet(s,bad)
    def weaken(x):
        if x==['forall','Pair',neg(p('Short',1,0))]: return ['top']
        return [weaken(y) for y in x] if type(x) is list else x
    obj['goal']=weaken(GOAL); claim['goal']=obj['goal']
    require(verify(canon(obj),expected_claim=canon(claim))['code']=='MODEL_CHECKED','shortcut negative control')
    counts['weak_upper_only_control']+=1
    # Tight worst-case distinguishing length n-2 under free initial read.
    for n in range(2,9):
        obs=[0]*(n-1)+[1]; a=[min(i+1,n-1) for i in range(n)]; d=producer(obs,[a]); require(max(x for x in d if x is not None)==n-2,'tight chain')
        s=scope_from(obs,[a],d); require(receive(verify,s,d)[0]=='ACCEPT','chain rejected'); counts['tight_chains']+=1
    print(json.dumps({'source_sha256':PIN,'python':sys.version.split()[0],'counts':dict(counts),'rejections':dict(rejected),'timing_ns':dict(timing),'packet_bytes_total':bytes_total,'max_packet_bytes':max_bytes,'limits':'synthetic finite models; no formal proof or G0 closure; timings single-pass sums; peak RSS/energy/authentication not measured'},indent=2,sort_keys=True))

if __name__=='__main__': main(Path(sys.argv[1]).resolve())
