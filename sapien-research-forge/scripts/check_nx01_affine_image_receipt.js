/*
NX-01/P3: two-sided source-bound affine image receipt, 2026-12-04.
Parent cb81c6f422538f236bd153d28497a8aebcd7fea9; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Draft PR #27, main tree, 13 open PR summaries, prior 92 changed paths and
XLRUP checkpoint, PR #24 affine-quotient intake, program pp.8-11,
consolidated REDTEAM and OMEGA-006 ledger consulted. This is a scoped
semantic bridge, not a new solver portfolio or a claim of G0 closure.

THEOREM (independent specialization of classical affine elimination).
External A,b,P over GF(2), source S={x:Ax=b}, observation y=Px.
Empty S: witness w with w A=0, w b=1. Otherwise claimed image
Y=y0+im B, where columns of B have dimension q, certificate contains
x0, lift columns L, left inverse Q and row multiplier matrix D.
Check identities:
 A x0=b, P x0=y0, A L=0, P L=B, Q B=I_q,
 (I+B Q) P=D A, (I+B Q)y0=D b.
These imply both inclusions, not just validity of sample points.
For x in S, (I+BQ)(Px+y0)=0, hence Px=y0+B Q(Px+y0).
For y in claimed image, x=x0+L Q(y+y0) belongs to S and Px=y.
Conversely if Y equals P(S), choose x0 above y0, an independent B
basis of image directions, preimages L in ker A, and any left inverse
Q. Each row of (I+BQ)P vanishes on ker A, so lies in row(A) and admits
D; the RHS identity follows by evaluating at x0. Thus certificate is
complete for nonempty affine sources and independent B. q is the exact
dimension and 2^q is the image cardinality, so q is a sharp lower bound
on bits for a fixed-width exact index of these outputs. It is NOT a
claim of full recovery: the section selects only one representative.

For arbitrary y, set v=y+y0, t=Qv, r=v+B t.
If r=0, the section above is a positive original-source witness.
Otherwise choose any nonzero residual coordinate i, let h be row i of
I+BQ and w be row i of D. Then w A+h P=0 and w b+h y=1.
This is a native linear contradiction of the ORIGINAL system
Ax=b, Px=y, suitable for the preceding XLRUP bridge; no producer
assertions of Boolean predicates are required. Each witness is verified
in this run directly against external A,b,P,y. Actual XLRUP emission and
certified external checker execution are not done in this round.
Conversely any valid such contradiction rules out a lift.
Forward-only rank equality is inadequate: A=[1], b=0, P=[1], a claimed
image {0,1} contains every real image but includes a false output.
Reverse-only lifting can falsely omit real outputs (A empty, P=[1],
claimed {0}). Equal dimension alone fails for shifted affine images.

Construction uses Gaussian elimination, independent image directions,
and explicit row combinations. Dense certificate payload upper bound
n+k+q(n+2k)+k*m bits (plus type/shape), where m=#source rows.
Verifier uses matrix products/XORs; no enumeration or rank oracle
is required. Size count is a packed theoretical bound, not JSON or RAM.
Per-query positive section uses Q,L; negative uses Q,B,D and one residual
row. General minimum certificate size or minimum multipliers not solved.
Classical antecedent: Zanuttini, New Polynomial Classes for Logic-Based
Abduction, JAIR 19 (2003), affine formula projection:
https://www.cs.cmu.edu/afs/cs/project/jair/pub/volume19/zanuttini03a-html/node7.html
Native XOR format context:
https://github.com/meelgroup/frat-xor/blob/18cd6bc17af10a9891c10a846ce966166f9fe0dc/format.md
No academic priority, general acceleration or P=NP claim.

Bounded in-memory JS prototype, n<=20, m<=30, k<=20. Source and external
claim supplied to checker; no hostile wire parser or authenticity.
Independent exhaustive literal oracle and coordinate-sum witness checker.
All 256 row subsets on two variables x all 16 output maps; 180 distinct
seeded additional scopes; repeated bench cases separate from census.
Times are integer-ms batch samples; not an equal-assurance comparison.
Original OMEGA-006 packet/translator and full companion proof archive
not recovered; live Corsa/Olivia not executed. Local DNS and download
routes could not obtain pinned CakeML assembly for execution; no
cake_xlrup/cake_lpr/Lean executable present. G0 OPEN, G1 LOCKED, NX-01
PARTIAL. No merge, status promotion, private-source redistribution,
P05/X10 changes.
NEXT: export negative original-source witness to pinned cake_xlrup when
actual executable is available; independently formalize the two-sided
receipt and semantic binding, keep old OMEGA-006 provenance UNKNOWN.
No further synthetic solver expansion without held-out gain.

Actual executed evidence:
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "counts": {
    "scopes": 4276,
    "empty": 3394,
    "nonempty": 882,
    "queries": 18504,
    "positive": 1430,
    "negative": 17074,
    "mutationsRejected": 23603,
    "rankSizeChecks": 882,
    "explicitSourceAssignments": 22176
  },
  "distinctSeededScopes": 180,
  "bench": [
    {
      "n": 12,
      "m": 9,
      "k": 8,
      "scopes": 128,
      "queriesPerReplay": 4096,
      "replays": 5,
      "sourceAsciiBytes": 13831,
      "certAsciiBytes": 15252,
      "timesMs": [
        [
          12,
          5,
          279
        ],
        [
          11,
          5,
          275
        ],
        [
          12,
          5,
          278
        ],
        [
          12,
          5,
          272
        ],
        [
          11,
          5,
          277
        ]
      ],
      "medianMs": [
        12,
        5,
        277
      ]
    },
    {
      "n": 16,
      "m": 12,
      "k": 12,
      "scopes": 128,
      "queriesPerReplay": 4096,
      "replays": 5,
      "sourceAsciiBytes": 21554,
      "certAsciiBytes": 21530,
      "timesMs": [
        [
          24,
          9,
          525
        ],
        [
          23,
          8,
          512
        ],
        [
          24,
          9,
          515
        ],
        [
          22,
          9,
          537
        ],
        [
          25,
          10,
          520
        ]
      ],
      "medianMs": [
        24,
        9,
        520
      ]
    },
    {
      "n": 20,
      "m": 18,
      "k": 16,
      "scopes": 128,
      "queriesPerReplay": 4096,
      "replays": 5,
      "sourceAsciiBytes": 34074,
      "certAsciiBytes": 25409,
      "timesMs": [
        [
          26,
          12,
          1000
        ],
        [
          23,
          12,
          872
        ],
        [
          22,
          12,
          884
        ],
        [
          23,
          11,
          910
        ],
        [
          24,
          11,
          885
        ]
      ],
      "medianMs": [
        23,
        12,
        885
      ]
    }
  ],
  "clock": "Date.now integer milliseconds; zero below resolution; query timings include literal-coordinate witness validation and random generation",
  "unmeasured": [
    "external checker",
    "formal compiler proof",
    "peak RAM",
    "energy",
    "network",
    "input acquisition",
    "I/O",
    "dependency authentication",
    "discovery",
    "strong equal-assurance baseline"
  ]
}
*/
function research(){
 const ok=(p,m)=>{if(!p)throw Error(m)};
 const dot=(a,b)=>{let z=a&b,v=0;while(z){v^=1;z&=z-1}return v};
 const combine=(rows,mask)=>rows.reduce((a,r,i)=>a^(((mask>>>i)&1)?r:0),0);
 const mv=(rows,x)=>rows.reduce((a,r,i)=>a|(dot(r,x)<<i),0);
 const valid=s=>s&&Number.isInteger(s.n)&&s.n>=1&&s.n<=20&&Array.isArray(s.A)&&s.A.length<=30&&Array.isArray(s.P)&&s.P.length>=1&&s.P.length<=20&&[...s.A,...s.P].every(v=>Number.isInteger(v)&&v>=0&&v<2**s.n)&&Number.isInteger(s.b)&&s.b>=0&&s.b<2**s.A.length;
 function echelon(rows,rhs,n){
  let piv=Array(n).fill(null);
  for(let i=0;i<rows.length;i++){
   let a=rows[i],b=(rhs>>>i)&1,w=2**i;
   while(a){let j=31-Math.clz32(a);if(!piv[j]){piv[j]=[a,b,w];break}a^=piv[j][0];b^=piv[j][1];w^=piv[j][2]}
   if(!a&&b)return {bad:w};
  }
  function back(free,hom){let x=free;for(let j=0;j<n;j++)if(piv[j]){let [a,b]=piv[j];if(dot(a,x)!==(hom?0:b))x^=1<<j}return x}
  function repr(a){let w=0;while(a){let j=31-Math.clz32(a);if(!piv[j])return null;a^=piv[j][0];w^=piv[j][2]}return w}
  return {base:back(0,false),kernel:piv.flatMap((p,j)=>p?[]:[back(1<<j,true)]),repr};
 }
 function produce(s){
  ok(valid(s),"invalid scope");
  let {n,A,b,P}=s,k=P.length,E=echelon(A,b,n);
  if(E.bad!==undefined)return {kind:"empty",w:E.bad};
  let x0=E.base,y0=mv(P,x0),B=[],L=[],basis=Array(k).fill(0);
  for(let x of E.kernel){let y=mv(P,x),v=y;while(v){let j=31-Math.clz32(v);if(!basis[j]){basis[j]=v;B.push(y);L.push(x);break}v^=basis[j]}}
  let Q=B.map((_,j)=>echelon(B,1<<j,k).base);
  let D=P.map((_,i)=>{let h=1<<i;for(let j=0;j<B.length;j++)if((B[j]>>>i)&1)h^=Q[j];let w=E.repr(combine(P,h));ok(w!==null,"row not in source span");return w});
  return {kind:"image",x0,y0,B,L,Q,D};
 }
 function receive(s,c){
  if(!valid(s)||!c)return false;
  let {A,b,P,n}=s,k=P.length,fit=(x,w)=>Number.isInteger(x)&&x>=0&&x<2**w;
  if(c.kind==="empty")return fit(c.w,A.length)&&combine(A,c.w)===0&&dot(c.w,b)===1;
  if(c.kind!=="image"||!fit(c.x0,n)||!fit(c.y0,k)||mv(A,c.x0)!==b||mv(P,c.x0)!==c.y0)return false;
  let {B,L,Q,D}=c;
  if(![B,L,Q,D].every(Array.isArray)||B.length>k||L.length!==B.length||Q.length!==B.length||D.length!==k||!B.every(x=>fit(x,k))||!L.every(x=>fit(x,n))||!Q.every(x=>fit(x,k))||!D.every(x=>fit(x,A.length)))return false;
  for(let j=0;j<B.length;j++)if(mv(A,L[j])!==0||mv(P,L[j])!==B[j]||mv(Q,B[j])!==(1<<j))return false;
  for(let i=0;i<k;i++){
   let h=1<<i;for(let j=0;j<B.length;j++)if((B[j]>>>i)&1)h^=Q[j];
   if(combine(P,h)!==combine(A,D[i])||dot(h,c.y0)!==dot(D[i],b))return false;
  }
  return true;
 }
 function query(s,c,y){
  if(c.kind==="empty")return {negative:true,w:c.w,h:0};
  let v=y^c.y0,t=mv(c.Q,v),residual=v^combine(c.B,t);
  if(!residual)return {negative:false,x:c.x0^combine(c.L,t)};
  let i=31-Math.clz32(residual),h=1<<i;for(let j=0;j<c.B.length;j++)if((c.B[j]>>>i)&1)h^=c.Q[j];
  return {negative:true,w:c.D[i],h};
 }
 // independent literal reference, including exact contradiction checking by explicit coordinate sums
 const slowDot=(a,b,n)=>{let x=0;for(let i=0;i<n;i++)x+=Math.floor(a/2**i)%2*(Math.floor(b/2**i)%2);return x%2};
 const slowMV=(a,x,n)=>a.reduce((s,r,i)=>s+2**i*slowDot(r,x,n),0);
 function witness(s,y,v){
  if(!v.negative)return Number.isInteger(v.x)&&v.x>=0&&v.x<2**s.n&&slowMV(s.A,v.x,s.n)===s.b&&slowMV(s.P,v.x,s.n)===y;
  if(!Number.isInteger(v.w)||v.w<0||v.w>=2**s.A.length||!Number.isInteger(v.h)||v.h<0||v.h>=2**s.P.length)return false;
  for(let j=0;j<s.n;j++){let z=0;for(let i=0;i<s.A.length;i++)z+=Math.floor(v.w/2**i)%2*(Math.floor(s.A[i]/2**j)%2);for(let i=0;i<s.P.length;i++)z+=Math.floor(v.h/2**i)%2*(Math.floor(s.P[i]/2**j)%2);if(z%2)return false}
  return (slowDot(v.w,s.b,s.A.length)+slowDot(v.h,y,s.P.length))%2===1;
 }
 const counts={scopes:0,empty:0,nonempty:0,queries:0,positive:0,negative:0,mutationsRejected:0,rankSizeChecks:0,explicitSourceAssignments:0};
 function test(s){
  let c=produce(s);ok(receive(s,c),"valid certificate rejected");counts.scopes++;
  let ys=new Set();
  for(let x=0;x<2**s.n;x++){counts.explicitSourceAssignments++;if(slowMV(s.A,x,s.n)===s.b)ys.add(slowMV(s.P,x,s.n))}
  ok((c.kind==="empty")===(ys.size===0),"empty mismatch");
  if(c.kind==="empty"){counts.empty++;ok(!receive(s,{...c,w:0}),"zero witness accepted");counts.mutationsRejected++}
  else{
   counts.nonempty++;ok(ys.size===2**c.B.length,"rank/cardinality mismatch");counts.rankSizeChecks++;
   for(let bad of [{...c,D:c.D.slice(1)},{...c,y0:c.y0^1}] ){ok(!receive(s,bad),"bad image accepted");counts.mutationsRejected++}
   if(c.B.length){let B=c.B.slice();B[0]=0;ok(!receive(s,{...c,B}),"zero basis accepted");counts.mutationsRejected++;let Q=c.Q.slice();Q[0]=0;ok(!receive(s,{...c,Q}),"bad inverse accepted");counts.mutationsRejected++}
   if(c.B.length<s.P.length){let y=Array.from({length:2**s.P.length},(_,i)=>i).find(y=>!ys.has(y));ok(!receive(s,{...c,y0:y}),"strict superset/shift accepted");counts.mutationsRejected++}
  }
  for(let y=0;y<2**s.P.length;y++){let v=query(s,c,y);ok(v.negative===!ys.has(y)&&witness(s,y,v),"query mismatch");counts.queries++;if(v.negative){counts.negative++;ok(!witness(s,y,{negative:true,w:0,h:0}),"empty contradiction");counts.mutationsRejected++}else counts.positive++}
 }
 // All 256 subsets of the eight affine rows on two variables, all 16 two-output linear maps.
 for(let u=0;u<256;u++){let A=[],b=0;for(let j=0;j<8;j++)if((u>>>j)&1){b|=(j&1)<<A.length;A.push(j>>>1)}for(let p=0;p<16;p++)test({n:2,A,b,P:[p&3,p>>>2]})}
 let seed=20261204;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>8};
 const seen=new Set();
 while(seen.size<180){let n=3+rand()%4,k=1+rand()%5,m=1+rand()%8,A=Array.from({length:m},()=>rand()%2**n),P=Array.from({length:k},()=>rand()%2**n),b=seen.size%2?mv(A,rand()%2**n):rand()%2**m,s={n,A,b,P};let key=JSON.stringify(s);if(seen.has(key))continue;seen.add(key);test(s)}
 const bench=[];
 for(let [n,m,k] of [[12,9,8],[16,12,12],[20,18,16]]){
  let scopes=Array.from({length:128},()=>{let A=Array.from({length:m},()=>rand()%2**n),P=Array.from({length:k},()=>rand()%2**n);return {n,A,P,b:mv(A,rand()%2**n)}});
  let times=[];let bytes=0,certs=[];
  for(let rep=0;rep<5;rep++){let t=Date.now();certs=scopes.map(produce);let a=Date.now()-t;t=Date.now();for(let i=0;i<scopes.length;i++)ok(receive(scopes[i],certs[i]),"bench verify");let v=Date.now()-t;t=Date.now();for(let i=0;i<scopes.length;i++)for(let j=0;j<32;j++){let y=rand()%2**k;ok(witness(scopes[i],y,query(scopes[i],certs[i],y)),"bench query")};let q=Date.now()-t;times.push([a,v,q])}
  bytes=certs.reduce((a,c)=>a+JSON.stringify(c).length,0);
  bench.push({n,m,k,scopes:128,queriesPerReplay:4096,replays:5,sourceAsciiBytes:scopes.reduce((a,s)=>a+JSON.stringify(s).length,0),certAsciiBytes:bytes,timesMs:times,medianMs:[0,1,2].map(i=>times.map(t=>t[i]).sort((a,b)=>a-b)[2])});
 }
 return {status:"FINITE_PASS_NOT_FORMAL",counts,distinctSeededScopes:seen.size,bench,clock:"Date.now integer milliseconds; zero below resolution; query timings include literal-coordinate witness validation and random generation",unmeasured:["external checker","formal compiler proof","peak RAM","energy","network","input acquisition","I/O","dependency authentication","discovery","strong equal-assurance baseline"]};
}
console.log(JSON.stringify(research(),null,2));
