function research(){
"use strict";
const start=Date.now(),assert=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),ids=m=>{let a=[];for(let i=0;m;m>>>=1,i++)if(m&1)a.push(i);return a},copy=x=>JSON.parse(JSON.stringify(x));
let seed=0x8fadd778;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
const key=(B,U,t)=>[B,U,t].join(":"),scope=(X,q,c,s,b)=>JSON.stringify(["NX01/paid-erasure-packing/v1",X,q,c,s,b]);
const S={contracts:0,finite:0,impossible:0,rootBoundChecks:0,strictOverSameDual:0,rootExact:0,pureNodes:0,hybridNodes:0,hybridBoundLeaves:0,strictHybridReduction:0,mutationRejects:0,oracleMs:0,pureBuildMs:0,hybridBuildMs:0,pureCheckMs:0,hybridCheckMs:0,sourceModels:0};
function oracle(X,q,c,s){
 const A=(1<<q.length)-1,F=(1<<c.length)-1,inf=sum(c)+1,M=new Map();
 function terminal(B){let a=ids(B);return a.every(j=>q[j]===q[a[0]])}
 function children(B,U,t,i){let p=new Map();for(let j of ids(B))p.set(X[j][i],(p.get(X[j][i])||0)|(1<<j));let u=U^(1<<i);let a=[...p.values()].map(z=>[z,u,t]);if(t)a.push([B,u,t-1]);return a}
 function V(B,U,t){let k=key(B,U,t);if(M.has(k))return M.get(k);let v=inf;if(terminal(B))v=0;else for(let i of ids(U))v=Math.min(v,inf,c[i]+Math.max(...children(B,U,t,i).map(z=>V(...z))));M.set(k,v);return v}
 return {A,F,inf,V,terminal,children,value:V(A,F,s)};
}
// Producer: integer greedy dual; one chosen adversarial target, with reduced-cost correction.
function bestBound(X,q,c,B,U,t){
 let J=ids(B),I=ids(U),best=null;
 for(let a of J){
 let opp=J.filter(y=>q[y]!==q[a]),r=c.slice(),weights=[],base=0,D=new Map();
 for(let y of opp){let d=I.filter(i=>X[y][i]!==X[a][i]);D.set(y,d);if(d.length<=t)return {value:Infinity,p:{a,y,den:1,weights:[]},plain:0}}
 for(let y of opp){let d=D.get(y),w=Math.min(...d.map(i=>r[i]));if(w){weights.push([y,w]);base+=w;for(let i of d)r[i]-=w}}
 for(let y of opp){let d=D.get(y),corr=Math.min(...d.map(j=>r[j]+sum(d.filter(i=>i!==j).map(i=>c[i]).sort((a,b)=>a-b).slice(0,t)))),v=base+corr;if(!best||v>best.value)best={value:v,plain:base,p:{a,y,den:1,weights:copy(weights)}}}
 }
 return best;
}
// Receiver: independently reconstruct differences, capacities, and exact rational correction.
function checkBound(X,q,c,B,U,t,p){
 if(!p||!Number.isSafeInteger(p.a)||!Number.isSafeInteger(p.y)||p.a<0||p.a>=q.length||p.y<0||p.y>=q.length||!(B&(1<<p.a))||!(B&(1<<p.y))||q[p.a]===q[p.y]||!Number.isSafeInteger(p.den)||p.den<=0||!Array.isArray(p.weights))return null;
 let den=BigInt(p.den),C=c.map(v=>BigInt(v)*den),load=c.map(()=>0n),d=[],seen=new Set(),base=0n;
 for(let i=0;i<c.length;i++)if((U&(1<<i))&&X[p.a][i]!==X[p.y][i])d.push(i);
 for(let row of p.weights){if(!Array.isArray(row)||row.length!==2)return null;let [j,w]=row;if(!Number.isSafeInteger(j)||j<0||j>=q.length||!(B&(1<<j))||q[j]===q[p.a]||seen.has(j)||!Number.isSafeInteger(w)||w<=0)return null;seen.add(j);let z=BigInt(w);base+=z;for(let i=0;i<c.length;i++)if((U&(1<<i))&&X[p.a][i]!==X[j][i])load[i]+=z}
 if(load.some((v,i)=>v>C[i]))return null;
 if(d.length<=t)return Infinity;
 let corr=null;
 for(let j of d){let other=d.filter(i=>i!==j).sort((i,k)=>c[i]-c[k]),v=C[j]-load[j];for(let k=0;k<t;k++)v+=C[other[k]];if(corr===null||v<corr)corr=v}
 let v=(base+corr+den-1n)/den;
 return Number(v);
}
function produce(X,q,c,s,b,o,hybrid){
 let C=sum(c),M=new Map(),boundLeaves=0;
 function visit(B,U,t){
 let k=key(B,U,t);if(M.has(k))return;let left=b-C+sum(ids(U).map(i=>c[i]));assert(left>=0&&o.V(B,U,t)>left,"losing node");
 if(hybrid){let r=bestBound(X,q,c,B,U,t);if(r&&r.value>left){M.set(k,[B,U,t,"bound",r.p]);boundLeaves++;return}}
 let rule=[];for(let i of ids(U)){if(c[i]>left)continue;let a=o.children(B,U,t,i).find(z=>o.V(...z)>left-c[i]);assert(a,"negative child");rule.push([i,a[2]===t?a[0]:0]);visit(...a)}M.set(k,[B,U,t,"split",rule]);
 }
 visit(o.A,o.F,s);return {p:{scope:scope(X,q,c,s,b),nodes:[...M.values()]},boundLeaves};
}
function verify(X,q,c,s,b,p){
 try{
 let N=q.length,n=c.length,C=sum(c),A=2**N-1,F=2**n-1,valid=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h;
 if(!valid(N,1,20)||!valid(n,1,12)||!Array.isArray(X)||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(v=>valid(v,1,Number.MAX_SAFE_INTEGER))||!Number.isSafeInteger(C+1)||!valid(s,0,n)||!valid(b,0,C)||!p||p.scope!==scope(X,q,c,s,b)||!Array.isArray(p.nodes))return false;
 let M=new Map(),seen=new Set();for(let r of p.nodes){if(!Array.isArray(r)||r.length!==5||!valid(r[0],1,A)||!valid(r[1],0,F)||!valid(r[2],0,s)||M.has(key(...r.slice(0,3))))return false;M.set(key(...r.slice(0,3)),r)}
 function go(B,U,t){
 let k=key(B,U,t),r=M.get(k);if(!r)return false;if(seen.has(k))return true;
 let left=b-C,belief=[];for(let i=0;i<n;i++)if(U&(1<<i))left+=c[i];for(let j=0;j<N;j++)if(B&(1<<j))belief.push(j);
 if(left<0||belief.every(j=>q[j]===q[belief[0]]))return false;
 if(r[3]==="bound"){let L=checkBound(X,q,c,B,U,t,r[4]);if(L===null||!(L>left))return false}
 else if(r[3]==="split"){let z=0,rule=r[4];if(!Array.isArray(rule))return false;
 for(let i=0;i<n;i++)if((U&(1<<i))&&c[i]<=left){
 let a=rule[z++];if(!Array.isArray(a)||a.length!==2||a[0]!==i||!valid(a[1],0,A))return false;
 let mask=a[1],u=U^(1<<i);
 if(mask===0){if(!t||!go(B,u,t-1))return false}
 else{let legal=false;for(let j of belief){let f=0;for(let h of belief)if(X[h][i]===X[j][i])f|=1<<h;if(f===mask){legal=true;break}}if(!legal||!go(mask,u,t))return false}
 }if(z!==rule.length)return false}
 else return false;seen.add(k);return true;
 }
 return go(A,F,s)&&seen.size===M.size;
 }catch{return false}
}
function test(X,q,c,s){
 let z=Date.now(),o=oracle(X,q,c,s);S.oracleMs+=Date.now()-z;S.contracts++;
 if(o.value===0)return;
 let b=o.value===o.inf?sum(c):o.value-1;if(o.value===o.inf)S.impossible++;else S.finite++;
 let R=bestBound(X,q,c,o.A,o.F,s);assert(R,"bound");let v=checkBound(X,q,c,o.A,o.F,s,R.p);assert(v===R.value,"bound transcription");assert(v===Infinity?o.value===o.inf:v<=o.value,"bound unsound");S.rootBoundChecks++;if(v!==Infinity&&v>R.plain)S.strictOverSameDual++;if(v===Infinity||v===o.value)S.rootExact++;
 z=Date.now();let p=produce(X,q,c,s,b,o,false);S.pureBuildMs+=Date.now()-z;
 z=Date.now();let h=produce(X,q,c,s,b,o,true);S.hybridBuildMs+=Date.now()-z;
 z=Date.now();assert(verify(X,q,c,s,b,p.p),"pure verify");S.pureCheckMs+=Date.now()-z;
 z=Date.now();assert(verify(X,q,c,s,b,h.p),"hybrid verify");S.hybridCheckMs+=Date.now()-z;
 S.pureNodes+=p.p.nodes.length;S.hybridNodes+=h.p.nodes.length;S.hybridBoundLeaves+=h.boundLeaves;if(h.p.nodes.length<p.p.nodes.length)S.strictHybridReduction++;
 let bad=copy(h.p);bad.scope+=" ";assert(!verify(X,q,c,s,b,bad),"scope mutant");S.mutationRejects++;
 bad=copy(h.p);bad.nodes.pop();assert(!verify(X,q,c,s,b,bad),"root missing");S.mutationRejects++;
 bad=copy(h.p);let a=bad.nodes.find(r=>r[3]==="bound");if(a){a[4].weights.push([a[4].a,1]);assert(!verify(X,q,c,s,b,bad),"same-query weight");S.mutationRejects++}
 bad=copy(h.p);a=bad.nodes.find(r=>r[3]==="split"&&r[4].length);if(a){a[4].pop();assert(!verify(X,q,c,s,b,bad),"missing action");S.mutationRejects++}
}
for(let m=0;m<512;m++){let X=[[0,0,0],...Array.from({length:3},(_,j)=>Array.from({length:3},(_,i)=>(m>>(3*j+i))&1))],q=[0,1,1,1];S.sourceModels++;for(let c of [[1,1,1],[1,2,3],[3,2,1]])for(let s=0;s<=2;s++)test(X,q,c,s)}
for(let k=0;k<96;k++){let X=Array.from({length:5},()=>Array.from({length:5},()=>rnd(3))),q=Array.from({length:5},()=>rnd(3)),c=Array.from({length:5},()=>1+rnd(6));S.sourceModels++;for(let s=0;s<=2;s++)test(X,q,c,s)}
let X=[[0,0],[1,1]],q=[0,1],c=[1,3],p={a:0,y:1,den:1,weights:[[1,1]]},v=checkBound(X,q,c,3,3,1,p);assert(v===4&&oracle(X,q,c,1).value===4,"paid correction example");
let bad=copy(p);bad.weights[0][1]=2;assert(checkBound(X,q,c,3,3,1,bad)===null,"capacity mutation");S.mutationRejects++;
// Two independent bit groups, each duplicated; global t=1 cannot be spent independently twice.
let Y=[[0,0,0,0],[1,1,0,0],[0,0,1,1],[1,1,1,1]],Q=[0,1,1,0],C=[1,1,1,1],o=oracle(Y,Q,C,1);assert(o.value===3,"shared budget countermodel");
// A rational certificate: two separators, lambda=1/2, exact corrected bound 2 for unit paid losses.
let rational=checkBound(X,q,[1,1],3,3,1,{a:0,y:1,den:2,weights:[[1,1]]});assert(rational===2,"rational correction");
return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",stats:S,examples:{paid:{c,oldDual:1,dualPlusCheapestFailure:2,corrected:4,exact:4},sharedBudget:{incorrectSeparateSum:4,exact:3},rational},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01 P3/G0, 2026-12-08. Parent 8fadd778a5279d3dde9c1ae955923991c09e9e40; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. ANALYTIC_PLUS_FINITE_NOT_FORMAL. New optional negative-leaf inference extending anchor packing to paid visible erasures; no claim of academic priority.
Scope: finite explicit nonempty deterministic nondestructive one-shot labelled observations with state-independent positive integer costs; arbitrary finite-valued outputs, worst-case exact query, at most t visible erasures remaining. For belief B, unused labels U, anchor a in B, opposite y in B, let D_y={i in U:f_i(a)!=f_i(y)}. Nonnegative rational weights lambda_z on opposite-query states z in B satisfy load_i=sum_{z:i in D_z} lambda_z <= c_i for all i in U. Set L=sum lambda_z and r_i=c_i-load_i.
If |D_y|<=t, the adversary can erase every attempted label in D_y along the anchor path; y remains consistent and exact recovery is impossible. Otherwise adversary erases the first t attempted labels in D_y, succeeds every other attempt. Any exact terminating strategy on anchor a must have successful labels P separating every opposite-query state (erasure observations are identical under y), so sum_{i in P} load_i >= L. At least one j in P intersects D_y; precisely t distinct earlier paid erasures F subset D_y without j must occur. Thus cost >= L + sum_{i in P} r_i + sum_{i in F} c_i >= L + min_{j in D_y}(r_j + sum of t cheapest c_i in D_y excluding j). Rounding up is sound for integer cost. This is stronger than the same dual L plus the t cheapest costs in D_y, because r_i>=0 and excluding j can only raise the t-smallest sum. No additivity across different adversarial scenarios: two duplicated independent coordinate groups and parity, unit costs t=1, optimum 3 not 4. For a single opposite state, choosing zero dual yields exactly sum of t+1 cheapest separating costs. For c=(1,3), lambda=1, t=1, old dual 1, simple augmented 2, new bound 4 exact. This is a bound, not a complete optimization algorithm; previous K4 LP gap at t=0 can persist with all capacities saturated.
Hybrid negative receipt: externally bind full source, query, costs, loss and budget. Root (all B, all U,t=s). Each node either carries a bound > residual budget (including infinity) or covers every affordable action with a legal losing child; receivers independently reconstruct fibers and erased branches. Residual budget derives from used labels. Reject terminal false nodes, unreachable extras and duplicate node identities. Induct on |U|; bound leaves sound by argument above, split leaves sound by minimax recurrence. Completeness of negative receipts is retained by split-only fallback; this prototype produces receipts using a reference Bellman optimum, so it is NOT evidence of faster optimization or a new complete exact upper checker. Existing parent winning receipt unchanged. BigInt exact rational receiver; producer greedy integer weights; finite model scope 1..20 states, 1..12 labels and safe integer total. Number conversion of bounded finite lower is exact: total cost safe, feasible lower <= sum costs unless impossible due other opposite pairs; if an opposite with empty D has weight, arbitrary large numerator could make conversion inexact, but acceptance remains sound because such a pair is impossible to separate. No external LRAT export of new arithmetic leaves; existing LRAT source schema must not silently treat them as trusted units without a verified inference.
Literature: McConnell et al. Certifying Algorithms (2011), doi:10.1016/j.cosrev.2010.09.009; Rajagopalan and Vazirani (1998), primal-dual set cover and covering integer programs, PII S0097539793260763; classical weak LP duality. Specific paid adversary correction independently derived here, priority unchecked. Actual finite panel exhausts 512 binary 3x3 anchor incidence tables x three cost vectors x three loss budgets; 96 seeded general ternary tables x three budgets (duplicates possible). Same reference used to produce split choices; receiver does not call reference. Scope/omitted-root/invalid-weight/omitted-action mutations. Pure and hybrid timings single run, shared reference excluded from build timings, no general performance claim. Energy, peak RAM, dependency validation, discovery cost, equal-assurance end-to-end comparison and independent formal checker NOT MEASURED. No external checker execution, original OMEGA-006 unavailable, G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No actual Olivia/Corsa. NEXT: formalize arithmetic leaf theorem and source binding, compare against exact specialized factorized paid-erasure reference and stronger dual/branch bounds, then use arithmetic proof checker or verified translation; freeze further local optimization until G0 dependency available. No merge.
Actual execution:
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "contracts": 4896,
    "finite": 1404,
    "impossible": 3486,
    "rootBoundChecks": 4890,
    "strictOverSameDual": 282,
    "rootExact": 4561,
    "pureNodes": 40196,
    "hybridNodes": 6299,
    "hybridBoundLeaves": 5876,
    "strictHybridReduction": 4500,
    "mutationRejects": 15000,
    "oracleMs": 469,
    "pureBuildMs": 277,
    "hybridBuildMs": 91,
    "pureCheckMs": 201,
    "hybridCheckMs": 57,
    "sourceModels": 608
  },
  "examples": {
    "paid": {
      "c": [
        1,
        3
      ],
      "oldDual": 1,
      "dualPlusCheapestFailure": 2,
      "corrected": 4,
      "exact": 4
    },
    "sharedBudget": {
      "incorrectSeparateSum": 4,
      "exact": 3
    },
    "rational": 2
  },
  "elapsedMs": 1295
}

*/
