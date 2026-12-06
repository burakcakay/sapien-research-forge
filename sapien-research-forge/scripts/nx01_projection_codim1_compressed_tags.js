function research(){
"use strict";
const A=(v,m)=>{if(!v)throw Error(m)}, now=()=>Date.now(), start=now(), B=i=>1n<<BigInt(i), rng=n=>Array.from({length:n},(_,i)=>i);
function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
function rank(xs){const a=new Map();for(let x of xs)while(x){const p=x&-x;if(a.has(p))x^=a.get(p);else{a.set(p,x);break}}return a.size}
function deg(x){return x.toString(2).length-1}
function rem(a,b){while(a&&deg(a)>=deg(b))a^=b<<(deg(a)-deg(b));return a}
function irreducible(p,s){if(deg(p)!==s)return false;for(let j=1;j<=Math.floor(s/2);j++)for(let d=1<<j;d<1<<(j+1);d++)if(rem(p,d)===0)return false;return true}
function modulus(s){for(let p=(1<<s)|1;p<1<<(s+1);p+=2)if(irreducible(p,s))return p;throw Error("field")}
function mul(a,b,p,s){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&(1<<s))a^=p}return v}
function pow(x,j,p,s){let a=1;for(let i=0;i<j;i++)a=mul(a,x,p,s);return a}
function tags(n,D){const s=Math.max(1,Math.ceil(Math.log2(n))),r=Math.floor(D/2),t=Math.max(D,r*s);if(t>=n)return {kind:"private",t:n,T:rng(n).map(B)};const p=modulus(s),T=rng(n).map(x=>{let a=0n;for(let j=0;j<r;j++)a|=BigInt(pow(x,2*j+1,p,s))<<BigInt(j*s);return a});return {kind:"odd-power",t,T,s,p}}
function guard(t){const x=rng(t).map(B);return [...x,...x.flatMap((a,i)=>x.slice(i+1).map(b=>a^b))]}
function build(g,k,D){const h=tags(g.length,D),C=[...new Set([...guard(h.t),...g.map((v,i)=>(v<<BigInt(h.t))^h.T[i])].filter(x=>x))];return {...h,C,m:k+h.t}}
function wt(g,u){let w=0;for(const x of g)w+=parity(x&u);return w}
function dist(g,k){let d=g.length+1,u=0n;for(let x=1n;x<B(k);x++){const w=wt(g,x);if(w<d){d=w;u=x}}return {d,u}}
function cut(C,y){return rank(C.filter(c=>parity(c&y)))}
function choose(n,r){let z=1n;for(let i=1;i<=r;i++)z=z*BigInt(n-i+1)/BigInt(i);return z}
function independentTagCheck(T,D){const r=Math.floor(D/2),seen=new Set();let count=0;
function rec(i,j,x){if(j===0){count++;if(seen.has(x))return false;seen.add(x);return true}for(let a=i;a<=T.length-j;a++)if(!rec(a+1,j-1,x^T[a]))return false;return true}
return {ok:rec(0,r,0n),count}}
function bind(g,k,D,p){const {T,t,C,m}=p,n=g.length;if(!Number.isInteger(k)||k<1||!Number.isInteger(D)||D<1||D>n||!Number.isInteger(t)||t<D||m!==k+t||!Array.isArray(T)||T.length!==n||!Array.isArray(C)||new Set(C).size!==C.length||g.some(x=>typeof x!=="bigint"||x<0n||x>=B(k))||rank(g)!==k||T.some(x=>typeof x!=="bigint"||x<0n||x>=B(t))||C.some(x=>typeof x!=="bigint"||x<=0n||x>=B(m)))return {ok:false,count:0};
const ck=independentTagCheck(T,D);if(!ck.ok)return ck;
const S=new Set(C),allowed=new Set();for(let j=0;j<t;j++){const a=B(j);if(!S.has(a))return {ok:false,count:ck.count};allowed.add(a);for(let i=0;i<j;i++){const v=a^B(i);if(!S.has(v))return {ok:false,count:ck.count};allowed.add(v)}}
for(let i=0;i<n;i++){const v=(g[i]<<BigInt(t))^T[i];if(v){if(!S.has(v))return {ok:false,count:ck.count};allowed.add(v)}}return {ok:allowed.size===S.size,count:ck.count}}
const out={matrixCandidates:0,fullRankCodes:0,contracts:0,cutChecks:0,forwardChecks:0,guardChecks:0,tagSubsetChecks:0,mutations:0,negative:[],examples:[],ms:{build:0,bind:0,code:0,cut:0,mutation:0}};
function test(g,k,D,name=null,exhaust=true){let t=now(),p=build(g,k,D);out.ms.build+=now()-t;t=now();const ck=bind(g,k,D,p);out.ms.bind+=now()-t;A(ck.ok,"bind");out.tagSubsetChecks+=ck.count;A(rank(p.C)===p.m,"source rank");t=now();const {d,u}=dist(g,k);out.ms.code+=now()-t;t=now();let best=p.m,guardBest=p.t,selected=0;
if(exhaust){for(let y=1n;y<B(p.m);y++){const z=y&(B(p.t)-1n),v=y>>BigInt(p.t),a=cut(p.C,y);out.cutChecks++;if(z){A(a>=D,"guard");out.guardChecks++;guardBest=Math.min(guardBest,a)}else{A(a>=Math.min(D,wt(g,v)),"forward lower");if(wt(g,v)<=D)A(a===wt(g,v),"forward exact");out.forwardChecks++}best=Math.min(best,a)}A(Math.min(best,D)===Math.min(d,D),"threshold");if(d<=D)A(best===d,"exact");}
else{for(let v=1n;v<B(k);v++){const a=cut(p.C,v<<BigInt(p.t));out.forwardChecks++;A(a>=Math.min(D,wt(g,v)),"forward lower large");if(wt(g,v)<=D)A(a===wt(g,v),"forward exact large");best=Math.min(best,a)}const H=guard(p.t);for(let i=0;i<128;i++){let z=(BigInt(i+1)*2654435761n)&(B(p.t)-1n);if(!z)z=1n;A(cut(H,z)===p.t&&cut(p.C,z)>=D,"sampled guard");out.guardChecks++;selected++}A(d<=D&&cut(p.C,u<<BigInt(p.t))===d,"upper witness");}
out.ms.cut+=now()-t;t=now();const bad=[{...p,C:p.C.slice(1)},{...p,C:[...p.C,p.C[0]]},{...p,C:[...p.C,B(p.m)]},{...p,T:p.T.slice(1)}];if(D>=2&&g.length>=2){const T=[...p.T];T[1]=T[0];bad.push({...p,T})}for(const q of bad){A(!bind(g,k,D,q).ok,"mutant");out.mutations++}out.ms.mutation+=now()-t;out.contracts++;
if(name){const old=new Set([...guard(g.length),...g.map((v,i)=>(v<<BigInt(g.length))^B(i))]).size;out.examples.push({name,n:g.length,k,D,d,tagDimension:p.t,oldTagDimension:g.length,oldColumns:old,newColumns:p.C.length,oldMatrixBits:(k+g.length)*old,newMatrixBits:p.m*p.C.length,tagSubsetChecks:ck.count,tagKind:p.kind,exhaustiveCuts:exhaust,guardSamples:selected,bestMeasured:best,guardMinMeasured:exhaust?guardBest:null,lowerTagBits:Math.max(D,deg(choose(g.length,Math.floor(D/2))-1n)+1)})}}
for(let n=1;n<=4;n++)for(let k=1;k<=Math.min(n,2);k++)for(let q=0;q<2**(n*k);q++){out.matrixCandidates++;const g=rng(n).map(i=>BigInt((q>>(i*k))&((1<<k)-1)));if(rank(g)!==k)continue;out.fullRankCodes++;for(let D=1;D<=n;D++)test(g,k,D)}
for(const [D,k] of [[3,6],[5,7],[7,8]]){const g=[...rng(D).map(()=>1n),...rng((1<<(k-1))-1).map(i=>BigInt(i+1)<<1n)];test(g,k,D,`repetition ${D} + simplex rank ${k-1}`,D===3)}
function weak(T,D){const g=T.map(()=>1n),t=D,C=[...new Set([...guard(t),...T.map(x=>B(t)^x)])];let a=t+1;for(let y=1n;y<B(t+1);y++)a=Math.min(a,cut(C,y));return {D,n:T.length,d:T.length,tau:a,tagCertificate:independentTagCheck(T,D).ok}}
const bad=weak([0n,1n,2n,3n],4);A(bad.tau===3&&!bad.tagCertificate,"four-tag dependence");out.negative.push(bad);
const trunc=weak([0n,1n,2n,3n],2);A(trunc.tau<4&&Math.min(trunc.tau,2)===2&&trunc.tagCertificate,"truncation");out.negative.push(trunc);
out.ms.total=now()-start;return out;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3: threshold-preserving compressed code-distance reduction, 2026-12-06.
Parent 66f2c4e31f4798c6ef90f28e282009baede286b2; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Status: independent analytic derivation plus finite tests, not machine-formal, priority not established.

