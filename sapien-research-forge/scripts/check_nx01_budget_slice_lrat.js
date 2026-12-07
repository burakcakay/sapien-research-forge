function research(){
"use strict";
const now=()=>Date.now(),start=now(),assert=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),clone=x=>JSON.parse(JSON.stringify(x));
const ids=m=>{let a=[];while(m){let b=m&-m;a.push(31-Math.clz32(b));m^=b}return a};
const key=(B,U,t)=>[B,U,t].join(":"),scope=(X,q,c,s,b,w)=>JSON.stringify(["NX01/budget-slice-lrat/v1",X,q,c,s,b,w]);
let seed=0x74a12f;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
function oracle(X,q,c,s){
 const N=q.length,n=c.length,A=(1<<N)-1,F=(1<<n)-1,inf=sum(c)+1,M=new Map(),parts=new Map();
 function terminal(B){let a=ids(B);return a.every(j=>q[j]===q[a[0]])}
 function succ(B,U,t,i){let k=B+":"+i;if(!parts.has(k)){let p=new Map();for(let j of ids(B))p.set(X[j][i],(p.get(X[j][i])||0)|(1<<j));parts.set(k,[...p.values()])}let u=U^(1<<i),a=parts.get(k).map(z=>[z,u,t]);if(t)a.push([B,u,t-1]);return a}
 function V(B,U,t){let k=key(B,U,t);if(M.has(k))return M.get(k);let v=inf;if(terminal(B))v=0;else for(let i of ids(U))v=Math.min(v,inf,c[i]+Math.max(...succ(B,U,t,i).map(a=>V(...a))));M.set(k,v);return v}
 const v=V(A,F,s);return {V,succ,terminal,A,F,inf,value:v===inf?null:v,states:M.size};
}
function dimacs(n,clauses){return `p cnf ${n} ${clauses.length}\n`+clauses.map(c=>[...c,0].join(" ")).join("\n")+"\n"}
function producer(X,q,c,s,b,w,o){
 const C=sum(c),map=new Map(),nodes=[],clauses=[];
 function visit(B,U,t){
  let k=key(B,U,t);if(map.has(k))return map.get(k);let left=b-C+sum(ids(U).map(i=>c[i])),yes=o.V(B,U,t)<=left,rule,children=[];
  assert(left>=0,"budget");
  if(o.terminal(B)){assert(yes,"terminal");rule=null}
  else if(yes){let i=ids(U).find(i=>c[i]<=left&&o.succ(B,U,t,i).every(z=>o.V(...z)<=left-c[i]));assert(i!==undefined,"winning action");rule=i;children=o.succ(B,U,t,i).map(z=>visit(...z))}
  else{rule=[];for(let i of ids(U)){if(c[i]>left)continue;let z=o.succ(B,U,t,i).find(z=>o.V(...z)>left-c[i]);assert(z,"losing outcome");rule.push([i,z[2]===t?z[0]:0]);children.push(visit(...z))}}
  let v=nodes.length+1;nodes.push([B,U,t,yes,rule]);clauses.push([yes?v:-v,...children.map(j=>yes?-j:j)]);map.set(k,v);return v;
 }
 let root=visit(o.A,o.F,s);assert(nodes[root-1][3]===w,"root truth");
 clauses.push([w?-root:root]);let cnf=dimacs(nodes.length,clauses),lrat=[clauses.length+1,0,...clauses.map((_,i)=>i+1),0].join(" ")+"\n";
 return {scope:scope(X,q,c,s,b,w),nodes,cnf,lrat};
}
// Independent binder reconstructs clauses from source semantics, never calls V or producer.
// Each clause is an implication valid for the actual W valuation, not an assertion of claimed truth.
function bind(X,q,c,s,b,w,p){
 try{
 const N=q.length,n=c.length,C=sum(c),A=2**N-1,F=2**n-1,valid=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h;
 if(!valid(N,1,20)||!valid(n,1,12)||!Array.isArray(X)||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(x=>valid(x,1,Number.MAX_SAFE_INTEGER))||!Number.isSafeInteger(C)||!valid(s,0,n)||!valid(b,0,C)||typeof w!=="boolean"||!p||p.scope!==scope(X,q,c,s,b,w)||!Array.isArray(p.nodes)||!p.nodes.length)return null;
 const M=new Map(),clauses=[];let root;
 for(let k=0;k<p.nodes.length;k++){const r=p.nodes[k];if(!Array.isArray(r)||r.length!==5)return null;let [B,U,t,yes]=r;if(!valid(B,1,A)||!valid(U,0,F)||!valid(t,0,s)||typeof yes!=="boolean"||M.has(key(B,U,t)))return null;M.set(key(B,U,t),k+1);if(B===A&&U===F&&t===s)root=k+1}
 if(!root||p.nodes[root-1][3]!==w)return null;
 for(let k=0;k<p.nodes.length;k++){
  let [B,U,t,yes,r]=p.nodes[k],v=k+1,left=b-C,belief=[];for(let j=0;j<N;j++)if(B&(1<<j))belief.push(j);for(let i=0;i<n;i++)if(U&(1<<i))left+=c[i];if(left<0)return null;
  let terminal=belief.every(j=>q[j]===q[belief[0]]),cl=[yes?v:-v];
  function child(i,mask,all){
   let u=U^(1<<i),parts=[];for(let j of belief){let z=0;for(let h of belief)if(X[j][i]===X[h][i])z|=1<<h;if(!parts.includes(z))parts.push(z)}
   // The producer's order is first occurrence in source row order; no sorting needed.
   function add(z,t2){let id=M.get(key(z,u,t2));if(!id||id>=v)return false;cl.push(yes?-id:id);return true}
   if(all){for(let z of parts)if(!add(z,t))return false;return !t||add(B,t-1)}
   return mask===0?t>0&&add(B,t-1):parts.includes(mask)&&add(mask,t);
  }
  if(terminal){if(!yes||r!==null)return null}
  else if(yes){if(!valid(r,0,n-1)||!(U&(1<<r))||c[r]>left||!child(r,0,true))return null}
  else{if(!Array.isArray(r))return null;let j=0;for(let i=0;i<n;i++)if((U&(1<<i))&&c[i]<=left){let a=r[j++];if(!Array.isArray(a)||a.length!==2||a[0]!==i||!valid(a[1],0,A)||!child(i,a[1],false))return null}if(j!==r.length)return null}
  clauses.push(cl);
 }
 clauses.push([w?-root:root]);
 // Exact byte binding to ordered DIMACS; no clause reordering behind LRAT checker.
 let expected=dimacs(p.nodes.length,clauses);return expected===p.cnf?{variables:p.nodes.length,clauses:clauses.length,literals:clauses.reduce((a,c)=>a+c.length,0)}:null;
 }catch{return null}
}
// Small strict parser and ordered unit-propagation verifier for ONE empty-clause LRAT addition.
// Not general LRAT: no RAT, deletions, or additional learned clauses.
function rup(cnf,lrat){
 try{
 let lines=cnf.trimEnd().split("\n"),h=lines.shift().match(/^p cnf ([1-9]\d*) ([1-9]\d*)$/);if(!h)return false;let n=Number(h[1]),m=Number(h[2]);if(!Number.isSafeInteger(n)||!Number.isSafeInteger(m)||m!==lines.length||n>1000000)return false;
 function ints(line){if(!/^-?\d+( -?\d+)*$/.test(line))throw Error("syntax");let a=line.split(" ").map(Number);if(!a.every(Number.isSafeInteger))throw Error("range");return a}
 let C=lines.map(l=>{let a=ints(l);if(a.pop()!==0||a.some(x=>!x||Math.abs(x)>n))throw Error("clause");return a});
 let a=ints(lrat.trimEnd());if(a.length<4||a[0]!==m+1||a[1]!==0||a.pop()!==0)return false;let hints=a.slice(2),val=new Int8Array(n+1);
 for(let j=0;j<hints.length;j++){let i=hints[j];if(i<1||i>m)return false;let un=0,lit=0,sat=false;for(let x of C[i-1]){let v=val[Math.abs(x)]*Math.sign(x);if(v===1){sat=true;break}if(v===0){un++;lit=x}}if(sat||un>1)return false;if(un===0)return j===hints.length-1;val[Math.abs(lit)]=Math.sign(lit)}
 return false;
 }catch{return false}
}
function exact(X,q,c,s,value,ps){
 let C=sum(c),roots=value===null?[[C,false]]:value===0?[[0,true]]:[[value,true],[value-1,false]];
 if(value!==null&&(!Number.isSafeInteger(value)||value<0||value>C))return false;
 return Array.isArray(ps)&&ps.length===roots.length&&roots.every(([b,w],i)=>bind(X,q,c,s,b,w,ps[i])&&rup(ps[i].cnf,ps[i].lrat));
}
let S={models:0,contracts:0,thresholds:0,finite:0,impossible:0,zero:0,oracleStates:0,variables:0,clauses:0,literals:0,cnfBytes:0,lratBytes:0,skeletonBytes:0,scopeBytes:0,referenceMs:0,produceMs:0,bindMs:0,rupMs:0,rejected:0};
function test(X,q,c,s){
 let z=now(),o=oracle(X,q,c,s);S.referenceMs+=now()-z;S.contracts++;S.oracleStates+=o.states;S.finite+=o.value!==null;S.impossible+=o.value===null;S.zero+=o.value===0;
 let C=sum(c),roots=o.value===null?[[C,false]]:o.value===0?[[0,true]]:[[o.value,true],[o.value-1,false]],ps=[];
 for(let [b,w] of roots){z=now();let p=producer(X,q,c,s,b,w,o);S.produceMs+=now()-z;ps.push(p);z=now();let a=bind(X,q,c,s,b,w,p);S.bindMs+=now()-z;assert(a,"source binding");z=now();assert(rup(p.cnf,p.lrat),"ordered RUP");S.rupMs+=now()-z;S.thresholds++;S.variables+=a.variables;S.clauses+=a.clauses;S.literals+=a.literals;S.cnfBytes+=p.cnf.length;S.lratBytes+=p.lrat.length;S.skeletonBytes+=JSON.stringify(p.nodes).length;S.scopeBytes+=p.scope.length;
  let bad=clone(p);bad.nodes.pop();assert(!bind(X,q,c,s,b,w,bad),"missing node");S.rejected++;
  bad=clone(p);bad.cnf=bad.cnf.replace(/p cnf (\d+) (\d+)/,(_,x,y)=>`p cnf ${x} ${Number(y)+1}`);assert(!bind(X,q,c,s,b,w,bad),"wrong CNF");S.rejected++;
  bad=clone(p);bad.lrat=bad.lrat.replace(/ 0 (\d+) /," 0 0 ");assert(!rup(bad.cnf,bad.lrat),"invalid hint");S.rejected++;
  let cc=c.slice();cc[0]++;assert(!bind(X,q,cc,s,b,w,p),"changed scope");S.rejected++;
  let qq=q.slice();qq[0]++;assert(!bind(X,qq,c,s,b,w,p),"changed query");S.rejected++;
  let ix=p.nodes.findIndex(r=>!r[3]&&Array.isArray(r[4])&&r[4].length);if(ix>=0){bad=clone(p);bad.nodes[ix][4].pop();assert(!bind(X,q,c,s,b,w,bad),"omitted action");S.rejected++}
 }
 assert(exact(X,q,c,s,o.value,ps),"exact result");
 assert(!exact(X,q,c,s,o.value===null?0:null,ps),"wrong exact result");S.rejected++;
}
for(let j=0;j<100;j++){let N=3+rnd(6),n=2+rnd(5),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=X.map(()=>rnd(3));S.models++;for(let s=0;s<=2;s++)test(X,q,Array.from({length:n},()=>1+rnd(9)),s)}
for(let j=0;j<12;j++){let d=2+j%2,g=2+j%3,n=d*g,X=Array.from({length:2**d},(_,v)=>Array.from({length:n},(_,i)=>(v>>Math.floor(i/g))&1)),q=X.map((_,v)=>ids(v).length%2);S.models++;for(let s=0;s<=2;s++)test(X,q,Array.from({length:n},()=>1+rnd(9)),s)}
// A valid RUP refutation of the wrong CNF is NOT a proof about the source.
// Source true: two redundant observations, cheapest cost 1. Claim false at budget 1.
const X=[[0,0],[1,1]],q=[0,1],c=[1,3],s=0,b=1,w=false;
const forged={scope:scope(X,q,c,s,b,w),nodes:[[3,3,0,false,[]]],cnf:"p cnf 1 2\n-1 0\n1 0\n",lrat:"3 0 1 2 0\n"};
assert(rup(forged.cnf,forged.lrat)&&!bind(X,q,c,s,b,w,forged),"source-forgery countermodel");
// Valid source, wrong erasure omission: one observation cannot survive one erasure.
const X2=[[0],[1]],q2=[0,1],c2=[1],o=oracle(X2,q2,c2,1);
assert(o.value===null,"erasure impossible");const p=producer(X2,q2,c2,1,1,false,o);assert(exact(X2,q2,c2,1,null,[p]),"impossible receipt");
const p2=producer(X2,q2,c2,0,1,true,oracle(X2,q2,c2,0));let altered=clone(p2);altered.scope=scope(X2,q2,c2,1,1,true);altered.nodes=altered.nodes.map(r=>[r[0],r[1],1,r[3],r[4]]);
assert(rup(altered.cnf,altered.lrat)&&!bind(X2,q2,c2,1,1,true,altered),"omitted legal erasure");
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",stats:S,negative:{wrongSourceCNF_RUP:true,wrongSourceBinding:false,erasureOmissionRUP:true,erasureOmissionBinding:false},elapsedMs:now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01 P3/G0 budget proof transport, 2026-12-07. Parent 3adea609a0dd046f0f8248055952101d6a6c3827. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27. ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE, NOT FORMAL.
Purpose: export the prior exact optimum receipt to a standard propositional refutation format WITHOUT building all Bellman gates. Same finite explicit nonempty table, deterministic nondestructive labelled one-shot observations, positive integer paid costs, at most s globally visible erasures, exact query. State a=(B,U,t). At root threshold b, residual b-C+sum(U costs). W_a is the true budget feasibility predicate. For every selected source state introduce variable v_a interpreted as W_a. Source-valid clauses: terminal [v_a]; a claimed winning action i, affordable, with ALL legal successors T_i: [v_a, -v_beta for beta in T_i]; a nonterminal claimed losing state with ONE legal selected successor beta_i for EVERY affordable action: [-v_a, v_beta_i for affordable i]. Empty affordable set gives [-v_a]. These clauses are satisfied by the actual W valuation by the AND/OR recurrence, irrespective of whether node signs/claimed values are correct. The binder reconstructs exact ordered clauses from external table, checks successor legality and full branch/action coverage, strict child order, nonempty masks, root and budget. Append opposite root claim. If resulting CNF is UNSAT then actual W valuation cannot satisfy the opposite root claim. This is a sound source-to-CNF implication, not equivalence of arbitrary partial CNFs; arbitrary slices can be satisfiable. Completeness: if root claim true, choose actual winning action or actual losing successor per affordable action recursively, share states, order children before parents; each clause is unit under the preceding assignments and forces the claimed value, final opposite root unit conflicts. Thus one empty-clause LRAT addition with all input clause IDs as ordered positive RUP hints suffices for every correctly constructed slice. No SAT solver required after receipt construction. For each threshold D reachable Bellman states, selected d<=D, CNF d variables and d+1 clauses, one LRAT addition, d+1 hints. Literal count depends on branching, not just d. Integer exact optimum uses W(v) and not W(v-1), v=0 uses W(0), impossibility not W(C). Root claim remains externally bound. Proof can be replayed with independent LRAT tooling; not yet externally replayed here. Full receipt producer still uses direct Bellman, so this is proof transport not a faster optimizer. Distinct checker for ordered RUP parses DIMACS and the single empty addition; no RAT/deletions/general LRAT. JS binder and source semantics not machine-formally proved. Explicit adversarial test: wrong lower claim at cost 1 has valid RUP on forged unit CNF, source binder rejects missing affordable action; likewise dropping legal erasure yields valid RUP but invalid source binding. Never treat standalone LRAT acceptance as source theorem.

