function research(){
"use strict";
const check=(b,m)=>{if(!b)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),now=()=>Date.now();
function pivots(xs,m){const p=Array(m).fill(0),original=[];for(const x of xs){let y=x;for(let h=m-1;h>=0;h--)if(y&(1<<h)){if(p[h])y^=p[h];else{p[h]=y;original.push(x);break}}}return {p,original}}
function rank(xs,m){return pivots(xs,m).original.length}
function reduce(x,p){for(let h=p.length-1;h>=0;h--)if((x&(1<<h))&&p[h])x^=p[h];return x}
function recognize(F,d){if(!Number.isInteger(d)||d<1||d>30||!Array.isArray(F)||!F.length||F.some(x=>!Number.isInteger(x)||x<0||x>=2**d)||new Set(F).size!==F.length)return null;const base=F[0],B=pivots(F.map(x=>x^base),d).original,m=B.length;if(F.length!==2**m||m>16)return null;return {m,cols:seq(d).map(j=>B.reduce((a,x,i)=>a|(((x>>j)&1)<<i),0))}}
function source(cols,m,offset=0){const out=[];for(let a=0;a<2**m;a++){let x=offset;for(let j=0;j<cols.length;j++){let b=a&cols[j],par=0;while(b){par^=1;b&=b-1}x^=par<<j}out.push(x)}return [...new Set(out)]}
function groups(C,m){const p=Array(m).fill(null),basis=[],parent=seq(C.length);const root=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x};const join=(a,b)=>{parent[root(a)]=root(b)};
 for(let j=0;j<C.length;j++){let v=C[j],c=0;for(let h=m-1;h>=0;h--)if(v&(1<<h)){if(p[h]){v^=p[h][0];c^=p[h][1]}else break}
  if(v){const h=31-Math.clz32(v);p[h]=[v,c^(1<<basis.length)];basis.push(j)}else for(let i=0;i<basis.length;i++)if(c&(1<<i))join(j,basis[i]);
 }
 const g=new Map();for(let j=0;j<C.length;j++){const t=root(j);if(!g.has(t))g.set(t,{mask:0,w:0});g.get(t).mask|=1<<j}for(const j of basis)g.get(root(j)).w++;
 return {basis,groups:[...g.values()]};
}
function pack(G,m,a,b){if(a<0||b<0||a+b<m)return null;const dp=new Map([[0,0]]);for(const g of G)for(const [s,mask] of [...dp])if(s+g.w<=a&&!dp.has(s+g.w))dp.set(s+g.w,mask|g.mask);for(const [s,mask] of dp)if(m-s<=b)return mask;return null}
function* spaces(m,e){if(e===0){yield [0];return}let layer=[[0]];for(let i=1;i<=e;i++){const seen=new Map();for(const U of layer){const us=new Set(U);for(let v=1;v<2**m;v++)if(!us.has(v)){const V=U.concat(U.map(u=>u^v)).sort((a,b)=>a-b),key=V.join(",");if(!seen.has(key))seen.set(key,V)}}layer=[...seen.values()]}yield* layer}
function solve(F,d,k1,k2){const A=recognize(F,d);if(!A||!Number.isSafeInteger(k1)||!Number.isSafeInteger(k2)||k1<1||k2<1)return {status:"UNKNOWN"};const {m,cols}=A,a=Math.min(m,Math.floor(Math.log2(k1))),b=Math.min(m,Math.floor(Math.log2(k2)));if(a+b<m)return {status:"UNSAT",kind:"cardinality",tried:0};let tried=0;
 for(let e=0;e<=Math.min(a,b,a+b-m);e++)for(const U of spaces(m,e)){tried++;const C=cols.map(x=>reduce(x,pivots(U,m).p)),g=groups(C,m),mask=pack(g.groups,m-e,a-e,b-e);if(mask!==null)return {status:"SAT",mask,e,tried};if(a+b===m)return {status:"UNSAT",kind:"saturated",basis:g.basis,tried}}
 return {status:"UNSAT",kind:"slack",tried};
}
function cap(F,S){return new Set(F.map(x=>x&S)).size}
function brute(F,d,k1,k2){const all=2**d-1;for(let s=0;s<=all;s++)if(cap(F,s)<=k1&&cap(F,all^s)<=k2)return s;return null}
function minOverlap(F,d,k1,k2){let best=Infinity;const all=2**d-1,m=Math.log2(F.length);for(let s=0;s<=all;s++){const x=cap(F,s),y=cap(F,all^s);if(x<=k1&&y<=k2)best=Math.min(best,Math.log2(x)+Math.log2(y)-m)}return best}
function receive(F,d,k1,k2,p){try{
 if(!Number.isInteger(d)||d<1||d>30||!Array.isArray(F)||F.some(x=>!Number.isInteger(x)||x<0||x>=2**d)||new Set(F).size!==F.length||!Number.isSafeInteger(k1)||!Number.isSafeInteger(k2)||k1<1||k2<1||!p)return false;
 const all=2**d-1;if(p.status==="SAT")return Number.isInteger(p.mask)&&p.mask>=0&&p.mask<=all&&cap(F,p.mask)<=k1&&cap(F,all^p.mask)<=k2;
 if(p.status!=="UNSAT")return false;if(p.kind==="cardinality")return F.length>k1*k2 || (affineDirect(F)&&F.length>2**(Math.floor(Math.log2(k1))+Math.floor(Math.log2(k2))));
 if(p.kind!=="saturated"||!affineDirect(F))return false;
 const base=F[0],rows=F.map(x=>x^base),m=Math.log2(rows.length),a=Math.floor(Math.log2(k1)),b=Math.floor(Math.log2(k2));if(a+b!==m||!Array.isArray(p.basis)||p.basis.length!==m||new Set(p.basis).size!==m||p.basis.some(j=>!Number.isInteger(j)||j<0||j>=d))return false;
 // Independent column coordinates: full source truth vectors, indexed by row.
 const C=seq(d).map(j=>rows.reduce((z,x,i)=>z|((x&(1<<j))?1n<<BigInt(i):0n),0n));
 const span=new Map([[0n,0]]);for(let i=0;i<m;i++){const x=C[p.basis[i]];if(span.has(x))return false;for(const [y,mask] of [...span])span.set(y^x,mask|(1<<i))}
 const adj=seq(d).map(()=>[]);for(let j=0;j<d;j++)if(!p.basis.includes(j)){const mask=span.get(C[j]);if(mask===undefined)return false;for(let i=0;i<m;i++)if(mask&(1<<i)){adj[j].push(p.basis[i]);adj[p.basis[i]].push(j)}}
 const seen=new Set(),weights=[];for(let j=0;j<d;j++)if(!seen.has(j)){let todo=[j],w=0;seen.add(j);while(todo.length){const v=todo.pop();if(p.basis.includes(v))w++;for(const u of adj[v])if(!seen.has(u)){seen.add(u);todo.push(u)}}weights.push(w)}
 let sums=new Set([0]);for(const w of weights)for(const t of [...sums])sums.add(t+w);return !sums.has(a);
 }catch{return false}}
