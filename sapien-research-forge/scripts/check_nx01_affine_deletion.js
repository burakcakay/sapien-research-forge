/*
NX-01/P3: exact affine constraint-deletion gain via nested residual codes.
2026-12-04; parent b1a888d2eb66270b60bcafba09fee09c5c0c94a6; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Compared main tree, 13 open PR summaries, all 94 changed paths in #27,
prior affine composition and PR #24 intake, program and REDTEAM excerpts.
No original OMEGA-006 packet/translator, full companion bundle or live
Olivia/Corsa. No Lean/CakeML executable established. G0 OPEN/G1 LOCKED;
NX-01 PARTIAL. No status promotion.

ANALYTIC PROOF CANDIDATE (GF(2)).
A x=b is consistent, P is fixed, x0 a solution. Delete rows J, retaining
A_{J^c} x=b_{J^c}. Let E_J be coordinate subspace supported on J, R=im A,
N=A(ker P) <= R. Put V0=P(ker A), VJ=P(A^{-1}(E_J)).
Define map R -> im P / V0 by r=A u -> P u+V0. It is well-defined
(difference of lifts lies in ker A), surjective and has kernel N:
if P u=P v for v in ker A then A(u+v)=r and P(u+v)=0; converse immediate.
Restrict to R intersect E_J. Its kernel is N intersect E_J, and its
image is VJ/V0. Thus the exact increase in log2 image cardinality is
g(J)=dim(R intersect E_J)-dim(N intersect E_J).
If HR,HN are complete parity-check matrices with ker HR=R, ker HN=N,
rank-nullity on the deleted indices gives
g(J)=rank(HN[:,J])-rank(HR[:,J]).
This yields an exact small-deletion query using ONLY deleted columns after
preparation; it does not recover the actual new outputs, original x, or
an individual witness. Base consistency is essential for cardinality
ratios; inconsistent parents require a separate feasibility contract.
Adding one deletion increases gain by 0 or 1 (one linear equation removed),
0 <= g(J) <= min(|J|,rank(P)-dim V0).
For target gain j>0, min |J| with g(J)>=j equals the j-th relative
generalized Hamming weight of nested codes R,N: a j-dimensional subspace
U<=R disjoint from N can be supported on J iff the shortened quotient
has dimension >=j, by choosing a complement to its kernel. In particular
minimum first gain = min wt(r) for r in R outside N. If R=N no gain possible.
P=I makes N=0, so general minimum first gain includes binary minimum
distance (Vardy 1997 https://doi.org/10.1109/18.641542).
The relative Hamming weights themselves are classical: Luo, Mitrpant,
Vinck, Chen 2005, IEEE TIT 51:1222-1229,
https://comlab.ecs.syr.edu/private/wiretap/Luo1.pdf .
Independent transfer to affine receipt invalidation; priority not established.
The gain set function is neither submodular (A=[e1;e1],P=e1, gains
0,0,0,1) nor supermodular (A=I2,P=e1+e2, gains 0,1,1,1).
Thus marginal-gain greedy guarantees cannot be assumed. Repeating the
same equation m times gives first gain m; all proper subsets harmless.

Receiver recomputes rank independently by descending pivot elimination,
checks complete ker P basis, orthogonality and dimension of HR,HN, and
exact cached columns against external A,P. This is an in-memory
standalone JS checker, not a formal proof or hardened parser. Consistency
of b must be separately checked before using this homogeneous index.
Literal oracle enumerates all source states with planted affine b and
compares exact observed output cardinalities and residual-code sizes.
No rerun of previous 183-relation panel. The benchmark compares classical
recomputed row-rank formula with the nested-code column-rank index; a
classical precomputed parity-check implementation is the same method,
so no superiority over strongest equivalent baseline. Synthetic repeated
identity rows, not blinded workloads. Separate medians: preparation,
index verification, 256 warm gain queries, 256 direct recomputations.
Date.now coarse integer ms. JSON sizes are serialized ASCII, not RAM.
No portable per-query receipt, physical acquisition, peak RAM, energy,
network, discovery/development, parsing/IO, dependency authentication,
actual Corsa or formal proof measured. No automatic merge.
NEXT: freeze this scoped deletion contract, independently formalize the
source-bound affine identities and recover original G0 lineage or establish
a fresh formally checked claim. Do not grow synthetic variants absent
held-out capability. Consider actual workloads with sparse rule edits.

Executed V8 evidence (aggregate wall time measured here):
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "counts": {
    "models": 1144,
    "distinctModels": 1049,
    "deletionQueries": 15872,
    "relativeFirstWeightChecks": 1144,
    "monotonicEdges": 35328,
    "nonzeroGain": 9500,
    "negativeControls": 4181,
    "baseTranslations": 1144
  },
  "counterexamples": {
    "notSubmodular": [
      0,
      0,
      0,
      1
    ],
    "notSupermodular": [
      0,
      1,
      1,
      1
    ]
  },
  "repeated": [
    {
      "rows": 2,
      "firstGain": 2
    },
    {
      "rows": 8,
      "firstGain": 8
    },
    {
      "rows": 32,
      "firstGain": 32
    },
    {
      "rows": 128,
      "firstGain": 128
    }
  ],
  "bench": [
    {
      "n": 32,
      "m": 64,
      "p": 16,
      "queries": 256,
      "replays": 5,
      "gainSum": 288,
      "medianMs": [
        2,
        2,
        1,
        15
      ],
      "samples": [
        [
          2,
          2,
          1,
          22
        ],
        [
          2,
          1,
          1,
          15
        ],
        [
          1,
          2,
          0,
          15
        ],
        [
          1,
          2,
          1,
          14
        ],
        [
          2,
          1,
          1,
          15
        ]
      ],
      "sourceAsciiBytes": 674,
      "indexAsciiBytes": 2757
    },
    {
      "n": 64,
      "m": 128,
      "p": 24,
      "queries": 256,
      "replays": 5,
      "gainSum": 279,
      "medianMs": [
        7,
        7,
        1,
        39
      ],
      "samples": [
        [
          7,
          11,
          1,
          40
        ],
        [
          6,
          7,
          0,
          41
        ],
        [
          8,
          7,
          0,
          39
        ],
        [
          6,
          7,
          1,
          38
        ],
        [
          7,
          6,
          1,
          38
        ]
      ],
      "sourceAsciiBytes": 1914,
      "indexAsciiBytes": 9149
    },
    {
      "n": 96,
      "m": 192,
      "p": 32,
      "queries": 256,
      "replays": 5,
      "gainSum": 311,
      "medianMs": [
        15,
        16,
        1,
        109
      ],
      "samples": [
        [
          15,
          15,
          1,
          109
        ],
        [
          14,
          16,
          1,
          108
        ],
        [
          14,
          16,
          1,
          108
        ],
        [
          15,
          15,
          1,
          114
        ],
        [
          15,
          27,
          1,
          117
        ]
      ],
      "sourceAsciiBytes": 3767,
      "indexAsciiBytes": 19190
    }
  ],
  "wholeTestMs": 1466
}
*/
function research(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 const bit=i=>1n<<BigInt(i);
 const pc=x=>{let k=0;while(x){k++;x&=x-1n}return k};
 const basis=rs=>{let b=new Map();for(let x of rs){while(x){let p=x&-x;if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}}return b};
 const rank=rs=>basis(rs).size;
 const rankRef=(rs,n)=>{let a=rs.slice(),j=0;for(let i=n-1;i>=0;i--){let v=bit(i),k=a.findIndex((x,k)=>k>=j&&!!(x&v));if(k<0)continue;[a[j],a[k]]=[a[k],a[j]];for(let l=j+1;l<a.length;l++)if(a[l]&v)a[l]^=a[j];j++}return j};
 const apply=(rs,x)=>rs.reduce((z,r,i)=>z|(BigInt(parity(r&x))<<BigInt(i)),0n);
 const transpose=(rs,n)=>Array.from({length:n},(_,i)=>apply(rs,bit(i)));
 const kernel=(rs,n)=>{let b=basis(rs),rows=[...b].sort((a,b)=>a[0]>b[0]?-1:1),ans=[];for(let i=0;i<n;i++){let x=bit(i);if(b.has(x))continue;for(let [p,r] of rows)if(parity(r&x))x^=p;ans.push(x)}return ans};
 function prep(A,P,n){let m=A.length,R=transpose(A,n),K=kernel(P,n),N=K.map(x=>apply(A,x)),HR=kernel(R,m),HN=kernel(N,m);return {K,HR,HN,cr:transpose(HR,m),cn:transpose(HN,m)}}
 function verify(A,P,n,v){
  let m=A.length,lim=bit(m),limX=bit(n);
  if(v.K.some(x=>x<0n||x>=limX)||v.HR.concat(v.HN).some(x=>x<0n||x>=lim))return false;
  if(v.K.length!==n-rankRef(P,n)||rankRef(v.K,n)!==v.K.length||v.K.some(x=>apply(P,x)!==0n))return false;
  let R=transpose(A,n),N=v.K.map(x=>apply(A,x));
  for(let [H,C] of [[v.HR,R],[v.HN,N]])if(H.length!==m-rankRef(C,m)||rankRef(H,m)!==H.length||C.some(x=>apply(H,x)!==0n))return false;
  return v.cr.length===m&&v.cn.length===m&&v.cr.every((x,i)=>x===apply(v.HR,bit(i)))&&v.cn.every((x,i)=>x===apply(v.HN,bit(i)));
 }
 const gain=(v,J)=>rank(J.map(i=>v.cn[i]))-rank(J.map(i=>v.cr[i]));
 function direct(A,P,J,d0){let s=new Set(J),r=A.filter((_,i)=>!s.has(i));return rank(r.concat(P))-rank(r)-d0}
 let seed=20261204;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const randomBits=n=>{let x=0n;for(let i=0;i<n;i+=32)x|=BigInt(rng())<<BigInt(i);return x&(bit(n)-1n)};
 const counts={models:0,distinctModels:0,deletionQueries:0,relativeFirstWeightChecks:0,monotonicEdges:0,nonzeroGain:0,negativeControls:0,baseTranslations:0};
 let distinct=new Set();
 function test(A,P,n){
  let m=A.length,p=P.length,v=prep(A,P,n);assert(verify(A,P,n,v),"invalid producer index");counts.models++;distinct.add(JSON.stringify([n,A.map(String),P.map(String)]));
  // literal worlds, planted affine b and source y0
  let x0=randomBits(n),b=apply(A,x0),ys=apply(P,x0),R=new Set(),N=new Set(),worlds=[];
  for(let x=0n;x<bit(n);x++){let r=apply(A,x)^b,y=apply(P,x)^ys;worlds.push([r,y]);R.add(r);if(!y)N.add(r)}
  let d0=rank(A.concat(P))-rank(A),base=worlds.filter(([r])=>!r).map(([,y])=>y),baseSize=new Set(base).size;
  assert(baseSize===2**d0,"base dimension");
  counts.baseTranslations++;
  let first=Infinity,expected=Infinity,g=[];
  for(let r of R)if(!N.has(r))expected=Math.min(expected,pc(r));
  for(let mask=0;mask<2**m;mask++){
   let J=Array.from({length:m},(_,i)=>i).filter(i=>mask>>i&1),M=BigInt(mask),out=new Set(worlds.filter(([r])=>(r&~M)===0n).map(([,y])=>y));
   let k=gain(v,J),oracle=Math.log2(out.size/baseSize);g[mask]=k;
   let shortR=[...R].filter(r=>(r&~M)===0n).length,shortN=[...N].filter(r=>(r&~M)===0n).length;
   assert(k===oracle&&k===direct(A,P,J,d0)&&k===Math.log2(shortR/shortN),"gain mismatch");
   assert(k>=0&&k<=Math.min(J.length,rank(P)-d0),"gain bound");
   counts.deletionQueries++;
   if(k>0){counts.nonzeroGain++;first=Math.min(first,J.length)}
  }
  for(let mask=0;mask<g.length;mask++)for(let i=0;i<m;i++)if(!(mask>>i&1)){let d=g[mask|1<<i]-g[mask];assert(d===0||d===1,"monotonic increment");counts.monotonicEdges++}
  assert(first===expected,"relative first weight");counts.relativeFirstWeightChecks++;
  for(let key of ["K","HR","HN"])if(v[key].length){let bad={...v,[key]:v[key].slice(1)};assert(!verify(A,P,n,bad),"omitted row accepted");counts.negativeControls++}
  if(m&&v.cr.length){let bad={...v,cr:v.cr.slice()};bad.cr[0]^=1n;assert(!verify(A,P,n,bad),"cache mutation");counts.negativeControls++}
 }
 for(let a=0;a<64;a++)for(let p=0;p<16;p++)test(Array.from({length:3},(_,i)=>BigInt(a>>2*i&3)),Array.from({length:2},(_,i)=>BigInt(p>>2*i&3)),2);
 for(let i=0;i<120;i++){let n=4+rng()%3,m=4+rng()%4,p=1+rng()%4;test(Array.from({length:m},()=>randomBits(n)),Array.from({length:p},()=>randomBits(n)),n)}
 counts.distinctModels=distinct.size;
 const counter=(A,P)=>{let v=prep(A,P,2);return [[],[0],[1],[0,1]].map(J=>gain(v,J))};
 const submod=counter([1n,1n],[1n]),supermod=counter([1n,2n],[3n]);assert(submod.join()==="0,0,0,1"&&supermod.join()==="0,1,1,1","counterexamples");
 // Arbitrarily delayed first gain: repeated equation x1=0.
 const repeated=[];for(let m of [2,8,32,128]){let A=Array(m).fill(1n),P=[1n],v=prep(A,P,1);assert(verify(A,P,1,v),"repetition index");let J=Array.from({length:m},(_,i)=>i);assert(gain(v,J.slice(1))===0&&gain(v,J)===1,"repetition threshold");repeated.push({rows:m,firstGain:m})}
 const median=x=>x.slice().sort((a,b)=>a-b)[Math.floor(x.length/2)];
 let bench=[];
 // Large, explicitly constructed sparse deletion workloads. Same output gain, not same portable proof.
 for(let [n,m,p] of [[32,64,16],[64,128,24],[96,192,32]]){
  let A=Array.from({length:m},()=>randomBits(n)),P=Array.from({length:p},()=>randomBits(n));
  // Ensure nontrivial row deletion responses by taking a basis plus repeated rows.
  A=Array.from({length:m},(_,i)=>i<n?bit(i):bit((i-n)%Math.floor(n/2)));
  let J=Array.from({length:256},(_,i)=>{let s=new Set(),k=1+(i%8);while(s.size<k)s.add(rng()%m);return [...s]});
  let d0=rank(A.concat(P))-rank(A),times=[],sum=0,v;
  for(let k=0;k<5;k++){
   let t=Date.now();v=prep(A,P,n);let a=Date.now();assert(verify(A,P,n,v),"bench index");let b=Date.now();
   let g=J.map(j=>gain(v,j)),c=Date.now(),d=J.map(j=>direct(A,P,j,d0)),e=Date.now();
   assert(g.every((x,i)=>x===d[i]),"bench mismatch");sum=g.reduce((a,b)=>a+b,0);times.push([a-t,b-a,c-b,e-c])
  }
  let source=JSON.stringify({A:A.map(String),P:P.map(String),n}),receipt=JSON.stringify(Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.map(String)])));
  bench.push({n,m,p,queries:J.length,replays:5,gainSum:sum,medianMs:[0,1,2,3].map(i=>median(times.map(x=>x[i]))),samples:times,sourceAsciiBytes:source.length,indexAsciiBytes:receipt.length});
 }
 return {status:"FINITE_PASS_NOT_FORMAL",counts,counterexamples:{notSubmodular:submod,notSupermodular:supermod},repeated,bench}
}
console.log(JSON.stringify(research(),null,2));
