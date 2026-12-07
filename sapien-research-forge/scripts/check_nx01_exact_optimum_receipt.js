function research(){
"use strict";
const now=()=>Date.now(),start=now(),assert=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0);
let seed=0x3f71ab;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
const ids=m=>{let a=[];while(m){let b=m&-m;a.push(31-Math.clz32(b));m^=b}return a};
const key=(B,U,t)=>[B,U,t].join(":");
function scope(X,q,c,s){return JSON.stringify(["NX01/paid-erasure/exact-v1",X,q,c,s])}
function reference(X,q,c,s){
 const N=q.length,n=c.length,A=(1<<N)-1,F=(1<<n)-1,inf=sum(c)+1,memo=new Map(),part=new Map(),term=new Map();
 function terminal(B){if(!term.has(B)){let a=ids(B);term.set(B,a.every(j=>q[j]===q[a[0]]))}return term.get(B)}
 function children(B,U,t,i){let k=B+":"+i;if(!part.has(k)){let p=new Map();for(let j of ids(B))p.set(X[j][i],(p.get(X[j][i])||0)|(1<<j));part.set(k,[...p.values()])}
  let v=U^(1<<i),out=part.get(k).map(b=>[b,v,t,b]);if(t)out.push([B,v,t-1,0]);return out}
 function V(B,U,t){let k=key(B,U,t);if(memo.has(k))return memo.get(k);let z=inf;if(terminal(B))z=0;else for(let i of ids(U)){let w=0;for(let [b,u,r] of children(B,U,t,i))w=Math.max(w,V(b,u,r));z=Math.min(z,inf,c[i]+w)}memo.set(k,z);return z}
 const v=V(A,F,s);return {value:v===inf?null:v,V,children,terminal,A,F,inf,memo};
}
function produce(X,q,c,s,r){
 const total=sum(c),roots=r.value===null?[[total,false]]:r.value===0?[[0,true]]:[[r.value,true],[r.value-1,false]];
 let proofs=[];
 for(const [budget,win] of roots){
  const seen=new Map();
  function add(B,U,t){
   let k=key(B,U,t);if(seen.has(k))return;
   let b=budget-total+sum(ids(U).map(i=>c[i])),w=r.V(B,U,t)<=b;
   assert(b>=0,"negative residual");let rule;
   if(r.terminal(B)){assert(w,"terminal");rule=null}
   else if(w){let i=ids(U).find(i=>c[i]<=b&&r.children(B,U,t,i).every(([x,u,z])=>r.V(x,u,z)<=b-c[i]));assert(i!==undefined,"win witness");rule=i;for(let [x,u,z] of r.children(B,U,t,i))add(x,u,z)}
   else {rule=[];for(let i of ids(U)){if(c[i]>b)continue;let child=r.children(B,U,t,i).find(([x,u,z])=>r.V(x,u,z)>b-c[i]);assert(child,"lose witness");rule.push([i,child[3]]);add(...child.slice(0,3))}}
   seen.set(k,[B,U,t,w,rule]);
  }
  add(r.A,r.F,s);assert(seen.get(key(r.A,r.F,s))[3]===win,"root");proofs.push({budget,win,nodes:[...seen.values()]});
 }
 return {scope:scope(X,q,c,s),value:r.value,proofs};
}
// Independent receipt checker: rebuild all successful fibers from external table;
// never call optimization routine or trust producer-provided successor lists.
function verify(X,q,c,s,expected,p){
 try{
 const N=q.length,n=c.length,total=sum(c);
 if(!Number.isInteger(N)||N<1||N>24||n<1||n>12||X.length!==N||!X.every(row=>Array.isArray(row)&&row.length===n&&row.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(v=>Number.isSafeInteger(v)&&v>0)||!Number.isSafeInteger(total+1)||!Number.isInteger(s)||s<0||s>n)return false;
 const A=(1<<N)-1,F=(1<<n)-1,valid=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 if(expected!==null&&!valid(expected,0,total))return false;
 if(!p||p.scope!==scope(X,q,c,s)||p.value!==expected||!Array.isArray(p.proofs))return false;
 const roots=expected===null?[[total,false]]:expected===0?[[0,true]]:[[expected,true],[expected-1,false]];
 if(p.proofs.length!==roots.length)return false;
 for(let z=0;z<roots.length;z++){
  const P=p.proofs[z],[budget,want]=roots[z];if(!P||P.budget!==budget||P.win!==want||!Array.isArray(P.nodes))return false;
  const M=new Map(),visited=new Set();
  for(const r of P.nodes){if(!Array.isArray(r)||r.length!==5||!valid(r[0],1,A)||!valid(r[1],0,F)||!valid(r[2],0,s)||typeof r[3]!=="boolean"||M.has(key(...r.slice(0,3))))return false;M.set(key(...r.slice(0,3)),r)}
  function check(B,U,t,w){
   const k=key(B,U,t),r=M.get(k);if(!r||r[3]!==w)return false;if(visited.has(k))return true;
   let b=budget-total;for(let i=0;i<n;i++)if(U&(1<<i))b+=c[i];if(b<0)return false;
   let first=-1,terminal=true;for(let j=0;j<N;j++)if(B&(1<<j)){if(first<0)first=j;else if(q[j]!==q[first])terminal=false}
   const rule=r[4];if(terminal){if(!w||rule!==null)return false;visited.add(k);return true}
   function child(i,mask,all){
    let v=U^(1<<i),parts=[];for(let j=0;j<N;j++)if(B&(1<<j)){let f=0;for(let h=0;h<N;h++)if((B&(1<<h))&&X[h][i]===X[j][i])f|=1<<h;if(!parts.includes(f))parts.push(f)}
    if(all){for(const f of parts)if(!check(f,v,t,true))return false;return !t||check(B,v,t-1,true)}
    if(mask===0)return t>0&&check(B,v,t-1,false);
    return parts.includes(mask)&&check(mask,v,t,false);
   }
   if(w){if(!valid(rule,0,n-1)||!(U&(1<<rule))||c[rule]>b||!child(rule,0,true))return false}
   else{if(!Array.isArray(rule))return false;let k=0;for(let i=0;i<n;i++)if((U&(1<<i))&&c[i]<=b){let r=rule[k++];if(!Array.isArray(r)||r.length!==2||r[0]!==i||!valid(r[1],0,A)||!child(i,r[1],false))return false}if(k!==rule.length)return false}
   visited.add(key(B,U,t));return true;
  }
  if(!check(A,F,s,want)||visited.size!==M.size)return false;
 }
 return true;
 }catch{return false}
}
// Specialized baseline: full cube, repeated direct coordinate observations, full parity.
function parityProfile(X,q,groups){
 const d=groups.length,n=X[0].length,N=X.length;if(N!==2**d||groups.some(g=>!g.length)||groups.flat().length!==n||new Set(groups.flat()).size!==n)return false;
 let seen=new Set();for(let j=0;j<N;j++){let v=0,p=0;for(let k=0;k<d;k++){let x=X[j][groups[k][0]];if((x!==0&&x!==1)||groups[k].some(i=>X[j][i]!==x))return false;v|=x<<k;p^=x}if(p!==q[j]||seen.has(v))return false;seen.add(v)}return true;
}
function factor(groups,c,s){if(groups.some(g=>g.length<=s))return null;let V=Array(s+1).fill(0);
 for(const g of groups){let w=g.map(i=>c[i]).sort((a,b)=>a-b),pref=[];for(let i=0;i<=s;i++)pref[i]=w[i]+(i?pref[i-1]:0);V=V.map((_,b)=>Math.max(...Array.from({length:b+1},(_,f)=>V[b-f]+pref[f])))}
 return V[s];
}
const stats={models:0,contracts:0,finite:0,impossible:0,zero:0,referenceStates:0,receiptNodes:0,receiptBytes:0,smallerReceipts:0,rejectedMutations:0,referenceMs:0,produceMs:0,verifyMs:0};
const structured={models:0,contracts:0,referenceMs:0,produceMs:0,verifyMs:0,profileMs:0,factorMs:0,receiptNodes:0,referenceStates:0,receiptBytes:0};
const clone=x=>JSON.parse(JSON.stringify(x));
function test(X,q,c,s,group){
 let a=now(),r=reference(X,q,c,s),dt=now()-a;a=now();let p=produce(X,q,c,s,r),pt=now()-a;a=now();assert(verify(X,q,c,s,r.value,p),"valid receipt");let vt=now()-a;
 const nodes=p.proofs.reduce((x,y)=>x+y.nodes.length,0),bytes=JSON.stringify(p).length;
 assert(nodes<=2*r.memo.size,"two root bound");
 let changed=0;function reject(p2,e=r.value,XX=X,qq=q,cc=c,ss=s){assert(!verify(XX,qq,cc,ss,e,p2),"bad receipt accepted");changed++}
 reject({...p,scope:p.scope+" "});reject(p,r.value===null?0:null);
 let cc=c.slice();cc[0]++;reject(p,r.value,X,q,cc,s);
 let qq=q.slice();qq[0]++;reject(p,r.value,X,qq,c,s);
 let bad=clone(p);bad.proofs[0].nodes.pop();reject(bad);
 bad=clone(p);bad.proofs[0].nodes.push(bad.proofs[0].nodes[0]);reject(bad);
 if(p.proofs.length===2){bad=clone(p);bad.proofs.pop();reject(bad)}
 for(let i=0;i<p.proofs.length;i++){let ix=p.proofs[i].nodes.findIndex(row=>!row[3]&&Array.isArray(row[4])&&row[4].length);if(ix>=0){bad=clone(p);bad.proofs[i].nodes[ix][4].pop();reject(bad);break}}
 for(let i=0;i<p.proofs.length;i++){let ix=p.proofs[i].nodes.findIndex(row=>row[3]&&typeof row[4]==="number");if(ix>=0){bad=clone(p);bad.proofs[i].nodes[ix][4]=c.length;reject(bad);break}}
 stats.contracts++;stats.finite+=r.value!==null;stats.impossible+=r.value===null;stats.zero+=r.value===0;stats.referenceStates+=r.memo.size;stats.receiptNodes+=nodes;stats.receiptBytes+=bytes;stats.smallerReceipts+=nodes<r.memo.size;stats.rejectedMutations+=changed;stats.referenceMs+=dt;stats.produceMs+=pt;stats.verifyMs+=vt;
 if(group){a=now();let v=factor(group,c,s);structured.factorMs+=now()-a;assert(v===r.value,"factor reference");structured.contracts++;structured.referenceMs+=dt;structured.produceMs+=pt;structured.verifyMs+=vt;structured.receiptNodes+=nodes;structured.referenceStates+=r.memo.size;structured.receiptBytes+=bytes}
}
for(let i=0;i<100;i++){const N=3+rnd(6),n=2+rnd(5),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=X.map(()=>rnd(3));stats.models++;for(let s=0;s<=2;s++)test(X,q,Array.from({length:n},()=>1+rnd(9)),s,null)}
for(let j=0;j<20;j++){let d=2+j%3,groups=[],n=0;for(let k=0;k<d;k++){let r=2+rnd(2);groups.push(Array.from({length:r},()=>n++))}let X=Array.from({length:2**d},(_,v)=>groups.flatMap((g,k)=>g.map(()=>v>>k&1))),q=X.map((_,v)=>ids(v).length%2);let a=now();assert(parityProfile(X,q,groups),"profile");structured.profileMs+=now()-a;stats.models++;structured.models++;for(let s=0;s<=2;s++)test(X,q,Array.from({length:n},()=>1+rnd(9)),s,groups)}
const X=[[0,0],[1,1]],q=[0,1],c=[1,3],r=reference(X,q,c,0),p=produce(X,q,c,0,r);
assert(r.value===1,"cheap optimum");
const forged={scope:scope(X,q,c,0),value:3,proofs:[{budget:3,win:true,nodes:[[1,1,0,true,null],[2,1,0,true,null],[3,3,0,true,1]]},{budget:2,win:false,nodes:[[3,3,0,false,[]]]}]};
assert(!verify(X,q,c,0,3,forged),"optimistic policy forged exact");
const re=reference(X,q,c,1),pe=produce(X,q,c,1,re);assert(re.value===4,"paid erasure");
const broken=clone(pe),erasure=broken.proofs[0].nodes.findIndex(row=>row[0]===3&&row[1]!==3&&row[2]===0);
assert(erasure>=0,"erasure child found");broken.proofs[0].nodes.splice(erasure,1);assert(!verify(X,q,c,1,4,broken),"omitted erasure");
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",stats,structured,negative:{expensiveFeasiblePolicy:3,trueOptimum:1,forgedExactRejected:true,oneErasureOptimum:4,missingErasureRejected:true},elapsedMs:now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01 P3/G0 boundary, 2026-12-07. Parent f05077d8cd2b5d04d3e4dab36b24e03b32a711db; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. No merge.
ANALYTIC_PROOF_CANDIDATE + FINITE, NOT FORMAL. Freeze further local simulation optimization; instead provide a source-bound proof of exact optimum, independently checkable without running Bellman or trusting pruning. Profile: finite nonempty explicit table, deterministic nondestructive labelled one-shot experiments, positive integer costs paid also on failures, at most s globally visible adversarial erasures, deterministic exact query. State (B,U,t) with nonempty belief B, unused labels U, remaining loss budget t. A successful observation i yields every nonempty fiber B_y; an erased observation leaves B unchanged and decreases t, allowed iff t>0. All actions remove i and pay c_i. Terminal iff q constant on B. For integer remaining budget b>=0, W is true on terminals, otherwise W iff some affordable i has W true at every legal successor with b-c_i. This holds by induction on |U|; negation is nonterminal and for every affordable i some legal successor is losing. No available affordable action gives loss in nonterminal states. This is standard AND/OR duality adapted to this source contract, no novelty claim.

Exact finite optimum v>0 iff W(v) and not W(v-1); v=0 needs W(0) only; impossible iff not W(C) where C=sum c_i (one-shot positive costs). Every successful policy costs at most C, so the latter proves infeasibility, not merely failure at a finite arbitrary budget. At each root threshold B0, residual budget is B0-C+sum_{i in U} c_i; it depends only on U, not order. This permits sharing nodes by (B,U,t) inside each threshold DAG without storing residual budget. At most two roots, and if D is the number of reachable states in complete unpruned Bellman including terminal states, the combined witness DAG has at most 2D nodes; no claim of subexponential size, shortest proof, or general speedup. Soundness of checker follows by induction on |U|; all child obligations reconstructed directly from external model. Completeness of proof system follows from W recursion by selecting a winning action or a losing successor per affordable action. Receiver requires exact external source/query/cost/erasure scope and external requested value, validates terminal status, legal edges and full coverage, rejects duplicates and unused nodes. It is independent of producer recurrence (no calls to solver), but shares exact source schema, elementary arithmetic and mask implementation. Scope is exact JSON equality for primitive integer arrays, not authenticated provenance, canonical semantic equivalence, or hardened parser. Runtime scope N<=24 n<=12, exact safe integer costs and total; all tests small. Trust external input validation, JS runtime and verifier implementation; this is not a machine-kernel-checked proof and not a Corsa verdict. Proof DAG is a portable policy/optimality receipt, not a reconstruction of hidden original states.

Red team: q is one bit read by either of two redundant labelled sensors, costs 1 and 3. At s=0 expensive action gives a valid upper bound 3, but true optimum is 1; forged lower proof omitting cheap action rejected. At s=1 exact paid optimum is 4, and deleting a legal erasure successor from upper proof is rejected. Thus feasible policy alone or verified local pruning alone does not prove optimality. Previous lazy certificate only proves safe pruning; this round's receipt validates a complete optimum claim independently of that optimization. This does not retroactively validate previous solver outputs.

Independent structured comparator: earlier factorized paid erasure theorem, applied only to explicitly validated full Boolean cube with repeated direct coordinate readings and full parity query. Every coordinate must be learned; if any group has <=s labels, impossible. Otherwise sort each group's weights and use max-plus convolution over loss allocations summing to s of prefix costs of lengths f_i+1. Upper tries cheapest readings until success, lower erases first f_i attempted labels in each group for any preselected allocation, so cost >= cheapest f_i+1 sum. Exact known structured baseline; grouping supplied by generator, not general discovery. Timings coarse Date.now single run, producer timings EXCLUDE reference optimization used by producer; verification includes checker plus external scope rebuild, no serialization time. Factor timing may be zero at millisecond resolution and is not a claim of zero cost. Structured baseline not a portable independent receipt and no equal-assurance speed claim. Count receipt nodes vs full memo entries, not bytes or measured RAM. Receipt JSON ASCII length including source, not runtime memory. 100 seeded ternary tables plus 20 structured full cubes, three cost/budget contracts each; duplicates possible, not exhaustive. Mutation count is test events, not independent theorem proofs. Exact receipt compared against direct numerical reference, 60 structured contracts also specialized factor; actual two extra red-team cases counted separately.

Literature: Allis et al. proof/disproof search for DAGs, https://doi.org/10.3233/ICG-1994-17203 ; Necula proof-carrying code https://doi.org/10.1145/263699.263712 ; certifying algorithms McConnell et al. https://doi.org/10.1016/j.cosrev.2010.09.009 . Classical AND/OR proof rules and certifying computation, not a claim of academic priority. Main README/proof policy, 13 open PR summaries, parent lazy code, factorized paid-erasure, P3 closure, G0 endpoint source binding and uncompiled Lean draft read; program PDF relevant retrieved sections. Original OMEGA-006 packet/translator and full historical evidence bundle unavailable in retrieved results; no actual Corsa/Olivia run, no Lean/lake/Coq installed on current container, no external formal proof executed. G0 OPEN/G1 LOCKED, NX-01 PARTIAL, OMEGA-006 UNKNOWN. Peak RAM, energy, discovery, authenticated dependency verification, independent third-party implementation and strongest equal-assurance cost NOT MEASURED. NEXT: implement budget-proof kernel in a named proof assistant and source table parser correctness; cross-check actual Corsa contract or independent proof checker without claiming historical OMEGA-006 identity. Do not expand local pruning before trusted linkage. No automatic promotion or merge.
Actual archived execution (second run):
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",
  "stats": {
    "models": 120,
    "contracts": 360,
    "finite": 188,
    "impossible": 172,
    "zero": 18,
    "referenceStates": 800292,
    "receiptNodes": 21760,
    "receiptBytes": 869971,
    "smallerReceipts": 340,
    "rejectedMutations": 2824,
    "referenceMs": 9488,
    "produceMs": 359,
    "verifyMs": 459
  },
  "structured": {
    "models": 20,
    "contracts": 60,
    "referenceMs": 9319,
    "produceMs": 293,
    "verifyMs": 390,
    "profileMs": 0,
    "factorMs": 2,
    "receiptNodes": 16244,
    "referenceStates": 762299,
    "receiptBytes": 666697
  },
  "negative": {
    "expensiveFeasiblePolicy": 3,
    "trueOptimum": 1,
    "forgedExactRejected": true,
    "oneErasureOptimum": 4,
    "missingErasureRejected": true
  },
  "elapsedMs": 10562
}
*/