Literature: Plaisted and Greenbaum, A Structure-preserving Clause Form Translation (1986), doi:10.1016/S0747-7171(86)80028-1; Cruz-Filipe et al., Efficient Certified RAT Verification (2017), https://arxiv.org/abs/1612.02353 . Classical polarity-sensitive clause translation and LRAT; no academic priority claim. Tested seeded ternary tables and structured repeated-coordinate parity, possible duplicates. Actual local JS RUP checker, not external checker or Lean proof. Lean/lake/Coq/cadical/kissat/z3 binaries absent in checked local environment. OMEGA-006 original lineage and full archive not available; G0 OPEN, G1 LOCKED, NX-01 PARTIAL. No actual Olivia/Corsa or external agents run. Timing coarse Date.now, single run, source binding and RUP times separate, reference and proof production separate; serialization included in producer. ASCII bytes counted separately for skeleton, scope, CNF, LRAT, not total transport envelope or RAM. Strongest equal-assurance baseline, peak RAM, energy, discovery and authenticated dependency checks NOT MEASURED. NEXT: replay exact emitted ordered CNF+LRAT in independently verified checker; prove local implication rules and exact parser/binder correspondence in named proof assistant; preserve historical G0 lineage gate. No merge.
Actual run:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",
  "stats": {
    "models": 112,
    "contracts": 336,
    "thresholds": 498,
    "finite": 171,
    "impossible": 165,
    "zero": 9,
    "oracleStates": 499897,
    "variables": 12887,
    "clauses": 13385,
    "literals": 38921,
    "cnfBytes": 167219,
    "lratBytes": 43720,
    "skeletonBytes": 386185,
    "scopeBytes": 64043,
    "referenceMs": 1936,
    "produceMs": 104,
    "bindMs": 95,
    "rupMs": 22,
    "rejected": 3145
  },
  "negative": {
    "wrongSourceCNF_RUP": true,
    "wrongSourceBinding": false,
    "erasureOmissionRUP": true,
    "erasureOmissionBinding": false
  },
  "elapsedMs": 2470
}
*/
