/*
NX-01 P3/G0 | 2026-12-10 | parent 2f58745ff56f2ec1c8a6d51cecbbff83e7477f4b, main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
ANALYTIC_PROOF_CANDIDATE + FINITE. A finite deterministic layered binary DAG defines a partial Boolean function of (prefix,suffix) at a fixed cut. Only one two-symbol memory bottleneck; unrestricted prefix encoder and suffix decoder. Source rows are full accepted words, not DAG nodes. Terminal -1 and missing transitions mean undefined. No claim for bounded memory at other cuts.

1. Collapse reachable prefixes to their cut nodes: any infeasible subset maps to an infeasible subset of no greater size (a feasible cut-node encoder would lift to the original); any infeasible collapsed subset lifts using one fixed reachable representative prefix per node, preserving cardinality and suffix labels. Therefore the exact minimum support is invariant, including infinity. This is a query-specific quotient, not lossless reconstruction of original prefixes.

2. Weighted signed graph on reachable cut nodes: odd edges of weight 2 between u,v iff some common suffix has opposite Boolean outputs; even edges of weight 3 between u,v iff some reachable cut node w and common suffix have labels (q(u),q(w),q(v))=(x,1-x,x). Self edges unnecessary. Edge witnesses contain two or three source rows. Minimum negative closed-walk weight equals exact minimum infeasible row count. Proof: any negative walk gives inconsistent encoder constraints (odd means unequal, even means equal via common opposite third row); union of witnesses has at most walk weight. Conversely, in predecessor row signed graph, a shortest negative simple cycle has no chord: a chord splits it into two cycles, one negative and shorter. Two successive equality edges give a chord, three successive inequality edges also give a chord (same suffix, alternating bits). A cycle only of inequalities or only equalities is balanced. Hence its maximal inequality runs are length 1 or 2 separated by single equality edges. Each run consumes exactly 2 or 3 distinct rows, and produces an odd/even edge respectively; total cost equals cycle length. Thus both inequalities hold. Pair-only graph with weight 2 is insufficient: rows (A,x,0),(B,x,1),(C,x,0),(A,y,0),(C,y,1) give exact 5 but pair-only 6.

3. Existence of pair/triple witness is synchronized product reachability in 2/3 copies of suffix DAG. Memoized Boolean states at most sum_s (|V_s|^2+|V_s|^3); initial triples O(n^3). Weighted graph has O(n^2) edges; all-root shortest paths on 2n signed lift via dense Dijkstra O(n^3), where n is reachable cut width. Thus Boolean decision/minimum computation polynomial in compact DAG size, independent of accepted word count. Actual implementation stores witness strings, incurring up to suffix depth extra factor; output at most O(n*d) words' bits, not counted as O(n) bytes. Independent receiver uses forward reachable tuple sets per initial tuple and Floyd-Warshall rather than producer recursion/Dijkstra; verifies actual witness rows in original source, then independent lower bound. This is recomputation not a succinct externally checked lower-bound proof; no LRAT/formal integration. For SAT/infinity receiver recomputes feasibility, not a separately portable coloring certificate.

Classical context: Witsenhausen 1976 doi:10.1109/TIT.1976.1055607; Harary/Kabell 1980 A simple algorithm to detect balance in signed graphs, https://deepblue.lib.umich.edu/bitstream/handle/2027.42/23150/0000075.pdf?sequence=1 . Synchronized finite-automata products and signed graph balance are known. No priority claim. Compare explicit row graph and brute encoder/minimal subset census only; no strongest-classical performance claim. G0 OPEN/G1 LOCKED; OMEGA-006 UNKNOWN; NX-01 PARTIAL. No external LRAT, Lean, CakePB, Olivia or Corsa, no actual hardware/real workload, peak RAM/energy/dependency audit NOT MEASURED. NEXT: source-bound local product closure + weighted potential proof with independent checked kernel; benchmark against explicit signature enumeration and optimized automata algorithms under equal assurance.
Actual V8 execution:
{
  "tables": 19683,
  "unsat": 3264,
  "sat": 16419,
  "subChecks": 23904,
  "mutations": 6528,
  "producerMs": 3002,
  "receiverMs": 4060,
  "oracleMs": 100,
  "productStates": 2270400,
  "randomDAGs": 512,
  "structural": [
    {
      "depth": 4,
      "sourceNodes": 31,
      "acceptedWords": "5",
      "productStates": 104,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 20,
      "produceMs": 0,
      "verifyMs": 0,
      "literal": {
        "L": 5,
        "rows": 5,
        "ms": 0
      }
    },
    {
      "depth": 6,
      "sourceNodes": 51,
      "acceptedWords": "20",
      "productStates": 161,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 30,
      "produceMs": 0,
      "verifyMs": 1,
      "literal": {
        "L": 5,
        "rows": 20,
        "ms": 0
      }
    },
    {
      "depth": 8,
      "sourceNodes": 71,
      "acceptedWords": "80",
      "productStates": 218,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 40,
      "produceMs": 1,
      "verifyMs": 0,
      "literal": {
        "L": 5,
        "rows": 80,
        "ms": 9
      }
    },
    {
      "depth": 10,
      "sourceNodes": 91,
      "acceptedWords": "320",
      "productStates": 275,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 50,
      "produceMs": 1,
      "verifyMs": 0,
      "literal": {
        "L": 5,
        "rows": 320,
        "ms": 242
      }
    },
    {
      "depth": 16,
      "sourceNodes": 151,
      "acceptedWords": "20480",
      "productStates": 446,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 80,
      "produceMs": 1,
      "verifyMs": 1,
      "literal": null
    },
    {
      "depth": 32,
      "sourceNodes": 311,
      "acceptedWords": "1342177280",
      "productStates": 902,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 160,
      "produceMs": 2,
      "verifyMs": 1,
      "literal": null
    },
    {
      "depth": 64,
      "sourceNodes": 631,
      "acceptedWords": "5764607523034234880",
      "productStates": 1814,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 320,
      "produceMs": 3,
      "verifyMs": 5,
      "literal": null
    },
    {
      "depth": 128,
      "sourceNodes": 1271,
      "acceptedWords": "106338239662793269832304564822427566080",
      "productStates": 3638,
      "graphEdges": 4,
      "witnessRows": 5,
      "witnessBits": 640,
      "produceMs": 7,
      "verifyMs": 8,
      "literal": null
    }
  ],
  "counterexample": {
    "pairOnly": 6,
    "exact": 5,
    "words": [
      "1000",
      "0100",
      "0000",
      "0001",
      "1001"
    ]
  },
  "totalMs": 8948
}
Run: node check_nx01_succinct_minimum_cut_source.js
*/
function study(){
 const ok=(x,m="assert")=>{if(!x)throw Error(m)};
 // G[s] array of nodes; nonterminal node = [next0,next1], -1 missing; terminal label -1/0/1.
 function validate(G,k){ok(Array.isArray(G)&&G.length>=3&&Number.isInteger(k)&&k>0&&k<G.length-1&&G[0].length===1);for(let s=0;s<G.length;s++){ok(Array.isArray(G[s])&&G[s].length>0);for(let v of G[s]){if(s===G.length-1)ok(v===-1||v===0||v===1);else ok(Array.isArray(v)&&v.length===2&&v.every(j=>Number.isInteger(j)&&j>=-1&&j<G[s+1].length));}}}
 function prefixes(G,k){let a=new Map([[0,""]]);for(let s=0;s<k;s++){let b=new Map();for(let [u,w] of a)for(let t=0;t<2;t++){let v=G[s][u][t];if(v>=0&&!b.has(v))b.set(v,w+t)}a=b}return a}
 function follow(G,w){let v=0;for(let s=0;s<w.length&&v>=0;s++)v=G[s][v][+w[s]];return v<0?-1:G.at(-1)[v]}
 function terminal(G,t){let a=t.map(v=>G.at(-1)[v]);return a.every(q=>q>=0)&&a[0]!==a[1]&&(a.length===2||a[0]===a[2])}
 function producer(G,k,even=true){
  validate(G,k);let pre=prefixes(G,k),V=[...pre.keys()],n=V.length,edges=Array.from({length:n},()=>[]),memo=Array.from({length:G.length},()=>new Map()),queries=0;
  function wit(s,t){let key=t.join(",");if(memo[s].has(key))return memo[s].get(key);queries++;let w=null;
   if(s===G.length-1){if(terminal(G,t))w=""}
   else for(let a=0;a<2;a++){let u=t.map(v=>G[s][v][a]);if(u.some(v=>v<0))continue;let z=wit(s+1,u);if(z!==null){w=a+z;break}}
   memo[s].set(key,w);return w
  }
  function add(i,j,p,w,t){edges[i].push({j,p,w,t,c:t.length});edges[j].push({j:i,p,w,t:t.slice().reverse(),c:t.length})}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   let t=[V[i],V[j]],w=wit(k,t);if(w!==null)add(i,j,1,w,t);
   if(even)for(let h=0;h<n;h++)if(h!==i&&h!==j){t=[V[i],V[h],V[j]];w=wit(k,t);if(w!==null){add(i,j,0,w,t);break}}
  }
  let L=Infinity,best=[];
  for(let i=0;i<n;i++){let d=Array(2*n).fill(Infinity),used=Array(2*n).fill(false),pred=[];d[2*i]=0;
   for(let r=0;r<2*n;r++){let u=-1;for(let v=0;v<2*n;v++)if(!used[v]&&(u<0||d[v]<d[u]))u=v;if(u<0||!Number.isFinite(d[u]))break;used[u]=true;
    for(let e of edges[u>>1]){let v=2*e.j+((u&1)^e.p);if(d[u]+e.c<d[v]){d[v]=d[u]+e.c;pred[v]=[u,e]}}
   }
   if(d[2*i+1]<L){L=d[2*i+1];best=[];for(let u=2*i+1;u!==2*i;){let [v,e]=pred[u];best.push(e);u=v}}
  }
  let words=[...new Set(best.flatMap(e=>e.t.map(v=>pre.get(v)+e.w)))];
  return {L,words,queries,n,edgeCount:edges.reduce((a,b)=>a+b.length,0)/2}
 }
 // Independent receiver: forward tuple products per initial tuple, Floyd-Warshall on lifted graph.
 function receiver(G,k,c){
  try{validate(G,k);ok(c&&Array.isArray(c.words));let states=new Set([0]);for(let s=0;s<k;s++){let a=new Set();for(let u of states)for(let v of G[s][u])if(v>=0)a.add(v);states=a}
   let V=[...states],n=V.length,m=2*n,D=Array.from({length:m},(_,i)=>Array.from({length:m},(_,j)=>i===j?0:Infinity));
   function exists(t){let S=new Map([[t.join(","),t]]);for(let s=k;s<G.length-1;s++){let T=new Map();for(let z of S.values())for(let a=0;a<2;a++){let w=z.map(v=>G[s][v][a]);if(w.every(v=>v>=0))T.set(w.join(","),w)}S=T}
    for(let z of S.values()){let x=z.map(v=>G.at(-1)[v]);if(x.every(q=>q>=0)&&x[0]!==x[1]&&(x.length===2||x[0]===x[2]))return true}return false}
   function link(i,j,p,w){for(let b=0;b<2;b++){D[2*i+b][2*j+(b^p)]=w;D[2*j+(b^p)][2*i+b]=w}}
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(exists([V[i],V[j]]))link(i,j,1,2);for(let h=0;h<n;h++)if(h!==i&&h!==j&&exists([V[i],V[h],V[j]])){link(i,j,0,3);break}}
   for(let h=0;h<m;h++)for(let i=0;i<m;i++)for(let j=0;j<m;j++)D[i][j]=Math.min(D[i][j],D[i][h]+D[h][j]);
   let L=Math.min(...V.map((_,i)=>D[2*i][2*i+1]));ok(c.L===L);
   if(L===Infinity){ok(c.words.length===0);return true}
   ok(c.words.length===L&&new Set(c.words).size===L);
   let R=c.words.map(w=>{ok(typeof w==="string"&&w.length===G.length-1&&/^[01]+$/.test(w));let q=follow(G,w);ok(q===0||q===1);return [w.slice(0,k),w.slice(k),q]});
   // Source witness infeasibility: ordinary conflict graph bipartiteness on actual prefixes.
   let A=[...new Set(R.map(r=>r[0]))],adj=new Map(A.map(a=>[a,[]]));for(let x of R)for(let y of R)if(x[1]===y[1]&&x[2]!==y[2])adj.get(x[0]).push(y[0]);
   let col=new Map(),bad=false;for(let a of A)if(!col.has(a)){col.set(a,0);let Q=[a];for(let u of Q)for(let v of adj.get(u)){if(!col.has(v)){col.set(v,col.get(u)^1);Q.push(v)}else if(col.get(v)===col.get(u))bad=true}}
   ok(bad);return true;
  }catch{return false}
 }
 // Full 4x4 table encoded with prefix/suffix padding; repeated edges merge equivalent prefixes.
 function matrix(T,p=2,s=2){ok(p>=2&&s>=2);let G=[[[0,1]],[[0,1],[2,3]]];for(let i=2;i<p;i++)G.push(Array.from({length:4},(_,j)=>[j,j]));G.push(Array.from({length:4},(_,j)=>[2*j,2*j+1]));G.push(Array.from({length:8},(_,j)=>[2*j,2*j+1]));for(let i=2;i<s;i++)G.push(Array.from({length:16},(_,j)=>[j,j]));G.push(T.slice());return G}
 function brute(T){for(let e=0;e<16;e++){let seen=new Map(),good=true;for(let i=0;i<16;i++)if(T[i]>=0){let k=((e>>(i>>2))&1)*4+(i&3);if(seen.has(k)&&seen.get(k)!==T[i]){good=false;break}seen.set(k,T[i])}if(good)return true}return false}
 // Literal full-row signed graph BFS: independent of cut-node contraction.
 function literal(G,k){let R=[];for(let w=0;w<2**(G.length-1);w++){let z=w.toString(2).padStart(G.length-1,"0"),q=follow(G,z);if(q>=0)R.push([z.slice(0,k),z.slice(k),q])}
  let n=R.length,A=Array.from({length:2*n},()=>[]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let x=R[i],y=R[j],p=x[0]===y[0]?0:x[1]===y[1]&&x[2]!==y[2]?1:-1;if(p>=0)for(let b=0;b<2;b++){A[2*i+b].push(2*j+(b^p));A[2*j+(b^p)].push(2*i+b)}}
  let L=Infinity;for(let i=0;i<n;i++){let Q=[2*i],d=Array(2*n).fill(-1);d[2*i]=0;for(let u of Q)for(let v of A[u])if(d[v]<0){d[v]=d[u]+1;Q.push(v)}if(d[2*i+1]>=0)L=Math.min(L,d[2*i+1])}return {L,rows:n}}
 let start=Date.now(),dp=new Uint8Array(3**9).fill(99),pow=Array.from({length:9},(_,i)=>3**i),stat={tables:0,unsat:0,sat:0,subChecks:0,mutations:0,producerMs:0,receiverMs:0,oracleMs:0,productStates:0,randomDAGs:0,structural:[]};
 for(let z=0;z<dp.length;z++){let t=z,T=Array(16).fill(-1),ids=[];for(let i=0;i<9;i++){let v=t%3;t=Math.floor(t/3);if(v){T[(Math.floor(i/3))*4+i%3]=v-1;ids.push([i,v])}}
  let G=matrix(T),a=Date.now(),c=producer(G,2);stat.producerMs+=Date.now()-a;a=Date.now();
  if(!brute(T)){dp[z]=ids.length;for(let [i,v] of ids){dp[z]=Math.min(dp[z],dp[z-v*pow[i]]);stat.subChecks++}}stat.oracleMs+=Date.now()-a;
  ok(c.L===(dp[z]===99?Infinity:dp[z]),"table "+z);a=Date.now();ok(receiver(G,2,c),"receiver "+z);stat.receiverMs+=Date.now()-a;stat.tables++;stat.productStates+=c.queries;
  if(Number.isFinite(c.L)){stat.unsat++;ok(!receiver(G,2,{...c,L:c.L+1}));ok(!receiver(G,2,{...c,words:c.words.slice(1)}));stat.mutations+=2}else stat.sat++;
 }
 let seed=123456789;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let r=0;r<512;r++){let widths=[1,2+rng(3),2+rng(3),2+rng(3),3+rng(3)],G=widths.map((n,s)=>Array.from({length:n},()=>s===4?rng(3)-1:[rng(widths[s+1]+1)-1,rng(widths[s+1]+1)-1]));let k=1+rng(3),c=producer(G,k);ok(c.L===literal(G,k).L&&receiver(G,k,c),"random "+r);stat.randomDAGs++}
 let T=Array(16).fill(-1);T[0]=0;T[1]=0;T[4]=1;T[8]=0;T[9]=1;
 let example=matrix(T),odd=producer(example,2,false),full=producer(example,2);ok(odd.L===6&&full.L===5);stat.counterexample={pairOnly:odd.L,exact:full.L,words:full.words};
 for(let d of [4,6,8,10,16,32,64,128]){let G=matrix(T,d/2,d/2),k=d/2,a=Date.now(),c=producer(G,k),produceMs=Date.now()-a;a=Date.now();ok(c.L===5&&receiver(G,k,c));let verifyMs=Date.now()-a,lit=null;if(d<=10){a=Date.now();lit=literal(G,k);lit.ms=Date.now()-a;ok(lit.L===5)}
  stat.structural.push({depth:d,sourceNodes:G.reduce((a,b)=>a+b.length,0),acceptedWords:(5n*(2n**BigInt(d-4))).toString(),productStates:c.queries,graphEdges:c.edgeCount,witnessRows:c.words.length,witnessBits:c.words.length*d,produceMs,verifyMs,literal:lit})}
 stat.totalMs=Date.now()-start;return stat
}
console.log(JSON.stringify(study(),null,2));
