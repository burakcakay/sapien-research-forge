/* NX-01 P3 | 2027-01-02 | SYNTHETIC | ANALYTIC_PROOF_CANDIDATE + FINITE_PASS.
Parent b9ee04990bdd824380ddeb0d22535be3246bdd99; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Extends dual_support_vertex_cover. Original OMEGA-006 packet/historical LRAT not obtained; G0 OPEN/G1 LOCKED; NX-01 PARTIAL.
Theorem: for nonempty hard rational polyhedron D in R^d and finite indexed thresholds a_i*y>=h_i, conflict family consists of inclusion-minimal I whose thresholds have no common point in D. A deletion set B permits all remaining thresholds iff B meets every conflict (finite minimal infeasible subset argument). Thus minimum correction-row support equals transversal number, under prior H threshold factorization. Helly applied to D and threshold halfspaces gives conflict size <=d+1. Nonnegative exact Farkas multipliers with zero coefficient sum and negative RHS certify individual conflicts; minimality unnecessary for lower bounds. Upper witness must satisfy hard constraints and all undeleted thresholds. General implicit threshold generation and exact optimum can be exponential.
Realizability: any simple hypergraph with edges size >=2 on q obligations: singleton action cost 1, edge action cost |E|-1. Roots are singletons, optimum 1 (all action costs >=1), only singleton/empty residuals reachable, H(singleton)=1. D: 0<=y_i<=1, sum_{i in E} y_i<=|E|-1. Saturated set T={i:y_i=1} cannot contain an edge; indicator of any edge-free T is feasible. Minimal conflicts exactly inclusion-minimal edges, for arbitrary real duals. A single 3-edge has no pairwise conflicts but needs one correction. Complete r-uniform q-vertex hypergraph optimum support q-r+1, fractional packing optimum q/r by symmetry and summing capacities (uniform edge weights 1/binom(q-1,r-1)); ratio approaches r at fixed r.
Group lower certificate: if every r-subset of W contains a certified conflict, at most r-1 members of W remain saturated, so >=|W|-r+1 corrections. Sum over disjoint groups. A single conflict is r=|W|. Complete uniform family attains exact optimum. IMPORTANT correction: initial execution asserted five-cycle was a counterexample to unrestricted groups and failed. In fact unrestricted r=alpha(W)+1 gives exact optimum on whole W for any nonempty hypergraph; finding and checking that r can be expensive. The five-cycle IS a strict counterexample when r capped at max edge size 2 (bound 2, optimum 3; unrestricted r=3 gives 3). This distinction is preserved as negative test. Implementation enumerates all submasks then filters; even bounded r does not give polynomial implementation here. Group search exponential. Upper cover yields dual indicator outside cover; verifier binds specific source contract by exact JSON, not authentication. Generic Farkas engine not implemented. No total-byte optimality claim.
Literature: Amaldi, Pfetsch, Trotter (1999), Some Structural and Algorithmic Properties of the Maximum Feasible Subsystem Problem, IPCO LNCS 1610 pp45-59; https://www.math.ucdavis.edu/~deloera/MISC/LA-BIBLIO/trunk/Trotter/16100045.pdf ; classical IIS cover and Farkas. Scoped structural transfer, no academic priority.
Finite scope: all labeled hypergraphs with edges size>=2 q=1..4, exact scaled {0,1/2,1} dual grid and independent cover enumeration. Analytic statement covers real duals, not grid alone. Four held-out complete 3-uniform cases, five-cycle rank-cap negative, 13-state typed unary path with five output symbols, all width-12 pair partitions and pair traces, identity and relaxed positive control. No external formal kernel, other agents, paid API or user computer. RAM, energy, I/O, bit complexity, dependency acquisition and optimized classical baseline NOT MEASURED. Timings coarse V8 single execution, reference includes grid and cover, production only group packing.
Raw corrected execution: {"status":"FINITE_PASS","stats":{"models":2067,"thresholdSubsets":32906,"gridCandidates":166341,"feasibleDuals":68991,"coverCandidates":32938,"receipts":2067,"tight":2067,"strict":0,"strictOverDisjointCorePacking":468,"mutations":8264},"held":[{"q":4,"r":3,"coreCount":4,"matching":1,"ceilFractionalPacking":2,"exact":2,"receiptBytes":138},{"q":6,"r":3,"coreCount":20,"matching":2,"ceilFractionalPacking":2,"exact":4,"receiptBytes":186},{"q":8,"r":3,"coreCount":56,"matching":2,"ceilFractionalPacking":3,"exact":6,"receiptBytes":320},{"q":10,"r":3,"coreCount":120,"matching":3,"ceilFractionalPacking":4,"exact":8,"receiptBytes":579}],"triple":{"pairConflicts":0,"opt":1},"cycle5":{"rankCappedLower":2,"unrestrictedLower":3,"opt":3},"path":{"q":13,"observations":5,"pairPartitions":78,"fullWidth12":0,"coarseWidth12":1,"fullDistinctPairs":78,"coarseDistinctPairs":77,"identity":true},"productionMs":73,"verifyMs":43,"referenceMs":345,"totalMs":469}
NEXT: proof-logged cardinality/PB refutation replacing subset enumeration; compare exact hitting set solver under equal assurance; G0 gate unchanged.
Reproduce: node sapien-research-forge/scripts/check_nx01_dual_conflict_hypergraph.js
*/
function run(){
"use strict";
const t0=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},N=n=>Array.from({length:n},(_,i)=>i),pop=x=>{let n=0;for(;x;x&=x-1)n++;return n},sub=(a,b)=>(a&b)===a;
const stats={models:0,thresholdSubsets:0,gridCandidates:0,feasibleDuals:0,coverCandidates:0,receipts:0,tight:0,strict:0,strictOverDisjointCorePacking:0,mutations:0};
const scope=(q,E)=>JSON.stringify(["singleton-root-unit-cost/hyperedge-cost-cardinality-minus-one/v1",q,E]);
function verify(q,E,C){
 if(!Number.isInteger(q)||q<1||q>16||!Array.isArray(E)||!E.every((e,i)=>Number.isInteger(e)&&e>0&&e<2**q&&pop(e)>=2&&(i===0||E[i-1]<e)))return false;
 if(!C||C.scope!==scope(q,E)||!Array.isArray(C.groups)||!Number.isInteger(C.cover)||C.cover<0||C.cover>=2**q||!Number.isInteger(C.L)||!Number.isInteger(C.U))return false;
 let used=0,L=0;
 for(let g of C.groups){if(!Array.isArray(g)||g.length!==2)return false;let [w,r]=g;if(!Number.isInteger(w)||w<=0||w>=2**q||(used&w)||!Number.isInteger(r)||r<2||r>pop(w))return false;used|=w;
 for(let s=w;s;s=(s-1)&w)if(pop(s)===r&&!E.some(e=>sub(e,s)))return false;L+=pop(w)-r+1}
 return C.L===L&&C.U===pop(C.cover)&&C.L<=C.U&&E.every(e=>e&C.cover);
}
function minCover(q,E){let b=(1<<q)-1;for(let c=0;c<1<<q;c++){stats.coverCandidates++;if(pop(c)<pop(b)&&E.every(e=>e&c))b=c}return b}
function pack(q,E,cap){let M=1<<q,b=Array(M).fill(0),g=Array.from({length:M},()=>[]),wgt=Array(M).fill(0),rs=Array(M).fill(0);
 for(let w=1;w<M;w++){if(cap===0){if(E.includes(w)){wgt[w]=1;rs[w]=pop(w)}continue}
 for(let r=2;r<=Math.min(cap,pop(w));r++){let ok=true;for(let s=w;s;s=(s-1)&w)if(pop(s)===r&&!E.some(e=>sub(e,s))){ok=false;break}if(ok){wgt[w]=pop(w)-r+1;rs[w]=r;break}}}
 for(let u=1;u<M;u++)for(let w=u;w;w=(w-1)&u)if(wgt[w]&&wgt[w]+b[u^w]>b[u]){b[u]=wgt[w]+b[u^w];g[u]=[[w,rs[w]],...g[u^w]]}
 return {L:b[M-1],groups:g[M-1]}
}
let productionMs=0,verifyMs=0,referenceMs=0;
for(let q=1;q<=4;q++){let M=1<<q,all=N(M).filter(x=>pop(x)>=2);
 for(let k=0;k<2**all.length;k++){let E=all.filter((_,i)=>k>>i&1);stats.models++;let t=Date.now(),cover=minCover(q,E),opt=pop(cover),gridMin=q,feasibleMasks=new Set();
 for(let z=0;z<3**q;z++){let x=z,y=N(q).map(()=>{let a=x%3;x=Math.floor(x/3);return a});stats.gridCandidates++;
 if(E.some(e=>y.reduce((s,a,i)=>s+((e>>i&1)*a),0)>2*(pop(e)-1)))continue;stats.feasibleDuals++;let mask=y.reduce((s,a,i)=>s|((a===2?1:0)<<i),0);feasibleMasks.add(mask);gridMin=Math.min(gridMin,q-pop(mask))}
 A(gridMin===opt,"grid optimum");for(let s=0;s<M;s++){stats.thresholdSubsets++;A(feasibleMasks.has(s)===!E.some(e=>sub(e,s)),"conflict semantics")}
 referenceMs+=Date.now()-t;t=Date.now();let cap=Math.max(2,...E.map(pop)),p=pack(q,E,cap),m=pack(q,E,0),C={scope:scope(q,E),groups:p.groups,cover,L:p.L,U:opt};productionMs+=Date.now()-t;
 t=Date.now();A(verify(q,E,C),"receipt");stats.receipts++;if(p.L===opt)stats.tight++;else stats.strict++;if(p.L>m.L)stats.strictOverDisjointCorePacking++;A(p.L>=m.L,"dominates");
 A(!verify(q,E,{...C,L:C.L+1}),"overclaim");A(!verify(q,E,{...C,scope:C.scope+"!"}),"scope");stats.mutations+=2;
 if(C.groups.length){A(!verify(q,E,{...C,groups:[...C.groups,C.groups[0]],L:C.L+pop(C.groups[0][0])-C.groups[0][1]+1}),"overlap");stats.mutations++}
 if(E.length){A(!verify(q,E,{...C,cover:0,U:0}),"upper");stats.mutations++}verifyMs+=Date.now()-t;
 }}
