function research(){
"use strict";
const clock=()=>Date.now(),assert=(v,m)=>{if(!v)throw Error(m)},bits=m=>{const a=[];while(m){const b=m&-m;a.push(31-Math.clz32(b));m^=b}return a},pop=m=>bits(m).length;
let seed=0x842f31;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
function panel(X,q,weights){
 const N=q.length,n=X[0].length,F=(1<<n)-1,A=(1<<N)-1,scope=JSON.stringify({profile:"paid-visible-erasure-one-shot-v1",X,q});
 assert(N<=24&&n<=12,"mask profile");
 function solver(lazy){
  const termCache=new Map(),partCache=new Map(),rel=new Map(),used=new Map(),stats={states:0,attempts:0,positive:0,prunes:0};
  function term(B){if(!termCache.has(B)){const a=bits(B);termCache.set(B,a.every(j=>q[j]===q[a[0]]))}return termCache.get(B)}
  function part(B,i){const k=B+":"+i;if(!partCache.has(k)){const d=new Map();for(const j of bits(B))d.set(X[j][i],(d.get(X[j][i])||0)|(1<<j));partCache.set(k,[...d.values()].sort((a,b)=>pop(b)-pop(a)||a-b))}return partCache.get(k)}
  const rk=(a,b,u)=>a+":"+b+":"+u;
  function le(a,b,u){if((a&b)===a||term(a))return true;if(term(b))return false;const k=rk(a,b,u);if(rel.has(k))return rel.get(k);stats.attempts++;
   let ok=true;for(const i of bits(u)){const v=u^(1<<i);if(!le(a,b,v)||part(a,i).some(x=>!part(b,i).some(y=>le(x,y,v)))){ok=false;break}}
   rel.set(k,ok);if(ok)stats.positive++;return ok
  }
  function solve(c,s){const memo=new Map(),INF=c.reduce((a,b)=>a+b,0)+1;
   function f(B,U,t){if(term(B))return 0;const k=B+":"+U+":"+t;if(memo.has(k))return memo.get(k);let z=INF;
    for(const i of bits(U)){const v=U^(1<<i),keep=[];let w=0;
     for(const a of part(B,i)){const b=lazy?keep.find(b=>le(a,b,v)):undefined;if(b!==undefined){stats.prunes++;used.set([B,U,i,a,b].join(":"),[B,U,i,a,b]);continue}keep.push(a);w=Math.max(w,f(a,v,t))}
     if(t)w=Math.max(w,f(B,v,t-1));z=Math.min(z,INF,c[i]+w)
    }memo.set(k,z);return z
   }let value=f(A,F,s);stats.states+=memo.size;return value===INF?null:value
  }
  function certificate(){return {scope,positive:[...rel].filter(([,v])=>v).map(([k])=>k.split(":").map(Number)),prunes:[...used.values()]}}
  return {solve,stats,certificate,cacheSizes:()=>({terminal:termCache.size,partition:partCache.size,relation:rel.size})}
 }
 function verify(p){
  if(p.scope!==scope)return false;
  const valid=m=>Number.isInteger(m)&&m>0&&m<=A,validU=u=>Number.isInteger(u)&&u>=0&&u<=F;
  const key=(a,b,u)=>a+":"+b+":"+u,known=new Set(),deletions=new Map();
  function terminal(B){let first,found=false;for(let j=0;j<N;j++)if(B>>j&1){if(found&&q[j]!==first)return false;first=q[j];found=true}return found}
  function parts(B,i){const a=[];for(let j=0;j<N;j++)if(B>>j&1){let m=0;for(let k=0;k<N;k++)if((B>>k&1)&&X[j][i]===X[k][i])m|=1<<k;if(!a.includes(m))a.push(m)}return a}
  function le(a,b,u){return (a&b)===a||terminal(a)||known.has(key(a,b,u))}
  for(const r of p.positive){if(!Array.isArray(r)||r.length!==3||!valid(r[0])||!valid(r[1])||!validU(r[2])||known.has(key(...r)))return false;known.add(key(...r))}
  for(const [a,b,u] of p.positive){if((a&b)===a||terminal(a))continue;if(terminal(b))return false;for(let i=0;i<n;i++)if(u>>i&1){const v=u^(1<<i);if(!le(a,b,v)||parts(a,i).some(x=>!parts(b,i).some(y=>le(x,y,v))))return false}}
  for(const r of p.prunes){if(!Array.isArray(r)||r.length!==5)return false;const [B,U,i,a,b]=r;if(!valid(B)||!validU(U)||!Number.isInteger(i)||i<0||i>=n||!(U>>i&1)||a===b)return false;const pp=parts(B,i);if(!pp.includes(a)||!pp.includes(b)||!le(a,b,U^(1<<i)))return false;const k=key(B,U,i);if(!deletions.has(k))deletions.set(k,new Map());const m=deletions.get(k);if(m.has(a))return false;m.set(a,b)}
  // Collectively valid deletions: every removed child has a retained dominating sibling.
  for(const m of deletions.values())for(const b of m.values())if(m.has(b))return false;
  return true
 }
 const d=solver(false),l=solver(true),rows=[];let dm=0,lm=0;for(let w=0;w<weights.length;w++){
  const [c,s]=weights[w];let t=clock(),a=d.solve(c,s);dm+=clock()-t;t=clock();let b=l.solve(c,s);lm+=clock()-t;assert(a===b,"optimum mismatch");
  if([1,10,100,weights.length].includes(w+1)){let t=clock(),p=l.certificate(),exportMs=clock()-t;t=clock();assert(verify(p),"receiver");let verifyMs=clock()-t;rows.push({queries:w+1,directMs:dm,lazyMs:lm,exportMs,verifyMs,directStates:d.stats.states,lazyStates:l.stats.states,relationAttempts:l.stats.attempts,prunes:l.stats.prunes,positive:p.positive.length,uniquePrunes:p.prunes.length,certificateBytes:JSON.stringify(p).length,directCaches:d.cacheSizes(),lazyCaches:l.cacheSizes()})}
 }
 let p=l.certificate(),rejects=0;
 assert(!verify({...p,scope:p.scope+" "}),"wrong external scope");rejects++;
 if(p.prunes.length){let bad={...p,prunes:p.prunes.map(r=>r.slice())};bad.prunes[0][4]=0;assert(!verify(bad),"invalid sibling");rejects++;
  bad={...p,prunes:[...p.prunes,p.prunes[0]]};assert(!verify(bad),"duplicate deletion");rejects++}
 if(p.positive.length){let bad={...p,positive:p.positive.map(r=>r.slice())};bad.positive[0][2]=F+1;assert(!verify(bad),"invalid U");rejects++;
  for(let j=0;j<p.positive.length;j++){const bad={...p,positive:p.positive.filter((_,k)=>k!==j)};if(!verify(bad)){rejects++;break}}
 }
 return {N,n,rows,rejects}
}
function weights(n,k){return Array.from({length:k},(_,j)=>[Array.from({length:n},()=>j===0?1:1+rnd(9)),j%3])}
const start=clock(),results=[];
for(let j=0;j<60;j++){let N=4+rnd(5),n=3+rnd(3),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=X.map(()=>rnd(3));results.push(panel(X,q,weights(n,3)))}
const summary=results.reduce((a,p)=>{let r=p.rows.at(-1);a.models++;a.contracts+=r.queries;a.directStates+=r.directStates;a.lazyStates+=r.lazyStates;a.directMs+=r.directMs;a.lazyMs+=r.lazyMs;a.verifyMs+=r.verifyMs;a.exportMs+=r.exportMs;a.prunes+=r.prunes;a.rejectedMutations+=p.rejects;return a},{models:0,contracts:0,directStates:0,lazyStates:0,directMs:0,lazyMs:0,verifyMs:0,exportMs:0,prunes:0,rejectedMutations:0});
const held=[];
let X=Array.from({length:24},(_,i)=>[i%3,(i>>2)&1,(i>>3)&1,(i>>4)&1,i%3,(i>>2)&1,(i>>3)&1,(i>>4)&1]),q=X.map(r=>r[1+r[0]]);held.push({name:"replicated selector (24 rows; not independent full cube)",...panel(X,q,weights(8,100))});
X=Array.from({length:16},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1,(i>>3)&1,i&1,(i>>1)&1,(i>>2)&1,(i>>3)&1]);q=X.map(r=>r[0]^r[1]^r[2]^r[3]);held.push({name:"replicated parity",...panel(X,q,weights(8,100))});
X=Array.from({length:20},()=>Array.from({length:8},()=>rnd(3)));q=X.map(()=>rnd(3));held.push({name:"irregular ternary",...panel(X,q,weights(8,100))});
return {summary,held,elapsedMs:clock()-start,status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE"}
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3 2026-12-07. Parent ad04ff0464f5f95d44ac0ddefd7cb9f0292f2646; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. No merge.
Analytic proof candidate / finite experiments. Scope: finite explicit nonempty deterministic source, nondestructive one-shot labelled observations, common positive integer paid costs, globally bounded visible erasures, exact query. Continue the parent's simulation, not a new project. For two nonempty beliefs A,B and common unused labels U, A subset B implies A <= B in the parent's preorder by induction: terminal A trivial; if B terminal then A terminal; for each label failure preserves subset and each nonempty A fiber is contained in its B fiber. Thus subset shortcut is sound. Other positive comparisons follow the exact recursive parent condition with decreasing |U|. Cache positives and negatives only when requested, test siblings greedily; keep earlier child if no already-kept dominating child. For each action, removed successes have a retained dominating successor; equality of worst successor values follows in both directions (retained subset and domination). Failure branch unchanged. Induct on |U| for exact minimax, for all common positive label costs and remaining erasure budgets. No global relation required. Source receiver compares the exact external source serialization (synthetic integer tables in this prototype), independently reconstructs partitions, checks positive relation induction and collective deletion coverage (no deleted dominator). It verifies pruning facts, NOT a full optimality or policy certificate; the solver must actually use verified facts and exact Bellman. Negative cache entries need no soundness certificate because they only prevent pruning. No claim of coarsest quotient or new general complexity upper bound. Lazy can still explore exponential relation pairs. A local negative witness for independent correctness: two deletions targeting each other could each have valid pair comparisons, but would leave no retained branch; collective checker rejects deleted dominators. Scope exact-string equality is not a general canonical semantic parser. Repeated execution shares partitions/terminal cache for both direct and lazy, and additionally relation facts for lazy; neither caches numeric values across different cost/budget queries. Same deterministic ordering. 60 seeded small models + three fresh synthetic eight-label workloads, 100 contracts each (costs 1..9, s=0..2); possible duplicate models/contracts. Timings cumulative solve-only plus export and one full verifier at checkpoint, not sum of intermediate audits, single run coarse Date.now; earlier exploratory version excluded scope/collective checks and is not used for final reported timings. For parity, a structured specialized decoder from earlier paid-erasure factorization may be faster; direct Bellman is not strongest classical/structural baseline. Selector model intentionally not a full independent cube. Irregular workload is negative control. No held-out empirical physical data. Receiver checks scope and relations but no actual Corsa/Olivia, no formal kernel. G0 OPEN, G1 LOCKED, NX-01 PARTIAL, OMEGA-006 UNKNOWN; previous G0 source-binding report read. Peak RAM, energy, discovery, dependency validation and equal-assurance strongest baseline NOT MEASURED. Certificate bytes are JSON ASCII bytes, not memory. Classical comparison: Doyen/Raskin https://doi.org/10.2168/LMCS-5(1:5)2009 (simulation antichains and implicit fixed point), not exact observation cost theorem; no priority claim. NEXT freeze local pruning; compare factorized classical specialized decoder and source-bound exact Bellman proof receipt for repeated general workloads; prioritize G0 source-to-formal-checker linkage. No performance promotion to registry.
Actual final execution:
{
  "summary": {
    "models": 60,
    "contracts": 180,
    "directStates": 7842,
    "lazyStates": 6932,
    "directMs": 29,
    "lazyMs": 40,
    "verifyMs": 29,
    "exportMs": 0,
    "prunes": 14717,
    "rejectedMutations": 267
  },
  "held": [
    {
      "name": "replicated selector (24 rows; not independent full cube)",
      "N": 24,
      "n": 8,
      "rows": [
        {
          "queries": 1,
          "directMs": 4,
          "lazyMs": 31,
          "exportMs": 3,
          "verifyMs": 265,
          "directStates": 541,
          "lazyStates": 316,
          "relationAttempts": 4497,
          "prunes": 972,
          "positive": 4303,
          "uniquePrunes": 972,
          "certificateBytes": 102206,
          "directCaches": {
            "terminal": 72,
            "partition": 280,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 72,
            "partition": 280,
            "relation": 4497
          }
        },
        {
          "queries": 10,
          "directMs": 128,
          "lazyMs": 127,
          "exportMs": 3,
          "verifyMs": 322,
          "directStates": 24760,
          "lazyStates": 14365,
          "relationAttempts": 5260,
          "prunes": 34674,
          "positive": 4608,
          "uniquePrunes": 4908,
          "certificateBytes": 211683,
          "directCaches": {
            "terminal": 72,
            "partition": 280,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 72,
            "partition": 280,
            "relation": 5260
          }
        },
        {
          "queries": 100,
          "directMs": 1426,
          "lazyMs": 1179,
          "exportMs": 3,
          "verifyMs": 321,
          "directStates": 266950,
          "lazyStates": 154855,
          "relationAttempts": 5260,
          "prunes": 371694,
          "positive": 4608,
          "uniquePrunes": 4908,
          "certificateBytes": 211683,
          "directCaches": {
            "terminal": 72,
            "partition": 280,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 72,
            "partition": 280,
            "relation": 5260
          }
        }
      ],
      "rejects": 5
    },
    {
      "name": "replicated parity",
      "N": 16,
      "n": 8,
      "rows": [
        {
          "queries": 1,
          "directMs": 7,
          "lazyMs": 41,
          "exportMs": 4,
          "verifyMs": 180,
          "directStates": 1105,
          "lazyStates": 175,
          "relationAttempts": 6384,
          "prunes": 512,
          "positive": 6384,
          "uniquePrunes": 512,
          "certificateBytes": 99054,
          "directCaches": {
            "terminal": 81,
            "partition": 520,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 81,
            "partition": 520,
            "relation": 6384
          }
        },
        {
          "queries": 10,
          "directMs": 219,
          "lazyMs": 98,
          "exportMs": 5,
          "verifyMs": 197,
          "directStates": 45550,
          "lazyStates": 8392,
          "relationAttempts": 6384,
          "prunes": 21320,
          "positive": 6384,
          "uniquePrunes": 3328,
          "certificateBytes": 155027,
          "directCaches": {
            "terminal": 81,
            "partition": 520,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 81,
            "partition": 520,
            "relation": 6384
          }
        },
        {
          "queries": 100,
          "directMs": 2311,
          "lazyMs": 704,
          "exportMs": 4,
          "verifyMs": 199,
          "directStates": 490000,
          "lazyStates": 90562,
          "relationAttempts": 6384,
          "prunes": 229400,
          "positive": 6384,
          "uniquePrunes": 3328,
          "certificateBytes": 155027,
          "directCaches": {
            "terminal": 81,
            "partition": 520,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 81,
            "partition": 520,
            "relation": 6384
          }
        }
      ],
      "rejects": 5
    },
    {
      "name": "irregular ternary",
      "N": 20,
      "n": 8,
      "rows": [
        {
          "queries": 1,
          "directMs": 4,
          "lazyMs": 53,
          "exportMs": 6,
          "verifyMs": 323,
          "directStates": 416,
          "lazyStates": 377,
          "relationAttempts": 9309,
          "prunes": 1628,
          "positive": 8546,
          "uniquePrunes": 1628,
          "certificateBytes": 184428,
          "directCaches": {
            "terminal": 221,
            "partition": 973,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 221,
            "partition": 973,
            "relation": 9309
          }
        },
        {
          "queries": 10,
          "directMs": 197,
          "lazyMs": 336,
          "exportMs": 8,
          "verifyMs": 692,
          "directStates": 25766,
          "lazyStates": 22433,
          "relationAttempts": 15269,
          "prunes": 90704,
          "positive": 12152,
          "uniquePrunes": 17752,
          "certificateBytes": 624696,
          "directCaches": {
            "terminal": 221,
            "partition": 973,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 221,
            "partition": 973,
            "relation": 15269
          }
        },
        {
          "queries": 100,
          "directMs": 1717,
          "lazyMs": 2375,
          "exportMs": 9,
          "verifyMs": 560,
          "directStates": 279266,
          "lazyStates": 242993,
          "relationAttempts": 15269,
          "prunes": 981464,
          "positive": 12152,
          "uniquePrunes": 17752,
          "certificateBytes": 624696,
          "directCaches": {
            "terminal": 221,
            "partition": 973,
            "relation": 0
          },
          "lazyCaches": {
            "terminal": 221,
            "partition": 973,
            "relation": 15269
          }
        }
      ],
      "rejects": 5
    }
  ],
  "elapsedMs": 15031,
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE"
}
*/
