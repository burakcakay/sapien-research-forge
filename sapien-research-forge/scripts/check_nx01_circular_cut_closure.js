/*
NX-01/P3 2026-12-29. Parent 335943f58495dc963686a2cae9636b95bea20814; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. Synthetic independent analytic derivation and finite V8 test, not formal proof or OMEGA-006 replay.
Scope: fixed cyclic order on q>=2 hidden states, deterministic noiseless binary nondestructive/resettable observations, positive state-independent read costs, identity target. No ordering discovery. Empty/full sets count as arcs. Ignore constant tests.
THEOREM: every reachable nonempty version space is a circular arc iff each test has exactly two cyclic boundaries (or is constant) and every pair of nonconstant boundary chords shares an endpoint or alternates around the circle. Proof: a single nonarc observation fails in one step. Two disjoint-endpoint nonalternating chords have cyclic boundary sequence AABB up to rotation; one joint outcome appears on two separated nonempty runs (between distinct boundary edges), so a two-step history is nonarc. Alternating endpoints produce four distinct joint outcomes on four runs; shared endpoints give <=3 runs with distinct joint outcomes (identical chord gives two). Thus all pair outcome intersections are arcs. For any nonconstant first observation outcome J, every other outcome intersected with J is a linear subinterval of the proper arc J (an arc contained in J cannot wrap across its missing complement). Intersections of linear intervals are intervals. Constant observations add nothing. This proves both directions.
LINEAR ENDPOINT GATE: write each unordered chord as a<b in the fixed linear indexing of boundary edges. Pairwise crossing/sharing iff (i) max a<=min b and (ii) for a_i<a_j, b_i<=b_j. Failure of i gives disjoint intervals; failure of ii gives strict containment with distinct endpoints. Conversely, under i+ii, a_i<a_j<=b_i<=b_j, so shared or alternating, and equal starts share. Bucket by a, retaining min/max b and witness label; sweep for an inversion across DISTINCT start buckets. Cost O(q+k) word operations and O(q+k) storage on trusted endpoint input, or O(qk) table-read/endpoint-extraction cost plus gate on explicit q by k data. A negative receipt is one/two labelled outcomes and disconnected candidate set, directly checkable against the external table. For positive receipts the entire source must be bound and gate recomputed; do not trust a claimed endpoint list. No authentication or typed kernel implementation.
CONSEQUENCE: with gate true, exact worst-case additive acquisition cost uses only circular arcs: V(B)=min_i [c_i+max(V(B intersect O_i),V(B minus O_i))] over informative tests; |B|=1 terminal, no split gives infinity. All reachable B are arcs, so restricting to arc children loses no strategy; induction by cardinality proves both bounds. At most q(q-1)+1 nonempty arc states; with O(1) endpoint splitting, O(k q^2) arithmetic operations and O(q^2) table entries. Arbitrary explicit set DP upper bound O(k 2^q) subset transitions. This is not a measured speedup; equal-rights reachable-subset reference may also explore only arcs. When gate false, restricted solver gives only an upper bound (possibly infinite), never a lower bound or exact optimum without separate proof.
COUNTEREXAMPLE: q=6, masks [1,2,4,12,30] represent {0},{1},{2},{2,3},{1,2,3,4}; all individual tests arcs, unit costs. Root {2,3}, then on its complement test {1,2,3,4}, yielding {1,4} and {0,5}; singletons distinguish each pair. Root yes branch test {2}. Depth 3 attained, lower bound ceil(log2 6)=3. Arc-restricted depth 3 impossible: root must have sides <=4, hence only masks 12 or 30; the size-four side must next split 2+2, only the other of those two tests does so, creating disconnected {1,4}. Depth 4 attainable: root 12, yes split with 4; no branch isolate 1, then 0, then split {4,5} with 30. Thus exact 3 vs restricted 4 even though all observations individually arcs. No physical copy cost inference. Positive non-half family [1,3,7,15,31] shares boundary 0; adding singleton {2} (mask 4) invalidates closure.
Literature: Cicalese, Laber, Saettler, Diagnosis determination (ICML 2014), https://proceedings.mlr.press/v32/cicalese14.html (general worst/expected-cost decision-tree setting); Itai, Optimal Alphabetic Trees (1976), https://doi.org/10.1137/0205002 (related ordered-tree setting). Classical ingredients; no novelty priority established. No P=NP or general acceleration. Main and 14 open PR summaries, PR27 paths and relevant acquisition/observation sources compared; not exhaustive all-code audit. No historical packet/translator, full evidence bundle, actual Olivia/Corsa invocation, or formal checker.
Reproduce: node check_nx01_circular_cut_closure.js. Finite panel exhausts ALL subsets of unoriented nonconstant circular cuts for q=2..6 (complement duplicate tests irrelevant to closure), direct literal reachability compared with endpoint gate, verifies one/two-test negative cells, two cost profiles per admitted family vs unrestricted exact subset DP, replays finite restricted policies, checks all single binary masks. Synthetic, not external observational data. No wallclock/RAM/energy/discovery/authentication/physical costs measured. NEXT: explore bounded violations with exact disconnected-state fallback and held-out external contract; no repeat of this panel. G0 OPEN / G1 LOCKED / NX-01 PARTIAL.
Actual V8 output: {"status":"ANALYTIC_PLUS_FINITE_NOT_FORMAL","stats":{"families":33866,"admitted":798,"rejected":33068,"reachableCells":1096962,"negativeWitnesses":33068,"singleMaskTests":124,"weightedOptimumComparisons":1596,"finiteComparisons":294,"positiveNonHalf":782},"rows":[{"q":2,"unorientedCuts":1,"families":2,"admitted":2,"rejected":0},{"q":3,"unorientedCuts":3,"families":8,"admitted":8,"rejected":0},{"q":4,"unorientedCuts":6,"families":64,"admitted":36,"rejected":28},{"q":5,"unorientedCuts":10,"families":1024,"admitted":152,"rejected":872},{"q":6,"unorientedCuts":15,"families":32768,"admitted":600,"rejected":32168}],"counterexample":{"q":6,"tests":[1,2,4,12,30],"costs":[1,1,1,1,1],"unrestricted":3,"arcRestricted":4,"witness":{"tests":[3,4],"outcomes":[0,1],"mask":18},"optimalPolicy":[[63,3],[12,2],[51,4],[18,1],[33,0]]},"positive":{"tests":[1,3,7,15,31],"mutant":[1,3,7,15,31,4]}}
*/
function panel(){
 const assert=(x,m)=>{if(!x)throw Error(m)}, pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const stats={families:0,admitted:0,rejected:0,reachableCells:0,negativeWitnesses:0,singleMaskTests:0,weightedOptimumComparisons:0,finiteComparisons:0,positiveNonHalf:0};
 function arcs(q){let F=(1<<q)-1,A=new Set([0,F]);for(let a=0;a<q;a++){let m=0;for(let l=1;l<q;l++){m|=1<<((a+l-1)%q);A.add(m)}}return A}
 function gate(q,tests){
  const ends=tests.map(m=>Array.from({length:q},(_,b)=>b).filter(b=>((m>>b)&1)!==((m>>((b+q-1)%q))&1)));
  const low=Array(q).fill(-1),high=Array(q).fill(-1);let maxA=-1,minB=-1;
  for(let i=0;i<ends.length;i++){const e=ends[i];if(!e.length)continue;if(e.length!==2)return {ok:false,indices:[i]};const [a,b]=e;
   if(maxA<0||a>ends[maxA][0])maxA=i;if(minB<0||b<ends[minB][1])minB=i;
   if(low[a]<0||b<ends[low[a]][1])low[a]=i;if(high[a]<0||b>ends[high[a]][1])high[a]=i;
  }
  if(maxA>=0&&ends[maxA][0]>ends[minB][1])return {ok:false,indices:[maxA,minB]};
  let prior=-1;
  for(let a=0;a<q;a++){if(low[a]<0)continue;if(prior>=0&&ends[prior][1]>ends[low[a]][1])return {ok:false,indices:[prior,low[a]]};if(prior<0||ends[high[a]][1]>ends[prior][1])prior=high[a]}
  return {ok:true};
 }
 function literalClosure(q,tests,A){
  const F=(1<<q)-1,seen=new Set([F]),queue=[F];
  for(let i=0;i<queue.length;i++)for(let m of tests)for(let B of [queue[i]&m,queue[i]&(F^m)])if(B&&!seen.has(B)){seen.add(B);queue.push(B)}
  return {ok:queue.every(B=>A.has(B)),n:queue.length}
 }
 function badCell(q,tests,inds,A){
  const F=(1<<q)-1;
  for(let r=0;r<(1<<inds.length);r++){let B=F;for(let j=0;j<inds.length;j++){let m=tests[inds[j]];B&=(r>>j&1)?m:F^m}if(!A.has(B))return {tests:inds,outcomes:inds.map((_,j)=>(r>>j)&1),mask:B}}
  return null
 }
 function reference(q,tests,c){
  const F=(1<<q)-1,M=new Map();
  function v(B){if(pop(B)<=1)return 0;if(M.has(B))return M.get(B);let z=Infinity;for(let i=0;i<tests.length;i++){const L=B&tests[i],R=B&(F^tests[i]);if(L&&R)z=Math.min(z,c[i]+Math.max(v(L),v(R)))}M.set(B,z);return z}
  return v(F)
 }
 function restricted(q,tests,c,A){
  const F=(1<<q)-1,V=new Map([[0,0]]),policy=new Map();
  for(const B of [...A].sort((a,b)=>pop(a)-pop(b))){if(pop(B)<=1){V.set(B,0);continue}let z=Infinity;
   for(let i=0;i<tests.length;i++){const L=B&tests[i],R=B&(F^tests[i]);if(L&&R&&A.has(L)&&A.has(R)){const w=c[i]+Math.max(V.get(L),V.get(R));if(w<z){z=w;policy.set(B,i)}}}V.set(B,z)}
  return {cost:V.get(F),policy}
 }
 function replay(q,tests,c,p){
  const F=(1<<q)-1;let worst=0;
  for(let s=0;s<q;s++){let B=F,paid=0;while(pop(B)>1){const i=p.get(B);assert(i!==undefined,"missing policy");const m=tests[i],N=B&((m>>s&1)?m:F^m);assert(N!==B&&(N>>s&1),"invalid policy");B=N;paid+=c[i]}assert(B===(1<<s),"wrong decoded state");worst=Math.max(worst,paid)}
  return worst
 }
 const rows=[];
 for(let q=2;q<=6;q++){const F=(1<<q)-1,A=arcs(q),U=[...new Set([...A].filter(m=>m&&m!==F).map(m=>Math.min(m,F^m)))].sort((a,b)=>a-b);
  let yes=0,no=0;
  for(let m=0;m<=F;m++){const g=gate(q,[m]);assert(g.ok===A.has(m),"single probe");if(!g.ok)assert(badCell(q,[m],g.indices,A),"single negative");stats.singleMaskTests++}
  for(let s=0;s<(1<<U.length);s++){const T=U.filter((_,j)=>(s>>j)&1),g=gate(q,T),r=literalClosure(q,T,A);stats.families++;stats.reachableCells+=r.n;assert(g.ok===r.ok,"closure equivalence");
   if(!g.ok){no++;stats.rejected++;assert(badCell(q,T,g.indices,A),"two-probe negative");stats.negativeWitnesses++;continue}
   yes++;stats.admitted++;if(T.some(m=>2*pop(m)!==q))stats.positiveNonHalf++;
   for(let mode=0;mode<2;mode++){const c=T.map((m,i)=>mode?1+(m*7+i*3)%11:1),v=reference(q,T,c),u=restricted(q,T,c,A);assert(v===u.cost,"weighted optimum");stats.weightedOptimumComparisons++;if(Number.isFinite(v)){assert(replay(q,T,c,u.policy)===v,"policy");stats.finiteComparisons++}}
  }
  rows.push({q,unorientedCuts:U.length,families:1<<U.length,admitted:yes,rejected:no});
 }
 const q=6,T=[1,2,4,12,30],c=T.map(()=>1),A=arcs(q),g=gate(q,T),bad=badCell(q,T,[3,4],A),v=reference(q,T,c),u=restricted(q,T,c,A);
 assert(!g.ok&&bad.mask===18&&v===3&&u.cost===4&&replay(q,T,c,u.policy)===4,"strict gap");
 const explicit=new Map([[63,3],[12,2],[51,4],[18,1],[33,0]]);assert(replay(q,T,c,explicit)===3,"unrestricted witness");
 // Mutation: a safe family of shared-boundary tests is no longer safe when an internal singleton is added.
 const safe=[1,3,7,15,31];assert(gate(q,safe).ok&&literalClosure(q,safe,A).ok,"non-half positive");
 const mutant=[...safe,4];assert(!gate(q,mutant).ok&&!literalClosure(q,mutant,A).ok,"structural mutation");
 return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",stats,rows,counterexample:{q,tests:T,costs:c,unrestricted:v,arcRestricted:u.cost,witness:bad,optimalPolicy:[...explicit]},positive:{tests:safe,mutant}};
}
console.log(JSON.stringify(panel(),null,2));
