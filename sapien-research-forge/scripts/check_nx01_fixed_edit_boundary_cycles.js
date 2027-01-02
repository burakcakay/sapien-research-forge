/* NX-01/P3 2027-01-02 | SYNTHETIC | ANALYTIC PROOF + FINITE PASS (not formal).
Parent 96ab75cb4dcd782348e7adc12c7508a10d3b6b17; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; prior source blob 6083d4d602261d6e2b012a19f777993c70ab5c64.
Fixed residual topology and a feasible old potential. Work in old reduced costs, all originally nonnegative. Fix editable arc ID set I; B = E minus I, T = endpoints of I. Compute exact B-shortest distances D(t,s), infinity for unreachable. Q(w) on T contains each finite directed distance between distinct terminals and each edited arc with its current reduced weight (parallel arcs allowed).
Theorem: G(w) has a negative cycle iff Q(w) does. Any negative cycle must use an edited arc since B nonnegative; split into edited arcs and intervening B paths, replace each path by its shortest distance (zero for same endpoint). The resulting negative closed walk contains a negative cycle. Conversely expand each finite distance into an actual B path; a negative closed walk in G contains a negative cycle. Thus fixed-K optimality in the preceding bipartite residual construction is equivalent, including ties. No guarantee if editable IDs/topology/backbone changes. Counterexample to individual safety composition: 2-cycle old (1,1), either change to -1 individually yields zero cycle; both changes yield -2.
Distance receipt: d_s(s)=0, nonnegative finite labels or infinity; all B arc inequalities, every finite vertex reachable by tight arcs from s. Inequalities imply labels <= path weights, tight path implies attainability, including unreachable completeness. Verify once on trusted immutable source. For Q potential p<=0 from zero-initialized BF, lift p'(v)=min(0,min_s[p(s)+D(s,v)]). On terminal t this equals p(t) by Q inequalities and self distance zero; all B arc inequalities hold by distance recurrence plus nonnegative weights. Edited arc inequalities hold at terminals. Negative Q cycle is a source-dependent countercertificate; expansion is proved but not separately implemented. Query verifier checks a full compressed potential or negative cycle against Q built from trusted cache. Source identity is fixed in-process; no persistent hash/authentication or untrusted edit feed. No general lossless recovery. 
Costs: dense Dijkstra implementation O(|T|(n^2+m)) preprocessing, row verification O(|T|(n+m)), storage O(|T|n), Q construction O(|T|^2+|I|), BF O(|T|(|T|^2+|I|)), positive receipt check O(|T|^2+|I|). Can use sparse heap Dijkstra instead; no such optimized baseline measured. Same full and Q BF initialized at old reduced potential zero; full also receives same fixed graph and edits. Timing excludes Q construction/full copy, lift, source acquisition and cache authentication; operation counts exclude these separately. Not an end-to-end or strongest classical comparison. Ramalingam et al. 1999 doi:10.1007/PL00009261 already give efficient incremental difference-constraint algorithms; no novelty priority claim. q=20 unary path, full q-1 impossible, coarse positive one merge; finite observation horizon 17 vs 18 yields 19 vs 20 distinct traces; not physical copy cost.
Actual V8 execution: {"status":"FINITE_PASS","stats":{"models":112,"queries":1920,"positive":1299,"negative":621,"rowMutations":112,"fullScans":1093072,"quotientScans":141194,"preScans":33741,"preSelections":630269,"fullVerifyEdges":235420,"quotientVerifyEdges":48068,"oracleComparisons":56688,"quotientEdges":54948,"fullEdges":247584},"large":{"models":12,"queries":720,"positive":701,"negative":19,"rowMutations":12,"fullScans":1017920,"quotientScans":99201,"preScans":30280,"preSelections":614400,"fullVerifyEdges":224402,"quotientVerifyEdges":41260,"oracleComparisons":0,"quotientEdges":42360,"fullEdges":230400},"control":[true,true,false],"path":{"q":20,"pairs":190,"fullPass":0,"coarsePass":1,"width17":19,"width18":20},"timings":{"preMs":57,"preVerifyMs":16,"fullMs":225,"qMs":35,"fullVerifyMs":45,"qVerifyMs":14,"wallMs":572}}
Original OMEGA-006 packet unavailable; historical q-ary count source read, no canonical historical CNF bytes, no LRAT or external Corsa. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. NEXT: compare against affected-set incremental difference constraints with equal precomputation, measure full costs and cache invalidation under changing edit sets. No external agents.
Run: node sapien-research-forge/scripts/check_nx01_fixed_edit_boundary_cycles.js
*/
function run(){
 const A=(x,m)=>{if(!x)throw Error(m)}, seq=n=>Array.from({length:n},(_,i)=>i), INF=Infinity;
 let seed=27010212;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 // fixed topology, stable arc IDs, old feasible potential has already reduced all weights to >=0
 function bf(n,E,p0=Array(n).fill(0)){
  let p=p0.slice(),pred=Array(n).fill(-1),x=-1,scans=0;
  for(let t=0;t<n;t++){x=-1;for(let i=0;i<E.length;i++){let [u,v,w]=E[i];scans++;if(p[v]>p[u]+w){p[v]=p[u]+w;pred[v]=i;x=v}}if(x<0)return {p,scans}}
  for(let i=0;i<n;i++)x=E[pred[x]][0];
  const start=x,cy=[];do{let i=pred[x];cy.push(i);x=E[i][0];A(cy.length<=n,"cycle length")}while(x!==start);return {cy:cy.reverse(),scans};
 }
 function verify(n,E,r){if(r.p)return r.p.length===n&&r.p.every(Number.isSafeInteger)&&E.every(([u,v,w])=>r.p[v]<=r.p[u]+w);if(!r.cy?.length||r.cy.some(i=>!Number.isInteger(i)||i<0||i>=E.length))return false;return r.cy.every((i,j)=>E[i][1]===E[r.cy[(j+1)%r.cy.length]][0])&&r.cy.reduce((s,i)=>s+E[i][2],0)<0}
 function prepare(n,E,I){
  A(new Set(I).size===I.length&&I.every(i=>Number.isInteger(i)&&i>=0&&i<E.length),"edit IDs");
  A(E.every(([u,v,w])=>[u,v,w].every(Number.isSafeInteger)&&u>=0&&v>=0&&u<n&&v<n&&w>=0),"typed reduced source");
  const edit=new Set(I),B=E.filter((_,i)=>!edit.has(i)),T=[...new Set(I.flatMap(i=>E[i].slice(0,2)))],idx=new Map(T.map((v,i)=>[v,i])),adj=seq(n).map(()=>[]);B.forEach(e=>adj[e[0]].push(e));
  // Dense Dijkstra intentionally simple; cost counted separately.
  let scans=0,selects=0;
  const rows=T.map(s=>{let d=Array(n).fill(INF),done=Array(n).fill(false);d[s]=0;for(let t=0;t<n;t++){let u=-1;for(let v=0;v<n;v++){selects++;if(!done[v]&&(u<0||d[v]<d[u]))u=v}if(u<0||d[u]===INF)break;done[u]=true;for(const [_,v,w] of adj[u]){scans++;d[v]=Math.min(d[v],d[u]+w)}}return d});
  const base={n,E:E.map(e=>e.slice()),I:I.slice(),B,T,idx,rows,scans,selects};return base;
 }
 // Independent row verifier: inequalities + exact tight-path reachability.
 function checkRows(C,rows){
  if(rows.length!==C.T.length)return false;
  return rows.every((d,i)=>{
   const s=C.T[i];if(d.length!==C.n||d[s]!==0||!d.every(x=>x===INF||Number.isSafeInteger(x)&&x>=0))return false;
   if(!C.B.every(([u,v,w])=>d[u]===INF||d[v]<=d[u]+w))return false;
   const adj=seq(C.n).map(()=>[]);for(const [u,v,w] of C.B)if(d[u]!==INF&&d[v]===d[u]+w)adj[u].push(v);
   const seen=new Set([s]),queue=[s];for(let j=0;j<queue.length;j++)for(const v of adj[queue[j]])if(!seen.has(v)){seen.add(v);queue.push(v)}
   return d.every((x,v)=>(x!==INF)===seen.has(v));
  });
 }
 function quotient(C,w){
  A(w.length===C.I.length&&w.every(Number.isSafeInteger),"query typed");
  const Q=[];for(let i=0;i<C.T.length;i++)for(let j=0;j<C.T.length;j++){let d=C.rows[i][C.T[j]];if(i!==j&&d!==INF)Q.push([i,j,d])}
  C.I.forEach((id,j)=>{let [u,v]=C.E[id];Q.push([C.idx.get(u),C.idx.get(v),w[j]])});return Q;
 }
 function full(C,w){let E=C.E.map(e=>e.slice());C.I.forEach((id,j)=>E[id][2]=w[j]);return E}
 function lift(C,r){
  // Only positive receipt; compressed negative cycles can be lifted by path concatenation.
  return seq(C.n).map(v=>Math.min(0,...C.T.map((_,i)=>r.p[i]+C.rows[i][v])));
 }
 const stats={models:0,queries:0,positive:0,negative:0,rowMutations:0,fullScans:0,quotientScans:0,preScans:0,preSelections:0,fullVerifyEdges:0,quotientVerifyEdges:0,oracleComparisons:0,quotientEdges:0,fullEdges:0};
 const t=Date.now();let preMs=0,preVerifyMs=0,fullMs=0,qMs=0,fullVerifyMs=0,qVerifyMs=0;
 function model(n,E,I,queries,oracle=null){
  let z=Date.now(),C=prepare(n,E,I);preMs+=Date.now()-z;z=Date.now();A(checkRows(C,C.rows),"rows");preVerifyMs+=Date.now()-z;stats.models++;stats.preScans+=C.scans;stats.preSelections+=C.selects;
  if(C.T.length){let mut=C.rows.map(r=>r.slice());mut[0][C.T[0]]=1;A(!checkRows(C,mut),"row mutation");stats.rowMutations++}
  for(const w of queries){
   const EE=full(C,w),Q=quotient(C,w);z=Date.now();let a=bf(n,EE);fullMs+=Date.now()-z;z=Date.now();let b=bf(C.T.length,Q);qMs+=Date.now()-z;
   z=Date.now();A(verify(n,EE,a),"full cert");fullVerifyMs+=Date.now()-z;z=Date.now();A(verify(C.T.length,Q,b),"quotient cert");qVerifyMs+=Date.now()-z;
   // If normalized p <= 0, lift yields exact agreement on endpoints and satisfies original arcs.
   A(!!a.p===!!b.p,"classification mismatch");if(b.p){const p=lift(C,b);A(verify(n,EE,{p}),"lift");stats.positive++}else stats.negative++;
   if(oracle){const o=oracle(w);A(o===!!b.p,"independent matching oracle")}
   stats.queries++;stats.fullScans+=a.scans;stats.quotientScans+=b.scans;stats.fullVerifyEdges+=a.p?EE.length:a.cy.length;stats.quotientVerifyEdges+=b.p?Q.length:b.cy.length;stats.fullEdges+=EE.length;stats.quotientEdges+=Q.length;
  }
 }
 // Genuine fixed-K bipartite residual networks; independent exact feasible-mask oracle.
 for(let trial=0;trial<100;trial++){
  const n=7,root=6,edges=[];for(let u=0;u<3;u++)for(let v=3;v<6;v++)if(rand(5)!==0)edges.push([u,v]);if(!edges.length)continue;
  const b=seq(6).map(()=>1+rand(2)),w=edges.map(()=>rand(9)),F=[];for(let k=0;k<2**edges.length;k++){let d=Array(6).fill(0);edges.forEach(([u,v],i)=>{if(k>>i&1){d[u]++;d[v]++}});if(d.every((x,v)=>x<=b[v]))F.push(k)}
  const val=(k,W)=>W.reduce((s,x,i)=>s+((k>>i&1)?x:0),0),K=F.reduce((k,j)=>val(j,w)>val(k,w)?j:k,0),deg=Array(6).fill(0),raw=edges.map(([u,v],i)=>{if(K>>i&1){deg[u]++;deg[v]++;return [v,u,w[i]]}return [u,v,-w[i]]});
  b.forEach((cap,v)=>{let [u,z]=v<3?[root,v]:[v,root];if(deg[v]<cap)raw.push([u,z,0]);if(deg[v]>0)raw.push([z,u,0])});
  const old=bf(n,raw);A(old.p&&verify(n,raw,old),"old optimum");
  const E=raw.map(([u,v,c])=>[u,v,c+old.p[u]-old.p[v]]),I=seq(edges.length).sort((a,b)=>a-b).filter(()=>rand(3)===0).slice(0,3);if(!I.length)I.push(0);
  const weights=seq(12).map(()=>I.map(()=>rand(13)));const queries=weights.map(z=>I.map((id,j)=>{let [u,v]=raw[id];return ((K>>id&1)?z[j]:-z[j])+old.p[u]-old.p[v]}));
  let j=0;model(n,E,I,queries,()=>{const W=w.slice();I.forEach((id,l)=>W[id]=weights[j][l]);j++;stats.oracleComparisons+=F.length;return F.every(k=>val(k,W)<=val(K,W))})
 }
 // Fixed edit boundary workload with many unchanged arcs; same initial feasible potential, fresh BF vs cached quotient BF.
 const before={...stats};for(let trial=0;trial<12;trial++){const n=80,E=[];for(let u=0;u<n;u++){E.push([u,(u+1)%n,rand(7)]);for(let j=0;j<3;j++)E.push([u,rand(n),1+rand(12)])}const I=[0,40,80,120];model(n,E,I,seq(60).map(()=>I.map(()=>rand(17)-8)))}
 const large={};for(const k of Object.keys(stats))large[k]=stats[k]-before[k];
 // Individual changes are safe, their joint effect is not: two-arc cycle, weights (1,1)->(-1,1)/(1,-1)->(-1,-1).
 const c=prepare(2,[[0,1,1],[1,0,1]],[0,1]);A(checkRows(c,c.rows),"control rows");const control=[[-1,1],[1,-1],[-1,-1]].map(w=>!!bf(c.T.length,quotient(c,w)).p);A(String(control)==="true,true,false","joint negative");
 // Independent q=20 finite path: full congruence and truncated observation horizon are distinct contracts.
 const q=20,S=seq(q),f=i=>Math.min(i+1,q-1),obs=S.map(i=>+(i===q-1)),coarse=obs.slice();coarse[q-2]=1;
 const congr=(p,o)=>S.every(i=>S.every(j=>p[i]!==p[j]||(o[i]===o[j]&&p[f(i)]===p[f(j)])));
 let fullPass=0,coarsePass=0;for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let p=S.slice();p[j]=i;fullPass+=+congr(p,obs);coarsePass+=+congr(p,coarse)}
 const width=h=>new Set(S.map(i=>seq(h+1).map(()=>{let z=obs[i];i=f(i);return z}).join(""))).size;
 A(fullPass===0&&coarsePass===1&&width(17)===19&&width(18)===20&&congr(S,obs),"path");
 return {status:"FINITE_PASS",stats,large,control,path:{q,pairs:q*(q-1)/2,fullPass,coarsePass,width17:width(17),width18:width(18)},timings:{preMs,preVerifyMs,fullMs,qMs,fullVerifyMs,qVerifyMs,wallMs:Date.now()-t}};
}
console.log(JSON.stringify(run(),null,2));
