/*
NX-01/G0: fresh signed relation minimum-carrier contract, 2026-12-05.
Parent e0989e04a0b772edd0ec5ce5bb2b943445124556; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Scope: classical nonempty carriers, at least one named constant, no unique-name
axiom, no explicit equality/disequality/function symbols, only ground positive P
and negative N pins of a reflexive transitive (optionally symmetric) relation R.
This does not implement negative free logic or close historical OMEGA-006/G0.

THEOREM 1: For an equivalence relation, let C be connected components of the
undirected positive edges P, and G the graph on C with an edge for every negative
pin. A loop makes the contract inconsistent; otherwise minimum carrier size is
exactly chi(G). Proof: every model maps positive components to R-equivalence
classes, adjacent components to distinct classes; hence chi(G) <= number of
classes <= carrier size. Conversely a proper coloring gives a model with one
element per color and R interpreted as identity. No explicit inequality pins
between constants are assumed. Unrestricted satisfiability is just loop
detection after union-find; k-bounded satisfiability is NP-complete for variable
k (graph coloring, Karp 1972 DOI 10.1007/978-1-4684-2001-2_9); certificate is a
coloring. Even pure negative pins suffice for the reduction.

THEOREM 2: For a preorder (or equivalence), for any proposed equality partition
pi of names, take the reflexive transitive closure of positive edges on blocks
(and add reversals when symmetry required). A model with exactly this name
partition exists iff none of the negative pins is in that closure. Proof:
necessity by preservation of R along the mapped positive paths; sufficiency by
taking the blocks as carrier and closure as R. Any model restricts to the image
of its names, preserving the universal axioms and ground pins. Therefore the
minimum carrier is the minimum block count of a feasible partition. Bound n
for any satisfiable contract. In the preorder case one cannot simply combine
individually safe equality merges: P={bRc}, N={not aRd}, merge a=b and c=d:
both separately feasible, jointly infeasible. Verified below.

SIGNED QUERIES: define mu(T) as minimum carrier or infinity if inconsistent.
For q=R(a,b), mu+ = mu(T+q), mu- = mu(T+not q).
Both infinite => inconsistent; only mu- infinite => entails q; only mu+
infinite => entails not q; both finite => neither entailed. Under equivalence
and a consistent base, mu- is chromatic number after adding edge, mu+ after
contracting vertices, with loops interpreted as infinity. Same component
special case: adding loop inconsistent, contraction no-op. Adjacent components
special case: contraction creates loop. Positive and negative witnesses checked
against original pins, not against a claimed graph. Minimal-model truth is NOT
universal entailment: two unpinned names have a one-element minimum model with
R true but a two-element countermodel. C5: clique lower bound 2 < chi=3.
This is a classical graph-coloring reduction and independent synthesis for
NEXUS (not an academic priority claim). Related prior Horn: Dowling/Gallier
1984 DOI 10.1016/0743-1066(84)90014-1.

Experiment: all ternary undirected pin profiles on four names for equivalence;
all ternary directed off-diagonal profiles on three names for preorder. For each
scope test base and both signs of every ordered query including loops.
Independent oracle enumerates labelled carrier relation matrices and name maps
and records the minimum carrier for each induced truth table. Eq oracle uses
identity relation only, justified by theorem 1 (all induced equivalences can
be realized as identity on classes); no direct arbitrary equivalence enumeration.
Preorder oracle includes every reflexive transitive matrix on k<=n. Solver
uses quotient coloring or partition+closure, not oracle. Lower minimality
crosschecked only in finite panel; no external formal checker. Witness checker
is internal, not a hardened untrusted-wire receiver. Mutations set invalid k=0.
No benchmark or speedup: total panel times only, peak RAM/energy/dependency
authentication/discovery/precompute/individual verification costs unmeasured.
No actual Corsa/Olivia invocation. NX-01 PARTIAL, G0 OPEN/G1 LOCKED.
NEXT: formalize signed scope and graph/closure theorem, independently check
k-bounded UNSAT via certified coloring/SAT proof; obtain original provenance.
*/
function run(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pairs=(n,directed)=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>[i,j])).flat().filter(([i,j])=>directed?i!==j:i<j);
 function partitions(n,fn){const a=[0];function rec(k){if(a.length===n){fn(a.slice(),k);return;}for(let c=0;c<=k;c++){a.push(c);rec(Math.max(k,c+1));a.pop()}}rec(1)}
 const min=(a,b)=>a===null?b:b===null?a:Math.min(a,b);
 function graph(n,P,N){
  let d=Array.from({length:n},(_,i)=>i);const root=i=>d[i]===i?i:root(d[i]);
  for(const [a,b] of P)d[root(a)]=root(b);
  const roots=[...new Set(d.map((_,i)=>root(i)))], map=d.map((_,i)=>roots.indexOf(root(i)));
  const E=N.map(([a,b])=>[map[a],map[b]]);
  if(E.some(([a,b])=>a===b))return null;
  return {map,v:roots.length,E};
 }
 function eqSolve(n,P,N){
  const g=graph(n,P,N);if(!g)return null;
  for(let k=1;k<=g.v;k++){
   const a=[];function visit(){
    const u=a.length;if(u===g.v)return a.slice();
    for(let c=0;c<Math.min(k,1+(a.length?Math.max(...a)+1:0));c++){
     if(g.E.some(([i,j])=>(i===u&&a[j]===c)||(j===u&&a[i]===c)))continue;
     a.push(c);const z=visit();a.pop();if(z)return z;
    }return null;
   }
   const z=visit();if(z)return {k,labels:g.map.map(i=>z[i])};
  }throw Error("color");
 }
 function preSolve(n,P,N){
  let best=null;
  partitions(n,(a,k)=>{
   if(best&&k>=best.k)return;
   const M=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>i===j));
   for(const [i,j] of P)M[a[i]][a[j]]=true;
   for(let t=0;t<k;t++)for(let i=0;i<k;i++)for(let j=0;j<k;j++)M[i][j] ||= M[i][t]&&M[t][j];
   if(N.some(([i,j])=>M[a[i]][a[j]]))return;
   best={k,labels:a,M};
  });return best;
 }
 function witness(n,P,N,z,eq){
  if(!z||z.labels.length!==n||!Number.isInteger(z.k)||z.k<1||z.labels.some(x=>!Number.isInteger(x)||x<0||x>=z.k))return false;
  const R=(i,j)=>eq?z.labels[i]===z.labels[j]:z.M[z.labels[i]][z.labels[j]];
  if(!eq){if(z.M.length!==z.k||z.M.some(r=>r.length!==z.k||r.some(v=>typeof v!=="boolean")))return false;
   for(let i=0;i<z.k;i++){if(!z.M[i][i])return false;for(let j=0;j<z.k;j++)for(let t=0;t<z.k;t++)if(z.M[i][j]&&z.M[j][t]&&!z.M[i][t])return false;}}
  return P.every(([i,j])=>R(i,j))&&N.every(([i,j])=>!R(i,j));
 }
 // Independent oracle: enumerate ALL labelled carrier relations and maps into k
 // elements, retaining the minimum carrier size per induced truth table.
 function oracle(n,eq){
  const out=new Map();
  for(let k=1;k<=n;k++){
   const arcs=pairs(k,true),limit=eq?1:2**arcs.length;
   for(let bits=0;bits<limit;bits++){
    const R=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>i===j));
    for(let j=0;j<arcs.length;j++)if(bits&(1<<j)){const [a,b]=arcs[j];R[a][b]=true}
    if(R.some((r,i)=>r.some((v,j)=>!v&&r.some((w,t)=>w&&R[t][j]))))continue;
    for(let code=0;code<k**n;code++){
     let v=code,a=[];for(let i=0;i<n;i++){a.push(v%k);v=Math.floor(v/k)}
     let m=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(R[a[i]][a[j]])m|=1<<(i*n+j);
     if(!out.has(m))out.set(m,k);
    }
   }
  }return [...out];
 }
 function all(n,eq){
  const E=pairs(n,!eq),O=oracle(n,eq),solve=eq?eqSolve:preSolve;
  let scopes=0,checks=0,witnesses=0,unsat=0,unknown=0,mutations=0,consistent=0,decided=0;
  const start=Date.now();
  for(let code=0;code<3**E.length;code++){
   let v=code,P=[],N=[];for(const e of E){const c=v%3;v=Math.floor(v/3);if(c===1)P.push(e);if(c===2)N.push(e)}
   const has=(m,[i,j])=>!!(m&(1<<(i*n+j)));
   const admissible=O.filter(([m])=>P.every(e=>has(m,e))&&N.every(e=>!has(m,e)));
   function check(p,q,expected){
    let z=solve(n,p,q);assert((z?z.k:null)===expected,"minimum mismatch");
    checks++;if(z){assert(witness(n,p,q,z,eq),"witness");witnesses++;
      assert(!witness(n,p,q,{...z,k:0},eq),"mutation");mutations++;
    }else unsat++;
   }
   const expected=admissible.reduce((m,[_,k])=>min(m,k),null);
   check(P,N,expected);scopes++;if(expected!==null)consistent++;
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const e=[i,j];let t=null,f=null;
    for(const [m,k] of admissible)if(has(m,e))t=min(t,k);else f=min(f,k);
    check([...P,e],N,t);check(P,[...N,e],f);
    if(t!==null&&f!==null)unknown++;else if(t!==null||f!==null)decided++;
   }
  }
  return {n,eq,oracleTruthTables:O.length,scopes,consistent,checks,witnesses,unsat,unknown,decided,mutations,elapsedMs:Date.now()-start};
 }
 const eq=all(4,true),pre=all(3,false);
 // Pairwise safe merges can be jointly unsafe for directed reachability.
 const P=[[1,2]],N=[[0,3]];
 function feasiblePartition(a){const k=Math.max(...a)+1,M=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>i===j));for(const [i,j] of P)M[a[i]][a[j]]=true;for(let t=0;t<k;t++)for(let i=0;i<k;i++)for(let j=0;j<k;j++)M[i][j] ||= M[i][t]&&M[t][j];return N.every(([i,j])=>!M[a[i]][a[j]])}
 const merge=[feasiblePartition([0,0,1,2]),feasiblePartition([0,1,2,2]),feasiblePartition([0,0,1,1])];assert(merge.join()==="true,true,false","merge");
 const C5=Array.from({length:5},(_,i)=>[i,(i+1)%5]),z=eqSolve(5,[],C5);assert(z.k===3&&witness(5,[],C5,z,true),"C5");
 let family=[];for(let n=2;n<=12;n++){const E=pairs(n,false),K=eqSolve(n,[],E);assert(K.k===n,"clique");family.push(K.k)}
 // Cheapest model is not a certificate of universal query truth.
 assert(eqSolve(2,[],[]).k===1&&eqSolve(2,[],[[0,1]]).k===2,"minimum versus entailment");
 return {status:"ANALYTIC_PROOF_FINITE_TEST_NOT_FORMAL",eq,pre,merge,C5:z,cliqueFamily:family};
}
console.log(JSON.stringify(run(),null,2));
// Recorded V8 execution: {"status":"ANALYTIC_PROOF_FINITE_TEST_NOT_FORMAL","eq":{"n":4,"eq":true,"oracleTruthTables":15,"scopes":729,"consistent":470,"checks":24057,"witnesses":9070,"unsat":14987,"unknown":1080,"decided":6440,"mutations":9070,"elapsedMs":159},"pre":{"n":3,"eq":false,"oracleTruthTables":29,"scopes":729,"consistent":586,"checks":13851,"witnesses":6772,"unsat":7079,"unknown":912,"decided":4362,"mutations":6772,"elapsedMs":232},"merge":[true,true,false],"C5":{"k":3,"labels":[0,1,0,1,2]},"cliqueFamily":[2,3,4,5,6,7,8,9,10,11,12]}
