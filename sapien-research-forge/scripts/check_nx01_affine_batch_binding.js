/*
NX-01/P3: source-bound exact batched affine witness validation, 2026-12-04.
Parent ccf89cbe60a214d3d9d5706db5772fffa27cac04; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Main tree, 13 open PR summaries, parent tree and prior deletion soundness, affine image,
P1/P2 and integration code, program and consolidated REDTEAM excerpts consulted.
Original OMEGA-006 packet/translator, comprehensive proof archive, live Corsa/Olivia unavailable.
G0 OPEN / G1 LOCKED; NX-01 PARTIAL. No merge or status promotion.

NEW: individual affine query evidence can be validated independently of any image receipt,
and exact validation of an arbitrary batch can be compressed by TWO witness spans.
Let fixed external A,b,P over GF(2), query y. Positive witness x requires Ax=b,Px=y.
Negative witness (w,h) requires wA+hP=0, wb+hy=1. All dimensions externally checked.
For positive rows let U=span{(x,y,1)}. Define linear map
T(x,y,t)=(Ax+tb,Px+y). Checking T=0 on any basis of U is equivalent
to checking ALL positive rows. For negative rows let V=span{(w,h)}.
Define L(w,h)=wA+hP. Checking L=0 on any basis of V is equivalent
to checking ALL negative homogeneous identities. The scalar condition wb+hy=1
must be checked for each row; it is not linear jointly in (w,h,y).
Proof: linear maps vanish on a span iff they vanish on a generating set.
Positive x proves feasibility, negative w,h proves inconsistency by XOR of
the original equations. Hence all accepted answers are sound even if producer,
receipt, cache or prior verifier is corrupt. Complete for a valid evidence
batch, not a solver: bad evidence yields NO_JUDGMENT, not the opposite answer.
This does NOT prove full image completeness or allow unverified future queries.

Exact source-map checks: at most rank(U)+rank(V), versus one per witness,
plus every negative scalar check, parsing, basis construction and source reads.
In a black-box model with an arbitrary unknown linear map and no other information,
zero-error deterministic verification of vanishing on a fixed subspace of dimension d
requires at least d independent queries on a zero-map transcript. If the queried
vectors do not span the target subspace, choose a nonzero linear functional
annihilating them but not a target vector and multiply by a nonzero output vector;
the altered map has identical transcript and fails the target condition.
This is NOT a time lower bound for explicit matrices, structured maps or combined
forward/transpose oracle access. The underlying basis principle is classical linear algebra;
independent scoped transfer to mixed source-bound proof batches, not priority claim.
Zanuttini 2003 affine projection https://doi.org/10.1613/jair.1170 .
Freivalds 1979 randomized product verification is a different assurance model.
No probabilistic acceptance used here.

RED TEAM: actual pinned affine image query code aliases y and y+2^32 (JS bitwise XOR)
and does not bind subsequent calls to the checked source. For A=P=[1], b=0,
changing b to 1 while reusing old receipt yields false positive and false negative
on the two VALID queries. These stale answers are independently checked and rejected.
Wide inputs are OUTSIDE the old documented mathematical profile, not a refutation
of the two-sided receipt theorem. The old separate witness checker already rejects
the particular wide positive alias; do not claim old integrated checked path failed.
Quarantine raw legacy query as an unguarded external answer; preserve history.
New check uses independent source, own-data dense typed bounded snapshot, no receipt,
and atomic all-or-nothing verdict. Trusted ordinary JS, no hostile Proxy/runtime,
persistent wire/authentication or formal proof. Bounds n<=20,m<=30,k<=20, batch<=4096
chosen to match old profile and cap work. No source recovery or image theorem promotion.

Experiment: actual legacy code pinned by Git blob, 240 distinct synthetic scopes,
literal full assignment oracle, separate direct and basis check, mutations may remain
valid so only actual invalid evidence counted as rejection. Benchmarks use same
validated snapshot, five separate integer-ms samples; snapshot preparation separate;
not strongest optimized matrix-product baseline, no equal-assurance general speed claim.
No peak RAM, energy, physical acquisition, network, development/discovery, dependency
authentication or formal checker measured. No prior 183-relation rerun.
NEXT: freeze this receipt-independent verifier; use an independently formalized kernel
and original G0 provenance, real held-out workload; no new synthetic optimizer portfolio.
Actual executed V8 evidence:
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "stats": {
    "scopes": 240,
    "queries": 2964,
    "positives": 543,
    "negatives": 2421,
    "positiveBasisChecks": 391,
    "negativeBasisChecks": 439,
    "negativeRhsChecks": 2421,
    "mutatedBatches": 5928,
    "rejectedMutations": 4030,
    "staleWrong": 16,
    "staleRejected": 16,
    "wideAlias": 64,
    "wideRejected": 64,
    "malformedRejected": 10,
    "oracleAssignments": 5720
  },
  "distinctScopes": 240,
  "panels": [
    {
      "n": 12,
      "m": 9,
      "k": 8,
      "N": 512,
      "direct": {
        "ok": true,
        "pc": 20,
        "nc": 492,
        "rhs": 492
      },
      "basis": {
        "ok": true,
        "pc": 4,
        "nc": 5,
        "rhs": 492
      },
      "samplesMs": [
        [
          3,
          2,
          0
        ],
        [
          3,
          1,
          0
        ],
        [
          2,
          1,
          1
        ],
        [
          2,
          1,
          0
        ],
        [
          2,
          2,
          0
        ]
      ],
      "medianMs": [
        2,
        1,
        0
      ],
      "wireAsciiBytes": 20993
    },
    {
      "n": 16,
      "m": 12,
      "k": 12,
      "N": 2048,
      "direct": {
        "ok": true,
        "pc": 7,
        "nc": 2041,
        "rhs": 2041
      },
      "basis": {
        "ok": true,
        "pc": 5,
        "nc": 8,
        "rhs": 2041
      },
      "samplesMs": [
        [
          9,
          6,
          1
        ],
        [
          9,
          7,
          1
        ],
        [
          9,
          7,
          1
        ],
        [
          8,
          6,
          1
        ],
        [
          8,
          6,
          1
        ]
      ],
      "medianMs": [
        9,
        6,
        1
      ],
      "wireAsciiBytes": 91009
    },
    {
      "n": 20,
      "m": 18,
      "k": 16,
      "N": 4096,
      "direct": {
        "ok": true,
        "pc": 0,
        "nc": 4096,
        "rhs": 4096
      },
      "basis": {
        "ok": true,
        "pc": 0,
        "nc": 12,
        "rhs": 4096
      },
      "samplesMs": [
        [
          17,
          16,
          2
        ],
        [
          16,
          16,
          2
        ],
        [
          17,
          17,
          3
        ],
        [
          17,
          17,
          2
        ],
        [
          17,
          16,
          2
        ]
      ],
      "medianMs": [
        17,
        16,
        2
      ],
      "wireAsciiBytes": 199616
    }
  ],
  "scope": "ordinary JS own-data arrays; fixed external scope; atomic in-memory batch; no persistent authentication, formal proof or actual Corsa"
}

*/
'use strict';
function loadLegacy(s){
 const a=s.indexOf("function research(){"),b=s.indexOf(" const counts=",a);
 if(a<0||b<0)throw Error("legacy markers");
 return new Function(s.slice(a+20,b)+"return {produce,receive,query,witness};")();
}
function research(legacy){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const fit=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<2**n&&!Object.is(v,-0);
 const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(!d||!("value" in d))throw Error("not own data");return d.value};
 const fields=(o,ks)=>{if(!o||typeof o!=="object"||Array.isArray(o)||Object.keys(o).sort().join("|")!==ks.slice().sort().join("|"))throw Error("fields");return Object.fromEntries(ks.map(k=>[k,own(o,k)]))};
 const arr=(a,max)=>{if(!Array.isArray(a)||a.length>max)throw Error("array limit");return Array.from({length:a.length},(_,i)=>own(a,String(i)))};
 const bit=i=>1n<<BigInt(i);
 const par=x=>{let v=0;while(x){v^=1;x&=x-1n}return v};
 const mv=(rows,x)=>rows.reduce((v,r,i)=>v+(BigInt(par(r&x))<<BigInt(i)),0n);
 const xor=(rows,w)=>rows.reduce((v,r,i)=>v^((w&bit(i))?r:0n),0n);
 function snapshot(s,rows){
  let {n,A,P,b}=fields(s,["n","A","P","b"]);
  if(!Number.isInteger(n)||n<1||n>20)throw Error("n");
  A=arr(A,30);P=arr(P,20);
  if(P.length<1||!A.concat(P).every(x=>fit(x,n))||!fit(b,A.length))throw Error("scope");
  const m=A.length,k=P.length;
  let R=arr(rows,4096).map(r=>{
   const neg=own(r,"negative");
   if(neg!==true&&neg!==false)throw Error("tag");
   let o=fields(r,neg?["negative","y","w","h"]:["negative","y","x"]);
   if(!fit(o.y,k))throw Error("query width");
   if(neg?(!fit(o.w,m)||!fit(o.h,k)):!fit(o.x,n))throw Error("witness width");
   return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==="negative"?v:BigInt(v)]));
  });
  if(!R.length)throw Error("empty batch");
  return {n,m,k,A:A.map(BigInt),P:P.map(BigInt),b:BigInt(b),R};
 }
 function insert(B,x){
  while(x){let p=x&-x;if(B.has(p))x^=B.get(p);else{B.set(p,x);return true}}return false
 }
 function checkPrepared(z,compressed){
  const {n,m,A,P,b,R}=z,PB=new Map(),NB=new Map();let pc=0,nc=0,rhs=0;
  for(const r of R){
   if(!r.negative){
    if(!compressed||insert(PB,r.x|(r.y<<BigInt(n))|bit(n+z.k))){
     pc++;if(mv(A,r.x)!==b||mv(P,r.x)!==r.y)return {ok:false,pc,nc,rhs};
    }
   }else{
    rhs++;if((par(r.w&b)^par(r.h&r.y))!==1)return {ok:false,pc,nc,rhs};
    if(!compressed||insert(NB,r.w|(r.h<<BigInt(m)))){
     nc++;if((xor(A,r.w)^xor(P,r.h))!==0n)return {ok:false,pc,nc,rhs};
    }
   }
  }
  return {ok:true,pc,nc,rhs};
 }
 function check(s,r,c){try{return checkPrepared(snapshot(s,r),c)}catch(e){return {ok:false,invalid:true}}}
 const slowDot=(a,b,n)=>{let z=0;for(let i=0;i<n;i++)z+=(Math.floor(a/2**i)%2)*(Math.floor(b/2**i)%2);return z%2};
 const slowMV=(rs,x,n)=>rs.reduce((a,r,i)=>a+2**i*slowDot(r,x,n),0);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const row=(s,c,y)=>({y,...legacy.query(s,c,y)});
 const stats={scopes:0,queries:0,positives:0,negatives:0,positiveBasisChecks:0,negativeBasisChecks:0,negativeRhsChecks:0,mutatedBatches:0,rejectedMutations:0,staleWrong:0,staleRejected:0,wideAlias:0,wideRejected:0,malformedRejected:0,oracleAssignments:0};
 let seed=20261204;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 let distinct=new Set();
 function trial(s){
  let c=legacy.produce(s);assert(legacy.receive(s,c),"legacy source receipt");
  let ys=new Set();
  for(let x=0;x<2**s.n;x++){stats.oracleAssignments++;if(slowMV(s.A,x,s.n)===s.b)ys.add(slowMV(s.P,x,s.n))}
  let R=Array.from({length:2**s.P.length},(_,y)=>row(s,c,y));
  for(let r of R){assert(r.negative===!ys.has(r.y)&&legacy.witness(s,r.y,r),"literal oracle");stats.queries++;if(r.negative)stats.negatives++;else stats.positives++}
  let d=check(s,R,false),v=check(s,R,true);assert(d.ok&&v.ok,"batch rejection");
  stats.positiveBasisChecks+=v.pc;stats.negativeBasisChecks+=v.nc;stats.negativeRhsChecks+=v.rhs;
  for(let i=0;i<R.length;i++){
   let t=copy(R),r=t[i];
   if(r.negative){r.w^=1<<rnd(Math.max(1,s.A.length));if(s.A.length===0)r.w=1}
   else r.x^=1<<rnd(s.n);
   let a=check(s,t,false),b=check(s,t,true);assert(a.ok===b.ok,"mutated equivalence");stats.mutatedBatches++;if(!b.ok)stats.rejectedMutations++;
   t=copy(R);t[i].y^=1<<rnd(s.P.length);a=check(s,t,false);b=check(s,t,true);assert(a.ok===b.ok,"query binding equivalence");stats.mutatedBatches++;if(!b.ok)stats.rejectedMutations++;
  }
  stats.scopes++;
 }
 while(distinct.size<240){
  const n=2+rnd(5),m=1+rnd(7),k=1+rnd(5),A=Array.from({length:m},()=>rnd(2**n)),P=Array.from({length:k},()=>rnd(2**n)),b=distinct.size%2?slowMV(A,rnd(2**n),n):rnd(2**m),s={n,A,P,b};
  let key=JSON.stringify(s);if(distinct.has(key))continue;distinct.add(key);trial(s);
 }
 // Actual old query implementation: 32-bit aliases and stale source, on valid old receipts.
 for(let n=1;n<=8;n++){
  let s={n,A:[1],P:[1],b:0},c=legacy.produce(s);
  assert(legacy.receive(s,c),"scope");
  for(let y of [0,1]){
   for(let t of [1,2,3,1024]){
    let badY=y+t*2**32,r=row(s,c,badY);
    assert(JSON.stringify(legacy.query(s,c,badY))===JSON.stringify(legacy.query(s,c,y)),"alias reproduction");stats.wideAlias++;
    assert(!check(s,[r],true).ok,"wide accepted");stats.wideRejected++;
   }
   let changed={...s,b:1},r=row(changed,c,y);
   assert(r.negative===(y===1),"stale receipt not reproduced");
   assert(!legacy.witness(changed,y,r),"stale witness unexpectedly valid");stats.staleWrong++;
   assert(!check(changed,[r],true).ok,"stale accepted");stats.staleRejected++;
  }
 }
 const s={n:2,A:[1],P:[1,2],b:0},c=legacy.produce(s),R=[0,1,2,3].map(y=>row(s,c,y));
 const bads=[()=>{let t=R.slice();delete t[0];return [s,t]},()=>{let t=copy(R);t[0].negative=0;return [s,t]},()=>{let t=copy(R);t[0].y=-1;return [s,t]},()=>{let t=copy(R);t[0].x=4;return [s,t]},()=>{let t=copy(R);t[0].extra=1;return [s,t]},()=>{let t=copy(s);delete t.A[0];return [t,R]},()=>{let t=copy(R);Object.defineProperty(t[0],"x",{get(){return 0},enumerable:true});return [s,t]},()=>[s,[]],()=>[{...s,n:31},R],()=>[s,[{negative:true,y:0,w:0,h:0}]]];
 for(let f of bads){let [a,b]=f();assert(!check(a,b,true).ok,"malformed accepted");stats.malformedRejected++}
 // RHS cannot be inferred from a basis of multipliers: same negative dual vector, opposite y.
 const u={n:1,A:[1],P:[1],b:0};
 assert(check(u,[{negative:true,y:1,w:1,h:1}],true).ok,"good dual");
 assert(!check(u,[{negative:true,y:1,w:1,h:1},{negative:true,y:0,w:1,h:1}],true).ok,"dependent rhs skipped");
 const panels=[];
 for(let [n,m,k,N] of [[12,9,8,512],[16,12,12,2048],[20,18,16,4096]]){
  let A=Array.from({length:m},()=>rnd(2**n)),P=Array.from({length:k},()=>rnd(2**n)),s={n,A,P,b:slowMV(A,rnd(2**n),n)},c=legacy.produce(s),R=Array.from({length:N},()=>row(s,c,rnd(2**k)));
  let z=snapshot(s,R),d=checkPrepared(z,false),v=checkPrepared(z,true);assert(d.ok&&v.ok,"panel");
  let samples=[];
  for(let j=0;j<5;j++){let t=Date.now();z=snapshot(s,R);let prep=Date.now()-t;t=Date.now();assert(checkPrepared(z,false).ok,"direct");let direct=Date.now()-t;t=Date.now();assert(checkPrepared(z,true).ok,"basis");samples.push([prep,direct,Date.now()-t])}
  panels.push({n,m,k,N,direct:d,basis:v,samplesMs:samples,medianMs:[0,1,2].map(i=>samples.map(r=>r[i]).sort((a,b)=>a-b)[2]),wireAsciiBytes:JSON.stringify({s,R}).length});
 }
 return {status:"FINITE_PASS_NOT_FORMAL",stats,distinctScopes:distinct.size,panels,scope:"ordinary JS own-data arrays; fixed external scope; atomic in-memory batch; no persistent authentication, formal proof or actual Corsa"};
}
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const raw=fs.readFileSync(path.join(__dirname,'check_nx01_affine_image_receipt.js'));
const blob=crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
if(blob!=='67cb903a2b2953561e494602340e6634dce1d051')throw Error('legacy Git blob pin mismatch');
console.log(JSON.stringify(research(loadLegacy(raw.toString('utf8'))),null,2));
