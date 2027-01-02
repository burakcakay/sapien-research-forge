"""NX-01/P3: fixed-topological-order DAG delta certificates (stdlib)."""
import heapq, json, random, statistics, time, tracemalloc, sys, hashlib, itertools

def need(ok):
    if not ok: raise ValueError('invalid claim or delta')

def graph(n, edges):
    out=[set() for _ in range(n)]; inc=[set() for _ in range(n)]
    for u,v in edges:
        need(0<=u<v<n); out[u].add(v); inc[v].add(u)
    return out,inc

def row(u,out,r):
    z=1<<u
    for v in out[u]: z |= r[v]
    return z

def full(out):
    r=[0]*len(out)
    for u in reversed(range(len(out))): r[u]=row(u,out,r)
    return r

def brute(out):
    r=[]
    for u in range(len(out)):
        seen={u}; todo=[u]
        while todo:
            for v in out[todo.pop()]:
                if v not in seen: seen.add(v); todo.append(v)
        r.append(sum(1<<v for v in seen))
    return r

def edit(out,inc,edits):
    # Validate the external batch before mutation; no duplicate edge edits.
    seen=set()
    for u,v,on in edits:
        need(type(u)==type(v)==int and type(on)==bool and 0<=u<v<len(out))
        need((u,v) not in seen and (v in out[u]) != on); seen.add((u,v))
    for u,v,on in edits:
        (out[u].add if on else out[u].remove)(v)
        (inc[v].add if on else inc[v].remove)(u)
    return {u for u,v,on in edits}

def produce(out,inc,old,tails):
    # Old closure trusted, graph already externally edited. No n-row copy.
    d={}; pending=set(tails); heap=[-u for u in pending]; heapq.heapify(heap); visits=0
    while heap:
        u=-heapq.heappop(heap); pending.remove(u); visits+=1
        z=1<<u
        for v in out[u]: z |= d.get(v,old[v])
        if z!=old[u]:
            d[u]=z
            for p in inc[u]-pending: pending.add(p); heapq.heappush(heap,-p)
    return d,visits

def verify(out,inc,old,tails,packet,epoch,edits):
    # Epoch + exact edits are external claim binding, not cryptographic authentication.
    need(type(packet)==dict and set(packet)=={'epoch','edits','rows'})
    need(type(packet['epoch'])==int and packet['epoch']==epoch)
    need(encode(packet['edits'])==encode([list(e) for e in edits])); d={}
    for u,z in packet['rows']:
        need(type(u)==int and type(z)==int and 0<=u<len(old) and 0<=z<1<<len(old))
        need(u not in d and z!=old[u]); d[u]=z
    boundary=set(tails)|set(d)
    for u in d: boundary.update(inc[u])
    for u in boundary:
        z=1<<u
        for v in out[u]: z |= d.get(v,old[v])
        need(z==d.get(u,old[u]))
    return d,len(boundary)

def packet(d,epoch,edits):
    return {'epoch':epoch,'edits':[list(e) for e in edits],'rows':sorted([u,z] for u,z in d.items())}

def encode(p): return json.dumps(p,separators=(',',':'))

def apply(old,d):
    for u,z in d.items(): old[u]=z

def exhaustive():
    n=5; es=[(i,j) for i in range(n) for j in range(i+1,n)]; cases=rejects=empty=rows=checks=0
    for mask in range(1<<len(es)):
        edges=[e for j,e in enumerate(es) if mask>>j&1]; out,inc=graph(n,edges); old=brute(out)
        for u,v in es:
            e=[(u,v,v not in out[u])]; tails=edit(out,inc,e); d,vis=produce(out,inc,old,tails)
            p=packet(d,mask,e); got,b=verify(out,inc,old,tails,json.loads(encode(p)),mask,e)
            ref=brute(out); need(got=={i:z for i,z in enumerate(ref) if z!=old[i]} and b==vis)
            cases+=1; rows+=len(d); checks+=b; empty+=not d
            bad=[{**p,'epoch':mask+1},{**p,'edits':[]},{**p,'rows':p['rows']+[[u,old[u]]]}]
            if d: bad.append({**p,'rows':p['rows'][1:]})
            for q in bad:
                try: verify(out,inc,old,tails,q,mask,e)
                except (ValueError,TypeError): rejects+=1
                else: raise RuntimeError('false acceptance')
            edit(out,inc,[(u,v,not e[0][2])])
    return dict(graphs=1<<len(es),single_edits=cases,empty_deltas=empty,changed_rows=rows,boundary_checks=checks,rejected_mutations=rejects)

