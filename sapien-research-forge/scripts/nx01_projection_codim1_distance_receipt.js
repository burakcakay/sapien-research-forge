function research(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)}, now=()=>Date.now(), range=n=>Array.from({length:n},(_,i)=>i);
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n}, dot=(a,b)=>pc(a&b)&1;
function rank(v){let p=[];for(let x of v){while(x){let j=31-Math.clz32(x);if(p[j])x^=p[j];else{p[j]=x;break}}}return p.filter(Boolean).length}
function basis(g,k){let a=[];for(let i=0;i<g.length&&a.length<k;i++)if(rank([...a.map(j=>g[j]),g[i]])>a.length)a.push(i);return a}
function dual(g,B,k){let m=B.map((j,i)=>[g[j],1<<i]);for(let i=0;i<k;i++){let j=m.findIndex((x,j)=>j>=i&&(x[0]&(1<<i)));if(j<0)throw Error("singular");[m[i],m[j]]=[m[j],m[i]];for(let h=0;h<k;h++)if(h!==i&&(m[h][0]&(1<<i))){m[h][0]^=m[i][0];m[h][1]^=m[i][1]}}return range(k).map(j=>m.reduce((u,x,i)=>u|(((x[1]>>j)&1)<<i),0))}
function wt(g,u){return g.reduce((w,c)=>w+dot(c,u),0)}
function valid(g,k){return Array.isArray(g)&&Number.isInteger(k)&&k>=1&&k<=30&&g.length>=k&&g.length<=512&&g.every(x=>Number.isInteger(x)&&x>=0&&x<2**k)&&rank(g)===k}
function aut(g,k,B,P){const n=g.length;if(!Array.isArray(P)||P.length!==n||P.some(x=>!Number.isInteger(x)||x<0||x>=n)||new Set(P).size!==n)return false;const H=dual(g,B,k),Q=B.map(i=>g[P[i]]);return rank(Q)===k&&g.every((c,i)=>H.reduce((v,h,j)=>dot(h,c)?v^Q[j]:v,0)===g[P[i]])}
function orbit(B,P,n){let S=B.slice().sort((a,b)=>a-b),key=S.join(","),O=[];do{O.push(S);if(O.length>4096)return null;S=S.map(i=>P[i]).sort((a,b)=>a-b)}while(S.join(",")!==key);let loads=Array(n).fill(0);for(let s of O)for(let j of s)loads[j]++;return {O,M:Math.max(...loads)}}
function enumerate(H,r,visit){let count=0;function rec(i,left,u){if(!left){count++;return visit(u)}for(let j=i;j<=H.length-left;j++)if(!rec(j+1,left-1,u^H[j]))return false;return true}for(let w=1;w<=r;w++)if(!rec(0,w,0))return {ok:false,count};return {ok:true,count}}
function check(g,k,D,p){if(!valid(g,k)||!Number.isInteger(D)||D<1||D>g.length||!p||!Array.isArray(p.B)||p.B.length!==k||p.B.some(x=>!Number.isInteger(x)||x<0||x>=g.length)||new Set(p.B).size!==k||rank(p.B.map(i=>g[i]))!==k||!Number.isInteger(p.r)||p.r<0||p.r>k||!Number.isInteger(p.u)||p.u<=0||p.u>=2**k||wt(g,p.u)!==D||!aut(g,k,p.B,p.P))return {ok:false,count:0};
const z=orbit(p.B,p.P,g.length);if(!z|| (p.r<k&&z.O.length*(p.r+1)<=z.M*(D-1)))return {ok:false,count:0};
return enumerate(dual(g,p.B,k),p.r,u=>wt(g,u)>=D)}
function produce(g,k,P){const B=basis(g,k);A(aut(g,k,B,P),"not automorphism");const z=orbit(B,P,g.length),H=dual(g,B,k);let u=H[0],D=wt(g,u),count=0,r=0;for(let h of H){let w=wt(g,h);if(w<D){D=w;u=h}}
while(r<k&&z.O.length*(r+1)<=z.M*(D-1)){r++;let q=enumerate(H,r,v=>{let w=wt(g,v);if(w<D){D=w;u=v}return true});count+=q.count}
return {D,p:{B,P,r,u},count,q:z.O.length,M:z.M}}
function brute(g,k){let d=g.length+1;for(let u=1;u<2**k;u++)d=Math.min(d,wt(g,u));return d}
function choose(n,r){let z=1,s=0;for(let j=1;j<=r;j++){z=z*(n-j+1)/j;s+=z}return Math.round(s)}
function bzBound(O,r){let seen=new Set(),remaining=O.slice(),sum=0;while(remaining.length){let best=0,extra=-1;for(let j=0;j<remaining.length;j++){let e=remaining[j].filter(x=>!seen.has(x)).length;if(e>extra){extra=e;best=j}}if(extra<=0)break;const B=remaining.splice(best,1)[0];sum+=Math.max(0,r+1-(B.length-extra));for(let i of B)seen.add(i)}return sum}
function bzRadius(z,k,D){for(let r=0;r<k;r++)if(bzBound(z.O,r)>=D)return r;return k}
function deg(p){return 31-Math.clz32(p)}
function mod(a,b){while(a&&deg(a)>=deg(b))a^=b<<(deg(a)-deg(b));return a}
function cyclic(n,p){const k=n-deg(p);return {k,g:range(n).map(i=>range(k).reduce((c,j)=>c|(((i>=j?(p>>>(i-j)):0)&1)<<j),0)),P:range(n).map(i=>(i+1)%n)}}
let out={cyclicCodes:0,oracleWords:0,receipts:0,checkedWords:0,producerVisits:0,rejections:0,strictRadiusWins:0,ties:0,losses:0,examples:[],ms:{}};let t=now(), start=t;
function test(c,name,expected,full=true){let {g,k,P}=c;let a=now(),v=produce(g,k,P),prod=now()-a;a=now();let q=check(g,k,v.D,v.p),ver=now()-a;A(q.ok,"receipt");A(q.count===choose(k,v.p.r),"enumeration size");if(full){a=now();A(brute(g,k)===v.D,"oracle");out.oracleWords+=2**k-1;out.ms.brute=(out.ms.brute||0)+now()-a}if(expected!==null)A(expected===v.D,"known code");
let z=orbit(v.p.B,P,g.length),br=bzRadius(z,k,v.D);
if(v.p.r<br)out.strictRadiusWins++;else if(v.p.r===br)out.ties++;else out.losses++;
out.receipts++;out.checkedWords+=q.count;out.producerVisits+=v.count;out.ms.produce=(out.ms.produce||0)+prod;out.ms.verify=(out.ms.verify||0)+ver;
for(let bad of [{...v.p,u:0},{...v.p,B:Array(k).fill(0)},{...v.p,P:Array(g.length).fill(0)},{...v.p,r:k+1}]){if(k===1&&bad.B?.length===1&&bad.B[0]===v.p.B[0]&&bad.u===v.p.u&&bad.P===P&&bad.r===v.p.r)continue;A(!check(g,k,v.D,bad).ok,"mutant");out.rejections++}
if(v.p.r>0){const rr=v.p.r-1;if(z.O.length*(rr+1)<=z.M*(v.D-1)){A(!check(g,k,v.D,{...v.p,r:rr}).ok,"coverage mutant");out.rejections++}}
if(name)out.examples.push({name,n:g.length,k,d:v.D,r:v.p.r,bzRadius:br,checked:q.count,bzSameOrbitWords:choose(k,br),q:v.q,M:v.M,prodMs:prod,verifyMs:ver,certificateBytes:JSON.stringify({D:v.D,...v.p}).length,fullOracle:full})
}
for(let n=3;n<=15;n++){for(let p=3;p<2**n;p+=2){if(deg(p)>=n||n-deg(p)>12||mod((1<<n)|1,p)!==0)continue;test(cyclic(n,p),null,null);out.cyclicCodes++}}
test(cyclic(7,11),"Hamming [7,4]",3);
test(cyclic(23,0xae3),"Golay [23,12]",7);
for(let n of [9,17,31])test(cyclic(n,3),"single parity check "+n,2,n<=17);
// Non-automorphic rotation on a full-rank source: omitting the automorphism check would give a false lower bound 2 at radius zero.
const badG=[1,2,4,3],badP=[1,2,3,0],badB=[0,1,2];A(brute(badG,3)===1,"redteam oracle");A(!aut(badG,3,badB,badP),"redteam map");A(!check(badG,3,2,{B:badB,P:badP,r:0,u:1}).ok,"redteam reject");out.rejections++;
// General non-transitive permutation: independent direct sum of two length-7 Hamming blocks, rotations within both blocks.
const h=cyclic(7,11),gg=[...h.g,...h.g.map(x=>x<<4)],pp=[...h.P,...h.P.map(x=>x+7)];test({g:gg,k:8,P:pp},"two Hamming blocks",3);
out.ms.total=now()-start;return out;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3: source-bound orbit-weighted information-set distance receipt.
Date 2026-12-06; parent 999320854741cb9abd96ec3735872e460d779160; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR 27.
Status: independent analytic derivation + finite execution, not machine-formal. Classical related work: Brouwer-Zimmermann, Bouyuklieva & Bouyukliev 2021 https://doi.org/10.3390/math9192354 ; Hernando, Igual, Quintana-Orti 2019 https://doi.org/10.1145/3302389 ; cyclic/quasicyclic automorphism enumeration is already known (Magma documentation https://www.math.uzh.ch/sepp/magma-2.25.2-ds/html/text1875.htm). No priority or general solver-speed claim.

