/*
NX-01/P3-G0 | 2026-12-09 | parent 8ff21acc3f29abaa6c7ca1b7a48b5523b41cbb37 | main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9 | draft PR #27
Theorem (independent analytic derivation; no academic priority claim): in explicit finite deterministic non-destructive one-shot observations, positive fixed costs, visible adversarial <=t erasures, exact target, worst-case cost, let F be a class of equal partitions on B. If |F|>=t+1 and its t+1 cheapest labels each cost <= c_j and their common partition strictly refines j, delete j permanently with no change of optimal minimax cost. Multiple deletions are sound sequentially with witnesses in the current live set. No dependence on q; identity target also allowed. This does not preserve full transcripts, only optimal exact acquisition.
Proof: take any successful original policy and simulate it. Until the first successful real F observation, whenever the virtual policy asks for j or any F label, query the cheapest unused real F label. On erasure give the virtual policy an erasure, reducing the common remaining budget; on success decode the virtual output using the refinement map. Cache this fine outcome; all subsequent virtual F or j queries can be answered without real observation or erasure. Other observations are executed unchanged; virtual erasures equal real erasures. Before first F success at most t erasures, so t+1 real F labels suffice. The k paid real F attempts use the k cheapest F labels. For each k<=t+1 their total cost is <= the sum of costs of the first k distinct virtual labels in F union {j}: the k cheapest of that union are F labels (ties harmless). Thus along each real path cost <= the corresponding original path, and the virtual transcript is legal for the same hidden state. The reduced policy is also a policy on the original source; both inequalities prove equality, including infeasibility. Constant/equal-partition normalization and cheapest-first branching use the previous checkpoint theorem. Repeated deletion uses induction, not simultaneous possibly circular witnesses.
Sharp restrictions: one cheap fine label and one coarse label, t=1, both separate q, both are needed for feasibility. With two fine copies costing 1 and 5 and coarse costing 2, t=1, full optimum 3 vs 6 after deletion. The theorem is sufficient, not claimed necessary instance-wise. Distinct non-equivalent refiners are not covered. Noisy, destructive or outcome-dependent cost models not covered.
Test: independent labelled reference using lists, equality-only and dominance bitmask DP; pairwise witness receiver separate from partition-mask construction; all 15^3 ordered triples of 4-state partitions, 7 binary targets up to complement, budgets 0,1,2, fixed [1,2,3] costs; deterministic generated panel and structured stress. Counts are labelled contracts, not independent real-world instances. Single V8 wall-clock, timing includes normalization/witness checks, not serialized whole-proof generation or external verification. Actual peak RAM, energy, discovery, standalone certificate I/O, dependencies, strongest equal-assurance classical comparison NOT MEASURED. The independent witness receiver checks this local rule only, not a production typed external boundary. Lean/CakePB not executed. G0 OPEN/G1 LOCKED; NX-01 PARTIAL; OMEGA-006 UNKNOWN. Source: preceding script blob 572710df692533b96c9ccf2587d484a6fc4eaafc. Literature context: https://proceedings.mlr.press/v32/cicalese14.html (costed decision trees, not priority or erasure-theorem evidence). NEXT: formal source normalization proof, external checker and held-out equal-assurance benchmark; no further synthetic local tuning absent held-out gain.
Actual V8 output:
{
  "status": "ANALYTIC_AND_FINITE_NOT_FORMAL",
  "exhaustive": 70875,
  "distinctGenerated": 600,
  "stats": {
    "contracts": 71478,
    "refMs": 4211,
    "eqMs": 10564,
    "domMs": 10684,
    "refStates": 2568296,
    "eqStates": 1255669,
    "domStates": 1232866,
    "eqActions": 762618,
    "domActions": 716887,
    "strictDropCertificates": 19157,
    "strictRootDrops": 9346,
    "strictGainContracts": 11444,
    "mutationsRejected": 6
  },
  "panels": [
    {
      "t": 0,
      "n": 9,
      "r": {
        "value": 1,
        "states": 1105
      },
      "e": {
        "value": 1,
        "states": 24,
        "actions": 64,
        "certs": 0,
        "rootDrops": 0
      },
      "d": {
        "value": 1,
        "states": 6,
        "actions": 1,
        "certs": 8,
        "rootDrops": 8
      }
    },
    {
      "t": 1,
      "n": 10,
      "r": {
        "value": 3,
        "states": 5425
      },
      "e": {
        "value": 3,
        "states": 110,
        "actions": 408,
        "certs": 0,
        "rootDrops": 0
      },
      "d": {
        "value": 3,
        "states": 12,
        "actions": 2,
        "certs": 8,
        "rootDrops": 8
      }
    },
    {
      "t": 2,
      "n": 11,
      "r": {
        "value": 6,
        "states": 18259
      },
      "e": {
        "value": 6,
        "states": 367,
        "actions": 1532,
        "certs": 0,
        "rootDrops": 0
      },
      "d": {
        "value": 6,
        "states": 18,
        "actions": 3,
        "certs": 8,
        "rootDrops": 8
      }
    }
  ],
  "missingBackup": {
    "full": 3,
    "removed": 4,
    "infeasible": 4
  },
  "price": {
    "full": 3,
    "removed": 6
  },
  "elapsedMs": 25622
}
*/
function audit(){
"use strict";
const now=()=>Date.now(), start=now(), assert=(b,m)=>{if(!b)throw Error(m)}, range=n=>Array.from({length:n},(_,i)=>i);
const S={contracts:0,refMs:0,eqMs:0,domMs:0,refStates:0,eqStates:0,domStates:0,eqActions:0,domActions:0,strictDropCertificates:0,strictRootDrops:0,strictGainContracts:0,mutationsRejected:0};
function reference(X,q,c,t,exclude=-1){
 const N=q.length,n=c.length,I=c.reduce((a,b)=>a+b,0)+1,M=new Map();
 function f(B,U,s){
  const k=B.join(",")+"|"+U.join(",")+"|"+s;if(M.has(k))return M.get(k);
  let z=I;
  if(B.every(x=>q[x]===q[B[0]]))z=0;
  else for(const i of U){
   const V=U.filter(j=>j!==i),outs=[...new Set(B.map(x=>X[x][i]))];
   let w=0;for(const v of outs)w=Math.max(w,f(B.filter(x=>X[x][i]===v),V,s));
   if(s)w=Math.max(w,f(B,V,s-1));z=Math.min(z,c[i]+w);
  }
  M.set(k,z);return z;
 }
 return {value:f(range(N),range(n).filter(i=>i!==exclude),t),states:M.size};
}
// Independent pairwise certificate for one strict-coarsening deletion.
// External source is dense, finite, integer-valued in this research harness.
function check(X,c,B,U,s,j,F){
 if(!Number.isSafeInteger(s)||s<0||F.length!==s+1||new Set(F).size!==F.length||!U.includes(j)||F.includes(j)||F.some(i=>!U.includes(i)||c[i]>c[j]))return false;
 let strict=false, nonconstant=false;
 for(const x of B)for(const y of B){
  const fine=X[x][F[0]]===X[y][F[0]],coarse=X[x][j]===X[y][j];
  if(fine&&!coarse)return false;
  if(!fine&&coarse)strict=true;
  if(!coarse)nonconstant=true;
  if(F.some(i=>(X[x][i]===X[y][i])!==fine))return false;
 }
 return strict&&nonconstant;
}
function solve(X,q,c,t,dominance){
 const N=q.length,n=c.length,I=c.reduce((a,b)=>a+b,0)+1,M=new Map(),ix=(m,k)=>range(k).filter(i=>m&(1<<i));
 let actions=0,certs=0,rootDrops=0;const fullB=(1<<N)-1,fullU=(1<<n)-1;
 function partitions(B,i){const m=new Map();for(const x of ix(B,N))m.set(X[x][i],(m.get(X[x][i])||0)|(1<<x));return [...m.values()].sort((a,b)=>a-b)}
 function normal(B,U,s){
  const g=new Map();for(const i of ix(U,n)){
   const p=partitions(B,i);if(p.length===1)continue;
   const k=p.join(",");if(!g.has(k))g.set(k,{p,a:[]});g.get(k).a.push(i);
  }
  const groups=[...g.values()];
  for(const G of groups)G.a=G.a.sort((a,b)=>c[a]-c[b]||a-b).slice(0,s+1);
  let V=groups.flatMap(G=>G.a);
  if(dominance)for(const G of groups)for(const j of [...G.a]){
   if(!V.includes(j))continue;
   const H=groups.find(H=>H.p.length>G.p.length&&H.a.length===s+1&&H.a.every(i=>V.includes(i)&&c[i]<=c[j])&&H.p.every(b=>G.p.some(a=>(a&b)===b)));
   if(H){
    assert(check(X,c,ix(B,N),V,s,j,H.a),"bad reduction witness");
    V=V.filter(i=>i!==j);certs++;
    if(B===fullB&&U===fullU&&s===t)rootDrops++;
   }
  }
  return V.reduce((m,i)=>m|(1<<i),0);
 }
 function f(B,U,s){
  U=normal(B,U,s);const k=B+":"+U+":"+s;if(M.has(k))return M.get(k);
  let z=I;const xs=ix(B,N);
  if(xs.every(x=>q[x]===q[xs[0]]))z=0;
  else{
   const seen=new Set();for(const i of ix(U,n).sort((a,b)=>c[a]-c[b]||a-b)){
    const p=partitions(B,i),sig=p.join(",");if(seen.has(sig))continue;seen.add(sig);actions++;
    const u=U^(1<<i);let w=Math.max(...p.map(b=>f(b,u,s)));if(s)w=Math.max(w,f(B,u,s-1));z=Math.min(z,I,c[i]+w);
   }
  }
  M.set(k,z);return z;
 }
 const value=f(fullB,fullU,t);return {value,states:M.size,actions,certs,rootDrops};
}
function run(X,q,c,t,raw=true){
 let a=now(),r=raw?reference(X,q,c,t):null;S.refMs+=now()-a;a=now();const e=solve(X,q,c,t,false);S.eqMs+=now()-a;a=now();const d=solve(X,q,c,t,true);S.domMs+=now()-a;
 assert(e.value===d.value&&(!r||r.value===d.value),"optimum mismatch");
 S.contracts++;S.refStates+=r?.states||0;S.eqStates+=e.states;S.domStates+=d.states;S.eqActions+=e.actions;S.domActions+=d.actions;S.strictDropCertificates+=d.certs;S.strictRootDrops+=d.rootDrops;S.strictGainContracts+=+(e.states>d.states);
 return {r,e,d};
}
const P=[];function gen(a){if(a.length===4){P.push(a);return}for(let i=0;i<=Math.max(...a)+1;i++)gen([...a,i])}gen([0]);assert(P.length===15,"partition enumeration");
for(const a of P)for(const b of P)for(const d of P){
 const X=range(4).map(x=>[a[x],b[x],d[x]]);
 for(let qmask=1;qmask<8;qmask++){const q=range(4).map(x=>(qmask>>x)&1);for(const t of [0,1,2])run(X,q,[1,2,3],t)}
}
const exhaustive=S.contracts;
let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const unique=new Set();
for(let k=0;k<600;k++){
 const N=5,t=1+rand(2),fine=range(N).map(()=>rand(3)),coarse=fine.map(x=>+(x===2));
 const cols=[...range(t+1).map(()=>[...fine]),coarse,range(N).map(()=>rand(3)),range(N).map(()=>rand(2))];
 const X=range(N).map(x=>cols.map(col=>col[x])),q=range(N).map(()=>rand(2)),c=[...range(t+1).map(()=>1+rand(3)),4+rand(2),1+rand(5),1+rand(5)];
 const key=JSON.stringify([X,q,c,t]);if(unique.has(key))continue;unique.add(key);run(X,q,c,t);
}
const panels=[];
for(const t of [0,1,2]){
 const N=5,cols=[...range(t+1).map(()=>range(N)),...range(8).map(i=>range(N).map(x=>((i+1)>>x)&1))];
 const X=range(N).map(x=>cols.map(col=>col[x])),c=cols.map((_,i)=>i<t+1?i+1:5+(i%4)),q=range(N);
 panels.push({t,n:c.length,...run(X,q,c,t)});
}
// Countermodels to dropping the multiplicity or price condition.
const X1=[[0,0],[1,1],[2,1]],q1=[0,1,1],c1=[1,2];
const missingBackup={full:reference(X1,q1,c1,1).value,removed:reference(X1,q1,c1,1,1).value,infeasible:c1.reduce((a,b)=>a+b,0)+1};
assert(missingBackup.full===3&&missingBackup.removed===missingBackup.infeasible,"backup countermodel");
const X2=[[0,0,0],[1,1,1],[2,2,1]],q2=[0,1,1],c2=[1,5,2];
const price={full:reference(X2,q2,c2,1).value,removed:reference(X2,q2,c2,1,2).value};
assert(price.full===3&&price.removed===6,"price countermodel");
const X3=[[0,0,0,0],[1,7,1,0],[2,8,1,1]],c3=[1,2,3,1],B=[0,1,2],U=[0,1,2,3];
assert(check(X3,c3,B,U,1,2,[0,1]),"valid certificate");
for(const v of [[1,2,[0]],[1,2,[0,0]],[1,2,[0,2]],[1,2,[0,3]],[2,2,[0,1]],[1,3,[0,1]]]){
 assert(!check(X3,c3,B,U,v[0],v[1],v[2]),"mutation accepted");S.mutationsRejected++;
}
return {status:"ANALYTIC_AND_FINITE_NOT_FORMAL",exhaustive,distinctGenerated:unique.size,stats:S,panels,missingBackup,price,elapsedMs:now()-start};
}
if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(audit(),null,2));
