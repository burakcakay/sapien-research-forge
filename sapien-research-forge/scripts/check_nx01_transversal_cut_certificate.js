/*
NX-01 P3/G0 | 2026-12-10 | parent cd25b03e8ce73adf0880fd338ec5a0aa55161943; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
ANALYTIC_PROOF_CANDIDATE + FINITE, not formal. Scope as parent: deterministic layered partial binary DAG, Boolean output, fixed single cut, two memory symbols, unbounded other stages. Inherits the weighted signed graph characterization from 05eaa3d5, checked here with independently enumerated literal row graph.
New certificate: signed supergraph E of all true weighted edges (negative pair cost 2, positive triple cost 3). An absent pair requires source-bound negative synchronized closure. An absent triple-edge requires closure only for intermediate h in the intersection of the two negative-pair neighbor sets in E: any actual (x,1-x,x) triple entails both opposite pairs, so all other h are excluded by certified absent pairs. Extra graph edges are allowed for LOWER bound; upper bound is separately checked from actual source words. Root set S and bit labels C certify that the subgraph E-S is balanced (every retained edge has parity C[u] xor C[v]). Every negative closed walk decomposes into simple cycles, including length-two parallel-edge cycles; one is negative and must intersect S. Thus min negative walk weight equals min_{i in S} distance((i,0),(i,1)) in the signed double cover, infinity for empty S. For each i in S provide clipped distance potential P_i with P_i(i,0)=0, P_i(i,1)=B and |P_i(u)-P_i(v)|<=edge weight. Telescoping gives lower bound B; completeness for exact graph follows from clipped shortest distances. Infinity via B=6n+1 as in parent (or empty S). A balanced complement is certified, not assumed; deleting all roots or skipping an actual pair/triple cannot pass except if certificate still valid. Root choice heuristic: span-forest labels then greedy cover of parity-violating edges; no minimum transversal claim. All-root version uses exactly same source envelope and receiver, with S=V, for a controlled ablation. It is NOT the strongest classical baseline, and not the previous full negative-closure receiver byte format.
Costs: potential storage 2n|S| vs 2n^2 integer entries, plus n labels, graph and source negative closure. Dense Dijkstra per root O(n^2), potential checking O(|S| |E|). Candidate triples at most sum_h choose(deg_pair(h),2), rather than n choose 2 times (n-2); worst case still cubic. Actual implementation loops over all unordered pairs and scans neighbor intersections; no sparse implementation complexity claim. Synchronized closures still O(sum W_s^3), witness strings incur depth; no worst-case total storage improvement. All-negative clique requires n-2 deletions, so near-quadratic potential size remains. A pair graph with extra edges may increase costs or lose precision but cannot make lower bound unsound. No general speedup or proof-assistant status. Prior and current panels synthetic; exact source+cut dedup not graph isomorphism. V8 Date.now, coarse timing, one run. No energy, peak physical RAM, dependency security, external LRAT/Lean/CakePB/Olivia/Corsa execution. G0 OPEN, G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL. Literature: Harary/Kabell 1981 https://www.cambridge.org/core/journals/proceedings-of-the-edinburgh-mathematical-society/article/counting-balanced-signed-graphs-using-marked-graphs/4FC857BB402340C68D4694FC2D046231 ; Kawarabayashi/Reed 2010 doi:10.1137/1.9781611973075.31 (ordinary odd cycle transversal). Classical balance and shortest-path facts; no priority claim.
NEXT: certify backward residual quotient and compare against strong sparse product/odd-cycle algorithms with same source guarantees; test non-synthetic workload and external formal receiver. No merge.
Actual V8 output:
{
  "tables": 19683,
  "random": 512,
  "sat": 16925,
  "unsat": 3270,
  "mutations": 33049,
  "roots": 3872,
  "allRoots": 79616,
  "bytes": 6149503,
  "allBytes": 8027102,
  "tripleTests": 18272,
  "denseCandidates": 236676,
  "produceMs": 1846,
  "allExtraMs": 352,
  "verifyMs": 1734,
  "allVerifyMs": 1834,
  "oracleMs": 615,
  "stress": [
    {
      "family": "odd cycle",
      "n": 4,
      "L": 6,
      "roots": 1,
      "allRoots": 4,
      "bytes": 461,
      "allBytes": 521,
      "tripleTests": 3,
      "denseCandidates": 12,
      "tuples": 55,
      "negativeRecords": 42,
      "produceMs": 1,
      "allExtraMs": 0,
      "verifyMs": 0,
      "allVerifyMs": 0
    },
    {
      "family": "odd cycle",
      "n": 8,
      "L": 10,
      "roots": 1,
      "allRoots": 8,
      "bytes": 3531,
      "allBytes": 3856,
      "tripleTests": 5,
      "denseCandidates": 168,
      "tuples": 455,
      "negativeRecords": 420,
      "produceMs": 1,
      "allExtraMs": 0,
      "verifyMs": 1,
      "allVerifyMs": 1
    },
    {
      "family": "odd cycle",
      "n": 16,
      "L": 18,
      "roots": 1,
      "allRoots": 16,
      "bytes": 33058,
      "allBytes": 34485,
      "tripleTests": 9,
      "denseCandidates": 1680,
      "tuples": 3824,
      "negativeRecords": 3720,
      "produceMs": 7,
      "allExtraMs": 0,
      "verifyMs": 8,
      "allVerifyMs": 9
    },
    {
      "family": "odd cycle",
      "n": 32,
      "L": 34,
      "roots": 1,
      "allRoots": 32,
      "bytes": 300704,
      "allBytes": 306643,
      "tripleTests": 17,
      "denseCandidates": 14880,
      "tuples": 31589,
      "negativeRecords": 31248,
      "produceMs": 63,
      "allExtraMs": 2,
      "verifyMs": 76,
      "allVerifyMs": 72
    },
    {
      "family": "odd cycle",
      "n": 32,
      "L": 62,
      "roots": 1,
      "allRoots": 32,
      "bytes": 304663,
      "allBytes": 310489,
      "tripleTests": 31,
      "denseCandidates": 14880,
      "tuples": 32289,
      "negativeRecords": 31248,
      "produceMs": 55,
      "allExtraMs": 5,
      "verifyMs": 75,
      "allVerifyMs": 73
    },
    {
      "family": "complete conflict graph",
      "n": 4,
      "L": 6,
      "roots": 1,
      "allRoots": 4,
      "bytes": 461,
      "allBytes": 521,
      "tripleTests": 3,
      "denseCandidates": 12,
      "tuples": 55,
      "negativeRecords": 42,
      "produceMs": 0,
      "allExtraMs": 0,
      "verifyMs": 0,
      "allVerifyMs": 1
    },
    {
      "family": "complete conflict graph",
      "n": 8,
      "L": 6,
      "roots": 4,
      "allRoots": 8,
      "bytes": 22794,
      "allBytes": 22938,
      "tripleTests": 60,
      "denseCandidates": 168,
      "tuples": 2520,
      "negativeRecords": 2263,
      "produceMs": 4,
      "allExtraMs": 0,
      "verifyMs": 5,
      "allVerifyMs": 5
    },
    {
      "family": "complete conflict graph",
      "n": 16,
      "L": 6,
      "roots": 7,
      "allRoots": 16,
      "bytes": 509003,
      "allBytes": 509621,
      "tripleTests": 252,
      "denseCandidates": 1680,
      "tuples": 44096,
      "negativeRecords": 42672,
      "produceMs": 85,
      "allExtraMs": 0,
      "verifyMs": 111,
      "allVerifyMs": 111
    },
    {
      "family": "complete conflict graph",
      "n": 16,
      "L": 6,
      "roots": 13,
      "allRoots": 16,
      "bytes": 4979848,
      "allBytes": 4980054,
      "tripleTests": 1365,
      "denseCandidates": 1680,
      "tuples": 363325,
      "negativeRecords": 351900,
      "produceMs": 934,
      "allExtraMs": 0,
      "verifyMs": 1184,
      "allVerifyMs": 1216
    }
  ],
  "elapsedMs": 13480
}
Run: node check_nx01_transversal_cut_certificate.js
*/
function study(){
 const ok=(b,m="assert")=>{if(!b)throw Error(m)}, clock=()=>Date.now();
 function validate(G,k){ok(Array.isArray(G)&&G.length>=3&&Number.isInteger(k)&&k>0&&k<G.length-1&&G[0].length===1);G.forEach((a,s)=>{ok(Array.isArray(a)&&a.length>0);a.forEach(v=>ok(s===G.length-1?[-1,0,1].includes(v):Array.isArray(v)&&v.length===2&&v.every(j=>Number.isInteger(j)&&j>=-1&&j<G[s+1].length)))})}
 function pre(G,k){let M=new Map([[0,""]]);for(let s=0;s<k;s++){let N=new Map;for(let [v,w] of M)for(let a=0;a<2;a++){let j=G[s][v][a];if(j>=0&&!N.has(j))N.set(j,w+a)}M=N}return M}
 const key=(i,j,p)=>`${i},${j},${p}`, negpat=z=>z.every(x=>x>=0)&&z[0]!==z[1]&&(z.length===2||z[0]===z[2]);
 function solve(G,k){
  validate(G,k);let M=pre(G,k),V=[...M.keys()].sort((a,b)=>a-b),n=V.length, E=[],pair=Array.from({length:n},()=>new Set),memo=G.map(()=>new Map),N=G.map(()=>new Set),tested=0;
  function wit(s,t){let id=t.join(",");if(memo[s].has(id))return memo[s].get(id);let w=null;if(s===G.length-1){if(negpat(t.map(i=>G[s][i])))w=""}else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.some(x=>x<0))continue;let z=wit(s+1,u);if(z!==null){w=a+z;break}}memo[s].set(id,w);return w}
  function absence(s,t){let id=t.join(",");if(N[s].has(id))return;N[s].add(id);if(s<G.length-1)for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.every(x=>x>=0))absence(s+1,u)}}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let t=[V[i],V[j]],w=wit(k,t);if(w!==null){pair[i].add(j);pair[j].add(i);E.push({i,j,p:1,t,w})}else absence(k,t)}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let cand=[...pair[i]].filter(h=>pair[j].has(h)),found=false;for(let h of cand){tested++;let t=[V[i],V[h],V[j]],w=wit(k,t);if(w!==null){E.push({i,j,p:0,t,w});found=true;break}}if(!found)for(let h of cand)absence(k,[V[i],V[h],V[j]])}
  let adj=Array.from({length:n},()=>[]),H=Array.from({length:2*n},()=>[]);for(let e of E){adj[e.i].push([e.j,e.p]);adj[e.j].push([e.i,e.p]);for(let b=0;b<2;b++){let x=2*e.i+b,y=2*e.j+(b^e.p);H[x].push([y,e]);H[y].push([x,e])}}
  // spanning forest labels, then greedily cover violating edges. No optimal transversal claim.
  let C=Array(n).fill(-1);for(let i=0;i<n;i++)if(C[i]<0){C[i]=0;let Q=[i];for(let u of Q)for(let [v,p] of adj[u])if(C[v]<0){C[v]=C[u]^p;Q.push(v)}}
  let bad=E.filter(e=>(C[e.i]^C[e.j])!==e.p),S=[];while(bad.length){let deg=Array(n).fill(0);for(let e of bad){deg[e.i]++;deg[e.j]++}let u=deg.indexOf(Math.max(...deg));S.push(u);bad=bad.filter(e=>e.i!==u&&e.j!==u)}
  S.sort((a,b)=>a-b);
  function dist(i){let D=Array(2*n).fill(Infinity),done=Array(2*n).fill(false),pred=[];D[2*i]=0;for(let q=0;q<2*n;q++){let u=-1;for(let v=0;v<2*n;v++)if(!done[v]&&(u<0||D[v]<D[u]))u=v;if(u<0||!Number.isFinite(D[u]))break;done[u]=true;for(let [v,e] of H[u])if(D[u]+e.t.length<D[v]){D[v]=D[u]+e.t.length;pred[v]=[u,e]}}return {D,pred}}
  let L=Infinity,words=[],dists=new Map;for(let i of S){let {D,pred}=dist(i);dists.set(i,D);if(D[2*i+1]<L){L=D[2*i+1];let W=[];for(let u=2*i+1;u!==2*i;){let [v,e]=pred[u];W.push(...e.t.map(q=>M.get(q)+e.w));u=v}words=[...new Set(W)]}}
  L=Number.isFinite(L)?L:null;let B=L??(6*n+1),base={E:E.map(e=>[e.i,e.j,e.p]),N:N.map(x=>[...x].sort()),words};
  let c={...base,C,S,P:S.map(i=>dists.get(i).map(d=>Math.min(d,B)))};
  return {L,c,all:()=>({...base,C,S:V.map((_,i)=>i),P:V.map((_,i)=>(dists.get(i)??dist(i).D).map(d=>Math.min(d,B)))}),n,tested,denseCandidates:n*(n-1)*(n-2)/2,tuples:memo.reduce((a,b)=>a+b.size,0)}
 }
 function verify(G,k,L,c){
  try{validate(G,k);let V=[0];for(let s=0;s<k;s++){let Z=new Set;for(let i of V)for(let j of G[s][i])if(j>=0)Z.add(j);V=[...Z].sort((a,b)=>a-b)}let n=V.length,B=L??(6*n+1);ok(L===null||Number.isSafeInteger(L)&&L>=1&&L<=6*n);ok(c&&Array.isArray(c.E)&&Array.isArray(c.C)&&Array.isArray(c.S)&&Array.isArray(c.P)&&Array.isArray(c.N)&&Array.isArray(c.words));ok(c.C.length===n&&c.C.every(x=>x===0||x===1));let S=new Set(c.S);ok(S.size===c.S.length&&c.S.every(x=>Number.isInteger(x)&&x>=0&&x<n)&&c.P.length===S.size);
   let edges=new Set,pair=Array.from({length:n},()=>new Set);for(let e of c.E){ok(Array.isArray(e)&&e.length===3);let [i,j,p]=e;ok(Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<j&&j<n&&(p===0||p===1));let id=key(i,j,p);ok(!edges.has(id));edges.add(id);if(p){pair[i].add(j);pair[j].add(i)}if(!S.has(i)&&!S.has(j))ok((c.C[i]^c.C[j])===p)}
   ok(c.N.length===G.length);let N=c.N.map((a,s)=>{ok(Array.isArray(a)&&(s>=k||a.length===0));let Z=new Set;for(let id of a){ok(typeof id==="string"&&/^(0|[1-9]\d*),(0|[1-9]\d*)(,(0|[1-9]\d*))?$/.test(id)&&!Z.has(id));ok(id.split(",").map(Number).every(i=>Number.isSafeInteger(i)&&i<G[s].length));Z.add(id)}return Z});
   for(let s=k;s<G.length;s++)for(let id of N[s]){let t=id.split(",").map(Number);if(s===G.length-1)ok(!negpat(t.map(i=>G[s][i])));else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.every(x=>x>=0))ok(N[s+1].has(u.join(",")))}}
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(!edges.has(key(i,j,1)))ok(N[k].has(`${V[i]},${V[j]}`));if(!edges.has(key(i,j,0)))for(let h of pair[i])if(pair[j].has(h))ok(N[k].has(`${V[i]},${V[h]},${V[j]}`))}
   for(let a=0;a<c.S.length;a++){let i=c.S[a],P=c.P[a];ok(Array.isArray(P)&&P.length===2*n&&P.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=B)&&P[2*i]===0&&P[2*i+1]===B);for(let [u,v,p] of c.E)for(let b=0;b<2;b++)ok(Math.abs(P[2*u+b]-P[2*v+(b^p)])<=(p?2:3))}
   if(L===null){ok(c.words.length===0);return true}ok(c.words.length===L&&new Set(c.words).size===L);let R=[];for(let w of c.words){ok(typeof w==="string"&&w.length===G.length-1&&/^[01]+$/.test(w));let v=0;for(let s=0;s<w.length;s++){v=G[s][v][+w[s]];ok(v>=0)}let q=G.at(-1)[v];ok(q>=0);R.push([w.slice(0,k),w.slice(k),q])}
   let adj=new Map(R.map(x=>[x[0],[]]));for(let a of R)for(let b of R)if(a[1]===b[1]&&a[2]!==b[2])adj.get(a[0]).push(b[0]);let C=new Map,bad=false;for(let u of adj.keys())if(!C.has(u)){C.set(u,0);let Q=[u];for(let x of Q)for(let y of adj.get(x))if(!C.has(y)){C.set(y,C.get(x)^1);Q.push(y)}else if(C.get(y)===C.get(x))bad=true}ok(bad);return true;
  }catch{return false}
 }
 function matrix(T){let k=Math.max(1,Math.ceil(Math.log2(T.length))),l=Math.max(1,Math.ceil(Math.log2(T[0].length))),G=[];for(let s=0;s<k+l;s++)G.push(Array.from({length:2**s},(_,i)=>[2*i,2*i+1]));G.push(Array.from({length:2**(k+l)},(_,i)=>T[i>>l]?.[i%(2**l)]??-1));return [G,k]}
 // independent literal row signed graph, BFS, no cut quotient/weighted graph/transversal.
 function literal(G,k){let R=[];for(let i=0;i<2**(G.length-1);i++){let w=i.toString(2).padStart(G.length-1,"0"),v=0;for(let s=0;s<w.length&&v>=0;s++)v=G[s][v][+w[s]];if(v>=0&&G.at(-1)[v]>=0)R.push([w.slice(0,k),w.slice(k),G.at(-1)[v]])}let n=R.length,A=Array.from({length:2*n},()=>[]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let a=R[i],b=R[j],p=a[0]===b[0]?0:a[1]===b[1]&&a[2]!==b[2]?1:-1;if(p>=0)for(let z=0;z<2;z++){let u=2*i+z,v=2*j+(z^p);A[u].push(v);A[v].push(u)}}let L=Infinity;for(let i=0;i<n;i++){let Q=[2*i],D=Array(2*n).fill(-1);D[2*i]=0;for(let u of Q)for(let v of A[u])if(D[v]<0){D[v]=D[u]+1;Q.push(v)}if(D[2*i+1]>=0)L=Math.min(L,D[2*i+1])}return Number.isFinite(L)?L:null}
 let stats={tables:0,random:0,sat:0,unsat:0,mutations:0,roots:0,allRoots:0,bytes:0,allBytes:0,tripleTests:0,denseCandidates:0,produceMs:0,allExtraMs:0,verifyMs:0,allVerifyMs:0,oracleMs:0,stress:[]},start=clock();
 function test(G,k,expected,mut=true,acc=true){let t=clock(),s=solve(G,k),produceMs=clock()-t;ok(s.L===expected,"literal mismatch "+JSON.stringify({G,k,expected,L:s.L}));t=clock();let all=s.all(),allExtraMs=clock()-t;t=clock();ok(verify(G,k,s.L,s.c),"new verify");let verifyMs=clock()-t;t=clock();ok(verify(G,k,s.L,all),"all verify");let allVerifyMs=clock()-t;let r={n:s.n,L:s.L,roots:s.c.S.length,allRoots:s.n,bytes:JSON.stringify(s.c).length,allBytes:JSON.stringify(all).length,tripleTests:s.tested,denseCandidates:s.denseCandidates,tuples:s.tuples,negativeRecords:s.c.N.reduce((z,a)=>z+a.length,0),produceMs,allExtraMs,verifyMs,allVerifyMs};if(acc){stats[s.L===null?"sat":"unsat"]++;for(let f of ["roots","allRoots","bytes","allBytes","tripleTests","denseCandidates","produceMs","allExtraMs","verifyMs","allVerifyMs"])stats[f]+=r[f]}
  if(mut){let reject=(L,c)=>{ok(!verify(G,k,L,c),"accepted mutant");stats.mutations++};if(s.c.S.length){reject(s.L,{...s.c,S:[],P:[]});let P=s.c.P.map(x=>x.slice());P[0][2*s.c.S[0]]=1;reject(s.L,{...s.c,P})}let j=s.c.N.findIndex(x=>x.length);if(j>=0){let N=s.c.N.map(x=>x.slice());N[j].shift(); // only count if specifically remove a required root or successor
   let required=false;for(let id of s.c.N[j]){let A=s.c.N.map(x=>x.slice());A[j]=A[j].filter(x=>x!==id);if(!verify(G,k,s.L,{...s.c,N:A})){required=true;stats.mutations++;break}}ok(required||s.c.N[j].length>0)}
   if(s.L!==null){reject(s.L,{...s.c,words:s.c.words.slice(1)});reject(s.L+1,s.c)}}
  return r}
 // full previous table universe, a new held-out seeded DAG panel; no claim of new independent problem families.
 for(let z=0;z<3**9;z++){let x=z,T=Array.from({length:3},()=>Array(3));for(let i=0;i<3;i++)for(let j=0;j<3;j++){T[i][j]=x%3-1;x=Math.floor(x/3)}let [G,k]=matrix(T),t=clock(),L=literal(G,k);stats.oracleMs+=clock()-t;test(G,k,L);stats.tables++}
 let seed=0x4da712f3;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}let seen=new Set;for(let a=0;a<512;a++){let d=4+rng(4),W=[1,...Array.from({length:d},()=>2+rng(5))],G=W.map((n,s)=>Array.from({length:n},()=>s===d?rng(3)-1:[rng(W[s+1]+1)-1,rng(W[s+1]+1)-1])),k=1+rng(d-1),id=JSON.stringify([G,k]);if(seen.has(id))continue;seen.add(id);let t=clock(),L=literal(G,k);stats.oracleMs+=clock()-t;test(G,k,L);stats.random++}
 for(let n of [3,5,9,17,31]){let T=Array.from({length:n},()=>Array(n).fill(-1));for(let i=0;i<n;i++){T[i][i]=0;T[(i+1)%n][i]=1}let [G,k]=matrix(T);stats.stress.push({family:"odd cycle",...test(G,k,2*n,false,false)})}
 // disjoint odd triangles need one selected vertex each; full graph all-negative has transversal n-2.
 for(let n of [3,6,9,15]){let T=Array.from({length:n},()=>Array(n*(n-1)/2).fill(-1)),j=0;for(let i=0;i<n;i++)for(let h=i+1;h<n;h++,j++){T[i][j]=0;T[h][j]=1}let [G,k]=matrix(T);stats.stress.push({family:"complete conflict graph",...test(G,k,6,false,false)})}
 stats.elapsedMs=clock()-start;return stats
}
console.log(JSON.stringify(study(),null,2));
