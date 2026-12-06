/*
NX-01/P3 ACQUISITION: BSC transfer, 2026-12-04.
Parent db7090f0dfaffd2ac6f424af698637010be45222; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Draft PR #27; 13 open PR summaries and 85 changed paths inspected.
Program and consolidated audit excerpts inspected; original OMEGA-006
packet/translator and comprehensive evidence archive unavailable, live
Corsa/Olivia not executed. G0 OPEN / G1 LOCKED, NX-01 PARTIAL.

ANALYTIC PROOF (independently derived transfer, not formal):
Let U=ker H, H full row rank, all columns nonzero, Y=X+E where X
uniform on U, E independent of X. Coordinate reads nondestructive,
positive fixed costs, exact membership for every word. Assume full
support (e.g. independent BSC crossover 0<p<=1/2).
Given observed coordinates T, accepting completion exists iff HY
belongs to span of unread H columns. Write J(T) for dual words
supported on T. Character orthogonality yields
M(T)=Pr[survival]=|J(T)|^(-1) sum_{d in J(T)} E[(-1)^(d dot E)].
For independent bit errors p_i, term=product_{i in supp d}(1-2p_i).
For BSC p, term=(1-2p)^wt(d). This is a shortened-code form of
the classical character/MacWilliams identity.
All surviving transcripts on T are projections of U. Translation
by a word of U maps any two surviving transcripts to one another,
preserves Y distribution and membership, and leaves future read costs
unchanged. Thus minimum conditional continuation cost depends only on T.
All surviving branches can use the same next coordinate. Exact optimum
is a fixed order with early rejection. Unnormalized Bellman recurrence:
F(T)=min_{i not in T} [c_i M(T)+F(T union {i})], F(all)=0.
No full word reconstruction claimed; only membership, and all valid
words still require every coordinate read.

If every nonzero dual word has the same weight w, then
M(T)=alpha+(1-alpha)2^(-dim J(T)), alpha=(1-2p)^w.
Every complete order has the same total nominal cost C_all. Hence
C_p(order)=alpha C_all+(1-alpha) C_uniform(order), EVEN for positive
unequal fixed coordinate costs. For p>0, optimal order sets coincide.
For extended Hamming dual, the only exceptional weight is the
all-ones word, absent from J(T) at every proper prefix. Same argument.
Hamming length n=2^m-1 and w=2^(m-1), unit costs, nested supports:
C_uniform=(2^(m+1)/3)(1-4^(-m)); extended adds 2^(-m), n=2^m.
Thus C_p=n alpha+(1-alpha)C_uniform. Savings over reading all n are
(1-alpha)(n-C_uniform). As p approaches zero, savings vanish; at
fixed p>0 as m grows, the fractional savings approach 1/3.
For unequal p_i the constant-weight simplification need not hold.
The explicit rank-three nine-column counterexample below proves that
even with iid BSC, general dual codes can have NO order jointly optimal
under p=1/2 and p=1/10. Constrained Bellman minimizes over ALL
uniform-optimal continuations, not just one arbitrary tie-break.
Classical antecedents: MacWilliams 1963,
https://doi.org/10.1002/j.1538-7305.1963.tb04003.x ;
Wei 1991, https://doi.org/10.1109/18.133259 ;
Hellerstein et al., https://arxiv.org/abs/2208.03810 .
No originality priority or general speedup claim.

Verification: exact BigInt syndrome convolution vs independent dual
character sum, and literal adaptive word decision tree. Small known
families and newly generated matrices, not a blinded real-channel test.
No formal kernel proof or actual typed Corsa invocation. Test elapsed
time is aggregate, not comparative production/verification benchmark;
peak RAM, energy, physical acquisition, dependency authentication,
discovery and integration costs NOT MEASURED. No 183 relation rerun.
NEXT: recover G0 original provenance or independently formalize this
scoped membership lemma; test unequal reliability/cost only with actual
channel workload before practical promotion. Do not multiply solvers
without external capability gain.

Actual execution summary (V8, executable function below):
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "profiles": 66,
  "subsetFourierChecks": 8800,
  "literalAdaptiveStates": 101752,
  "familyChecks": 16,
  "weightedChecks": 48,
  "distinctGeneratedMatrices": 24,
  "counter": {
    "columns": [
      3,
      6,
      6,
      1,
      1,
      2,
      6,
      3,
      2
    ],
    "uniform": "11/2",
    "uniformOrder": [
      1,
      2,
      6,
      0,
      3,
      4,
      7,
      5,
      8
    ],
    "noisy": "17703/2500",
    "noisyOrder": [
      0,
      3,
      4,
      7,
      5,
      8,
      1,
      2,
      6
    ],
    "bestNoisyAmongAllUniformOptima": "1107759/156250",
    "gap": "2643/312500"
  },
  "rows": [
    {
      "family": "Hamming",
      "m": 2,
      "n": 3,
      "p": "1/100",
      "opt": "14901/5000"
    },
    {
      "family": "Hamming",
      "m": 2,
      "n": 3,
      "p": "1/10",
      "opt": "141/50"
    },
    {
      "family": "Hamming",
      "m": 2,
      "n": 3,
      "p": "1/4",
      "opt": "21/8"
    },
    {
      "family": "Hamming",
      "m": 2,
      "n": 3,
      "p": "1/2",
      "opt": "5/2"
    },
    {
      "family": "extended Hamming",
      "m": 2,
      "n": 4,
      "p": "1/100",
      "opt": "7901/2000"
    },
    {
      "family": "extended Hamming",
      "m": 2,
      "n": 4,
      "p": "1/10",
      "opt": "71/20"
    },
    {
      "family": "extended Hamming",
      "m": 2,
      "n": 4,
      "p": "1/4",
      "opt": "49/16"
    },
    {
      "family": "extended Hamming",
      "m": 2,
      "n": 4,
      "p": "1/2",
      "opt": "11/4"
    },
    {
      "family": "Hamming",
      "m": 3,
      "n": 7,
      "p": "1/100",
      "opt": "171603607/25000000"
    },
    {
      "family": "Hamming",
      "m": 3,
      "n": 7,
      "p": "1/10",
      "opt": "14917/2500"
    },
    {
      "family": "Hamming",
      "m": 3,
      "n": 7,
      "p": "1/4",
      "opt": "343/64"
    },
    {
      "family": "Hamming",
      "m": 3,
      "n": 7,
      "p": "1/2",
      "opt": "21/4"
    },
    {
      "family": "extended Hamming",
      "m": 3,
      "n": 8,
      "p": "1/100",
      "opt": "389810821/50000000"
    },
    {
      "family": "extended Hamming",
      "m": 3,
      "n": 8,
      "p": "1/10",
      "opt": "32251/5000"
    },
    {
      "family": "extended Hamming",
      "m": 3,
      "n": 8,
      "p": "1/4",
      "opt": "709/128"
    },
    {
      "family": "extended Hamming",
      "m": 3,
      "n": 8,
      "p": "1/2",
      "opt": "43/8"
    }
  ],
  "wholeTestMs": 608
}
*/
function research(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const pow=(x,n)=>BigInt(x)**BigInt(n);
 const bit=(a,b)=>pc(a&b)&1;
 const span=cols=>{let s=new Set([0]);for(const v of cols)for(const w of [...s])s.add(w^v);return s};
 const frac=(a,b)=>{let x=a,y=b;while(y){let t=x%y;x=y;y=t}return `${a/x}/${b/x}`};
 let checks=0,adaptiveStates=0,profiles=0,familyChecks=0,weightedChecks=0;
 function model(c,a,q,cost=Array(c.length).fill(1)){
  let n=c.length,N=1<<n,full=N-1,r=Math.ceil(Math.log2(Math.max(...c)+1)),R=1<<r,den=pow(q,n);
  assert(span(c).size===R&&c.every(Boolean),"full rank/support");
  let sy=[1n,...Array(R-1).fill(0n)];
  for(let v of c)sy=sy.map((x,i)=>BigInt(q-a)*x+BigInt(a)*sy[i^v]);
  const synd=Array.from({length:N},(_,x)=>c.reduce((s,v,i)=>s^((x>>i&1)?v:0),0));
  const dual=Array.from({length:R},(_,z)=>c.reduce((d,v,i)=>d|(bit(z,v)<<i),0));
  const unread=Array.from({length:N},(_,T)=>span(c.filter((_,i)=>!(T>>i&1))));
  const mass=unread.map(s=>[...s].reduce((t,v)=>t+sy[v],0n));
  for(let T=0;T<N;T++){
   let J=dual.filter(d=>(d&T)===d);
   let f=J.reduce((s,d)=>s+pow(q-2*a,pc(d))*pow(q,n-pc(d)),0n);
   assert(f===mass[T]*BigInt(J.length),"Fourier/independent syndrome mismatch");checks++;
  }
  let dp=Array(N).fill(0n),order=Array(N).fill(-1);
  for(let T=N-2;T>=0;T--){
   let best=null;
   for(let i=0;i<n;i++)if(!(T>>i&1)){
    let v=BigInt(cost[i])*mass[T]+dp[T|1<<i];
    if(best===null||v<best){best=v;order[T]=i}
   }dp[T]=best;
  }
  let seq=[],T=0;while(T!==full){let i=order[T];seq.push(i);T|=1<<i}
  // Literal independent reference: explicit received-word weights and actual code membership.
  const words=synd.map(s=>sy[s]), wordDen=den*BigInt(N/R);
  const massMemo=new Map(),litMemo=new Map(),feasMemo=new Map();
  function literalMass(T,x){
   let key=T*N+x;if(massMemo.has(key))return massMemo.get(key);
   if(T===full)return words[x];
   let b=(~T&full)&-(~T&full);
   let v=literalMass(T|b,x)+literalMass(T|b,x|b);massMemo.set(key,v);return v;
  }
  function feasible(T,x){
   let key=T*N+x;if(feasMemo.has(key))return feasMemo.get(key);
   if(T===full)return synd[x]===0;
   let b=(~T&full)&-(~T&full),v=feasible(T|b,x)||feasible(T|b,x|b);feasMemo.set(key,v);return v;
  }
  function lit(T,x){
   if(T===full||!feasible(T,x))return 0n;
   let key=T*N+x;if(litMemo.has(key))return litMemo.get(key);
   let best=null,m=literalMass(T,x);
   for(let i=0;i<n;i++)if(!(T>>i&1)){
    let b=1<<i,v=BigInt(cost[i])*m+lit(T|b,x)+lit(T|b,x|b);
    if(best===null||v<best)best=v;
   }litMemo.set(key,best);return best;
  }
  assert(lit(0,0)*den===dp[0]*wordDen,"adaptive optimum mismatch");adaptiveStates+=litMemo.size;profiles++;
  return {dp,mass,den,seq,opt:frac(dp[0],den)};
 }
 const start=Date.now(),rows=[];
 for(let m=2;m<=3;m++)for(let ext of [false,true]){
  const c=ext?Array.from({length:1<<m},(_,i)=>(1<<m)|i):Array.from({length:(1<<m)-1},(_,i)=>i+1);
  const n=c.length;
  for(let [a,q] of [[1,100],[1,10],[1,4],[1,2]]){
   const v=model(c,a,q),w=1<<(m-1);
   // Uniform cost for Hamming: (2^(m+1)/3)*(1-4^-m); extended adds 2^-m.
   const hDen=3n*pow(2,m),hNum=2n*(pow(4,m)-1n)+(ext?3n:0n);
   const tNum=pow(q-2*a,w),tDen=pow(q,w);
   const expected=BigInt(n)*tNum*hDen+(tDen-tNum)*hNum;
   assert(v.dp[0]*tDen*hDen===expected*v.den,"family closed form mismatch");familyChecks++;
   rows.push({family:ext?"extended Hamming":"Hamming",m,n,p:`${a}/${q}`,opt:v.opt});
  }
 }
 // Held-out generated matrices: each has the independent columns 1,2,4.
 let seed=20261204;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const unique=new Set();
 while(unique.size<24){let c=[1,2,4,...Array.from({length:4},()=>1+(rng()%7))];let key=c.join(",");if(unique.has(key))continue;unique.add(key);
  const cost=c.map(()=>1+rng()%5);
  for(let [a,q] of [[1,10],[1,2]]){model(c,a,q,cost);weightedChecks++}
 }
 const c=[3,6,6,1,1,2,6,3,2],u=model(c,1,2),v=model(c,1,10);
 let constrained=Array(1<<c.length).fill(0n);
 for(let T=constrained.length-2;T>=0;T--){
  let best=null;
  for(let i=0;i<c.length;i++)if(!(T>>i&1)){
   let next=T|1<<i;
   if(u.mass[T]+u.dp[next]!==u.dp[T])continue;
   let k=v.mass[T]+constrained[next];if(best===null||k<best)best=k;
  }assert(best!==null,"empty uniform-optimal continuation");constrained[T]=best;
 }
 assert(constrained[0]>v.dp[0],"no strict schedule counterexample");
 const counter={columns:c,uniform:u.opt,uniformOrder:u.seq,noisy:v.opt,noisyOrder:v.seq,bestNoisyAmongAllUniformOptima:frac(constrained[0],v.den),gap:frac(constrained[0]-v.dp[0],v.den)};
 return {status:"FINITE_PASS_NOT_FORMAL",profiles,subsetFourierChecks:checks,literalAdaptiveStates:adaptiveStates,familyChecks,weightedChecks,distinctGeneratedMatrices:unique.size,counter,rows,wholeTestMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
