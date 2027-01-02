function research(){
"use strict";
const check=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),now=()=>Date.now(),clone=x=>JSON.parse(JSON.stringify(x));
function add(U,v){return U.includes(v)?U:U.concat(U.map(x=>x^v)).sort((a,b)=>a-b)}
function span(xs){let U=[0];for(const x of xs)U=add(U,x);return U}
function rank(xs){return Math.log2(span(xs).length)}
function source(C,m,offset=0){return seq(2**m).map(i=>C.reduce((z,v,j)=>{let x=i&v,p=0;while(x){p^=1;x&=x-1}return z^(p<<j)},offset))}
function cap(F,S){return new Set(F.map(x=>x&S)).size}
function recognize(F,d){if(!Number.isInteger(d)||d<1||d>30||!Array.isArray(F)||!F.length||F.some(x=>!Number.isInteger(x)||x<0||x>=2**d)||new Set(F).size!==F.length)return null;let U=[0],B=[];for(const x of F){const v=x^F[0];if(!U.includes(v)){if(B.length>=8)return null;B.push(v);U=add(U,v)}}if(U.length!==F.length)return null;return {m:B.length,C:seq(d).map(j=>B.reduce((z,v,i)=>z|(((v>>j)&1)<<i),0))}}
function solve(F,d,a,b){const A=recognize(F,d);if(!A||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>A.m||b>A.m)return {status:"UNKNOWN"};const {C}=A,swap=a>b;if(swap)[a,b]=[b,a];const nodes=[],memo=new Map();let visits=0,edges=0;
function go(U){const key=U.join(",");if(memo.has(key))return {id:memo.get(key)};visits++;const outside=C.map((v,j)=>[v,j]).filter(([v])=>!U.includes(v));let W=[0],w=[];for(const [v,j] of outside)if(!W.includes(v)){W=add(W,v);w.push(j);if(w.length===b+1)break}
if(w.length<=b){let mask=C.reduce((z,v,j)=>U.includes(v)?z|(1<<j):z,0);return {mask:swap?(2**d-1)^mask:mask}}
const next=[];if(U.length<2**a)for(const j of w){const p=go(add(U,C[j]));edges++;if(p.mask!==undefined)return p;next.push(p.id)}
const id=nodes.length;nodes.push({w,next});memo.set(key,id);return {id}}
const p=go([0]);return p.mask!==undefined?{status:"SAT",mask:p.mask,visits,edges}:{status:"UNSAT",swap,nodes,root:p.id,visits,edges}}
function receive(F,d,a,b,p){try{
if(!Number.isInteger(d)||d<1||d>30||!Array.isArray(F)||!F.length||F.some(x=>!Number.isInteger(x)||x<0||x>=2**d)||new Set(F).size!==F.length||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>8||b>8||!p)return false;
if(p.status==="SAT")return Number.isInteger(p.mask)&&p.mask>=0&&p.mask<2**d&&cap(F,p.mask)<=2**a&&cap(F,(2**d-1)^p.mask)<=2**b;
if(p.status!=="UNSAT"||typeof p.swap!=="boolean"||!Array.isArray(p.nodes)||!Number.isInteger(p.root)||p.root!==p.nodes.length-1)return false;
// Independent source affine check: all translated rows close under XOR with a growing spanning set, without enumerating all pairs.
const rows=new Set(F.map(x=>x^F[0]));let R=new Set([0]);for(const x of rows)if(!R.has(x)){const ext=[...R].map(y=>y^x);if(ext.some(y=>!rows.has(y)))return false;for(const y of ext)R.add(y)}if(R.size!==rows.size)return false;
const m=Math.log2(R.size);if(a>m||b>m)return false;if(p.swap)[a,b]=[b,a];
// Independent full truth-vector coordinates, no producer basis or rank code.
const C=seq(d).map(j=>F.reduce((z,x,i)=>z|((((x^F[0])>>j)&1)?1n<<BigInt(i):0n),0n)),seen=new Map(),reverse=new Map();
function extend(U,v){if(U.has(v))throw Error("dependent");return new Set([...U,...[...U].map(x=>x^v)])}
function visit(id,U,depth){if(!Number.isInteger(id)||id<0||id>=p.nodes.length)return false;const key=[...U].sort((x,y)=>x<y?-1:x>y?1:0).join(",");if(seen.has(id))return seen.get(id)===key;if(reverse.has(key))return false;seen.set(id,key);reverse.set(key,id);const n=p.nodes[id];if(!n||!Array.isArray(n.w)||!Array.isArray(n.next)||n.w.length!==b+1||n.w.some(j=>!Number.isInteger(j)||j<0||j>=d||U.has(C[j])))return false;let W=new Set([0n]);for(const j of n.w)W=extend(W,C[j]);if(depth===a)return n.next.length===0;if(n.next.length!==n.w.length)return false;for(let i=0;i<n.w.length;i++)if(n.next[i]>=id||!visit(n.next[i],extend(U,C[n.w[i]]),depth+1))return false;return true}
return visit(p.root,new Set([0n]),0)&&seen.size===p.nodes.length;
}catch{return false}}
function brute(F,d,a,b){for(let s=0;s<2**d;s++)if(cap(F,s)<=2**a&&cap(F,(2**d-1)^s)<=2**b)return true;return false}
// Equal source recognition; enumerate column-generated flats, deduplicating every level.
function flat(F,d,a,b){const {C}=recognize(F,d);if(a>b)[a,b]=[b,a];let layer=[[0]],visits=0;for(let i=0;i<=a;i++){const next=new Map();for(const U of layer){visits++;const outside=C.filter(v=>!U.includes(v));if(rank(outside)<=b)return {sat:true,visits};if(i<a)for(const v of new Set(outside)){const V=add(U,v);next.set(V.join(","),V)}}layer=[...next.values()]}return {sat:false,visits}}
let cases=0,sat=0,unsat=0,slackUnsat=0,mutations=0,nodes=0,edges=0,flatVisits=0,branchVisits=0,sourceNonAffine=0;const t0=now();
function panel(F,d,a,b){const p=solve(F,d,a,b),ref=brute(F,d,a,b),f=flat(F,d,a,b);check((p.status==="SAT")===ref&&f.sat===ref,"reference");check(receive(F,d,a,b,p),"receipt");cases++;flatVisits+=f.visits;branchVisits+=p.visits;
if(ref){sat++;check(!receive(F,d,a,b,{...p,mask:2**d}),"bad mask");mutations++}
else{unsat++;const m=Math.log2(F.length);if(a+b>m)slackUnsat++;nodes+=p.nodes.length;edges+=p.edges;const tests=[];let q=clone(p);q.nodes[q.root].w.pop();tests.push(q);q=clone(p);q.nodes[q.root].w[0]=d;tests.push(q);q=clone(p);q.nodes.push({w:[],next:[]});tests.push(q);q=clone(p);q.root=-1;tests.push(q);if(p.nodes[p.root].next.length){q=clone(p);q.nodes[q.root].next.pop();tests.push(q);q=clone(p);q.nodes[q.root].next[0]=q.root;tests.push(q)}for(const q of tests){check(!receive(F,d,a,b,q),"mutation");mutations++}
if(F.length>2){check(!receive(F.slice(1),d,a,b,p),"nonaffine transplant");sourceNonAffine++}}
}
for(let mask=1;mask<128;mask++){const C=seq(7).filter(i=>mask&(1<<i)).map(i=>i+1);if(rank(C)!==3)continue;const F=source(C,3);for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)panel(F,C.length,a,b)}
let seed=0x5214bc31;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const seen=new Set();while(seen.size<80){const d=5+rnd()%5,C=seq(d).map(()=>rnd()%16);if(rank(C)!==4||seen.has(C.join(",")))continue;seen.add(C.join(","));const F=source(C,4,rnd()%2**d);for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)panel(F,d,a,b)}
// Larger structured cases; direct flat reference, not exponential coordinate enumeration.
const H=[1,2,4,8,7,11,13],D=H.concat(H.map(x=>x<<4)),fixtures=[["Hamming",H,4,2,2],["two Hamming blocks",D,8,4,4],["projective rank 4",seq(15).map(i=>i+1),4,2,3],["projective rank 5",seq(30).map(i=>i+1),5,3,3],["sparse slack", [1,2,3,4,5,6,8,9,10,16,17,18,24,25,26],5,3,3],["rank5 chain",[1,2,3,4,6,8,12,16,24],5,3,3]];
const timings=[];for(const [name,C,m,a,b] of fixtures){const F=source(C,m);let p,f,st=[],ft=[],vt=[];for(let rep=0;rep<5;rep++){for(const mode of rep%2?[1,0]:[0,1]){let t=now();if(mode){f=flat(F,C.length,a,b);ft.push(now()-t)}else{p=solve(F,C.length,a,b);st.push(now()-t)}}let t=now();check(receive(F,C.length,a,b,p),"fixture receipt");vt.push(now()-t);check((p.status==="SAT")===f.sat,"fixture ref")}
const unique=new Set(C.filter(Boolean)).size,s=a+b-m,unionBound=s>=0?2**a+2**b-2**s-1:null;timings.push({name,d:C.length,M:F.length,a,b,status:p.status,branchVisits:p.visits,flatVisits:f.visits,receiptBytes:JSON.stringify(p).length,unionBound,unique,solve_ms:st,flat_ms:ft,verify_ms:vt})}
return {cases,sat,unsat,slackUnsat,mutations,sourceNonAffine,nodes,edges,flatVisits,branchVisits,timings,total_ms:now()-t0};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01 P3 affine slack branch certificate, 2026-12-06.
Parent 19dd94513b03632ea80ffd1a64c3ee9428fe4e92; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Analytic derivation and finite tests, not machine-formal or priority claim.
Scope nonempty explicit affine Boolean F, coordinate partitions only. Let
C=(g_j) span GF(2)^m and integer rank budgets a,b in [0,m] (capacity floor
log2). Earlier anchored-family restrictions still apply to arbitrary
preorder factors, not needed for coordinate partition itself.
Theorem: feasible iff there is a subspace U of dim <=a with
rank{g_j:g_j not in U}<=b. Necessity U=span(left); sufficiency allocate
all columns in U left, all outside right. At a partial U, if outside rank
>b, choose b+1 independent outside columns w. Every feasible extension
V containing U must contain some w_j, else right rank>b. Each branch
U+span(w_j) increases rank by exactly one. At dim a no extension remains.
Induct on remaining budget to prove exact complete refutation tree.
Memoization by identical subspace yields a DAG; its nodes are bounded by
sum_{i=0}^a (b+1)^i and by the number of column-generated flats of rank
<=a. Swapping budgets is sound. This is a bounded search tree, not a
polynomial general SAT solver, and not a minimum-overlap certificate.
Receiver independently validates source affinity by closure of generated
span within source rows (not pairwise closure); uses full truth-vector
columns and explicit XOR sets rather than producer compact coordinates.
The receiver checks independent outside witness, all branches, strict
depth/topological order and exact node-to-span binding, no unreachable
nodes. SAT checked against original projections. No cryptographic source
authentication claim. Positive slack now has checkable negative receipts,
without enumerating every possible ambient quotient.
Additional independent bound: if a+b>=m and feasible, extend two covering
spans to dimensions a,b; their sum remains full ambient and intersection
dimension s=a+b-m. Thus distinct nonzero columns <=2^a+2^b-2^s-1.
This bound is only necessary, not sufficient. Projective controls can
already be rejected by this bound; no speed claim on such cases.
The older quotient algorithm can equivalently search only dimension s
for feasibility: extend both covering spans to budgets and quotient
their intersection. Does not preserve minimum-overlap annotation.
Classical related primary literature: Silberstein/Etzion
https://arxiv.org/abs/0911.3256 (subspace enumeration), Joret/Vetta
https://doi.org/10.46298/dmtcs.2135 (different matroid rank-reduction problem).
No novelty priority asserted. Branching is a classical bounded-search idea.
Tests: small rank3 complete nonzero column subset panel and 80 seeded
rank4 matrices (not independent scientific workload); direct projection
partition oracle plus flat enumeration. Larger fixtures only flat reference.
Hamming fixtures constructed as in parent; not production workload.
Timing Date.now, 5 alternating trials, recognition included in each solver;
source construction excluded; verifier independent. Sub-ms values not
interpretable. Flat baseline is straightforward exact enumeration, not
optimized matroid or SAT backend. Discovery, energy, peak RAM, dependency
validation, I/O and formal verification NOT MEASURED.
Program and audit relevant excerpts, main README, open PR list and parent
source read; original OMEGA-006 packet/translator and full archives not
obtained. No actual Olivia/Corsa execution or external verified LRAT run.
G0 OPEN/G1 LOCKED; NX-01 PARTIAL; OMEGA-006 UNKNOWN.
NEXT: source-bound affine receipt integration, independent formal proof of
branch rule and equal-assurance stronger classical comparison; G0 remains
priority. No main changes or automatic merge.
Actual executed result:
{
  "cases": 2752,
  "sat": 1763,
  "unsat": 989,
  "slackUnsat": 12,
  "mutations": 6777,
  "sourceNonAffine": 989,
  "nodes": 2855,
  "edges": 2140,
  "flatVisits": 8635,
  "branchVisits": 5815,
  "timings": [
    {
      "name": "Hamming",
      "d": 7,
      "M": 16,
      "a": 2,
      "b": 2,
      "status": "UNSAT",
      "branchVisits": 10,
      "flatVisits": 29,
      "receiptBytes": 333,
      "unionBound": 6,
      "unique": 7,
      "solve_ms": [
        0,
        0,
        0,
        1,
        0
      ],
      "flat_ms": [
        1,
        0,
        0,
        0,
        0
      ],
      "verify_ms": [
        0,
        0,
        0,
        0,
        0
      ]
    },
    {
      "name": "two Hamming blocks",
      "d": 14,
      "M": 256,
      "a": 4,
      "b": 4,
      "status": "SAT",
      "branchVisits": 5,
      "flatVisits": 429,
      "receiptBytes": 48,
      "unionBound": 30,
      "unique": 14,
      "solve_ms": [
        0,
        0,
        0,
        0,
        0
      ],
      "flat_ms": [
        22,
        20,
        26,
        21,
        22
      ],
      "verify_ms": [
        0,
        0,
        0,
        0,
        0
      ]
    },
    {
      "name": "projective rank 4",
      "d": 15,
      "M": 16,
      "a": 2,
      "b": 3,
      "status": "UNSAT",
      "branchVisits": 11,
      "flatVisits": 51,
      "receiptBytes": 395,
      "unionBound": 9,
      "unique": 15,
      "solve_ms": [
        0,
        0,
        0,
        0,
        0
      ],
      "flat_ms": [
        0,
        0,
        1,
        0,
        0
      ],
      "verify_ms": [
        1,
        0,
        0,
        1,
        0
      ]
    },
    {
      "name": "projective rank 5",
      "d": 30,
      "M": 32,
      "a": 3,
      "b": 3,
      "status": "UNSAT",
      "branchVisits": 15,
      "flatVisits": 341,
      "receiptBytes": 548,
      "unionBound": 13,
      "unique": 30,
      "solve_ms": [
        1,
        0,
        1,
        0,
        0
      ],
      "flat_ms": [
        8,
        11,
        15,
        9,
        9
      ],
      "verify_ms": [
        1,
        0,
        0,
        1,
        0
      ]
    },
    {
      "name": "sparse slack",
      "d": 15,
      "M": 32,
      "a": 3,
      "b": 3,
      "status": "UNSAT",
      "branchVisits": 15,
      "flatVisits": 172,
      "receiptBytes": 546,
      "unionBound": 13,
      "unique": 15,
      "solve_ms": [
        0,
        0,
        0,
        0,
        0
      ],
      "flat_ms": [
        2,
        2,
        2,
        3,
        2
      ],
      "verify_ms": [
        1,
        1,
        0,
        0,
        1
      ]
    },
    {
      "name": "rank5 chain",
      "d": 9,
      "M": 32,
      "a": 3,
      "b": 3,
      "status": "SAT",
      "branchVisits": 4,
      "flatVisits": 39,
      "receiptBytes": 47,
      "unionBound": 13,
      "unique": 9,
      "solve_ms": [
        0,
        0,
        0,
        0,
        0
      ],
      "flat_ms": [
        0,
        1,
        0,
        1,
        1
      ],
      "verify_ms": [
        0,
        0,
        0,
        0,
        0
      ]
    }
  ],
  "total_ms": 562
}

*/
