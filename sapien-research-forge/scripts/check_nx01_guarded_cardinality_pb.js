/* NX-01 P3 | 2027-01-02 | SYNTHETIC | ANALYTIC_PROOF_CANDIDATE + FINITE_PASS.
Parent 822062285c20b69ef728f7f3ef953ce85ec15d37; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Extends dual_conflict_hypergraph. Original OMEGA-006 source and historical LRAT not obtained; G0 OPEN/G1 LOCKED; NX-01 PARTIAL.
Theorem: complete r-uniform conflict family on n Boolean deletion variables x implies sum x>=n-r+1. Source clauses are sum_{i in E} x_i>=1. Guarded induction on U,k,G disjoint, with every k-subset of U union G a source clause, proves sum_U x + b sum_G x>=b, b=|U|-k+1. Base k=|U| is the input clause; k=1 add all guarded singleton rows. Otherwise take z in U and V=U-z, m=b. Induction gives A: sum_V x+(m-1)sum_G x>=m-1, B: sum_V x+m(sum_G x+x_z)>=m. Multiply A by m-1, add B; coefficientwise ceiling division by m gives desired row since (m-1)^2+m=m^2-m+1, ceil(.../m)=m. Sound because x are nonnegative integers. The recurrence partitions source clauses into those containing z and those not. Each source axiom appears once in the derivation tree (except trivial root case); internal branching and singleton-sum nodes yield O(binomial(n,r)) rows and references. Dense row check costs O(n) arithmetic per reference, not bit complexity. Upper witness deletes any n-r+1 variables. Missing one edge gives a countermodel: delete exactly its complement, n-r variables, hitting all other edges. Thus for an explicit arbitrary input edge list, every edge is indispensable for this exact claim: no sublinear worst-case axiom inspection without an additional trusted succinct source contract. Strong direct structural reference enumerates exactly r-subsets, not all 2^n subsets; no general proof or speed advantage. Generic PB checker validates source clauses, positive multipliers, backwards indices, exact BigInt ceilings, externally supplied W,r, conclusion and explicit cover. Scope is exact JSON, not authentication. This local proof is not VeriPB, LRAT or a verified formal kernel. General noncomplete hypergraphs not solved.
Literature: Practically Feasible Proof Logging for Pseudo-Boolean Optimization, CP 2025, https://drops.dagstuhl.de/storage/00lipics/lipics-vol340-cp2025/html/LIPIcs.CP.2025.21/LIPIcs.CP.2025.21.html ; standard cutting planes and cardinality cores. No novelty priority claim.
Finite scope: complete uniform families n=2..9 r=2..n; exhaustive Boolean cover reference; missing-edge countermodels; five larger held-out families compared with direct structural set checks, single coarse timings not benchmark; new 14-state typed unary path, width-13 pair partitions and trace controls. No other agents, user machine or paid API. RAM, energy, I/O, bit complexity, dependency acquisition, optimized PB solver baseline NOT MEASURED. ReceiptBytes excludes source scope, sourceBytes separate; ASCII.
Raw V8 run: {"status":"FINITE_PASS","stats":{"profiles":36,"assignments":7172,"proofRows":713,"axiomRefs":960,"derivedRefs":685,"mutations":205,"missingEdgeWitnesses":968},"held":[{"n":12,"r":2,"axioms":66,"proofRows":20,"references":85,"lower":11,"receiptBytes":812,"sourceBytes":449,"productionMs":0,"verifyMs":0,"directStructuralMs":0,"directChecks":66},{"n":12,"r":3,"axioms":220,"proofRows":99,"references":318,"lower":10,"receiptBytes":3133,"sourceBytes":1901,"productionMs":0,"verifyMs":1,"directStructuralMs":0,"directChecks":220},{"n":16,"r":3,"axioms":560,"proofRows":195,"references":754,"lower":14,"receiptBytes":7253,"sourceBytes":5141,"productionMs":1,"verifyMs":3,"directStructuralMs":1,"directChecks":560},{"n":16,"r":4,"axioms":1820,"proofRows":818,"references":2637,"lower":13,"receiptBytes":27710,"sourceBytes":20961,"productionMs":3,"verifyMs":11,"directStructuralMs":3,"directChecks":1820},{"n":18,"r":2,"axioms":153,"proofRows":32,"references":184,"lower":17,"receiptBytes":1710,"sourceBytes":1085,"productionMs":0,"verifyMs":1,"directStructuralMs":0,"directChecks":153}],"path":{"q":14,"observations":8,"pairPartitions":91,"fullValid":0,"coarseValid":1,"fullDistinguished":91,"coarseDistinguished":90},"productionMs":1,"verificationMs":4,"referenceMs":14,"totalMs":93}
NEXT: proof sharing for overlapping cardinality groups, exact source-bound combined lower bound via weighted PB derivations; compare against strong core-guided optimization. G0 unchanged.
Reproduce: node sapien-research-forge/scripts/check_nx01_guarded_cardinality_pb.js
*/
function run(){
"use strict";
const start=Date.now(),A=(v,m)=>{if(!v)throw Error(m)},N=n=>Array.from({length:n},(_,i)=>i);
function* combinations(a,k,i=0,p=[]){if(!k){yield p;return;}for(let j=i;j<=a.length-k;j++)yield* combinations(a,k-1,j+1,[...p,a[j]]);}
const key=a=>a.join(","),clause=(n,e)=>[...N(n).map(i=>e.includes(i)?1n:0n),1n];
const canonical=(n,E)=>Number.isInteger(n)&&n>=1&&n<=20&&Array.isArray(E)&&E.every((e,i)=>Array.isArray(e)&&e.length&&e.every((v,j)=>Number.isInteger(v)&&v>=0&&v<n&&(!j||e[j-1]<v))&&(!i||key(E[i-1])<key(e)));
const sorted=E=>E.sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);
const source=(n,E)=>JSON.stringify(["PB-Boolean-deletion/v1",n,E]);
function produce(n,E,W,r){
 const indices=new Map(E.map((e,i)=>[key(e),i]));let steps=[];
 function add(terms,d){let id=E.length+steps.length;steps.push([terms,d]);return id;}
 function rec(U,k,G){
  if(k===U.length){let id=indices.get(key([...U,...G].sort((a,b)=>a-b)));if(id===undefined)throw Error("missing axiom");return id;}
  if(k===1){let ids=U.map(x=>indices.get(key([x,...G].sort((a,b)=>a-b))));if(ids.some(x=>x===undefined))throw Error("missing axiom");return add(ids.map(x=>[x,1]),1);}
  let x=U[U.length-1],V=U.slice(0,-1),m=U.length-k+1;
  let a=rec(V,k,G),b=rec(V,k-1,[...G,x]);return add([[a,m-1],[b,1]],m);
 }
 const root=rec(W,r,[]);
 return {scope:source(n,E),W,r,steps,root,cover:W.slice(r-1),lower:W.length-r+1};
}
function verify(n,E,C,expectedW,expectedR){
 // Generic nonnegative-integer linear combination and coefficientwise ceiling division.
 // All rows use nonnegative coefficients, so division is sound on Boolean variables.
 if(!canonical(n,E)||!C||C.scope!==source(n,E)||!Array.isArray(expectedW)||expectedW.length===0||!expectedW.every((x,i)=>Number.isInteger(x)&&x>=0&&x<n&&(!i||expectedW[i-1]<x))||key(C.W??[])!==key(expectedW)||C.r!==expectedR||!Number.isInteger(expectedR)||expectedR<1||expectedR>expectedW.length||!Array.isArray(C.steps)||!Array.isArray(C.cover))return false;
 let rows=E.map(e=>clause(n,e));
 for(let step of C.steps){
  if(!Array.isArray(step)||step.length!==2)return false;let [terms,d]=step;
  if(!Number.isSafeInteger(d)||d<1||!Array.isArray(terms)||!terms.length)return false;
  let row=Array(n+1).fill(0n);
  for(let term of terms){if(!Array.isArray(term)||term.length!==2)return false;let [id,w]=term;if(!Number.isSafeInteger(id)||id<0||id>=rows.length||!Number.isSafeInteger(w)||w<1)return false;for(let j=0;j<=n;j++)row[j]+=BigInt(w)*rows[id][j];}
  let D=BigInt(d);rows.push(row.map(a=>(a+D-1n)/D));
 }
 let b=expectedW.length-expectedR+1,target=[...N(n).map(i=>expectedW.includes(i)?1n:0n),BigInt(b)];
 if(!Number.isSafeInteger(C.root)||C.root<0||C.root>=rows.length||rows[C.root].some((x,i)=>x!==target[i])||C.lower!==b)return false;
 let cover=C.cover;if(cover.length!==b||new Set(cover).size!==b||!cover.every(x=>Number.isInteger(x)&&x>=0&&x<n)||!E.every(e=>e.some(x=>cover.includes(x))))return false;
 return true;
}
function exact(n,E){let best=n,count=0;for(let m=0;m<2**n;m++){count++;let s=N(n).filter(i=>(m>>i)&1);if(s.length<best&&E.every(e=>e.some(x=>s.includes(x))))best=s.length;}return [best,count];}
let stats={profiles:0,assignments:0,proofRows:0,axiomRefs:0,derivedRefs:0,mutations:0,missingEdgeWitnesses:0},production=0,verification=0,reference=0,held=[];
for(let n=2;n<=9;n++)for(let r=2;r<=n;r++){
 let W=N(n),E=sorted([...combinations(W,r)]),t=Date.now(),C=produce(n,E,W,r);production+=Date.now()-t;t=Date.now();A(verify(n,E,C,W,r),"valid");verification+=Date.now()-t;t=Date.now();let [opt,count]=exact(n,E);reference+=Date.now()-t;A(opt===C.lower,"exact");stats.profiles++;stats.assignments+=count;stats.proofRows+=C.steps.length;
 let refs=C.steps.flatMap(s=>s[0]);stats.axiomRefs+=refs.filter(x=>x[0]<E.length).length;stats.derivedRefs+=refs.filter(x=>x[0]>=E.length).length;
 // Every edge is indispensable: its complement meets every other uniform edge.
 for(let i=0;i<E.length;i++){let missing=E[i],other=E.filter((_,j)=>j!==i),cover=W.filter(x=>!missing.includes(x));A(cover.length===C.lower-1&&other.every(e=>e.some(x=>cover.includes(x)))&&!missing.some(x=>cover.includes(x)),"missing edge countermodel");stats.missingEdgeWitnesses++;}
 for(let bad of [{...C,lower:C.lower+1},{...C,scope:C.scope+"!"},{...C,cover:C.cover.slice(1)},{...C,root:E.length+C.steps.length}]){A(!verify(n,E,bad,W,r),"mutation");stats.mutations++;}
 if(C.steps.length){let steps=JSON.parse(JSON.stringify(C.steps));steps[0][1]=0;A(!verify(n,E,{...C,steps},W,r),"zero divisor");stats.mutations++;steps=JSON.parse(JSON.stringify(C.steps));steps[0][0][0][0]=E.length;A(!verify(n,E,{...C,steps},W,r),"forward reference");stats.mutations++;}
}
for(let [n,r] of [[12,2],[12,3],[16,3],[16,4],[18,2]]){
 let W=N(n),E=sorted([...combinations(W,r)]),t=Date.now(),C=produce(n,E,W,r),p=Date.now()-t;
 t=Date.now();A(verify(n,E,C,W,r),"held proof");let v=Date.now()-t;
 t=Date.now();let set=new Set(E.map(key)),checks=0;for(let e of combinations(W,r)){checks++;A(set.has(key(e)),"direct structural check");}let direct=Date.now()-t;
 let refs=C.steps.reduce((a,s)=>a+s[0].length,0);
 A(C.steps.length<=2*E.length&&refs<=3*E.length,"linear row/reference upper");
 let missing=E.slice(1),changed={...C,scope:source(n,missing)};A(!verify(n,missing,changed,W,r),"missing source axiom");stats.mutations++;
 held.push({n,r,axioms:E.length,proofRows:C.steps.length,references:refs,lower:C.lower,receiptBytes:JSON.stringify({...C,scope:undefined}).length,sourceBytes:C.scope.length,productionMs:p,verifyMs:v,directStructuralMs:direct,directChecks:checks});
}
let q=14,ids=N(q),next=i=>Math.max(0,i-1),o=ids.map(i=>i===0?7:(i-1)%7),coarse=o.slice();coarse[1]=7;
let valid=(e,o)=>ids.every(i=>ids.every(j=>e[i]!==e[j]||(o[i]===o[j]&&e[next(i)]===e[next(j)])));
let trace=(i,o)=>ids.map(()=>{let z=o[i];i=next(i);return z;}).join(",");
let path={q,observations:new Set(o).size,pairPartitions:0,fullValid:0,coarseValid:0,fullDistinguished:0,coarseDistinguished:0};
for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let e=ids.slice();e[j]=i;path.pairPartitions++;path.fullValid+=+valid(e,o);path.coarseValid+=+valid(e,coarse);path.fullDistinguished+=+(trace(i,o)!==trace(j,o));path.coarseDistinguished+=+(trace(i,coarse)!==trace(j,coarse));}
A(valid(ids,o)&&path.pairPartitions===91&&path.fullValid===0&&path.coarseValid===1&&path.fullDistinguished===91&&path.coarseDistinguished===90,"path");
return {status:"FINITE_PASS",stats,held,path,productionMs:production,verificationMs:verification,referenceMs:reference,totalMs:Date.now()-start};
}
console.log(JSON.stringify(run(),null,2));
