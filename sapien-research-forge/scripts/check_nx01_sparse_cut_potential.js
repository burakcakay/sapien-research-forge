/*
NX-01 P3/G0 | 2026-12-10 | parent 05eaa3d59c749cc4992cee78387ed7a3e0ff6d7c; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
ANALYTIC_PROOF_CANDIDATE + FINITE, no proof-assistant claim. Extends check_nx01_succinct_minimum_cut_source.js, not a separate project.
Scope: finite deterministic layered binary partial DAG; Boolean terminal, single cut, two memory symbols, no other memory bounds. Inherited minimum-row/weighted signed graph equality is parent analytic lemma, independently checked on finite panels.
NEW: source-bound sparse negative product closure + truncated potentials. Let H be the signed lift of the pair/triple weighted graph, true edge weight 2 (opposite pair) or 3 (same-opposite-same triple). For finite lower bound B use per reachable cut node i a potential P_i on lifted vertices with P_i(i,0)=0, P_i(i,1)=B, values 0..B. Require |P_i(u)-P_i(v)|<=w on every real edge. Telescoping proves all sign-changing closed walks cost >=B. For every potential-violating candidate pair require a negative product closure; for every violating candidate triple-edge require negative closure for ALL distinct intermediary nodes. A negative closure contains the starting tuple and every defined synchronized successor; at terminal no tuple may satisfy the required pattern. Induction certifies absence. No exact graph construction, positive product witnesses, or shortest path recomputation by receiver. Spurious negative roots cannot pass closure. Unneeded missing edges may remain unclassified. Completeness: truncated exact distances P_i=min(B,d((i,0),v)) are feasible for every B<=minimum, including disconnected vertices. If no sign-changing path exists, take B=6n+1: every finite shortest path in 2n-node lift has <=2n-1 edges of weight <=3, so this certifies infinity. For finite optimum additionally verify B distinct accepted source words whose literal conflict graph is nonbipartite. This proves upper bound without trusting producer's edge list. Claim is external G,k,L; no cryptographic authenticity claim. n=0 vacuous SAT. Potential and local closure integers exact.
Cost: O(sum_s(W_s^2+W_s^3)+n^2) worst-case certificate records (tuple encodings need logarithmic bits); O(sum_s(W_s^2+W_s^3)+n^3) local checks, plus source parsing and actual upper-witness check O(B*d+B^2). Sparse closure can omit arbitrary unneeded negative products; not a guarantee of savings. Producer uses parent's shared memo + dense Dijkstra, then constructs closure; witness strings cost extra depth. Equal-assurance end-to-end general performance NOT DEMONSTRATED. Timings single V8 run, coarse clock, synthetic; full exact producer without independent receiver not an equally assured baseline. 3x3 table universe reused from parent; new seeded DAG panel deduplicated by exact source+cut, not isomorphism. Structural cycle matrix includes padding/unused nodes, not natural distribution. No energy/peak RAM/dependency audit; no external LRAT/Lean/CakePB/Olivia/Corsa. G0 OPEN/G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL. Classical context Witsenhausen 1976 DOI 10.1109/TIT.1976.1055607; Harary/Kabell 1980 https://ideas.repec.org/a/eee/matsoc/v1y1980i1p131-136.html ; standard shortest-path potential argument. No academic priority.
NEXT: replace dense all-root potentials with checkable bounded-radius local obstruction certificates; compare with sparse classical shortest odd cycle algorithms and held-out non-synthetic workload, preserve G0 gate.
Actual V8 output:
{
  "tables": 19683,
  "randomUnique": 640,
  "sat": 17054,
  "unsat": 3270,
  "mutations": 50109,
  "negRecords": 2094766,
  "producerTupleStates": 2274758,
  "bytes": 19504272,
  "solveMs": 2584,
  "certificateMs": 2003,
  "verifyMs": 4763,
  "oracleMs": 1817,
  "structural": [
    {
      "n": 3,
      "L": 6,
      "sourceNodes": 47,
      "fullStates": 118,
      "negativeStates": 105,
      "potentialEntries": 32,
      "certBytes": 1051,
      "solveMs": 0,
      "certificateMs": 0,
      "verifyMs": 1
    },
    {
      "n": 5,
      "L": 10,
      "sourceNodes": 159,
      "fullStates": 2900,
      "negativeStates": 2865,
      "potentialEntries": 128,
      "certBytes": 28424,
      "solveMs": 2,
      "certificateMs": 3,
      "verifyMs": 6
    },
    {
      "n": 9,
      "L": 18,
      "sourceNodes": 575,
      "fullStates": 55625,
      "negativeStates": 55521,
      "potentialEntries": 512,
      "certBytes": 646445,
      "solveMs": 55,
      "certificateMs": 54,
      "verifyMs": 138
    },
    {
      "n": 17,
      "L": 34,
      "sourceNodes": 2175,
      "fullStates": 967958,
      "negativeStates": 967617,
      "potentialEntries": 2048,
      "certBytes": 12674936,
      "solveMs": 1272,
      "certificateMs": 1274,
      "verifyMs": 3315
    },
    {
      "n": 31,
      "L": 62,
      "sourceNodes": 2175,
      "fullStates": 967776,
      "negativeStates": 966735,
      "potentialEntries": 2048,
      "certBytes": 12666628,
      "solveMs": 1188,
      "certificateMs": 1265,
      "verifyMs": 3014
    }
  ],
  "fiveRow": {
    "L": 5,
    "words": [
      "000000000000000",
      "010000000000000",
      "100000000000000",
      "000000000000001",
      "100000000000001"
    ],
    "negativeStates": 39,
    "fullStates": 48,
    "bytes": 525
  },
  "elapsedMs": 29610
}
Run: node check_nx01_sparse_cut_potential.js
*/
function study(){
 const assert=(x,m="assertion")=>{if(!x)throw Error(m)};
 const now=()=>Date.now();
 function validate(G,k){assert(Array.isArray(G)&&G.length>=3&&Number.isInteger(k)&&k>0&&k<G.length-1&&Array.isArray(G[0])&&G[0].length===1);for(let s=0;s<G.length;s++){assert(Array.isArray(G[s])&&G[s].length>0);for(const v of G[s])assert(s===G.length-1?[-1,0,1].includes(v):Array.isArray(v)&&v.length===2&&v.every(j=>Number.isInteger(j)&&j>=-1&&j<G[s+1].length));}}
 function pre(G,k){let a=new Map([[0,""]]);for(let s=0;s<k;s++){let b=new Map();for(const [v,w] of a)for(let x=0;x<2;x++){let u=G[s][v][x];if(u>=0&&!b.has(u))b.set(u,w+x)}a=b}return a}
 function follow(G,w){let v=0;for(let s=0;s<w.length;s++){v=G[s][v][+w[s]];if(v<0)return -1}return G.at(-1)[v]}
 function solve(G,k){
  validate(G,k);let pref=pre(G,k),V=[...pref.keys()].sort((a,b)=>a-b),n=V.length, memo=G.map(()=>new Map()),A=Array.from({length:2*n},()=>[]);
  function word(s,t){let key=t.join(",");if(memo[s].has(key))return memo[s].get(key);let w=null;if(s===G.length-1){let z=t.map(i=>G[s][i]);if(z.every(x=>x>=0)&&z[0]!==z[1]&&(z.length===2||z[0]===z[2]))w=""}
   else for(let x=0;x<2;x++){let u=t.map(i=>G[s][i][x]);if(u.some(y=>y<0))continue;let z=word(s+1,u);if(z!==null){w=x+z;break}}memo[s].set(key,w);return w}
  function edge(i,j,p,t,w){let e={c:t.length,t,w};for(let x=0;x<2;x++){let a=2*i+x,b=2*j+(x^p);A[a].push([b,e]);A[b].push([a,e])}}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let t=[V[i],V[j]],w=word(k,t);if(w!==null)edge(i,j,1,t,w);for(let h=0;h<n;h++)if(h!==i&&h!==j){t=[V[i],V[h],V[j]];w=word(k,t);if(w!==null){edge(i,j,0,t,w);break}}}
  let L=Infinity,best=[],dist=[];
  for(let i=0;i<n;i++){let D=Array(2*n).fill(Infinity),done=Array(2*n).fill(false),pred=[];D[2*i]=0;
   for(let step=0;step<2*n;step++){let u=-1;for(let v=0;v<2*n;v++)if(!done[v]&&(u<0||D[v]<D[u]))u=v;if(u<0||!Number.isFinite(D[u]))break;done[u]=true;for(const [v,e] of A[u])if(D[u]+e.c<D[v]){D[v]=D[u]+e.c;pred[v]=[u,e]}}
   dist.push(D);if(D[2*i+1]<L){L=D[2*i+1];best=[];for(let u=2*i+1;u!==2*i;){let [v,e]=pred[u];best.push(e);u=v}}}
  let words=[...new Set(best.flatMap(e=>e.t.map(v=>pref.get(v)+e.w)))];
  return {L:Number.isFinite(L)?L:null,words,V,dist,fullStates:memo.reduce((z,m)=>z+m.size,0)};
 }
 function build(G,k,s){
  const n=s.V.length,B=s.L===null?6*n+1:s.L, P=s.dist.map(d=>d.map(x=>Math.min(x,B))), neg=G.map(()=>new Set());
  function add(z,t){let key=t.join(",");if(neg[z].has(key))return;neg[z].add(key);if(z<G.length-1)for(let b=0;b<2;b++){let u=t.map(i=>G[z][i][b]);if(u.every(v=>v>=0))add(z+1,u)}}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let p=0;p<2;p++){
   let c=p?2:3,bad=P.some(d=>[0,1].some(b=>Math.abs(d[2*i+b]-d[2*j+(b^p)])>c));
   if(!bad)continue;if(p)add(k,[s.V[i],s.V[j]]);else for(let h=0;h<n;h++)if(h!==i&&h!==j)add(k,[s.V[i],s.V[h],s.V[j]]);
  }
  return {words:s.words,P,N:neg.map(z=>[...z].sort())};
 }
 // Independent checker: no call to solve/build, no shortest paths or positive tuple reachability.
 function verify(G,k,L,c){
  try{
   validate(G,k);assert(c&&Array.isArray(c.words)&&Array.isArray(c.P)&&Array.isArray(c.N));
   let V=[0];for(let s=0;s<k;s++){let Q=new Set();for(let i of V)for(let j of G[s][i])if(j>=0)Q.add(j);V=[...Q].sort((a,b)=>a-b)}
   let n=V.length,B=L===null?6*n+1:L;assert(L===null||(Number.isSafeInteger(L)&&L>=1&&L<=6*n));assert(c.P.length===n&&c.N.length===G.length);
   for(let i=0;i<n;i++){let d=c.P[i];assert(Array.isArray(d)&&d.length===2*n&&d.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=B));assert(d[2*i]===0&&d[2*i+1]===B)}
   let N=c.N.map((a,s)=>{assert(Array.isArray(a)&&(s>=k||a.length===0));let z=new Set();for(let key of a){assert(typeof key==="string"&&/^(0|[1-9][0-9]*),(0|[1-9][0-9]*)(,(0|[1-9][0-9]*))?$/.test(key)&&!z.has(key));let t=key.split(",").map(Number);assert(t.every(i=>Number.isSafeInteger(i)&&i<G[s].length));z.add(key)}return z});
   for(let s=k;s<G.length;s++)for(let key of N[s]){let t=key.split(",").map(Number);if(s===G.length-1){let z=t.map(i=>G[s][i]);assert(z.some(x=>x<0)||z[0]===z[1]||(z.length===3&&z[0]!==z[2]))}
    else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.every(v=>v>=0))assert(N[s+1].has(u.join(",")))}}
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    let bad2=false,bad3=false;for(let r=0;r<n;r++){let d=c.P[r];for(let b=0;b<2;b++){if(Math.abs(d[2*i+b]-d[2*j+(b^1)])>2)bad2=true;if(Math.abs(d[2*i+b]-d[2*j+b])>3)bad3=true}}
    if(bad2)assert(N[k].has(V[i]+","+V[j]));if(bad3)for(let h=0;h<n;h++)if(h!==i&&h!==j)assert(N[k].has(V[i]+","+V[h]+","+V[j]));
   }
   if(L===null){assert(c.words.length===0);return true}
   assert(c.words.length===L&&new Set(c.words).size===L);let rows=[];
   for(let w of c.words){assert(typeof w==="string"&&w.length===G.length-1&&/^[01]+$/.test(w));let q=0;for(let s=0;s<w.length;s++){q=G[s][q][w.charCodeAt(s)-48];assert(q>=0)}let b=G.at(-1)[q];assert(b===0||b===1);rows.push([w.slice(0,k),w.slice(k),b])}
   let pref=[...new Set(rows.map(x=>x[0]))],adj=new Map(pref.map(x=>[x,[]]));for(let a of rows)for(let b of rows)if(a[1]===b[1]&&a[2]!==b[2])adj.get(a[0]).push(b[0]);
   let C=new Map(),bad=false;for(let a of pref)if(!C.has(a)){C.set(a,0);let Q=[a];for(let i of Q)for(let j of adj.get(i)){if(!C.has(j)){C.set(j,C.get(i)^1);Q.push(j)}else if(C.get(j)===C.get(i))bad=true}}
   assert(bad);return true;
  }catch{return false}
 }
 // Independently enumerate literal source rows; signed graph shortest odd closed walk.
 function literal(G,k){let R=[];for(let a=0;a<2**(G.length-1);a++){let w=a.toString(2).padStart(G.length-1,"0"),q=follow(G,w);if(q>=0)R.push([w.slice(0,k),w.slice(k),q])}
  let n=R.length,A=Array.from({length:2*n},()=>[]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let x=R[i],y=R[j],p=x[0]===y[0]?0:x[1]===y[1]&&x[2]!==y[2]?1:-1;if(p>=0)for(let b=0;b<2;b++){let u=2*i+b,v=2*j+(b^p);A[u].push(v);A[v].push(u)}}
  let L=Infinity;for(let i=0;i<n;i++){let Q=[2*i],d=Array(2*n).fill(-1);d[2*i]=0;for(let u of Q)for(let v of A[u])if(d[v]<0){d[v]=d[u]+1;Q.push(v)}if(d[2*i+1]>=0)L=Math.min(L,d[2*i+1])}return Number.isFinite(L)?L:null;
 }
 function matrix(T,pad=0){let n=T.length,k=Math.max(1,Math.ceil(Math.log2(n))),l=Math.max(1,Math.ceil(Math.log2(T[0].length))),G=[];for(let s=0;s<k;s++)G.push(Array.from({length:2**s},(_,i)=>[2*i,2*i+1]));for(let t=0;t<pad;t++)G.push(Array.from({length:2**k},(_,i)=>[i,i]));for(let s=0;s<l;s++)G.push(Array.from({length:2**(k+s)},(_,i)=>[2*i,2*i+1]));let a=[];for(let i=0;i<2**k;i++)for(let j=0;j<2**l;j++)a.push(T[i]?.[j]??-1);G.push(a);return [G,k+pad]}
 function subsetOracle(T){let rows=[];for(let i=0;i<T.length;i++)for(let j=0;j<T[i].length;j++)if(T[i][j]>=0)rows.push([i,j,T[i][j]]);
  function sat(R){for(let e=0;e<2**T.length;e++){let S=new Map(),ok=true;for(let [i,j,q] of R){let a=(e>>i&1)+":"+j;if(S.has(a)&&S.get(a)!==q){ok=false;break}S.set(a,q)}if(ok)return true}return false}
  if(sat(rows))return null;let best=rows.length;for(let mask=0;mask<2**rows.length;mask++){let R=rows.filter((_,i)=>mask>>i&1);if(R.length<best&&!sat(R))best=R.length}return best;
 }
 let stats={tables:0,randomUnique:0,sat:0,unsat:0,mutations:0,negRecords:0,producerTupleStates:0,bytes:0,solveMs:0,certificateMs:0,verifyMs:0,oracleMs:0,structural:[]},start=now();
 function test(G,k,expected,mut=true){let a=now(),s=solve(G,k);stats.solveMs+=now()-a;assert(s.L===expected,"oracle disagreement "+JSON.stringify({k,G,expected,actual:s.L}));a=now();let c=build(G,k,s);stats.certificateMs+=now()-a;a=now();assert(verify(G,k,s.L,c),"verify");stats.verifyMs+=now()-a;stats[s.L===null?"sat":"unsat"]++;stats.negRecords+=c.N.reduce((z,a)=>z+a.length,0);stats.producerTupleStates+=s.fullStates;stats.bytes+=JSON.stringify(c).length;
  if(mut){let reject=(g,l,m)=>{assert(!verify(g,k,l,m),"accepted mutation");stats.mutations++};
   if(s.V.length){let P=c.P.map(x=>x.slice());P[0][0]=1;reject(G,s.L,{...c,P})}
   let j=c.N.findIndex(x=>x.length);if(j>=0){let N=c.N.map(x=>x.slice());N[j].shift();reject(G,s.L,{...c,N})}
   if(s.L!==null){reject(G,s.L,{...c,words:c.words.slice(1)});reject(G,s.L+1,c);let H=G.map((x,i)=>i===G.length-1?x.map(y=>y<0?-1:0):x);reject(H,s.L,c)}
  }return {s,c};
 }
 // Full previous 3x3 relation universe: independent direct encoder + subset enumeration.
 for(let z=0;z<3**9;z++){let x=z,T=Array.from({length:3},()=>Array(3));for(let i=0;i<3;i++)for(let j=0;j<3;j++){T[i][j]=x%3-1;x=Math.floor(x/3)}let a=now(),L=subsetOracle(T);stats.oracleMs+=now()-a;let [G,k]=matrix(T);test(G,k,L);stats.tables++}
 // Fresh deterministic high-bit PRNG; de-duplicate exact serialized sources including cut.
 let seed=0x94cf1237;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 let seen=new Set();for(let t=0;t<640;t++){let d=4+rng(4),W=[1,...Array.from({length:d},()=>2+rng(5))],G=W.map((n,s)=>Array.from({length:n},()=>s===d?rng(3)-1:[rng(W[s+1]+1)-1,rng(W[s+1]+1)-1])),k=1+rng(d-1),key=JSON.stringify([G,k]);if(seen.has(key))continue;seen.add(key);let a=now(),L=literal(G,k);stats.oracleMs+=now()-a;test(G,k,L);stats.randomUnique++}
 // Long odd cycle: each column supplies exactly one negative pair, optimum 2n.
 for(let n of [3,5,9,17,31]){let T=Array.from({length:n},()=>Array(n).fill(-1));for(let i=0;i<n;i++){T[i][i]=0;T[(i+1)%n][i]=1}let [G,k]=matrix(T,4),a=now(),s=solve(G,k),solveMs=now()-a;a=now();let c=build(G,k,s),certificateMs=now()-a;a=now();assert(s.L===2*n&&verify(G,k,s.L,c));let verifyMs=now()-a;stats.structural.push({n,L:s.L,sourceNodes:G.reduce((z,x)=>z+x.length,0),fullStates:s.fullStates,negativeStates:c.N.reduce((z,x)=>z+x.length,0),potentialEntries:c.P.flat().length,certBytes:JSON.stringify(c).length,solveMs,certificateMs,verifyMs})}
 // Five rows, common future with a triple, demonstrates 5 not 6.
 const [G,k]=matrix([[0,0],[1,-1],[0,1]],12);let {s,c}=test(G,k,5);stats.fiveRow={L:s.L,words:s.words,negativeStates:c.N.reduce((z,x)=>z+x.length,0),fullStates:s.fullStates,bytes:JSON.stringify(c).length};
 stats.elapsedMs=now()-start;return stats;
}
console.log(JSON.stringify(study(),null,2));
