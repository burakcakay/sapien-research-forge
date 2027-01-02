function research(){
"use strict";
const assert=(x,m)=>{if(!x)throw Error(m)}, bit=i=>1n<<BigInt(i), has=(x,i)=>(x&bit(i))!==0n, sum=a=>a.reduce((x,y)=>x+y,0), xor=a=>a.reduce((x,y)=>x^y,0n);
const stats={sources:0,admitted:0,rejectedProfile:0,admittedGeneric:0,referenceStates:0,fixedChecks:0,exactContracts:0,impossibleContracts:0,mutationRejects:0,strictPaid:0,producerMs:0,verifierMs:0,referenceMs:0,dpTransitions:0};
const started=Date.now();
function reduce(A,q){
 let n=A.length,k=0,z=q|A.reduce((x,y)=>x|y,0n);while(z){k++;z>>=1n}
 let R=[];for(let j=0;j<k;j++){let r=has(q,j)?bit(n):0n;for(let i=0;i<n;i++)if(has(A[i],j))r|=bit(i);R.push(r)}
 let piv=[],r=0;
 for(let i=0;i<n;i++){let t=R.findIndex((x,j)=>j>=r&&has(x,i));if(t<0)continue;[R[r],R[t]]=[R[t],R[r]];for(let j=0;j<R.length;j++)if(j!==r&&has(R[j],i))R[j]^=R[r];piv.push(i);r++}
 return {rows:R.slice(0,r),piv,consistent:!R.slice(r).some(x=>x!==0n)};
}
function rank(A){let b=new Map();for(let x of A){while(x){let p=x&-x;if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}}return b.size}
function produce(A,q){
 let n=A.length,R=reduce(A,q);if(!R.consistent)return null;
 let free=Array.from({length:n},(_,i)=>i).filter(i=>!R.piv.includes(i)),row=new Map(R.piv.map((p,i)=>[p,R.rows[i]])),groups=[],by=new Map();
 for(let i=0;i<n;i++){let sig=0n;if(row.has(i)){let v=row.get(i);if(has(v,n))sig|=1n;free.forEach((f,j)=>{if(has(v,f))sig|=bit(j+1)})}else sig=bit(free.indexOf(i)+1);if(sig===0n)continue;let key=String(sig);if(!by.has(key)){by.set(key,groups.length);groups.push([])}groups[by.get(key)].push(i)}
 let B=groups.map(g=>xor(g.map(i=>A[i]))),Q=reduce(B,q),used=new Set(),blocks=[];if(!Q.consistent)return null;
 for(let r of Q.rows){let ids=B.map((_,i)=>i).filter(i=>has(r,i));if(ids.some(i=>used.has(i)))return null;ids.forEach(i=>used.add(i));blocks.push({ids,rhs:has(r,B.length)?1:0})}
 return {groups,blocks};
}
// Independent receiver: certify entire affine solution family, not just claimed minimal supports.
function verify(A,q,p){
 if(!p||!Array.isArray(p.groups)||!Array.isArray(p.blocks))return false;
 let n=A.length,M=p.groups.length,used=new Set(),occupied=new Set();
 for(let g of p.groups){if(!Array.isArray(g)||!g.length)return false;for(let i of g){if(!Number.isInteger(i)||i<0||i>=n||used.has(i))return false;used.add(i)}}
 let B=p.groups.map(g=>xor(g.map(i=>A[i]))),base=0n;
 for(let b of p.blocks){if(![0,1].includes(b.rhs)||!Array.isArray(b.ids)||!b.ids.length)return false;for(let i of b.ids){if(!Number.isInteger(i)||i<0||i>=M||occupied.has(i))return false;occupied.add(i)}
 let a=B[b.ids[0]];if(b.rhs)base^=a;for(let i of b.ids.slice(1))if(B[i]!==a)return false}
 for(let i=0;i<M;i++)if(!occupied.has(i)&&B[i]!==0n)return false;
 return base===q&&M-p.blocks.length===n-rank(A);
}
function profile(p,c,s){
 let rows=p.blocks.filter(b=>b.rhs).map(b=>b.ids.map(i=>sum(p.groups[i].map(j=>c[j]))).sort((a,b)=>a-b));
 let delta=Math.min(...rows.map(x=>x.length));
 if(s>=delta)return {delta,adaptive:null,fixed:null,offline:null,steps:0};
 let V=Array(s+1).fill(0),L=V.slice(),steps=0;
 for(let w of rows){let pref=[],t=0;for(let x of w){t+=x;pref.push(t)}
 let v=[],l=[];for(let b=0;b<=s;b++){let a=-1,d=-1;for(let f=0;f<=b;f++){steps++;a=Math.max(a,V[b-f]+pref[f]);d=Math.max(d,L[b-f]+w[f])}v[b]=a;l[b]=d}V=v;L=l}
 return {delta,adaptive:V[s],fixed:sum(rows.map(w=>sum(w.slice(0,s+1)))),offline:L[s],steps};
}
// Different reference: enumerate successful sets by annihilator-free spans, then uncompressed Bellman.
function oracle(A,q,c,s){
 let n=A.length,N=1<<n,F=N-1,pc=new Uint8Array(N),cost=new Uint32Array(N),good=new Uint8Array(N),INF=sum(c)+1;
 for(let m=0;m<N;m++){if(m){let b=m&-m,j=31-Math.clz32(b);pc[m]=pc[m^b]+1;cost[m]=cost[m^b]+c[j]}let S=new Set([0n]);for(let j=0;j<n;j++)if(m>>j&1)for(let x of [...S])S.add(x^A[j]);good[m]=S.has(q)?1:0}
 let delta=n+1,fixed=INF,offline=0;
 for(let e=0;e<N;e++)if(!good[F^e])delta=Math.min(delta,pc[e]);
 if(s>=delta)return {delta,adaptive:null,fixed:null,offline:null,states:0,checks:0};
 let checks=0;
 for(let m=0;m<N;m++){if(cost[m]>=fixed||!good[m])continue;let safe=true;for(let d=m;;d=(d-1)&m){if(pc[d]<=s){checks++;if(!good[m^d]){safe=false;break}}if(!d)break}if(safe)fixed=cost[m]}
 for(let e=0;e<N;e++)if(pc[e]===s){let v=INF,R=F^e;for(let p=R;;p=(p-1)&R){if(good[p])v=Math.min(v,cost[p]);if(!p)break}offline=Math.max(offline,v)}
 let memo=new Map();
 function f(P,E){if(good[P])return 0;let key=P+N*E;if(memo.has(key))return memo.get(key);let v=INF;for(let j=0;j<n;j++){let b=1<<j;if((P|E)&b)continue;let w=f(P|b,E);if(pc[E]<s)w=Math.max(w,f(P,E|b));v=Math.min(v,INF,c[j]+w)}memo.set(key,v);return v}
 return {delta,adaptive:f(0,0),fixed,offline,states:memo.size,checks};
}
let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function make(sizes,extra=0){
 let A=[],c=[],r=sizes.length,d=r,q=bit(r)-1n;
 sizes.forEach((w,i)=>w.forEach(len=>{let v=bit(i);for(let j=1;j<len;j++){let b=bit(d++);A.push(b);c.push(1+rnd(9));v^=b}A.push(v);c.push(1+rnd(9))}));
 for(let j=0;j<extra;j++){A.push(bit(d++));c.push(1+rnd(9))}
 // Hide original groups by invertible output-space row additions and sensor permutation.
 for(let j=0;j<2*d;j++){let a=rnd(d),b=rnd(d);if(a===b)continue;let T=x=>has(x,a)?x^bit(b):x;A=A.map(T);q=T(q)}
 for(let j=A.length-1;j>0;j--){let t=rnd(j+1);[A[j],A[t]]=[A[t],A[j]];[c[j],c[t]]=[c[t],c[j]]}
 return {A,q,c};
}
function test(A,q,c,generic=false){
 stats.sources++;let z=Date.now(),p=produce(A,q);stats.producerMs+=Date.now()-z;
 if(!p){stats.rejectedProfile++;return false}
 stats.admitted++;if(generic)stats.admittedGeneric++;
 z=Date.now();assert(verify(A,q,p),"source binding");stats.verifierMs+=Date.now()-z;
 let muts=[JSON.parse(JSON.stringify(p)),JSON.parse(JSON.stringify(p)),JSON.parse(JSON.stringify(p))];
 if(p.groups.length){muts[0].groups[0].push(p.groups[0][0]);assert(!verify(A,q,muts[0]),"duplicate");stats.mutationRejects++;muts[1].groups.splice(0,1);assert(!verify(A,q,muts[1]),"missing group");stats.mutationRejects++}
 if(p.blocks.length){muts[2].blocks[0].rhs^=1;assert(!verify(A,q,muts[2]),"rhs");stats.mutationRejects++}
 for(let s=0;s<=Math.min(2,A.length);s++){
 z=Date.now();let v=profile(p,c,s);stats.producerMs+=Date.now()-z;stats.dpTransitions+=v.steps;
 z=Date.now();let w=oracle(A,q,c,s);stats.referenceMs+=Date.now()-z;
 for(let k of ["delta","adaptive","fixed","offline"])assert(v[k]===w[k],"oracle mismatch "+k+" "+JSON.stringify({v,w,p}));
 stats.exactContracts++;stats.referenceStates+=w.states;stats.fixedChecks+=w.checks;if(v.adaptive===null)stats.impossibleContracts++;else if(v.adaptive>v.offline)stats.strictPaid++;
 }
 return true;
}
for(let m=1;m<128;m++){let A=Array.from({length:7},(_,i)=>BigInt(i+1)).filter((_,i)=>m>>i&1);for(let q=1n;q<=7n;q++)test(A,q,A.map((_,i)=>1+(i*3+m)%7),true)}
for(let t=0;t<120;t++){let r=1+rnd(3),sizes=Array.from({length:r},()=>Array.from({length:1+rnd(3)},()=>1+rnd(3)));if(sum(sizes.flat())>9){t--;continue}let {A,q,c}=make(sizes);assert(test(A,q,c),"hidden family rejected")}
let large=[];
for(let [r,b,len,s] of [[4,4,2,3],[16,8,2,5],[32,16,2,10]]){
 let {A,q,c}=make(Array.from({length:r},()=>Array(b).fill(len)));
 let t=Date.now(),p=produce(A,q),production=Date.now()-t;assert(p,"large detection");
 t=Date.now();assert(verify(A,q,p),"large binding");let verification=Date.now()-t;
 t=Date.now();let v=profile(p,c,s),solve=Date.now()-t;
 large.push({n:A.length,groups:p.groups.length,components:p.blocks.length,s,...v,production,verification,solve,certificateChars:JSON.stringify(p).length})
}
let nonprofile=produce([1n,2n,3n,4n,5n,6n,7n],7n);assert(!nonprofile,"overlap countermodel");
return {stats,large,negative:{overlapSource:[1,2,3,4,5,6,7],q:7,profileAdmitted:false},elapsedMs:Date.now()-started};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3, 2026-12-07. Parent 7eaa1dfdf504ea76af7848aed3408122fdb54a69; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
ANALYTIC DERIVATION + FINITE TESTS, NOT MACHINE FORMAL. Positive integer paid costs, labelled one-shot nondestructive observations, visible adversarial erasures, at most s globally; deterministic exact query. Abstract monotone recovery relation: independent disjoint components i, each requiring any one fully successful group, all groups pairwise disjoint. This is an AND of OR of AND on successful labels, not a formula evaluated under independent stochastic truth values. Let w_ij be group total costs sorted nondecreasing; b_i group count, s<min_i b_i.
Exact adaptive optimum V=max_{f_i>=0,sum f_i=s} sum_i sum_{j=0}^{f_i} w_ij. Exact fixed subset optimum F=sum_i sum_{j=0}^{s} w_ij. Exact offline lower bound from parent L=max_{sum f_i=s} sum_i w_i,f_i. For s>=min b_i impossible; adversary can kill each group of a component. Upper: process components in any order, try groups cheapest-first, abandon after first erasure, stop at first complete success. At most s failed groups; cost bounded by corresponding prefix sums, monotone so extend allocation to s. Lower: fix any allocation f before play, erase last attempted coordinate that would complete each of first f_i groups in component i, no other erasures. A correct policy must eventually complete f_i+1 distinct groups there; all charged in full including final failed attempts, so at least prefix cost. Groups disjoint, sum costs, arbitrary interleavings permitted. For fixed selection must include s+1 full groups per component, else a legal erasure set hits each; cheapest s+1 attain. Offline adversary with f_i erasures can eliminate f_i cheapest groups, but cannot eliminate more than f_i; surviving minimum sums exactly max of those costs. This charges failed work unlike parent offline lower bound. Previous homogeneous family recovered as w_i=(1,L,...,L). Max-plus convolution computes exact cost with O(r(s+1)^2) transitions after sorting, O(s+1) rolling cells (implementation retains all group data). No exponential game needed on admitted class.
Source binding for full GF(2)^k, q nonzero, columns A: recover iff successful set contains a support x with Ax=q (annihilator indistinguishability, also restrict any exact value-dependent policy to all-zero state). RREF extracts affine coordinate signatures, merges identical nonzero signatures and drops identically zero (previous work); aggregate columns by XOR. RREF of aggregate system with disjoint nonempty row supports provides parity blocks. Odd rows require one complete group; even rows can be set to zero, free coordinates ignored. Certificate independently checks disjoint source groups and disjoint row blocks, a base solution choosing one representative in each odd block, all direction vectors (pair within block or free group) in kernel. Their dimension is M-number_of_blocks; independent original-column rank checks equality with n-rank(A). The injective disjoint-group lift therefore gives the ENTIRE affine support set, not merely a sample; inactive source coords fixed zero. This proves query sufficiency, not full unknown state recovery. Producer may reject other valid factorizations; no claim of completeness outside this exact parity-block profile. The seven nonzero columns in GF(2)^3, q=7, are an explicit overlapping RREF rejection. Receiver must bind external A,q,c,s; grouping proof depends on A,q, cost is recomputed, not trusted. Positive integer and nonzero target are preconditions; prototype trusted in-process inputs, no general resource/parser audit. JS Number costs safe only within exact integer range, tests small values; bit masks BigInt for producer/receiver and small reference only n<=9.
Reference independently enumerates span per successful mask, then generic uncompressed minimax, fixed subset and offline erasure searches. Exhaustive 127 nonempty distinct subsets of 7 nonzero columns x 7 targets; only recognized sources compared (rejections not optimum claims). 120 planted small weighted hidden profiles with invertible row operations and coordinate permutation, three budgets; larger constructed sources checked structurally, not generic oracle. Timings Date.now single run; not a benchmark against optimized solver; producer time includes profile solve in small panel, verification source only. Certificate chars ASCII not full external packet. No physical experiments. Related primary literature in different stochastic model: Greiner/Hayward/Molloy, Optimal Depth-First Strategies for And-Or Trees, AAAI 2002, https://www.aaaipress.org/Library/AAAI/2002/aaai02-109.php ; Hellerstein et al., Adaptivity Gaps for Stochastic Boolean Function Evaluation, https://arxiv.org/abs/2208.03810 . No academic priority claim. The monotone relation also models redundancy circuits, but no physical/biological validity assumed. Main, open PR summaries, prior erasure scripts and G0 source binding read, program PDF relevant text read. Full evidence bundle, original OMEGA-006 packet/translator and current actual Olivia/Corsa not obtained or invoked. External formal checker not executed. G0 OPEN, G1 LOCKED, NX-01 PARTIAL, OMEGA-006 UNKNOWN. Peak RAM, energy, discovery, physical acquisition, dependency verification, optimized equal-assurance total cost NOT MEASURED. NEXT: independently formalize the source-lift and adversarial composition proof, investigate one-sided factorization certificates for overlapping supports (lower bound only), no repeated unrestricted feasibility pruning. No merge.
Actual execution:
{
  "stats": {
    "sources": 1009,
    "admitted": 673,
    "rejectedProfile": 336,
    "admittedGeneric": 553,
    "referenceStates": 49529,
    "fixedChecks": 11086,
    "exactContracts": 2007,
    "impossibleContracts": 1053,
    "mutationRejects": 2019,
    "strictPaid": 281,
    "producerMs": 37,
    "verifierMs": 7,
    "referenceMs": 229,
    "dpTransitions": 1836
  },
  "large": [
    {
      "n": 32,
      "groups": 16,
      "components": 4,
      "s": 3,
      "delta": 4,
      "adaptive": 88,
      "fixed": 191,
      "offline": 47,
      "steps": 40,
      "production": 0,
      "verification": 0,
      "solve": 0,
      "certificateChars": 251
    },
    {
      "n": 256,
      "groups": 128,
      "components": 16,
      "s": 5,
      "delta": 8,
      "adaptive": 139,
      "fixed": 844,
      "offline": 96,
      "steps": 336,
      "production": 18,
      "verification": 1,
      "solve": 0,
      "certificateChars": 1883
    },
    {
      "n": 1024,
      "groups": 512,
      "components": 32,
      "s": 10,
      "delta": 16,
      "adaptive": 241,
      "fixed": 2949,
      "offline": 164,
      "steps": 2112,
      "production": 252,
      "verification": 11,
      "solve": 1,
      "certificateChars": 7571
    }
  ],
  "negative": {
    "overlapSource": [
      1,
      2,
      3,
      4,
      5,
      6,
      7
    ],
    "q": 7,
    "profileAdmitted": false
  },
  "elapsedMs": 773
}

*/
