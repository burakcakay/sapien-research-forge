/*
NX-01/P3-G0 | 2026-12-09 | parent 5add182e825a079c53e5ea090aed04b79baa1cd5 | main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9 | draft PR #27.
THEOREM (independent analytic derivation; academic priority not established).
Explicit finite deterministic nondestructive one-shot labels, positive fixed costs, at most t visible adversarial erasures, exact target, worst-case paid cost. Let j be a label; a certified adaptive policy M on U without j computes O_j for every hidden state and every legal loss history with worst-case cost d. Then for every target q:
 V_full(q) <= V_without_j(q) <= V_full(q) + max(0,d-c_j).
 In particular if d<=c_j the deletion is universally optimality-preserving. For t=0 this condition is also necessary for universal exact preservation (take q=O_j; full can query j). For t>0 necessity is not claimed.
Proof: simulate any successful full policy P using a persistent cache of actual outcomes of one-shot labels, INCLUDING erasures. When P first requests j, run M from its root; replay earlier cached outcomes without charge, and execute only uncached labels. Each actual label attempted at most once. A branch of M is legal: the total number of erased distinct labels encountered in its own transcript is <=t. Feed its exact O_j result as successful virtual j. On other virtual requests, use cache or actual observation. P's virtual erasure count <=t (only distinct real non-j erased labels); thus its virtual path is legal for the same x and returns q(x). Actual cost <= virtual cost - c_j + d if j called, else actual cost = virtual cost. Minimax bound follows, including feasibility and infinity. The reverse inequality is inclusion of allowed policies. For t=0 necessity follows from q=O_j. No free repeat after erasure, no destructive/state-changing observations, no expected cost claim. The cache is essential: replay of erased labels must preserve their erasure, not query again. Sequential deletions require current live labels, not cyclic witnesses.
Strict extension of checkpoint 104 in coverage of jointly informative non-equivalent labels (not a superset of its cost condition: that rule can hold even when d>c_j). Example: two copies each of selector s and data bits a,b, target O_j=s?b:a, unit costs, j cost 3, t=1. Adaptive emulator costs exactly 3, static robust subset requires all 6 labels, none individually refines j. This proves static robust-cover tests and single-class refinement tests are incomplete. Additive slack tight at t=0: j=(a,b), unit cost, a,b unit cost, d=2, full optimum=1, deleted optimum=2. No claim of general efficiency.
Experiment: complete ordered triples of 4-state set partitions with budgets 0/1 and fixed costs, all seven nonconstant binary targets up to complement, only finite emulators tested. Reference exact DP, independently source-bound structural tree checker, actual transport on full-cube multiplexer (all 127 binary targets up to complement and identity), every hidden state and <=1 erased non-j label. Also tight example and 4 rejected receipt mutations. V8 wall-clock timings: macroSolveMs exact emulator discovery, referenceSolveMs both exact target optima, certificateCheckMs tree construction plus independent check, simulationMs transported path tests; remaining overhead not separated. Real-world held-out, end-to-end equal-assurance speedup, peak RAM, certificate I/O, dependency security, energy NOT MEASURED. No external Lean/CakePB execution, no actual Olivia/Corsa invocation. No G0 promotion, OMEGA-006 UNKNOWN, NX-01 PARTIAL. Related primary literature: https://proceedings.mlr.press/v32/cicalese14.html (costed decisions, no novelty priority for this theorem). NEXT: source-bound composition in existing receipt rather than a new standalone solver; formal kernel and held-out benchmark before performance promotion. No merge.
Actual V8 output:
{
  "status": "ANALYTIC_AND_FINITE_NOT_FORMAL",
  "sourceTables": 6752,
  "finiteMacros": 2588,
  "universalTargets": 18231,
  "exactDeletions": 18230,
  "strictlyPositiveSlack": 1,
  "simulationPaths": 7172,
  "certificateChecks": 2588,
  "mutationRejects": 4,
  "macroSolveMs": 175,
  "referenceSolveMs": 2517,
  "certificateCheckMs": 51,
  "simulationMs": 69,
  "mux": {
    "adaptiveCost": 3,
    "staticCost": 6,
    "originalAndReducedOptima": [
      3,
      3
    ],
    "targets": 128
  },
  "tight": {
    "emulationCost": 2,
    "extra": 1
  },
  "elapsedMs": 2856
}
*/
function audit(){
"use strict";
const start=Date.now(),assert=(v,m)=>{if(!v)throw Error(m)},ids=(m,n)=>Array.from({length:n},(_,i)=>i).filter(i=>m&(1<<i));
const S={sourceTables:0,finiteMacros:0,universalTargets:0,exactDeletions:0,strictlyPositiveSlack:0,simulationPaths:0,certificateChecks:0,mutationRejects:0,macroSolveMs:0,referenceSolveMs:0,certificateCheckMs:0,simulationMs:0};
function engine(X,q,c){
 const N=X.length,n=c.length,A=(1<<N)-1,U=(1<<n)-1,cache=new Map();
 function terminal(B){const z=ids(B,N);return z.every(i=>q[i]===q[z[0]])}
 function children(B,i){const p=new Map();for(const x of ids(B,N))p.set(X[x][i],(p.get(X[x][i])||0)|(1<<x));return [...p.entries()].sort((a,b)=>a[0]-b[0])}
 function opt(B,u,t){const key=[B,u,t].join(":");if(cache.has(key))return cache.get(key);let best={v:Infinity,i:-1};if(terminal(B))best={v:0,i:-1};else for(const i of ids(u,n)){let w=Math.max(...children(B,i).map(([,b])=>opt(b,u^(1<<i),t).v));if(t)w=Math.max(w,opt(B,u^(1<<i),t-1).v);if(c[i]+w<best.v)best={v:c[i]+w,i}}cache.set(key,best);return best}
 function tree(B,u,t){const {v,i}=opt(B,u,t);assert(Number.isFinite(v),"infeasible tree");if(i<0)return {leaf:q[ids(B,N)[0]]};return {i,s:children(B,i).map(([a,b])=>[a,tree(b,u^(1<<i),t)]),e:t?tree(B,u^(1<<i),t-1):null}}
 return {A,U,opt,tree,cache};
}
// Independent structural verifier: no optimal solver, explicit source rows, all success outcomes and erasure branches.
function verify(X,target,c,j,t,T){
 function go(B,U,e,z){
  if(!z||typeof z!=="object")throw Error("node");
  if(Object.hasOwn(z,"leaf")){if(!B.every(x=>target[x]===z.leaf)||Object.keys(z).length!==1)throw Error("leaf");return 0}
  const i=z.i;if(!Number.isInteger(i)||!U.includes(i)||!Array.isArray(z.s)||Object.keys(z).length!==3)throw Error("action");
  const V=U.filter(k=>k!==i),a=[...new Set(B.map(x=>X[x][i]))];
  if(z.s.length!==a.length||new Set(z.s.map(r=>r[0])).size!==a.length||z.s.some(r=>!Array.isArray(r)||r.length!==2||!a.includes(r[0])))throw Error("branches");
  let w=0;for(const y of a)w=Math.max(w,go(B.filter(x=>X[x][i]===y),V,e,z.s.find(r=>r[0]===y)[1]));
  if(e){if(z.e===null)throw Error("missing loss");w=Math.max(w,go(B,V,e-1,z.e))}else if(z.e!==null)throw Error("extra loss");
  return c[i]+w;
 }
 try{return go(X.map((_,i)=>i),c.map((_,i)=>i).filter(i=>i!==j),t,T)}catch{return null}
}
// Actual policy transport: a single cache holds both successful and erased one-shot outcomes.
function transport(X,q,c,j,M,P,x,loss){
 const cache=new Map();let cost=0,virtualCost=0;
 function observe(i){assert(i!==j,"deleted action queried");if(!cache.has(i)){cost+=c[i];cache.set(i,loss&(1<<i)?null:X[x][i])}return cache.get(i)}
 function walk(T,read){while(!Object.hasOwn(T,"leaf")){let a=read(T.i);T=a===null?T.e:T.s.find(r=>r[0]===a)?.[1];assert(T,"missing execution branch")}return T.leaf}
 const result=walk(P,i=>{virtualCost+=c[i];return i===j?walk(M,observe):observe(i)});
 assert(result===q[x],"incorrect transported result");
 return {cost,virtualCost};
}
function test(X,c,j,t,qs,doTransport=false){
 S.sourceTables++;const target=X.map(r=>r[j]);let a=Date.now(),E=engine(X,target,c),u=E.U^(1<<j),d=E.opt(E.A,u,t).v;S.macroSolveMs+=Date.now()-a;
 if(!Number.isFinite(d))return null;S.finiteMacros++;
 a=Date.now();const T=E.tree(E.A,u,t);const v=verify(X,target,c,j,t,T);S.certificateCheckMs+=Date.now()-a;assert(v===d,"macro certificate");S.certificateChecks++;
 const delta=Math.max(0,d-c[j]);let min=Infinity,max=-Infinity;
 for(const q of qs){
  a=Date.now();const R=engine(X,q,c),f=R.opt(R.A,R.U,t).v,g=R.opt(R.A,u,t).v;S.referenceSolveMs+=Date.now()-a;
  assert(f<=g&&g<=f+delta,"bound");S.universalTargets++;S.exactDeletions+=+(delta===0);S.strictlyPositiveSlack+=+(Number.isFinite(f)&&g>f);if(Number.isFinite(f)){min=Math.min(min,g-f);max=Math.max(max,g-f)}
  if(doTransport&&Number.isFinite(f)){const P=R.tree(R.A,R.U,t);a=Date.now();for(let x=0;x<X.length;x++)for(let l=0;l<=R.U;l++)if(!(l&(1<<j))&&ids(l,c.length).length<=t){const z=transport(X,q,c,j,T,P,x,l);assert(z.cost<=z.virtualCost+delta&&z.virtualCost<=f,"path cost");S.simulationPaths++}S.simulationMs+=Date.now()-a}
 }
 return {d,delta,min,max,T};
}
const P=[];function gen(a){if(a.length===4){P.push(a);return}for(let i=0;i<=Math.max(...a)+1;i++)gen([...a,i])}gen([0]);
const Q4=Array.from({length:7},(_,i)=>Array.from({length:4},(_,x)=>(i+1)>>x&1));
for(const a of P)for(const b of P)for(const d of P){const X=a.map((_,i)=>[a[i],b[i],d[i]]);for(const t of [0,1])test(X,[1,2,3],2,t,Q4)}
// Full cube multiplexer, redundant selector/data sensors; 1 visible erasure globally.
const X=Array.from({length:8},(_,x)=>{const a=x&1,b=x>>1&1,s=x>>2&1;return [a,a,b,b,s,s,s?b:a]});
const c=[1,1,1,1,1,1,3],j=6,t=1,target=X.map(r=>r[j]);
const qs=Array.from({length:127},(_,i)=>Array.from({length:8},(_,x)=>(i+1)>>x&1));qs.push(Array.from({length:8},(_,x)=>x));
const mux=test(X,c,j,t,qs,true);
assert(mux.d===3&&mux.delta===0,"adaptive macro optimum");
let staticCost=Infinity;for(let m=0;m<64;m++){const I=ids(m,6);if(X.every((a,x)=>X.every((b,y)=>target[x]===target[y]||I.filter(i=>a[i]!==b[i]).length>t)))staticCost=Math.min(staticCost,I.length)}
assert(staticCost===6,"static cover");
const direct=engine(X,target,c),qopt=[direct.opt(255,127,t).v,direct.opt(255,63,t).v];
const bad=[{...mux.T,i:6},{...mux.T,s:mux.T.s.slice(1)},{...mux.T,e:null},{leaf:0}];
for(const z of bad){assert(verify(X,target,c,j,t,z)===null,"bad receipt");S.mutationRejects++}
const Y=Array.from({length:4},(_,x)=>[x&1,x>>1,x]),C=[1,1,1],tight=test(Y,C,2,0,[[0,1,2,3]],true);assert(tight.d===2&&tight.max===1,"tight additive bound");
return {status:"ANALYTIC_AND_FINITE_NOT_FORMAL",...S,mux:{adaptiveCost:mux.d,staticCost,originalAndReducedOptima:qopt,targets:qs.length},tight:{emulationCost:tight.d,extra:tight.max},elapsedMs:Date.now()-start};
}
if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(audit(),null,2));