def batch_checks():
    n=4; es=[(i,j) for i in range(n) for j in range(i+1,n)]; checks=rejects=0
    for mask in range(1<<len(es)):
        out,inc=graph(n,[e for j,e in enumerate(es) if mask>>j&1]); old=brute(out)
        for pair in itertools.combinations(es,2):
            edits=[(u,v,v not in out[u]) for u,v in pair]; tails=edit(out,inc,edits)
            d,vis=produce(out,inc,old,tails); p=packet(d,mask,edits)
            got,b=verify(out,inc,old,tails,p,mask,edits); ref=brute(out)
            need(got=={i:z for i,z in enumerate(ref) if z!=old[i]} and b==vis); checks+=1
            for u in d:
                bad={**p,'rows':[[i,z if i!=u else z^1] for i,z in p['rows']]}
                try: verify(out,inc,old,tails,bad,mask,edits)
                except ValueError: rejects+=1
                else: raise RuntimeError('false acceptance')
            edit(out,inc,[(u,v,not on) for u,v,on in edits])
    # Checking only changed rows misses a predecessor; checking only tails misses both.
    out,inc=graph(3,[(0,1)]); old=brute(out); edits=[(1,2,True)]; tails=edit(out,inc,edits)
    bad=packet({1:6},0,edits); need(row(1,out,[old[0],6,old[2]])==6)
    try: verify(out,inc,old,tails,bad,0,edits)
    except ValueError: rejects+=1
    else: raise RuntimeError('missing predecessor accepted')
    try: edit(out,inc,[(2,0,True)])
    except ValueError: rejects+=1
    else: raise RuntimeError('out-of-profile edge accepted')
    return dict(two_edge_batches=checks,rejected_mutations=rejects)

def workload(n,kind,seed):
    rng=random.Random(seed); edges=set()
    for u in range(n):
        for _ in range(3):
            v=rng.randrange(u+1,min(n,u+17)) if u+1<n else u
            if u<v and (kind!='local' or u//32==v//32): edges.add((u,v))
    state=set(edges); updates=[]
    for t in range(200):
        batch=[]
        for _ in range(1 if t%2 else 3):
            u=rng.randrange(n-1); v=rng.randrange(u+1,min(n,u+17))
            if (u,v) in {(a,b) for a,b,on in batch}: continue
            on=(u,v) not in state; batch.append((u,v,on))
            (state.add if on else state.remove)((u,v))
        queries=[(rng.randrange(n),rng.randrange(n)) for _ in range(16)]
        updates.append((batch,queries))
    return sorted(edges),updates

def auth_cost(n,edges):
    out,inc=graph(n,edges); old=full(out)
    def seal(): return hashlib.sha256(encode([sorted((u,v) for u in range(n) for v in out[u]),old]).encode()).hexdigest()
    samples=[]
    for _ in range(21):
        t=time.perf_counter_ns(); seal(); samples.append(time.perf_counter_ns()-t)
    return dict(full_snapshot_sha256_median_ns=int(statistics.median(samples)),snapshot_bytes=len(encode([edges,old])))

def run(n,edges,updates,mode):
    out,inc=graph(n,edges); old=full(out); initbytes=len(encode(old)); count=visits=changed=bytes_=0
    sums=[0]*4; answers=[]; peakrows=0
    for epoch,(e,queries) in enumerate(updates):
        t=time.perf_counter_ns(); tails=edit(out,inc,e); t0=time.perf_counter_ns(); sums[0]+=t0-t
        if mode=='full': old=full(out); visits+=n
        else:
            d,v=produce(out,inc,old,tails); visits+=v; changed+=len(d); peakrows=max(peakrows,len(d))
            if mode=='cert':
                t1=time.perf_counter_ns(); sums[1]+=t1-t0
                wire=encode(packet(d,epoch,e)); bytes_+=len(wire); p=json.loads(wire); t2=time.perf_counter_ns(); sums[2]+=t2-t1
                d,b=verify(out,inc,old,tails,p,epoch,e); count+=b
                apply(old,d); sums[3]+=time.perf_counter_ns()-t2
            else: apply(old,d)
        if mode!='cert': sums[1]+=time.perf_counter_ns()-t0
        answers.append(tuple((old[u]>>v)&1 for u,v in queries))
    return answers,dict(update_ns=sums[0],produce_apply_ns=sums[1],encode_decode_ns=sums[2],verify_apply_ns=sums[3],producer_row_visits=visits,verifier_row_visits=count,changed_rows=changed,peak_delta_rows=peakrows,certificate_bytes=bytes_,initial_closure_json_bytes=initbytes,final_closure_json_bytes=len(encode(old)))

def benchmark(n,kind):
    edges,updates=workload(n,kind,20261202+n); ref=None; report={}
    for mode in ('full','incremental','cert'):
        samples=[]; last=None
        for _ in range(3):
            t=time.perf_counter_ns(); ans,last=run(n,edges,updates,mode); samples.append(time.perf_counter_ns()-t)
            if ref is None: ref=ans
            need(ans==ref)
        tracemalloc.start(); ans,_=run(n,edges,updates,mode); _,peak=tracemalloc.get_traced_memory(); tracemalloc.stop(); need(ans==ref)
        report[mode]={**last,'total_median_ns':int(statistics.median(samples)),'peak_python_bytes':peak}
    return dict(n=n,kind=kind,batches=len(updates),query_checks=len(updates)*16,initial_edges=len(edges),modes=report,auth_probe=auth_cost(n,edges))

if __name__=='__main__':
    print(json.dumps(dict(python=sys.version.split()[0],exhaustive=exhaustive(),batch_checks=batch_checks(),benchmarks=[benchmark(n,k) for n in (128,512) for k in ('local','chain')]),indent=2))
