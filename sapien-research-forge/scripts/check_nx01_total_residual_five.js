/* NX-01 P3/G0 2026-12-11, parent 3b2de08abe62a205778d764be7480f0c193ba658, main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. ANALYTIC_PROOF_CANDIDATE + FINITE PASS, not formal.
Scope: one cut, two memory states, binary partial outputs, every cut root available, fixed binary suffix length. Conflict graph has an edge between distinct roots iff a common defined suffix has opposite outputs. Feasibility iff graph bipartite (assign colors, decoder well-defined). Universal lower bound: <=4 selected rows either have a single mixed column (bipartite graph), or at most two mixed columns with two rows each (at most two edges). Hence UNSAT needs >=5 rows. Exactly five UNSAT rows necessarily split 3+2 between mixed columns, giving a triangle, with two equal-output roots in the triple and opposite outputs at the second word. This is a complete five-row characterization, independent of earlier weighted shortest path lemma.
New dispatch: compute exact layer residual class IDs by bottom-up interning and totality of each root. If at least three distinct TOTAL root functions exist (other roots may be partial), separate any two with w; the third agrees with one, separate that pair with v, necessarily v != w. Three rows at w plus two at v make a triangle and attain universal lower bound. No signature enumeration, pair/triple product, shortest-path potentials or totality proof is needed for the receiver of this witness. Conversely for an entirely total source, <=2 residual classes are precisely the realizable cases; for a partial source <=2 classes are only sufficient. Receiver checks a partition congruence and <=2 cut classes for SAT, or five distinct defined source rows and odd cycle for exact minimum. A partial source with >2 residuals but no three distinct total roots gets UNKNOWN at fast gate; exact parent fallback is mandatory. Class -1 reserved for everywhere-undefined behavior; missing arcs handled as such. Expected O(N) hash-table interning/totality, O(d) witness extraction and five-row output, receiver as implemented O(N) validation plus O(n+d) graph storage/reads; SAT packet O(N log N) bits, UNSAT row payload O(d+log n) bits. No full reconstruction claim. For totally defined roots exact answer is null or 5, despite exponential column diversity. General partial sources can need arbitrarily longer witnesses (prior odd cycle family), or be SAT despite many distinct residual functions. This is an algorithm selection by a sufficient theorem, not a general speedup claim.
Classical context: Bryant doi:10.1109/TC.1986.1676819, Daciuk et al https://aclanthology.org/J00-1002/, Witsenhausen doi:10.1109/TIT.1976.1055607. No academic priority claim. Parent functions copied verbatim from pinned public checkpoint for apples-to-apples prototype assurance; older product/dispatch comparator not the strongest known classical algorithms. Exhaustive small 3x3 partial table oracle independent via triangle and subset search; common 0 padding column cannot introduce conflicts. Fallback sampled (z mod 41), not every fallback run. Stress synthetic; Date.now coarse, median of three except n=64 single, same source excluded from packet bytes. No energy, peak physical RAM, dependency or full real-workload comparison. G0 OPEN/G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL; historical package absent; no formal or actual agent invocation. NEXT: mixed partial-only exact five search via simultaneous pair/triple constraints or a certified adaptive cap; held-out equal-assurance classical quotient comparison. 
Executed raw JSON:
{
  "models": 19683,
  "sat": 16419,
  "unsat": 3264,
  "min5": 3216,
  "min6": 48,
  "fastFive": 336,
  "fastPartition": 2133,
  "fallback": 17214,
  "mutations": 5247,
  "partialFallbackChecks": 423,
  "totalModels": 512,
  "totalFast": 512,
  "stress": [
    {
      "label": "bit selection",
      "n": 8,
      "depth": 8,
      "nodes": 88,
      "kind": "five",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 105,
      "productBytes": 9959,
      "parentBytes": 12831,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 1,
      "productVerifyMs": 2,
      "parentGenMs": 3,
      "parentVerifyMs": 5
    },
    {
      "label": "bit selection",
      "n": 12,
      "depth": 12,
      "nodes": 180,
      "kind": "five",
      "oldKind": "prod",
      "reps": 3,
      "fastBytes": 125,
      "productBytes": 28764,
      "parentBytes": 28764,
      "fastGenMs": 0,
      "fastVerifyMs": 1,
      "productGenMs": 4,
      "productVerifyMs": 5,
      "parentGenMs": 11,
      "parentVerifyMs": 6
    },
    {
      "label": "bit selection",
      "n": 16,
      "depth": 16,
      "nodes": 304,
      "kind": "five",
      "oldKind": "prod",
      "reps": 3,
      "fastBytes": 145,
      "productBytes": 61226,
      "parentBytes": 61226,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 10,
      "productVerifyMs": 12,
      "parentGenMs": 26,
      "parentVerifyMs": 12
    },
    {
      "label": "bit selection",
      "n": 20,
      "depth": 20,
      "nodes": 460,
      "kind": "five",
      "oldKind": "prod",
      "reps": 3,
      "fastBytes": 165,
      "productBytes": 111256,
      "parentBytes": 111256,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 16,
      "productVerifyMs": 23,
      "parentGenMs": 47,
      "parentVerifyMs": 19
    },
    {
      "label": "low diversity",
      "n": 8,
      "depth": 2,
      "nodes": 56,
      "kind": "five",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 75,
      "productBytes": 12122,
      "parentBytes": 666,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 1,
      "productVerifyMs": 2,
      "parentGenMs": 1,
      "parentVerifyMs": 0
    },
    {
      "label": "low diversity",
      "n": 16,
      "depth": 3,
      "nodes": 240,
      "kind": "five",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 80,
      "productBytes": 116603,
      "parentBytes": 2357,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 12,
      "productVerifyMs": 16,
      "parentGenMs": 4,
      "parentVerifyMs": 1
    },
    {
      "label": "low diversity",
      "n": 32,
      "depth": 3,
      "nodes": 480,
      "kind": "five",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 80,
      "productBytes": 534539,
      "parentBytes": 6689,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 67,
      "productVerifyMs": 82,
      "parentGenMs": 34,
      "parentVerifyMs": 9
    },
    {
      "label": "low diversity",
      "n": 64,
      "depth": 3,
      "nodes": 960,
      "kind": "five",
      "oldKind": "col",
      "reps": 1,
      "fastBytes": 80,
      "productBytes": 2331092,
      "parentBytes": 21614,
      "fastGenMs": 1,
      "fastVerifyMs": 0,
      "productGenMs": 432,
      "productVerifyMs": 394,
      "parentGenMs": 260,
      "parentVerifyMs": 69
    },
    {
      "label": "two total residuals",
      "n": 8,
      "depth": 2,
      "nodes": 56,
      "kind": "partition",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 153,
      "productBytes": 5876,
      "parentBytes": 569,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 1,
      "productVerifyMs": 1,
      "parentGenMs": 0,
      "parentVerifyMs": 0
    },
    {
      "label": "two total residuals",
      "n": 16,
      "depth": 2,
      "nodes": 112,
      "kind": "partition",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 265,
      "productBytes": 26045,
      "parentBytes": 1674,
      "fastGenMs": 0,
      "fastVerifyMs": 0,
      "productGenMs": 2,
      "productVerifyMs": 4,
      "parentGenMs": 2,
      "parentVerifyMs": 1
    },
    {
      "label": "two total residuals",
      "n": 32,
      "depth": 2,
      "nodes": 224,
      "kind": "partition",
      "oldKind": "col",
      "reps": 3,
      "fastBytes": 489,
      "productBytes": 112469,
      "parentBytes": 6826,
      "fastGenMs": 0,
      "fastVerifyMs": 1,
      "productGenMs": 16,
      "productVerifyMs": 21,
      "parentGenMs": 11,
      "parentVerifyMs": 4
    }
  ],
  "exhaustiveMs": 1814,
  "controls": [
    {
      "T": [
        [
          0,
          -1,
          -1
        ],
        [
          -1,
          0,
          -1
        ],
        [
          -1,
          -1,
          0
        ]
      ],
      "minimum": null,
      "fast": "UNKNOWN/FALLBACK"
    },
    {
      "T": [
        [
          0,
          -1,
          1
        ],
        [
          1,
          0,
          -1
        ],
        [
          -1,
          1,
          0
        ]
      ],
      "minimum": 6,
      "fast": "UNKNOWN/FALLBACK"
    }
  ],
  "totalMs": 4481
}
*/
function research(){
"use strict";
const ok=(v,m="invariant")=>{if(!v)throw Error(m)},key=v=>v.join(","),bytes=v=>JSON.stringify(v).length,now=()=>Date.now();
function valid(G){ok(Array.isArray(G)&&G.length>0);G.forEach((L,s)=>{ok(Array.isArray(L));L.forEach(v=>ok(s===G.length-1?[-1,0,1].includes(v):Array.isArray(v)&&v.length===2&&v.every(j=>Number.isInteger(j)&&j>=-1&&j<G[s+1].length)))})}
function norm(v){let x=v.find(y=>y!==-1);return x===1?v.map(y=>y<0?-1:1-y):v}
function pre(L,v,a){return norm(L.map(t=>t[a]<0?-1:v[t[a]]))}
function run(G,i,w){for(let s=0;s<w.length;s++){if(i<0)return -1;i=G[s][i][+w[s]]}return i<0?-1:G[w.length][i]}
function col(G,cap=Infinity){let d=G.length-1,S=G.map(()=>new Map),work=0;S[d].set(key(norm(G[d])),"");for(let s=d-1;s>=0;s--)for(let [k,w] of S[s+1]){let v=k===""?[]:k.split(",").map(Number);for(let a=0;a<2;a++){work+=G[s].length+1;if(work>cap)return {abort:true,work};let z=key(pre(G[s],v,a));if(!S[s].has(z))S[s].set(z,a+w)}}return {kind:"col",sets:S.map(m=>[...m.keys()]),words:[...S[0]],work}}
function colEdges(G,c){let n=G[0].length,E=new Map;for(let [k,w] of c.words){let v=k===""?[]:k.split(",").map(Number),A=[],B=[];v.forEach((x,i)=>{if(x===0)A.push(i);if(x===1)B.push(i)});if(!A.length||!B.length)continue;
function add(i,j,p,h){if(i>j)[i,j]=[j,i];let k=key([i,j,p]);if(!E.has(k))E.set(k,{i,j,p,h,w})}
for(let i of A)for(let j of B)add(i,j,1,-1);
for(let [X,Y] of [[A,B],[B,A]])for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++)add(X[i],X[j],0,Y[0])}
return E}
function checkCol(G,c){let d=G.length-1;ok(c.kind==="col"&&Array.isArray(c.sets)&&c.sets.length===G.length);let S=c.sets.map((L,s)=>{ok(Array.isArray(L)&&new Set(L).size===L.length);for(let k of L){ok(typeof k==="string");let v=k===""?[]:k.split(",").map(Number);ok(v.length===G[s].length&&v.every(x=>[-1,0,1].includes(x))&&key(v)===k&&key(norm(v))===k)}return new Set(L)});ok(S[d].size===1&&S[d].has(key(norm(G[d]))));for(let s=d-1;s>=0;s--){let expect=new Set;for(let k of S[s+1]){let v=k===""?[]:k.split(",").map(Number);for(let a=0;a<2;a++)expect.add(key(pre(G[s],v,a)))}ok(expect.size===S[s].size&&[...expect].every(k=>S[s].has(k)))}
ok(Array.isArray(c.words)&&c.words.length===S[0].size);let seen=new Set;for(let [k,w] of c.words){ok(S[0].has(k)&&!seen.has(k)&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));seen.add(k);ok(key(norm(G[0].map((_,i)=>run(G,i,w))))===k)}return colEdges(G,c)}
const pat=v=>v.every(x=>x>=0)&&v[0]!==v[1]&&(v.length===2||v[0]===v[2]);
function prod(G){let d=G.length-1,n=G[0].length,T=G.map(()=>new Map),E=new Map,N=Array.from({length:n},()=>new Set);
function f(s,t){let k=key(t),m=T[s];if(m.has(k))return m.get(k);let w=null;if(s===d){if(pat(t.map(i=>G[s][i])))w=""}else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.some(j=>j<0))continue;let z=f(s+1,u);if(z!==null&&w===null)w=a+z}m.set(k,w);return w}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let w=f(0,[i,j]);if(w!==null){N[i].add(j);N[j].add(i);E.set(key([i,j,1]),{i,j,p:1,h:-1,w})}}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let h of N[i])if(N[j].has(h)){let w=f(0,[i,h,j]);if(w!==null){E.set(key([i,j,0]),{i,j,p:0,h,w});break}}
return {kind:"prod",sets:T.map(m=>[...m].map(([k,w])=>[k,w!==null])),edges:[...E],work:T.reduce((a,m)=>a+m.size,0)}}
function checkProd(G,c){let d=G.length-1,n=G[0].length;ok(c.kind==="prod"&&Array.isArray(c.sets)&&c.sets.length===G.length);let T=c.sets.map((L,s)=>{let m=new Map;for(let [k,b] of L){ok(typeof k==="string"&&/^(0|[1-9]\d*),(0|[1-9]\d*)(,(0|[1-9]\d*))?$/.test(k)&&!m.has(k)&&typeof b==="boolean"&&k.split(",").map(Number).every(i=>i<G[s].length));m.set(k,b)}return m});
for(let s=d;s>=0;s--)for(let [k,b] of T[s]){let t=k.split(",").map(Number);if(s===d)ok(b===pat(t.map(i=>G[s][i])));else{let z=false;for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.some(i=>i<0))continue;ok(T[s+1].has(key(u)));z=z||T[s+1].get(key(u))}ok(z===b)}}
let keys=new Set,N=Array.from({length:n},()=>new Set);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let k=key([i,j]);ok(T[0].has(k));if(T[0].get(k)){N[i].add(j);N[j].add(i);keys.add(key([i,j,1]))}}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let h of N[i])if(N[j].has(h)){let k=key([i,h,j]);ok(T[0].has(k));if(T[0].get(k)){keys.add(key([i,j,0]));break}}
let E=new Map;for(let [k,e] of c.edges){let {i,j,p,h,w}=e;ok(keys.has(k)&&!E.has(k)&&k===key([i,j,p])&&Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<j&&j<n&&(p===0||p===1)&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));ok(p===1?h===-1:Number.isInteger(h)&&h>=0&&h<n);ok(pat((p?[i,j]:[i,h,j]).map(x=>run(G,x,w))));E.set(k,e)}ok(E.size===keys.size);return E}
function adjacency(n,E){let H=Array.from({length:2*n},()=>[]);for(let e of E.values())for(let b=0;b<2;b++){let u=2*e.i+b,v=2*e.j+(b^e.p),w=e.p?2:3;H[u].push([v,w,e]);H[v].push([u,w,e])}return H}
function minimum(n,E){let H=adjacency(n,E),Dall=[],L=Infinity,cycle=[];for(let i=0;i<n;i++){let D=Array(2*n).fill(Infinity),P=[],done=new Set;D[2*i]=0;for(let z=0;z<2*n;z++){let u=-1;for(let v=0;v<2*n;v++)if(!done.has(v)&&(u<0||D[v]<D[u]))u=v;if(u<0||D[u]===Infinity)break;done.add(u);for(let [v,w,e] of H[u])if(D[u]+w<D[v]){D[v]=D[u]+w;P[v]=[u,e]}}Dall.push(D);if(D[2*i+1]<L){L=D[2*i+1];cycle=[];for(let u=2*i+1;u!==2*i;){let [v,e]=P[u];cycle.push(e);u=v}}}let B=Number.isFinite(L)?L:6*n+1,rows=new Map;for(let e of cycle)for(let i of e.p?[e.i,e.j]:[e.i,e.h,e.j])rows.set(key([i,e.w]),[i,e.w]);return {L:Number.isFinite(L)?L:null,P:Dall.map(D=>D.map(v=>Math.min(v,B))),rows:[...rows.values()]}}
function inconsistent(R){let A=new Map(R.map(([i])=>[i,new Set]));for(let [i,w,x] of R)for(let [j,v,y] of R)if(w===v&&x!==y)A.get(i).add(j);let C=new Map;for(let i of A.keys())if(!C.has(i)){C.set(i,0);let Q=[i];for(let u of Q)for(let v of A.get(u)){if(!C.has(v)){C.set(v,1-C.get(u));Q.push(v)}else if(C.get(u)===C.get(v))return true}}return false}
function checkMin(G,E,c){let n=G[0].length,d=G.length-1,{L,P,rows}=c,B=L===null?6*n+1:L;ok(L===null||Number.isInteger(L)&&L>=1&&L<=6*n);ok(Array.isArray(P)&&P.length===n);for(let i=0;i<n;i++){let p=P[i];ok(Array.isArray(p)&&p.length===2*n&&p.every(x=>Number.isInteger(x)&&x>=0&&x<=B)&&p[2*i]===0&&p[2*i+1]===B);for(let e of E.values())for(let b=0;b<2;b++)ok(Math.abs(p[2*e.i+b]-p[2*e.j+(b^e.p)])<=(e.p?2:3))}
if(L===null){ok(rows.length===0);return}ok(rows.length===L&&new Set(rows.map(r=>key(r))).size===L);let R=rows.map(([i,w])=>{ok(Number.isInteger(i)&&i>=0&&i<n&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));let x=run(G,i,w);ok(x>=0);return [i,w,x]});ok(inconsistent(R))}
function make(T){let n=T.length,m=T[0].length,d=Math.ceil(Math.log2(m)),G=[];for(let s=0;s<d;s++)G.push(Array.from({length:n*2**s},(_,i)=>[2*i,2*i+1]));G.push(Array.from({length:n*2**d},(_,i)=>T[Math.floor(i/2**d)][i%2**d]??-1));return G}
function literal(G){let d=G.length-1,R=[];for(let i=0;i<G[0].length;i++)for(let j=0;j<2**d;j++){let w=d?j.toString(2).padStart(d,"0"):"",x=run(G,i,w);if(x>=0)R.push([i,w,x])}if(!inconsistent(R))return null;let n=R.length;for(let k=1;k<=n;k++){let found=false;function dfs(i,S){if(found)return;if(S.length===k){if(inconsistent(S))found=true;return}for(let j=i;j<=n-(k-S.length);j++)dfs(j+1,[...S,R[j]])}dfs(0,[]);if(found)return k}throw Error("oracle")}
function accept(G,c){try{valid(G);let E=c.rel.kind==="col"?checkCol(G,c.rel):checkProd(G,c.rel);checkMin(G,E,c.min);return true}catch{return false}}
function receipt(G,rel){let E=rel.kind==="col"?colEdges(G,rel):new Map(rel.edges);return {rel,min:minimum(G[0].length,E)}}
function capFor(G){return G.reduce((z,L)=>z+L.length**2+L.length**3,0)}
function dispatch(G){let c=col(G,capFor(G));return c.abort?{rel:prod(G),spent:c.work,fallback:true}:{rel:c,spent:c.work,fallback:false}}

