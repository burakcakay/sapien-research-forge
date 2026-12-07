function research(){
"use strict";
const now=()=>Date.now(),start=now(),assert=(x,m)=>{if(!x)throw Error(m)},bits=x=>{let r=[];while(x){let b=x&-x;r.push(31-Math.clz32(b));x^=b}return r},pop=x=>bits(x).length;
let seed=0x3268dd;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
const stats={models:0,nonuniform:0,contracts:0,sourceNodes:0,representatives:0,relationPairs:0,strictComparisons:0,removedSuccessBranches:0,oracleStates:0,reducedStates:0,producerMs:0,receiverMs:0,oracleMs:0,reducedMs:0,negativeChecks:0};
function compile(X,q){
 const N=q.length,n=X[0].length,A=(1<<N)-1,F=(1<<n)-1,groups=Array.from({length:F+1},()=>[]),by=new Map(),nodes=[];
 const k=(b,u)=>b+((1<<N)*u);
 function add(b,u){let key=k(b,u);if(by.has(key))return by.get(key);let id=nodes.length;by.set(key,id);let states=bits(b),term=states.every(j=>q[j]===q[states[0]]),z={b,u,term,actions:[]};nodes.push(z);groups[u].push(id);
  if(!term)for(const i of bits(u)){let parts=new Map();for(let j of states)parts.set(X[j][i],(parts.get(X[j][i])||0)|(1<<j));let v=u^(1<<i);z.actions.push({i,fail:add(b,v),succ:[...parts.values()].map(c=>add(c,v))})}return id}
 add(A,F);
 let rel=nodes.map(()=>new Set());
 for(let u=0;u<=F;u++)for(const a of groups[u])for(const b of groups[u]){
  const x=nodes[a],y=nodes[b];
  if(x.term||(!y.term&&x.actions.every((p,j)=>{let r=y.actions[j];return rel[p.fail].has(r.fail)&&p.succ.every(v=>r.succ.some(w=>rel[v].has(w)))})))rel[a].add(b)
 }
 const rep=nodes.map((z,i)=>groups[z.u].find(j=>rel[i].has(j)&&rel[j].has(i)));
 const reduced=nodes.map((z,i)=>rep[i]!==i?null:z.actions.map(a=>{let v=[...new Set(a.succ.map(j=>rep[j]))];return {i:a.i,fail:rep[a.fail],succ:v.filter(j=>!v.some(k=>j!==k&&rel[j].has(k)&&!rel[k].has(j)))}}));
 return {nodes,groups,rel,rep,reduced};
}
function verify(X,q,p){
 const N=q.length,n=X[0].length,F=(1<<n)-1,A=(1<<N)-1;
 let index=new Map();
 for(let j=0;j<p.nodes.length;j++){const z=p.nodes[j],key=z.b+":"+z.u;if(!Number.isInteger(z.b)||z.b<=0||z.b>A||!Number.isInteger(z.u)||z.u<0||z.u>F||index.has(key))return false;index.set(key,j)}
 if(index.get(A+":"+F)!==0)return false;
 const seen=new Set(),queue=[0];
 for(let at=0;at<queue.length;at++){
  const j=queue[at];if(seen.has(j))continue;seen.add(j);const z=p.nodes[j],xs=bits(z.b),terminal=new Set(xs.map(x=>q[x])).size===1;if(z.term!==terminal)return false;
  if(terminal){if(z.actions.length)return false;continue}
  if(z.actions.length!==pop(z.u))return false;
  for(const i of bits(z.u)){const arr=z.actions.filter(a=>a.i===i);if(arr.length!==1)return false;const a=arr[0],u=z.u^(1<<i);
   const expected=new Set(xs.map(x=>{let b=0;for(let y of xs)if(X[x][i]===X[y][i])b|=1<<y;return index.get(b+":"+u)}));
   if(expected.has(undefined)||a.succ.length!==expected.size||new Set(a.succ).size!==expected.size||a.succ.some(x=>!expected.has(x))||a.fail!==index.get(z.b+":"+u)||a.fail===undefined)return false;
   queue.push(a.fail,...a.succ)
  }
 }
 if(seen.size!==p.nodes.length||p.rel.length!==p.nodes.length||p.rep.length!==p.nodes.length||p.reduced.length!==p.nodes.length)return false;
 // Check only claimed relation soundness; completeness is not needed for safe compression.
 for(let j=0;j<p.nodes.length;j++){let z=p.nodes[j];if(!p.rel[j].has(j))return false;for(let k of p.rel[j]){let w=p.nodes[k];if(!w||z.u!==w.u)return false;if(z.term)continue;if(w.term)return false;for(let a of z.actions){let b=w.actions.find(v=>v.i===a.i);if(!b||!p.rel[a.fail].has(b.fail)||a.succ.some(v=>!b.succ.some(t=>p.rel[v].has(t))))return false}}}
 for(let j=0;j<p.nodes.length;j++){let r=p.rep[j];if(!p.nodes[r]||p.rep[r]!==r||!p.rel[j].has(r)||!p.rel[r].has(j))return false;if(r!==j){if(p.reduced[j]!==null)return false;continue}
  let z=p.nodes[j],rr=p.reduced[j];if(!Array.isArray(rr)||rr.length!==z.actions.length)return false;
  for(let a of z.actions){let b=rr.find(v=>v.i===a.i);if(!b||b.fail!==p.rep[a.fail]||!b.succ.length||b.succ.some(v=>!a.succ.some(w=>p.rep[w]===v))||a.succ.some(w=>!b.succ.some(v=>p.rel[w].has(v))))return false}
 }
 return true
}
function direct(X,q,c,s){
 const F=(1<<c.length)-1,A=(1<<q.length)-1,INF=c.reduce((a,b)=>a+b,0)+1,m=new Map();
 function f(B,U,t){let xs=bits(B);if(xs.every(x=>q[x]===q[xs[0]]))return 0;let k=B+":"+U+":"+t;if(m.has(k))return m.get(k);let v=INF;for(let i of bits(U)){let u=U^(1<<i),part=new Map();for(let x of xs)part.set(X[x][i],(part.get(X[x][i])||0)|(1<<x));let w=0;for(let b of part.values())w=Math.max(w,f(b,u,t));if(t)w=Math.max(w,f(B,u,t-1));v=Math.min(v,INF,c[i]+w)}m.set(k,v);return v}
 const z=f(A,F,s);return {v:z===INF?null:z,states:m.size}
}
function quotient(p,c,s){
 const INF=c.reduce((a,b)=>a+b,0)+1,m=new Map();
 function f(j,t){if(p.nodes[j].term)return 0;let k=j+":"+t;if(m.has(k))return m.get(k);let z=INF;for(let a of p.reduced[j]){let w=0;for(let v of a.succ)w=Math.max(w,f(v,t));if(t)w=Math.max(w,f(a.fail,t-1));z=Math.min(z,INF,c[a.i]+w)}m.set(k,z);return z}
 const z=f(p.rep[0],s);return {v:z===INF?null:z,states:m.size}
}
function uniform(X,q){let n=X[0].length;for(let P=0;P<1<<n;P++){let m=new Map();for(let j=0;j<q.length;j++){let k=bits(P).map(i=>X[j][i]).join(",");if(!m.has(k))m.set(k,new Set());m.get(k).add(q[j])}let t=[...m.values()].map(v=>v.size===1);if(t.some(Boolean)&&!t.every(Boolean))return false}return true}
function clone(p){return {nodes:p.nodes.map(z=>({...z,actions:z.actions.map(a=>({...a,succ:a.succ.slice()}))})),groups:p.groups,rel:p.rel.map(s=>new Set(s)),rep:p.rep.slice(),reduced:p.reduced.map(r=>r&&r.map(a=>({...a,succ:a.succ.slice()})))}}
function run(X,q,weights=3){stats.models++;if(!uniform(X,q))stats.nonuniform++;let t=now(),p=compile(X,q);stats.producerMs+=now()-t;t=now();assert(verify(X,q,p),"certificate");stats.receiverMs+=now()-t;
 stats.sourceNodes+=p.nodes.length;stats.representatives+=p.rep.filter((v,i)=>v===i).length;stats.relationPairs+=p.rel.reduce((a,s)=>a+s.size,0);
 for(let i=0;i<p.nodes.length;i++){for(let j of p.rel[i])if(!p.rel[j].has(i))stats.strictComparisons++;if(p.rep[i]===i)for(let a of p.reduced[i])stats.removedSuccessBranches+=p.nodes[i].actions.find(b=>b.i===a.i).succ.length-a.succ.length}
 let bad=clone(p);bad.nodes[0].term=!bad.nodes[0].term;assert(!verify(X,q,bad),"terminal mutant");stats.negativeChecks++;
 bad=clone(p);bad.rep[0]=p.nodes.length;assert(!verify(X,q,bad),"rep mutant");stats.negativeChecks++;
 if(!p.nodes[0].term&&p.nodes[0].actions.length){bad=clone(p);bad.nodes[0].actions[0].succ=[];assert(!verify(X,q,bad),"missing source branch");stats.negativeChecks++;let r=p.rep[0];bad=clone(p);bad.reduced[r][0].succ=[];assert(!verify(X,q,bad),"missing quotient branch");stats.negativeChecks++}
 for(let w=0;w<weights;w++){let c=X[0].map(()=>w===0?1:1+rnd(9));for(let s=0;s<=2;s++){t=now();let d=direct(X,q,c,s);stats.oracleMs+=now()-t;t=now();let v=quotient(p,c,s);stats.reducedMs+=now()-t;assert(d.v===v.v,"value");stats.contracts++;stats.oracleStates+=d.states;stats.reducedStates+=v.states}}
 return p
}
for(let j=0;j<180;j++){let N=4+rnd(5),n=3+rnd(3),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=X.map(()=>rnd(3));run(X,q)}
const X=Array.from({length:8},(_,j)=>[j>>2,(j>>1)&1,j&1]),mux=X.map(([s,a,b])=>s?b:a),par=X.map(([s,a,b])=>s^a^b);
const pm=run(X,mux),pp=run(X,par);
function H(q){let edges=new Set();for(let i=0;i<X.length;i++)for(let j=0;j<i;j++)if(q[i]!==q[j]){let m=0;for(let k=0;k<3;k++)if(X[i][k]!==X[j][k])m|=1<<k;edges.add(m)}return [...edges].filter(m=>![...edges].some(k=>k!==m&&(k&m)===k)).sort((a,b)=>a-b)}
let h1=H(mux),h2=H(par),a=quotient(pm,[1,1,1],0).v,b=quotient(pp,[1,1,1],0).v;assert(String(h1)===String(h2)&&a===2&&b===3,"equal hypergraph countermodel");
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_TESTS",stats,countermodel:{sameMinimalEdges:h1,multiplexer:a,parity:b},elapsedMs:now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3, 2026-12-07. Parent 9846fd69536cc1649d050e4bcccd988e52ef69e5; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; existing draft PR #27. Scope: explicit finite nonempty deterministic nondestructive one-shot labelled observations with state-independent positive paid costs; visible erasures bounded globally; query exact. Integer masks in prototype small panels only. No G1 admission.

Analytic proof candidate. A continuation state (B,U) is a nonempty set of source rows compatible with actual outputs and unused label set. Terminal iff q constant on B. Each i in U has successful successors B intersect f_i^-1(y) for nonempty fibers and failure successor B, with U minus i in every case. Define a cost-independent preorder A<=C at the same U by backwards induction: terminal A is <= every C; otherwise C must be nonterminal, and for every i the failure successor of A is <= that of C and each success successor of A is <= at least one success successor of C. At U empty the universal condition is vacuous for two nonterminals. Reflexivity/transitivity by induction (compose witness successors). For every positive common label cost vector and every remaining erasure budget t, V(A,t)<=V(C,t): terminal cases immediate; induction gives inequality separately for each matched child and hence each maximum, then minimum over the same labels, with failure included iff t>0. Infinity allowed. Therefore mutual simulation preserves exact optimum for all such costs and budgets at once. This is sufficient, not asserted necessary for value equality. Select representative per mutual class and retain only maximal success successors under preorder (one per equivalence class). Max continuation value unchanged; use original history to select actual successful branch. A policy can be lifted by using the representative's optimal label and, on actual outcome, mapping to a dominating successor using witnesses; if actual state becomes terminal, decode its own q, never representative's q. A terminal representative forces actual terminal by definition. The receiver independently reconstructs reachable source states and partitions, verifies every claimed relation edge by smaller-U obligations, checks mutual representative coverage and checks both directions of max preservation for retained success branches (membership and domination). It needs only soundness of relation, not completeness or coarsest class claim. The producer computes the complete recursive relation; receiver not a formal kernel. Source graph may be exponentially large. With M nodes, at most M^2 comparison pairs; each checks up to n action labels and N^2 successor comparisons, assuming constant-time membership. O(M^2*n*N^2) upper bound after graph construction, O(M^2) relation storage. No general algorithmic improvement. Raw target output values remain in source; quotient is for planning not reconstruction.

Countermodel: on all eight binary triples (s,a,b), q_mux=a if s=0 else b, q_par=s XOR a XOR b. Both have identical global minimal discernibility hypergraph {{s},{a},{b}}, yet exact unit-cost no-erasure optimum 2 vs 3. Mux reads selector then selected bit; no single observation suffices. For parity every unobserved coordinate can flip the target, so all three needed. Thus same global minimal discernibility cannot certify adaptive value equality in nonuniform profiles. This is a negative result on hypergraph-only transfer, not a claim of priority.

Classical context: Doyen/Raskin 2009, antichain algorithms and simulation preorders, https://doi.org/10.2168/LMCS-5(1:5)2009 . Hyafil/Rivest 1976 https://doi.org/10.1016/0020-0190(76)90095-8 concerns expected-cost identification, not a proof of hardness of this exact variant. Independent application of classical simulation to paid erasure observation contract; no priority claim. Finite seeded random models (possible duplicates) plus two exact 8-state countermodels, three cost vectors and erasure budgets 0..2 per model. Direct Bellman does not consult quotient; receiver and producer share basic bit helpers but independent partition construction. Timings single run coarse integer milliseconds; costs exclude source acquisition and dependency review. Peak RAM, energy, discovery, strongest classical baseline and equal-assurance general performance NOT MEASURED. No actual Corsa/Olivia or formal checker; OMEGA-006 provenance UNKNOWN, G0 OPEN, G1 LOCKED, NX-01 PARTIAL. NEXT: use relation as lazy branch dominance in a held-out large structured model; compare total cold and amortized costs against equal-rights direct memoization; prioritize G0 checked source binding rather than promote new local optimization. No merge.

Actual execution:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_TESTS",
  "stats": {
    "models": 182,
    "nonuniform": 179,
    "contracts": 1638,
    "sourceNodes": 31302,
    "representatives": 11452,
    "relationPairs": 269528,
    "strictComparisons": 117100,
    "removedSuccessBranches": 24758,
    "oracleStates": 87183,
    "reducedStates": 58512,
    "producerMs": 236,
    "receiverMs": 309,
    "oracleMs": 466,
    "reducedMs": 85,
    "negativeChecks": 724
  },
  "countermodel": {
    "sameMinimalEdges": [
      1,
      2,
      4
    ],
    "multiplexer": 2,
    "parity": 3
  },
  "elapsedMs": 1783
}
*/
