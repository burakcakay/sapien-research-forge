/*
NX-01/P3 CORRECTION / BOUNDARY SOUNDNESS, 2026-12-04.
Audit parent 07bf36480b2456abb93f6c2235c67620845da6a5; original composition commit b1a888d2eb66270b60bcafba09fee09c5c0c94a6,
original script blob 9275a321f49ce7d651819ff09dfc7e93dbfeb244. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9;
95 PR #27 paths, 13 open PR summaries, PR #24, proof policy, CLOSURE
and deletion sources, accessible program and REDTEAM excerpts inspected.
Historical OMEGA-006 original packet/translator and full proof archive
not recovered; no actual Corsa/Olivia or formal proof assistant.

NEGATIVE RESULT: the historical check() did not enforce its documented
bounded bitset profile. For i=32..39, j=i-32, three distinct failure
families were reproduced against the exact historical function:
(1) n=i+1, A=[2^i], b=1, P=[1]; false empty receipt w=1.
    Exact satisfying witness x=2^i.
(2) n=1, m=i+1, A[j]=A[i]=1 and all other rows 0,
    b=2^j+2^i, false empty receipt w=2^j. Exact witness x=1.
(3) n=1, A empty, P has its only 1 at output i, fake image
    B=[2^j], L=[1], Q=[2^j], x0=y0=0, D all zero.
    Actual image {0,2^i}, not {0,2^j}.
All 24 false claims accepted by legacy; independent BigInt checks establish
the source witnesses / wrong image. Counterexamples are OUTSIDE the earlier
declared profile; they do not refute the affine composition theorem or
invalidate its bounded mathematical examples. They refute treating that
unchecked function as a general external receiver. Quarantine this use
of the old blob; preserve its historical evidence and commit, no deletion.

ANALYTIC SOUNDNESS GUARD (not machine-formal): with 0<=n,m,k<=30 and
dense vectors whose entries are integers in [0,2^width), every bit index
is at most 29, XOR/AND stay in the nonnegative signed-32-bit range, shifts
never wrap modulo 32, and bitwise parity/combinations implement GF(2)
exactly. Left inverse and both image inclusions from prior theorem then
apply to accepted bounded receipts. Reject malformed/sparse input vectors,
and reject a conditioning stage BEFORE any bit packing if new row count,
output count, RHS or coefficient widths are invalid. Bound 30 is
conservative; no claim of sharp implementation limit. No arbitrary JS
proxy/getter hardening, external wire authentication or resource theorem.
Composition still assumes checked parent and lower receipts; final
source-bound check required. ECMA-262 2026 Number bitwise operations,
https://tc39.es/ecma262/2026/multipage/ecmascript-data-types-and-values.html
(the explicit guard and counterexamples are an implementation audit,
not an academic mathematical novelty claim).

Actual V8 evidence (legacy exact function extracted from pinned blob,
then guarded function and full existing regression executed):
{
  "legacyAudit": {
    "cases": 24,
    "legacyFalseAccepts": 24,
    "guardRejected": 24,
    "validEdges": 3,
    "malformedRejected": 8,
    "stageRejected": 3
  },
  "guardedRegression": {
    "contracts": 3280,
    "emptyParent": 771,
    "emptyChild": 907,
    "nonempty": 1602,
    "zeroRank": 1300,
    "outputMembershipChecks": 10520,
    "mutationsRejected": 3280,
    "chainSteps": 720
  },
  "boundaryAudit": {
    "cases": 24,
    "legacyFalseAccepts": null,
    "guardRejected": 24,
    "validEdges": 3,
    "malformedRejected": 8,
    "stageRejected": 3
  },
  "priorTimingPanelReexecuted": [
    {
      "n": 12,
      "m": 8,
      "k": 4,
      "scopes": 160,
      "replays": 5,
      "medianMs": [
        1,
        2,
        1,
        1,
        3
      ],
      "samples": [
        [
          1,
          2,
          2,
          0,
          3
        ],
        [
          2,
          2,
          1,
          1,
          3
        ],
        [
          1,
          2,
          1,
          1,
          3
        ],
        [
          2,
          2,
          1,
          1,
          3
        ],
        [
          1,
          3,
          1,
          0,
          3
        ]
      ]
    },
    {
      "n": 20,
      "m": 16,
      "k": 4,
      "scopes": 160,
      "replays": 5,
      "medianMs": [
        1,
        4,
        1,
        1,
        5
      ],
      "samples": [
        [
          2,
          4,
          1,
          0,
          5
        ],
        [
          1,
          5,
          1,
          1,
          4
        ],
        [
          1,
          5,
          1,
          1,
          5
        ],
        [
          2,
          4,
          1,
          0,
          5
        ],
        [
          1,
          4,
          1,
          1,
          4
        ]
      ]
    },
    {
      "n": 28,
      "m": 24,
      "k": 4,
      "scopes": 160,
      "replays": 5,
      "medianMs": [
        1,
        7,
        1,
        1,
        6
      ],
      "samples": [
        [
          1,
          7,
          1,
          1,
          5
        ],
        [
          2,
          6,
          1,
          1,
          6
        ],
        [
          1,
          7,
          2,
          0,
          6
        ],
        [
          10,
          7,
          1,
          0,
          6
        ],
        [
          1,
          7,
          1,
          1,
          6
        ]
      ]
    }
  ]
}
Existing 3280 regression checks are repeated, not new discoveries.
The old evidence comment below remains historical. The extra guard
changes timing, and joint validation still mixes two paths; no new
speedup inference. Peak RAM, energy, discovery, IO, dependency
authentication, formal proof, real agents, strongest equal-assurance
reference NOT MEASURED. G0 OPEN/G1 LOCKED, NX-01 PARTIAL.
NEXT: apply explicit representation-domain guards to the other receiver
entrypoints and bind scoped affine identities to a real independent
formal kernel; recover original G0 provenance. No merge, status promotion,
private archive publication, P05/X10 changes or new optimizer variants.
*/
/*
NX-01/P3: source-bound composition of affine image receipts, 2026-12-04.
Parent 75375daa517f23249bb5bb401244dd5c7f6c441f; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Main tree, 13 open PR summaries, parent tree, prior affine receipt and PR #24
metadata, program and consolidated REDTEAM excerpts reviewed. Original
OMEGA-006 packet/translator and comprehensive companion archive not recovered.
No actual Corsa, Olivia, Lean or CakeML invocation. G0 OPEN/G1 LOCKED,
NX-01 PARTIAL. No proof-status promotion.

ANALYTIC PROOF CANDIDATE (all matrices over GF(2)).
Let source Ax=b, observation y=Px. An already checked nonempty receipt
(x0,y0,B,L,Q,D) satisfies the prior two-sided equations, in particular
H1 P=D A, H1 y0=D b, H1=I+BQ. Condition on C y=d and ask z=R y.
Compile reduced source E t=f with E=C B, f=d+C y0, reduced map R B.
The original conditioned source is A'=[A;CP], b'=[b;d], P'=RP.
If reduced receipt is (t0,z0,B2,L2,Q2,D2), with H2=I+B2 Q2,
the composed original receipt is
 x0'=x0+L t0, y0'=R y0+z0, B'=B2, L'=L L2, Q'=Q2,
 D'=[(H2 R+D2 C)D, D2].
Indeed the lift equations follow by multiplication: A L'=0,
CP L'=C B L2=0, RP L'=B2. Base equations follow from the reduced base.
H2 R P = H2 R (H1+BQ)P
        = H2 R D A + D2 C B Q P
        = (H2 R+D2 C)D A + D2 C P.
The RHS identity follows by evaluating at x0'. Hence both inclusion
directions hold and the original-source checker can validate the flat
receipt without trusting the reduction history. If reduced source is
empty with w E=0,w f=1, lift contradiction to
 [(w C)D,w] A'=0 and [(w C)D,w] b'=1
using C B Q P=CP+C D A and C B Q y0 annihilated by w.
An empty parent remains empty by extending its witness with zeros.
By induction the rule composes any finite sequence of these scoped
conditioning/re-observation operations. This preserves exact image and
one original witness, not arbitrary source states or multiplicities.
No new elimination in source dimension is required to compose checked
receipts, although final flat checking, multiplier storage, input read
and dense products may still dominate. Reduced dimension q=rank B
rather than n; no general runtime superiority.
Hidden-condition limitation: sources x2=0 and x2=1 both project to all
x1, but conditioning on x2=0 gives full vs empty image. Only conditions
and future maps expressed on retained observations are supported.
Neither arbitrary destructive interventions nor arbitrary Q-LANG
semantics follow from this lemma.
Classical affine projection: Zanuttini 2003, DOI 10.1613/jair.1170,
https://www.cs.cmu.edu/afs/cs/project/jair/pub/volume19/zanuttini03a-html/node7.html
The explicit composition of the prior two-sided multipliers is the
independent specialization, priority not established.

Executed dependency-free V8 bounded bitset prototype (n<=28, <=26
equations in benchmark, zero reduced dimensions supported). Deterministic
small exhaustive and seeded chain cases compared to explicit literal
image enumeration; counts are contracts/checks, not distinct discoveries.
Parent and reduced check run in small tests; benchmark uses prechecked
cached parent and final flat validation, no lower-receipt separate check
timed. Fresh and composed outputs both independently checked by same
standalone algebraic receiver; benchmark's combined validation column
does not isolate individual verification costs. Date.now integer ms,
zero below resolution; synthetic workloads, no real agent benchmark.
Peak RAM, energy, I/O, network, input acquisition, discovery, dependency
authentication, formal proof, strongest optimized incremental baseline
NOT MEASURED. No claim of full recovery or general speedup.
NEXT: freeze this contract; recover original G0 lineage or formalize
these identities in an available independent proof kernel, then test
held-out workflows at equal assurance. No merge or private data upload.

Actual execution evidence:
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "counts": {
    "contracts": 3280,
    "emptyParent": 771,
    "emptyChild": 907,
    "nonempty": 1602,
    "zeroRank": 1300,
    "outputMembershipChecks": 10520,
    "mutationsRejected": 3280,
    "chainSteps": 720
  },
  "bench": [
    {
      "n": 12,
      "m": 8,
      "k": 4,
      "scopes": 160,
      "replays": 5,
      "medianMs": [
        1,
        2,
        1,
        1,
        2
      ],
      "samples": [
        [
          1,
          3,
          1,
          1,
          3
        ],
        [
          0,
          3,
          2,
          0,
          3
        ],
        [
          1,
          2,
          1,
          1,
          2
        ],
        [
          1,
          2,
          1,
          1,
          2
        ],
        [
          1,
          2,
          1,
          1,
          2
        ]
      ]
    },
    {
      "n": 20,
      "m": 16,
      "k": 4,
      "scopes": 160,
      "replays": 5,
      "medianMs": [
        1,
        4,
        1,
        1,
        4
      ],
      "samples": [
        [
          2,
          3,
          1,
          0,
          4
        ],
        [
          0,
          4,
          1,
          0,
          4
        ],
        [
          1,
          3,
          1,
          1,
          4
        ],
        [
          0,
          5,
          1,
          1,
          5
        ],
        [
          1,
          4,
          2,
          4,
          3
        ]
      ]
    },
    {
      "n": 28,
      "m": 24,
      "k": 4,
      "scopes": 160,
      "replays": 5,
      "medianMs": [
        1,
        6,
        1,
        1,
        5
      ],
      "samples": [
        [
          1,
          6,
          1,
          1,
          5
        ],
        [
          0,
          7,
          1,
          1,
          5
        ],
        [
          1,
          6,
          1,
          1,
          5
        ],
        [
          0,
          6,
          1,
          0,
          5
        ],
        [
          1,
          5,
          1,
          1,
          6
        ]
      ]
    }
  ],
  "timingColumns": [
    "shared scope construction",
    "fresh full producer",
    "reduced producer",
    "receipt composition",
    "joint validation and image comparison"
  ],
  "hiddenPredicateCounterexample": true
}
*/
function research(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const parity=x=>{let v=0;while(x){x&=x-1;v^=1}return v};
 const sum=(rows,u)=>rows.reduce((s,r,i)=>s^((u>>>i&1)?r:0),0);
 const apply=(rows,x)=>rows.reduce((s,r,i)=>s|(parity(r&x)<<i),0);
 const mul=(A,B)=>A.map(r=>sum(B,r));
 const trans=(cols,k)=>Array.from({length:k},(_,i)=>cols.reduce((s,c,j)=>s|((c>>>i&1)<<j),0));
 const fit=(x,n)=>Number.isInteger(x)&&x>=0&&x<2**n;
 // Profile guard: signed JS bitwise operations are exact only in the declared domain.
 const denseFit=(xs,n)=>Array.isArray(xs)&&xs.length<=30&&Array.from(xs).every(x=>fit(x,n));
 const validScope=s=>!!s&&Number.isInteger(s.n)&&s.n>=0&&s.n<=30&&denseFit(s.A,s.n)&&denseFit(s.P,s.n)&&fit(s.b,s.A.length);
 const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 function elim(A,b,n){
  let piv=Array(n).fill(null);
  for(let i=0;i<A.length;i++){
   let a=A[i],v=b>>>i&1,w=1<<i;
   while(a){let j=31-Math.clz32(a);if(!piv[j]){piv[j]=[a,v,w];break}a^=piv[j][0];v^=piv[j][1];w^=piv[j][2]}
   if(!a&&v)return {bad:w};
  }
  const solve=(x,hom)=>{for(let j=0;j<n;j++)if(piv[j]&&parity(piv[j][0]&x)!==(hom?0:piv[j][1]))x^=1<<j;return x};
  const repr=a=>{let w=0;while(a){let j=31-Math.clz32(a);if(!piv[j])return null;a^=piv[j][0];w^=piv[j][2]}return w};
  return {base:solve(0,false),kernel:piv.flatMap((x,j)=>x?[]:[solve(1<<j,true)]),repr};
 }
 function build(s){
  assert(validScope(s),"unsupported source scope");
  const {n,A,b,P}=s,k=P.length,E=elim(A,b,n);
  if(E.bad!==undefined)return {kind:"empty",w:E.bad};
  let B=[],L=[],span=new Set([0]);
  for(let x of E.kernel){let y=apply(P,x);if(!span.has(y)){
   // independence by elimination rather than exponential span enumeration
   B.push(y);L.push(x);
   // maintain only a marker; replaced by explicit rank reduction below
   span.add(y);
   let e=elim(B,0,k);if(e.kernel.length!==k-B.length){B.pop();L.pop()}
  }}
  let Q=B.map((_,i)=>elim(B,1<<i,k).base);
  let D=P.map((_,i)=>{let h=1<<i;for(let j=0;j<B.length;j++)if(B[j]>>>i&1)h^=Q[j];let d=E.repr(sum(P,h));assert(d!==null,"row combination");return d});
  return {kind:"image",x0:E.base,y0:apply(P,E.base),B,L,Q,D};
 }
 function check(s,c){
  if(!c||!validScope(s))return false;
  const {n,A,b,P}=s,k=P.length,m=A.length;
  if(c.kind==="empty")return fit(c.w,m)&&sum(A,c.w)===0&&parity(c.w&b)===1;
  if(c.kind!=="image"||!fit(c.x0,n)||!fit(c.y0,k)||apply(A,c.x0)!==b||apply(P,c.x0)!==c.y0)return false;
  const {B,L,Q,D}=c;
  if(![B,L,Q,D].every(Array.isArray)||B.length>k||L.length!==B.length||Q.length!==B.length||D.length!==k||!denseFit(B,k)||!denseFit(L,n)||!denseFit(Q,k)||!denseFit(D,m))return false;
  for(let j=0;j<B.length;j++)if(apply(A,L[j])!==0||apply(P,L[j])!==B[j]||apply(Q,B[j])!==1<<j)return false;
  for(let i=0;i<k;i++){let h=1<<i;for(let j=0;j<B.length;j++)if(B[j]>>>i&1)h^=Q[j];if(sum(P,h)!==sum(A,D[i])||parity(h&c.y0)!==parity(D[i]&b))return false}
  return true;
 }
 function stage(s,c,C,d,R){
  assert(validScope(s)&&denseFit(C,s.P.length)&&denseFit(R,s.P.length)&&s.A.length+C.length<=30&&fit(d,C.length),"unsupported composition scope");
  let next={n:s.n,A:[...s.A,...mul(C,s.P)],b:s.b|(d<<s.A.length),P:mul(R,s.P)};
  if(c.kind==="empty")return {next,lower:null};
  let Bt=trans(c.B,s.P.length);
  return {next,lower:{n:c.B.length,A:mul(C,Bt),b:d^apply(C,c.y0),P:mul(R,Bt)}};
 }
 function compose(s,c,C,d,R,e){
  let m=s.A.length;
  if(c.kind==="empty")return {kind:"empty",w:c.w};
  if(e.kind==="empty")return {kind:"empty",w:sum(c.D,sum(C,e.w))|(e.w<<m)};
  let H=e.B.length;
  let D=R.map((_,i)=>{
   let h=1<<i;for(let j=0;j<H;j++)if(e.B[j]>>>i&1)h^=e.Q[j];
   return sum(c.D,sum(R,h)^sum(C,e.D[i]))|(e.D[i]<<m);
  });
  return {kind:"image",x0:c.x0^sum(c.L,e.x0),y0:apply(R,c.y0)^e.y0,B:e.B.slice(),L:e.L.map(x=>sum(c.L,x)),Q:e.Q.slice(),D};
 }
 function image(c){if(c.kind==="empty")return [];return Array.from({length:2**c.B.length},(_,i)=>c.y0^sum(c.B,i)).sort((a,b)=>a-b)}
 function literal(s){
  let v=new Set();for(let x=0;x<2**s.n;x++)if(apply(s.A,x)===s.b)v.add(apply(s.P,x));
  return [...v].sort((a,b)=>a-b);
 }

 function boundaryAudit(legacy){
  let cases=0,legacyFalseAccepts=0,guardRejected=0,validEdges=0,malformedRejected=0,stageRejected=0;
  const exactDot=(a,b)=>{let x=BigInt(a)&BigInt(b),p=0;while(x){p^=1;x&=x-1n}return p};
  const exactApply=(rows,x)=>rows.reduce((v,r,i)=>v|(BigInt(exactDot(r,x))<<BigInt(i)),0n);
  function falsify(s,c,x,wrongImage=false){
   assert(exactApply(s.A,x)===BigInt(s.b),"literal source witness");
   if(wrongImage){let actual=[exactApply(s.P,0),exactApply(s.P,1)];assert(actual[0]===0n&&actual[1]!==BigInt(c.B[0]),"literal wrong image")}
   cases++;
   if(legacy){assert(legacy(s,c),"legacy counterexample did not reproduce");legacyFalseAccepts++}
   assert(!check(s,c),"out-of-profile claim accepted");guardRejected++;
  }
  for(let i=32;i<40;i++){
   let j=i-32,u=2**j,v=2**i;
   falsify({n:i+1,A:[v],b:1,P:[1]},{kind:"empty",w:1},v);
   let A=Array(i+1).fill(0);A[j]=A[i]=1;
   falsify({n:1,A,b:u+v,P:[1]},{kind:"empty",w:u},1);
   let P=Array(i+1).fill(0);P[i]=1;
   falsify({n:1,A:[],b:0,P},{kind:"image",x0:0,y0:0,B:[u],L:[1],Q:[u],D:Array(i+1).fill(0)},1,true);
  }
  // Exact bit-29 boundary, 30 rows, 30 outputs, and zero-dimensional source.
  let A=Array(30).fill(0),P=Array(30).fill(0);A[29]=P[29]=2**29;
  for(let s of [{n:30,A,b:2**29,P},{n:0,A:[],b:0,P:[]},{n:1,A:[0],b:1,P:[1]}]){
   let c=build(s);assert(check(s,c),"valid edge rejected");validEdges++;
  }
  const good={n:1,A:[1],b:0,P:[1]},c=build(good);
  const holes=Array(1);
  for(let s of [null,{...good,n:-1},{...good,n:1.5},{...good,n:NaN},{...good,b:2},{...good,A:[null]},{...good,A:holes}]){
   assert(!check(s,c),"malformed scope accepted");malformedRejected++;
  }
  // A typed D row may not be silently omitted, even when it is zero.
  const zero={n:1,A:[],b:0,P:[0]},zc=build(zero);
  assert(!check(zero,{...zc,D:Array(1)}),"sparse receipt accepted");malformedRejected++;
  for(let [s,C,d,R] of [[{n:1,A:Array(30).fill(0),b:0,P:[1]},[1],0,[1]],[good,[1],2,[1]],[good,[1],0,Array(31).fill(1)]]){
   let rejected=false;try{stage(s,build(s),C,d,R)}catch(e){rejected=true}
   assert(rejected,"unsafe stage accepted");stageRejected++;
  }
  return {cases,legacyFalseAccepts:legacy?legacyFalseAccepts:null,guardRejected,validEdges,malformedRejected,stageRejected};
 }

 let counts={contracts:0,emptyParent:0,emptyChild:0,nonempty:0,zeroRank:0,outputMembershipChecks:0,mutationsRejected:0,chainSteps:0};
 function run(s,c,C,d,R,chain=false){
  assert(check(s,c),"parent");
  let {next,lower}=stage(s,c,C,d,R),e=lower?build(lower):null;
  if(lower)assert(check(lower,e),"lower");
  let f=compose(s,c,C,d,R,e);
  assert(check(next,f),"composed receipt");
  assert(eq(image(f),literal(next)),"literal image");
  counts.contracts++;counts.outputMembershipChecks+=2**R.length;if(chain)counts.chainSteps++;
  if(c.kind==="empty")counts.emptyParent++;
  else if(e.kind==="empty")counts.emptyChild++;
  else {counts.nonempty++;if(!f.B.length)counts.zeroRank++}
  let bad={...f};
  if(f.kind==="empty")bad.w=0;else bad.y0^=1;
  assert(!check(next,bad),"mutated receipt accepted");counts.mutationsRejected++;
  return [next,f];
 }
 for(let [A,b] of [[[],0],[[1],0],[[3],1],[[1,2],3],[[0],1]]){
  for(let p=0;p<16;p++){
   let s={n:2,A,b,P:[p&3,p>>>2]},c=build(s);
   for(let a=0;a<4;a++)for(let d=0;d<2;d++)for(let r=0;r<4;r++)run(s,c,[a],d,[r]);
  }
 }
 let seed=20261204;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed},rand=n=>rng()>>> (32-n);
 for(let i=0;i<240;i++){
  let n=3+i%5,m=i%5,k=1+i%5,A=Array.from({length:m},()=>rand(n)),b=apply(A,rand(n));
  let s={n,A,b,P:Array.from({length:k},()=>rand(n))},c=build(s);
  for(let j=0;j<3;j++){
   k=s.P.length;let C=Array.from({length:1+(i+j)%3},()=>rand(k)),R=Array.from({length:1+(i+2*j)%4},()=>rand(k));
   [s,c]=run(s,c,C,rand(C.length),R,true);
  }
 }
 // Same projection, different hidden predicate effects.
 const s0={n:2,A:[2],b:0,P:[1]},s1={n:2,A:[2],b:1,P:[1]};
 assert(eq(image(build(s0)),image(build(s1))),"same image");
 assert(literal({...s0,A:[2,2],b:0}).length===2&&literal({...s1,A:[2,2],b:1}).length===0,"hidden predicate counterexample");
 // Timings: checked parent reused, same complete output receipt type and final standalone checker.
 let bench=[];
 for(let n of [12,20,28]){
  let m=n-4,k=4,scopes=[];
  for(let i=0;i<160;i++){let A=Array.from({length:m},()=>rand(n)),s={n,A,b:apply(A,rand(n)),P:Array.from({length:k},()=>rand(n))},c=build(s);
   assert(check(s,c),"benchmark cached parent");
   let C=[rand(k),rand(k)],R=[rand(k),rand(k),rand(k)],d=rand(2);scopes.push({s,c,C,R,d});
  }
  let samples=[];
  for(let rep=0;rep<5;rep++){
   let start=Date.now(),st=scopes.map(({s,c,C,d,R})=>stage(s,c,C,d,R)),t1=Date.now();
   let built=st.map(({next})=>build(next)),t2=Date.now();
   let lower=st.map(({lower})=>lower?build(lower):null),t3=Date.now();
   let composed=scopes.map(({s,c,C,d,R},i)=>compose(s,c,C,d,R,lower[i])),t4=Date.now();
   for(let i=0;i<st.length;i++){assert(check(st[i].next,composed[i]),"bench composed");assert(check(st[i].next,built[i]),"bench direct");assert(eq(image(composed[i]),image(built[i])),"bench output mismatch")}
   let t5=Date.now();samples.push([t1-start,t2-t1,t3-t2,t4-t3,t5-t4]);
  }
  let med=samples[0].map((_,i)=>samples.map(a=>a[i]).sort((a,b)=>a-b)[2]);
  bench.push({n,m,k,scopes:scopes.length,replays:5,medianMs:med,samples});
 }
 return {status:"FINITE_PASS_NOT_FORMAL",boundaryAudit:boundaryAudit(),counts,bench,timingColumns:["shared scope construction","fresh full producer","reduced producer","receipt composition","joint validation and image comparison"],hiddenPredicateCounterexample:true};
}
console.log(JSON.stringify(research(),null,2));
