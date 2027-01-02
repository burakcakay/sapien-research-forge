function research(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)}, B=i=>1n<<BigInt(i), range=n=>Array.from({length:n},(_,i)=>i), now=()=>Date.now();
const start=now(), degree=x=>x===0n?-1:x.toString(2).length-1;
function rem(a,b){if(!b)throw Error("zero modulus");while(degree(a)>=degree(b))a^=b<<BigInt(degree(a)-degree(b));return a}
function gcd(a,b){while(b){[a,b]=[b,rem(a,b)]}return a}
function mul(a,b,p){let x=0n;while(b){if(b&1n)x^=a;a<<=1n;b>>=1n}return rem(x,p)}
function primes(n){let a=[];for(let i=2;i*i<=n;i++)if(n%i===0){a.push(i);while(n%i===0)n/=i}if(n>1)a.push(n);return a}
function rabin(p,s){if(degree(p)!==s||s<1)return false;const x=rem(2n,p),test=new Set(primes(s).map(q=>s/q));let v=x;for(let j=1;j<=s;j++){v=mul(v,v,p);if(test.has(j)&&gcd(v^x,p)!==1n)return false}return v===x}
function trial(p,s){if(degree(p)!==s)return false;for(let d=1;d<=s/2;d++)for(let q=B(d);q<B(d+1);q++)if(rem(p,q)===0n)return false;return true}
function modulus(s){for(let p=B(s);p<B(s+1);p++)if(trial(p,s))return p;throw Error("no field")}
function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
function rank(a){let h=new Map();for(let x of a)while(x){let b=x&-x;if(h.has(b))x^=h.get(b);else{h.set(b,x);break}}return h.size}
function cut(C,y){return rank(C.filter(c=>parity(c&y)))}
function edgeList(t,D){const d=D-1,E=new Map();function add(i,j){if(i>j)[i,j]=[j,i];A(i!==j,"loop");E.set(i+":"+j,[i,j])}
for(let j=1;j<=Math.floor(d/2);j++)for(let i=0;i<t;i++)add(i,(i+j)%t);
if(d%2){if(t%2===0){for(let i=0;i<t/2;i++)add(i,i+t/2)}else{const h=(t-1)/2,L=range(t).map(i=>(i*h)%t);for(let i=0;i+1<t;i+=2)add(L[i],L[i+1]);add(L[t-1],L[0])}}
return [...E.values()]}
function guard(t,E){return [...range(t).map(B),...E.map(([i,j])=>B(i)^B(j))]}
function degrees(t,E){let d=Array(t).fill(0),seen=new Set();for(const e of E){if(!Array.isArray(e)||e.length!==2)return null;const [i,j]=e;if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j>=t||i>=j||seen.has(i+":"+j))return null;seen.add(i+":"+j);d[i]++;d[j]++}return d}
function graphRank(t,E,z){let seen=z;for(const [i,j] of E){if(z&B(i))seen|=B(j);if(z&B(j))seen|=B(i)}let c=0;while(seen){c++;seen&=seen-1n}return c}
function tagGen(n,D){const s=Math.max(1,Math.ceil(Math.log2(n))),r=Math.floor(D/2),t=Math.max(D,r*s);if(t>=n)return {kind:"private",t:n,T:range(n).map(B)};let p=modulus(s),T=range(n).map(i=>{let x=BigInt(i),a=0n;for(let j=0;j<r;j++){let v=1n;for(let h=0;h<2*j+1;h++)v=mul(v,x,p);a|=v<<BigInt(s*j)}return a});return {kind:"odd",s,p,t,T}}
function tagBind(n,D,h){const {kind,t,T}=h;if(!Number.isInteger(t)||t<D||!Array.isArray(T)||T.length!==n||T.some(x=>typeof x!=="bigint"||x<0n||x>=B(t)))return false;
if(kind==="private")return t===n&&T.every((x,i)=>x===B(i));
const s=Math.max(1,Math.ceil(Math.log2(n))),r=Math.floor(D/2);if(kind!=="odd"||h.s!==s||typeof h.p!=="bigint"||t!==Math.max(D,r*s)||!rabin(h.p,s))return false;
for(let i=0;i<n;i++){let x=BigInt(i),q=mul(x,x,h.p),v=x,a=0n;for(let j=0;j<r;j++){a|=v<<BigInt(s*j);v=mul(v,q,h.p)}if(a!==T[i])return false}return true}
function subsetCheck(T,D){const seen=new Set(),r=Math.floor(D/2);let count=0;function rec(i,k,x){if(!k){count++;if(seen.has(x))return false;seen.add(x);return true}for(let j=i;j<=T.length-k;j++)if(!rec(j+1,k-1,x^T[j]))return false;return true}return {ok:rec(0,r,0n),count}}
function source(g,h,E){return [...new Set([...guard(h.t,E),...g.map((v,i)=>(v<<BigInt(h.t))^h.T[i])].filter(Boolean))]}
function bind(g,k,D,h,E,C){if(!Array.isArray(g)||!Number.isInteger(k)||k<1||!Number.isInteger(D)||D<1||D>g.length||g.some(x=>typeof x!=="bigint"||x<0n||x>=B(k))||rank(g)!==k||!tagBind(g.length,D,h)||!Array.isArray(E)||!Array.isArray(C))return false;
const d=degrees(h.t,E);if(!d||d.some(x=>x<D-1))return false;const S=new Set(C);if(S.size!==C.length)return false;const expect=source(g,h,E);return S.size===expect.length&&expect.every(x=>S.has(x))}
function wt(g,u){return g.reduce((a,c)=>a+parity(c&u),0)}
function distance(g,k){let d=g.length+1;for(let u=1n;u<B(k);u++)d=Math.min(d,wt(g,u));return d}
const out={polynomials:0,graphs:0,graphCuts:0,constructions:0,smallContracts:0,rankCuts:0,forwardLarge:0,rejected:0,large:[],ms:{}};
let tm=now();for(let s=1;s<=8;s++)for(let p=B(s);p<B(s+1);p++){A(rabin(p,s)===trial(p,s),"irreducibility");out.polynomials++}
out.ms.fieldPanel=now()-tm;tm=now();
for(let t=1;t<=5;t++){let all=[];for(let i=0;i<t;i++)for(let j=i+1;j<t;j++)all.push([i,j]);for(let m=0;m<2**all.length;m++){const E=all.filter((_,i)=>m&(1<<i)),H=guard(t,E),d=degrees(t,E);let min=t;for(let z=1n;z<B(t);z++){let q=cut(H,z);A(q===graphRank(t,E,z),"rank neighborhood");min=Math.min(min,q);out.graphCuts++}A(min===1+Math.min(...d),"minimum");out.graphs++}}
for(let t=1;t<=96;t++)for(let D=1;D<=t;D++){let E=edgeList(t,D),d=degrees(t,E);A(d&&d.every(x=>x>=D-1)&&E.length===Math.ceil(t*(D-1)/2),"optimal guard");out.constructions++}
out.ms.graphPanel=now()-tm;tm=now();
for(let n=1;n<=4;n++)for(let k=1;k<=Math.min(n,2);k++)for(let mask=0;mask<2**(k*n);mask++){const g=range(n).map(i=>BigInt((mask>>(i*k))&((1<<k)-1)));if(rank(g)!==k)continue;let d=distance(g,k);for(let D=1;D<=n;D++){const h=tagGen(n,D),E=edgeList(h.t,D),C=source(g,h,E);A(bind(g,k,D,h,E,C),"bind");let tau=k+h.t;for(let y=1n;y<B(k+h.t);y++){tau=Math.min(tau,cut(C,y));out.rankCuts++}A(Math.min(tau,D)===Math.min(d,D),"threshold");out.smallContracts++;const bad=[{h,E,C:C.slice(1)},{h,E,C:[...C,C[0]]},{h:{...h,T:h.T.slice(1)},E,C},{h,E:[...E,[0,0]],C}];if(E.length){const F=E.filter(([i,j])=>i!==0&&j!==0);bad.push({h,E:F,C:source(g,h,F)})}for(const v of bad){A(!bind(g,k,D,v.h,v.E,v.C),"mutant");out.rejected++}}}
out.ms.small=now()-tm;
for(const [D,k] of [[3,6],[5,7],[7,8],[9,9],[11,10]]){let g=[...range(D).map(()=>1n),...range((1<<(k-1))-1).map(i=>BigInt(i+1)<<1n)];let a=now(),h=tagGen(g.length,D),E=edgeList(h.t,D),C=source(g,h,E),gen=now()-a;let timings=[];for(let z=0;z<5;z++){a=now();A(bind(g,k,D,h,E,C),"large bind");timings.push(now()-a)}let old=null;if(D<=7){a=now();let c=subsetCheck(h.T,D);A(c.ok,"subset");old={count:c.count,ms:now()-a}}
let d=distance(g,k);for(let u=1n;u<B(k);u++){let r=cut(C,u<<BigInt(h.t));A(Math.min(r,D)===Math.min(wt(g,u),D),"large forward");out.forwardLarge++}A(d===D,"known exact d");
const T=[...h.T];T[0]^=1n;A(!bind(g,k,D,{...h,T},E,source(g,{...h,T},E)),"tag mutation");out.rejected++;
if(h.kind==="odd"){A(!bind(g,k,D,{...h,p:B(h.s)},E,C),"reducible modulus");out.rejected++}
const badE=E.filter(([i,j])=>i!==0&&j!==0);A(!bind(g,k,D,h,badE,source(g,h,badE)),"degree mutation");out.rejected++;
out.large.push({n:g.length,k,D,t:h.t,d,oldGuard:h.t*(h.t+1)/2,newGuard:h.t+E.length,oldSource:source(g,h,edgeList(h.t,h.t)).length,newSource:C.length,genMs:gen,bindMs:timings.sort((a,b)=>a-b)[2],subsetReference:old})}
out.ms.total=now()-start;return out;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3: exact threshold guard minimization and polynomial BCH construction binding.
Date 2026-12-06; parent b75bdb477880f41e26253179d285f7fd1d81c329; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Status ANALYTIC_PROOF_CANDIDATE, finite executable checks; not a formal kernel proof.
For a simple graph E on t tag coordinates, define H_E as all unit columns e_i and pair columns e_i+e_j for edges. For nonzero functional z, write S=supp(z). Active units give all e_i for i in S. Active pair columns are precisely edges crossing S and its complement. Subtracting an active unit gives each external neighbor unit, so the span is exactly the coordinate space on S union N(S). Consequently rank of active H_E = |S union N(S)| and min over nonempty S = 1+delta(E): any i in S has its closed neighborhood contained in the union; a singleton of minimum degree attains equality. For threshold D<=t, the guard contract is equivalent to delta>=D-1. In this unit-plus-pair family (all units mandatory, simple edges), the exact minimum column count is t+ceil(t(D-1)/2) by handshaking. Attainment: even d=D-1 uses cyclic edges at distances 1..d/2; odd d and even t adds antipodal matching to distances 1..(d-1)/2; odd d and odd t adds an edge cover of size ceil(t/2) from the cycle with step (t-1)/2, coprime to t and not already present. This is related to classical Harary graph construction, not a claim of graph-theoretic novelty: https://mathworld.wolfram.com/HararyGraph.html . For D=t the previous full pair guard is optimal in this restricted family. General guards outside this family can be shorter (minimal codes, https://arxiv.org/abs/2305.15297); not implemented.
Replace parent complete guard with H_E. For y=(u,z), z!=0, guard rank>=D, so mixed cuts cannot violate the threshold. For z=0 the previous odd-power tag argument applies without change. Thus min(tau(C),D)=min(d(G),D); no exact optimum beyond D. No full state recovery claim. This is a threshold-preserving reduction for succinct binary full-rank generator matrices, not a proof of arbitrary code-distance UNSAT.
Second delta: verify the canonical BCH construction rather than enumerate r-subset syndromes. For s=ceil(log2 n) (at least one), monic degree-s modulus p, Rabin criterion x^(2^s)=x mod p and gcd(x^(2^(s/q))-x,p)=1 for every prime q|s is exact. Reference https://doi.org/10.1137/0209024 ; criterion proof https://flintlib.org/doc/algorithms/polynomials/irreducibility.html . Distinct canonical x_i=i in GF(2^s), t=max(D,r*s), r=floor(D/2), zero-padded odd powers. Verify via recurrence x^(2j+3)=x^(2j+1)*x^2, including exact tag bit contents. As in parent, any nonempty even dependency of size h<=2r would force power sums 0..h-1 to vanish by parity and Frobenius, contradicting Vandermonde. Private tags are separately verified. This is a sufficient construction-specific checker, not complete for arbitrary valid tag sets. It removes binomial enumeration for canonical tags: O(s+nr) modular multiplications plus polynomial gcd and exact source binding; schoolbook bit complexity polynomial in n,D,s. Modulus discovery uses trial enumeration, not claimed polynomial in s; verifier does not search. Graph degrees verified from exact edge list, and full source set matched; duplicated, missing and invalid source columns rejected. Generator and checker share source assembly and arithmetic, so not fully independent implementation; separate brute cut oracle and polynomial trial-factor reference used. No external formal tool or live Olivia/Corsa. Original OMEGA-006 packet/translator and complete companion evidence bundle not obtained; G0 OPEN/G1 LOCKED; NX-01 PARTIAL. No merge, no priority or general acceleration claim. Large cases check all forward functionals, not all mixed cuts (the analytic graph proof and degree checks cover that obligation). Timings are Date.now V8 wall clock, 5 repeated binding medians, single generation and subset reference; subset reference measures tag-only work while binder includes source binding; not equal-assurance end-to-end solver comparisons. Peak RAM, energy, discovery and dependency verification UNMEASURED. NEXT: code-distance lower/upper proof receipt with a strong classical distance solver and external kernel/source binding; freeze local guard variants.
Actual V8 execution:
{
  "polynomials": 510,
  "graphs": 1099,
  "graphCuts": 32767,
  "constructions": 4656,
  "smallContracts": 1066,
  "rankCuts": 27766,
  "forwardLarge": 1979,
  "rejected": 5061,
  "large": [
    {
      "n": 34,
      "k": 6,
      "D": 3,
      "t": 6,
      "d": 3,
      "oldGuard": 21,
      "newGuard": 12,
      "oldSource": 55,
      "newSource": 46,
      "genMs": 1,
      "bindMs": 0,
      "subsetReference": {
        "count": 34,
        "ms": 0
      }
    },
    {
      "n": 68,
      "k": 7,
      "D": 5,
      "t": 14,
      "d": 5,
      "oldGuard": 105,
      "newGuard": 42,
      "oldSource": 173,
      "newSource": 110,
      "genMs": 1,
      "bindMs": 0,
      "subsetReference": {
        "count": 2278,
        "ms": 1
      }
    },
    {
      "n": 134,
      "k": 8,
      "D": 7,
      "t": 24,
      "d": 7,
      "oldGuard": 300,
      "newGuard": 96,
      "oldSource": 434,
      "newSource": 230,
      "genMs": 2,
      "bindMs": 1,
      "subsetReference": {
        "count": 392084,
        "ms": 107
      }
    },
    {
      "n": 264,
      "k": 9,
      "D": 9,
      "t": 36,
      "d": 9,
      "oldGuard": 666,
      "newGuard": 180,
      "oldSource": 930,
      "newSource": 444,
      "genMs": 7,
      "bindMs": 3,
      "subsetReference": null
    },
    {
      "n": 522,
      "k": 10,
      "D": 11,
      "t": 50,
      "d": 11,
      "oldGuard": 1275,
      "newGuard": 300,
      "oldSource": 1797,
      "newSource": 822,
      "genMs": 28,
      "bindMs": 9,
      "subsetReference": null
    }
  ],
  "ms": {
    "fieldPanel": 11,
    "graphPanel": 4950,
    "small": 191,
    "total": 6585
  }
}

*/
