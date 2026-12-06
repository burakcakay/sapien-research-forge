function research(){
"use strict";
const assert=(x,m)=>{if(!x)throw Error(m)},range=n=>Array.from({length:n},(_,i)=>i),now=()=>Date.now();
const degree=(d,k)=>Math.min(d,Math.floor(Math.log2(k+1)));
function monomials(d,r){const a=[];function rec(i,m,n){a.push(m);if(n)for(let j=i;j<d;j++)rec(j+1,m|(1<<j),n-1)}rec(0,0,r);return a.sort((x,y)=>x-y)}
function valid(F,d,k){return Number.isInteger(d)&&d>=1&&d<=16&&Number.isSafeInteger(k)&&k>=0&&k<=65536&&Array.isArray(F)&&F.every(x=>Number.isInteger(x)&&x>=0&&x<2**d)&&new Set(F).size===F.length}
function produce(F,d,k,override){
 assert(valid(F,d,k),"source");const r=override??degree(d,k),m=monomials(d,r),p=new Map(),ids=[],coeff=[];
 for(let i=0;i<F.length;i++){
  let v=0n,c=0n;for(let j=0;j<m.length;j++)if((F[i]&m[j])===m[j])v|=1n<<BigInt(j);
  while(v){const h=v.toString(2).length-1,t=p.get(h);if(!t){const b=1n<<BigInt(ids.length);ids.push(i);p.set(h,[v,c^b]);c=b;break}v^=t[0];c^=t[1]}
  coeff.push(c.toString(16));
 }
 return {ids,coeff};
}
// Independent verifier: feature coordinates enumerated by integer weight,
// not producer's combination traversal. Reconstruct all external source rows.
// Independence is not needed for a sound span receipt, only for minimal basis.
function receive(F,d,k,p){
 try{
  if(!valid(F,d,k)||!p||!Array.isArray(p.ids)||!Array.isArray(p.coeff)||p.coeff.length!==F.length||new Set(p.ids).size!==p.ids.length||p.ids.some(i=>!Number.isInteger(i)||i<0||i>=F.length))return false;
  const r=degree(d,k),m=[];for(let x=0;x<2**d;x++){let a=x,n=0;while(a){a&=a-1;n++}if(n<=r)m.push(x)}
  if(p.ids.length>m.length)return false;
  const feature=x=>{let z=0n;for(let j=m.length-1;j>=0;j--){z<<=1n;if((x&m[j])===m[j])z|=1n}return z};
  const B=p.ids.map(i=>feature(F[i])),limit=1n<<BigInt(B.length);
  for(let i=0;i<F.length;i++){
   const s=p.coeff[i];if(typeof s!=="string"||! /^(0|[1-9a-f][0-9a-f]*)$/.test(s)||s.length>Math.max(1,Math.ceil(B.length/4)))return false;
   let c=BigInt("0x"+s),z=0n;if(c>=limit)return false;
   for(let j=0;c;j++,c>>=1n)if(c&1n)z^=B[j];
   if(z!==feature(F[i]))return false;
  }
  return true;
 }catch{return false}
}
function clipped(F,S,k){const q=new Set();for(const x of F){q.add(x&S);if(q.size>k)return k+1}return q.size}
function exact(F,S){return new Set(F.map(x=>x&S)).size}
let contracts=0,queries=0,mutations=0,lowDegreeFailures=0,rowsChecked=0;
const t0=now();
for(let family=0;family<256;family++){
 const F=range(8).filter(x=>family&(1<<x));
 for(let k=0;k<=F.length;k++){
  const p=produce(F,3,k);assert(receive(F,3,k,p),"receipt");contracts++;rowsChecked+=F.length;
  const B=p.ids.map(i=>F[i]);for(let s=0;s<8;s++){assert(clipped(F,s,k)===clipped(B,s,k),"threshold");queries++}
  if(F.length){
   const bad={ids:p.ids,coeff:[...p.coeff]};bad.coeff[0]=(BigInt("0x"+bad.coeff[0])^1n).toString(16);
   assert(!receive(F,3,k,bad),"coefficient mutation");mutations++;
   assert(!receive(F,3,k,{ids:p.ids,coeff:p.coeff.slice(1)}),"omission");mutations++;
  }
 }
}
for(let r=1;r<=5;r++){
 const F=range(2**r),k=2**r-1,p=produce(F,r,k,r-1),B=p.ids.map(i=>F[i]);
 assert(B.length===F.length-1&&exact(B,F.length-1)===k&&!receive(F,r,k,p),"degree lower bound");lowDegreeFailures++;
}
// AES source from finite field definition, checked against 4 published table entries.
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a=((a<<1)^((a&128)?0x11b:0))&255}return c}
function sbox(x){let a=0;if(x){a=1;for(let j=0;j<254;j++)a=mul(a,x)}let z=a;for(let j=1;j<=4;j++)z^=((a<<j)|(a>>(8-j)))&255;return z^0x63}
assert(sbox(0)===0x63&&sbox(1)===0x7c&&sbox(0x53)===0xed&&sbox(255)===0x16,"NIST anchors");
const aes=range(256).map(x=>x|(sbox(x)<<8));assert(new Set(aes.map(x=>x>>8)).size===256,"AES permutation");
const panels=[];
function panel(name,F,d,k){
 let t=now(),p=produce(F,d,k),production_ms=now()-t;
 t=now();assert(receive(F,d,k,p),"large receipt");const verify_ms=now()-t;
 rowsChecked+=F.length;
 const B=p.ids.map(i=>F[i]),m=2**d;
 const times={full:[],reduced:[]};let sums;
 // Each timed path computes the same clipped result; alternates execution order.
 for(let rep=0;rep<3;rep++){
  let a,b;
  for(const mode of rep%2?["reduced","full"]:["full","reduced"]){
   const X=mode==="full"?F:B;let start=now();const out=range(m).map(s=>clipped(X,s,k));times[mode].push(now()-start);
   if(mode==="full")a=out;else b=out;
  }
  assert(a.every((x,i)=>x===b[i]),"all masks");sums=a.reduce((x,y)=>x+y,0);
 }
 queries+=m;contracts++;
 const bad={ids:p.ids,coeff:[...p.coeff]};bad.coeff[0]="0";assert(!receive(F,d,k,bad),"large mutation");mutations++;
 panels.push({name,d,k,M:F.length,R:B.length,features:monomials(d,degree(d,k)).length,masks:m,production_ms,verify_ms,times,receipt_ascii_bytes:JSON.stringify(p).length,source_full_count:exact(F,m-1),reduced_full_count:exact(B,m-1),clipped_sum:sums});
}
panel("full cube",range(4096),12,7);
panel("AES S-box",aes,16,3);
panel("AES S-box",aes,16,7);
panel("AES S-box",aes,16,16);
return {contracts,queries,rowsChecked,mutations,lowDegreeFailures,panels,total_ms:now()-t0};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3 — threshold-preserving row basis, 2026-12-06.
Parent 8d7e4c38425b40463e2f44010f377735a3ddff1b, main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9, draft PR 27.
Analytic proof candidate (not formal, no priority claim):
For explicit distinct Boolean rows F subset {0,1}^d and integer K>=0,
let r=min(d,floor(log2(K+1))). Take a row basis B subset F of the
evaluation matrix of all squarefree monomials of degree <=r over GF(2).
For every coordinate subset S, min(c_F(S),K+1)=min(c_B(S),K+1).
Proof: a nonempty set T of distinct points annihilating all degree<=r
monomials has size >=2^(r+1). For r=0 parity gives >=2. For r>0,
if T varies in a coordinate, split by it; multiplication by x or 1+x
shows both nonempty restrictions annihilate all degree<=r-1 monomials;
induct. A singleton cannot annihilate the constant. Thus any <=K+1
distinct projections have independent degree-r evaluation rows (if
r=d, full monomials separate all possible points). Project the global
feature span to monomials on S; spans remain equal. If c_F(S)<=K,
the rank equals c_F(S), so B has exactly that count. Otherwise rank
>=K+1, so B has >=K+1 distinct projections. Empty source trivial.
Consequently any number of coordinate factors with capacities <=K has
identical feasibility on B and F, including unequal capacities, since
every candidate satisfies identical threshold tests. No claim of full
reconstruction, arbitrary order preservation, or destructive protocol
equivalence. Bound |B|<=sum_{j=0}^r binom(d,j), and <=|F|.
Degree r is necessary uniformly: full r-cube has unique all-row
dependency at degree r-1; deleting one point loses threshold K=2^r-1.
For arbitrary K with floor(log2(K+1))=r, this example establishes
necessity for preserving clipped counts (2^r<=K+1); decision only at
exact K may need a different lower example. The full-cube example
also shows exact counts above K+1 are not preserved.
Sound source receipt: B consists of original row indices, and each
original row has a checked GF(2) combination in the feature space.
No independence check needed for span sufficiency; generator computes
a basis. For UNSAT on B, subset monotonicity suffices to lift to F
even without span receipt, provided the reduced UNSAT proof is sound.
For SAT on B use checked span receipt or direct full source witness
validation. This does not prove a SAT compiler or LRAT kernel sound.
Classical basis: binary Reed-Muller dual minimum distance, see Delsarte,
Goethals, MacWilliams, https://doi.org/10.1016/S0019-9958(70)90214-7 .
Prior NX01 DEGREE already established related dual-weight lemma; new
application is simultaneous clipped-capacity preservation by row span.
Public AES fixture from NIST FIPS 197 upd1, section 5.1.1/Table 4,
https://doi.org/10.6028/NIST.FIPS.197-upd1 ; generated algebraically,
four table anchors and permutation checked, not a cryptographic claim.
AES fixture used before in another identification task; new workload
here is projection threshold queries. At K<16 two equal factors are
already impossible by |F|>K^2; do not interpret timings as solving
those instances or as improvement over that elementary bound.
Producer and checker use separate feature enumeration; both are
unverified JS, finite d<=16, distinct inputs. No external LRAT/Lean,
no actual agent run. Main README/registry, all 13 open PR titles,
main/head comparison, DEGREE, ACQUISITION-FLATS, previous refutation
and sorting source/report read; program and consolidated audit excerpts
consulted. Original OMEGA-006 packet/translator and full companion
archive not obtained. No changes to active gates, no merge.
Timings Date.now ms, three alternating runs for each exact clipped
query panel, full direct early-cutoff baseline, not optimized indexed
reference. Query counts distinct (F,K,S) tested, not threefold repeats.
One producer/checker timing per large panel; ASCII receipt character
count equals bytes; peak RAM, energy, discovery, dependency validation,
I/O and formal verification NOT MEASURED. No general speedup claim.
Raw actual run:
{
  "contracts": 1284,
  "queries": 210944,
  "rowsChecked": 10496,
  "mutations": 2562,
  "lowDegreeFailures": 5,
  "panels": [
    {
      "name": "full cube",
      "d": 12,
      "k": 7,
      "M": 4096,
      "R": 299,
      "features": 299,
      "masks": 4096,
      "production_ms": 221,
      "verify_ms": 253,
      "times": {
        "full": [
          114,
          109,
          116
        ],
        "reduced": [
          31,
          29,
          33
        ]
      },
      "receipt_ascii_bytes": 252535,
      "source_full_count": 4096,
      "reduced_full_count": 299,
      "clipped_sum": 32425
    },
    {
      "name": "AES S-box",
      "d": 16,
      "k": 3,
      "M": 256,
      "R": 98,
      "features": 137,
      "masks": 65536,
      "production_ms": 8,
      "verify_ms": 30,
      "times": {
        "full": [
          69,
          80,
          72
        ],
        "reduced": [
          68,
          70,
          73
        ]
      },
      "receipt_ascii_bytes": 6085,
      "source_full_count": 256,
      "reduced_full_count": 98,
      "clipped_sum": 262109
    },
    {
      "name": "AES S-box",
      "d": 16,
      "k": 7,
      "M": 256,
      "R": 226,
      "features": 697,
      "masks": 65536,
      "production_ms": 28,
      "verify_ms": 73,
      "times": {
        "full": [
          147,
          143,
          154
        ],
        "reduced": [
          142,
          144,
          146
        ]
      },
      "receipt_ascii_bytes": 9789,
      "source_full_count": 256,
      "reduced_full_count": 226,
      "clipped_sum": 523705
    },
    {
      "name": "AES S-box",
      "d": 16,
      "k": 16,
      "M": 256,
      "R": 256,
      "features": 2517,
      "masks": 65536,
      "production_ms": 74,
      "verify_ms": 203,
      "times": {
        "full": [
          413,
          394,
          393
        ],
        "reduced": [
          407,
          409,
          397
        ]
      },
      "receipt_ascii_bytes": 10021,
      "source_full_count": 256,
      "reduced_full_count": 256,
      "clipped_sum": 1105436
    }
  ],
  "total_ms": 5393
}
NEXT: use this only as optional certified source preprocessing; compare
with direct threshold witnesses and exact source-bound native UNSAT
proofs on held-out feasible factor allocations. Retain earlier pair
RUP backend, G0 OPEN/G1 LOCKED, NX-01 PARTIAL, OMEGA-006 UNKNOWN.
*/
