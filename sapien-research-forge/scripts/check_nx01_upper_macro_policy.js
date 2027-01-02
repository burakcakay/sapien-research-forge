"use strict";
function run(source){
 const assert=(x,m)=>{if(!x)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),seq=n=>Array.from({length:n},(_,i)=>i),key=(b,u,t)=>`${b}:${u}:${t}`,ids=(m,n)=>seq(n).filter(i=>m&(1<<i));
 const cut=source.indexOf("// Specialized baseline:");assert(cut>0&&source.startsWith("function research(){"),"dependency");
 const K=new Function(source.slice(0,cut)+"return {reference,produce,verify};}\nreturn research();")();
 const scope=(X,q,c,t,d)=>JSON.stringify(["NX01/upper-policy/v1",X,q,c,t,d]);
 function synth(X,q,c,t,d){
  const N=q.length,n=c.length,A=(1<<N)-1,F=(1<<n)-1,memo=new Map(),choice=new Map();
  function children(B,U,r,i){const parts=new Map();for(const j of ids(B,N))parts.set(X[j][i],(parts.get(X[j][i])||0)|(1<<j));const v=U^(1<<i),a=[...parts.values()].map(b=>[b,v,r]);if(r)a.push([B,v,r-1]);return a}
  function win(B,U,r){const k=key(B,U,r);if(memo.has(k))return memo.get(k);const budget=d-sum(ids(F^U,n).map(i=>c[i]));let a=ids(B,N),res=false;
   if(budget>=0){if(a.every(i=>q[i]===q[a[0]])){res=true;choice.set(k,null)}
    else for(const i of ids(U,n).sort((i,j)=>c[i]-c[j]||i-j)){if(c[i]<=budget&&children(B,U,r,i).every(v=>win(...v))){res=true;choice.set(k,i);break}}}
   memo.set(k,res);return res}
  if(!win(A,F,t))return {p:null,states:memo.size};
  const nodes=[],seen=new Set();
  function add(B,U,r){let k=key(B,U,r);if(seen.has(k))return;seen.add(k);let i=choice.get(k);nodes.push([B,U,r,i]);if(i!==null)for(const v of children(B,U,r,i))add(...v)}
  add(A,F,t);return {p:{scope:scope(X,q,c,t,d),nodes},states:memo.size}
 }
 function verify(X,q,c,t,d,p){
  try{const N=q.length,n=c.length,total=sum(c);
   if(!Array.isArray(q)||!Array.isArray(c)||!Array.isArray(X)||N<1||N>24||n<1||n>12||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(x=>Number.isSafeInteger(x)&&x>0)||!Number.isSafeInteger(total+1)||!Number.isInteger(t)||t<0||t>n||!Number.isSafeInteger(d)||d<0||!p||p.scope!==scope(X,q,c,t,d)||!Array.isArray(p.nodes))return false;
   const A=(1<<N)-1,F=(1<<n)-1,M=new Map(),seen=new Set(),valid=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
   for(const r of p.nodes){if(!Array.isArray(r)||r.length!==4||!valid(r[0],1,A)||!valid(r[1],0,F)||!valid(r[2],0,t)||M.has(key(...r.slice(0,3))))return false;M.set(key(...r.slice(0,3)),r[3])}
   function check(B,U,r){
    const k=key(B,U,r);if(!M.has(k))return false;if(seen.has(k))return true;
    let remaining=d-total;for(let i=0;i<n;i++)if(U&(1<<i))remaining+=c[i];if(remaining<0)return false;
    let first=-1,terminal=true;for(let j=0;j<N;j++)if(B&(1<<j)){if(first<0)first=j;else if(q[j]!==q[first])terminal=false}
    const i=M.get(k);if(terminal){if(i!==null)return false}
    else{if(!valid(i,0,n-1)||!(U&(1<<i))||c[i]>remaining)return false;
     const V=U^(1<<i),parts=new Set();for(let j=0;j<N;j++)if(B&(1<<j)){let f=0;for(let h=0;h<N;h++)if((B&(1<<h))&&X[h][i]===X[j][i])f|=1<<h;parts.add(f)}
     for(const f of parts)if(!check(f,V,r))return false;if(r&&!check(B,V,r-1))return false;
    }seen.add(k);return true
   }return check(A,F,t)&&seen.size===M.size
  }catch{return false}
 }
 const S={thresholdCases:0,feasible:0,rejectedMutations:0,structuredGroups:0,targetCases:0,oldStates:0,newStates:0,oldNodes:0,newNodes:0,oldBytes:0,newBytes:0,oldBuildMs:0,newBuildMs:0,oldVerifyMs:0,newVerifyMs:0,oldComposedBytes:0,newComposedBytes:0};
 let seed=0x8512abc;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
 function threshold(X,q,c,t,d){
  const ref=K.reference(X,q,c,t),r=synth(X,q,c,t,d),yes=ref.value!==null&&ref.value<=d;S.thresholdCases++;assert(!!r.p===yes,"threshold equivalence");
  if(yes){S.feasible++;assert(verify(X,q,c,t,d,r.p),"valid policy");const bad=[{...r.p,scope:r.p.scope+" "},{...r.p,nodes:r.p.nodes.slice(1)},{...r.p,nodes:r.p.nodes.concat([r.p.nodes[0]])},{...r.p,nodes:r.p.nodes.map((a,i)=>i?a:[...a.slice(0,3),a[3]===null?0:null])}];for(const p of bad){assert(!verify(X,q,c,t,d,p),"mutation");S.rejectedMutations++}}
 }
 for(let k=0;k<240;k++){const N=2+rnd(5),n=1+rnd(6),X=seq(N).map(()=>seq(n).map(()=>rnd(3))),q=seq(N).map(()=>rnd(3)),c=seq(n).map(()=>1+rnd(4)),t=rnd(Math.min(3,n+1));for(let d=0;d<=sum(c);d++)threshold(X,q,c,t,d)}
 const joint=(X,G)=>{let m=new Map();return X.map(r=>{let k=JSON.stringify(G.map(i=>r[i]));if(!m.has(k))m.set(k,m.size);return m.get(k)})};
 function adapter(X,q,c,t,v,p){try{const L=p.live,G=p.groups,all=L.concat(G.flat()),n=c.length; if(!Array.isArray(L)||!L.length||!Array.isArray(G)||G.some(g=>!Array.isArray(g)||!g.length)||all.length!==n||new Set(all).size!==n||!all.every(i=>Number.isInteger(i)&&i>=0&&i<n)||p.scope!==JSON.stringify([X,q,c,t,v])||!Array.isArray(p.macros)||p.macros.length!==G.length)return false;
  const Y=X.map(r=>L.map(i=>r[i])),w=L.map(i=>c[i]);for(let i=0;i<G.length;i++)if(!verify(Y,joint(X,G[i]),w,t,Math.min(...G[i].map(j=>c[j])),p.macros[i]))return false;
  return K.verify(Y,q,w,t,v,p.reduced)
 }catch{return false}}
 function panel(X,c,t,L,G,targets){
  const Y=X.map(r=>L.map(i=>r[i])),w=L.map(i=>c[i]),old=[],neo=[];
  for(const g of G){const q=joint(X,g),d=Math.min(...g.map(i=>c[i]));let a=Date.now(),r=K.reference(Y,q,w,t),p=K.produce(Y,q,w,t,r);S.oldBuildMs+=Date.now()-a;assert(r.value!==null&&r.value<=d,"old upper");a=Date.now();assert(K.verify(Y,q,w,t,r.value,p),"old check");S.oldVerifyMs+=Date.now()-a;
   a=Date.now();const u=synth(Y,q,w,t,d);S.newBuildMs+=Date.now()-a;assert(u.p,"upper");a=Date.now();assert(verify(Y,q,w,t,d,u.p),"new check");S.newVerifyMs+=Date.now()-a;
   S.structuredGroups++;S.oldStates+=r.memo.size;S.newStates+=u.states;S.oldNodes+=p.proofs.reduce((a,z)=>a+z.nodes.length,0);S.newNodes+=u.p.nodes.length;S.oldBytes+=JSON.stringify(p).length;S.newBytes+=JSON.stringify(u.p).length;old.push(p);neo.push(u.p)
  }
  for(const q of targets){const f=K.reference(X,q,c,t),r=K.reference(Y,q,w,t),p={scope:JSON.stringify([X,q,c,t,f.value]),live:L,groups:G,macros:neo,reduced:K.produce(Y,q,w,t,r)};assert(f.value===r.value&&adapter(X,q,c,t,f.value,p),"lift");S.targetCases++;S.newComposedBytes+=JSON.stringify(p).length;S.oldComposedBytes+=JSON.stringify({...p,macros:old}).length;
   assert(!adapter(X,q,c,t,f.value,{...p,macros:neo.slice(1)}),"missing macro");S.rejectedMutations++;
  }
 }
 const targets=X=>[X.map((_,i)=>i),X.map((_,i)=>i&1),X.map((_,i)=>+(i===0)),X.map(()=>0)];
 for(let t=0;t<=2;t++){const r=t+1,L=seq(2*r),G=[seq(3).map(i=>2*r+i)],X=seq(4).map(x=>[...seq(r).map(()=>x&1),...seq(r).map(()=>x>>1),(x&1)^(x>>1),(x&1)&(x>>1),(x&1)|(x>>1)]);panel(X,[...L.map(()=>1),...G[0].map(()=>t+3)],t,L,G,targets(X));
 const H=[[2*r,2*r+1],[2*r+2,2*r+3]],Z=seq(4).map(x=>[...seq(r).map(()=>x&1),...seq(r).map(()=>x>>1),x&1,2*(x&1),x>>1,3*(x>>1)]);panel(Z,[...L.map(()=>1),...H.flat().map(()=>r+1)],t,L,H,targets(Z))}
 panel([[0,0,7],[0,0,7],[1,1,8],[1,1,8]],[1,1,3],1,[0,1],[[2]],[[0,1,0,1],[0,0,1,1],[0,0,0,0]]);
 const X=[[0,0],[1,1]],q=[0,1],c=[1,1],u=synth(X,q,c,1,2).p;assert(u&&verify(X,q,c,1,2,u),"loss control");const missing={...u,nodes:u.nodes.filter(r=>!(r[0]===3&&r[2]===0))};assert(!verify(X,q,c,1,2,missing),"missing loss");S.rejectedMutations++;
 assert(!synth(X,q,c,1,1).p,"budget counterexample");assert(!verify(X,q,c,1,1,{...u,scope:scope(X,q,c,1,1)}),"rebound budget");S.rejectedMutations++;
 return S
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path"),b=fs.readFileSync(path.join(__dirname,"check_nx01_exact_optimum_receipt.js"));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!=="5af5402c552db9f9699bcdc9e574fb6f98556d06")throw Error("dependency mismatch");console.log(JSON.stringify(run(b.toString("utf8")),null,2));}
/*
NX-01/P3-G0 2026-12-09 parent 6e957ebfadfc8771a70cbbbe12f1241bc012cf0b. Upper-only macro receipts, analytical + finite, NOT FORMAL.
Theorem: under the finite nondestructive deterministic paid one-shot visible erasure model, a policy DAG rooted at (all states, all retained labels,t) whose terminal nodes are target-homogeneous and whose internal nodes pay an available label, cover every nonempty successful fiber and the erasure edge if t>0, with nonnegative residual budget, proves V<=d. Induction on |U| proves soundness; conversely a winning policy can be chosen Markov in (B,U,t), since paid cost is total minus unused cost, and finite histories have no other predictive information in this model. Thus upper receipt exists iff V<=d. Not an optimum claim. Dropping the negative optimality proof is safe for grouped substitution because the previous lift theorem needs only d<=min removed costs. Group target is exact tuple partition; reduced optimum still requires two-sided old receipt. No full-state recovery implied. Each reachable DAG node is checked once; independent verifier uses pairwise fibers O(N^2) per internal node plus O(n+N) residual/terminal checks; dictionary lookup expected, not hard worst-case guarantee. Threshold search worst case exponential, can be slower than optimum; no polynomial claim. Missing erasure branch and budget-rebound controls falsify weakened verification. Counterexample for general destructive observations: retained readings can change source; replay no longer legal; excluded.
Related primary literature https://proceedings.mlr.press/v32/cicalese14.html ; https://www.cs.umd.edu/~jkatz/TEACHING/comp_sec_F04/downloads/pcc.pdf . No academic priority claim.
240 generated small source instances (not deduplicated) with all integer budgets; 7 structured source panels adapted from prior checkpoint, slack increased in 6 panels / final panel; not held-out real world. Old/new isolated macro build and verification Date.now totals single V8 run; composed byte estimates compare same envelope and unchanged reduced proof, not full original schema. Old and new macro proofs built once per source. Exact solver and receiver from pinned public blob 5af5402c552db9f9699bcdc9e574fb6f98556d06. No actual Corsa/Olivia, no Lean/CakePB execution; source package not fully obtained. G0 OPEN/G1 LOCKED; NX-01 PARTIAL. Energy, peak RAM, discovery of groups, IO, dependency hardening and strongest equal-assurance performance NOT MEASURED. CLI not separately executed. No merge. NEXT: validate upper policies in actual typed receiver/formal kernel, separate amortized shared macro cache and held-out end-to-end benchmark; no more standalone pruning without evidence.
Actual V8 results:
{
  "thresholdCases": 2380,
  "feasible": 992,
  "rejectedMutations": 3997,
  "structuredGroups": 10,
  "targetCases": 27,
  "oldStates": 2013,
  "newStates": 330,
  "oldNodes": 254,
  "newNodes": 162,
  "oldBytes": 7876,
  "newBytes": 3188,
  "oldBuildMs": 12,
  "newBuildMs": 2,
  "oldVerifyMs": 3,
  "newVerifyMs": 0,
  "oldComposedBytes": 56822,
  "newComposedBytes": 38249,
  "elapsedMs": 1982
}
*/