function affineDirect(F){if(!F.length)return false;const S=new Set(F),a=F[0];for(const x of F)for(const y of F)if(!S.has(x^y^a))return false;return true}
const t0=now();let recognition=0,contracts=0,sat=0,unsat=0,slackUnsat=0,certs=0,mutations=0,positiveOverlap=0,spaceChecks=0,minimumOverlapChecks=0;
for(let f=0;f<256;f++){const F=seq(8).filter(x=>f&(1<<x));check(!!recognize(F,3)===affineDirect(F),"recognition");recognition++}
for(let m=0;m<=4;m++)for(let e=0;e<=m;e++){const all=[...spaces(m,e)];let n=1;for(let i=0;i<e;i++)n*=((2**m-2**i)/(2**e-2**i));check(all.length===Math.round(n)&&new Set(all.map(x=>x.join(","))).size===all.length&&all.every(U=>U.length===2**e&&rank(U,m)===e),"Gaussian count");spaceChecks++}
function panel(F,d,k1,k2){const p=solve(F,d,k1,k2),q=brute(F,d,k1,k2);check((p.status==="SAT")===(q!==null)&&p.status!=="UNKNOWN","oracle");contracts++;
 if(p.status==="SAT"){sat++;if(p.e>0)positiveOverlap++;check(p.e===minOverlap(F,d,k1,k2),"minimum overlap");minimumOverlapChecks++;check(receive(F,d,k1,k2,p),"SAT receipt");certs++;check(!receive(F,d,k1,k2,{...p,mask:2**d}),"bad SAT mask");mutations++}
 else {unsat++;if(p.kind==="slack"){slackUnsat++;check(!receive(F,d,k1,k2,p),"uncertified slack must fail closed")}else{check(receive(F,d,k1,k2,p),"UNSAT receipt");certs++;check(!receive(F,d,k1,k2,{...p,kind:"wrong"}),"bad kind");mutations++;if(p.kind==="saturated"){check(!receive(F,d,k1,k2,{...p,basis:p.basis.slice(1)}),"incomplete basis");mutations++}}}
}
for(let f=1;f<128;f++){const C=seq(7).filter(i=>f&(1<<i)).map(i=>i+1);if(rank(C,3)!==3)continue;const F=source(C,3);for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)panel(F,C.length,2**a,2**b)}
let seed=0x92ea374d;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const randomMatrices=new Set();while(randomMatrices.size<80){const m=4,d=5+rnd()%5,C=seq(d).map(()=>rnd()%16);if(rank(C,m)!==m||randomMatrices.has(C.join(",")))continue;randomMatrices.add(C.join(","));const F=source(C,m,rnd()%(2**d));for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)panel(F,d,2**a,2**b)}
const overlap=solve(source([1,2,3,4,5],3),5,4,4),triangle=solve(source([1,2,3],2),3,2,2),nonAffine=[0,1,2,4,5,6];check(overlap.status==="SAT"&&overlap.e===1&&triangle.status==="UNSAT"&&triangle.kind==="saturated"&&receive(source([1,2,3],2),3,2,2,triangle),"controls");check(solve(nonAffine,3,3,2).status==="UNKNOWN"&&brute(nonAffine,3,3,2)!==null,"nonaffine guard");
// Held-out code fixtures: systematic Hamming [7,4], extended parity [8,4],
// and two independent copies [14,8]. Other fixtures are synthetic controls.
const H=[1,2,4,8,7,11,13],ext=H.concat(H.reduce((a,b)=>a^b,0)),D=H.concat(H.map(x=>x<<4));
const fixtures=[["Hamming [7,4]",H,4,4,4],["extended Hamming [8,4]",ext,4,4,4],["two Hamming blocks [14,8]",D,8,16,16],["rank-5 with slack",[1,2,3,4,5,8,16],5,8,8],["positive-overlap rank-3",[1,2,3,4,5],3,4,4],["connected rank-4",seq(15).map(i=>i+1),4,4,4]];
const timing=[];for(const [name,C,m,k1,k2] of fixtures){const F=source(C,m),s=[],ref=[];let p,q;for(let rep=0;rep<3;rep++){for(const mode of rep%2?[1,0]:[0,1]){const t=now();if(mode){q=brute(F,C.length,k1,k2);ref.push(now()-t)}else{p=solve(F,C.length,k1,k2);s.push(now()-t)}}check((p.status==="SAT")===(q!==null),"fixture oracle")}
 const t=now(),accepted=receive(F,C.length,k1,k2,p),verify=now()-t;check(accepted||p.kind==="slack","fixture receipt");timing.push({name,d:C.length,M:F.length,k1,k2,status:p.status,e:p.e??null,spaces:p.tried,solver_ms:s,brute_ms:ref,receipt_accepted:accepted,receipt_ms:verify,receipt_ascii_bytes:JSON.stringify(p).length})}
