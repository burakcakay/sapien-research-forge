function research(){
"use strict";
const ok=(x,m)=>{if(!x)throw Error(m)};
const stats={sources:0,contracts:0,feasible:0,infeasible:0,strictOffline:0,residualStates:0,residualImpossible:0,decisionTests:0,baselineNodes:0,robustNodes:0,robustOnlyCuts:0,cutWitnesses:0,mutantsRejected:0,baselineMs:0,robustMs:0,referenceMs:0,setupMs:0,cutCheckMs:0};
const start=Date.now(), examples=[];
function run(A,q,c,s,record=false){
 const t0=Date.now(),n=A.length,N=1<<n,F=N-1,INF=c.reduce((a,b)=>a+b,0)+1,pc=Array(N).fill(0),cost=Array(N).fill(0),xor=Array(N).fill(0),S=[];
 for(let m=1;m<N;m++){let b=m&-m,j=31-Math.clz32(b);pc[m]=pc[m^b]+1;cost[m]=cost[m^b]+c[j];xor[m]=xor[m^b]^A[j];if(xor[m]===q)S.push(m)}
 // Independently build span from each successful set, not using S.
 const good=Array(N).fill(false);
 for(let m=0;m<N;m++){let span=new Set([0]);for(let j=0;j<n;j++)if(m>>j&1)for(let x of [...span])span.add(x^A[j]);good[m]=span.has(q)}
 const nom=(P,E)=>{let v=INF;for(let r of S)if(!(r&E))v=Math.min(v,cost[r&~P]);return v};
 let delta=n+1;for(let E=0;E<N;E++)if(!good[F^E])delta=Math.min(delta,pc[E]);
 stats.setupMs+=Date.now()-t0;stats.contracts++;
 function offline(P,E,t){let R=F^(P|E),best=-1,W=0,k=Math.min(t,pc[R]);for(let D=R;;D=(D-1)&R){if(pc[D]===k){let v=nom(P,E|D);if(v>best){best=v;W=D}if(v===INF)break}if(!D)break}return [best,W]}
 const root=offline(0,0,s)[0];ok((root<INF)===(s<delta),"root feasibility");
 if(s>=delta){stats.infeasible++;return}
 stats.feasible++;
 let ref=new Map(),ts=Date.now();
 function exact(P,E){let key=P+N*E;if(ref.has(key))return ref.get(key);let v=INF;if(good[P])v=0;else for(let j=0;j<n;j++){let b=1<<j;if((P|E)&b)continue;let z=exact(P|b,E);if(pc[E]<s)z=Math.max(z,exact(P,E|b));v=Math.min(v,INF,c[j]+z)}ref.set(key,v);return v}
 const opt=exact(0,0);stats.referenceMs+=Date.now()-ts;
 ok(root<=opt&&opt<INF&&opt<=(s+1)*root,"approximation theorem");
 if(root<opt)stats.strictOffline++;
 for(let key of ref.keys()){let P=key%N,E=Math.floor(key/N);stats.residualStates++;if(!good[F^E]||offline(P,E,s-pc[E])[0]===INF)stats.residualImpossible++}
 // Verify a cut independently by enumerating affordable newly successful sets.
 function cutValid(P,E,t,B,D){if((D&(P|E))||pc[D]>t)return false;let R=F^(P|E|D);for(let U=R;;U=(U-1)&R){if(cost[U]<=B&&good[P|U])return false;if(!U)break}return true}
 function decision(B,strong){
 let memo=new Map(),cuts=[],nodes=0;
 function f(P,E){let key=P+N*E;if(memo.has(key))return memo.get(key);nodes++;let b=B-cost[P|E],t=s-pc[E],v=false;
 if(b>=0){if(good[P])v=true;else if(nom(P,E)<=b){if(t===0)v=true;else {let w=strong?offline(P,E,t):[0,0];if(strong&&w[0]>b)cuts.push([P,E,t,b,w[1]]);else for(let j=0;j<n;j++){let z=1<<j;if((P|E)&z||c[j]>b)continue;if(f(P|z,E)&&f(P,E|z)){v=true;break}}}}}
 memo.set(key,v);return v}
 return {v:f(0,0),nodes,cuts}}
 let counts=[0,0],cutCount=0;
 for(let B of [opt-1,opt]){
 let z=Date.now(),a=decision(B,false);stats.baselineMs+=Date.now()-z;z=Date.now();let b=decision(B,true);stats.robustMs+=Date.now()-z;
 ok(a.v===(B>=opt)&&b.v===a.v,"decision disagreement");stats.decisionTests++;stats.baselineNodes+=a.nodes;stats.robustNodes+=b.nodes;stats.robustOnlyCuts+=b.cuts.length;counts[0]+=a.nodes;counts[1]+=b.nodes;cutCount+=b.cuts.length;
 z=Date.now();for(let w of b.cuts){ok(cutValid(...w),"invalid cut witness");stats.cutWitnesses++;let [P,E,t,b,D]=w; // D=0 must fail because nominal bound passed.
 ok(!cutValid(P,E,t,b,0),"empty witness accepted");stats.mutantsRejected++}stats.cutCheckMs+=Date.now()-z;
 }
 if(record)examples.push({A,q,c,s,delta,offline:root,opt,nodes:counts,cuts:cutCount});
}
for(let mask=1;mask<128;mask++){let A=Array.from({length:7},(_,i)=>i+1).filter((_,i)=>mask>>i&1);for(let q=1;q<=7;q++){stats.sources++;let c=A.map((a,i)=>1+(3*a+i)%5);for(let s=0;s<=Math.min(2,A.length);s++)run(A,q,c,s)}}
let seed=20261207;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let i=0;i<100;i++){let n=4+rand(5),A=Array.from({length:n},()=>rand(16)),q=1+rand(15),c=A.map(()=>1+rand(9));stats.sources++;for(let s=0;s<3;s++)run(A,q,c,s)}
for(let s=1;s<=5;s++){stats.sources++;run(Array(s+1).fill(1),1,Array(s+1).fill(1),s,true)}
stats.sources++;run([1,2,3,4,5,6,7],7,[1,1,1,1,1,1,1],2,true);
ok(stats.residualImpossible===0,"feasible-root pruning contradiction");
return {stats,examples,elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3, 2026-12-07. Parent 472468fd71d4afb7f663739ec9b6fe502a995d77, main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27.
ANALYTIC DERIVATION + FINITE TESTS, NOT MACHINE-FORMAL.
Same nonzero linear target q, full GF(2)^k, labeled nondestructive reads, positive integer costs, each coordinate attempted at most once, visible adversarial erasures with global budget s. P successful, E failed, disjoint, t=s-|E| remaining. Goal iff P contains some XOR support S={R: XOR A_i=q}. Known source, not input-dependent cost or arbitrary promised domain.
Negative result for parent NEXT: If initial delta>s, no legal state (including every Bellman branch with |E|<=s) is infeasible, ignoring cost. For any further failures D subset remaining with |D|<=t, |E union D|<=s<delta; some support avoids E union D. Reading every remaining coordinate guarantees success. Thus exact residual fatal radius is always >t in feasible-root instances; an unbudgeted feasibility test cannot prune ANY of their legal states. For infeasible root one test suffices. This does not invalidate previous radius or series quotient. Do not pay residual BFS cost for this purpose.
Budget-aware alternative: nominal m(P,E)=min_{R in S,R disjoint E} c(R minus P), inf if empty. L(P,E,t)=max_{D subset remaining, |D|<=t} m(P,E union D). By fixing a permissible failure set D before the protocol starts, every successful terminal must have collected a support disjoint E union D; its additional cost is at least m, ignoring wasted and erased reads. Thus L<=V (minimax additional paid cost). Monotone in D permits considering exactly min(t,remaining) failures. If L>B, D is a succinct lower witness: no support avoiding E union D is affordable. Checker must bind external A,q,c,P,E,t,B, check D legality, and prove no affordable support (here independently enumerate additional successful subsets and direct span). This is a local lower witness, not a complete global optimality certificate. It becomes a sound cut inside the exact budget decision recursion. At t=0 the nominal bound is exact. 
New approximation theorem: for feasible state, V<= (t+1)L. Repeatedly choose cheapest surviving support excluding E and all newly observed failures, read its missing coordinates until success or first failure, reuse all successful reads. Each phase costs at most L(P,E,t), because the current extra failure set has size<=t and the successful set contains P. At most t+1 phases (last succeeds), so bound. Tight for t+1 independent labeled reads all equal q with unit costs: L=1, V=t+1 by adversary erasing first t attempts. Infeasibility and zero-terminal cases treated separately. This is a factor bound, not a speedup or P=NP claim. It uses cost-specific support coverage, not linear radius of unrestricted support space.
Primary related (distinct model): Goerigk/Lendl/Wulf, Two-Stage Robust Optimization Problems with Two-Stage Uncertainty, https://arxiv.org/abs/2104.03043; Kämmerling/Kurtz, Oracle-based algorithms for binary two-stage robust optimization, https://doi.org/10.1007/s10589-020-00207-w . No academic priority claim.
Tests: exhaustive nonempty subsets of seven nonzero 3-bit columns, all seven targets, s<=2, deterministic weighted costs; 100 seeded additional small source runs; explicit tight repeated-read family and 7-column control. Independent reference constructs spans per mask, exact minimax recurrence. Budget solver compares identical shared support/cost preprocessing, same nominal cut, action ordering and zero-erasure base; strong variant adds offline witness. Test budgets opt-1 and opt; not broad independent workload. Direct span verifier checks each strong cut and rejected empty-witness mutation. Timing Date.now one run, includes neither full source parsing nor kernel proof; root/residual exhaustive diagnostic outside solver timings; no optimized external baseline, no general speedup. Repeated source entries are runs not necessarily distinct. All tests small; offline computation is combinatorial, not claimed cheaper than full minimax. Source-bound witness checker uses independent spans but shared cost/bit conventions; no full decision proof tree or hostile-resource audit.
Main README/registry, comparison, open PR titles, P1/P2/G0 reports, previous scripts, program PDF excerpts, Olivia status record consulted. Original OMEGA-006 packet/translator and companion evidence archive not obtained. Actual Olivia/Corsa not invoked, no external formal checker. G0 OPEN, G1 LOCKED, NX-01 PARTIAL, OMEGA-006 provenance UNKNOWN. Energy, peak RAM, discovery, physical acquisition and dependency verification NOT MEASURED. No merge. NEXT: avoid repeating unrestricted residual feasibility; compare budget-specific transversal lower bound against stronger paid-failure-first bounds and complete source-bound proof DAG; prioritize G0 formal/lineage recovery and held-out capability before further local optimization.
Actual execution:
{
  "stats": {
    "sources": 995,
    "contracts": 2924,
    "feasible": 1322,
    "infeasible": 1602,
    "strictOffline": 500,
    "residualStates": 139650,
    "residualImpossible": 0,
    "decisionTests": 2644,
    "baselineNodes": 40056,
    "robustNodes": 35759,
    "robustOnlyCuts": 2577,
    "cutWitnesses": 2577,
    "mutantsRejected": 2577,
    "baselineMs": 30,
    "robustMs": 66,
    "referenceMs": 72,
    "setupMs": 124,
    "cutCheckMs": 3
  },
  "examples": [
    {
      "A": [
        1,
        1
      ],
      "q": 1,
      "c": [
        1,
        1
      ],
      "s": 1,
      "delta": 2,
      "offline": 1,
      "opt": 2,
      "nodes": [
        8,
        8
      ],
      "cuts": 0
    },
    {
      "A": [
        1,
        1,
        1
      ],
      "q": 1,
      "c": [
        1,
        1,
        1
      ],
      "s": 2,
      "delta": 3,
      "offline": 1,
      "opt": 3,
      "nodes": [
        21,
        21
      ],
      "cuts": 0
    },
    {
      "A": [
        1,
        1,
        1,
        1
      ],
      "q": 1,
      "c": [
        1,
        1,
        1,
        1
      ],
      "s": 3,
      "delta": 4,
      "offline": 1,
      "opt": 4,
      "nodes": [
        50,
        50
      ],
      "cuts": 0
    },
    {
      "A": [
        1,
        1,
        1,
        1,
        1
      ],
      "q": 1,
      "c": [
        1,
        1,
        1,
        1,
        1
      ],
      "s": 4,
      "delta": 5,
      "offline": 1,
      "opt": 5,
      "nodes": [
        115,
        115
      ],
      "cuts": 0
    },
    {
      "A": [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      "q": 1,
      "c": [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      "s": 5,
      "delta": 6,
      "offline": 1,
      "opt": 6,
      "nodes": [
        260,
        260
      ],
      "cuts": 0
    },
    {
      "A": [
        1,
        2,
        3,
        4,
        5,
        6,
        7
      ],
      "q": 7,
      "c": [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      "s": 2,
      "delta": 4,
      "offline": 2,
      "opt": 5,
      "nodes": [
        387,
        387
      ],
      "cuts": 0
    }
  ],
  "elapsedMs": 553
}
*/
