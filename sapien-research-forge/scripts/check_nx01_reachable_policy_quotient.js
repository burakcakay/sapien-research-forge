"use strict";
function run(exact,upper){
 const started=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((a,b)=>a+b,0),bits=(x,n)=>seq(n).filter(i=>x&(1<<i)),key=(b,u,r)=>[b,u,r].join(":"),clone=x=>JSON.parse(JSON.stringify(x));
 const cut=upper.indexOf(" const S={thresholdCases:");A(cut>0,"dependency boundary");
 const {synth,verify,K}=new Function(upper.slice(0,cut)+"return {synth,verify,K};}\nreturn run(arguments[0]);")(exact);
 const valid=m=>m&&Array.isArray(m.X)&&m.X.length>0&&m.X.length<=24&&Array.isArray(m.c)&&m.c.length>0&&m.c.length<=12&&m.c.every(x=>Number.isSafeInteger(x)&&x>0)&&Number.isSafeInteger(sum(m.c)+1)&&m.X.every(row=>Array.isArray(row)&&row.length===m.c.length&&row.every(Number.isSafeInteger))&&Number.isInteger(m.t)&&m.t>=0&&m.t<=m.c.length;
 const cost=(u,c)=>sum(c.filter((_,i)=>!(u&(1<<i))));
 // Registration and compilation are private local functions, not a public receipt API.
 function register(old,p){if(!valid(old)||!verify(old.X,old.q,old.c,old.t,old.d,p))return null;return {old:clone(old),p:clone(p)}}
 function compile(z,Y,f){
  if(!z||!valid(Y)||Y.c.length!==z.old.c.length||Y.t>z.old.t||!Array.isArray(f)||f.length!==Y.X.length||!f.every(i=>Number.isInteger(i)&&i>=0&&i<z.old.X.length))return null;
  const {old,p}=z,n=old.c.length,N=Y.X.length,F=(1<<n)-1,B=(1<<old.X.length)-1,full=(1<<N)-1,root=key(B,F,old.t);
  const M=new Map(p.nodes.map(v=>[key(...v.slice(0,3)),v])),R=new Map([[root,full]]),leaves=new Map(),program=new Map();let pairs=0,visited=0,mx=0;
  const push=(k,mask)=>{A(M.has(k),"missing verified edge");R.set(k,(R.get(k)||0)|mask)};
  const ordered=[...p.nodes].sort((a,b)=>bits(b[1],n).length-bits(a[1],n).length);
  for(const [b,u,r,i] of ordered){
   const k=key(b,u,r),h=R.get(k)||0;if(!h)continue;visited++;
   const ys=bits(h,N);pairs+=ys.length;A(ys.every(y=>b&(1<<f[y])),"map invariant");
   if(i===null){leaves.set(k,h);mx=Math.max(mx,cost(u,Y.c));program.set(k,{i:null});continue}
   const v=u^(1<<i),parts=new Map(),local=new Map(),next=new Map();
   for(const x of bits(b,old.X.length)){const a=old.X[x][i];parts.set(a,(parts.get(a)||0)|(1<<x))}
   for(const y of ys){const a=old.X[f[y]][i],o=Y.X[y][i];if(local.has(o)&&local.get(o)!==a)return null;local.set(o,a);next.set(a,(next.get(a)||0)|(1<<y))}
   for(const [a,h2] of next)push(key(parts.get(a),v,r),h2);
   const loss=old.t-r<Y.t?key(b,v,r-1):null;if(loss!==null)push(loss,h);
   program.set(k,{i,success:new Map([...local].map(([o,a])=>[o,key(parts.get(a),v,r)])),loss});
  }
  const parent=seq(N),find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x};
  let unions=0;for(const h of leaves.values()){const a=bits(h,N);for(const j of a.slice(1)){let x=find(a[0]),y=find(j);if(x!==y){parent[y]=x;unions++}}}
  const cls=seq(N).map(find);A(leaves.size>0,"no terminal");return {cls,leaves,mx,pairs,visited,unions,program,root};
 }
 // Offline independent path enumeration: literal source-row filtering.
 function replay(z,Y,f){
  const {old,p}=z,n=old.c.length,N=Y.X.length,F=(1<<n)-1,M=new Map(p.nodes.map(v=>[key(...v.slice(0,3)),v[3]])),leaves=new Map(),local=new Map();let mx=0,paths=0,conflict=false;
  for(let y=0;y<N;y++)for(let lost=0;lost<=F;lost++){
   if(bits(lost,n).length>Y.t)continue;
   let candidates=seq(old.X.length),u=F,r=old.t,paid=0;
   while(true){
    const b=sum(candidates.map(x=>1<<x)),k=key(b,u,r),i=M.get(k);A(i!==undefined,"replay missing node");
    if(i===null){leaves.set(k,(leaves.get(k)||0)|(1<<y));mx=Math.max(mx,paid);paths++;break}
    // A successful version of the same prefix is always legal.
    const a=old.X[f[y]][i],l=JSON.stringify([k,Y.X[y][i]]);if(local.has(l)&&local.get(l)!==a)conflict=true;local.set(l,a);
    u^=1<<i;paid+=Y.c[i];if(lost&(1<<i))r--;else candidates=candidates.filter(x=>old.X[x][i]===a);
   }
  }
  return {leaves,mx,paths,conflict};
 }
 // Actual compiled execution reads only the new observation and visible erasure.
 // No source-state map or hidden row identity is passed to the controller.
 function execute(R,Y,q){
  let count=0,mx=0;const n=Y.c.length,decoder=new Map([...R.leaves].map(([k,h])=>[k,q[bits(h,q.length)[0]]]));
  for(let y=0;y<Y.X.length;y++)for(let lost=0;lost<(1<<n);lost++){
   if(bits(lost,n).length>Y.t)continue;
   let k=R.root,used=0,paid=0;
   while(true){const v=R.program.get(k);A(v,"missing executable node");if(v.i===null){A(decoder.get(k)===q[y],"bad executable answer");count++;mx=Math.max(mx,paid);break}
    A(!(used&(1<<v.i)),"repeated paid action");used|=1<<v.i;paid+=Y.c[v.i];
    k=lost&(1<<v.i)?v.loss:v.success.get(Y.X[y][v.i]);
   }
  }A(mx===R.mx,"compiled cost mismatch");return count;
 }
 const accepts=(z,q,d)=>!!z&&z.mx<=d&&q.length===z.cls.length&&q.every((v,i)=>v===q[z.cls[i]]);
 const direct=(leaves,q)=>[...leaves.values()].every(h=>{const a=bits(h,q.length);return a.every(i=>q[i]===q[a[0]])});
 function global(z,Y,f,q,d){
  const {old,p}=z,maps=Y.c.map(()=>new Map()),target=new Map();if(p.nodes.some(v=>v[3]===null&&cost(v[1],Y.c)>d))return false;
  const bind=(m,k,v)=>{if(m.has(k))return m.get(k)===v;m.set(k,v);return true};return f.every((x,y)=>bind(target,old.q[x],q[y])&&maps.every((m,i)=>bind(m,Y.X[y][i],old.X[x][i])));
 }
 let seed=0x5c209ad1;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
 const S={generatedSources:0,uniqueSources:0,feasibleSources:0,transportCases:0,uniqueTransportCases:0,localConflicts:0,validTransports:0,replayPaths:0,reachableNodeRows:0,queryChecks:0,acceptedQueries:0,additionalQueries:0,exactReferenceChecks:0,executedPaths:0,negativeControls:0,irisCases:0,irisAccepted:0,irisAdditional:0,irisTrueSpeciesCases:0,irisTrueSpeciesAccepted:0};
 const seen=new Set(),sources=new Set();
 function source(old){old.d=sum(old.c);const p=synth(old.X,old.q,old.c,old.t,old.d).p;return p?register(old,p):null}
 function panel(z,Y,f,qs,iris=false){
  const R=compile(z,Y,f),D=replay(z,Y,f);S.transportCases++;seen.add(JSON.stringify([z.old,Y,f]));S.replayPaths+=D.paths;A(!!R===!D.conflict,"local consistency mismatch");
  if(!R){S.localConflicts++;return null}
  S.validTransports++;S.reachableNodeRows+=R.pairs;A(R.mx===D.mx&&R.leaves.size===D.leaves.size&&[...D.leaves].every(([k,h])=>R.leaves.get(k)===h),"exact leaf/cost mismatch");
  for(const q of qs){
   const yes=accepts(R,q,R.mx);A(yes===direct(D.leaves,q),"query quotient mismatch");S.queryChecks++;
   if(yes){S.acceptedQueries++;if(!global(z,Y,f,q,R.mx))S.additionalQueries++;S.executedPaths+=execute(R,Y,q);
    if(S.exactReferenceChecks<1500||iris){const v=K.reference(Y.X,q,Y.c,Y.t).value;A(v!==null&&v<=R.mx,"false upper");S.exactReferenceChecks++}
    if(iris){S.irisAccepted++;if(!global(z,Y,f,q,R.mx))S.irisAdditional++}
   }if(iris)S.irisCases++;
  }
  if(R.mx>0){A(!accepts(R,R.cls,R.mx-1),"budget guard");S.negativeControls++}return R;
 }
 for(let k=0;k<180;k++){
  const N=2+rnd(5),n=1+rnd(5),old={X:seq(N).map(()=>seq(n).map(()=>rnd(3))),q:seq(N).map(()=>rnd(2)),c:seq(n).map(()=>1+rnd(4)),t:rnd(Math.min(2,n)+1)};
  S.generatedSources++;sources.add(JSON.stringify(old));const z=source(old);if(!z)continue;S.feasibleSources++;
  for(let h=0;h<6;h++){
   const f=seq(2+rnd(5)).map(()=>rnd(N)),Y={X:f.map((x,j)=>old.X[x].map(v=>h%3===0?v:h%3===1?v*10+rnd(2):rnd(3))),c:seq(n).map(()=>1+rnd(5)),t:rnd(old.t+1)};
   const qs=seq(1<<f.length).map(m=>seq(f.length).map(i=>(m>>i)&1));panel(z,Y,f,qs);
  }
 }
 const X=seq(4).map(x=>[x>>1,x&1]),f=seq(4),z=source({X,q:X.map(([a,b])=>a^b),c:[1,1],t:0});A(z,"xor source");
 const Y={X:X.map(([a,b])=>[a,a^b]),c:[1,1],t:0},R=panel(z,Y,f,[f]);A(R&&accepts(R,f,2)&&!global(z,Y,f,f,2),"strict local+target case");
 const and=source({X,q:X.map(([a,b])=>a&b),c:[1,1],t:0}),Y2={X:X.slice(0,2),c:[1,100],t:0},r2=panel(and,Y2,[0,1],[[0,0],[0,1]]);
 A(r2&&r2.mx===1&&accepts(r2,[0,0],1)&&!accepts(r2,[0,1],1)&&!global(and,Y2,[0,1],[0,0],1),"strict reachable cost and query case");
 A(!compile(z,{...Y,X:Y.X.map(()=>[0,0])},f),"conflicting root");
 A(!compile(z,{...Y,t:1},f)&&!compile(z,Y,[0,1,2,4])&&!register(z.old,{...z.p,nodes:z.p.nodes.slice(1)}),"bad scope");S.negativeControls+=5;
 // Fisher Iris, sklearn 1.8.0 load_iris, first eight rows of each class.
 // Values in tenths of cm; fifth column true species; CC BY 4.0 UCI DOI 10.24432/C56C76.
 const iris=[[51,35,14,2,0],[49,30,14,2,0],[47,32,13,2,0],[46,31,15,2,0],[50,36,14,2,0],[54,39,17,4,0],[46,34,14,3,0],[50,34,15,2,0],[70,32,47,14,1],[64,32,45,15,1],[69,31,49,15,1],[55,23,40,13,1],[65,28,46,15,1],[57,28,45,13,1],[63,33,47,16,1],[49,24,33,10,1],[63,33,60,25,2],[58,27,51,19,2],[71,30,59,21,2],[63,29,56,18,2],[65,30,58,22,2],[76,30,66,21,2],[49,25,45,17,2],[73,29,63,18,2]];
 const IX=iris.map(a=>a.slice(0,4)),iq=iris.map(a=>a[4]),irisPanels=[];
 for(const t of [0,1])for(const c of [[1,2,3,4],[4,3,2,1],[2,4,1,3]]){
  const z=source({X:IX,q:iq.map(x=>+(x===0)),c,t});A(z,"iris source");
  for(const f of [seq(24),seq(24).filter(i=>i%2===0),seq(24).filter(i=>i%3!==0)]){
   const Y={X:f.map(i=>IX[i]),c:c.map((v,i)=>v+ +(i===0)),t},q=f.map(i=>iq[i]),qs=[q,q.map(x=>+(x===0)),f.map(i=>+(IX[i][0]>=60)),f.map(i=>IX[i][2])];
   const r=panel(z,Y,f,qs,true);A(r,"iris local");S.irisTrueSpeciesCases++;if(accepts(r,q,r.mx))S.irisTrueSpeciesAccepted++;
   irisPanels.push({t,c,N:f.length,nodes:z.p.nodes.length,components:new Set(r.cls).size,upper:r.mx,actualSpecies:accepts(r,q,r.mx)})
  }
 }
 S.uniqueSources=sources.size;S.uniqueTransportCases=seen.size;
 return {...S,strict:{xorFullQuery:accepts(R,f,2),andRestrictedCost:r2.mx,andFullEnvelope:Math.max(...and.p.nodes.filter(v=>v[3]===null).map(v=>cost(v[1],Y2.c)))},irisPanels,elapsedMs:Date.now()-started};
}

