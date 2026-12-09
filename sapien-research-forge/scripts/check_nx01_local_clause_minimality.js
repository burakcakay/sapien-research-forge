/*
NX-01 / G0: exact local clause capacity, 2026-12-09.
Parent 5770643a57ef421aeea99f8fe7d2d731f8f45d66; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9, draft PR #27.
Archived budget-slice dependency: sapien-research-forge/scripts/check_nx01_budget_slice_lrat.js, blob 64beb6b50433a0a6175c5e4d88e8e63f3cd1ee6d.
Scope: nonterminal AND/OR node w iff OR over legal actions of AND over
successor truth bits. Distinct child variables arbitrary and independent
for this LOCAL schema; no assumptions about downstream semantic
dependencies. Terminal true is a separate unit.

THEOREM (analytic, not machine-formal).
For successor hypergraph H and S a subset of child variables:
  (w OR OR_{u in S} not u) valid iff some edge E is contained in S.
  (not w OR OR_{u in S} u) valid iff S intersects every edge.
Proof: if all bits in S are true, the least compatible true set is S;
if all bits in S are false, the greatest compatible true set is U\S.
Monotonicity gives both directions and explicit falsifying valuations
for invalid clauses. Handles empty H and empty edge by standard
empty OR=false, empty AND=true. In a mixed-sign clause with head w
only negative child literals are needed; with head not w only positive
child literals are needed. This follows by those same extremal
assignments with the other child literals set to false. A child-only
non-tautological clause is impossible because every child valuation
extends uniquely to w. Thus all prime implicates are the two families:
inclusion-minimal edges and inclusion-minimal transversals.
Each prime has a private invalid graph valuation: w=false and true
set equal to a minimal edge; or w=true and false set equal to a minimal
transversal. It falsifies exactly its corresponding prime clause.
Every non-tautological valid clause contains a prime subclause, so no
clause can exclude two such private valuations. Hence the number of
prime clauses is also the exact minimum clause count for a CNF
representing the entire LOCAL graph without auxiliary variables.

COROLLARIES. For m disjoint nonempty legal successor sets of sizes k_i:
m+product(k_i) clauses necessary and sufficient for full local CNF;
every negative local certificate needs at least m child literals, and
one per action suffices. In the actual one-shot labelled profile the
remaining-label set U loses a different label for each action, so
successor triples from distinct actions are disjoint. Existing negative
slice already attains this local lower bound; no more local shortening
is possible under independent-child semantics. Positive clauses are
prime too, though some actions have more children than others. A proof
using relations among downstream values or auxiliary variables is NOT
subject to this local clause bound. With shared successor IDs in a
different general action graph, minimum negative length is minimum
hitting set (NP-hard by taking a graph's edges as action sets, vertex
cover). A common child can reduce m to 1. No claim that arbitrary
hypergraphs are realizable in the labelled source profile. Minimum
and inclusion-minimal are different. For m disjoint pairs, exact
aux-free CNF has m+2^m clauses. Existential action bits a_i reduce to
3m+1: w implies OR a_i (1), each a_i implies both children (2m),
both children imply w (m). Projection onto w and child bits is exact
by choosing a_i for a true edge when w is true, otherwise all false.
This is a known extension/duality principle, not a new complexity
separation or general capacity gain. Root-value agreement alone
cannot establish local rule validity: w=a OR b, actual a=b=0 makes
(not w OR a) true; a=0,b=1,w=1 falsifies it.

Literature: Fredman/Khachiyan 1996 DOI 10.1006/jagm.1996.0062,
Eiter/Gottlob 1995 DOI 10.1137/S0097539793250299. Standard monotone
Boolean duality and transversal theory; no priority claim.
CakePB source/version: https://gitlab.com/MIAOresearch/software/cakepb
and Koops et al. CP2025 DOI 10.4230/LIPIcs.CP.2025.21. Lean/CakePB
not installed; GitLab and raw GitHub DNS fail in local container;
pinned public CakePB archive also inaccessible through download route.
No external worker, no actual Olivia/Corsa, no original OMEGA-006.
Actual V8 execution: exhaustive all hypergraphs on 0..4 labelled
vertices incl empty edge/family, counts are labelled not isomorphism
classes. Mixed clause checks through n=3. Actual archived producer,
binder and RUP function loaded from pinned source via function
extraction (not old full harness); separate reconstruction checks
every emitted local clause and every child-literal deletion under
the schema. 39 seeded model rows, not uniqueness-checked; thresholds
not independent models. No hardware performance claim. Total audit
wall time only, not verification or production benchmark.
Energy, peak RAM, discovery, dependency authentication, acquisition,
independent external formal check and equal-assurance costs NOT
MEASURED. G0 OPEN/G1 LOCKED; NX-01 PARTIAL. No merge.
NEXT: stop optimizing prime local clauses in fixed-label source;
external CakePB/Lean with actual source binding, or certified cross-action
quotient that demonstrates total resource gains with independent witnesses.
Run: node check_nx01_local_clause_minimality.js [archived dependency path]
Actual final V8 output:
{
  "status": "ANALYTIC_AND_FINITE_NOT_FORMAL",
  "stats": {
    "hypergraphs": 65814,
    "clauseMasks": 2101396,
    "semanticValuations": 16793874,
    "primeClauses": 176794,
    "privateWitnesses": 176794,
    "mixedClauses": 14140,
    "exactFormulaValuations": 2101396,
    "sourceContracts": 108,
    "sourceThresholds": 140,
    "sourceNodes": 957,
    "sourceNonterminal": 797,
    "sourceDeletionCountermodels": 1324,
    "sharedFamilyChecks": 7
  },
  "disjointPairs": [
    {
      "actions": 1,
      "minimalPositive": 1,
      "minimalNegative": 2,
      "minimumClauses": 3,
      "extensionClauses": 4
    },
    {
      "actions": 2,
      "minimalPositive": 2,
      "minimalNegative": 4,
      "minimumClauses": 6,
      "extensionClauses": 7
    },
    {
      "actions": 3,
      "minimalPositive": 3,
      "minimalNegative": 8,
      "minimumClauses": 11,
      "extensionClauses": 10
    },
    {
      "actions": 4,
      "minimalPositive": 4,
      "minimalNegative": 16,
      "minimumClauses": 20,
      "extensionClauses": 13
    },
    {
      "actions": 5,
      "minimalPositive": 5,
      "minimalNegative": 32,
      "minimumClauses": 37,
      "extensionClauses": 16
    },
    {
      "actions": 6,
      "minimalPositive": 6,
      "minimalNegative": 64,
      "minimumClauses": 70,
      "extensionClauses": 19
    },
    {
      "actions": 7,
      "minimalPositive": 7,
      "minimalNegative": 128,
      "minimumClauses": 135,
      "extensionClauses": 22
    }
  ],
  "sharedEightActions": {
    "negativeMinimum": 1,
    "disjointUpper": 8
  },
  "elapsedMs": 3102
}
*/
function audit(archived){
"use strict";
const start=Date.now(),check=(x,m)=>{if(!x)throw Error(m)},sub=(x,y)=>(x&y)===x,pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const stats={hypergraphs:0,clauseMasks:0,semanticValuations:0,primeClauses:0,privateWitnesses:0,mixedClauses:0,exactFormulaValuations:0,sourceContracts:0,sourceThresholds:0,sourceNodes:0,sourceNonterminal:0,sourceDeletionCountermodels:0,sharedFamilyChecks:0};
function local(edges,n){
 const M=1<<n,F=M-1,truth=Array.from({length:M},(_,x)=>edges.some(e=>sub(e,x))),plus=[],minus=[];
 stats.hypergraphs++;
 for(let s=0;s<M;s++){
  let p=true,m=true;
  for(let x=0;x<M;x++){if(sub(s,x)&&!truth[x])p=false;if(truth[x]&&!(s&x))m=false;stats.semanticValuations++}
  check(p===edges.some(e=>sub(e,s)),"positive characterization");
  check(m===edges.every(e=>e&s),"negative characterization");
  if(p&&Array.from({length:n},(_,i)=>i).every(i=>!(s>>i&1)||!truth[s^(1<<i)]))plus.push(s);
  if(m&&Array.from({length:n},(_,i)=>i).every(i=>!(s>>i&1)||truth[F^(s^(1<<i))]))minus.push(s);
  stats.clauseMasks+=2;
 }
 stats.primeClauses+=plus.length+minus.length;
 for(let x=0;x<M;x++)for(let w=0;w<2;w++){
  const violated=(w?minus.filter(t=>!(t&x)):plus.filter(t=>sub(t,x))).length;
  check((violated===0)===(Boolean(w)===truth[x]),"prime CNF equivalence");stats.exactFormulaValuations++;
 }
 for(let s of plus){check(truth[s]&&plus.filter(t=>sub(t,s)).length===1,"private +");stats.privateWitnesses++}
 for(let s of minus){check(!truth[F^s]&&minus.filter(t=>!(t&(F^s))).length===1,"private -");stats.privateWitnesses++}
 if(n<=3)for(let p=0;p<M;p++)for(let m=0;m<M;m++)if(!(p&m))for(let w=0;w<2;w++){
  let valid=true;for(let x=0;x<M;x++)if(truth[x]!==Boolean(w)&&!(p&x)&&sub(m,x))valid=false;
  check(valid===(w?truth[m]:!truth[F^p]),"mixed-sign characterization");stats.mixedClauses++;
 }
}
for(let n=0;n<=4;n++){const M=1<<n;for(let f=0;f<(1<<M);f++){const E=[];for(let e=0;e<M;e++)if((f>>>e)&1)E.push(e);local(E,n)}}
const family=[];
for(let m=1;m<=7;m++){const E=Array.from({length:m},(_,i)=>3<<(2*i)),F=(1<<(2*m))-1;let k=0;
 for(let s=0;s<=F;s++)if(E.every(e=>e&s)&&E.every(e=>pc(e&s)===1))k++;
 check(k===2**m,"disjoint pairs");family.push({actions:m,minimalPositive:m,minimalNegative:k,minimumClauses:m+k,extensionClauses:3*m+1});stats.sharedFamilyChecks++}
const shared=Array.from({length:8},(_,i)=>1|(1<<(i+1)));
check(shared.every(e=>e&1),"shared child");
check(!(2&1)&&((2&3)!==0),"invalid negative clause countervaluation");
const split=archived.indexOf("let S={models:");
check(split>0,"archive layout");
const old=new Function(archived.slice(0,split)+"return {oracle,producer,bind,rup}; } return research();")();
let seed=0x1a39c87;
const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
const ids=(m,n)=>Array.from({length:n},(_,i)=>i).filter(i=>m&(1<<i));
const key=(b,u,t)=>[b,u,t].join(":");
const models=[{X:[[0,0],[1,1]],q:[0,1],c:[1,3]},{X:[[0],[1]],q:[0,1],c:[1]},{X:[[0,0],[1,0]],q:[0,1],c:[1,1]}];
for(let j=0;j<36;j++){const N=2+rand(5),n=1+rand(5);models.push({X:Array.from({length:N},()=>Array.from({length:n},()=>rand(3))),q:Array.from({length:N},()=>rand(3)),c:Array.from({length:n},()=>1+rand(4))})}
for(const {X,q,c} of models)for(let s=0;s<=Math.min(2,c.length);s++){
 stats.sourceContracts++;const o=old.oracle(X,q,c,s),C=c.reduce((a,b)=>a+b,0);
 const roots=o.value===null?[[C,false]]:o.value===0?[[0,true]]:[[o.value,true],[o.value-1,false]];
 for(const [b,w] of roots){
  const p=old.producer(X,q,c,s,b,w,o);check(old.bind(X,q,c,s,b,w,p)&&old.rup(p.cnf,p.lrat),"archive check");
  stats.sourceThresholds++;
  const rows=p.cnf.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
  for(let j=0;j<p.nodes.length;j++){
   stats.sourceNodes++;const [B,U,t,yes]=p.nodes[j],row=rows[j],v=j+1;
   check(row[0]===(yes?v:-v),"root literal");
   const belief=ids(B,q.length),term=belief.every(k=>q[k]===q[belief[0]]);
   const childKeys=row.slice(1).map(l=>{check(Math.sign(l)===(yes?-1:1),"child polarity");return key(...p.nodes[Math.abs(l)-1].slice(0,3))});
   const S=new Set(childKeys);check(S.size===childKeys.length,"duplicate children");
   if(term){check(yes&&S.size===0,"terminal");continue}
   stats.sourceNonterminal++;
   const left=b-C+ids(U,c.length).reduce((a,i)=>a+c[i],0),E=[];
   for(const i of ids(U,c.length))if(c[i]<=left){
    const m=new Map(),u=U^(1<<i);
    for(const k of belief)m.set(X[k][i],(m.get(X[k][i])||0)|(1<<k));
    E.push(new Set([...m.values()].map(x=>key(x,u,t)).concat(t?[key(B,u,t-1)]:[])));
   }
   for(let i=0;i<E.length;i++)for(let k=i+1;k<E.length;k++)check(![...E[i]].some(x=>E[k].has(x)),"labelled children disjoint");
   const valid=T=>yes?E.some(e=>[...e].every(x=>T.has(x))):E.every(e=>[...e].some(x=>T.has(x)));
   check(valid(S),"universal source clause");
   for(const x of S){const T=new Set(S);T.delete(x);check(!valid(T),"non-prime archived clause");stats.sourceDeletionCountermodels++}
  }
 }
}
return {status:"ANALYTIC_AND_FINITE_NOT_FORMAL",stats,disjointPairs:family,sharedEightActions:{negativeMinimum:1,disjointUpper:8},elapsedMs:Date.now()-start};
}
if(typeof require!=="undefined"&&require.main===module){
 const fs=require("fs"),crypto=require("crypto"),path=require("path");
 const data=fs.readFileSync(process.argv[2]||path.join(__dirname,"check_nx01_budget_slice_lrat.js"));
 const sha=crypto.createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex");
 if(sha!=="64beb6b50433a0a6175c5e4d88e8e63f3cd1ee6d")throw Error("dependency blob mismatch: "+sha);
 console.log(JSON.stringify(audit(data.toString("utf8")),null,2));
}
