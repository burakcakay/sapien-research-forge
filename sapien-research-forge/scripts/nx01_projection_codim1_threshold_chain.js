function research(){
"use strict";
const assert=(a,m)=>{if(!a)throw Error(m)}, range=n=>Array.from({length:n},(_,i)=>i), bit=i=>1n<<BigInt(i), pop=x=>{let w=0;while(x){x&=x-1;w++}return w}, dot=(u,v)=>pop(u&v)&1, wt=(g,u)=>g.reduce((w,c)=>w+dot(c,u),0);
function rank(v){let p=new Map();for(let x of v){while(x){let b=x&-x;if(p.has(b))x^=p.get(b);else{p.set(b,x);break}}}return p.size}
function independentRank(v){let a=v.slice(),r=0;while(r<a.length){let best=r;for(let j=r+1;j<a.length;j++)if(a[j]>a[best])best=j;if(!a[best])break;[a[r],a[best]]=[a[best],a[r]];let b=1n<<BigInt(a[r].toString(2).length-1);for(let j=r+1;j<a.length;j++)if(a[j]&b)a[j]^=a[r];r++}return r}
function deg(x){return x?32-Math.clz32(x)-1:-1}
function rem(a,b){while(a&&deg(a)>=deg(b))a^=b<<(deg(a)-deg(b));return a}
function irreducible(p,s){if(!Number.isInteger(p)||p<=0||deg(p)!==s)return false;for(let d=1;2*d<=s;d++)for(let q=1<<d;q<1<<(d+1);q++)if(!rem(p,q))return false;return true}
function mul(a,b,p){let c=0;while(b){if(b&1)c^=a;a<<=1;b>>>=1}return rem(c,p)}
function params(n,T){let s=Math.max(1,Math.ceil(Math.log2(n))),r=Math.floor(T/2),t=Math.max(T,s*r);return t>=n?{kind:"private",t:n}:{kind:"odd",s,r,t}}
function tags(n,h){if(h.kind==="private")return range(n).map(bit);return range(n).map(i=>{let v=i,x=0n,q=mul(i,i,h.p);for(let j=0;j<h.r;j++){x|=BigInt(v)<<BigInt(h.s*j);v=mul(v,q,h.p)}return x})}
function guardEdges(t,T){let e=new Map(),d=T-1;function add(i,j){if(i>j)[i,j]=[j,i];e.set(i+":"+j,[i,j])}for(let j=1;j<=Math.floor(d/2);j++)for(let i=0;i<t;i++)add(i,(i+j)%t);if(d%2){if(t%2===0){for(let i=0;i<t/2;i++)add(i,i+t/2)}else{let h=(t-1)/2,L=range(t).map(i=>i*h%t);for(let i=0;i+1<t;i+=2)add(L[i],L[i+1]);add(L[t-1],L[0])}}return [...e.values()]}
function source(g,h,E){return [...new Set([...range(h.t).map(bit),...E.map(([i,j])=>bit(i)^bit(j)),...g.map((c,i)=>(BigInt(c)<<BigInt(h.t))^tags(g.length,h)[i])].filter(x=>x))].map(String).sort()}
function sourceFast(g,h,E){let a=tags(g.length,h);return [...new Set([...range(h.t).map(bit),...E.map(([i,j])=>bit(i)^bit(j)),...g.map((c,i)=>(BigInt(c)<<BigInt(h.t))^a[i])].filter(x=>x))].map(String).sort()}
function makeSource(g,T){let h=params(g.length,T);if(h.kind==="odd"){for(let p=1<<h.s;p<1<<(h.s+1);p++)if(irreducible(p,h.s)){h.p=p;break}assert(h.p,"field")}let E=guardEdges(h.t,T);return {h,E,C:sourceFast(g,h,E)}}
function validCode(g,k,T){return Array.isArray(g)&&Number.isInteger(k)&&k>=1&&k<=16&&g.length>=k&&g.length<=128&&Number.isInteger(T)&&T>=1&&T<=g.length&&g.every(x=>Number.isInteger(x)&&x>=0&&x<2**k)&&rank(g.map(BigInt))===k}
function bind(g,k,T,C,h,E){if(!validCode(g,k,T)||!h||!Array.isArray(E)||!Array.isArray(C))return false;const p=params(g.length,T);if(Object.keys(h).length!==(p.kind==="odd"?5:2)||Object.keys(p).some(x=>p[x]!==h[x])||(p.kind==="odd"&&!irreducible(h.p,h.s)))return false;let d=range(h.t).map(()=>0),seen=new Set();for(let edge of E){if(!Array.isArray(edge)||edge.length!==2)return false;let [i,j]=edge;if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j>=h.t||i>=j||seen.has(i+":"+j))return false;seen.add(i+":"+j);d[i]++;d[j]++}if(d.some(x=>x<T-1)||C.some(x=>typeof x!=="string"||!/^[1-9][0-9]*$/.test(x)))return false;let expected=source(g,h,E);return C.length===expected.length&&C.slice().sort().every((x,i)=>x===expected[i])}
function basis(g,k){let a=[];for(let i=0;i<g.length&&a.length<k;i++)if(rank([...a.map(j=>BigInt(g[j])),BigInt(g[i])])>a.length)a.push(i);return a}
function dual(g,B,k){let a=B.map((j,i)=>[g[j],1<<i]);for(let i=0;i<k;i++){let z=a.findIndex((v,j)=>j>=i&&v[0]&(1<<i));assert(z>=0,"basis");[a[i],a[z]]=[a[z],a[i]];for(let j=0;j<k;j++)if(j!==i&&a[j][0]&(1<<i)){a[j][0]^=a[i][0];a[j][1]^=a[i][1]}}return range(k).map(j=>a.reduce((u,x,i)=>u|(((x[1]>>j)&1)<<i),0))}
function orbitData(g,k,B,H,P){let n=g.length;if(!Array.isArray(B)||B.length!==k||B.some(i=>!Number.isInteger(i)||i<0||i>=n)||new Set(B).size!==k||!Array.isArray(H)||H.length!==k||H.some(u=>!Number.isInteger(u)||u<=0||u>=2**k)||!Array.isArray(P)||P.length!==n||P.some(i=>!Number.isInteger(i)||i<0||i>=n)||new Set(P).size!==n)return null;
for(let i=0;i<k;i++)for(let j=0;j<k;j++)if(dot(H[i],g[B[j]])!==Number(i===j))return null;
let Q=B.map(i=>g[P[i]]);if(rank(Q.map(BigInt))!==k||g.some((c,i)=>H.reduce((x,h,j)=>dot(h,c)?x^Q[j]:x,0)!==g[P[i]]))return null;
let b=B.slice().sort((a,b)=>a-b),key=b.join(","),loads=range(n).map(()=>0),q=0;do{if(++q>4096)return null;for(let i of b)loads[i]++;b=b.map(i=>P[i]).sort((a,b)=>a-b)}while(b.join(",")!==key);return {q,M:Math.max(...loads)}}
function enumPatterns(H,r,visit){let count=0;function rec(i,left,u){if(!left){count++;return visit(u)}for(let j=i;j<=H.length-left;j++)if(!rec(j+1,left-1,u^H[j]))return false;return true}for(let w=1;w<=r;w++)if(!rec(0,w,0))return {ok:false,count};return {ok:true,count}}
function radius(z,k,L){return Math.min(k,Math.floor(z.M*(L-1)/z.q))}
function cut(C,y){return independentRank(C.map(BigInt).filter(c=>{let x=c&y,p=0;while(x){p^=1;x&=x-1n}return p}))}
function produce(g,k,T,P){let B=basis(g,k),H=dual(g,B,k),z=orbitData(g,k,B,H,P);assert(z,"automorphism");let L=T,u=null,r=radius(z,k,L);let e=enumPatterns(H,r,v=>{let w=wt(g,v);if(w<L){L=w;u=v}return true});assert(e.ok,"enumerate");return {value:L,receipt:{B,H,P,r:radius(z,k,L),u},visits:e.count}}
function receive(g,k,T,C,value,p){if(!validCode(g,k,T)||!Number.isInteger(value)||value<1||value>T||!p||!p.receipt||!bind(g,k,T,C,p.h,p.E))return {ok:false};let a=p.receipt,z=orbitData(g,k,a.B,a.H,a.P);if(!z||!Number.isInteger(a.r)||a.r<0||a.r>k||(a.r<k&&z.q*(a.r+1)<=z.M*(value-1)))return {ok:false};if(value===T){if(a.u!==null)return {ok:false}}else if(!Number.isInteger(a.u)||a.u<=0||a.u>=2**k||wt(g,a.u)!==value||cut(C,BigInt(a.u)<<BigInt(p.h.t))!==value)return {ok:false};let e=enumPatterns(a.H,a.r,u=>wt(g,u)>=value);return {ok:e.ok,count:e.count}}
function brute(g,k){let d=g.length+1;for(let u=1;u<2**k;u++)d=Math.min(d,wt(g,u));return d}
function cyclic(n,p){let k=n-deg(p),g=range(n).map(i=>range(k).reduce((c,j)=>c|(((i>=j?(p>>>(i-j)):0)&1)<<j),0));return {g,k,P:range(n).map(i=>(i+1)%n)}}
let out={contracts:0,below:0,saturated:0,sourceCodes:0,fullCutContracts:0,cutChecks:0,reverseLowWitnesses:0,forwardLowWitnesses:0,mutations:0,producerPatterns:0,verifiedPatterns:0,ms:{generate:0,produce:0,verify:0,brute:0,cuts:0},examples:[]},start=Date.now();
function test(g,k,T,P,name,full){let a=Date.now(),s=makeSource(g,T);out.ms.generate+=Date.now()-a;a=Date.now();let v=produce(g,k,T,P);out.ms.produce+=Date.now()-a;a=Date.now();let p={h:s.h,E:s.E,receipt:v.receipt},q=receive(g,k,T,s.C,v.value,p);out.ms.verify+=Date.now()-a;assert(q.ok,"receipt");a=Date.now();let d=brute(g,k);out.ms.brute+=Date.now()-a;assert(v.value===Math.min(d,T),"oracle");out.contracts++;out[v.value<T?"below":"saturated"]++;out.producerPatterns+=v.visits;out.verifiedPatterns+=q.count;
if(full){a=Date.now();let tau=k+s.h.t;for(let y=1n;y<bit(k+s.h.t);y++){let r=cut(s.C,y);tau=Math.min(tau,r);out.cutChecks++;if(r<T){assert((y&(bit(s.h.t)-1n))===0n&&wt(g,Number(y>>BigInt(s.h.t)))===r,"reverse");out.reverseLowWitnesses++}}for(let u=1;u<2**k;u++)if(wt(g,u)<T){assert(cut(s.C,BigInt(u)<<BigInt(s.h.t))===wt(g,u),"forward");out.forwardLowWitnesses++}assert(Math.min(tau,T)===v.value,"cut oracle");out.fullCutContracts++;out.ms.cuts+=Date.now()-a}
let mutants=[[s.C.slice(1),v.value,p],[[...s.C,s.C[0]],v.value,p],[s.C,v.value,{...p,receipt:{...p.receipt,H:p.receipt.H.map(()=>0)}}],[s.C,v.value,{...p,receipt:{...p.receipt,P:P.map(()=>0)}}],[s.C,v.value,{...p,receipt:{...p.receipt,u:v.value===T?1:null}}],[s.C,v.value,{...p,h:{...p.h,t:p.h.t+1}}]];
if(g.length===1)mutants.splice(3,1);if(v.value<T)mutants.push([s.C,T,{...p,receipt:{...p.receipt,u:null}}]);if(v.value>1)mutants.push([s.C,v.value-1,{...p,receipt:{...p.receipt,u:null}}]);if(p.receipt.r>0&&p.receipt.r===radius(orbitData(g,k,p.receipt.B,p.receipt.H,P),k,v.value))mutants.push([s.C,v.value,{...p,receipt:{...p.receipt,r:p.receipt.r-1}}]);
for(let [C,L,b] of mutants){assert(!receive(g,k,T,C,L,b).ok,"mutation");out.mutations++}
if(name){let z=orbitData(g,k,p.receipt.B,p.receipt.H,P),er=radius(z,k,d),cnt=enumPatterns(p.receipt.H,er,()=>true).count;out.examples.push({name,n:g.length,k,T,d,value:v.value,t:s.h.t,sourceColumns:s.C.length,thresholdPatterns:q.count,exactRadiusPatterns:cnt,receiptBytes:JSON.stringify(p).length,fullCut:full})}
}
for(let n=1;n<=5;n++)for(let k=1;k<=Math.min(2,n);k++)for(let m=0;m<2**(k*n);m++){let g=range(n).map(i=>(m>>(k*i))&((1<<k)-1));if(rank(g.map(BigInt))!==k)continue;out.sourceCodes++;for(let T=1;T<=n;T++)test(g,k,T,range(n),null,true)}
for(let [name,n,p,ts] of [["Hamming",7,11,[1,2,3,4,7]],["Golay",23,0xae3,[2,3,5,7,8]],["SPC",17,3,[1,2,3]]]){let c=cyclic(n,p);out.sourceCodes++;for(let T of ts)test(c.g,c.k,T,c.P,name,c.k+params(n,T).t<=13)}
let g=range(34).map(i=>i%15+1);out.sourceCodes++;test(g,4,3,range(g.length),"noncyclic compressed",false);
// Saturated equality is not exact: repetition G=[1,1], T=1 gives d=2, tau=1.
let s=makeSource([1,1],1);assert(brute([1,1],1)===2&&Math.min(...range(3).map(i=>cut(s.C,BigInt(i+1))))===1,"saturation counterexample");out.saturationCounterexample={G:[1,1],T:1,d:2,tau:1};
out.ms.total=Date.now()-start;return out;
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3: external-claim-bound clipped distance -> guard/BCH -> rank-cut receipt, 2026-12-07. Parent eceb46e65c44df478f70d26848ed9b47186b065d; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Analytic result: for full-rank binary G, threshold T, independently bound guard and tags of parent 99932085, min(tau(C),T)=min(d(G),T). Stronger witness-level statement: any nonzero cut functional (u,z) with rank<T has z=0 (guard), u!=0 and rank=wt(uG); conversely any u!=0 with wt(uG)<T gives (u,0) of that exact rank. Proof: active source code columns have top pairing with u equal to 1, so any GF(2) dependence has even cardinality; the odd-power tag/Vandermonde argument forbids nonempty even dependence of size <=T. Thus rank of active columns >=min(T,weight), and when weight<T they are independent, including multiplicities. If weight>=T, any T are independent. Nonzero z activates guard rank>=T by closed-neighborhood argument. This gives a two-way witness transport strictly below T. Saturated result only proves tau>=T, not exact tau, even if d is exact: G=[1,1],T=1,d=2,tau=1. A query-bound receiver for external (G,k,T,C,value) needs no upper witness when value=T; when value<T it checks upper codeword and actual target cut plus lower coverage. Orbit lower proof: if every representative of nonzero B-pattern weight <=r has global weight>=L and checked automorphism orbit covers with q(r+1)>M(L-1) (or r=k), no nonzero codeword has weight<L. Source binding reconstructs canonical field tags and exact guard/source set; dual H checked against B, automorphism checked on every source coordinate. No claim of full reconstruction or exact distance when saturated. Producer starts at T and scans sufficient radius once, lowers value if a smaller codeword is found, and verifier can use reduced radius. Exact-radius comparator uses same orbit and known exact d; candidate counts only. No claim that stronger classical algorithms need those counts. Classical BZ implementation: https://doi.org/10.1145/3302389 and https://doi.org/10.3390/math9192354 . Prior guard/BCH and orbit scripts read at pinned parent; new standalone independent transcription, not invocation or formal proof of their APIs. Field irreducibility here uses bounded trial divisors, not Rabin (n<=128,k<=16); producer/checker share arithmetic and orbit enumeration, source assembly separate loops, direct cut oracle independent pivot strategy. Actual V8 execution, all enumerated small G including repeats/zeros; large cases do not exhaust mixed cuts; no optimized Magma/BZ execution, no external formal kernel or actual Olivia/Corsa, OMEGA-006 original packet/translator not obtained. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. Timings single-run Date.now, verifier includes source assembly and actual cut witness; source assembly intentionally recomputes tags in checker, not optimized; peak RAM, energy, discovery, dependency authentication and equal-assurance cost UNMEASURED. No academic priority. NEXT freeze chain, machine-formalize semantic proof and source wire correspondence, use held-out cross-domain query rather than more local guard optimization. Actual stdout:
{
  "contracts": 5885,
  "below": 3844,
  "saturated": 2041,
  "sourceCodes": 1249,
  "fullCutContracts": 5876,
  "cutChecks": 336440,
  "reverseLowWitnesses": 8235,
  "forwardLowWitnesses": 8235,
  "mutations": 44277,
  "producerPatterns": 13052,
  "verifiedPatterns": 5936,
  "ms": {
    "generate": 88,
    "produce": 108,
    "verify": 274,
    "brute": 365,
    "cuts": 2266,
    "total": 4421
  },
  "examples": [
    {
      "name": "Hamming",
      "n": 7,
      "k": 4,
      "T": 1,
      "d": 3,
      "value": 1,
      "t": 1,
      "sourceColumns": 8,
      "thresholdPatterns": 0,
      "exactRadiusPatterns": 4,
      "receiptBytes": 129,
      "fullCut": true
    },
    {
      "name": "Hamming",
      "n": 7,
      "k": 4,
      "T": 2,
      "d": 3,
      "value": 2,
      "t": 3,
      "sourceColumns": 12,
      "thresholdPatterns": 0,
      "exactRadiusPatterns": 4,
      "receiptBytes": 140,
      "fullCut": true
    },
    {
      "name": "Hamming",
      "n": 7,
      "k": 4,
      "T": 3,
      "d": 3,
      "value": 3,
      "t": 3,
      "sourceColumns": 13,
      "thresholdPatterns": 4,
      "exactRadiusPatterns": 4,
      "receiptBytes": 146,
      "fullCut": true
    },
    {
      "name": "Hamming",
      "n": 7,
      "k": 4,
      "T": 4,
      "d": 3,
      "value": 3,
      "t": 6,
      "sourceColumns": 22,
      "thresholdPatterns": 4,
      "exactRadiusPatterns": 4,
      "receiptBytes": 179,
      "fullCut": true
    },
    {
      "name": "Hamming",
      "n": 7,
      "k": 4,
      "T": 7,
      "d": 3,
      "value": 3,
      "t": 7,
      "sourceColumns": 35,
      "thresholdPatterns": 4,
      "exactRadiusPatterns": 4,
      "receiptBytes": 236,
      "fullCut": true
    },
    {
      "name": "Golay",
      "n": 23,
      "k": 12,
      "T": 2,
      "d": 7,
      "value": 2,
      "t": 5,
      "sourceColumns": 31,
      "thresholdPatterns": 0,
      "exactRadiusPatterns": 298,
      "receiptBytes": 257,
      "fullCut": false
    },
    {
      "name": "Golay",
      "n": 23,
      "k": 12,
      "T": 3,
      "d": 7,
      "value": 3,
      "t": 5,
      "sourceColumns": 33,
      "thresholdPatterns": 12,
      "exactRadiusPatterns": 298,
      "receiptBytes": 269,
      "fullCut": false
    },
    {
      "name": "Golay",
      "n": 23,
      "k": 12,
      "T": 5,
      "d": 7,
      "value": 5,
      "t": 10,
      "sourceColumns": 53,
      "thresholdPatterns": 78,
      "exactRadiusPatterns": 298,
      "receiptBytes": 360,
      "fullCut": false
    },
    {
      "name": "Golay",
      "n": 23,
      "k": 12,
      "T": 7,
      "d": 7,
      "value": 7,
      "t": 15,
      "sourceColumns": 83,
      "thresholdPatterns": 298,
      "exactRadiusPatterns": 298,
      "receiptBytes": 540,
      "fullCut": false
    },
    {
      "name": "Golay",
      "n": 23,
      "k": 12,
      "T": 8,
      "d": 7,
      "value": 7,
      "t": 20,
      "sourceColumns": 113,
      "thresholdPatterns": 298,
      "exactRadiusPatterns": 298,
      "receiptBytes": 730,
      "fullCut": false
    },
    {
      "name": "SPC",
      "n": 17,
      "k": 16,
      "T": 1,
      "d": 2,
      "value": 1,
      "t": 1,
      "sourceColumns": 18,
      "thresholdPatterns": 0,
      "exactRadiusPatterns": 0,
      "receiptBytes": 272,
      "fullCut": false
    },
    {
      "name": "SPC",
      "n": 17,
      "k": 16,
      "T": 2,
      "d": 2,
      "value": 2,
      "t": 5,
      "sourceColumns": 25,
      "thresholdPatterns": 0,
      "exactRadiusPatterns": 0,
      "receiptBytes": 289,
      "fullCut": false
    },
    {
      "name": "SPC",
      "n": 17,
      "k": 16,
      "T": 3,
      "d": 2,
      "value": 2,
      "t": 5,
      "sourceColumns": 27,
      "thresholdPatterns": 0,
      "exactRadiusPatterns": 0,
      "receiptBytes": 302,
      "fullCut": false
    },
    {
      "name": "noncyclic compressed",
      "n": 34,
      "k": 4,
      "T": 3,
      "d": 16,
      "value": 3,
      "t": 6,
      "sourceColumns": 46,
      "thresholdPatterns": 10,
      "exactRadiusPatterns": 15,
      "receiptBytes": 240,
      "fullCut": false
    }
  ],
  "saturationCounterexample": {
    "G": [
      1,
      1
    ],
    "T": 1,
    "d": 2,
    "tau": 1
  }
}
*/
