"use strict";
function run(upper,exact){
 const A=(x,m)=>{if(!x)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x)),seq=n=>Array.from({length:n},(_,i)=>i);
 const cut=upper.indexOf(" const S={thresholdCases:");A(cut>0,"upper dependency");
 const K=new Function(upper.slice(0,cut)+"return {synth,verify,K};}\nreturn run(arguments[0]);")(exact);
 const {synth,verify}=K,reference=K.K.reference;
 // Inputs are inert JSON values. No hostile JS objects or persistent trust.
 function valid(m){return m&&Array.isArray(m.X)&&m.X.length>0&&m.X.length<=24&&Array.isArray(m.c)&&m.c.length>0&&m.c.length<=12&&m.c.every(x=>Number.isSafeInteger(x)&&x>0)&&Number.isSafeInteger(m.c.reduce((a,b)=>a+b,1))&&m.X.every(row=>Array.isArray(row)&&row.length===m.c.length&&row.every(Number.isSafeInteger))&&Array.isArray(m.q)&&m.q.length===m.X.length&&m.q.every(Number.isSafeInteger)&&Number.isInteger(m.t)&&m.t>=0&&m.t<=m.c.length&&Number.isSafeInteger(m.d)&&m.d>=0}
 function checkTransport(old,m,f){
  if(!valid(m)||!Array.isArray(f)||f.length!==m.X.length||!f.every(i=>Number.isInteger(i)&&i>=0&&i<old.X.length)||m.c.length!==old.c.length||m.t>old.t||m.d<old.d||m.c.some((x,i)=>x>old.c[i]))return false;
  const target=new Map(),maps=m.c.map(()=>new Map());
  function bind(map,k,v){if(map.has(k))return map.get(k)===v;map.set(k,v);return true}
  for(let a=0;a<f.length;a++){if(!bind(target,old.q[f[a]],m.q[a]))return false;
   for(let i=0;i<m.c.length;i++)if(!bind(maps[i],m.X[a][i],old.X[f[a]][i]))return false}
  return true;
 }
 function store(){
  const receipts=new WeakMap();
  return {register(m,p){try{if(!valid(m))return null;const snapshot=clone(m);if(!verify(snapshot.X,snapshot.q,snapshot.c,snapshot.t,snapshot.d,p))return null;const h=Object.freeze({});receipts.set(h,snapshot);return h}catch{return null}},
   transport(h,m,f){try{const old=receipts.get(h);return !!old&&checkTransport(old,m,f)}catch{return false}}};
 }
 let seed=0x47eb125a;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
 const S={oldModels:0,oldPolicyNodes:0,transportCases:0,distinctTransportCases:0,exactReferenceStates:0,rejected:0,falseUpperControls:0,oldBuildMs:0,oldRegisterMs:0,transportMs:0,freshBuildMs:0,freshVerifyMs:0,freshNodes:0};
 const seen=new Set(),bank=store(),examples=[];
 for(let j=0;j<64;j++){
  const t=j%2,r=t+1,n=2*r;
  const old={X:seq(4).map(x=>seq(n).map(i=>(x>>(i>=r?1:0))&1)),q:seq(4),c:seq(n).map(()=>1+rnd(4)),t,d:0};
  old.d=reference(old.X,old.q,old.c,old.t).value;A(old.d!==null,"old feasible");
  let a=Date.now(),p=synth(old.X,old.q,old.c,old.t,old.d).p;S.oldBuildMs+=Date.now()-a;A(p,"old policy");
  a=Date.now();const h=bank.register(old,p);S.oldRegisterMs+=Date.now()-a;A(h,"register");S.oldModels++;S.oldPolicyNodes+=p.nodes.length;
  for(let k=0;k<16;k++){
   const f=seq(2+rnd(7)).map(()=>rnd(4)),g=seq(4).map(()=>rnd(3));
   const m={X:f.map((x,b)=>old.X[x].map(v=>v*100+(k%2?b:rnd(3)))),q:f.map(x=>g[x]),c:old.c.map(v=>1+rnd(v)),t:rnd(t+1),d:old.d+rnd(3)};
   a=Date.now();A(bank.transport(h,m,f),"transport");S.transportMs+=Date.now()-a;S.transportCases++;seen.add(JSON.stringify([old,m,f]));
   const ref=reference(m.X,m.q,m.c,m.t);A(ref.value!==null&&ref.value<=m.d,"independent optimum");S.exactReferenceStates+=ref.memo.size;
   a=Date.now();const fp=synth(m.X,m.q,m.c,m.t,m.d).p;S.freshBuildMs+=Date.now()-a;A(fp,"fresh upper");
   a=Date.now();A(verify(m.X,m.q,m.c,m.t,m.d,fp),"fresh verify");S.freshVerifyMs+=Date.now()-a;S.freshNodes+=fp.nodes.length;
   if(k===0)examples.push({old,p,h,m,f});
  }
  const m=clone(old),f=seq(4);
  for(const [hh,mm,ff] of [[{},m,f],[h,{...m,d:old.d-1},f],[h,{...m,t:old.t+1},f],[h,{...m,c:m.c.map((v,i)=>v+(i===0))},f],[h,m,[0,1,2,4]],[h,m,[0,1,2]],[h,{...m,X:m.X.map(row=>row.map(()=>0))},f]]){A(!bank.transport(hh,mm,ff),"bad reuse");S.rejected++}
  const alien=store();A(!alien.transport(h,m,f),"cross receiver");S.rejected++;
  A(!bank.register(old,{...p,nodes:p.nodes.slice(1)}),"invalid registration");S.rejected++;
  old.X[0][0]=999;old.q[0]=999; p.nodes.length=0;A(bank.transport(h,m,f),"snapshot isolation");S.rejected+=0;
 }
 // Separate tiny countermodels where dropping a guard really makes the claimed upper bound false.
 function negative(old,m,f){const p=synth(old.X,old.q,old.c,old.t,old.d).p,h=bank.register(old,p);A(h&&!bank.transport(h,m,f),"guard");const v=reference(m.X,m.q,m.c,m.t).value;A(v===null||v>m.d,"false upper");S.falseUpperControls++}
 const o={X:[[0],[1]],q:[0,1],c:[1],t:0,d:1};
 negative(o,{...o,X:[[0],[0]]},[0,1]);negative(o,{...o,t:1},[0,1]);negative(o,{...o,c:[2]},[0,1]);negative(o,{...o,d:0},[0,1]);
 const z={...o,q:[0,0],d:0};negative(z,{...z,q:[0,1]},[0,1]);
 S.distinctTransportCases=seen.size;
 // Equal-assurance repeated transport: same trusted process, same payload, with or without old proof recheck.
 // Fresh target proof is a different path and cost is recorded above, not a strongest baseline.
 const old={X:seq(8).map(x=>seq(6).map(i=>(x>>(i>>1))&1)),q:seq(8),c:seq(6).map(()=>1),t:1,d:4};
 const p=synth(old.X,old.q,old.c,old.t,old.d).p;A(p,"benchmark policy");
 const h=bank.register(old,p);A(h,"benchmark register");const m=clone(old),f=seq(8),reps=1000;
 const cold=[],warm=[];
 for(let k=0;k<5;k++){
  const loop=cache=>{let a=Date.now();for(let i=0;i<reps;i++){if(!cache)A(verify(old.X,old.q,old.c,old.t,old.d,p),"old proof recheck");A(bank.transport(h,m,f),"bench");}return Date.now()-a};
  if(k%2){warm.push(loop(true));cold.push(loop(false))}else{cold.push(loop(false));warm.push(loop(true))}
 }
 return {...S,bench:{reps,cold,warm,policyNodes:p.nodes.length,policyBytes:JSON.stringify(p).length,snapshotBytes:JSON.stringify(old).length,registrationExcluded:true}};
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");function get(name,sha){let b=fs.readFileSync(path.join(__dirname,name));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==sha)throw Error("dependency mismatch");return b.toString("utf8")}console.log(JSON.stringify(run(get("check_nx01_upper_macro_policy.js","87daed9cab1e2a85f7ce87d57c0b552fa3075c28"),get("check_nx01_exact_optimum_receipt.js","5af5402c552db9f9699bcdc9e574fb6f98556d06")),null,2))}
/*
NX-01 P3/G0, 2026-12-09, parent 49d2dc128a6b5453548e1273bb235bfc2f8a7cdf.
ANALYTIC_PROOF_CANDIDATE + FINITE. Upper policy transport, not exact optimum.
Let old finite static model X, q, paid one-shot labels i with costs c, visible erasure budget t, verified upper bound d. New model Y and map f:Y->X, same labels; require old O_i(f(y))=a_i(new O_i(y)) (each new reading determines old reading on mapped rows), new q(y)=b(old q(f(y))), c'_i<=c_i, t'<=t, d'>=d. Then V_new<=d'. Proof: simulate the old policy with translated successful readings and identical erasures; old candidate set includes f(actual state), old erasures never exceed t, each label used once. Every translated path is legal in old model and costs no more. Old terminal determines new q through b. No injectivity/surjectivity needed. Maps a_i,b constructed by functional consistency checks, O(|Y| * n) expected map operations; no enumeration of policy DAG after registration. Sufficient not necessary; no transfer of lower bounds, no full recovery, destructive/adaptive observation semantics excluded. For exact equivalence require reverse transport with equal bounds/costs and both directions of query/observation sufficiency. Countermodels in script.
Implementation: same-process private WeakMap capability, validated immutable-by-encapsulation snapshot (JSON copy), no user-supplied digest as proof, no cross-process persistence, no revocation/eviction/hostile JS object support. The returned claim is existential upper bound only; production grouped adapter still needs exact reduced receipt and correct current group target and retained costs, not implemented here. Fresh verifier is the pinned predecessor, not formal kernel. Synthetic generated panels, duplicates counted separately; timing Date.now single V8 run, repeated identical request is deliberately narrow. Cached and rechecking baselines share identical transport test; warm path excludes initial validation, no strongest cache baseline or general superiority. Serialized snapshot size excludes WeakMap heap overhead, no peak RAM/energy/IO/dependency security/group discovery/real data measured. No Corsa/Olivia/Lean/CakePB execution, no OMEGA-006 lineage closure. G0 OPEN/G1 LOCKED; NX-01 PARTIAL. Related literature: Blackwell (1953) https://doi.org/10.1214/aoms/1177729032 ; Necula (1997) https://doi.org/10.1145/263699.263712 . No academic priority claim.
NEXT: integrate into actual grouped adapter with externally bound group target, test shared and stale receipts under varying source/goal, compare equally cached baseline and formal kernel.
Actual V8 output:
{
  "oldModels": 64,
  "oldPolicyNodes": 864,
  "transportCases": 1024,
  "distinctTransportCases": 1024,
  "exactReferenceStates": 25443,
  "rejected": 576,
  "falseUpperControls": 5,
  "oldBuildMs": 3,
  "oldRegisterMs": 2,
  "transportMs": 9,
  "freshBuildMs": 48,
  "freshVerifyMs": 33,
  "freshNodes": 6846,
  "bench": {
    "reps": 1000,
    "cold": [
      148,
      144,
      178,
      152,
      147
    ],
    "warm": [
      10,
      10,
      10,
      10,
      10
    ],
    "policyNodes": 56,
    "policyBytes": 963,
    "snapshotBytes": 171,
    "registrationExcluded": true
  },
  "elapsedMs": 991
}
*/
