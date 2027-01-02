function research(){
"use strict";
const start=Date.now(), A=(p,m)=>{if(!p)throw Error(m)};
const bit=i=>1n<<BigInt(i), range=n=>Array.from({length:n},(_,i)=>i), pop=x=>{let t=0;while(x){x&=x-1n;t++}return t}, parity=x=>pop(x)&1;
function rank(xs){const B=new Map();for(let x of xs){while(x){const p=x&(-x);if(B.has(p))x^=B.get(p);else{B.set(p,x);break}}}return B.size}
function build(g,k,guard=true){const n=g.length,E=range(n).map(bit), C=[...E];if(guard)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)C.push(E[i]^E[j]);for(let i=0;i<n;i++)C.push(E[i]^(g[i]<<BigInt(n)));return {m:k+n,C:[...new Set(C)]}}
function bind(g,k,m,C){const n=g.length;if(!Number.isSafeInteger(k)||k<1||n<k||m!==k+n||g.some(x=>typeof x!=="bigint"||x<0n||x>=bit(k))||rank(g)!==k||!Array.isArray(C)||new Set(C).size!==C.length)return false;
const seen=new Set();for(const c of C){if(typeof c!=="bigint"||c<=0n||c>=bit(m))return false;const t=c&(bit(n)-1n),v=c>>BigInt(n),w=pop(t);if(w===1){const i=t.toString(2).length-1;if(v!==0n&&v!==g[i])return false}else if(w!==2||v!==0n)return false;seen.add(c)}
for(let i=0;i<n;i++){if(!seen.has(bit(i))||!seen.has(bit(i)^(g[i]<<BigInt(n))))return false;for(let j=i+1;j<n;j++)if(!seen.has(bit(i)^bit(j)))return false}return true}
function weight(g,u){let w=0;for(const c of g)w+=parity(c&u);return w}
function codeDistance(g,k){let d=g.length+1,w=0n;for(let u=1n;u<bit(k);u++){const x=weight(g,u);if(x<d){d=x;w=u}}return {d,w}}
function partitionOracle(C,m){let best=m;for(let s=0;s<2**C.length;s++){const L=[],R=[];for(let j=0;j<C.length;j++)((s>>j)&1?L:R).push(C[j]);if(rank(R)<m)best=Math.min(best,rank(L))}return best}
const out={matrixCandidates:0,fullRankCodes:0,partitionOracles:0,partitionAssignments:0,dualChecks:0,guardChecks:0,exactLiftChecks:0,witnessTransfers:0,mutations:0,examples:[],ms:{build:0,bind:0,codeReference:0,rankReference:0,partitionReference:0}};
function test(g,k,part=false,name=null){const n=g.length;let t=Date.now(),{m,C}=build(g,k);out.ms.build+=Date.now()-t;t=Date.now();A(bind(g,k,m,C),"binding");out.ms.bind+=Date.now()-t;A(rank(C)===m,"full rank");t=Date.now();const {d,w}=codeDistance(g,k);out.ms.codeReference+=Date.now()-t;let best=m,ybest=0n;t=Date.now();
for(let y=1n;y<bit(m);y++){const z=y&(bit(n)-1n),u=y>>BigInt(n),active=C.filter(c=>parity(c&y)),r=rank(active);out.dualChecks++;if(z!==0n){const guard=active.filter(c=>c<bit(n));A(rank(guard)===n&&r>=n,"guard");out.guardChecks++}else{A(r===weight(g,u),"lift");out.exactLiftChecks++}const back=z===0n?u:1n;A(back!==0n&&weight(g,back)<=r,"witness transfer");out.witnessTransfers++;if(r<best){best=r;ybest=y}}
out.ms.rankReference+=Date.now()-t;A(best===d&&rank(C.filter(c=>parity(c&(w<<BigInt(n)))))===d,"optimum");if(part){t=Date.now();A(partitionOracle(C,m)===d,"partition oracle");out.ms.partitionReference+=Date.now()-t;out.partitionOracles++;out.partitionAssignments+=2**C.length}
const bad=[C.slice(1),[...C,C[0]],[...C,0n],[...C,bit(m)]];for(const c of bad){A(!bind(g,k,m,c),"mutation");out.mutations++}
out.fullRankCodes++;if(name)out.examples.push({name,k,n,rank:m,columns:C.length,minimumDistance:d,minimumCutRank:best,dualCandidates:Number(bit(m)-1n),witness:ybest.toString(),matrixBits:m*C.length})
}
for(let n=1;n<=4;n++)for(let k=1;k<=Math.min(3,n);k++){for(let q=0;q<2**(k*n);q++){out.matrixCandidates++;const g=range(n).map(i=>BigInt((q>>(k*i))&((1<<k)-1)));if(rank(g)!==k)continue;test(g,k,n<=3)}}
test([1n,2n,3n,4n,5n,6n,7n],3,false,"binary simplex [7,3,4], Fano contraction");
test([1n,2n,4n,8n,7n,11n,13n],4,false,"Hamming [7,4,3]");
test([1n,2n,4n,8n,7n,11n,13n,14n],4,false,"extended Hamming [8,4,4]");
test(range(8).map(()=>1n),1,false,"repetition [8,1,8]");
const weak=build([1n,1n,1n],1,false),weakRank=rank(weak.C.filter(c=>parity(c&1n)));A(weakRank===2&&codeDistance([1n,1n,1n],1).d===3,"guard deletion control");out.negative={code:"repetition [3,1,3]",unguardedWitnessRank:weakRank,trueMinimumDistance:3};
out.ms.total=Date.now()-start;return out;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3: minimum-rank cocircuit is NP-complete in codimension one, 2026-12-06.
Parent efa4307a77087faa23b403bfdf4d3ef8d4bd64cd, main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9, draft PR #27.
Status: independent analytic derivation + finite tests, not machine-formal; priority not established.
Contract: succinct binary generator matrix, full row rank m, partition its columns C into L,R with rank(L)<=a and rank(R)<=m-1. This is NOT a hardness claim for explicitly listed 2^m affine states.
Lemma: optimum a=tau(C)=min_{y != 0} rank({c in C : y.c=1}). Any admissible R has a nonzero annihilator y; its active columns are contained in L. Conversely partition by y.c. Zero and duplicate columns do not change tau. This is minimum rank (not cardinality) of a cocircuit; every active set contains a cocircuit and every cocircuit is a hyperplane complement.
Reduction: let G be a binary k x n full-row-rank code generator, k>=1, columns g_i. Embed into F2^(k+n) with private tag vectors e_i in the last n coordinates. Form C={(0,e_i), (0,e_i+e_j): i<j} union {(g_i,e_i):1<=i<=n}. Deduplicate; span has rank k+n since (g_i,0) is the XOR of (g_i,e_i) and (0,e_i). At most n(n+3)/2 columns. For y=(u,0), active columns are exactly the tagged columns with u.g_i=1; their tags are independent, so rank=wt(uG). For y=(u,z) with z!=0, choose p with z_p=1. The active guard includes e_p, every e_i with z_i=1, and every e_p+e_j with z_j=0. These span ALL n tag dimensions. Hence rank >= n. As code distance d<=n, tau(C)=d(G). Forward witnesses y=(u,0); backward y=(u,z) maps to u if z=0 and to any fixed nonzero message if z!=0, with weight at most rank of the active columns. This preserves objective optimum and approximation quality from the rank-cut witness back to the code witness. Arbitrary partition witnesses first find nonzero annihilator of R by elimination.
Polynomial construction in bit length O((k+n)n^2). NP membership via a partition (or y) and Gaussian elimination. Vardy's binary code minimum-distance decision NP-completeness (IEEE Trans. Inf. Theory 43(6), 1757-1766, 1997, https://doi.org/10.1109/18.641542) thus proves NP-completeness even with b=m-1 in this succinct representation. Related classical cardinality cogirth is a different objective (Crenshaw and Oxley, https://www.math.lsu.edu/~oxley/gStar_Paper_v2.pdf). Targeted literature search did not establish priority for this gadget. Contracting all tag basis elements gives the original column matroid after deleting loops/duplicates; for the simplex fixture it gives Fano, so that fixture is not graphic (graphic minors are graphic, Fano is not).
Negative control: dropping pair guards, repetition [3,1,3] has y supported on one tag with active rank 2 < distance 3. The private tags alone do not suffice.
Tests: exhaustive full-rank ordered generator matrices for n<=4,k<=min(3,n), including zero/repeated columns; independent direct codeword distance, exhaustive functional rank, and for n<=3 exhaustive coordinate partition. Four additional code fixtures. Binder checks exact source columns by tag pattern, not by invoking build. All four mutated source sets per case rejected. Rank is Gaussian elimination; no formal checker. Counts include separate fixtures, not distinct codes up to equivalence. Timings coarse single V8 run, not equal-assurance performance benchmark. Energy, peak RAM, discovery, dependency validation and strong solver costs UNMEASURED. No production workload or live Olivia/Corsa. Prior G0 record read; original OMEGA-006 packet/translator not retrieved, external formal checker not established. NX-01 PARTIAL, G0 OPEN/G1 LOCKED. No merge. NEXT: transfer code minimum-distance proof certificates through this exact gadget and benchmark against strongest coding-theory baselines, prioritize formal source binding; do not mistake the exponential affine-state representation for the succinct input.

