"use strict";
function run(exact,upper){
 const start=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((x,y)=>x+y,0),copy=x=>JSON.parse(JSON.stringify(x));
 const cut=upper.indexOf(" const S={thresholdCases:");A(cut>0,"dependency boundary");
 const K=new Function(upper.slice(0,cut)+"return {synth,verify,K};}\nreturn run(arguments[0]);")(exact),{synth,verify}=K,E=K.K;
 const valid=m=>m&&Array.isArray(m.X)&&m.X.length>=1&&m.X.length<=24&&Array.isArray(m.q)&&m.q.length===m.X.length&&m.q.every(Number.isSafeInteger)&&Array.isArray(m.c)&&m.c.length>=1&&m.c.length<=12&&m.c.every(x=>Number.isSafeInteger(x)&&x>0)&&Number.isSafeInteger(sum(m.c)+1)&&m.X.every(r=>Array.isArray(r)&&r.length===m.c.length&&r.every(Number.isSafeInteger))&&Number.isInteger(m.t)&&m.t>=0&&m.t<=m.c.length&&Number.isSafeInteger(m.d)&&m.d>=0;
 const cost=(mask,c)=>sum(c.map((v,i)=>mask&(1<<i)?v:0)),canon=a=>{const m=new Map();return a.map(v=>{if(!m.has(v))m.set(v,m.size);return m.get(v)})};
 const joint=(X,g)=>canon(X.map(r=>JSON.stringify(g.map(i=>r[i]))));
 const upperKey=m=>JSON.stringify([m.X[0].map((_,i)=>canon(m.X.map(r=>r[i]))),canon(m.q),m.c,m.t,m.d]);
 function bank(){
  const vault=new WeakMap();
  return {
   register(m,p){try{if(!valid(m))return null;const old=copy(m),proof=copy(p);if(!verify(old.X,old.q,old.c,old.t,old.d,proof))return null;
    const F=(1<<old.c.length)-1,leaves=[...new Set(proof.nodes.filter(r=>r[3]===null).map(r=>F^r[1]))];
    const masks=leaves.filter(a=>!leaves.some(b=>a!==b&&(a&b)===a));const h=Object.freeze({});vault.set(h,{old,masks});return h}catch{return null}},
   check(h,m,f){try{const z=vault.get(h);if(!z||!valid(m))return false;const {old,masks}=z;if(m.c.length!==old.c.length||m.t>old.t||!Array.isArray(f)||f.length!==m.X.length||!f.every(i=>Number.isInteger(i)&&i>=0&&i<old.X.length))return false;
    if(masks.some(a=>cost(a,m.c)>m.d))return false;
    const maps=m.c.map(()=>new Map()),target=new Map();
    const bind=(map,k,v)=>{if(map.has(k))return map.get(k)===v;map.set(k,v);return true};
    return f.every((j,k)=>bind(target,old.q[j],m.q[k])&&maps.every((map,i)=>bind(map,m.X[k][i],old.X[j][i])));
   }catch{return false}},
   envelope(h,c){const z=vault.get(h);if(!z||c.length!==z.old.c.length||!c.every(x=>Number.isSafeInteger(x)&&x>0)||!Number.isSafeInteger(sum(c)+1))return null;return Math.max(...z.masks.map(a=>cost(a,c)))},
   count(h){return vault.get(h)?.masks.length}
  }
 }
 const B=bank();
 function register(m){const r=synth(m.X,m.q,m.c,m.t,m.d);A(r.p,"source upper");const h=B.register(m,r.p);A(h,"register");return {h,p:r.p,states:r.states}}
 // External full source defines the retained labels, group targets and thresholds;
 // neither a caller-supplied macro target nor a standalone handle is an exact receipt.
 function project(X,q,c,t,L,G){
  if(!Array.isArray(X)||!Array.isArray(c)||!Array.isArray(q)||!Array.isArray(L)||!L.length||!Array.isArray(G)||G.some(g=>!Array.isArray(g)||!g.length))return null;
  if(!valid({X,q,c,t,d:0})||t>L.length)return null;
  const all=L.concat(G.flat());if(all.length!==c.length||new Set(all).size!==c.length||!all.every(i=>Number.isInteger(i)&&i>=0&&i<c.length))return null;
  const Y=X.map(r=>L.map(i=>r[i])),w=L.map(i=>c[i]);
  return {Y,w,macros:G.map(g=>({X:Y,q:joint(X,g),c:w,t,d:Math.min(...g.map(i=>c[i]))}))}
 }
 function receive(X,q,c,t,L,G,v,proof,checkMacro){
  try{const s=project(X,q,c,t,L,G);return !!s&&s.macros.every(checkMacro)&&E.verify(s.Y,q,s.w,t,v,proof)}catch{return false}
 }
 // Independent fixed-policy execution on each source state and every erasure set
 // of cardinality <=t, including unused erased labels.
 function replay(m,p,c){
  const n=c.length,F=(1<<n)-1,M=new Map(p.nodes.map(r=>[r.slice(0,3).join(":"),r[3]]));let mx=0,paths=0;
  for(let x=0;x<m.X.length;x++)for(let lost=0;lost<=F;lost++){
   if(seq(n).filter(i=>lost&(1<<i)).length>m.t)continue;
   let b=(1<<m.X.length)-1,u=F,t=m.t;
   while(true){const i=M.get([b,u,t].join(":"));A(i!==undefined,"missing replay node");if(i===null)break;
    u^=1<<i;if(lost&(1<<i)){t--}else b=seq(m.X.length).reduce((s,j)=>s+(((b&(1<<j))&&m.X[j][i]===m.X[x][i])?1<<j:0),0);
   }
   mx=Math.max(mx,cost(F^u,c));paths++;
  }return {mx,paths}
 }
 const S={reweightCases:0,replayPaths:0,oldRuleMisses:0,acceptedTransport:0,exactComparisons:0,fullStates:0,reducedStates:0,negativeControls:0,exactMutations:0};
 // TI CD4511B Rev B p.4 truth table, LE=0, BI=LT=1. Codes 10..15 blank.
 const seg=["1111110","0110000","1101101","1111001","0110011","1011011","0011111","1110000","1111111","1110011"];
 const X=seq(16).map(x=>[...seq(4).map(i=>(x>>i)&1),...(seg[x]??"0000000").split("").map(Number)]),L=seq(4),G=[seq(7).map(i=>i+4)];
 const old={X:X.map(r=>r.slice(0,4)),q:joint(X,G[0]),c:[2,2,2,2],t:0,d:8};
 const initial=register(old);
 let seed=0x83cb1ac;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
 const cases=[];
 for(let k=0;k<24;k++){
  const f=seq(16).filter(i=>k%3===0||((i+k)%5!==0));if(k%2)f.reverse();
  const c=seq(4).map(()=>1+rnd(4)),d=B.envelope(initial.h,c);
  const table=f.map((j,i)=>X[j].map((v,l)=>l<4&&k%4===1?100*v+i:v));
  const w=[...c,...seq(7).map(()=>d+1)];
  const s=project(table,f.map(j=>j%2),w,0,L,G),m=s.macros[0];
  A(B.check(initial.h,m,f),"engineering transport");S.acceptedTransport++;if(c.some((v,i)=>v>old.c[i])||m.d<old.d)S.oldRuleMisses++;
  const rr=replay(old,initial.p,c);A(rr.mx===d,"envelope exact");S.reweightCases++;S.replayPaths+=rr.paths;
  for(const q of [f.map(j=>j%2),f.map(j=>+(j>=10)),joint(table,G[0])]){
   const r=E.reference(s.Y,q,c,0),p=E.produce(s.Y,q,c,0,r);A(receive(table,q,w,0,L,G,r.value,p,m=>B.check(initial.h,m,f)),"composed exact");
   cases.push({table,q,w,t:0,L,G,f,v:r.value,p});
   if(k<6){const full=E.reference(table,q,w,0);A(full.value===r.value,"full optimum");S.exactComparisons++;S.fullStates+=full.memo.size;S.reducedStates+=r.memo.size}
  }
 }
 // Additional robust nonzero-erasure policy, varied positive cost vectors.
 const R={X:seq(4).map(x=>[x&1,x&1,x>>1,x>>1]),q:seq(4),c:[2,2,2,2],t:1,d:6},rh=register(R);
 for(let k=0;k<120;k++){const c=seq(4).map(()=>1+rnd(8)),rr=replay(R,rh.p,c),d=B.envelope(rh.h,c);A(rr.mx===d,"robust exact envelope");S.reweightCases++;S.replayPaths+=rr.paths;const m={...R,c,d};A(B.check(rh.h,m,seq(4)),"robust transport");S.acceptedTransport++;const ref=E.reference(m.X,m.q,c,1);A(ref.value!==null&&ref.value<=d,"robust reference");S.exactComparisons++;if(d>0){A(!B.check(rh.h,{...m,d:d-1},seq(4)),"budget guard");S.negativeControls++}}
 const z=cases[0],s=project(z.table,z.q,z.w,z.t,z.L,z.G),m=s.macros[0],f=z.f;
 function neg(x,msg){A(!x,msg);S.negativeControls++}
 neg(B.check({},m,f),"fake capability");neg(bank().check(initial.h,m,f),"foreign store");neg(B.check(initial.h,{...m,t:1},f),"loss increase");neg(B.check(initial.h,{...m,d:0},f),"zero threshold");
 neg(B.check(initial.h,{...m,X:m.X.map(r=>r.map(()=>0))},f),"coarsened observations");
 neg(B.check(initial.h,{...m,q:f},f),"split blank target");
 neg(receive(z.table,z.q,z.w,0,z.L,[[4]],z.v,z.p,()=>true),"partition incomplete");
 neg(receive(z.table,z.q,z.w,0,z.L,z.G,z.v,{...z.p,scope:z.p.scope+" "},mm=>B.check(initial.h,mm,f)),"wrong exact scope");S.exactMutations++;
 const mutated=copy(z.table);mutated[10][4]=1;neg(receive(mutated,z.q,z.w,0,z.L,z.G,z.v,z.p,mm=>B.check(initial.h,mm,f)),"changed actual group target");
 // Equal cache rights: both paths memoize accepted canonical macro scopes in this
 // trusted process. Fresh baseline synthesizes and verifies once per cache miss.
 // Exact reduced proof and scope are rechecked on both sides, no difference in rights.
 function bench(transport){
  const t0=Date.now(),cache=new Set();let misses=0,buildStates=0,macroMs=0,exactMs=0;
  let local=null,initMs=0;if(transport){const a=Date.now();local=register(old);initMs=Date.now()-a}
  for(let rep=0;rep<5;rep++)for(const x of cases){
   let a=Date.now();const ss=project(x.table,x.q,x.w,x.t,x.L,x.G);A(ss,"bench source");
   for(const m of ss.macros){const key=upperKey(m);if(cache.has(key))continue;misses++;
    if(transport){A(B.check(local.h,m,x.f),"transport miss")}
    else{const p=synth(m.X,m.q,m.c,m.t,m.d);buildStates+=p.states;A(p.p&&verify(m.X,m.q,m.c,m.t,m.d,p.p),"fresh miss")}
    cache.add(key)
   }macroMs+=Date.now()-a;a=Date.now();A(E.verify(ss.Y,x.q,ss.w,x.t,x.v,x.p),"bench exact");exactMs+=Date.now()-a;
  }return {ms:Date.now()-t0,initMs,macroMs,exactMs,misses,buildStates,requests:5*cases.length};
 }
 const cold=[],warm=[];for(let k=0;k<5;k++){if(k%2){warm.push(bench(true));cold.push(bench(false))}else{cold.push(bench(false));warm.push(bench(true))}}
 return {...S,engineeringContracts:24,engineeringQueries:cases.length,oldMasks:B.count(initial.h),robustMasks:B.count(rh.h),cold,warm,elapsedMs:Date.now()-start}
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");function get(name,sha){const b=fs.readFileSync(path.join(__dirname,name));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==sha)throw Error("dependency mismatch");return b.toString("utf8")}console.log(JSON.stringify(run(get("check_nx01_exact_optimum_receipt.js","5af5402c552db9f9699bcdc9e574fb6f98556d06"),get("check_nx01_upper_macro_policy.js","87daed9cab1e2a85f7ce87d57c0b552fa3075c28")),null,2))}
/*
NX-01 P3/G0 2026-12-09; parent 921762d8b0aa127b549603df3f6271836cb8953a; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
ANALYTIC_PROOF_CANDIDATE + FINITE, not formal. Same finite deterministic nondestructive paid one-shot observation/visible erasure model as prior upper policies. For a fully verified upper policy P let A be the inclusion-maximal sets of labels used at reachable terminal nodes (reachable nodes only, checked by prior verifier). For any positive reweighted costs c', max_{S in A} sum_{i in S} c'_i is exactly worst-case cost of P on the unchanged source and erasure budget: each terminal mask has a legal path and every legal path ends in a terminal; paid labels never repeat. Any nonmaximal mask is dominated for nonnegative weights. Under the prior model transport's functional observation/query conditions and t'<=t, legal target paths translate into a subset of old paths, so the same envelope is a sufficient upper bound (not necessarily tight on new model). Unlike previous guard, individual costs may increase or advertised budget decrease if the envelope fits. Full old policy verified once then immutable private snapshot and maximal masks retained; no caller supplied masks accepted. O(L^2) subset filtering for L distinct terminal masks, O(|A|n) reweight, O(Nn) expected map operations for model transport; A can be exponential (Sperner bound), no universal savings. Group adapter rebuilds each actual tuple target and threshold from external full source and checks disjoint complete retained/removed partition, then uses prior exact receipt verifier for reduced problem. Prior grouped substitution theorem lifts exact optimum only when every group upper bound fits. This is an integration prototype using actual archived exact verifier, not production/Corsa or independent formal kernel. Cache uses canonical first-occurrence partition encoding in fixed row order, exact costs/t/budget, private per-benchmark set; only validated scopes stored. Both paths have same cache rights, reduced proofs generated before timed panel and rechecked on both sides; baseline fresh synth+verify on cache miss, not strongest policy-reuse method. Warm path includes source registration each replay. Date.now low resolution. Full reference compared on first 6 engineering variants and 120 robust reweights; remaining engineering claims use composed checker. Engineering fixture TI CD4511B Rev B p4 (https://www.ti.com/lit/ds/symlink/cd4511b.pdf), normal combinational input/output truth table, including invalid codes blank; subsets/renaming/costs/queries synthetic, no measured electrical data or real hardware. Robust panel synthetic. Related primary literature Cicalese et al. 2014 https://proceedings.mlr.press/v32/cicalese14.html ; no priority claim. Original OMEGA-006 packet and full historical archive not obtained; ledger only. No Lean/CakePB/Olivia/Corsa execution. Energy, peak RAM, IO, automatic group discovery, formal integration, dependency hardening and strongest classical equal-assurance benchmark NOT MEASURED. No G0 promotion, NX-01 PARTIAL, G1 LOCKED. NEXT: independent formal checking of envelope and source lift, and held-out non-engineered-data workload, before general capacity claim. No merge.
Actual V8 output:
{
  "reweightCases": 144,
  "replayPaths": 2784,
  "oldRuleMisses": 24,
  "acceptedTransport": 144,
  "exactComparisons": 138,
  "fullStates": 130842,
  "reducedStates": 1237,
  "negativeControls": 129,
  "exactMutations": 1,
  "engineeringContracts": 24,
  "engineeringQueries": 72,
  "oldMasks": 1,
  "robustMasks": 2,
  "cold": [
    {
      "ms": 82,
      "initMs": 0,
      "macroMs": 17,
      "exactMs": 65,
      "misses": 24,
      "buildStates": 523,
      "requests": 360
    },
    {
      "ms": 87,
      "initMs": 0,
      "macroMs": 12,
      "exactMs": 75,
      "misses": 24,
      "buildStates": 523,
      "requests": 360
    },
    {
      "ms": 86,
      "initMs": 0,
      "macroMs": 17,
      "exactMs": 68,
      "misses": 24,
      "buildStates": 523,
      "requests": 360
    },
    {
      "ms": 86,
      "initMs": 0,
      "macroMs": 15,
      "exactMs": 71,
      "misses": 24,
      "buildStates": 523,
      "requests": 360
    },
    {
      "ms": 87,
      "initMs": 0,
      "macroMs": 19,
      "exactMs": 68,
      "misses": 24,
      "buildStates": 523,
      "requests": 360
    }
  ],
  "warm": [
    {
      "ms": 79,
      "initMs": 0,
      "macroMs": 15,
      "exactMs": 64,
      "misses": 24,
      "buildStates": 0,
      "requests": 360
    },
    {
      "ms": 83,
      "initMs": 0,
      "macroMs": 13,
      "exactMs": 70,
      "misses": 24,
      "buildStates": 0,
      "requests": 360
    },
    {
      "ms": 76,
      "initMs": 0,
      "macroMs": 12,
      "exactMs": 64,
      "misses": 24,
      "buildStates": 0,
      "requests": 360
    },
    {
      "ms": 79,
      "initMs": 0,
      "macroMs": 11,
      "exactMs": 68,
      "misses": 24,
      "buildStates": 0,
      "requests": 360
    },
    {
      "ms": 80,
      "initMs": 1,
      "macroMs": 6,
      "exactMs": 73,
      "misses": 24,
      "buildStates": 0,
      "requests": 360
    }
  ],
  "elapsedMs": 1253
}
*/
