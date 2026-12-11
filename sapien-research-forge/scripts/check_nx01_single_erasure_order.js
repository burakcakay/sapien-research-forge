function research(){
"use strict";
const assert=(v,m)=>{if(!v)throw Error(m)}, bit=i=>1n<<BigInt(i), pc=x=>{let n=0;while(x){x&=x-1n;n++}return n}, has=(x,i)=>!!(x&bit(i));
function source(A,q,c){
 const n=A.length, piv=new Map(), ker=[];let particular=null;
 for(let i=0;i<n;i++){let v=A[i],x=bit(i);while(v){let j=v.toString(2).length-1,b=piv.get(j);if(!b){piv.set(j,[v,x]);break}v^=b[0];x^=b[1]}if(!v)ker.push(x)}
 let v=q,x=0n;while(v){let j=v.toString(2).length-1,b=piv.get(j);if(!b)return [];v^=b[0];x^=b[1]}particular=x;
 let S=[particular];for(let b of ker)S.push(...S.map(x=>x^b));return S;
}
function weight(x,c){let w=0;for(let i=0;i<c.length;i++)if(has(x,i))w+=c[i];return w}
function trial(S,c,B){
 let lower=[], checks=0;
 for(let R of S){
  let U=R,rev=[];
  while(U){let found=false;for(let i=0;i<c.length&&!found;i++)if(has(U,i))for(let T of S){checks++;if(!has(T,i)&&weight(U|T,c)<=B){rev.push([i,T]);U^=bit(i);found=true;break}}
   if(!found)break;
  }
  if(!U)return {ok:true,order:rev.reverse(),checks};
  lower.push(U);
 }
 return {ok:false,cores:lower,checks}
}
function solve(A,q,c){
 let S=source(A,q,c),max=c.reduce((a,b)=>a+b,0),hi=max,lo=0,t=trial(S,c,hi),checks=t.checks;
 if(!t.ok)return {S,value:null,lower:t.cores,checks};
 while(lo<hi){let m=Math.floor((lo+hi)/2),r=trial(S,c,m);checks+=r.checks;if(r.ok)hi=m;else lo=m+1}
 let up=trial(S,c,lo),dn=trial(S,c,lo-1);assert(up.ok&&!dn.ok,"search");return {S,value:lo,order:up.order,lower:dn.cores,checks:checks+up.checks+dn.checks}
}
// Independent receiver: row rank, direct XOR checks, full affine support coverage by cardinality.
// It never calls source(), trial(), solve() or the minimax reference.
function receive(A,q,c,p){
 try{
 let n=A.length;if(!n||n>256||typeof q!=="bigint"||q<=0n||q.toString(2).length>256||A.some(a=>typeof a!=="bigint"||a<0n||a.toString(2).length>256)||c.length!==n||c.some(w=>!Number.isSafeInteger(w)||w<=0)||!Number.isSafeInteger(c.reduce((a,b)=>a+b,0)))return false;
 let lim=bit(n),rows=[],aug=[];
 for(let j=0;j<Math.max(q.toString(2).length,...A.map(a=>a.toString(2).length));j++){let r=0n;for(let i=0;i<n;i++)if(has(A[i],j))r|=bit(i);rows.push(r);aug.push(r|(has(q,j)?lim:0n))}
 function rank(X){X=X.slice();let k=0;for(let j=0;j<=n;j++){let z=X.findIndex((v,i)=>i>=k&&has(v,j));if(z<0)continue;[X[z],X[k]]=[X[k],X[z]];for(let i=k+1;i<X.length;i++)if(has(X[i],j))X[i]^=X[k];k++}return k}
 let r=rank(rows),consistent=rank(aug)===r,h=n-r;if(h>16)return false;
 const valid=T=>{if(typeof T!=="bigint"||T<0n||T>=lim)return false;let a=0n;for(let i=0;i<n;i++)if(has(T,i))a^=A[i];return a===q};
 let S=p.S;if(!Array.isArray(S)||S.length!==(consistent?2**h:0)||new Set(S).size!==S.length||!S.every(valid))return false;
 let B=p.value===null?c.reduce((a,b)=>a+b,0)+1:p.value;
 if(!Number.isSafeInteger(B)||B<1||!Array.isArray(p.lower)||p.lower.length!==S.length)return false;
 for(let j=0;j<S.length;j++){let U=p.lower[j];if(typeof U!=="bigint"||U<=0n||(U&S[j])!==U)return false;for(let i=0;i<n;i++)if(has(U,i))for(let T of S)if(!has(T,i)&&weight(U|T,c)<B)return false}
 if(p.value===null)return true;
 if(!Array.isArray(p.order)||!p.order.length)return false;
 let P=0n;for(let pair of p.order){if(!Array.isArray(pair)||pair.length!==2)return false;let [i,T]=pair;if(!Number.isInteger(i)||i<0||i>=n||has(P,i)||!valid(T)||has(T,i)||weight(P|bit(i)|T,c)>B)return false;P|=bit(i)}
 return valid(P)&&weight(P,c)<=B;
 }catch{return false}
}
// Literal-world zero-branch minimax: indistinguishable pair relative to zero,
// independent of XOR support enumeration. Full domain => zero branch lower,
// parity-span property makes this also an upper on all value branches.
function reference(A,q,c){
 let n=A.length,N=1<<n, k=Math.max(...A.map(a=>a.toString(2).length),q.toString(2).length), blockers=[];
 A=A.map(Number);q=Number(q);
 function parity(v){let p=0;while(v){p^=1;v&=v-1}return p}
 for(let u=0;u<1<<k;u++)if(parity(u&q)){let m=0;for(let i=0;i<n;i++)if(parity(u&A[i]))m|=1<<i;blockers.push(m)}
 let good=Array.from({length:N},(_,m)=>blockers.every(b=>!!(b&m))), memo=new Map(), INF=1e9;
 function f(P,E){if(good[P])return 0;let key=P+N*E;if(memo.has(key))return memo.get(key);let v=INF;for(let i=0;i<n;i++)if(!((P|E)>>i&1)){let z=f(P|1<<i,E);if(!E)z=Math.max(z,f(P,1<<i));v=Math.min(v,c[i]+z)}memo.set(key,v);return v}
 let value=f(0,0);return {value:value>=INF?null:value,states:memo.size}
}
const stats={contracts:0,finite:0,infeasible:0,referenceStates:0,recoverySupports:0,rejected:0,greedyChecks:0}, t0=Date.now();let example=null,shortestBad=null;
function check(A,q,c){
 let p=solve(A,q,c),r=reference(A,q,c);assert(p.value===r.value,"minimax mismatch "+A+" q="+q);assert(receive(A,q,c,p),"receipt rejected");
 stats.contracts++;stats.referenceStates+=r.states;stats.recoverySupports+=p.S.length;stats.greedyChecks+=p.checks;
 if(p.value===null)stats.infeasible++;else{
 stats.finite++;
 let m=[{...p,value:p.value-1},{...p,value:p.value+1},{...p,order:[]},{...p,lower:p.lower.slice(1)},{...p,S:p.S.slice(1)}];
 for(let v of m){assert(!receive(A,q,c,v),"bad cert");stats.rejected++}
 if(!shortestBad){let min=Math.min(...p.S.map(x=>weight(x,c))),short=p.S.filter(x=>weight(x,c)===min);
 if(!trial(short.length===p.S.length?p.S:[],c,p.value).ok&&short.every(R=>{let U=R;while(U){let i=c.findIndex((_,i)=>has(U,i)&&p.S.some(T=>!has(T,i)&&weight(U|T,c)<=p.value));if(i<0)return true;U^=bit(i)}return false}))shortestBad={A:A.map(String),q:String(q),c,opt:p.value,shortest:min,chosen:p.order.map(([i])=>i)};
 }
 } 
 if(!example&&p.value!==null&&p.order.length>1){let R=p.order.reduce((a,[i])=>a|bit(i),0n);let rev=p.order.slice().reverse().map(([i])=>i),P=0n,bad=false;for(let i of rev){if(!p.S.some(T=>!has(T,i)&&weight(P|bit(i)|T,c)<=p.value))bad=true;P|=bit(i)}if(bad)example={A:A.map(String),q:String(q),c,opt:p.value,good:p.order.map(([i])=>i),bad:rev}}
}
for(let M=1;M<128;M++){let A=Array.from({length:7},(_,i)=>i+1).filter((_,i)=>M>>i&1).map(BigInt);for(let q=1;q<8;q++){check(A,BigInt(q),A.map(()=>1));check(A,BigInt(q),A.map((a,i)=>1+(Number(a)*3+i)%5))}}
let seed=20261207;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
for(let t=0;t<160;t++){let n=3+rand(6),A=Array.from({length:n},()=>BigInt(rand(16)));check(A,BigInt(1+rand(15)),A.map(()=>1+rand(9)))}
let smallMs=Date.now()-t0, large=[];
for(let n of [32,64,128]){let A=Array.from({length:n-1},(_,i)=>bit(i));A.push(A.reduce((a,b)=>a^b,0n));let q=A.slice(0,Math.floor(n/3)).reduce((a,b)=>a^b,0n),c=A.map(()=>1),t=Date.now(),p=solve(A,q,c),prod=Date.now()-t;t=Date.now();assert(receive(A,q,c,p),"large receiver");let ver=Date.now()-t;assert(p.value===n,"two disjoint supports");large.push({n,nullity:1,supports:p.S.length,value:p.value,producerMs:prod,verifierMs:ver,checks:p.checks,certificateBytes:JSON.stringify(p,(_,v)=>typeof v==="bigint"?v.toString():v).length})}
return {stats,example,shortestBad,smallMs,large,elapsedMs:Date.now()-t0};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3 2026-12-07. Parent cf30070815b4ebeebb1281adccb8a14979405444; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: full GF(2)^k, nonzero parity q, labelled linear nondestructive observations with positive integer costs, one attempt per coordinate, at most ONE visible adversarial erasure. No substitutions, prior, or destructive actions.
Let S={R subset of [n]: XOR_{i in R} a_i=q}. All supports, not just inclusion-minimal. q identifiable iff q in span of successful observations; necessity by annihilator twin. On zero true state any deterministic policy has a no-erasure primary path. Its successful observations contain a recovery support R. Delete observations outside R; if erasure at retained i, previous retained prefix P is contained in old prefix, and a recovery support T excluding i exists from old successful observations after failure. Cost of P union {i} union T <= old path cost. Thus it suffices to optimize over primary supports R and orders. Conversely a primary order and, for each possible single erasure at i, a support T excluding i with cost(P union {i} union T)<=B give a valid policy on every state: read just missing T coordinates after erasure. No-erasure cost <=B. All costs strictly positive.
For a fixed R, backward peeling from U=R: choose any i in U for which there exists T in S excluding i with cost(U union T)<=B, place i last among U, remove i and repeat. If a feasible order exists its last item satisfies the test; moving any eligible item to last preserves feasibility because other prefixes only shrink. If peeling stalls on nonempty U, for any proposed primary order take the last member i of U; erasing it forces reading a set containing U union some T excluding i, hence exceeds B (or no recovery possible). This is an independently checkable lower obstruction. Exact minimax:
A = min_{R in S} max_{empty != U subset R} min_{i in U, T in S, i notin T} cost(U union T)
with min empty=+infinity. Empty S is infeasible. For each R a stuck U at B-1 proves lower, and a single feasible order/recourse list at B proves upper. For infeasible contract use B=sum costs as lower obstruction; all finite policies cost <=sum costs. Fixed no-skip order with early stopping has same optimal worst-case as fixed batch: if every branch stops by prefix length j then prefix j is a robust set, otherwise an adversarial branch needs more. This does not apply to skipping or weighted outcome-dependent reordering.
All XOR supports form affine solution space, either empty or size 2^h, h=n-rank(A). Column elimination generates them, independent row elimination and exact source XOR tests plus distinctness and cardinality certify completeness. One threshold trial <= O(n^2 4^h) support-pair probes; this implementation scans n bits per weighted union, hence O(n^3 4^h) arithmetic plus input elimination, bit lengths and cost arithmetic. Binary search adds log(sum costs); FPT in nullity, not a general polynomial algorithm. Receipt uses O(n 2^h) bits for support/core masks plus upper order/recourse (up to O(n^2) bits); JSON sizes include metadata, decimal representation. Receiver bound h<=16 is a prototype limit, not a hostile-resource guarantee. No general superiority over strong syndrome decoding or optimized minimax. Classic related work Westerback et al. https://doi.org/10.1109/TIT.2016.2598149 and Berlekamp/McEliece/van Tilborg https://doi.org/10.1109/TIT.1978.1055873; academic priority not established.
Independent small reference uses zero-branch adversarial indistinguishability masks, not XOR supports. Unit and weighted cases, duplicate/zero columns in seeded draws; counts are checks, not distinct mathematical discoveries. Large near-full-rank examples are structural fixtures, not independently exhaustive minimax. No real physical reading, external formal proof, actual Olivia/Corsa, strongest baseline, peak RAM, energy, discovery, dependency verification or equal-assurance speed measured. Main README/registry, 13 open PR titles, PR #27 metadata/changed paths, P1/P2, G0 source-binding and previous acquisition reports plus program PDF excerpts read. Original full proof package/OMEGA-006 packet/translator unavailable in this run; G0 OPEN/G1 LOCKED, NX-01 PARTIAL; no merge. NEXT: formalize peeling and affine-list completeness in independent kernel; investigate multi-erasure obstruction separately, do not assume monotonicity with residual erasure budget.
Actual V8 execution:
{
  "stats": {
    "contracts": 1938,
    "finite": 764,
    "infeasible": 1174,
    "referenceStates": 85584,
    "recoverySupports": 4650,
    "rejected": 3820,
    "greedyChecks": 242855
  },
  "example": {
    "A": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "q": "6",
    "c": [
      4,
      3,
      2,
      1,
      5
    ],
    "opt": 10,
    "good": [
      3,
      1
    ],
    "bad": [
      1,
      3
    ]
  },
  "shortestBad": {
    "A": [
      "1",
      "3",
      "4",
      "5",
      "6"
    ],
    "q": "4",
    "c": [
      4,
      1,
      5,
      4,
      3
    ],
    "opt": 12,
    "shortest": 5,
    "chosen": [
      0,
      3
    ]
  },
  "smallMs": 451,
  "large": [
    {
      "n": 32,
      "nullity": 1,
      "supports": 2,
      "value": 32,
      "producerMs": 1,
      "verifierMs": 0,
      "checks": 424,
      "certificateBytes": 261
    },
    {
      "n": 64,
      "nullity": 1,
      "supports": 2,
      "value": 64,
      "producerMs": 4,
      "verifierMs": 2,
      "checks": 980,
      "certificateBytes": 695
    },
    {
      "n": 128,
      "nullity": 1,
      "supports": 2,
      "value": 128,
      "producerMs": 16,
      "verifierMs": 9,
      "checks": 2216,
      "certificateBytes": 2133
    }
  ],
  "elapsedMs": 484
}
*/
