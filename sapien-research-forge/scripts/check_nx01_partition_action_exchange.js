/*
NX-01/P3-G0, 2026-12-09. Parent 1cf42f6a8f7c1ca5506d50a6f7b758b5f654a92c; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: explicit finite nonempty table X, deterministic nondestructive one-shot labelled observations, positive costs, visible at most t erasures, exact q, adaptive worst-case paid cost. No new external agents. Not production input boundary; dense JSON values only.
THEOREM (analytic): at state (B,U,t), group labels by equality of their partitions of B, independent of output names. Constant labels may be deleted: simulate their deterministic successful branch without querying; any continuation remains legal with the same erasure budget and less cost. For equivalent labels i,j, c_i<=c_j, every policy starting with j has a policy starting with i of no greater worst-case cost: swap i,j throughout its tree, translate successful outputs by the bijection on B, preserve erasures. Along every path both labels occur (same cost) or only the original first j occurs (new cheaper i). Other labels unchanged; equivalence persists on descendants. This proves cheapest-first action restriction even with positive erasure budget, unlike deleting all duplicates permanently. By backward induction restrict every node to cheapest label per current partition (ties by label ID). In any initial equivalence class, a successful attempt makes all remaining class labels constant; before it only erasures, at most t. In a restricted policy class labels are used in nondecreasing (cost,ID) order, including after partitions merge, because initial equal labels remain equal. Hence all but t+1 cheapest labels in each current class can be discarded without losing an optimum. A policy on the smaller source is legal on the larger source. Therefore canonical normalization (constant removal and truncation), followed by cheapest representative branching, preserves exact minimax value. Proof works also for infeasibility. No full-state recovery claim; q only. This is a new scoped application of exchange/symmetry reasoning, not an academic priority claim.
For one partition distinguishing two q states, m equal-partition labels, t<m, direct exact Bellman has sum_{j=0}^{t} binom(m,j) nonterminal states reached by j erasures (every remaining label considered), plus terminal success states. Reduced nonterminal chain t+1 states; exact cost sum of t+1 cheapest costs. For t>=m impossible. Dropping every backup except the cheapest is UNSOUND for t>0: two labels with costs 1,2, same nonconstant partition, t=1, optimum 3 vs impossible after deletion. Distinguish pruning choices from deletion of future actions. This family gives combinatorial reduction versus labelled Bellman, not a lower bound against all classical solvers (sorting solves family directly). General models may have no equivalent actions; partition construction and checking can cost more than saved work.
Independent receiver validates exact reachable Bellman receipt (no producer or archived oracle calls) with a distinct pairwise partition construction; analytic theorem supplies soundness of the reduction. Full baseline uses identical receipt contract with reduction disabled. No formal proof, no external checker, no G0 closure. Archive dependency blob 64beb6b50433a0a6175c5e4d88e8e63f3cd1ee6d; source function extracted, not full historical harness. Literature: Cicalese/Laber/Saettler ICML 2014 https://proceedings.mlr.press/v32/cicalese14.html (costed adaptive decision trees); symmetry/action orbit reduction context Evangelidis/Parker https://arxiv.org/abs/2612.07957 (different stochastic-game model; not priority evidence). Tested all labelled binary 3x3 matrices and all six nonconstant binary targets, fixed weights and three loss budgets, plus repeated tests and parity panels. Rows are labelled contracts, not isomorphism classes. Single V8 execution, times coarse, parse included in verification; ASCII JSON lengths include untrusted stats but checker ignores stats. Actual peak RAM, energy, discovery cost, independent formal verification, dependency authenticity and strongest general classical equal-assurance end-to-end performance NOT MEASURED. Prior continuation/lazy simulation used same remaining labels; this cross-action exchange is distinct. OMEGA-006 UNKNOWN; NX-01 PARTIAL, G0 OPEN/G1 LOCKED. NEXT: independently prove source normalization and exchange in formal kernel; integrate compact threshold receipts only if equal-assurance held-out total cost improves. No merge.
Actual V8 output:
{
  "status": "ANALYTIC_AND_FINITE_NOT_FORMAL",
  "stats": {
    "models": 3077,
    "contracts": 9233,
    "archivedOracleCalls": 9233,
    "baselineStates": 273978,
    "reducedStates": 91725,
    "baselineActions": 225566,
    "reducedActions": 45648,
    "baselineBytes": 4136044,
    "reducedBytes": 2204705,
    "baselineProduceMs": 1427,
    "reducedProduceMs": 887,
    "baselineVerifyMs": 2500,
    "reducedVerifyMs": 786,
    "archivedMs": 655,
    "mutationsRejected": 204,
    "strictStateGain": 9232,
    "removedLabels": 47829,
    "mergedActions": 6554
  },
  "panels": [
    {
      "panel": "identical-4",
      "n": 4,
      "N": 2,
      "s": 0,
      "value": 1,
      "baselineStates": 9,
      "reducedStates": 3,
      "baselineActions": 4,
      "reducedActions": 1,
      "baselineBytes": 233,
      "reducedBytes": 165
    },
    {
      "panel": "identical-4",
      "n": 4,
      "N": 2,
      "s": 1,
      "value": 3,
      "baselineStates": 25,
      "reducedStates": 6,
      "baselineActions": 16,
      "reducedActions": 2,
      "baselineBytes": 401,
      "reducedBytes": 196
    },
    {
      "panel": "identical-4",
      "n": 4,
      "N": 2,
      "s": 2,
      "value": 6,
      "baselineStates": 39,
      "reducedStates": 9,
      "baselineActions": 28,
      "reducedActions": 3,
      "baselineBytes": 543,
      "reducedBytes": 226
    },
    {
      "panel": "identical-8",
      "n": 8,
      "N": 2,
      "s": 0,
      "value": 1,
      "baselineStates": 17,
      "reducedStates": 3,
      "baselineActions": 8,
      "reducedActions": 1,
      "baselineBytes": 364,
      "reducedBytes": 191
    },
    {
      "panel": "identical-8",
      "n": 8,
      "N": 2,
      "s": 1,
      "value": 3,
      "baselineStates": 81,
      "reducedStates": 6,
      "baselineActions": 64,
      "reducedActions": 2,
      "baselineBytes": 1129,
      "reducedBytes": 222
    },
    {
      "panel": "identical-8",
      "n": 8,
      "N": 2,
      "s": 4,
      "value": 15,
      "baselineStates": 599,
      "reducedStates": 15,
      "baselineActions": 792,
      "reducedActions": 5,
      "baselineBytes": 7181,
      "reducedBytes": 321
    },
    {
      "panel": "identical-12",
      "n": 12,
      "N": 2,
      "s": 0,
      "value": 1,
      "baselineStates": 25,
      "reducedStates": 3,
      "baselineActions": 12,
      "reducedActions": 1,
      "baselineBytes": 513,
      "reducedBytes": 220
    },
    {
      "panel": "identical-12",
      "n": 12,
      "N": 2,
      "s": 1,
      "value": 3,
      "baselineStates": 169,
      "reducedStates": 6,
      "baselineActions": 144,
      "reducedActions": 2,
      "baselineBytes": 2386,
      "reducedBytes": 253
    },
    {
      "panel": "identical-12",
      "n": 12,
      "N": 2,
      "s": 6,
      "value": 28,
      "baselineStates": 9112,
      "reducedStates": 21,
      "baselineActions": 17832,
      "reducedActions": 7,
      "baselineBytes": 117498,
      "reducedBytes": 419
    },
    {
      "panel": "repeated-parity-2",
      "n": 6,
      "N": 4,
      "s": 0,
      "value": 2,
      "baselineStates": 161,
      "reducedStates": 9,
      "baselineActions": 126,
      "reducedActions": 6,
      "baselineBytes": 1954,
      "reducedBytes": 275
    },
    {
      "panel": "repeated-parity-2",
      "n": 6,
      "N": 4,
      "s": 1,
      "value": 5,
      "baselineStates": 423,
      "reducedStates": 23,
      "baselineActions": 492,
      "reducedActions": 18,
      "baselineBytes": 4852,
      "reducedBytes": 426
    },
    {
      "panel": "repeated-parity-2",
      "n": 6,
      "N": 4,
      "s": 2,
      "value": 10,
      "baselineStates": 662,
      "reducedStates": 42,
      "baselineActions": 888,
      "reducedActions": 36,
      "baselineBytes": 7510,
      "reducedBytes": 638
    },
    {
      "panel": "repeated-parity-3",
      "n": 9,
      "N": 8,
      "s": 0,
      "value": 4,
      "baselineStates": 2863,
      "reducedStates": 27,
      "baselineActions": 3591,
      "reducedActions": 27,
      "baselineBytes": 36252,
      "reducedBytes": 621
    },
    {
      "panel": "repeated-parity-3",
      "n": 9,
      "N": 8,
      "s": 1,
      "value": 7,
      "baselineStates": 7912,
      "reducedStates": 80,
      "baselineActions": 15993,
      "reducedActions": 96,
      "baselineBytes": 100223,
      "reducedBytes": 1262
    },
    {
      "panel": "repeated-parity-3",
      "n": 9,
      "N": 8,
      "s": 2,
      "value": 12,
      "baselineStates": 14076,
      "reducedStates": 166,
      "baselineActions": 34083,
      "reducedActions": 222,
      "baselineBytes": 179081,
      "reducedBytes": 2354
    },
    {
      "panel": "backup-required",
      "n": 2,
      "N": 2,
      "s": 1,
      "value": 3,
      "baselineStates": 9,
      "reducedStates": 6,
      "baselineActions": 4,
      "reducedActions": 2,
      "baselineBytes": 214,
      "reducedBytes": 183
    },
    {
      "panel": "backup-removed",
      "n": 1,
      "N": 2,
      "s": 1,
      "value": null,
      "baselineStates": 4,
      "reducedStates": 4,
      "baselineActions": 1,
      "reducedActions": 1,
      "baselineBytes": 158,
      "reducedBytes": 157
    }
  ],
  "elapsedMs": 6339
}
*/
function audit(archived){
"use strict";
const start=Date.now(),ok=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),bits=(m,n)=>Array.from({length:n},(_,i)=>i).filter(i=>m&(1<<i)),key=(B,U,t)=>[B,U,t].join(":");
const old=new Function(archived.slice(0,archived.indexOf("let S={models:"))+"return {oracle}; } return research();")();
function produce(X,q,c,s,reduce){
 const N=q.length,n=c.length,A=(1<<N)-1,F=(1<<n)-1,I=sum(c)+1,M=new Map(),rows=[],stats={actions:0,removedLabels:0,mergedActions:0};
 function part(B,i){let p=new Map();for(let x of bits(B,N))p.set(X[x][i],(p.get(X[x][i])||0)|(1<<x));return [...p.values()].sort((a,b)=>a-b)}
 function norm(B,U,t){if(!reduce)return U;let g=new Map();for(let i of bits(U,n)){let p=part(B,i);if(p.length===1)continue;let k=p.join(",");if(!g.has(k))g.set(k,[]);g.get(k).push(i)}let V=0;for(let a of g.values())for(let i of a.sort((i,j)=>c[i]-c[j]||i-j).slice(0,t+1))V|=1<<i;stats.removedLabels+=bits(U^V,n).length;return V}
 function f(B,U,t){
  U=norm(B,U,t);let k=key(B,U,t);if(M.has(k))return M.get(k);let a=bits(B,N),v=I;
  if(a.every(x=>q[x]===q[a[0]]))v=0;else{
   let J=bits(U,n).sort((i,j)=>c[i]-c[j]||i-j),seen=new Set();
   for(let i of J){let p=part(B,i),sig=p.join(",");if(reduce&&seen.has(sig)){stats.mergedActions++;continue}seen.add(sig);stats.actions++;let u=U^(1<<i),w=Math.max(...p.map(b=>f(b,u,t)));if(t)w=Math.max(w,f(B,u,t-1));v=Math.min(v,I,c[i]+w)}
  }
  M.set(k,v);rows.push([B,U,t,v]);return v;
 }
 const v=f(A,F,s);return {scope:JSON.stringify([X,q,c,s,reduce]),value:v,rows,stats};
}
// Independent receiver: reconstruct equivalence by pairwise equality, not partition signatures.
function receive(X,q,c,s,reduce,p){
 try{
  const n=c.length,N=q.length,I=sum(c)+1,F=(1<<n)-1,A=(1<<N)-1;
  if(!Number.isInteger(s)||s<0||s>n||n<1||n>18||N<1||N>16||!Array.isArray(X)||X.length!==N||!q.every(Number.isSafeInteger)||!c.every(x=>Number.isSafeInteger(x)&&x>0)||!Number.isSafeInteger(I)||X.some(r=>!Array.isArray(r)||r.length!==n||!r.every(Number.isSafeInteger))||typeof reduce!=="boolean"||p.scope!==JSON.stringify([X,q,c,s,reduce])||!Array.isArray(p.rows)||!p.rows.length)return false;
  const M=new Map(),seen=new Set();
  for(let row of p.rows){if(!Array.isArray(row)||row.length!==4||!row.every(Number.isSafeInteger))return false;let [B,U,t,v]=row,k=key(B,U,t);if(B<1||B>A||U<0||U>F||t<0||t>s||v<0||v>I||M.has(k))return false;M.set(k,v)}
  function info(B,U,t){let xs=bits(B,N),js=bits(U,n),groups=[];if(!reduce)return {u:U,reps:js};
   for(let i of js){if(xs.every(x=>X[x][i]===X[xs[0]][i]))continue;
    let g=groups.find(g=>xs.every(x=>xs.every(y=>(X[x][i]===X[y][i])===(X[x][g[0]]===X[y][g[0]]))));
    if(g)g.push(i);else groups.push([i]);
   }
   let u=0,reps=[];for(let g of groups){g.sort((i,j)=>c[i]-c[j]||i-j);reps.push(g[0]);for(let i of g.slice(0,t+1))u+=2**i}return {u,reps}
  }
  function check(B,U,t){let a=info(B,U,t);U=a.u;let k=key(B,U,t);if(!M.has(k))throw Error("missing");let v=M.get(k);if(seen.has(k))return v;seen.add(k);let xs=bits(B,N),z=I;
   if(xs.every(x=>q[x]===q[xs[0]]))z=0;else for(let i of a.reps){let blocks=new Set(xs.map(x=>xs.filter(y=>X[y][i]===X[x][i]).reduce((m,y)=>m+2**y,0))),w=0,u=U-2**i;for(let B2 of blocks)w=Math.max(w,check(B2,u,t));if(t)w=Math.max(w,check(B,u,t-1));z=Math.min(z,I,c[i]+w)}
   if(z!==v)throw Error("bad recurrence");return v
  }
  return check(A,F,s)===p.value&&seen.size===M.size;
 }catch{return false}
}
let S={models:0,contracts:0,archivedOracleCalls:0,baselineStates:0,reducedStates:0,baselineActions:0,reducedActions:0,baselineBytes:0,reducedBytes:0,baselineProduceMs:0,reducedProduceMs:0,baselineVerifyMs:0,reducedVerifyMs:0,archivedMs:0,mutationsRejected:0,strictStateGain:0,removedLabels:0,mergedActions:0},panels=[];
function run(X,q,c,s,mutate=false,panel=""){
 let a=Date.now(),d=produce(X,q,c,s,false);S.baselineProduceMs+=Date.now()-a;a=Date.now();let r=produce(X,q,c,s,true);S.reducedProduceMs+=Date.now()-a;
 let bd=JSON.stringify(d),br=JSON.stringify(r);a=Date.now();ok(receive(X,q,c,s,false,JSON.parse(bd)),"baseline check");S.baselineVerifyMs+=Date.now()-a;a=Date.now();ok(receive(X,q,c,s,true,JSON.parse(br)),"reduced check");S.reducedVerifyMs+=Date.now()-a;
 ok(d.value===r.value,"value mismatch");a=Date.now();let o=old.oracle(X,q,c,s);S.archivedMs+=Date.now()-a;S.archivedOracleCalls++;ok((o.value===null?sum(c)+1:o.value)===r.value,"archive oracle");
 S.contracts++;S.baselineStates+=d.rows.length;S.reducedStates+=r.rows.length;S.baselineActions+=d.stats.actions;S.reducedActions+=r.stats.actions;S.baselineBytes+=bd.length;S.reducedBytes+=br.length;S.strictStateGain+=d.rows.length>r.rows.length;S.removedLabels+=r.stats.removedLabels;S.mergedActions+=r.stats.mergedActions;
 if(mutate){let bad=JSON.parse(br);bad.rows.pop();ok(!receive(X,q,c,s,true,bad),"missing");S.mutationsRejected++;bad=JSON.parse(br);bad.rows[0][3]=(bad.rows[0][3]+1)%(sum(c)+2);ok(!receive(X,q,c,s,true,bad),"bad value");S.mutationsRejected++;bad=JSON.parse(br);bad.scope+=" ";ok(!receive(X,q,c,s,true,bad),"wrong scope");S.mutationsRejected++}
 if(panel)panels.push({panel,n:c.length,N:q.length,s,value:r.value===sum(c)+1?null:r.value,baselineStates:d.rows.length,reducedStates:r.rows.length,baselineActions:d.stats.actions,reducedActions:r.stats.actions,baselineBytes:bd.length,reducedBytes:br.length});
 return r.value;
}
for(let m=0;m<512;m++){let X=Array.from({length:3},(_,x)=>Array.from({length:3},(_,i)=>(m>>(3*i+x))&1));for(let qmask=1;qmask<7;qmask++){let q=Array.from({length:3},(_,x)=>(qmask>>x)&1);S.models++;for(let s=0;s<3;s++)run(X,q,[1,3,2],s,(m%31===0&&qmask===1))}}
for(let n of [4,8,12]){let X=[Array(n).fill(0),Array(n).fill(1)],q=[0,1],c=Array.from({length:n},(_,i)=>n-i);S.models++;for(let s of [0,1,Math.floor(n/2)]){let v=run(X,q,c,s,true,"identical-"+n);ok(v===(s+1)*(s+2)/2,"closed form")}}
for(let g of [2,3]){let n=3*g,X=Array.from({length:1<<g},(_,x)=>Array.from({length:n},(_,i)=>((x>>Math.floor(i/3))&1)^(i%2))),q=X.map((_,i)=>bits(i,g).length%2),c=Array.from({length:n},(_,i)=>1+(i*7)%5);S.models++;for(let s=0;s<=2;s++)run(X,q,c,s,true,"repeated-parity-"+g)}
// Dropping all but one representative permanently is invalid when erasures are allowed.
ok(run([[0,0],[1,1]],[0,1],[1,2],1,true,"backup-required")===3,"backup example");
ok(run([[0],[1]],[0,1],[1],1,true,"backup-removed")===2,"infeasibility sentinel");
return {status:"ANALYTIC_AND_FINITE_NOT_FORMAL",stats:S,panels,elapsedMs:Date.now()-start};
}
if(typeof require!=="undefined"&&require.main===module){const fs=require("fs"),crypto=require("crypto"),path=require("path"),d=fs.readFileSync(process.argv[2]||path.join(__dirname,"check_nx01_budget_slice_lrat.js"));if(crypto.createHash("sha1").update("blob "+d.length+"\0").update(d).digest("hex")!=="64beb6b50433a0a6175c5e4d88e8e63f3cd1ee6d")throw Error("archive mismatch");console.log(JSON.stringify(audit(d.toString("utf8")),null,2));}
