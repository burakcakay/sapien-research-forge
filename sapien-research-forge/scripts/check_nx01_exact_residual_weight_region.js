/* NX-01/P3 | 2027-01-02 | SYNTHETIC | ANALYTIC DERIVATION + FINITE PASS
Parent e119bad0779bfdf09b7532f6e2c9fefde86f0746; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; previous weighted transport blob 0985f58f941f4e296b26848888baa2d2614f4790.
Scope: typed bipartite simple graph E, integer capacities b, nonnegative weights, fixed feasible kept set K. Source is the graph/capacity model, NOT a certified raw hypergraph parser; no claim of historical source binding. Identify source and sink as root in variable-flow circulation. Forward variable arc has cost -w_e if omitted, reverse has +w_e if kept; capacity residual arcs at nodes have zero cost. K is optimal iff each residual directed cycle has nonnegative total cost: any improvement decomposes into residual cycles; any simple negative cycle can be augmented one integral unit, toggling edges to a feasible strictly better K'. Thus the complete weight-stability region is the intersection of homogeneous cycle halfspaces and w>=0; a feasible potential is a compact extended certificate. Bellman-Ford from virtual super-source produces a potential or a negative cycle; the independent receiver checks clipped endpoint-price complementarity or the feasible rival directly. For interval box l<=w<=h, define w*e=l_e for kept e, h_e otherwise. For any feasible J, val_w(K)-val_w(J) >= val_w*(K)-val_w*(J), hence K optimal for all box points iff K optimal at w*. This is exact including ties and uses one query rather than all corners. In path [1,3,1], center-only K optimal; [2,5,2] remains optimal but NO old fixed price witness can transport (unsaturated outer endpoints have price zero, old center threshold <=3, new outer thresholds need sum >=4). Box [1,2] x [4,6] x [1,2] robust at [2,4,2]; [2,3,2] invalid. Classical cycle cancellation Klein 1967 and standard min-cost circulation optimality (https://courses.csail.mit.edu/6.854/21/Scribe/s10-minCostFlowAlg/s10-minCostFlowAlg.html); no priority claim.
Tests: base K selected by exhaustive feasible-mask reference, not timed optimizer. Test arbitrary reweights incl perturbations and scaling; exhaustive corner verification of interval box; same static source and exact integer arithmetic in bounded scope. Produce O(V(E+V)) arithmetic ops, verify O(VE) in this simple implementation (can precompute degrees in O(V+E)); graph acquisition, grouping, independent optimized reference, memory, energy, bit complexity and I/O NOT MEASURED. Timings coarse single V8 run, no speed superiority. q=19 unary deterministic path, 4 observations; full q-1 impossible, coarse positive exactly one merge. No physical copy claim, no OMEGA-006 original, LRAT or external Corsa; G0 OPEN G1 LOCKED NX-01 PARTIAL. NEXT: selective residual check under sparse edits vs equally indexed Bellman-Ford, with source and dependency binding. No external agents.
Observed actual V8 output: {"status":"FINITE_PASS","stats":{"models":332,"feasibleMasks":4171,"queryCases":2656,"oracleComparisons":1231448,"optimal":2258,"nonoptimal":398,"fixedReuse":1423,"extraReuse":835,"boxes":996,"boxCorners":31428,"robust":579,"nonrobust":417,"mutations":5312,"produceMs":41,"verifyMs":14,"oracleMs":33},"path":{"q":19,"pairs":171,"full":0,"coarse":1,"distinct":171},"strict":{"old":[1,3,1],"new":[2,5,2],"oldReceipt":{"p":[-1,0,-2,-1,-1]},"newReceipt":{"p":[-2,0,-4,-2,-2]},"worst":[2,4,2],"negative":[2,3,2]},"wallMs":1583}
Run: node sapien-research-forge/scripts/check_nx01_exact_residual_weight_region.js
*/
function experiment(){
 const A=(x,m)=>{if(!x)throw Error(m)}, sum=a=>a.reduce((s,x)=>s+x,0);
 const R=n=>Array.from({length:n},(_,i)=>i), has=(k,i)=>!!(k&(1<<i));
 const stats={models:0,feasibleMasks:0,queryCases:0,oracleComparisons:0,optimal:0,nonoptimal:0,fixedReuse:0,extraReuse:0,boxes:0,boxCorners:0,robust:0,nonrobust:0,mutations:0,produceMs:0,verifyMs:0,oracleMs:0};
 let seed=27010211;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const valid=(m,w,k)=>Number.isInteger(k)&&k>=0&&k<2**m.E.length&&w.length===m.E.length&&w.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000)&&m.b.every((b,v)=>m.E.reduce((s,e,i)=>s+(has(k,i)&&e.includes(v)?1:0),0)<=b);
 const val=(w,k)=>sum(w.map((x,i)=>has(k,i)?x:0));
 function feasible(m){const w=m.E.map(()=>0);return R(2**w.length).filter(k=>valid(m,w,k))}
 function residual(m,w,k){
  A(valid(m,w,k),"typed feasible K");const root=m.b.length,arcs=[],deg=m.b.map(()=>0);
  m.E.forEach(([u,v],i)=>{if(has(k,i)){deg[u]++;deg[v]++;arcs.push([v,u,w[i],i])}else arcs.push([u,v,-w[i],i])});
  m.b.forEach((b,v)=>{const [u,z]=v<m.L?[root,v]:[v,root];if(deg[v]<b)arcs.push([u,z,0,-1]);if(deg[v]>0)arcs.push([z,u,0,-1])});
  return arcs;
 }
 function produce(m,w,k){
  const e=residual(m,w,k),N=m.b.length+1,d=R(N).map(()=>0),p=R(N).map(()=>-1);let x=-1;
  for(let t=0;t<N;t++){x=-1;e.forEach(([u,v,c],i)=>{if(d[v]>d[u]+c){d[v]=d[u]+c;p[v]=i;x=v}});if(x<0)return {p:d}}
  for(let j=0;j<N;j++){A(p[x]>=0,"predecessor");x=e[p[x]][0]}
  let start=x,ids=[];do{let i=p[x];A(i>=0&&ids.length<N,"cycle");ids.push(i);x=e[i][0]}while(x!==start);
  A(sum(ids.map(i=>e[i][2]))<0,"negative cycle");let rival=k;
  for(let i of ids)if(e[i][3]>=0)rival^=1<<e[i][3];
  A(valid(m,w,rival)&&val(w,rival)>val(w,k),"cycle rival");return {rival};
 }
 // Independent receiver: use complementary price inequalities, not BF or its arc list.
 function verify(m,w,k,c){
  if(!valid(m,w,k)||!c)return false;
  if("rival" in c)return !("p" in c)&&valid(m,w,c.rival)&&val(w,c.rival)>val(w,k);
  const p=c.p;if(!Array.isArray(p)||p.length!==m.b.length+1||!p.every(Number.isSafeInteger))return false;
  const root=p[m.b.length],price=m.b.map((_,i)=>Math.max(0,i<m.L?p[i]-root:root-p[i]));
  if(!m.b.every((b,v)=>!price[v]||m.E.filter((e,i)=>has(k,i)&&e.includes(v)).length===b))return false;
  return m.E.every(([u,v],i)=>has(k,i)?w[i]>=price[u]+price[v]:w[i]<=price[u]+price[v]);
 }
 function oracle(w,k,F){stats.oracleComparisons+=F.length;return F.every(j=>val(w,j)<=val(w,k))}
 function check(m,w,k,F,old){
  let t=Date.now(),c=produce(m,w,k);stats.produceMs+=Date.now()-t;t=Date.now();A(verify(m,w,k,c),"receipt");stats.verifyMs+=Date.now()-t;t=Date.now();const ok=oracle(w,k,F);stats.oracleMs+=Date.now()-t;A(ok===("p" in c),"oracle mismatch");
  A(!verify(m,w,k,{rival:k}),"false improvement");A(!verify(m,w,k,{p:[0]}),"bad dimensions");stats.mutations+=2;
  if(ok){stats.optimal++;const fixed=verify(m,w,k,old);stats.fixedReuse+=+fixed;stats.extraReuse+=+!fixed}else stats.nonoptimal++;
  stats.queryCases++;return ok;
 }
 function test(m,w){
  const F=feasible(m);stats.feasibleMasks+=F.length;stats.models++;
  const k=F.reduce((a,b)=>val(w,b)>val(w,a)?b:a,0),old=produce(m,w,k);A("p" in old&&verify(m,w,k,old),"base");
  for(let t=0;t<8;t++){
   let w2=w.map((v,i)=>t===0?v:t===1?v*2:t===2?v+1:t===3?Math.max(0,v-1):t===4?rand(11):Math.max(0,v+rand(7)-3));check(m,w2,k,F,old);
  }
  for(let t=0;t<3;t++){
   const lo=w.map(v=>Math.max(0,v-rand(4))),hi=w.map(v=>v+rand(4)),worst=w.map((_,i)=>has(k,i)?lo[i]:hi[i]);
   const c=produce(m,worst,k);A(verify(m,worst,k,c),"box receipt");const ok="p" in c;stats.boxes++;stats.robust+=+ok;stats.nonrobust+=+!ok;
   let all=true;for(let z=0;z<2**w.length;z++){const corner=w.map((_,i)=>has(z,i)?lo[i]:hi[i]);all=oracle(corner,k,F)&&all;stats.boxCorners++}
   A(ok===all,"box mismatch");
  }
 }
 const seen=new Set();for(let mask=1;mask<64;mask++){const E=R(6).filter(i=>has(mask,i)).map(i=>[i/3|0,2+i%3]);for(let j=0;j<4;j++){const m={L:2,E,b:R(5).map(()=>1+rand(2))},w=E.map(()=>rand(11)),key=JSON.stringify([m,w]);if(!seen.has(key)){seen.add(key);test(m,w)}}}
 for(let j=0;j<80;j++){const E=R(9).filter(()=>rand(100)<65).map(i=>[i/3|0,3+i%3]);if(!E.length)continue;const m={L:3,E,b:R(6).map(()=>1+rand(2))},w=E.map(()=>rand(11)),key=JSON.stringify([m,w]);if(!seen.has(key)){seen.add(key);test(m,w)}}
 const m={L:2,E:[[0,2],[1,2],[1,3]],b:[1,1,1,1]},k=2,w=[1,3,1],w2=[2,5,2],old=produce(m,w,k),next=produce(m,w2,k);A(!verify(m,w2,k,old)&&"p" in next&&verify(m,w2,k,next),"strict extension");
 const worst=[2,4,2];A("p" in produce(m,worst,k),"robust tie boundary");A("rival" in produce(m,[2,3,2],k),"strict countermodel");
 const q=19,states=R(q),f=i=>Math.min(i+1,q-1),o=states.map(i=>i===q-1?0:1+i%3),coarse=o.slice();coarse[q-2]=0;
 const congr=(p,a)=>states.every(i=>states.every(j=>p[i]!==p[j]||(a[i]===a[j]&&p[f(i)]===p[f(j)])));
 const trace=(i,a)=>states.map(()=>{const x=a[i];i=f(i);return x}).join(",");
 let path={q,pairs:0,full:0,coarse:0,distinct:0};for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){const p=states.slice();p[j]=i;path.pairs++;path.full+=+congr(p,o);path.coarse+=+congr(p,coarse);path.distinct+=+(trace(i,o)!==trace(j,o))}
 A(path.pairs===171&&path.full===0&&path.coarse===1&&path.distinct===171&&congr(states,o),"path");
 return {status:"FINITE_PASS",stats,path,strict:{old:w,new:w2,oldReceipt:old,newReceipt:next,worst,negative:[2,3,2]}};
}
const t=Date.now(),r=experiment();r.wallMs=Date.now()-t;console.log(JSON.stringify(r,null,2));
