function research(){
"use strict";
const ok=(v,m)=>{if(!v)throw Error(m)}, bit=i=>1n<<BigInt(i), has=(v,i)=>!!(v&bit(i)), hi=x=>x.toString(2).length-1, pc=x=>{let c=0;while(x){x&=x-1n;c++}return c}, dot=(a,b)=>pc(a&b)&1;
function basis(A,q){
 const piv=new Map(),K=[],free=[],base=[];
 for(let i=0;i<A.length;i++){let v=A[i],x=bit(i);while(v){let p=piv.get(hi(v));if(!p){piv.set(hi(v),[v,x]);base.push(i);break}v^=p[0];x^=p[1]}if(!v){free.push(i);K.push(x)}}
 let v=q,x=0n;while(v){let p=piv.get(hi(v));if(!p)return null;v^=p[0];x^=p[1]}
 return {x,K,free,base};
}
function sigs(b,n){return Array.from({length:n},(_,i)=>Number(has(b.x,i))+b.K.reduce((v,k,j)=>v+(has(k,i)?2**(j+1):0),0))}
function bfs(S,h){let N=2**(h+1),d=Array(N).fill(-1),queue=[0],from=Array(N).fill(-1),first=new Map();S.forEach((v,i)=>{if(v&&!first.has(v))first.set(v,i)});let g=[...first.keys()];d[0]=0;for(let j=0;j<queue.length;j++){let x=queue[j];for(let a of g){let y=x^a;if(d[y]<0){d[y]=d[x]+1;from[y]=first.get(a);queue.push(y)}}}let W=[];for(let y=1;y;){let i=from[y];ok(i>=0,"unreachable target");W.push(i);y^=S[i]}return {d,W}}
function produce(A,q){let b=basis(A,q);if(!b)return null;ok(b.K.length<=16,"h cap");return {x:String(b.x),K:b.K.map(String),free:b.free,base:b.base,...bfs(sigs(b,A.length),b.K.length)}}
function verify(A,q,p){
 try{
 let n=A.length;if(!n||n>1024||typeof q!=="bigint"||q<=0n||A.some(a=>typeof a!=="bigint"||a<0n)||!p||!Array.isArray(p.K)||p.K.length>16)return false;
 const h=p.K.length,N=2**(h+1),mask=bit(n)-1n,read=x=>typeof x==="string"&&/^(0|[1-9][0-9]*)$/.test(x)?BigInt(x):-1n;
 let x=read(p.x),K=p.K.map(read);
 if([x,...K].some(v=>v<0n||v>mask)||!Array.isArray(p.free)||!Array.isArray(p.base)||p.free.length!==h||p.base.length!==n-h||new Set([...p.free,...p.base]).size!==n||[...p.free,...p.base].some(i=>!Number.isInteger(i)||i<0||i>=n))return false;
 function image(v){let z=0n;for(let i=0;i<n;i++)if(has(v,i))z^=A[i];return z}
 if(image(x)!==q||K.some(v=>image(v)!==0n))return false;
 for(let i=0;i<h;i++)for(let j=0;j<h;j++)if(has(K[i],p.free[j])!==(i===j))return false;
 // Independent low-pivot elimination proves rank(A)>=n-h.
 let low=new Map();for(let i of p.base){let z=A[i];while(z){let a=z&-z;if(!low.has(a)){low.set(a,z);break}z^=low.get(a)}if(!z)return false}
 // Source-bound signatures independently reconstructed by bit transposition.
 let S=Array(n).fill(0);for(let j=0;j<=h;j++){let v=j?K[j-1]:x;for(let i=0;i<n;i++)if(v&bit(i))S[i]+=2**j}
 let G=[...new Set(S)].filter(Boolean),d=p.d,W=p.W;
 if(!Array.isArray(d)||d.length!==N||d[0]!==0||d[1]<1||d.some(v=>!Number.isInteger(v)||v< -1||v>h+1)||!Array.isArray(W)||W.length!==d[1]||new Set(W).size!==W.length||W.some(i=>!Number.isInteger(i)||i<0||i>=n))return false;
 // All reachable edges satisfy distance Lipschitz; descending neighbors give upper witnesses.
 for(let z=0;z<N;z++){if(z&&d[z]===0)return false;let desc=z===0||d[z]<0;for(let g of G){let y=z^g;if((d[z]<0)!==(d[y]<0))return false;if(d[z]>=0){if(Math.abs(d[z]-d[y])>1)return false;if(d[y]===d[z]-1)desc=true}}if(!desc)return false}
 return W.reduce((v,i)=>v^S[i],0)===1;
 }catch{return false}
}
function oracle(A,q){let k=Math.max(hi(q),...A.map(a=>a?hi(a):0))+1;ok(k<=16,"oracle cap");let best=Infinity;for(let u=1n;u<bit(k);u++)if(dot(u,q)){let w=A.reduce((z,a)=>z+dot(u,a),0);best=Math.min(best,w)}return best}
function brutePartition(A,q){let n=A.length,ss=[];for(let x=0;x<2**n;x++){let y=0n;for(let i=0;i<n;i++)if(x>>i&1)y^=A[i];if(y===q)ss.push(x)}return Array.from({length:n},(_,i)=>ss.map(x=>x>>i&1).join(""))}
function fatal(A,q,W){let p=new Map();for(let i=0;i<A.length;i++)if(!W.includes(i)){let z=A[i];while(z){let j=hi(z);if(!p.has(j)){p.set(j,z);break}z^=p.get(j)}}let z=q;while(z){let j=hi(z);if(!p.has(j))return true;z^=p.get(j)}return false}
let stat={cases:0,consistent:0,inconsistent:0,pairs:0,mutants:0,states:0,producerMs:0,verifyMs:0,oracleMs:0},t0=Date.now();
function check(A,q){stat.cases++;let t=Date.now(),p=produce(A,q);stat.producerMs+=Date.now()-t;t=Date.now();let v=oracle(A,q);stat.oracleMs+=Date.now()-t;if(!p){ok(v===0,"inconsistent");stat.inconsistent++;return}stat.consistent++;t=Date.now();ok(verify(A,q,p),"verify");stat.verifyMs+=Date.now()-t;ok(p.d[1]===v&&fatal(A,q,p.W)&&v<=p.K.length+1,"fatal radius");stat.states+=p.d.length;let S=sigs({x:BigInt(p.x),K:p.K.map(BigInt)},A.length),B=brutePartition(A,q);for(let i=0;i<A.length;i++){ok((S[i]===0)===!B[i].includes("1"),"zero signature");for(let j=0;j<i;j++){ok((S[i]===S[j])===(B[i]===B[j]),"partition");stat.pairs++}}
 let d=p.d.slice();d[1]++;let mutants=[{...p,d},{...p,x:String(BigInt(p.x)^1n)},{...p,W:[]},{...p,base:p.base.slice(1)}];if(p.K.length){let K=p.K.slice();K[0]="0";mutants.push({...p,K})} // x^1 may remain valid if A[0]=0; same distance/W may still valid. Do not count benign mutation.
 for(let j=0;j<mutants.length;j++){if(j===1&&A[0]===0n)continue;ok(!verify(A,q,mutants[j]),"mutant accepted "+j);stat.mutants++}
}
for(let mask=1;mask<128;mask++){let A=Array.from({length:7},(_,i)=>BigInt(i+1)).filter((a,i)=>mask>>i&1);for(let q=1;q<8;q++)check(A,BigInt(q))}
let seed=20261207;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let t=0;t<400;t++){let n=3+rand(8),A=Array.from({length:n},()=>BigInt(rand(32)));check(A,BigInt(1+rand(31)))}
function expand(A,L){let B=[],d=Math.max(...A.map(a=>hi(a)))+1;for(let a of A){let x=a;for(let j=1;j<L;j++){let z=bit(d++);B.push(z);x^=z}B.push(x)}return B}
let large=[];
for(let [A,q,name] of [[expand([1n,2n,3n,4n,5n,6n,7n],64),7n,"series448"],[Array(17).fill(1n),1n,"tight h16"],[Array(13).fill(1n).concat(Array.from({length:100},(_,i)=>bit(i+1))),1n,"independent distractors"]]){
 let t=Date.now(),p=produce(A,q),production=Date.now()-t;t=Date.now();ok(verify(A,q,p),"large");let verification=Date.now()-t;ok(fatal(A,q,p.W),"large fatal");let h=p.K.length;large.push({name,n:A.length,h,delta:p.d[1],states:p.d.length,groups:new Set(sigs({x:BigInt(p.x),K:p.K.map(BigInt)},A.length).filter(Boolean)).size,bytes:JSON.stringify(p).length,production,verification});if(name==="tight h16")ok(p.d[1]===17,"tight");if(name==="series448")ok(p.d[1]===4,"series");
}
return {stat,large,elapsedMs:Date.now()-t0};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3 2026-12-07. Parent 4fc5b206ca7868fb922075eddd368c4189b7559a; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
ANALYTIC PROOF + FINITE TESTS, NOT FORMAL. Same full GF(2)^k, nonzero q, labelled non-destructive reads, one attempt each, visible adversarial erasures, deterministic worst case, positive costs. This result decides feasibility, NOT optimum cost. Inconsistent Ax=q is excluded from certified radius profile.
Given Ax=q consistent, x=x0+Kt, with K independent full kernel basis, h=n-rank A. Coordinate i is affine signature v_i=(x0_i,K_i1,...,K_ih). The previous exact support-series partition is computed by equality of these tuples, without listing 2^h supports; zero tuple inactive. Source certificate checks Ax0=q, AK=0, free-coordinate identity submatrix of K, and n-h independent source columns: hence both rank bounds and full parameterization. Signature production after elimination O(n(h+1)) bit entries, not total preprocessing.
A set E of erased coordinates is fatal iff no support is disjoint from E, equivalently affine equations K_E t=x0_E are inconsistent, iff e0=(1,0,...,0) lies in span{v_i:i in E}. Therefore delta=min{|E|: E fatal}=minimum number of distinct signatures whose XOR is e0. Equivalently delta=min_{u:q dot u=1} wt(u A) by annihilator separation: q outside span of surviving columns iff such a functional annihilates all survivors. Feasibility against s visible erasures iff s<delta: lower adversary erases a fatal set whenever attempted; upper reads all available coordinates, then decodes some surviving support. No adaptivity needed for feasibility; adaptivity can reduce cost. Distinct active signatures suffice for shortest XOR; any repeated generator cancels, so shortest path is a subset. Cayley graph of GF(2)^(h+1), edges z->z XOR v, BFS from zero gives delta=d[e0]. Full graph bound O(M*2^(h+1)) transitions, O(2^(h+1)) distance entries, excluding source parsing/elimination and word-size cost. M<=min(n,2^(h+1)-1). Unlike prior double-exponential cost game, feasibility is singly-exponential FPT in h. Distances at most h+1 (a shortest representation uses independent vectors, otherwise delete a zero-XOR subset). e0 reachable because x=0 cannot solve q!=0. Thus 1<=delta<=h+1, s>=h+1 always impossible, tight when n=h+1 identical observations equal q. This is a bound on erasures, not on read cost. For arbitrary weighted reads this does not calculate minimax cost. No arbitrary promised-domain or silent error extension. 
Certificate: source-bound basis above, graph distance labels with d[0]=0, unique zero, all edges preserve reachable/unreachable class and |d[v]-d[w]|<=1 on reachable labels; each reachable nonzero label has a tight descending neighbor. Induction gives exact distances in source-bound Cayley graph. Explicit distinct source-index witness XOR e0. No general hostile-resource/parser or machine-formal proof. Receiver uses independent low-pivot rank check and bit transposition. Producer and receiver share BigInt conventions. Small independent oracle enumerates all dual world differences, compares exact minimum Hamming weight; independent direct support enumeration checks partition equality. This is a classical syndrome decoding problem, e.g. Berlekamp-McEliece-van Tilborg (1978) https://doi.org/10.1109/TIT.1978.1055873 . No academic priority claim. No comparison to optimized syndrome solvers; timings one run millisecond resolution.
Main README/registry, 13 open PR titles, main-to-head comparison, P1/P2/G0 reports, prior script, program PDF excerpts and REDTEAM ledger read. Original OMEGA-006 packet/translator and full companion package not obtained. Actual Olivia/Corsa and external formal checker not invoked. G0 OPEN, G1 LOCKED, NX-01 PARTIAL, provenance UNKNOWN. Peak RAM, energy, discovery, physical acquisition and dependency validation NOT MEASURED. No merge. NEXT: use exact residual fatal-set radius as fail-fast bound in Bellman minimax cost search and test with equally preprocessed classical baselines; formalize affine parameterization and distance receiver, retain G0 gates.
Actual execution:
{
  "stat": {
    "cases": 1289,
    "consistent": 1004,
    "inconsistent": 285,
    "pairs": 11099,
    "mutants": 4704,
    "states": 9482,
    "producerMs": 14,
    "verifyMs": 21,
    "oracleMs": 14
  },
  "large": [
    {
      "name": "series448",
      "n": 448,
      "h": 4,
      "delta": 4,
      "states": 32,
      "groups": 7,
      "bytes": 2299,
      "production": 1,
      "verification": 1
    },
    {
      "name": "tight h16",
      "n": 17,
      "h": 16,
      "delta": 17,
      "states": 131072,
      "groups": 17,
      "bytes": 303594,
      "production": 120,
      "verification": 282
    },
    {
      "name": "independent distractors",
      "n": 113,
      "h": 12,
      "delta": 13,
      "states": 8192,
      "groups": 13,
      "bytes": 17244,
      "production": 6,
      "verification": 14
    }
  ],
  "elapsedMs": 547
}
*/
