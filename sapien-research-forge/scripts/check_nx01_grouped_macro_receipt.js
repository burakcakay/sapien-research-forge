"use strict";
function run(source){
 const start=Date.now(),ok=(v,m)=>{if(!v)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),clone=x=>JSON.parse(JSON.stringify(x));
 const cut=source.indexOf("// Specialized baseline:");ok(cut>0&&source.startsWith("function research(){"),"dependency boundary");
 const K=new Function(source.slice(0,cut)+"return {scope,reference,produce,verify};}\nreturn research();")();
 const proj=(X,L)=>X.map(r=>L.map(i=>r[i])),scope=(X,q,c,t)=>JSON.stringify(["NX01/grouped-macro/v1",X,q,c,t]);
 function joint(X,G){const m=new Map();return X.map(r=>{const k=JSON.stringify(G.map(i=>r[i]));if(!m.has(k))m.set(k,m.size);return m.get(k)})}
 function verify(X,q,c,t,v,p){try{
  if(!p||p.scope!==scope(X,q,c,t)||p.value!==v||!Array.isArray(X)||!Array.isArray(q)||!Array.isArray(c))return false;
  const n=c.length,N=q.length,L=p.live,G=p.groups;
  if(N<1||N>24||n<1||n>12||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(x=>Number.isSafeInteger(x)&&x>0)||!Number.isSafeInteger(c.reduce((a,b)=>a+b,1))||!Array.isArray(L)||!L.length||!Number.isInteger(t)||t<0||t>L.length||!Array.isArray(G)||G.some(g=>!Array.isArray(g)||!g.length)||!Array.isArray(p.macros)||p.macros.length!==G.length)return false;
  const all=L.concat(G.flat());if(all.length!==n||new Set(all).size!==n||!all.every(i=>Number.isInteger(i)&&i>=0&&i<n))return false;
  const Y=proj(X,L),w=L.map(i=>c[i]);
  for(let k=0;k<G.length;k++){const a=p.macros[k];if(!a||!Number.isSafeInteger(a.value)||a.value<0||a.value>Math.min(...G[k].map(i=>c[i]))||!K.verify(Y,joint(X,G[k]),w,t,a.value,a))return false}
  return K.verify(Y,q,w,t,v,p.reduced);
 }catch{return false}}
 const S={sourceContracts:0,targetContracts:0,macroCertificates:0,finite:0,impossible:0,zero:0,mutationsRejected:0,equivalentRebindings:0,changedPartitionRejections:0,fullStates:0,reducedStates:0,macroStates:0,fullProofNodes:0,composedProofNodes:0,fullBytes:0,composedBytes:0,fullSolveMs:0,fullProduceMs:0,fullVerifyMs:0,macroSolveAndProduceMs:0,reducedSolveMs:0,reducedProduceMs:0,composedVerifyMs:0};
 const nodes=p=>p.proofs.reduce((a,z)=>a+z.nodes.length,0),bytes=p=>JSON.stringify(p).length;
 function receipt(X,q,c,t){const r=K.reference(X,q,c,t);return K.produce(X,q,c,t,r)}
 function test(X,c,t,L,G,targets){
  S.sourceContracts++;const Y=proj(X,L),w=L.map(i=>c[i]);let a=Date.now();
  const M=G.map(g=>{const q=joint(X,g),r=K.reference(Y,q,w,t);ok(r.value!==null&&r.value<=Math.min(...g.map(i=>c[i])),"unaffordable group");S.macroStates+=r.memo.size;S.macroCertificates++;return K.produce(Y,q,w,t,r)});
  S.macroSolveAndProduceMs+=Date.now()-a;
  for(const q of targets){
   a=Date.now();const F=K.reference(X,q,c,t);S.fullSolveMs+=Date.now()-a;
   a=Date.now();const f=K.produce(X,q,c,t,F);S.fullProduceMs+=Date.now()-a;
   a=Date.now();ok(K.verify(X,q,c,t,F.value,f),"full proof");S.fullVerifyMs+=Date.now()-a;
   a=Date.now();const R=K.reference(Y,q,w,t);S.reducedSolveMs+=Date.now()-a;
   a=Date.now();const r=K.produce(Y,q,w,t,R);S.reducedProduceMs+=Date.now()-a;
   const p={scope:scope(X,q,c,t),value:R.value,live:L,groups:G,macros:M,reduced:r};
   a=Date.now();ok(F.value===R.value&&verify(X,q,c,t,F.value,p),"composed proof");S.composedVerifyMs+=Date.now()-a;
   S.targetContracts++;S.finite+=R.value!==null;S.impossible+=R.value===null;S.zero+=R.value===0;
   S.fullStates+=F.memo.size;S.reducedStates+=R.memo.size;S.fullProofNodes+=nodes(f);S.composedProofNodes+=nodes(r)+M.reduce((z,m)=>z+nodes(m),0);S.fullBytes+=bytes(f);S.composedBytes+=bytes(p);
   function reject(z,xx=X,cc=c){ok(!verify(xx,q,cc,t,F.value,z),"mutant accepted");S.mutationsRejected++}
   reject({...p,scope:p.scope+" "});reject({...p,value:F.value===null?0:null});
   reject({...p,groups:G.map((g,i)=>i?g:g.slice(1))});reject({...p,live:L.concat(G[0][0])});reject({...p,macros:M.slice(1)});
   let bad=clone(p);bad.macros[0].proofs[0].nodes.pop();reject(bad);
   bad=clone(p);bad.reduced.proofs[0].nodes.pop();reject(bad);
   const cc=c.slice();cc[G[0][0]]++;reject(p,X,cc);
   const xx=clone(X);xx[0][G[0][0]]+=100;reject(p,xx);
   // Rebinding an external scope is allowed only if the actual proof still verifies.
   // The joint vector is represented by equality of tuples, not literal names.
   const same=JSON.stringify(joint(xx,G[0]))===JSON.stringify(joint(X,G[0]));
   const accepted=verify(xx,q,c,t,F.value,{...p,scope:scope(xx,q,c,t)});
   ok(accepted===same,"partition rebinding");
   if(same){ok(K.reference(xx,q,c,t).value===F.value,"rebound optimum");S.equivalentRebindings++}else S.changedPartitionRejections++;
  }
 }
 const qs=X=>[X.map((_,i)=>i),X.map((_,i)=>i&1),X.map((_,i)=>+(i===0)),X.map(()=>0)];
 for(const t of [0,1,2]){
  const r=t+1,L=seq(2*r),G=[seq(3).map(i=>2*r+i)];
  const X=seq(4).map(x=>{let a=x&1,b=x>>1;return [...seq(r).map(()=>a),...seq(r).map(()=>b),a^b,a&b,a|b]});
  test(X,[...L.map(()=>1),...G[0].map(()=>t+2)],t,L,G,qs(X));
  const H=[[2*r,2*r+1],[2*r+2,2*r+3]],Z=seq(4).map(x=>[...seq(r).map(()=>x&1),...seq(r).map(()=>x>>1),x&1,2*(x&1),x>>1,3*(x>>1)]);
  test(Z,[...L.map(()=>1),...H.flat().map(()=>r)],t,L,H,qs(Z));
 }
 test([[0,0,7],[0,0,7],[1,1,8],[1,1,8]],[1,1,2],1,[0,1],[[2]],[[0,1,0,1],[0,0,1,1],[0,0,0,0]]);
 const C=[[0,0,0],[1,1,0]],cc=[1,1,1],q=[0,1],t=0,L=[2],G=[[0],[1]];
 const M=[receipt(proj(C,[1]),q,[1],0),receipt(proj(C,[0]),q,[1],0)];
 ok(M.every(m=>m.value===1&&K.verify([[0],[1]],q,[1],0,1,m)),"local cycle receipts");
 const R=receipt(proj(C,L),q,[1],0);ok(K.reference(C,q,cc,t).value===1&&R.value===null,"cycle control");
 ok(!verify(C,q,cc,t,null,{scope:scope(C,q,cc,t),value:null,live:L,groups:G,macros:M,reduced:R}),"cyclic deletion");
 const D=[[0,0,0],[0,1,1],[1,0,2],[1,1,3]],dc=[1,1,1],dq=[0,1,2,3],Y=proj(D,[0,1]),w=[1,1],r=receipt(Y,dq,w,0);
 ok(r.value===2&&K.reference(D,dq,dc,0).value===1,"cost control");
 ok(!verify(D,dq,dc,0,2,{scope:scope(D,dq,dc,0),value:2,live:[0,1],groups:[[2]],macros:[r],reduced:r}),"cost guard");
 return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",...S,extraNegativeControls:2,elapsedMs:Date.now()-start};
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module){
 const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
 const b=fs.readFileSync(path.join(__dirname,"check_nx01_exact_optimum_receipt.js"));
 const h=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
 if(h!=="5af5402c552db9f9699bcdc9e574fb6f98556d06")throw Error("pinned dependency mismatch");
 console.log(JSON.stringify(run(b.toString("utf8")),null,2));
}