Given binary full-rank k x n G and integer 1<=D<=n, choose tags t_i in F2^t with no nonempty EVEN subset of <=D distinct indices summing to zero. Let t>=D and H contain unit vectors and all pair sums in F2^t. Construct C={(0,h):h in H} union {(g_i,t_i)}, omitting zero and deduplicating. Span has rank k+t: H spans tags and each g_i can be recovered after subtracting its tag. Let tau(C)=min_{y!=0} rank{c:y.c=1}.
For y=(u,0), the active tagged columns have cardinality wt(uG) counting indices. Any subset of at most D active indexed columns is independent: any dependency has even size because applying u to the first coordinates gives parity of its size, then the tag condition forbids it. In particular duplicate active columns cannot occur for D>=2; for D=1 the needed lower bound is just one nonzero active column. Thus rank>=min(D,wt(uG)), with equality when wt<=D (rank<=number of active indices).
For y=(u,z), z!=0, choose a coordinate p with z_p=1. Active guard contains all e_i with z_i=1 and e_p+e_j for z_j=0, hence spans t>=D. Consequently min(tau(C),D)=min(d(G),D); if d(G)<=D then tau(C)=d(G). For decision d(G)<=a use D=a+1 (1<=D<=n), or trivial boundary cases. A checked nonzero message of weight <=D suffices to bind exact optimum rather than truncated optimum; not a minimum-distance certificate by itself. Prior full private tags remain a valid fallback.

