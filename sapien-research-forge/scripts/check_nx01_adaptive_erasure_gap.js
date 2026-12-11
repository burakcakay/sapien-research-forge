function research(){
"use strict";
const assert=(x,m)=>{if(!x)throw Error(m)},pc=x=>{let c=0;while(x){x&=x-1;c++}return c},range=n=>Array.from({length:n},(_,i)=>i);
function family(r,s,L){let A=[],groups=[],k=r;for(let i=0;i<r;i++){let g=[[A.length]];A.push(1n<<BigInt(i));for(let j=0;j<s;j++){let h=[],v=1n<<BigInt(i);for(let l=1;l<L;l++){let b=1n<<BigInt(k++);h.push(A.length);A.push(b);v^=b}h.push(A.length);A.push(v);g.push(h)}groups.push(g)}return {k,q:(1n<<BigInt(r))-1n,A,groups}}
function receive(A,q,k,p){try{if(!p||![p.r,p.s,p.L,k].every(Number.isSafeInteger)||p.r<1||p.s<0||p.L<1||k!==p.r*(1+p.s*(p.L-1))||k>4096||A.length!==p.r*(1+p.s*p.L)||A.length>10000||q!==((1n<<BigInt(p.r))-1n)||p.fixed!==A.length||p.adaptive!==p.r+p.s*p.L)return false;let i=0,n=p.r;for(let j=0;j<p.r;j++){let b=1n<<BigInt(j);if(A[i++]!==b)return false;for(let h=0;h<p.s;h++){let v=b;for(let l=1;l<p.L;l++){let a=1n<<BigInt(n++);if(A[i++]!==a)return false;v^=a}if(A[i++]!==v)return false}}return true}catch{return false}}
let counts={genericContracts:0,adaptiveStates:0,fixedSubsetChecks:0,familyExact:0,familyCertificates:0,policyWorldErasureCases:0,mutations:0,strictGenericGaps:0},examples=[],start=Date.now();
// Independent exact fixed subset reference: all cross-query difference vectors, not span.
// Adaptive minimax uses literal subset spans, no special knowledge of group structure.
function exact(A,q,k,s){A=A.map(Number);q=Number(q);let n=A.length,N=1<<n,F=N-1,inf=n+1;
let supports=[];for(let u=1;u<1<<k;u++)if(pc(u&q)&1){let M=0;for(let i=0;i<n;i++)if(pc(u&A[i])&1)M|=1<<i;supports.push(M)}
let fixed=inf;for(let M=0;M<N;M++){counts.fixedSubsetChecks++;if(pc(M)<fixed&&supports.every(H=>pc(H&M)>s))fixed=pc(M)}
let spans=[new Set([0])];for(let M=1;M<N;M++){let b=M&-M,S=spans[M^b],a=A[31-Math.clz32(b)];spans.push(new Set([...S,...[...S].map(x=>x^a)]))}
let memo=new Map();function f(R,B,e){if(spans[B].has(q))return 0;if(!spans[R|B].has(q))return inf;let id=(R*N+B)*(s+1)+e;if(memo.has(id))return memo.get(id);let z=inf;for(let H=R;H;H&=H-1){let b=H&-H,v=f(R^b,B|b,e);if(e)v=Math.max(v,f(R^b,B,e-1));z=Math.min(z,1+v)}memo.set(id,z);return z}let adaptive=f(F,0,s);counts.adaptiveStates+=memo.size;assert(adaptive<=fixed,"fixed upper");return {fixed,adaptive}}
for(let M=1;M<128;M++){let A=range(7).filter(i=>M>>i&1).map(i=>BigInt(i+1));for(let q=1;q<8;q++)for(let s=0;s<=2;s++){let v=exact(A,BigInt(q),3,s);counts.genericContracts++;if(v.adaptive<v.fixed)counts.strictGenericGaps++}}
for(let r=1;r<=3;r++)for(let s=0;s<=2;s++)for(let L=1;L<=4;L++){let x=family(r,s,L),p={r,s,L,fixed:x.A.length,adaptive:r+s*L};assert(receive(x.A,x.q,x.k,p),"family receipt");counts.familyCertificates++;
if(x.A.length<=10){let v=exact(x.A,x.q,x.k,s);assert(v.fixed===p.fixed&&v.adaptive===p.adaptive,"exact family");counts.familyExact++}
// Actual policy on literal worlds and all static erasure masks within budget; for deterministic policies
// each adaptive erasure execution corresponds to a static mask on attempted coordinates.
if(x.A.length<=10&&x.k<=8){let A=x.A.map(Number),q=Number(x.q),worst=0;for(let E=0;E<1<<A.length;E++)if(pc(E)<=s)for(let u=0;u<1<<x.k;u++){let reads=0,out=0;for(let groups of x.groups){let ok=false;for(let g of groups){let v=0,bad=false;for(let i of g){reads++;if(E>>i&1){bad=true;break}v^=pc(u&A[i])&1}if(!bad){out^=v;ok=true;break}}assert(ok,"policy group")}assert(out===(pc(u&q)&1)&&reads<=p.adaptive,"policy answer");worst=Math.max(worst,reads);counts.policyWorldErasureCases++}assert(worst===p.adaptive,"policy attained")}
let B=x.A.slice();B[0]=0n;for(let [A,q,k,v] of [[B,x.q,x.k,p],[x.A.slice(1),x.q,x.k,p],[x.A,x.q^1n,x.k,p],[x.A,x.q,x.k+1,p],[x.A,x.q,x.k,{...p,fixed:p.fixed-1}],[x.A,x.q,x.k,{...p,adaptive:p.adaptive-1}]]){assert(!receive(A,q,k,v),"mutant");counts.mutations++}
if(r===2&&s===1&&L===2)examples.push({r,s,L,k:x.k,...p,A:x.A.map(String),q:String(x.q)})}
for(let [r,s,L] of [[4,1,16],[16,1,64],[32,2,32]]){let x=family(r,s,L),p={r,s,L,fixed:x.A.length,adaptive:r+s*L};assert(receive(x.A,x.q,x.k,p),"large");counts.familyCertificates++;examples.push({r,s,L,k:x.k,fixed:p.fixed,adaptive:p.adaptive,ratio:p.fixed/p.adaptive,analyticOnly:true})}
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_NOT_FORMAL",counts,examples,elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3: held-out adversarial erasure acquisition, 2026-12-07.
Parent 92e94206b6089e701e7ddd22670342ad7432a312; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: full Boolean vector space; deterministic exact parity query q != 0;
binary linear nondestructive sensors, labelled coordinates (duplicates allowed),
one attempt per coordinate at unit cost, visible erasures, total adversarial
erasure budget s. No substitutions, resets, stochastic prior or physical reads.

ANALYTIC DERIVATION (candidate, not kernel-checked).
For any fixed selected set S, all erasures <= s preserve q iff
min_{u:q dot u=1} wt((u dot a_i)_{i in S}) > s. Indeed after erasure
q is identifiable iff it belongs to the span of surviving sensor vectors;
otherwise a vector in the annihilator distinguishes q but not observations.
This is the first relative Hamming weight of the nested image codes when
q lies in span(S); if not, distance is zero. Related classical sources:
Kurihara/Uyematsu/Matsumoto https://doi.org/10.1587/transfun.E95.A.2067
and Lenz/Bitar/Wachter-Zeh/Yaakobi https://doi.org/10.1109/TIT.2023.3279768 .
No academic priority claim.

Construct r independent target bits b_i, q=sum_i b_i, for each i a direct
sensor b_i and s disjoint backup groups of L sensors, each with L-1
fresh independent nuisance vectors and final vector b_i + sum nuisance.
For L=1, groups are separate labelled copies of b_i. Because each
nuisance appears only in its own group, a successful combination
computing q must contain at least one complete successful group (direct
singleton or backup) in EVERY component; partial backup groups cannot
contribute b_i without leaving nuisance. Conversely complete groups suffice.
Fixed selection must contain all s+1 complete groups for every component:
otherwise erase one coordinate in each of its <=s included complete groups.
Thus exact fixed acquisition size F=r(1+sL).

Adaptive upper: process components, read direct first, then each backup
until first erased coordinate (abandon this group) or complete success.
Every failed attempt consumes at least one erasure. For a component with
f failures, cost <=1+fL (if f>0 direct failed and each later group <=L).
Thus total <=r+sL. Lower: consider a deterministic exact policy on the
all-zero true state. On one component, erase the last attempted sensor
that would complete each of the first s distinct groups without erasure.
No other erasures. To terminate policy must get a complete successful
group in that component, and therefore has attempted ALL its groups
in full (including last erased sensors), costing 1+sL. Other components
require >=1 successful read each. Any policy failing to terminate is
infeasible. Thus exact adaptive worst-case A=r+sL. Ratio F/A tends to
r as L grows with s>=1 fixed, and is unbounded over families even s=1.
This is acquisition count, not computational speed. Adaptation to erasure
locations alone suffices; value-dependent decisions cannot beat the
all-zero adversary. Generic Bellman equation follows by same zero path
lower bound and upper using only success/erasure and surviving span;
fixed subset reference enumerates cross-query differences independently.
No claim about ordinary Hamming distance, full state recovery, errors or
destructive interventions. Full state needs additional information.

Receiver checks externally supplied ordered columns, dimension, q,
parameters and both exact claims; uses structural theorem, not exhaustive
search. It is intentionally restricted to this canonical representation
(no coordinate transforms or permutations). Not Q-LANG kernel integration.
Actual V8 run below; independent generic minimax vs fixed-subset distance,
finite policy checks and mutations. Large families only structural checks.
Main README/registry and all 13 open PR titles, PR #27 metadata/changed
paths, prior threshold-chain code and G0 source-binding report and earlier
acquisition scripts inspected; program PDF excerpts consulted. Full
companion proof archive and original OMEGA-006 packet/translator not read.
No actual Olivia/Corsa, no external formal kernel. G0 OPEN/G1 LOCKED;
NX-01 PARTIAL. No promotion. Timings single elapsed wall clock; energy,
peak RAM, discovery, dependency checking and equal-assurance timing
UNMEASURED. NEXT: source-bound minimax lower/upper receipts for arbitrary
linear erasure sensors; formalize this family and generic recurrence
before expanding to substitution noise. Preserve prior code chain frozen.
Actual stdout:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_NOT_FORMAL",
  "counts": {
    "genericContracts": 2667,
    "adaptiveStates": 94073,
    "fixedSubsetChecks": 50238,
    "familyExact": 29,
    "familyCertificates": 39,
    "policyWorldErasureCases": 15432,
    "mutations": 216,
    "strictGenericGaps": 7
  },
  "examples": [
    {
      "r": 2,
      "s": 1,
      "L": 2,
      "k": 4,
      "fixed": 6,
      "adaptive": 4,
      "A": [
        "1",
        "4",
        "5",
        "2",
        "8",
        "10"
      ],
      "q": "3"
    },
    {
      "r": 4,
      "s": 1,
      "L": 16,
      "k": 64,
      "fixed": 68,
      "adaptive": 20,
      "ratio": 3.4,
      "analyticOnly": true
    },
    {
      "r": 16,
      "s": 1,
      "L": 64,
      "k": 1024,
      "fixed": 1040,
      "adaptive": 80,
      "ratio": 13,
      "analyticOnly": true
    },
    {
      "r": 32,
      "s": 2,
      "L": 32,
      "k": 2016,
      "fixed": 2080,
      "adaptive": 96,
      "ratio": 21.666666666666668,
      "analyticOnly": true
    }
  ],
  "elapsedMs": 186
}
*/