Let G have full row rank k, columns g_i. Check a coordinate permutation P and invertible column-space map T satisfying T g_i=g_{P(i)} for every i. This ensures the induced codeword permutation preserves membership and weight. An information set B spans the column space. Its finite orbit O under P consists of information sets. Let q=|O|, M=max_i number of orbit sets containing i. For any codeword c not represented (up to the checked automorphism) by the enumerated nonzero B patterns of weight <=r, every orbit set has restriction weight >=r+1. Summing yields q(r+1)<=M wt(c). Therefore an independently checked upper witness of weight D plus checking every nonzero B pattern of weight <=r has global weight >=D certifies d(G)=D whenever q(r+1)>M(D-1), or r=k (complete enumeration). For arbitrary weighted verified automorphism images the same proof replaces q by sum of nonnegative integer weights and M by maximum weighted load. Only the unweighted single-generator orbit case is implemented. For a transitive cyclic permutation M=qk/n, so the sufficient radius is floor(k(D-1)/n); this radius is a consequence of the averaged bound, not necessarily necessary for the code. No reconstruction of all states. Source column positions retain multiplicities. The same receipt provides a lower and upper proof for code distance; conditional composition with the parent's separately checked guard/BCH reduction yields min(tau,D0)=min(d,D0), and a cut witness (u,0) when d<=D0. The parent binder is not called here; no integrated Q-LANG receipt or external formal verifier.