Actual V8 execution:
{
  "matrixCandidates": 4974,
  "fullRankCodes": 2976,
  "partitionOracles": 227,
  "partitionAssignments": 104836,
  "dualChecks": 353516,
  "guardChecks": 333862,
  "exactLiftChecks": 19654,
  "witnessTransfers": 353516,
  "mutations": 11904,
  "examples": [
    {
      "name": "binary simplex [7,3,4], Fano contraction",
      "k": 3,
      "n": 7,
      "rank": 10,
      "columns": 35,
      "minimumDistance": 4,
      "minimumCutRank": 4,
      "dualCandidates": 1023,
      "witness": "128",
      "matrixBits": 350
    },
    {
      "name": "Hamming [7,4,3]",
      "k": 4,
      "n": 7,
      "rank": 11,
      "columns": 35,
      "minimumDistance": 3,
      "minimumCutRank": 3,
      "dualCandidates": 2047,
      "witness": "256",
      "matrixBits": 385
    },
    {
      "name": "extended Hamming [8,4,4]",
      "k": 4,
      "n": 8,
      "rank": 12,
      "columns": 44,
      "minimumDistance": 4,
      "minimumCutRank": 4,
      "dualCandidates": 4095,
      "witness": "256",
      "matrixBits": 528
    },
    {
      "name": "repetition [8,1,8]",
      "k": 1,
      "n": 8,
      "rank": 9,
      "columns": 44,
      "minimumDistance": 8,
      "minimumCutRank": 8,
      "dualCandidates": 511,
      "witness": "256",
      "matrixBits": 396
    }
  ],
  "ms": {
    "build": 15,
    "bind": 55,
    "codeReference": 27,
    "rankReference": 3747,
    "partitionReference": 488,
    "total": 4528
  },
  "negative": {
    "code": "repetition [3,1,3]",
    "unguardedWitnessRank": 2,
    "trueMinimumDistance": 3
  }
}
*/