return {recognition,contracts,sat,unsat,slackUnsat,certs,mutations,positiveOverlap,spaceChecks,minimumOverlapChecks,overlap,triangle,timing,total_ms:now()-t0};
}
console.log(JSON.stringify(research(),null,2));

/*
NX-01 P3 affine dispatch — 2026-12-06
Parent 27b8251d8436e19c85b1a6e4f1a5ca6eaa368159; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Analytic derivation, finite experiment, not formal or novel-priority claim.
Scope explicit nonempty distinct affine Boolean family F=a+V, dimension m,
positive integer capacities k1,k2, coordinate partitions only. For general
preorder factors the earlier anchored-family condition remains necessary.
Let g_j be generator columns spanning GF(2)^m, r_i=floor(log2(k_i))
(clamp at m). c(S)=2^rank(g_S) by image rank. If r1+r2<m, impossible.
Otherwise let e be between 0 and min(r1,r2,r1+r2-m). For each e-dimensional
subspace U of GF(2)^m, quotient the columns modulo U. Then the partition
exists iff for some U the connected components of the quotient column
matroid can be allocated to two groups with rank sums <=r1-e and <=r2-e.
Necessity: for a valid S take U=span(g_S) intersect span(g_complement);
dim U=e by the dimension formula. Quotient spans intersect trivially,
so every fundamental circuit stays on one side. Sufficiency: component
spans in the quotient are independent; allocated original spans have rank
at most their quotient ranks plus e. This supplies actual coordinate mask.
For a basis of quotient columns, connect each nonbasis element to the
basis elements in its unique support. Components have rank equal to number
of basis elements they contain. This graph characterizes zero-intersection
partitions: any crossing fundamental circuit yields nonzero intersection
by minimal dependence, while no crossing implies disjoint basis supports.
Loops have rank zero and may go anywhere. Rank packing is ordinary
subset-sum DP on integer weights <=m. When r1+r2=m only U=0 is needed,
so no exponential coordinate partition search: polynomial recognition,
elimination, component graph and O(dm) DP. For slack, number of candidate
subspaces is sum over e of Gaussian binomial(m,e)_2; actual implementation
enumerates by extension and deduplication, which incurs additional cost.
Not polynomial in unrestricted slack, and not a general NP problem solution.
First feasible e is exact minimum possible intersection dimension:
a returned witness has intersection dimension <=e by its rank bounds
using quotient directness (intersection lies in U); if smaller, necessity
would have found an earlier subspace. Checked independently in finite panel.
Affine recognition: translated rows are all in computed span; matching
cardinality 2^m and distinct rows establish equality. Nonaffine family
{0,1,2,4,5,6} is feasible with capacities (3,2) despite rounded rank budget
2<affine hull rank3, so must not apply this path without recognition.
Triangle columns (1,2,3): four states and two capacities of two; no valid
partition. Columns (1,2,3,4,5) with capacities (4,4) need overlap one.
Independent source receiver: SAT directly counts original projections;
saturated UNSAT uses full source truth vectors, explicit span expansion,
independent BFS and subset-sum; cardinality checked from original rows.
Slack UNSAT intentionally rejected by receiver; finite oracle validates
these cases but they are not promoted to independent source receipts.
Receiver uses quadratic affine closure test and explicit span enumeration,
not a scalable/formal proof kernel. SAT receipt verifies feasibility, not
minimum overlap annotation; that annotation is checked separately in tests.
Classical matroid connectivity: Oxley, Matroid Theory, Prop 4.3.2
https://www.math.ens.psl.eu/~benoist/refs/Oxley.pdf ; recent primary preprint
Aprile/Ronco https://arxiv.org/abs/2611.23624 (different oracle model).
Hamming fixtures derived from R.W. Hamming 1950
https://doi.org/10.1002/j.1538-7305.1950.tb00463.x ; no external dataset.
Hamming generator columns [1,2,4,8,7,11,13] and parity extension;
two independent copies are a constructed feasible fixture, not a real
production workload. Other tests synthetic. No claim over classical
matroid-aware or optimized SAT solver. Timing V8 Date.now, three alternating
runs, solver includes recognition; source generation excluded. Sub-ms
measurements not interpretable; receipt timing separate single run.
Peak RAM, energy, discovery, dependency validation, I/O and formal
verification NOT MEASURED. No actual Olivia/Corsa run. Prior threshold
basis and projection-refutation code read, main README/commit, 13 open
PR summaries, draft and compare checked. Program PDF and consolidated
audit relevant snippets read; original OMEGA-006 packet/translator and
full companion archives not obtained. Local Lean/Coq/cadical/lrat checker
not found; no external formal checker run. G0 OPEN/G1 LOCKED, NX-01 PARTIAL,
OMEGA-006 UNKNOWN. NEXT: independently certified slack UNSAT via quotient
coverage, optimize source binding and compare classical matroid/SAT
baselines on independent workloads; preserve G0 requirements.
Actual final run (earlier development run not added to counts):
{
  "recognition": 256,
  "contracts": 2752,
  "sat": 1779,
  "unsat": 973,
  "slackUnsat": 18,
  "certs": 2734,
  "mutations": 2897,
  "positiveOverlap": 90,
  "spaceChecks": 15,
  "minimumOverlapChecks": 1779,
  "overlap": {
    "status": "SAT",
    "mask": 6,
    "e": 1,
    "tried": 2
  },
  "triangle": {
    "status": "UNSAT",
    "kind": "saturated",
    "basis": [
      0,
      1
    ],
    "tried": 1
  },
  "timing": [
    {
      "name": "Hamming [7,4]",
      "d": 7,
      "M": 16,
      "k1": 4,
      "k2": 4,
      "status": "UNSAT",
      "e": null,
      "spaces": 1,
      "solver_ms": [
        0,
        0,
        0
      ],
      "brute_ms": [
        0,
        0,
        0
      ],
      "receipt_accepted": true,
      "receipt_ms": 0,
      "receipt_ascii_bytes": 65
    },
    {
      "name": "extended Hamming [8,4]",
      "d": 8,
      "M": 16,
      "k1": 4,
      "k2": 4,
      "status": "UNSAT",
      "e": null,
      "spaces": 1,
      "solver_ms": [
        0,
        0,
        0
      ],
      "brute_ms": [
        0,
        1,
        0
      ],
      "receipt_accepted": true,
      "receipt_ms": 0,
      "receipt_ascii_bytes": 65
    },
    {
      "name": "two Hamming blocks [14,8]",
      "d": 14,
      "M": 256,
      "k1": 16,
      "k2": 16,
      "status": "SAT",
      "e": 0,
      "spaces": 1,
      "solver_ms": [
        0,
        1,
        0
      ],
      "brute_ms": [
        2,
        2,
        2
      ],
      "receipt_accepted": true,
      "receipt_ms": 0,
      "receipt_ascii_bytes": 43
    },
    {
      "name": "rank-5 with slack",
      "d": 7,
      "M": 32,
      "k1": 8,
      "k2": 8,
      "status": "SAT",
      "e": 0,
      "spaces": 1,
      "solver_ms": [
        0,
        0,
        0
      ],
      "brute_ms": [
        0,
        0,
        0
      ],
      "receipt_accepted": true,
      "receipt_ms": 0,
      "receipt_ascii_bytes": 42
    },
    {
      "name": "positive-overlap rank-3",
      "d": 5,
      "M": 8,
      "k1": 4,
      "k2": 4,
      "status": "SAT",
      "e": 1,
      "spaces": 2,
      "solver_ms": [
        0,
        0,
        0
      ],
      "brute_ms": [
        0,
        0,
        0
      ],
      "receipt_accepted": true,
      "receipt_ms": 0,
      "receipt_ascii_bytes": 41
    },
    {
      "name": "connected rank-4",
      "d": 15,
      "M": 16,
      "k1": 4,
      "k2": 4,
      "status": "UNSAT",
      "e": null,
      "spaces": 1,
      "solver_ms": [
        0,
        1,
        0
      ],
      "brute_ms": [
        23,
        22,
        22
      ],
      "receipt_accepted": true,
      "receipt_ms": 1,
      "receipt_ascii_bytes": 65
    }
  ],
  "total_ms": 496
}
*/