if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");function get(name,sha){const b=fs.readFileSync(path.join(__dirname,name));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==sha)throw Error("dependency mismatch");return b.toString("utf8")}console.log(JSON.stringify(run(get("check_nx01_exact_optimum_receipt.js","5af5402c552db9f9699bcdc9e574fb6f98556d06"),get("check_nx01_upper_macro_policy.js","87daed9cab1e2a85f7ce87d57c0b552fa3075c28")),null,2))}

/*
NX-01/P3-G0 2026-12-09. Parent 091943469faa3d6d9db63fc7193919b95502ec3a; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
ANALYTIC_PROOF_CANDIDATE + FINITE, NOT FORMAL. Fixed previously verified Markov policy P, finite deterministic static source X, positive integer costs, paid one-shot labels, visible adversarial erasure budget t. Target Y with same labels, given map f:Y->X, t'<=t. At old node v=(B,U,r) define reachable support H_v of target rows. H_root=Y. Process in decreasing |U|. For each active node with action i, require on H_v that equal new readings imply equal old readings after f; construct local translator. Route each row to its old success child, and also to erasure child iff t-r<t'. Union supports at joins. No need for a global observation translator or old target factoring. By induction on |U|, all and only legal target paths of this specified simulation are covered: the invariant f(y) in B holds; each reached row can realize the prefix, next success always legal and next loss iff budget remains; no transitions skip rank. If consistency fails the specified translation cannot be implemented with just the old node as controller memory; no claim of impossibility for arbitrary policies. Otherwise the compiled controller uses only its node and new observation/visible loss, not f or hidden state at runtime.
For each reached terminal v, H_v is exact. Define equivalence E as transitive closure of all pairs co-occurring in any terminal H_v. The new q admits a terminal-node-only decoder iff q is constant on E classes. Necessity: a shared terminal must have one output; equality propagates along chains. Sufficiency: assign each reached terminal the common q of its support. Thus E gives the finest distinguishable quotient available to this fixed controller (not the optimum over all protocols); r classes allow r distinct target labels, and for binary targets exactly 2^r functions. This is a query-family result, not automatic full recovery. A hub per nonempty leaf and union-find implement closure; no need to enumerate pair edges. Exact fixed-policy new cost C=max over reached terminals of sum of costs of used labels, since every reached terminal has a legal path and no label repeats. This is an upper bound on optimal cost; a failure or excess cost never proves general infeasibility. Older global test implies local conditions and terminal homogeneity, and global envelope includes every reached mask. Strict XOR example: old observes a,b to compute XOR; new observes a,a XOR b. A global translation of second reading to b fails, but conditional on first reading it succeeds. New full identity target also not a function of old XOR, yet all leaves singleton. Strict restricted cost: old AND policy, Y contains only a=0 rows, new costs [1,100]; old global envelope 101, exact reached-policy cost 1. Nonconstant b target rejected, even though alternative policy can read b.
Complexity: let V be old policy nodes, n labels, N and M source/target rows, H=sum active |H_v|. Current implementation sorts V nodes and scans bitmasks (bounded 24 rows, 12 labels); rough upper O(V log V + V(N+M+n)+H alpha(M)) expected with maps, plus implementation's bit enumeration overhead; not a benchmark claim. Retained program and per-leaf supports add storage. Per new q, test representative equality O(M). Independent oracle enumerates each row and all admissible erased-label subsets, even unused ones (not distinct histories). Also executed compiled actual read-only controller for each accepted query over these subsets; the controller receives no f, with measurement fixture returning the requested row's observation. Actual archived exact optimum and upper-policy verifier invoked from pinned blob contents. Counts distinguish model contracts, queries, and paths; no external formal kernel. Synthetic tests exhaustive over binary q only for generated small scopes. Held-out relative to prior CD4511B fixture: 24 Iris rows from sklearn 1.8.0 load_iris, first eight per class, integer tenths of cm; Fisher (1988) Iris UCI DOI https://doi.org/10.24432/C56C76 (CC BY 4.0); costs, subsets, erasures and derived queries synthetic. Not train/test prediction or whole dataset generalization. Related primary literature: https://proceedings.mlr.press/v32/cicalese14.html ; Blackwell 1953 https://doi.org/10.1214/aoms/1177729032 ; no priority claim. One V8 run, timing includes tests not comparative performance. Production receiver integration, independent formal Lean/CakePB, automatic map discovery, peak RAM, energy, IO, dependency security and strong equal-assurance benchmark NOT MEASURED. Original OMEGA-006 packet not obtained; G0 OPEN/G1 LOCKED; NX-01 PARTIAL. No Olivia/Corsa execution or merge. NEXT: formalize support recurrence and local translator with independently checked source binding; compare total costs against direct cached terminal-fiber reference on full held-out data before capability promotion.
Actual V8 output:
{
  "generatedSources": 180,
  "uniqueSources": 180,
  "feasibleSources": 94,
  "transportCases": 584,
  "uniqueTransportCases": 584,
  "localConflicts": 75,
  "validTransports": 509,
  "replayPaths": 7413,
  "reachableNodeRows": 5373,
  "queryChecks": 11987,
  "acceptedQueries": 1838,
  "additionalQueries": 858,
  "exactReferenceChecks": 1540,
  "executedPaths": 20864,
  "negativeControls": 262,
  "irisCases": 72,
  "irisAccepted": 40,
  "irisAdditional": 22,
  "irisTrueSpeciesCases": 18,
  "irisTrueSpeciesAccepted": 5,
  "strict": {
    "xorFullQuery": true,
    "andRestrictedCost": 1,
    "andFullEnvelope": 101
  },
  "irisPanels": [
    {
      "t": 0,
      "c": [
        1,
        2,
        3,
        4
      ],
      "N": 24,
      "nodes": 21,
      "components": 19,
      "upper": 4,
      "actualSpecies": false
    },
    {
      "t": 0,
      "c": [
        1,
        2,
        3,
        4
      ],
      "N": 12,
      "nodes": 21,
      "components": 10,
      "upper": 4,
      "actualSpecies": false
    },
    {
      "t": 0,
      "c": [
        1,
        2,
        3,
        4
      ],
      "N": 16,
      "nodes": 21,
      "components": 13,
      "upper": 4,
      "actualSpecies": false
    },
    {
      "t": 0,
      "c": [
        4,
        3,
        2,
        1
      ],
      "N": 24,
      "nodes": 15,
      "components": 14,
      "upper": 1,
      "actualSpecies": true
    },
    {
      "t": 0,
      "c": [
        4,
        3,
        2,
        1
      ],
      "N": 12,
      "nodes": 15,
      "components": 9,
      "upper": 1,
      "actualSpecies": true
    },
    {
      "t": 0,
      "c": [
        4,
        3,
        2,
        1
      ],
      "N": 16,
      "nodes": 15,
      "components": 11,
      "upper": 1,
      "actualSpecies": true
    },
    {
      "t": 0,
      "c": [
        2,
        4,
        1,
        3
      ],
      "N": 24,
      "nodes": 18,
      "components": 17,
      "upper": 1,
      "actualSpecies": false
    },
    {
      "t": 0,
      "c": [
        2,
        4,
        1,
        3
      ],
      "N": 12,
      "nodes": 18,
      "components": 9,
      "upper": 1,
      "actualSpecies": true
    },
    {
      "t": 0,
      "c": [
        2,
        4,
        1,
        3
      ],
      "N": 16,
      "nodes": 18,
      "components": 13,
      "upper": 1,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        1,
        2,
        3,
        4
      ],
      "N": 24,
      "nodes": 48,
      "components": 16,
      "upper": 7,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        1,
        2,
        3,
        4
      ],
      "N": 12,
      "nodes": 48,
      "components": 10,
      "upper": 7,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        1,
        2,
        3,
        4
      ],
      "N": 16,
      "nodes": 48,
      "components": 12,
      "upper": 7,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        4,
        3,
        2,
        1
      ],
      "N": 24,
      "nodes": 33,
      "components": 10,
      "upper": 3,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        4,
        3,
        2,
        1
      ],
      "N": 12,
      "nodes": 33,
      "components": 7,
      "upper": 3,
      "actualSpecies": true
    },
    {
      "t": 1,
      "c": [
        4,
        3,
        2,
        1
      ],
      "N": 16,
      "nodes": 33,
      "components": 9,
      "upper": 3,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        2,
        4,
        1,
        3
      ],
      "N": 24,
      "nodes": 39,
      "components": 13,
      "upper": 7,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        2,
        4,
        1,
        3
      ],
      "N": 12,
      "nodes": 39,
      "components": 7,
      "upper": 7,
      "actualSpecies": false
    },
    {
      "t": 1,
      "c": [
        2,
        4,
        1,
        3
      ],
      "N": 16,
      "nodes": 39,
      "components": 10,
      "upper": 7,
      "actualSpecies": false
    }
  ],
  "elapsedMs": 832
}
*/
