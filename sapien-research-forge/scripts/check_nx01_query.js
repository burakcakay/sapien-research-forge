"use strict";
// NX-01/P3 query survival; run with node scripts/check_nx01_query.js
function run() {
  "use strict";
  const assert=(v,m)=>{if(!v)throw Error(m||"assertion failed")};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const bytes=x=>JSON.stringify(x).length; // all benchmark objects ASCII
  function universe(n, edges){
    const seen=new Set(); const adj=Array.from({length:n},()=>[]);
    edges.forEach(([u,v],i)=>{assert(Number.isInteger(u)&&Number.isInteger(v)&&u>=0&&u<n&&v>=0&&v<n&&u!==v&&!seen.has(u*n+v),"bad universe");seen.add(u*n+v);adj[u].push(i)});
    return {n,edges,adj};
  }
  function search(U, present, s, t){
    const pred=Array(U.n).fill(-1);pred[s]=-2; const queue=[s];
    for(let i=0;i<queue.length;i++)for(const e of U.adj[queue[i]])if(present[e]){const v=U.edges[e][1];if(pred[v]===-1){pred[v]=e;queue.push(v)}}
    if(pred[t]===-1)return {yes:false,cut:pred.map(x=>x!==-1)};
    const path=[]; for(let v=t;v!==s;){const e=pred[v];path.push(e);v=U.edges[e][0]}return {yes:true,path:path.reverse()};
  }
  const cutEdges=(U,cut)=>U.edges.flatMap(([u,v],i)=>cut[u]&&!cut[v]?[i]:[]);
  function flowCert(U,g,s,t){
    // Each original arc has its own reverse residual arc, including antiparallel edges.
    const adj=Array.from({length:U.n},()=>[]),dest=[],cap=[];
    U.edges.forEach(([u,v],i)=>{adj[u].push(2*i);adj[v].push(2*i+1);dest.push(v,u);cap.push(g[i]?1:0,0)});
    let r=0,p;
    while(true){
      p=Array(U.n).fill(-1);p[s]=-2;const q=[s];
      for(let i=0;i<q.length;i++)for(const a of adj[q[i]])if(cap[a]>0&&p[dest[a]]===-1){p[dest[a]]=a;q.push(dest[a])}
      if(p[t]===-1)break;
      for(let v=t;v!==s;){const a=p[v];cap[a]--;cap[a^1]++;v=dest[a^1]}r++;
    }
    const cut=p.map(x=>x!==-1);
    const used=g.map((b,i)=>b&&cap[2*i]===0);
    const paths=[];for(let k=0;k<r;k++){const q=search(U,used,s,t);assert(q.yes,"flow decomposition");paths.push(q.path);for(const e of q.path)used[e]=false}
    return {s,t,yes:true,r,paths,cut};
  }
  function produce(U,g,s,t){
    const q=search(U,g,s,t);if(q.yes)return flowCert(U,g,s,t);
    const d=Array(U.n).fill(U.n),parent=Array(U.n).fill(-1),done=Array(U.n).fill(false);d[s]=0;
    // Nonnegative 0/1 shortest path with a dense Dijkstra frontier (simple reference implementation).
    for(let k=0;k<U.n;k++){
      let u=-1;for(let i=0;i<U.n;i++)if(!done[i]&&(u===-1||d[i]<d[u]))u=i;
      if(u===-1||d[u]===U.n)break;done[u]=true;
      for(const e of U.adj[u]){const v=U.edges[e][1],nd=d[u]+(g[e]?0:1);if(nd<d[v]){d[v]=nd;parent[v]=e}}
    }
    if(d[t]===U.n)return {s,t,yes:false,r:null,cut:d.map(x=>x<U.n)};
    const path=[];for(let v=t;v!==s;){const e=parent[v];assert(e>=0,"shortest path");path.push(e);v=U.edges[e][0]}
    return {s,t,yes:false,r:d[t],labels:d,path:path.reverse()};
  }
  function compile(U,c){
    if(c.yes)return c.paths.map(x=>x.slice());
    if(c.r===null)return [[]];
    const guards=Array.from({length:c.r},()=>[]);
    U.edges.forEach(([u,v],e)=>{if(c.labels[v]===c.labels[u]+1&&c.labels[u]<c.r)guards[c.labels[u]].push(e)});
    return guards;
  }
  function verify(U,g,s,t,c){
    try{
      assert(c&&c.s===s&&c.t===t&&s!==t&&s>=0&&t>=0&&s<U.n&&t<U.n&&typeof c.yes==="boolean","external pair");
      const pathCheck=(p,requirePresent)=>{
        assert(Array.isArray(p)&&p.length>0&&p.length<U.n,"path length");let v=s,w=0;const vs=new Set([s]);
        for(const e of p){assert(Number.isInteger(e)&&e>=0&&e<U.edges.length&&U.edges[e][0]===v,"path edge");v=U.edges[e][1];assert(!vs.has(v),"path cycle");vs.add(v);if(!g[e])w++}
        assert(v===t&&(!requirePresent||w===0),"path endpoint/presence");return w;
      };
      const cutCheck=cut=>{assert(Array.isArray(cut)&&cut.length===U.n&&cut.every(x=>typeof x==="boolean")&&cut[s]&&!cut[t],"cut");return cutEdges(U,cut)};
      if(c.yes){
        assert(Number.isInteger(c.r)&&c.r>0&&Array.isArray(c.paths)&&c.paths.length===c.r,"flow count");
        const used=new Set();for(const p of c.paths){pathCheck(p,true);for(const e of p){assert(!used.has(e),"shared edge");used.add(e)}}
        assert(cutCheck(c.cut).filter(e=>g[e]).length===c.r,"upper cut");
      }else if(c.r===null){
        assert(cutCheck(c.cut).length===0,"universe cut");
      }else{
        assert(Number.isInteger(c.r)&&c.r>0&&c.r<U.n&&Array.isArray(c.labels)&&c.labels.length===U.n&&c.labels.every(x=>Number.isInteger(x)&&x>=0&&x<=U.n)&&c.labels[s]===0&&c.labels[t]===c.r,"labels");
        U.edges.forEach(([u,v],e)=>assert(c.labels[v]<=c.labels[u]+(g[e]?0:1),"distance inequality"));
        assert(pathCheck(c.path,false)===c.r,"upper path");
      }
      const guards=compile(U,c);assert(guards.length>0,"empty guard family");
      // Independently check the negative guards' absence and pairwise disjointness.
      if(!c.yes&&c.r!==null){const used=new Set();for(const guard of guards){assert(guard.length>0,"empty finite layer");for(const e of guard){assert(!g[e]&&!used.has(e),"bad negative guard");used.add(e)}}}
      return guards;
    }catch(e){return null}
  }
  function survives(guards,bad){return guards.some(p=>p.every(e=>!bad.has(e)))}
  function fullOracle(U,g){
    const R=Array.from({length:U.n},(_,i)=>Array.from({length:U.n},(_,j)=>i===j));
    U.edges.forEach(([u,v],i)=>{if(g[i])R[u][v]=true});for(let k=0;k<U.n;k++)for(let i=0;i<U.n;i++)for(let j=0;j<U.n;j++)R[i][j]=R[i][j]||(R[i][k]&&R[k][j]);return R;
  }
  const clone=x=>JSON.parse(JSON.stringify(x));
  function exhaustive(n,forward){
    const edges=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&(!forward||i<j))edges.push([i,j]);
    const U=universe(n,edges),N=1<<edges.length,graphs=Array.from({length:N},(_,m)=>edges.map((_,i)=>!!(m&(1<<i)))),R=graphs.map(g=>fullOracle(U,g));
    const counts={n,forward,graphs:N,certificates:0,finite_radii:0,infinite_radii:0,edit_checks:0,rejected_mutations:0,guard_survivals:0,radius_survivals:0,extra_guard_survivals:0,guard_failure_but_answer_unchanged:0,radius_histogram:{}};
    for(let i=0;i<N;i++)for(let s=0;s<n;s++)for(let t=0;t<n;t++)if(s!==t){
      const g=graphs[i],c=produce(U,g,s,t),guards=verify(U,g,s,t,c);assert(guards&&c.yes===R[i][s][t],"initial");
      counts.certificates++;counts[c.r===null?"infinite_radii":"finite_radii"]++;const key=(c.yes?"positive:":"negative:")+String(c.r);counts.radius_histogram[key]=(counts.radius_histogram[key]||0)+1;
      let exact=Infinity;
      for(let j=0;j<N;j++){
        const h=graphs[j],bad=new Set();let edits=0;
        g.forEach((b,e)=>{if(b!==h[e]){edits++;if(b===c.yes)bad.add(e)}});
        const changed=R[j][s][t]!==c.yes;if(changed)exact=Math.min(exact,edits);
        const radiusSafe=c.r===null||bad.size<c.r,guardSafe=survives(guards,bad);
        assert(!radiusSafe||guardSafe,"radius must imply guard");assert(!guardSafe||!changed,"invalid reuse");
        counts.edit_checks++;if(radiusSafe)counts.radius_survivals++;if(guardSafe)counts.guard_survivals++;if(guardSafe&&!radiusSafe)counts.extra_guard_survivals++;if(!guardSafe&&!changed)counts.guard_failure_but_answer_unchanged++;
      }
      assert(c.r===null?exact===Infinity:exact===c.r,"wrong exact radius");
      const mutations=[];
      const wrongPair=clone(c);wrongPair.t=s;mutations.push(wrongPair);
      const wrongR=clone(c);wrongR.r=c.r===null?1:c.r+1;mutations.push(wrongR);
      const wrongYes=clone(c);wrongYes.yes=!c.yes;mutations.push(wrongYes);
      if(c.yes){const q=clone(c);q.paths.pop();mutations.push(q);const z=clone(c);z.cut[t]=true;mutations.push(z)}
      else if(c.r===null){const q=clone(c);q.cut[t]=true;mutations.push(q)}
      else{const q=clone(c);q.labels[t]=0;mutations.push(q);const z=clone(c);z.path=[];mutations.push(z)}
      for(const bad of mutations){assert(verify(U,g,s,t,bad)===null,"accepted mutation");counts.rejected_mutations++}
    }return counts;
  }
  function workload(kind){
    const n=64,edges=[],g=[],queries=[];const add=(u,v,b)=>{edges.push([u,v]);g.push(b)};
    let seed=20261202+(kind==="random"?1:0);
    const rand=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m};
    if(kind==="structured"){
      for(let j=0;j<8;j++){const b=j*8;
        if(j<4){for(let i=1;i<=6;i++){add(b,b+i,true);add(b+i,b+7,true)}queries.push([b,b+7],[b+1,b+7]);}
        else{for(let i=0;i<7;i++)add(b+i,b+i+1,i%2===0);queries.push([b,b+7],[b,b+4]);}
      }
    }else{
      for(let i=0;i<n;i++)for(let j=i+1;j<Math.min(n,i+7);j++)if(rand(3)!==0)add(i,j,rand(3)!==0);
      for(let i=0;i<16;i++){const s=rand(n-10);queries.push([s,s+1+rand(n-s-1)])}
    }
    const U=universe(n,edges),variants=[];
    for(let i=0;i<128;i++){
      const h=g.slice(),chosen=new Set(),k=1+rand(Math.min(12,edges.length));
      while(chosen.size<k)chosen.add(rand(edges.length));
      const ins=new Set(),del=new Set();for(const e of chosen){h[e]=!h[e];(h[e]?ins:del).add(e)}
      variants.push({h,ins,del});
    }
    const expected=variants.map(v=>queries.map(([s,t])=>fullOracle(U,v.h)[s][t])); // outside timings; independent all-pairs oracle
    function replay(mode){
      const t0=Date.now();let cache=[],certbytes=0,buildms=0,encms=0,verms=0;
      if(mode!=="fresh"){
        for(const [s,t] of queries){
          if(mode==="single"){const q=search(U,g,s,t);cache.push({yes:q.yes,guards:[q.yes?q.path:cutEdges(U,q.cut)]})}
          else{
            const a=Date.now(),c=produce(U,g,s,t);buildms+=Date.now()-a;
            if(mode==="certified"){const b=Date.now(),str=JSON.stringify(c),d=JSON.parse(str);encms+=Date.now()-b;certbytes+=str.length;const z=Date.now(),guards=verify(U,g,s,t,d);verms+=Date.now()-z;assert(guards,"benchmark certificate");cache.push({yes:d.yes,guards})}
            else cache.push({yes:c.yes,guards:compile(U,c)});
          }
        }
      }
      const afterBuild=Date.now();let fallbacks=0,reused=0;
      for(let i=0;i<variants.length;i++)for(let j=0;j<queries.length;j++){
        const v=variants[i],[s,t]=queries[j],c=cache[j];let yes;
        if(c&&survives(c.guards,c.yes?v.del:v.ins)){yes=c.yes;reused++}
        else{yes=search(U,v.h,s,t).yes;fallbacks++}
        assert(yes===expected[i][j],"workload result");
      }
      const end=Date.now();
      return {total_ms:end-t0,setup_ms:afterBuild-t0,query_ms:end-afterBuild,producer_ms:buildms,codec_ms:encms,verifier_ms:verms,fallbacks,reused,certificate_bytes:certbytes,cache_bytes:bytes(cache)};
    }
    const modes=["fresh","single","robust_direct","certified"];const rows={};
    for(const mode of modes){replay(mode);const runs=Array.from({length:7},()=>replay(mode));const median=k=>runs.map(x=>x[k]).sort((a,b)=>a-b)[3];rows[mode]=Object.fromEntries(Object.keys(runs[0]).map(k=>[k,median(k)]));rows[mode].raw_total_ms=runs.map(x=>x.total_ms)}
    assert(rows.robust_direct.fallbacks===rows.certified.fallbacks,"equal guard rights");
    return {kind,n,allowed_edges:edges.length,base_edges:g.filter(Boolean).length,query_pairs:queries.length,variants:variants.length,events:variants.length*queries.length,rows};
  }
  const tests=[exhaustive(4,true),exhaustive(3,false)];
  // Explicit strictness: one old path broken but alternate remains; guard failure is not a negative answer.
  const U=universe(4,[[0,1],[1,3],[0,2],[2,3],[0,3]]),g=[true,true,true,true,false],c=produce(U,g,0,3),guards=verify(U,g,0,3,c);
  assert(c.r===2&&guards&&survives(guards,new Set([0,1])),"two edits concentrated on one path");
  const g2=[false,true,false,true,true];assert(!survives(guards,new Set([0,2]))&&search(U,g2,0,3).yes,"new path after all cached guards broken");
  const w=[workload("structured"),workload("random")];
  return {date:"2026-12-02",runtime:"ECMAScript V8 isolate; Date.now millisecond timing, no process memory API",tests,explicit_examples:2,workloads:w,limits:["independent edge toggles in a fixed allowed directed universe; s!=t","trusted externally supplied snapshot, query and exact variant diffs; no persistence authentication","fallback BFS uses actual variant; fallback results are trusted baseline, not new independently certified answers","benchmarks include base cache construction, serialization/checking for certified mode, query and fallback; common universe/variants/oracle precomputed","7 measured replays after one warm-up per mode; coarse wall time, per-phase medians not additive","peak RSS, allocation, energy, disk, network, process startup, cryptographic dependency authentication NOT MEASURED"]};
}
console.log(JSON.stringify(run(),null,2));