Construct tags by choosing distinct x_i in GF(2^s), s=ceil(log2 n) for n>=2, and taking t_i=(x_i,x_i^3,...,x_i^(2r-1)), r=floor(D/2). Pad with zero coordinates to t=max(D,rs). For a nonempty even dependency of size h<=2r, all odd power sums through 2r-1 vanish; by Frobenius so do all positive even powers through 2r-1, and the zeroth sum vanishes by even parity. First h rows of the Vandermonde matrix on the h distinct elements are invertible, contradiction. This is the extended BCH parity-check argument; here the original active code columns provide the parity row, so it need not be stored in tags. D=1 uses no odd powers and a padded one-dimensional guard. n=1 uses the private-tag fallback. If t>=n use private tags.
Independent tag checker: all r-subset XOR sums must be distinct. Any collision gives a nonempty even dependency of size <=2r; conversely split a dependency of size 2j into j+j and pad both with r-j common indices outside the dependency (possible since n>=D>=2r). Thus this checker is exact. In particular 2^t>=binom(n,r) is a necessary bound for THIS tag condition. For fixed D, odd-power construction is within O_D(1) additive tag bits of this bound as n grows. It is not a lower bound on all possible code-to-rank reductions.
Pair guard has t(t+1)/2 columns; total <=n+t(t+1)/2. For fixed D, t=O(log n), total O(n+log^2 n), versus prior O(n^2) columns; matrix bit length O((k+log n)(n+log^2 n)). For arbitrary D one may also substitute a binary minimal/intersecting code generator H of dimension t: if nonzero z active columns fail to span t, nonzero w annihilates them, giving disjoint nonzero supports for zH,wH and a strict support containment in (z+w)H, contradicting minimality. Alon-Bishnoi-Das-Neri (2024), https://doi.org/10.1090/tran/9205, give explicit O(t)-length minimal codes (can restrict a higher-dimension code to a t-dimensional message subspace). Thus a linear-column version exists even for growing D using the cited construction, but that expander construction was NOT implemented or benchmarked here. Pair guards actually executed. Classical BCH and BZ distance enumeration background: https://www.mdpi.com/2227-7390/9/19/2354 ; Vardy https://doi.org/10.1109/18.641542. No priority claim.

