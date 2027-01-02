function research(){
"use strict";
const ok=(b,m)=>{if(!b)throw Error(m)},bit=i=>1n<<BigInt(i),has=(x,i)=>!!(x&bit(i)),now=()=>Date.now();
function supports(A,q){
 const piv=new Map(),K=[];
 for(let i=0;i<A.length;i++){let v=A[i],x=bit(i);while(v){let j=v.toString(2).length-1,p=piv.get(j);if(!p){piv.set(j,[v,x]);break}v^=p[0];x^=p[1]}if(!v)K.push(x)}
 let v=q,x=0n;while(v){let p=piv.get(v.toString(2).length-1);if(!p)return [];v^=p[0];x^=p[1]}
 ok(K.length<=12,"support cap");let S=[x];for(const k of K)S.push(...S.map(y=>y^k));return S;
}
function partition(S,c){
 const map=new Map();for(let i=0;i<c.length;i++){let sig=S.map(x=>has(x,i)?"1":"0").join("");if(!sig.includes("1"))continue;if(!map.has(sig))map.set(sig,[]);map.get(sig).push(i)}
 const G=[...map.values()],w=G.map(g=>g.reduce((z,i)=>z+c[i],0)),R=S.map(x=>G.reduce((z,g,j)=>z|(has(x,g[0])?1<<j:0),0));return {G,w,R};
}
function game(w,R,s){
 const m=w.length;ok(m<=12,"group cap");let N=1<<m,I=w.reduce((a,b)=>a+b,0)+1,table={};
 function f(P,E,t){let key=P+N*E;if(Object.hasOwn(table,key))return table[key];let val=I;
 if(R.some(r=>(r&P)===r))val=0;
 else for(let j=0;j<m;j++){let b=1<<j;if((P|E)&b)continue;let v=f(P|b,E,t);if(t)v=Math.max(v,f(P,E|b,t-1));val=Math.min(val,I,w[j]+v)}
 return table[key]=val}
 let v=f(0,0,s);return {value:v===I?null:v,table};
}
function produce(A,q,c,s){let S=supports(A,q),{G,w,R}=partition(S,c);return {S:S.map(String),G,...game(w,R,s)}}
function receive(A,q,c,s,p){
 try{
 const n=A.length;if(n<1||n>512||typeof q!=="bigint"||q<=0n||A.some(a=>typeof a!=="bigint"||a<0n)||!Number.isInteger(s)||s<0||s>n||c.length!==n||c.some(x=>!Number.isSafeInteger(x)||x<=0)||!Number.isSafeInteger(c.reduce((a,b)=>a+b,0)+1))return false;
 const k=Math.max(q.toString(2).length,...A.map(a=>a.toString(2).length)),rows=[];
 for(let j=0;j<k;j++){let row=0n;for(let i=0;i<n;i++)if(has(A[i],j))row|=bit(i);rows.push(row)}
 function rank(B){B=B.slice();let r=0;for(let j=0;j<=n;j++){let i=B.findIndex((x,i)=>i>=r&&has(x,j));if(i<0)continue;[B[i],B[r]]=[B[r],B[i]];for(let t=r+1;t<B.length;t++)if(has(B[t],j))B[t]^=B[r];r++}return r}
 let r=rank(rows),consistent=rank(rows.map((x,j)=>x|(has(q,j)?bit(n):0n)))===r,h=n-r;if(consistent&&h>12)return false;
 if(!Array.isArray(p.S)||p.S.length!==(consistent?2**h:0)||p.S.some(x=>typeof x!=="string"||!/^(0|[1-9][0-9]*)$/.test(x))||new Set(p.S).size!==p.S.length)return false;
 let S=p.S.map(BigInt);for(let x of S){if(x>=bit(n))return false;let y=0n;for(let i=0;i<n;i++)if(has(x,i))y^=A[i];if(y!==q)return false}
 let G=p.G;if(!Array.isArray(G)||G.length>12)return false;let used=new Set(),sig=new Set(),w=[],R=S.map(()=>0);
 for(let j=0;j<G.length;j++){let g=G[j];if(!Array.isArray(g)||!g.length)return false;let first=g[0];if(!Number.isInteger(first)||first<0||first>=n)return false;
 let v=S.map(x=>+has(x,first)).join("");if(!v.includes("1")||sig.has(v))return false;sig.add(v);let W=0;
 for(let i of g){if(!Number.isInteger(i)||i<0||i>=n||used.has(i)||S.some(x=>has(x,i)!==has(x,first)))return false;used.add(i);W+=c[i]}
 w.push(W);for(let t=0;t<S.length;t++)if(has(S[t],first))R[t]|=1<<j}
 for(let i=0;i<n;i++)if(used.has(i)!==S.some(x=>has(x,i)))return false;
 let m=G.length,N=1<<m,I=w.reduce((a,b)=>a+b,0)+1,T=p.table;if(!T||typeof T!=="object"||Array.isArray(T))return false;
 let seen=new Set(),stack=[[0,0,0]];
 while(stack.length){let [P,E,e]=stack.pop(),key=P+N*E;if(seen.has(key))continue;seen.add(key);
 if(!Object.hasOwn(T,key)||!Number.isSafeInteger(T[key])||T[key]<0||T[key]>I)return false;
 let val=I;if(R.some(r=>(r&P)===r))val=0;
 else for(let j=0;j<m;j++){let b=1<<j;if((P|E)&b)continue;let a=P|b,k1=a+N*E;if(!Object.hasOwn(T,k1))return false;stack.push([a,E,e]);let worst=T[k1];
 if(e<s){let z=E|b,k2=P+N*z;if(!Object.hasOwn(T,k2))return false;stack.push([P,z,e+1]);worst=Math.max(worst,T[k2])}
 val=Math.min(val,I,w[j]+worst)}
 if(T[key]!==val)return false}
 return Object.keys(T).length===seen.size&&p.value===(T[0]===I?null:T[0]);
 }catch{return false}
}
function reference(A,q,c,s){
 const n=A.length,N=1<<n,k=Math.max(q.toString(2).length,...A.map(a=>a.toString(2).length)),bad=[];
 function par(x){let p=0n;while(x){p^=1n;x&=x-1n}return p}
 for(let u=0;u<1<<k;u++)if(par(BigInt(u)&q)){let b=0;for(let j=0;j<n;j++)if(par(BigInt(u)&A[j]))b|=1<<j;bad.push(b)}
 let good=Array.from({length:N},(_,P)=>bad.every(b=>b&P)),M=new Map(),INF=c.reduce((a,b)=>a+b,0)+1;
 function f(P,E,t){let key=P+N*E;if(M.has(key))return M.get(key);let v=INF;if(good[P])v=0;else for(let j=0;j<n;j++){let b=1<<j;if((P|E)&b)continue;let z=f(P|b,E,t);if(t)z=Math.max(z,f(P,E|b,t-1));v=Math.min(v,INF,c[j]+z)}M.set(key,v);return v}
 let v=f(0,0,s);return {value:v===INF?null:v,states:M.size};
}
const stats={contracts:0,finite:0,impossible:0,compressed:0,referenceStates:0,quotientStates:0,rejected:0,producerMs:0,receiverMs:0,referenceMs:0},t0=now();
function check(A,q,c,s){
 let t=now(),p=produce(A,q,c,s);stats.producerMs+=now()-t;t=now();let r=reference(A,q,c,s);stats.referenceMs+=now()-t;t=now();ok(receive(A,q,c,s,p),"receiver");stats.receiverMs+=now()-t;ok(p.value===r.value,"reference mismatch");
 stats.contracts++;stats[p.value===null?"impossible":"finite"]++;stats.referenceStates+=r.states;stats.quotientStates+=Object.keys(p.table).length;if(p.G.length<A.length)stats.compressed++;
 let mutants=[{...p,value:p.value===null?0:p.value+1},{...p,table:{...p.table,0:p.table[0]+1}},{...p,table:{...p.table,[-1]:0}}];if(p.S.length)mutants.push({...p,S:p.S.slice(1)});if(p.G.length)mutants.push({...p,G:p.G.slice(1)},{...p,G:[...p.G,[p.G[0][0]]]});
 for(let v of mutants){ok(!receive(A,q,c,s,v),"bad cert accepted");stats.rejected++}
}
for(let mask=1;mask<128;mask++){let A=Array.from({length:7},(_,i)=>i+1).filter((_,i)=>mask>>i&1).map(BigInt);for(let q=1;q<8;q++)for(let s=0;s<=Math.min(3,A.length);s++)check(A,BigInt(q),A.map((a,i)=>1+(Number(a)*3+i)%5),s)}
let seed=20261207;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
for(let t=0;t<180;t++){let n=3+rand(6),A=Array.from({length:n},()=>BigInt(rand(16))),q=BigInt(1+rand(15)),c=A.map(()=>1+rand(9));for(let s=1;s<=3;s++)check(A,q,c,s)}
function expand(A,L){let B=[],d=Math.max(...A.map(x=>x.toString(2).length));for(let a of A){let x=a;for(let j=1;j<L;j++){let tag=bit(d++);B.push(tag);x^=tag}B.push(x)}return B}
let large=[],base=[1n,2n,3n,4n,5n,6n,7n],q=7n;
for(let L of [1,8,32,64]){let A=expand(base,L),c=A.map(()=>1),s=2,t=now(),p=produce(A,q,c,s),production=now()-t;t=now();ok(receive(A,q,c,s,p),"large");let verification=now()-t;let b=reference(base,q,base.map(()=>L),s);ok(p.value===b.value&&p.G.length===7,"series");large.push({n:A.length,h:4,groups:p.G.length,s,value:p.value,states:Object.keys(p.table).length,bytes:JSON.stringify(p).length,production,verification})}
let duplicate=reference([1n,1n],1n,[1,1],1);ok(duplicate.value===2&&partition(supports([1n,1n],1n),[1,1]).G.length===2,"equal-vector negative");
return {stats,large,negative:{equalVectorFalseMerge:{source:["1","1"],q:"1",s:1,correct:duplicate.value,falseAtomicMerge:null}},elapsedMs:now()-t0};
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01/P3, 2026-12-07. Parent af6eb2f7db5d582d044a8fc8ba538bc329a227b5; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
ANALYTIC_PROOF_CANDIDATE + FINITE EXECUTION, not machine-formal. Full GF(2)^k, nonzero q, labelled nondestructive linear reads, positive integer costs, one attempt per coordinate, at most s visible adversarial erasures, deterministic worst case. No substitutions, resets, destructive actions, randomized policies or arbitrary domain promises.
Let S={R: XOR_{i in R} a_i=q}. Target determined by successful P iff P contains R in S, by XOR and annihilator twin. Restrict any valid policy to the zero-world path; every terminal successful set contains a support. The same erasure-only policy works on all worlds using that support.
Define i~j iff membership coincides in every R in S. Discard all-zero signature. Each support is a union of whole active classes. Atomic class cost=sum of its member costs. A failed class consumes one erasure. EXACT optimum preservation for arbitrary s:
Upper: expand each atomic attempt into member reads until all succeed or the first erasure. Ignore remaining members after failure. Actual cost <= atomic cost, losses <=s, terminal group support expands to source support.
Lower: simulate any original zero-world policy in the atomic game. Pretend success on members until the last distinct member of a class is attempted, when the atomic class is queried and its success/failure is fed back on that final member. Pretend success on inactive coordinates. This is an admissible original erasure transcript. At terminal a source support is contained in successful observations, so all its classes were completed and succeeded atomically. The sum of atomic costs is <= original cost, because only completed classes are charged. Partial groups need not be charged. Thus both inequalities hold. No equality of all transcripts or full input reconstruction claimed. Late erasures are a lower-bound simulation, not a restriction on real losses.
Consistent Ax=q: S affine of dimension h=n-rank(A); each coordinate membership is an affine Boolean function of h parameters, hence M<=min(n,2^(h+1)-1) active signatures. Inconsistent source impossible. Enumeration of supports uses 2^h; grouping scans O(n 2^h) bit entries, or can use affine coefficient tuples directly (not implemented). Exact group game uses <=3^M states, <=O(M 3^M) transitions and terminal tests over <=2^h supports per state. Residual s determined by number of failed groups. FPT in h for arbitrary s; doubly exponential upper bound, not general polynomial. Receiver independently verifies row rank, complete distinct XOR support list by cardinality, exact partition and costs, all reachable Bellman equalities and successors; induction on remaining groups yields two-sided optimum. Independent small reference uses world difference masks and uncompressed coordinates, not grouping. Prototype caps n<=512, consistent h<=12, M<=12. No hostile-resource audit.
Negative: a1=a2=q, s=1, cost1 each: equal observed vectors do not imply equal recovery signatures. False merge makes finite optimum 2 infeasible. Residual feasibility need not be monotone when removing previously successful reads: q=a+b, observations a,b,b; with a successfully read, one remaining erasure and total budget3 suffice, without it an adversary can erase the sole a. Do not extend single-erasure peeling with this unjustified monotonicity.
Related primary literature (different models, no priority claim): https://doi.org/10.1109/TAC.2020.3046222 and https://doi.org/10.1007/s10107-026-02385-7.
Main README/registry, thirteen open PR titles, PR #27 metadata and changed paths, P1/P2 and G0 source binding, previous single-erasure script, research-program PDF excerpts and OMEGA-006 ledger read. Original packet/translator and full evidence bundle unavailable; actual Olivia/Corsa and external formal kernel not run. G0 OPEN, G1 LOCKED, NX-01 PARTIAL, OMEGA-006 UNKNOWN. V8 timings one run at millisecond granularity; large series fixtures checked against seven-coordinate base oracle, not full original minimax. Peak RAM, energy, physical acquisition, discovery, dependency verification and optimized equal-assurance baseline NOT MEASURED. No general speedup; no merge. NEXT independent formalization of both simulations and Bellman receiver; direct affine signature extraction and stronger classical equal-assurance baseline.
Actual executed version:
{
  "stats": {
    "contracts": 3851,
    "finite": 1242,
    "impossible": 2609,
    "compressed": 3382,
    "referenceStates": 651449,
    "quotientStates": 354626,
    "rejected": 21429,
    "producerMs": 665,
    "receiverMs": 1350,
    "referenceMs": 710
  },
  "large": [
    {
      "n": 7,
      "h": 4,
      "groups": 7,
      "s": 2,
      "value": 5,
      "states": 983,
      "bytes": 8674,
      "production": 1,
      "verification": 3
    },
    {
      "n": 56,
      "h": 4,
      "groups": 7,
      "s": 2,
      "value": 40,
      "states": 983,
      "bytes": 9179,
      "production": 4,
      "verification": 5
    },
    {
      "n": 224,
      "h": 4,
      "groups": 7,
      "s": 2,
      "value": 160,
      "states": 983,
      "bytes": 10769,
      "production": 3,
      "verification": 29
    },
    {
      "n": 448,
      "h": 4,
      "groups": 7,
      "s": 2,
      "value": 320,
      "states": 983,
      "bytes": 12753,
      "production": 5,
      "verification": 109
    }
  ],
  "negative": {
    "equalVectorFalseMerge": {
      "source": [
        "1",
        "1"
      ],
      "q": "1",
      "s": 1,
      "correct": 2,
      "falseAtomicMerge": null
    }
  },
  "elapsedMs": 6443
}
*/
