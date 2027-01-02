/*
NX-01/P3: affine deletion cache soundness correction, 2026-12-04.
Parent 7e90b22a1085dcc195b13d09293eca1b3a5290cf; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Historical exact deletion core blob f3402e9513d2d869d3a6a1b31afe87d00d996ea5, from commit 07bf36480b2456abb93f6c2235c67620845da6a5.
Main tree, 13 open PR summaries, #27 95 paths, prior composition correction, image/P1/deletion code,
program and REDTEAM excerpts reviewed. Original OMEGA-006 packet/translator and full proof bundle unavailable.
No live Olivia/Corsa or formal kernel execution. G0 OPEN / G1 LOCKED, NX-01 PARTIAL.

NEW NEGATIVE RESULT. Legacy verify uses Array.every on cr/cn; holes are skipped.
Legacy gain uses rank, which treats undefined as falsy and skips it. Even with well-formed
source A=P=[1], deleting cn[0] from the receipt leaves verification true but returns 0
instead of true deletion gain 1. The same mechanism gives false positive gain by deleting cr.
More generally if U_R,U_N are the omitted cache indices in the two matrices, on query J the
rank drops d_R,d_N satisfy 0<=d_R<=|J intersect U_R| and 0<=d_N<=|J intersect U_N|.
Thus legacy gain minus actual gain = d_R-d_N, sharply bounded between -|J intersect U_N|
and |J intersect U_R|. Proof: dropping one column reduces rank by at most one, telescope.
Sharp families: A=P=I_m, omit all cn, delete all rows: true m, legacy 0. A=[I_m;I_m],
P=I_m, delete first copy of each row, omit corresponding cr: true 0, legacy m.
These are semantic false query answers on valid sources, not merely missing optional fields.
The prior nested-code theorem and prior dense internally generated test outputs are not refuted.
Quarantine legacy deletion verify+gain as untrusted external receiver; preserve history.

REPAIR CONTRACT: validate own dense data entries, dimensions, types and widths before algebra;
require a valid x0 for Ax=b (so the dimension-gain semantics apply); independently check the
complete original parity-check bases and cache columns with the prior rank-based verifier;
copy verified caches into a private closure. Query validates unique, in-range integer indices.
The copy prevents subsequent mutation of caller-owned inputs/certificates from rebinding an
accepted capability. By the prior theorem, complete checked caches evaluate exact gain on
this fixed source, and private immutable-by-interface BigInt values preserve it across calls.
A different source requires a new receipt. No full output recovery or arbitrary update claim.
Bound <=256 is a deliberate resource/profile restriction, not a mathematical bound. Trusted
ordinary JS runtime, no hostile Proxy, modified builtins, serialization/authentication guarantee,
formal proof, peak RAM, energy, discovery, IO or equal-assurance speedup measured.
Primary references: ECMA-262 2025 section 23.1.3.6 Array.prototype.every,
https://tc39.es/ecma262/2025/multipage/indexed-collections.html#sec-array.prototype-every ;
Luo et al. 2005, DOI 10.1109/TIT.2004.842763 (relative generalized Hamming weights).
No priority claim. Reused 1024 base scopes are not new discoveries; hole/mutation tests are new.
128 distinct new seeded scopes. Counts overlap; elapsed time is aggregate V8 test time, not a benchmark.
NEXT: apply private validated snapshot contract to other external query entrypoints, then independent formal
kernel and G0 provenance; no additional optimizer variants without held-out benefit. No merge.

Actual executed evidence:
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "counts": {
    "reusedScopes": 1024,
    "newScopes": 128,
    "positiveQueries": 10240,
    "legacyHoleAccepts": 7168,
    "guardHoleRejects": 7168,
    "wrongLegacySingletons": 5636,
    "wrongUnder": 3247,
    "wrongOver": 2389,
    "postAcceptMutationWrong": 858,
    "snapshotQueries": 3585,
    "malformedRejects": 15
  },
  "families": [
    {
      "m": 1,
      "under": {
        "true": 1,
        "legacy": 0
      },
      "over": {
        "true": 0,
        "legacy": 1
      }
    },
    {
      "m": 2,
      "under": {
        "true": 2,
        "legacy": 0
      },
      "over": {
        "true": 0,
        "legacy": 2
      }
    },
    {
      "m": 8,
      "under": {
        "true": 8,
        "legacy": 0
      },
      "over": {
        "true": 0,
        "legacy": 8
      }
    },
    {
      "m": 32,
      "under": {
        "true": 32,
        "legacy": 0
      },
      "over": {
        "true": 0,
        "legacy": 32
      }
    },
    {
      "m": 128,
      "under": {
        "true": 128,
        "legacy": 0
      },
      "over": {
        "true": 0,
        "legacy": 128
      }
    }
  ],
  "scope": "dense own-data arrays, BigInt, n,m,p<=256; consistent source via checked base; private in-memory snapshot; no hostile runtime or formal proof",
  "elapsedMs": 501
}
*/
function research(){

 const assert=(v,m)=>{if(!v)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
 const bit=i=>1n<<BigInt(i);
 const pc=x=>{let k=0;while(x){k++;x&=x-1n}return k};
 const basis=rs=>{let b=new Map();for(let x of rs){while(x){let p=x&-x;if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}}return b};
 const rank=rs=>basis(rs).size;
 const rankRef=(rs,n)=>{let a=rs.slice(),j=0;for(let i=n-1;i>=0;i--){let v=bit(i),k=a.findIndex((x,k)=>k>=j&&!!(x&v));if(k<0)continue;[a[j],a[k]]=[a[k],a[j]];for(let l=j+1;l<a.length;l++)if(a[l]&v)a[l]^=a[j];j++}return j};
 const apply=(rs,x)=>rs.reduce((z,r,i)=>z|(BigInt(parity(r&x))<<BigInt(i)),0n);
 const transpose=(rs,n)=>Array.from({length:n},(_,i)=>apply(rs,bit(i)));
 const kernel=(rs,n)=>{let b=basis(rs),rows=[...b].sort((a,b)=>a[0]>b[0]?-1:1),ans=[];for(let i=0;i<n;i++){let x=bit(i);if(b.has(x))continue;for(let [p,r] of rows)if(parity(r&x))x^=p;ans.push(x)}return ans};
 function prep(A,P,n){let m=A.length,R=transpose(A,n),K=kernel(P,n),N=K.map(x=>apply(A,x)),HR=kernel(R,m),HN=kernel(N,m);return {K,HR,HN,cr:transpose(HR,m),cn:transpose(HN,m)}}
 function verify(A,P,n,v){
  let m=A.length,lim=bit(m),limX=bit(n);
  if(v.K.some(x=>x<0n||x>=limX)||v.HR.concat(v.HN).some(x=>x<0n||x>=lim))return false;
  if(v.K.length!==n-rankRef(P,n)||rankRef(v.K,n)!==v.K.length||v.K.some(x=>apply(P,x)!==0n))return false;
  let R=transpose(A,n),N=v.K.map(x=>apply(A,x));
  for(let [H,C] of [[v.HR,R],[v.HN,N]])if(H.length!==m-rankRef(C,m)||rankRef(H,m)!==H.length||C.some(x=>apply(H,x)!==0n))return false;
  return v.cr.length===m&&v.cn.length===m&&v.cr.every((x,i)=>x===apply(v.HR,bit(i)))&&v.cn.every((x,i)=>x===apply(v.HN,bit(i)));
 }
 const gain=(v,J)=>rank(J.map(i=>v.cn[i]))-rank(J.map(i=>v.cr[i]));
 function direct(A,P,J,d0){let s=new Set(J),r=A.filter((_,i)=>!s.has(i));return rank(r.concat(P))-rank(r)-d0}

 // Guarded, source-bound private snapshot. Plain data, trusted JS runtime.
 function dense(a,max,pred){
  if(!Array.isArray(a)||a.length>max)return null;
  const out=[];
  for(let i=0;i<a.length;i++){
   const d=Object.getOwnPropertyDescriptor(a,String(i));
   if(!d||!Object.hasOwn(d,"value")||!pred(d.value))return null;
   out.push(d.value);
  }
  return out;
 }
 const fits=(x,w)=>typeof x==="bigint"&&x>=0n&&x<bit(w);
 function checked(A,P,n,b,x0,v){
  try{
   if(!Number.isSafeInteger(n)||n<0||n>256)return null;
   A=dense(A,256,x=>fits(x,n));P=dense(P,256,x=>fits(x,n));
   if(!A||!P||!fits(b,A.length)||!fits(x0,n)||apply(A,x0)!==b)return null;
   const m=A.length,t={};
   for(const [key,len,w] of [["K",n,n],["HR",m,m],["HN",m,m],["cr",m,m],["cn",m,m]]){
    const d=Object.getOwnPropertyDescriptor(v,key);
    if(!d||!Object.hasOwn(d,"value"))return null;
    t[key]=dense(d.value,len,x=>fits(x,w));if(!t[key])return null;
   }
   if(!verify(A,P,n,t))return null;
   // Neither the caller's source arrays nor its cache arrays are retained.
   const cr=t.cr,cn=t.cn;
   return J=>{
    const jj=dense(J,m,i=>Number.isSafeInteger(i)&&i>=0&&i<m);
    if(!jj||new Set(jj).size!==jj.length)return null;
    return rank(jj.map(i=>cn[i]))-rank(jj.map(i=>cr[i]));
   };
  }catch(e){return null}
 }
 const clone=v=>Object.fromEntries(Object.entries(v).map(([k,a])=>[k,a.slice()]));
 const counts={reusedScopes:0,newScopes:0,positiveQueries:0,legacyHoleAccepts:0,guardHoleRejects:0,wrongLegacySingletons:0,wrongUnder:0,wrongOver:0,postAcceptMutationWrong:0,snapshotQueries:0,malformedRejects:0};
 function literal(A,P,n,b,J){
  let base=new Set(),out=new Set(),j=new Set(J);
  for(let x=0n;x<bit(n);x++){
   const r=apply(A,x)^b,y=apply(P,x);
   if(r===0n)base.add(y);
   if(A.every((_,i)=>j.has(i)||!(r&bit(i))))out.add(y);
  }
  return Math.log2(out.size/base.size);
 }
 function run(A,P,n,x0,newScope){
  const b=apply(A,x0),m=A.length,v=prep(A,P,n),f=checked(A,P,n,b,x0,v);
  assert(f!==null,"valid index rejected");
  counts[newScope?"newScopes":"reusedScopes"]++;
  for(let z=0;z<2**m;z++){
   const J=Array.from({length:m},(_,i)=>i).filter(i=>z>>i&1);
   assert(f(J)===literal(A,P,n,b,J),"literal mismatch");counts.positiveQueries++;
  }
  for(let i=0;i<m;i++)for(const k of ["cr","cn"]){
   const bad=clone(v);delete bad[k][i];
   assert(verify(A,P,n,bad),"expected legacy hole acceptance");counts.legacyHoleAccepts++;
   assert(checked(A,P,n,b,x0,bad)===null,"sparse accepted");counts.guardHoleRejects++;
   const a=gain(bad,[i]),want=literal(A,P,n,b,[i]);
   if(a!==want){counts.wrongLegacySingletons++;counts[a<want?"wrongUnder":"wrongOver"]++}
  }
  // Mutate caller-owned accepted caches after check. All private queries remain correct.
  const mutable=clone(v),f2=checked(A,P,n,b,x0,mutable);
  assert(f2!==null,"snapshot refused");
  for(let i=0;i<m;i++){
   let want=literal(A,P,n,b,[i]);
   mutable.cn[i]=0n;mutable.cr[i]=0n;
   if(gain(mutable,[i])!==want)counts.postAcceptMutationWrong++;
   assert(f2([i])===want,"snapshot aliased");counts.snapshotQueries++;
  }
 }
 for(let a=0;a<64;a++)for(let p=0;p<16;p++)
  run(Array.from({length:3},(_,i)=>BigInt(a>>2*i&3)),Array.from({length:2},(_,i)=>BigInt(p>>2*i&3)),2,BigInt((a+p)%4),false);
 let seed=20261204,seen=new Set();
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>8};
 while(seen.size<128){
  const A=Array.from({length:4},()=>BigInt(rng()%8)),P=Array.from({length:2},()=>BigInt(rng()%8)),key=[...A,...P].join(",");
  if(seen.has(key))continue;seen.add(key);run(A,P,3,BigInt(rng()%8),true);
 }
 const families=[];
 for(const m of [1,2,8,32,128]){
  const P=Array.from({length:m},(_,i)=>bit(i)),J=Array.from({length:m},(_,i)=>i);
  const A=P.slice(),v=prep(A,P,m),bad=clone(v);bad.cn=Array(m);
  assert(verify(A,P,m,bad)&&gain(bad,J)===0&&gain(v,J)===m,"understatement family");
  assert(checked(A,P,m,0n,0n,bad)===null,"understatement accepted");
  const A2=P.concat(P),v2=prep(A2,P,m),bad2=clone(v2);for(let i of J)delete bad2.cr[i];
  assert(verify(A2,P,m,bad2)&&gain(bad2,J)===m&&gain(v2,J)===0,"overstatement family");
  assert(checked(A2,P,m,0n,0n,bad2)===null,"overstatement accepted");
  families.push({m,under:{true:m,legacy:0},over:{true:0,legacy:m}});
 }
 const A=[1n],P=[1n],v=prep(A,P,1),f=checked(A,P,1,0n,0n,v);
 for(const J of [Array(1),[-1],[1],[0.5],["0"],[0,0],null]){
  assert(f(J)===null,"malformed query accepted");counts.malformedRejects++;
 }
 for(const [a,p,n,b,x,w] of [[Array(1),P,1,0n,0n,v],[A,[2n],1,0n,0n,v],[[-1n],P,1,0n,0n,v],[A,P,1,1n,0n,v],[A,P,1,2n,0n,v],[A,P,257,0n,0n,v],[A,P,1,0n,0n,{...v,cn:[1]}],[A,P,1,0n,0n,{...v,cn:[-1n]}]]){
  assert(checked(a,p,n,b,x,w)===null,"malformed source or certificate accepted");counts.malformedRejects++;
 }
 // Snapshot includes source identity by value: caller mutation must not rebind it.
 let a=[1n],p=[1n],u=prep(a,p,1),old=checked(a,p,1,0n,0n,u);
 a[0]=0n;p[0]=0n;u.cn[0]=0n;
 assert(old([0])===1,"snapshot rebound");counts.snapshotQueries++;
 return {status:"FINITE_PASS_NOT_FORMAL",counts,families,scope:"dense own-data arrays, BigInt, n,m,p<=256; consistent source via checked base; private in-memory snapshot; no hostile runtime or formal proof"};

}
console.log(JSON.stringify(research(),null,2));