Negative controls: distinct tags alone do not suffice for D=4 (four tags 0,1,2,3 sum to zero). Truncated equality does not imply full optimum beyond D. Scope is succinct generator-matrix input, not explicit 2^m affine states or lossless recovery. The compressed transformation is source-bound to a checked matrix, exact tag condition and exact guard/column set, but the checker is exponential in r and not formal. It checks a reduction, not UNSAT of an arbitrary code-distance problem. Larger fixtures use analytic guard lemma plus sampled guard checks, direct codeword enumeration and all forward functionals, NOT exhaustive rank-cut enumeration. Equal-assurance strong BZ baseline, peak RAM, energy, discovery and dependency verification UNMEASURED; timings single V8 run, mutation costs include repeated tag checks. Original OMEGA-006 packet/translator and live Olivia/Corsa not obtained; G0 OPEN/G1 LOCKED, NX-01 PARTIAL. NEXT: checkable BCH construction binder avoiding subset enumeration, integrate code-distance lower/upper proof receipts and verify external formal kernel; do not use this result as evidence of general solver acceleration.
Actual V8 execution:
{
  "matrixCandidates": 366,
  "fullRankCodes": 284,
  "contracts": 1069,
  "cutChecks": 31861,
  "forwardChecks": 3467,
  "guardChecks": 29032,
  "tagSubsetChecks": 398142,
  "mutations": 5061,
  "negative": [
    {
      "D": 4,
      "n": 4,
      "d": 4,
      "tau": 3,
      "tagCertificate": false
    },
    {
      "D": 2,
      "n": 4,
      "d": 4,
      "tau": 3,
      "tagCertificate": true
    }
  ],
  "examples": [
    {
      "name": "repetition 3 + simplex rank 5",
      "n": 34,
      "k": 6,
      "D": 3,
      "d": 3,
      "tagDimension": 6,
      "oldTagDimension": 34,
      "oldColumns": 629,
      "newColumns": 55,
      "oldMatrixBits": 25160,
      "newMatrixBits": 660,
      "tagSubsetChecks": 34,
      "tagKind": "odd-power",
      "exhaustiveCuts": true,
      "guardSamples": 0,
      "bestMeasured": 3,
      "guardMinMeasured": 6,
      "lowerTagBits": 6
    },
    {
      "name": "repetition 5 + simplex rank 6",
      "n": 68,
      "k": 7,
      "D": 5,
      "d": 5,
      "tagDimension": 14,
      "oldTagDimension": 68,
      "oldColumns": 2414,
      "newColumns": 173,
      "oldMatrixBits": 181050,
      "newMatrixBits": 3633,
      "tagSubsetChecks": 2278,
      "tagKind": "odd-power",
      "exhaustiveCuts": false,
      "guardSamples": 128,
      "bestMeasured": 5,
      "guardMinMeasured": null,
      "lowerTagBits": 12
    },
    {
      "name": "repetition 7 + simplex rank 7",
      "n": 134,
      "k": 8,
      "D": 7,
      "d": 7,
      "tagDimension": 24,
      "oldTagDimension": 134,
      "oldColumns": 9179,
      "newColumns": 434,
      "oldMatrixBits": 1303418,
      "newMatrixBits": 13888,
      "tagSubsetChecks": 392084,
      "tagKind": "odd-power",
      "exhaustiveCuts": false,
      "guardSamples": 128,
      "bestMeasured": 7,
      "guardMinMeasured": null,
      "lowerTagBits": 19
    }
  ],
  "ms": {
    "build": 13,
    "bind": 180,
    "code": 19,
    "cut": 264,
    "mutation": 153,
    "total": 653
  }
}
*/