return {valid,run,prod,dispatch,receipt,accept,make,literal};
}

function experiment(B){
"use strict";
const ok=(v,m)=>{if(!v)throw Error(m||"invariant")}, now=()=>Date.now(),clone=x=>JSON.parse(JSON.stringify(x)),bytes=x=>JSON.stringify(x).length;
function quotient(G){
 const d=G.length-1,C=G.map(()=>[]),T=G.map(()=>[]);
 C[d]=G[d].slice();T[d]=G[d].map(x=>x>=0);
 for(let s=d-1;s>=0;s--){const M=new Map;
  for(const a of G[s]){const k=a.map(j=>j<0?-1:C[s+1][j]).join(",");
   if(k==="-1,-1")C[s].push(-1);else{if(!M.has(k))M.set(k,M.size);C[s].push(M.get(k))}
   T[s].push(a.every(j=>j>=0&&T[s+1][j]));
  }
 }
 return {C,T};
}
function sep(G,C,i,j){const d=G.length-1;let w="";for(let s=0;s<d;s++){let a=G[s][i],b=G[s][j];let t=[0,1].find(t=>C[s+1][a[t]]!==C[s+1][b[t]]);ok(t!==undefined&&a[t]>=0&&b[t]>=0,"total separator");w+=t;i=a[t];j=b[t]}ok(G[d][i]!==G[d][j]);return w}
function fast(G){
 const {C,T}=quotient(G),M=new Map;
 C[0].forEach((x,i)=>{if(T[0][i]&&!M.has(x))M.set(x,i)});
 if(M.size>=3){
  let [a,b,c]=[...M.values()].slice(0,3),w=sep(G,C,a,b);
  let x=B.run(G,a,w),z=B.run(G,c,w);let e=z===x?a:b;
  let v=sep(G,C,e,c);
  return {kind:"five",L:5,rows:[[a,w],[b,w],[c,w],[e,v],[c,v]]};
 }
 if(new Set(C[0]).size<=2)return {kind:"partition",L:null,C};
 return null;
}
function check(G,r){
 try{B.valid(G);const d=G.length-1,n=G[0].length;
  if(r.kind==="five"){
   ok(r.L===5&&Array.isArray(r.rows)&&r.rows.length===5);
   const cols=new Map,seen=new Set;
   for(const row of r.rows){ok(Array.isArray(row)&&row.length===2);const [i,w]=row;ok(Number.isInteger(i)&&i>=0&&i<n&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));let k=JSON.stringify(row);ok(!seen.has(k));seen.add(k);let v=B.run(G,i,w);ok(v===0||v===1);if(!cols.has(w))cols.set(w,[]);cols.get(w).push([i,v]);}
   // Independent conflict graph; five-row universal lower bound is analytic.
   const A=Array.from({length:n},()=>new Set);for(const col of cols.values())for(const [i,x] of col)for(const [j,y] of col)if(x!==y){A[i].add(j);A[j].add(i)}
   const c=new Int8Array(n).fill(-1);let bad=false;for(let i=0;i<n;i++)if(c[i]<0){c[i]=0;let Q=[i];for(const j of Q)for(const k of A[j]){if(c[k]<0){c[k]=1-c[j];Q.push(k)}else if(c[k]===c[j])bad=true}}
   ok(bad);return true;
  }
  ok(r.kind==="partition"&&r.L===null&&Array.isArray(r.C)&&r.C.length===G.length);
  const C=r.C;
  for(let s=d;s>=0;s--){
   ok(Array.isArray(C[s])&&C[s].length===G[s].length&&C[s].every(x=>Number.isSafeInteger(x)&&x>=-1&&x<=G[s].length+1));
   const map=new Map;
   for(let i=0;i<G[s].length;i++){
    const k=s===d?String(G[s][i]):G[s][i].map(j=>j<0?-1:C[s+1][j]).join(",");
    if(C[s][i]===-1)ok(k===(s===d?"-1":"-1,-1"));
    if(map.has(C[s][i]))ok(map.get(C[s][i])===k);else map.set(C[s][i],k);
   }
  }
  ok(new Set(C[0]).size<=2);return true;
 }catch{return false}
}
function table(T){const n=T.length,m=T[0].length,d=Math.ceil(Math.log2(m)),G=[];for(let s=0;s<d;s++)G.push(Array.from({length:n*2**s},(_,i)=>[2*i,2*i+1]));G.push(Array.from({length:n*2**d},(_,i)=>T[Math.floor(i/2**d)][i%2**d]??0));return G}
function oracle(T){const R=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(T[i][j]>=0)R.push([i,j,T[i][j]]);
 function conflict(mask){let e=0;for(let i=0;i<R.length;i++)if(mask>>i&1)for(let j=i+1;j<R.length;j++)if(mask>>j&1){let [a,w,x]=R[i],[b,v,y]=R[j];if(w===v&&x!==y)e|=1<<(a+b-1)}return e===7}
 let end=(1<<R.length)-1;if(!conflict(end))return null;let best=R.length;for(let s=1;s<=end;s++){let p=0;for(let t=s;t;t&=t-1)p++;if(p<best&&conflict(s))best=p}return best
}
function bits(n){let G=[];for(let s=0;s<n;s++)G.push(Array.from({length:n+2},(_,i)=>i>=n?[i,i]:i===s?[n,n+1]:[i,i]));G[0]=G[0].slice(0,n);G.push(Array.from({length:n+2},(_,i)=>i===n?0:i===n+1?1:-1));return G}
const out={models:0,sat:0,unsat:0,min5:0,min6:0,fastFive:0,fastPartition:0,fallback:0,mutations:0,partialFallbackChecks:0,totalModels:0,totalFast:0,stress:[]};
let start=now();
for(let z=0;z<3**9;z++){let v=z,T=Array.from({length:3},()=>Array.from({length:3},()=>{let x=v%3-1;v=Math.floor(v/3);return x}));let m=oracle(T),G=table(T),r=fast(G);out.models++;out[m===null?"sat":"unsat"]++;if(m===5)out.min5++;if(m===6)out.min6++;ok(m===null||m>=5,"lower bound");
 if(T.every(a=>a.every(x=>x>=0))){out.totalModels++;ok(r!==null);out.totalFast++}
 if(!r){out.fallback++;if(z%41===0){let p=B.receipt(G,B.prod(G));ok(B.accept(G,p)&&p.min.L===m,"fallback oracle");out.partialFallbackChecks++}continue}
 ok(r.L===m&&check(G,r),"fast oracle");
 if(r.kind==="five"){out.fastFive++;let q=clone(r);q.rows.pop();ok(!check(G,q));out.mutations++;q=clone(r);q.rows[4]=q.rows[0];ok(!check(G,q));out.mutations++;let H=clone(G);H[H.length-1].fill(0);ok(!check(H,r));out.mutations++}
 else{out.fastPartition++;let q=clone(r);q.C[0][0]=-2;ok(!check(G,q));out.mutations++;if(new Set(r.C[0]).size===2){q=clone(r);q.C[0].fill(r.C[0][0]);ok(!check(G,q));out.mutations++}}
}
out.exhaustiveMs=now()-start;
const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
function stress(G,expected,label,reps=3){let newGen=[],newVer=[],oldGen=[],oldVer=[],prodGen=[],prodVer=[],fbytes,pbytes,obytes,oldKind,kind;
 for(let r=0;r<reps;r++){let t=now(),f=fast(G);ok(f!==null&&f.L===expected);newGen.push(now()-t);t=now();ok(check(G,f));newVer.push(now()-t);
  t=now();let p=B.receipt(G,B.prod(G));prodGen.push(now()-t);t=now();ok(B.accept(G,p)&&p.min.L===expected);prodVer.push(now()-t);
  t=now();let o=B.receipt(G,B.dispatch(G).rel);oldGen.push(now()-t);t=now();ok(B.accept(G,o)&&o.min.L===expected);oldVer.push(now()-t);fbytes=bytes(f);pbytes=bytes(p);obytes=bytes(o);oldKind=o.rel.kind;kind=f.kind;
 }
 out.stress.push({label,n:G[0].length,depth:G.length-1,nodes:G.reduce((s,L)=>s+L.length,0),kind,oldKind,reps,fastBytes:fbytes,productBytes:pbytes,parentBytes:obytes,fastGenMs:median(newGen),fastVerifyMs:median(newVer),productGenMs:median(prodGen),productVerifyMs:median(prodVer),parentGenMs:median(oldGen),parentVerifyMs:median(oldVer)});
}
for(const n of [8,12,16,20])stress(bits(n),5,"bit selection");
for(const n of [8,16,32,64]){let m=Math.ceil(Math.log2(n))+1;stress(table(Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>j===0?i%2:(i>>(j-1))&1))),5,"low diversity",n===64?1:3)}
for(const n of [8,16,32])stress(table(Array.from({length:n},(_,i)=>[i%2,1-i%2,i%2,1-i%2])),null,"two total residuals");
const partials=[[[0,-1,-1],[-1,0,-1],[-1,-1,0]],[[0,-1,1],[1,0,-1],[-1,1,0]]];
out.controls=partials.map(T=>{let G=table(T),m=oracle(T),f=fast(G),p=B.receipt(G,B.prod(G));ok(!f&&B.accept(G,p)&&p.min.L===m);return {T,minimum:m,fast:"UNKNOWN/FALLBACK"}});
out.totalMs=now()-start;
return out;
}
console.log(JSON.stringify(experiment(research()),null,2));