let held=[];for(let q of [4,6,8,10]){let r=3,E=N(1<<q).filter(e=>pop(e)===r),cover=((1<<q)-1)^3,C={scope:scope(q,E),groups:[[(1<<q)-1,r]],cover,L:q-r+1,U:q-r+1};A(verify(q,E,C),"complete");
 let m=pack(q,E,0).L;A(m===Math.floor(q/r),"matching");held.push({q,r,coreCount:E.length,matching:m,ceilFractionalPacking:Math.ceil(q/r),exact:C.L,receiptBytes:JSON.stringify(C).length});
 let altered=E.slice(1);A(!verify(q,altered,{...C,scope:scope(q,altered)}),"missing core");stats.mutations++}
let triple=[7];A(pack(3,triple,3).L===1&&!triple.some(e=>pop(e)===2),"ternary");
let C5=[3,6,12,17,24].sort((a,b)=>a-b),gap=pack(5,C5,2).L,unrestricted=pack(5,C5,5).L,cv=minCover(5,C5);A(gap===2&&unrestricted===3&&pop(cv)===3,"rank cap gap");
let q=13,ids=N(q),next=i=>Math.max(0,i-1),obs=ids.map(i=>i===0?4:i%4),coarse=obs.slice();coarse[1]=4;
function traces(o){return ids.map(i=>ids.map(()=>{let z=o[i];i=next(i);return z}).join(","))}
const tf=traces(obs),tc=traces(coarse),valid=(enc,o)=>ids.every(i=>ids.every(j=>enc[i]!==enc[j]||(o[i]===o[j]&&enc[next(i)]===enc[next(j)])));
let path={q,observations:5,pairPartitions:0,fullWidth12:0,coarseWidth12:0,fullDistinctPairs:0,coarseDistinctPairs:0,identity:valid(ids,obs)};
for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let e=ids.slice();e[j]=i;path.pairPartitions++;path.fullWidth12+=+valid(e,obs);path.coarseWidth12+=+valid(e,coarse);path.fullDistinctPairs+=+(tf[i]!==tf[j]);path.coarseDistinctPairs+=+(tc[i]!==tc[j])}
A(path.identity&&path.pairPartitions===78&&path.fullWidth12===0&&path.coarseWidth12===1&&path.fullDistinctPairs===78&&path.coarseDistinctPairs===77,"path");
return {status:"FINITE_PASS",stats,held,triple:{pairConflicts:0,opt:1},cycle5:{rankCappedLower:gap,unrestrictedLower:unrestricted,opt:pop(cv)},path,productionMs,verifyMs,referenceMs,totalMs:Date.now()-t0};
}
console.log(JSON.stringify(run(),null,2));