Producer raises radius until its actual upper witness satisfies coverage. Receiver reconstructs dual basis by elimination, validates automorphism on all source columns, derives orbit loads, independently checks all radius patterns and upper witness against external G,k,D. Both share arithmetic and enumeration code; not an independently implemented kernel. Brute force oracle separately enumerates all nonzero message vectors. Rank and integers bounded to k<=30, n<=512, orbit<=4096. Invalid orbit/unsupported cases are nonacceptance, not UNSAT. Redteam G=[1,2,4,3], k=3, cyclic rotation, B=[0,1,2]: coverage alone implies false lower 2 at radius 0, actual d=1. A weight-2 witness exists (u=1); map validation rejects. This shows external source binding matters.

Classical comparator: same verified orbit and symmetry rights, greedy maximum fresh-coordinate BZ overlap bound sum max(0,r+1-overlap), capped at complete enumeration. Counts are analytic candidate counts for that radius, not actual production solver calls or optimized Magma comparisons. Exact brute-force comparison measured where indicated. Fixed radius verifier counts exclude upper witness, map and matrix checks. Producer visits include repeated lower-radius enumerations (initial k row weights not counted). Large single parity check example n=31 has analytically known distance 2; brute not run. Strong specialized parity-check lower bound is cheaper; no universal win. Synthetic enumeration and known mathematical codes only. Date.now millisecond clock, sub-ms values not resolved, timing single runs. Energy, peak RAM, discovery/dependency verification UNMEASURED. Original OMEGA-006, complete companion package, external formal verifier, actual Olivia/Corsa not obtained/executed. G0 OPEN / G1 LOCKED; NX-01 PARTIAL. NEXT freeze variants and integrate source-bound distance receipts with parent guard/BCH checker, formalize rank/certificate chain, compare equal-assurance optimized classical solver.
Actual V8 output:
{
  "cyclicCodes": 119,
  "oracleWords": 112546,
  "receipts": 125,
  "checkedWords": 771,
  "producerVisits": 909,
  "rejections": 544,
  "strictRadiusWins": 62,
  "ties": 63,
  "losses": 0,
  "examples": [
    {
      "name": "Hamming [7,4]",
      "n": 7,
      "k": 4,
      "d": 3,
      "r": 1,
      "bzRadius": 1,
      "checked": 4,
      "bzSameOrbitWords": 4,
      "q": 7,
      "M": 4,
      "prodMs": 0,
      "verifyMs": 0,
      "certificateBytes": 53,
      "fullOracle": true
    },
    {
      "name": "Golay [23,12]",
      "n": 23,
      "k": 12,
      "d": 7,
      "r": 3,
      "bzRadius": 3,
      "checked": 298,
      "bzSameOrbitWords": 298,
      "q": 23,
      "M": 12,
      "prodMs": 2,
      "verifyMs": 2,
      "certificateBytes": 119,
      "fullOracle": true
    },
    {
      "name": "single parity check 9",
      "n": 9,
      "k": 8,
      "d": 2,
      "r": 0,
      "bzRadius": 1,
      "checked": 0,
      "bzSameOrbitWords": 8,
      "q": 9,
      "M": 8,
      "prodMs": 0,
      "verifyMs": 0,
      "certificateBytes": 67,
      "fullOracle": true
    },
    {
      "name": "single parity check 17",
      "n": 17,
      "k": 16,
      "d": 2,
      "r": 0,
      "bzRadius": 1,
      "checked": 0,
      "bzSameOrbitWords": 16,
      "q": 17,
      "M": 16,
      "prodMs": 0,
      "verifyMs": 1,
      "certificateBytes": 114,
      "fullOracle": true
    },
    {
      "name": "single parity check 31",
      "n": 31,
      "k": 30,
      "d": 2,
      "r": 0,
      "bzRadius": 1,
      "checked": 0,
      "bzSameOrbitWords": 30,
      "q": 31,
      "M": 30,
      "prodMs": 2,
      "verifyMs": 0,
      "certificateBytes": 203,
      "fullOracle": false
    },
    {
      "name": "two Hamming blocks",
      "n": 14,
      "k": 8,
      "d": 3,
      "r": 1,
      "bzRadius": 2,
      "checked": 8,
      "bzSameOrbitWords": 36,
      "q": 7,
      "M": 4,
      "prodMs": 1,
      "verifyMs": 0,
      "certificateBytes": 80,
      "fullOracle": true
    }
  ],
  "ms": {
    "brute": 310,
    "produce": 19,
    "verify": 17,
    "total": 432
  }
}

*/
