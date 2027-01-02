/* NX-01/P3 | 2027-01-02 | SYNTHETIC | ANALYTIC_PROOF_CANDIDATE + FINITE_PASS
Parent 7cf8d785a257535b5952c9f3e7e65b7e52830379; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; previous mixed-discovery blob 09bf900c23be9625223a656b62d0c450a6dea2ba.
Scope: the previous mixed-cardinality profile, given its candidate groups (not a new discovery benchmark). Source H is independently regenerated and matched exactly; each group capacity b=r-1, each variable at most one group per color (private missing endpoints of capacity 1), edge e=(u,v). Nonnegative integer deletion costs w_e. Min deletion equals total weight minus maximum weight feasible kept set K. For any nonnegative prices p_v define U(p)=sum_v b_v p_v + sum_e max(0,w_e-p_u-p_v). For any feasible K, sum_{e in K} w_e <= U(p), by separating node capacity and nonnegative edge slack. Equality holds iff positive-price vertices are saturated and every kept edge has w_e>=p_u+p_v and every omitted edge has w_e<=p_u+p_v. These are nonnegative terms of the exact gap, so necessity and sufficiency hold for fixed K,p. Existence of integral prices at optimum: root->left->right->root circulation with node caps, edge unit caps and cost -w_e. Integral optimal flow exists (integral network flow); its residual has no negative cycle, so integer shortest-path potentials pi from a new zero-cost super-source satisfy c+pi[u]-pi[v]>=0. Set p_L=max(0,pi_L-pi_root), p_R=max(0,pi_root-pi_R). Unsaturated node arcs give zero price, kept edges have both endpoint unclipped prices by their positive flows and reverse arcs; reverse edge gives w>=p_L+p_R. For omitted edge forward arc gives w<=pi_L-pi_R<=p_L+p_R. Hence all equalities above. Producer uses successive shortest augmenting paths stopping before nonnegative cost; checker independently verifies the price inequalities and exact bound. Fixed K,p certificate transports to all independent nonnegative weight changes satisfying the same edge thresholds, no reoptimization; exact rectangle for THIS price witness, not the whole optimality region of K. Source structure remains checked; no authentication or full recovery. Outside rectangle do not infer suboptimality without a new witness; explicit strict control [1,3,1] -> [2,3,2]. Maximum cardinality may not maximize retained weight even for positive weights. 
After checked structure, dual verification O(n+g) arithmetic operations, n variables and g endpoints (including private ones); source regeneration/reading additional and never omitted by this standalone checker. Producer at most n augmentations, Bellman-Ford O(n VE) arithmetic operations plus residual potential calculation. Bounded safe integer scope in code; no bit-cost or memory measurements. Classical Edmonds-Karp 1972 DOI 10.1145/321694.321699. No priority claim or speed claim over optimized classical min-cost flow. Raw H Boolean oracle uses no group or flow. New q=18 unary directed path toward terminal 17, unique zero observation at sink; distinct distances to zero distinguish every pair. Coarse control changes penultimate observation to zero, exactly one congruent pair. Width 17 impossible in full contract, identity width 18 sufficient, not a physical copy lower bound. No new OMEGA-006 provenance link; fixed Dec11 checker counts clauses, not historical canonical byte binding. No external LRAT, VeriPB, Corsa invocation or other agent. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. Source acquisition, optimized baseline, RAM, energy, I/O, bit complexity NOT MEASURED. NEXT: exact weight-stability region via residual cycles; compare fixed-price box vs optimality polyhedron, quantify fallback under held-out edits, with strong incremental classical comparator. Reproduce: node sapien-research-forge/scripts/check_nx01_weighted_cardinality_dual_transport.js.
Observed V8 execution (single coarse wall-clock; zero milliseconds can mean below resolution): {"status":"FINITE_PASS","stats":{"cases":751,"assignments":109363,"mutations":2825,"reuse":2253,"reuseAssignments":328089,"productionMs":58,"verifyMs":19,"oracleMs":45,"reuseMs":61},"path":{"q":18,"pairs":153,"valid":0,"positive":1,"traceDistinct":153,"positiveDistinct":152},"negative":{"weight":[1,3,1],"keep":[1],"delete":2,"maxCardinalityKeep":[0,2],"maxCardinalityDelete":3,"changedWeight":[2,3,2],"newOpt":3},"totalMs":381}
*/
function experiment(){
 const A=(x,m)=>{if(!x)throw Error(m)}, R=n=>Array.from({length:n},(_,i)=>i), J=JSON.stringify,sum=a=>a.reduce((s,x)=>s+x,0);
 function* choose(a,k,i=0,p=[]){if(k===0){yield p;return}for(let j=i;j<=a.length-k;j++)yield* choose(a,k-1,j+1,[...p,a[j]])}
 function root(n,H,G){
  A(Number.isInteger(n)&&n>=0&&n<=1000&&Array.isArray(H)&&Array.isArray(G),"types");
  const row=e=>Array.isArray(e)&&e.every((v,i)=>Number.isInteger(v)&&v>=0&&v<n&&(!i||v>e[i-1]));
  A(H.every(e=>row(e)&&e.length>=2),"raw rows"); const h=new Set(H.map(J)),seen=new Set,pairs=new Set,m=R(n).map(()=>[]),b=[],color=[]; A(h.size===H.length,"duplicates");
  for(const [i,g] of G.entries()){A(row(g.w)&&Number.isInteger(g.r)&&g.r>=2&&g.r<=g.w.length&&(g.c===0||g.c===1),"group");b.push(g.r-1);color.push(g.c);for(const e of choose(g.w,2)){A(!pairs.has(J(e)),"overlap");pairs.add(J(e))}for(const e of choose(g.w,g.r)){A(h.has(J(e))&&!seen.has(J(e)),"source equality");seen.add(J(e))}for(const v of g.w)m[v].push(i)}
  A(seen.size===h.size,"coverage");const E=m.map(a=>{A(a.length<=2&&(a.length!==2||color[a[0]]!==color[a[1]]),"bipartite");for(const c of [0,1])if(!a.some(i=>color[i]===c)){a.push(b.length);b.push(1);color.push(c)}return a.sort((i,j)=>color[i]-color[j])});return {b,color,E}
 }
 function weightOK(n,w){return Array.isArray(w)&&w.length===n&&w.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000)}
 function producer(n,H,G,w){
  A(weightOK(n,w),"weights");const {b,color,E}=root(n,H,G),N=b.length+2,s=N-2,t=N-1,arcs=[],add=(u,v,c,k)=>{const i=arcs.length;arcs.push({u,v,c,k},{u:v,v:u,c:-c,k:0});return i};
  b.forEach((v,i)=>color[i]===0?add(s,i,0,v):add(i,t,0,v));const ids=E.map(([u,v],i)=>add(u,v,-w[i],1));let aug=0;
  for(;;){let d=R(N).map(()=>Infinity),p=R(N).map(()=>-1);d[s]=0;for(let k=0;k<N-1;k++){let change=false;arcs.forEach((a,i)=>{if(a.k&&d[a.u]+a.c<d[a.v]){d[a.v]=d[a.u]+a.c;p[a.v]=i;change=true}});if(!change)break}
   A(!arcs.some(a=>a.k&&d[a.u]+a.c<d[a.v]),"negative cycle in SSP");if(d[t]>=0)break;let v=t,steps=0;while(v!==s){let i=p[v];A(i>=0&&++steps<=N,"path");arcs[i].k--;arcs[i^1].k++;v=arcs[i].u}A(++aug<=n,"cardinality");
  }
  const keep=R(n).filter(i=>arcs[ids[i]].k===0),p=R(N-1).map(()=>0),map=v=>v===t?s:v; // identify source and sink for variable flow
  for(let k=0;k<N-2;k++){let change=false;for(let a of arcs)if(a.k&&p[map(a.u)]+a.c<p[map(a.v)]){p[map(a.v)]=p[map(a.u)]+a.c;change=true}if(!change)break}
  A(!arcs.some(a=>a.k&&p[map(a.u)]+a.c<p[map(a.v)]),"negative circulation cycle");
  const price=b.map((_,i)=>Math.max(0,color[i]===0?p[i]-p[s]:p[s]-p[i]));
  return {G,keep,price,del:sum(w)-sum(keep.map(i=>w[i])),aug};
 }
 function verifier(n,H,w,C){try{
  A(weightOK(n,w),"weights");const {b,E}=root(n,H,C.G),K=new Set(C.keep),p=C.price;
  A(Array.isArray(C.keep)&&K.size===C.keep.length&&[...K].every(i=>Number.isInteger(i)&&i>=0&&i<n),"keep");
  A(Array.isArray(p)&&p.length===b.length&&p.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000000),"price");
  const deg=b.map(()=>0);for(const i of K)for(const v of E[i])deg[v]++;
  A(deg.every((d,i)=>d<=b[i]&&(!p[i]||d===b[i])),"capacity/complementarity");
  const threshold=E.map(([u,v])=>p[u]+p[v]);A(threshold.every((v,i)=>K.has(i)?w[i]>=v:w[i]<=v),"edge complementarity");
  const primal=sum([...K].map(i=>w[i])),dual=sum(p.map((v,i)=>v*b[i]))+sum(w.map((v,i)=>Math.max(0,v-threshold[i])));
  A(Number.isSafeInteger(dual)&&dual===primal&&C.del===sum(w)-primal&&H.every(e=>e.some(i=>!K.has(i))),"bound/source");return true
 }catch{return false}}
 function brute(n,H,w){let best=Infinity,rows=H.map(e=>sum(e.map(i=>2**i)));for(let z=0;z<2**n;z++){if(rows.some(e=>(e&z)===0))continue;let c=0;for(let i=0;i<n;i++)if(z>>i&1)c+=w[i];best=Math.min(best,c)}return best}
 function fromGraph(edges,L,Rn,caps){let G=[],H=[];for(let c of [0,1])for(let v=0;v<(c?Rn:L);v++){let w=R(edges.length).filter(i=>edges[i][c]===v),r=caps[c][v]+1;if(w.length>=r){G.push({w,r,c});H.push(...choose(w,r))}}return {G,H}}
 let stats={cases:0,assignments:0,mutations:0,reuse:0,reuseAssignments:0,productionMs:0,verifyMs:0,oracleMs:0,reuseMs:0},seen=new Set(),seed=270102;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
 function test(edges,L,Rn,caps,w){
  const n=edges.length,{G,H}=fromGraph(edges,L,Rn,caps),key=J([n,H,w]);if(seen.has(key))return;seen.add(key);
  let t=Date.now(),C=producer(n,H,G,w);stats.productionMs+=Date.now()-t;t=Date.now();A(verifier(n,H,w,C),"receipt");stats.verifyMs+=Date.now()-t;t=Date.now();A(brute(n,H,w)===C.del,"oracle");stats.oracleMs+=Date.now()-t;stats.cases++;stats.assignments+=2**n;
  for(const M of [{...C,del:C.del+1},{...C,keep:[n]},{...C,price:[-1]}]){A(!verifier(n,H,w,M),"mutated");stats.mutations++}if(H.length){A(!verifier(n,H.slice(1),w,C),"missing row");stats.mutations++}
  const {E}=root(n,H,G),K=new Set(C.keep),threshold=E.map(([u,v])=>C.price[u]+C.price[v]);
  for(let j=0;j<3;j++){const w2=threshold.map((v,i)=>K.has(i)?v+(rand()%8):rand()%(v+1)),C2={...C,del:sum(w2)-sum(C.keep.map(i=>w2[i]))};t=Date.now();A(verifier(n,H,w2,C2),"transport");stats.reuseMs+=Date.now()-t;A(brute(n,H,w2)===C2.del,"transport oracle");stats.reuse++;stats.reuseAssignments+=2**n}
 }
 for(let z=0;z<64;z++){let e=R(6).filter(i=>z>>i&1).map(i=>[i/3|0,i%3]);for(let k=0;k<12;k++)test(e,2,3,[R(2).map(()=>1+rand()%2),R(3).map(()=>1+rand()%2)],R(e.length).map(()=>rand()%11))}
 for(let k=0;k<120;k++){let e=R(16).filter(()=>rand()%100<55).slice(0,12).map(i=>[i>>2,i%4]);test(e,4,4,[R(4).map(()=>1+rand()%3),R(4).map(()=>1+rand()%3)],R(e.length).map(()=>rand()%30))}
 const ex=fromGraph([[0,0],[1,0],[1,1]],2,2,[[1,1],[1,1]]),w=[1,3,1],C=producer(3,ex.H,ex.G,w);A(C.del===2&&J(C.keep)==="[1]"&&verifier(3,ex.H,w,C),"weighted not max cardinality");const w2=[2,3,2];A(!verifier(3,ex.H,w2,{...C,del:4})&&brute(3,ex.H,w2)===3,"outside box strict");
 const q=18,st=R(q),next=i=>Math.min(i+1,q-1),o=st.map(i=>i===q-1?0:1+(i*i+3*i)%7),coarse=o.slice();coarse[q-2]=0;
 const valid=(p,o)=>st.every(i=>st.every(j=>p[i]!==p[j]||(o[i]===o[j]&&p[next(i)]===p[next(j)]))),trace=(i,o)=>st.map(()=>{let v=o[i];i=next(i);return v}).join(",");
 let path={q,pairs:0,valid:0,positive:0,traceDistinct:0,positiveDistinct:0};for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let p=st.slice();p[j]=i;path.pairs++;path.valid+=+valid(p,o);path.positive+=+valid(p,coarse);path.traceDistinct+=+(trace(i,o)!==trace(j,o));path.positiveDistinct+=+(trace(i,coarse)!==trace(j,coarse))}
 A(valid(st,o)&&path.pairs===153&&!path.valid&&path.positive===1&&path.traceDistinct===153&&path.positiveDistinct===152,"path");
 return {status:"FINITE_PASS",stats,path,negative:{weight:w,keep:C.keep,delete:C.del,maxCardinalityKeep:[0,2],maxCardinalityDelete:3,changedWeight:w2,newOpt:3}};
}
console.log(JSON.stringify(experiment(),null,2));