/*
NX-01/P3-G0 2026-12-09. Parent 8b413564f21b8ef86e1ad2b919b3f9badbe7b3b8; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
THEOREM (independent analytic derivation, not machine-formal). Finite explicit deterministic nondestructive one-shot labelled observations, positive fixed costs, global budget t of visible adversarial erasures. Partition original labels U into retained L and disjoint nonempty removed groups G_g. Suppose for each g a robust protocol on L computes the whole output vector O_g with worst-case cost d_g. Then V_U(q)<=V_L(q)<=V_U(q)+sum_g max(0,d_g-min_{j in G_g}c_j) for every exact target q (extended infinity). If every d_g<=min group cost, equality holds, including infeasibility.
Proof: simulate any original winning policy P with persistent cache of retained outcomes including erasures. At first virtual request to a group, execute its vector protocol, replaying prior cached retained outcomes without charge, and store the resulting vector. Feed true successful output for every virtual removed request. Every vector execution sees <=t distinct erased labels because all real executions share one global budget; virtual P sees <=t distinct erasures, hence a legal history. Actual cost for each invoked group <=d_g; virtual P pays at least first queried label's cost for that group. Actual retained requests cost no more than virtual charges, subsequent removed group requests cost zero. Thus pathwise additive bound, then minimax. Reverse inequality by restriction. For zero slack exact reduced receipts lift both directions including impossible. No hidden state recovery claimed. Cyclic local certificates insufficient: two identical bit labels can emulate each other but deleting both leaves a constant. Joint vector may cost more than individual macros; sufficient not necessary.
IMPLEMENTATION: actual archived exact optimum producer/receiver extracted at fixed marker from pinned blob 5af5402c552db9f9699bcdc9e574fb6f98556d06, no new Bellman solver. Adapter rebuilds joint targets as row-order tuple classes from external source, checks full partition, macro exact receipts against retained-only scope and costs, then exact reduced receipt. Exact macro proof stronger than required (upper proof enough). Source binding via exact JSON equality, not authentication. Renaming tuple values while preserving partition permits reuse under explicitly rebound external scope; no unmodified stale scope accepted. Extraction not hardened module interface; original receiver and JS runtime trusted. Limits inherited N<=24,n<=12; t<=retained labels. No production integration or Corsa verdict. Node CLI pins Git blob; V8 used fetched pinned content, CLI not separately executed.
EXPERIMENT: seven fixed structured source/cost/loss contracts, not held-out data, 27 target contracts including impossible/constant, nine stale/invalid mutations per target plus explicit rebinding checks and two negative controls. Real prior receipt functions; prior test suite not replayed. Macro generation once per source, verification repeats all macros per query. Group proposal supplied. State counts exclude macro states separately listed; bytes include repeated macro receipts and original scope, ASCII JSON length not RAM. Timings Date.now single V8 run not statistical performance. First run passed but branch URL encoding failed before write; second draft falsely expected all rebound mutations to fail, corrected by checking whether joint partition changed and re-solving accepted cases. No incorrect result promoted. Group discovery, energy, peak RAM, IO, hardened dependency security, strongest equal-assurance performance NOT MEASURED. Lean/CakePB unavailable; original OMEGA-006 and full historical bundle not obtained; Olivia/Corsa not executed. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. Related primary literature: https://proceedings.mlr.press/v32/cicalese14.html and https://doi.org/10.1145/263699.263712. No academic priority claim.
NEXT: typed module, upper-only macro proof and independently verified kernel, held-out end-to-end cost before more pruning. No auto-merge.
Actual V8 output:
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "sourceContracts": 7,
  "targetContracts": 27,
  "macroCertificates": 10,
  "finite": 26,
  "impossible": 1,
  "zero": 7,
  "mutationsRejected": 243,
  "equivalentRebindings": 12,
  "changedPartitionRejections": 15,
  "fullStates": 39661,
  "reducedStates": 3899,
  "macroStates": 2013,
  "fullProofNodes": 704,
  "composedProofNodes": 1683,
  "fullBytes": 23537,
  "composedBytes": 57740,
  "fullSolveMs": 107,
  "fullProduceMs": 5,
  "fullVerifyMs": 2,
  "macroSolveAndProduceMs": 8,
  "reducedSolveMs": 11,
  "reducedProduceMs": 5,
  "composedVerifyMs": 7,
  "extraNegativeControls": 2,
  "elapsedMs": 191
}
*/
