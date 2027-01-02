/*
NX-01/G0: fresh OMEGA-006 ground Horn proof receipts (not historical recovery).
Parent f4c09f871d573986bc5f9fdca6d55c64339ad335; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Source claim reconstructed from the research ledger: reflexive/symmetric/transitive R,
R(a,o), R(b,o) entail R(a,b); without symmetry a separated fork is possible.
No private source bytes copied. Historical AST/translator/proof terms remain UNKNOWN.
Scope: classical, total binary relation, finite nonempty named carrier, no functions
or equality in Horn rules. Names may alias in other models. Not negative free logic.
Theorem: close positive facts under the selected universal R/S/T axioms. Each added
edge has a local ground proof; induction makes every edge valid under every
interpretation of the names, including aliases. The closure itself, on distinct
names, is a model. Hence a missing edge has a countermodel of at most n named
elements, even among arbitrary nonempty carriers. With negative ground pins,
inconsistency iff closure contains a forbidden edge. Otherwise the same model
satisfies the pins; positive ground entailment iff edge is in closure.
This is classical finite Horn reasoning (Dowling/Gallier, 1984,
https://doi.org/10.1016/0743-1066(84)90014-1), not a novelty claim.
Certificate: sequence of edges, each from a fact, reflexivity, symmetry or
transitivity, with prior indices; or an explicit full relation countermodel.
Receiver uses external scope, not producer-supplied goal. INCONSISTENT is distinct
from ENTAILS; ENTAILS proves the target but does not assert consistency.
No missing edge proves a universal negative. No G0 closure or Corsa integration.
Exact fork: in a preorder, a->o,b->o and neither a->b nor b->a imply a,b,o
pairwise distinct (each possible equality contradicts one absent edge using
reflexivity or a fork edge). Three suffice: identity plus a->o,b->o. If only
a->b is forbidden, two suffice (o=a, b->a); one impossible by reflexivity.
With symmetry one fork edge reverses and transitivity yields a->b.
For equivalence relations, R(a,b) iff rows R(a,.) and R(b,.) equal; forward
uses symmetry/transitivity both ways, reverse evaluates at a and uses symmetry.
Without symmetry forward fails on the two-point preorder 0->1 with loops.
Classical mathematical proof, not mechanically verified checker.
Independent solver on this run: installed libz3 4.13.3.0, Python ctypes C API,
quantified uninterpreted sort and relation. Six queries: symmetric fork UNSAT
(proof text 20635 bytes); preorder separated fork SAT; preorder separated fork
with a=b or a=o or b=o UNSAT (14155 bytes); R(a,b),R(a,o),not R(b,o)
under equivalence UNSAT (15234 bytes); equal rows and not R(a,b) UNSAT
(5008 bytes); forward row counterexample without symmetry SAT.
Solver proof objects generated but NOT independently replayed. These are fresh
checks, not proof of identity with missing OMEGA-006 source. Reconstruct SMT
with universal axioms described above, declare a,b,o and assert listed conditions.
Reference: de Moura/Bjorner 2008 https://doi.org/10.1007/978-3-540-78800-3_24.
Local test below enumerates all 512 base edge masks and 8 axiom profiles at n=3,
uses independent whole-model enumeration, including optional one negative pin.
No performance claim: naive closure; classical linear Horn on explicit ground
rules is stronger. Grounding transitivity can cost O(n^3); n<=3 in exhaustive
panel. Peak RAM, energy, source acquisition, parsing, dependency verification,
production costs not measured. G0 OPEN/G1 LOCKED; NX-01 PARTIAL.
NEXT: original provenance or explicitly versioned fresh formal proof, actual
Corsa/formally verified external checker; no synthetic optimization churn.
*/
function run(){
 const req=(b,m)=>{if(!b)throw Error(m)};
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const dense=(a)=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
 const bit=(v,i)=>Math.floor(v/2**i)%2;
 const has=(m,i)=>bit(m,i)===1;
 const valid=s=>s&&Number.isInteger(s.n)&&s.n>=1&&s.n<=3&&Number.isInteger(s.flags)&&s.flags>=0&&s.flags<8&&Number.isInteger(s.facts)&&s.facts>=0&&s.facts<2**(s.n*s.n)&&Number.isInteger(s.neg)&&s.neg>=-1&&s.neg<s.n*s.n&&Number.isInteger(s.goal)&&s.goal>=0&&s.goal<s.n*s.n;
 function model(s,m){
  if(!Number.isInteger(m)||m<0||m>=2**(s.n*s.n))return false;
  const n=s.n, e=(a,b)=>has(m,a*n+b);
  for(let i=0;i<n*n;i++)if(has(s.facts,i)&&!has(m,i))return false;
  if(s.neg>=0&&has(m,s.neg))return false;
  for(let a=0;a<n;a++){if((s.flags&1)&&!e(a,a))return false;
   for(let b=0;b<n;b++){if((s.flags&2)&&e(a,b)&&!e(b,a))return false;
    for(let c=0;c<n;c++)if((s.flags&4)&&e(a,b)&&e(b,c)&&!e(a,c))return false;
   }
  }return true;
 }
 function produce(s){
  req(valid(s),"scope");const n=s.n,trace=[],seen=new Map();
  function add(e,rule,p=[]){if(seen.has(e))return false;seen.set(e,trace.length);trace.push([e,rule,...p]);return true}
  for(let i=0;i<n*n;i++)if(has(s.facts,i))add(i,"fact");
  if(s.flags&1)for(let i=0;i<n;i++)add(i*n+i,"refl");
  let change=true;while(change){change=false;
   for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    let j=a*n+b;if(!seen.has(j))continue;
    if(s.flags&2)change=add(b*n+a,"sym",[seen.get(j)])||change;
    if(s.flags&4)for(let c=0;c<n;c++){let k=b*n+c;if(seen.has(k))change=add(a*n+c,"trans",[seen.get(j),seen.get(k)])||change;}
   }
  }
  if(seen.has(s.neg))return {kind:"INCONSISTENT",trace,at:seen.get(s.neg)};
  if(seen.has(s.goal))return {kind:"ENTAILS",trace,at:seen.get(s.goal)};
  return {kind:"NOT_ENTAILED",relation:[...seen.keys()].reduce((m,e)=>m+2**e,0)};
 }
 function receive(s,p){
  if(!valid(s)||!p||typeof p!=="object")return false;
  const n=s.n,kind=p.kind;
  if(kind==="NOT_ENTAILED")return model(s,p.relation)&&!has(p.relation,s.goal);
  if(kind!=="ENTAILS"&&kind!=="INCONSISTENT")return false;
  if(!dense(p.trace)||p.trace.length>n*n||!Number.isInteger(p.at)||p.at<0||p.at>=p.trace.length)return false;
  const known=[],edges=new Set();
  for(const line of p.trace){
   if(!dense(line))return false;
   const [e,r,i,j]=line;
   if(!Number.isInteger(e)||e<0||e>=n*n||edges.has(e))return false;
   const prior=k=>Number.isInteger(k)&&k>=0&&k<known.length;
   const a=Math.floor(e/n),b=e%n;
   let ok=false;
   if(r==="fact")ok=line.length===2&&has(s.facts,e);
   if(r==="refl")ok=line.length===2&&!!(s.flags&1)&&a===b;
   if(r==="sym")ok=line.length===3&&!!(s.flags&2)&&prior(i)&&known[i]===b*n+a;
   if(r==="trans")ok=line.length===4&&!!(s.flags&4)&&prior(i)&&prior(j)&&Math.floor(known[i]/n)===a&&known[i]%n===Math.floor(known[j]/n)&&known[j]%n===b;
   if(!ok)return false;
   known.push(e);edges.add(e);
  }
  return known[p.at]===(kind==="ENTAILS"?s.goal:s.neg);
 }
 const counts={baseScopes:0,queries:0,negativePinQueries:0,entails:0,countermodels:0,inconsistent:0,mutationRejected:0,mutationAcceptedButValid:0};
 const start=Date.now();
 function oracleModel(n,flags,m){
  // Independent by Boolean matrix multiplication and row/column predicates.
  let M=Array.from({length:n},(_,a)=>Array.from({length:n},(_,b)=>!!(m&(1<<(a*n+b)))));
  if((flags&1)&&M.some((r,a)=>!r[a]))return false;
  if((flags&2)&&M.some((r,a)=>r.some((v,b)=>v!==M[b][a])))return false;
  if((flags&4)&&M.some((r,a)=>r.some((v,b)=>!v&&r.some((w,c)=>w&&M[c][b]))))return false;
  return true;
 }
 const n=3, N=1<<(n*n);
 for(let flags=0;flags<8;flags++){
  const models=Array.from({length:N},(_,m)=>m).filter(m=>oracleModel(n,flags,m));
  for(let facts=0;facts<N;facts++){
   counts.baseScopes++;
   const supers=models.filter(m=>(m&facts)===facts);
   for(let neg=-1;neg<n*n;neg++){
    const admissible=neg<0?supers:supers.filter(m=>!(m&(1<<neg)));
    for(let goal=0;goal<n*n;goal++){
     const s={n,flags,facts,neg,goal},p=produce(s);
     const expected=admissible.length===0?"INCONSISTENT":admissible.every(m=>m&(1<<goal))?"ENTAILS":"NOT_ENTAILED";
     req(p.kind===expected&&receive(s,p),"oracle mismatch");
     counts.queries++;if(neg>=0)counts.negativePinQueries++;
     counts[{ENTAILS:"entails",NOT_ENTAILED:"countermodels",INCONSISTENT:"inconsistent"}[p.kind]]++;
     // Mandatory invalid packet mutations, one per exact query.
     let bad=p.kind==="NOT_ENTAILED"?{...p,relation:p.relation|1<<goal}:{...p,at:p.trace.length};
     req(!receive(s,bad),"mutation");counts.mutationRejected++;
     // Independently check cross-scope binding for all accepted reuses:
     // changing the target may leave a logically valid receipt; not inherently bad.
     const s2={...s,goal:(goal+1)%(n*n)};
     if(receive(s2,p)){
       req(p.kind==="INCONSISTENT"?admissible.length===0:p.kind==="ENTAILS"?admissible.every(m=>m&(1<<s2.goal)):admissible.some(m=>!(m&(1<<s2.goal))),"invalid reused claim");
       counts.mutationAcceptedButValid++;
     }
    }
   }
  }
 }
 // Minimal fork witnesses and exact cardinality, arbitrary names may alias.
 let forkCounts=[];
 for(let n=1;n<=3;n++){let one=0,both=0;for(let m=0;m<2**(n*n);m++)if(oracleModel(n,5,m))for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let o=0;o<n;o++){
   const e=(x,y)=>!!(m&(1<<(x*n+y)));if(e(a,o)&&e(b,o)&&!e(a,b)){one++;if(!e(b,a))both++}
  }forkCounts.push({n,one,both})}
 req(!forkCounts[0].one&&forkCounts[1].one>0&&!forkCounts[1].both&&forkCounts[2].both>0,"fork bound");
 const s={n:3,flags:7,facts:(1<<2)|(1<<5),neg:-1,goal:1},p=produce(s);
 req(p.kind==="ENTAILS"&&receive(s,p),"omega fresh");
 req(!receive({...s,flags:5},p),"sym scope");
 let hole={...p,trace:p.trace.slice()};delete hole.trace[0];req(!receive(s,hole),"sparse trace");
 const out={status:"FRESH_HORN_ANALYTIC_AND_FINITE_NOT_FORMAL",counts,forkCounts,omegaProof:p,extraRejected:2,elapsedMs:Date.now()-start};
 return out;
}

// Recorded execution (V8, wall clock, not a benchmark):
// {"status":"FRESH_HORN_ANALYTIC_AND_FINITE_NOT_FORMAL","counts":{"baseScopes":4096,"queries":368640,"negativePinQueries":331776,"entails":73032,"countermodels":49800,"inconsistent":245808,"mutationRejected":368640,"mutationAcceptedButValid":268754},"forkCounts":[{"n":1,"one":0,"both":0},{"n":2,"one":2,"both":0},{"n":3,"one":66,"both":6}],"omegaProof":{"kind":"ENTAILS","trace":[[2,"fact"],[5,"fact"],[0,"refl"],[4,"refl"],[8,"refl"],[6,"sym",0],[7,"sym",1],[3,"trans",1,5],[1,"trans",0,6]],"at":8},"extraRejected":2,"elapsedMs":14001}
console.log(JSON.stringify(run(),null,2));
