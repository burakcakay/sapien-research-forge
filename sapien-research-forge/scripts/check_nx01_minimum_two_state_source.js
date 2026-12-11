/* NX-01 P3/G0 2026-12-10; parent 3aef4298a77fd4f5fe444c96bacad0a41850c6b7; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
ANALYTIC_PROOF_CANDIDATE + FINITE. Scope explicit finite functional partial table of (prefix,suffix,Boolean q), two memory symbols at cut, unrestricted decoder, no other width constraints. Alphabet symbols can be whole prefix/suffix strings; no claim of avoiding enumeration of a succinct DAG.
Let H have one vertex per source row. Equality edges join rows with same prefix, inequality edges join opposite q with same suffix. A valid two-state encoder exists iff the signed constraints on H are consistent: assign a bit to each prefix, and for each suffix/color assign the common q if any. A conflicting pair would have inequality edge. Conversely any encoder gives such row bits. Any inconsistent signed graph contains an odd-parity simple cycle (propagate bits along a spanning forest; conflicting edge closes a negative walk, then remove even subwalks). For any subset of rows its graph is induced, so minimum cardinality infeasible subset equals shortest negative cycle length in H, infinity if feasible. Equivalently min over row r of distance (r,0)->(r,1) in parity double cover: any such walk is inconsistent on visited rows, and any negative simple cycle gives a walk of equal length. This is a minimum source support, not minimum LRAT length or minimum graph nodes.
Compact graph: replace prefix clique by bidirectional hub (two edges of parity 0); for each suffix with both labels use two directed hubs 0->1 and 1->0 with parity flip on exit. Each two arcs between rows represents one implicit edge; self equality loops harmless. No path through a suffix hub can connect same label rows. Thus half of lifted unweighted distances between rows equals explicit distances. O(R) nodes/arcs, O(R^2) all-root BFS time, O(R) working space without stored certificate; current prototype stores O(R^2) lower certificate. Explicit pair graph can be quadratic, all-root search cubic. Not a claim against all classical signed graph implementations.
Certificate upper: odd closed row walk length L; lower: for each root r labels D on lifted rows with 0 at (r,0), L at (r,1), D(v)<=D(u)+1 on each implicit edge. Sum along paths gives lower L. For prefix groups use max-min<=1 per parity, for opposite-label suffix groups compare cross-parity extrema in both directions. O(R^2) verification and certificate words, without materializing dense edges. Exact capped shortest distances provide labels. Lower bound must cover every row root, not just the upper witness. Source membership checked via actual indices. No general LRAT, no formal theorem, no persistent authentication. If L finite, output row support can be transferred by prior monotonicity; no actual prior receiver invoked this round.
Greedy deletion can be arbitrarily worse: use disjoint triangle and odd n-cycle, edge-private suffix per graph edge, each edge represented by two rows with opposite q. Every cycle needs all its rows. Deleting triangle first yields inclusion-minimal 2n vs cardinality minimum 6. No bound for general k or multiple bottlenecks. Known context Witsenhausen 1976 doi:10.1109/TIT.1976.1055607, Harary 1953 doi:10.1307/mmj/1028989917; application/independent derivation, no academic priority.
Tests: exhaustive 3x3 partial tables including empty, independent encoder enumeration and recursive subtable minimum DP, explicit parity BFS reference, compact certificate checks and mutations, greedy and dense synthetic panels. Date.now coarse timings, single run; dense timings asymmetric (compact includes label generation), verification separate in small panel, no general performance claim. Energy, peak RAM, dependency audit, real workload, external solver/Lean/CakePB, Olivia/Corsa NOT MEASURED/NOT RUN. Historical OMEGA-006 UNKNOWN; G0 OPEN/G1 LOCKED; NX-01 PARTIAL. NEXT integrate source subset and prior inclusion receiver, then compact source languages and external checker. No merge.
Raw V8 result:
{
  "cases": 19683,
  "unsat": 3264,
  "sat": 16419,
  "subChecks": 23904,
  "mutants": 9792,
  "maxL": 6,
  "compactVisits": 2824920,
  "directVisits": 1958112,
  "compactMs": 1707,
  "directMs": 838,
  "verifyMs": 259,
  "families": [
    {
      "n": 5,
      "rows": 16,
      "minimum": 6,
      "greedy": 10,
      "certificateNumbers": 512
    },
    {
      "n": 11,
      "rows": 28,
      "minimum": 6,
      "greedy": 22,
      "certificateNumbers": 1568
    },
    {
      "n": 31,
      "rows": 68,
      "minimum": 6,
      "greedy": 62,
      "certificateNumbers": 9248
    },
    {
      "n": 101,
      "rows": 208,
      "minimum": 6,
      "greedy": 202,
      "certificateNumbers": 86528
    }
  ],
  "dense": [
    {
      "n": 16,
      "rows": 32,
      "minimum": 5,
      "compactArcs": 128,
      "explicitArcs": 286,
      "compactVisits": 8192,
      "explicitVisits": 18304,
      "compactMs": 2,
      "explicitMs": 3
    },
    {
      "n": 32,
      "rows": 64,
      "minimum": 5,
      "compactArcs": 256,
      "explicitArcs": 1086,
      "compactVisits": 32768,
      "explicitVisits": 139008,
      "compactMs": 9,
      "explicitMs": 23
    },
    {
      "n": 64,
      "rows": 128,
      "minimum": 5,
      "compactArcs": 512,
      "explicitArcs": 4222,
      "compactVisits": 131072,
      "explicitVisits": 1080832,
      "compactMs": 33,
      "explicitMs": 181
    },
    {
      "n": 128,
      "rows": 256,
      "minimum": 5,
      "compactArcs": 1024,
      "explicitArcs": 16638,
      "compactVisits": 524288,
      "explicitVisits": 8518656,
      "compactMs": 132,
      "explicitMs": 1351
    }
  ],
  "elapsedMs": 5330
}
Run: node check_nx01_minimum_two_state_source.js
*/
function study(){
 const ok=(v,m="assert")=>{if(!v)throw Error(m)};
 // Rows [prefix,suffix,bit], functional, nonnegative safe integers.
 function groups(rows){
  const A=new Map(),B=new Map(),seen=new Set();
  for(let i=0;i<rows.length;i++){let r=rows[i];ok(r.length===3&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&(r[2]===0||r[2]===1));let [a,b,q]=r,key=a+","+b;ok(!seen.has(key));seen.add(key);
   if(!A.has(a))A.set(a,[]);A.get(a).push(i);if(!B.has(b))B.set(b,[[],[]]);B.get(b)[q].push(i);}
  return [A,B];
 }
 function graph(rows,compact){
  const [A,B]=groups(rows),n=rows.length,g=Array.from({length:n},()=>[]);let edges=0;
  function edge(i,j,p){g[i].push([j,p]);edges++}
  function hub(){g.push([]);return g.length-1}
  if(compact){for(let v of A.values()){let h=hub();for(let i of v){edge(i,h,0);edge(h,i,0)}}
   for(let [a,b] of B.values())if(a.length&&b.length){let h=hub(),k=hub();for(let i of a){edge(i,h,0);edge(k,i,1)}for(let j of b){edge(j,k,0);edge(h,j,1)}}}
  else for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j){let a=rows[i],b=rows[j];if(a[0]===b[0])edge(i,j,0);if(a[1]===b[1]&&a[2]!==b[2])edge(i,j,1)}
  return {g,edges};
 }
 function search(rows,compact,cert=false){
  let {g,edges}=graph(rows,compact),n=rows.length,scale=compact?2:1,L=Infinity,cycle=[],all=[],visits=0;
  for(let i=0;i<n;i++){let dist=new Int32Array(2*g.length).fill(-1),pred=new Int32Array(2*g.length).fill(-1),queue=new Int32Array(2*g.length),end=1;queue[0]=2*i;dist[2*i]=0;
   for(let p=0;p<end;p++){let u=queue[p];for(let [j,s] of g[u>>1]){visits++;let v=2*j+((u&1)^s);if(dist[v]<0){dist[v]=dist[u]+1;pred[v]=u;queue[end++]=v}}}
   let d=dist[2*i+1];if(d>=0&&d/scale<L){L=d/scale;cycle=[];for(let u=2*i+1;u!==-1;u=pred[u])if((u>>1)<n)cycle.push(u);cycle.reverse()}
   if(cert)all.push(Array.from(dist.slice(0,2*n),x=>x<0?Infinity:x/scale));
  }
  return {L,cycle,D:cert&&Number.isFinite(L)?all.map(a=>a.map(x=>Math.min(x,L))):[],edges,visits,vertices:g.length};
 }
 // Independent lower-bound verifier: no producer graph or BFS trusted. Extrema enforce every implicit lifted edge.
 function verify(rows,c){
  try{const [A,B]=groups(rows),n=rows.length,{L,cycle,D}=c;ok(Number.isSafeInteger(L)&&L>0&&L<=n&&cycle.length===L+1&&D.length===n);
   let first=cycle[0],last=cycle.at(-1);ok(last===(first^1));for(let t=0;t<cycle.length;t++){let u=cycle[t];ok(Number.isSafeInteger(u)&&u>=0&&u<2*n);if(t){let v=cycle[t-1],a=rows[u>>1],b=rows[v>>1];ok((u&1)===(v&1)?a[0]===b[0]:a[1]===b[1]&&a[2]!==b[2]);}}
   for(let root=0;root<n;root++){let d=D[root];ok(Array.isArray(d)&&d.length===2*n&&d.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=L));ok(d[2*root]===0&&d[2*root+1]===L);
    function ext(ids,p){let lo=Infinity,hi=-Infinity;for(let i of ids){let v=d[2*i+p];lo=Math.min(lo,v);hi=Math.max(hi,v)}return [lo,hi]}
    for(let ids of A.values())for(let p=0;p<2;p++){let [lo,hi]=ext(ids,p);ok(hi<=lo+1)}
    for(let [a,b] of B.values())if(a.length&&b.length)for(let p=0;p<2;p++){let [lo,hi]=ext(a,p),[l,h]=ext(b,p^1);ok(hi<=l+1&&h<=lo+1)}
   }return true;
  }catch{return false}
 }
 function feasible(rows){ // independent literal graph-color feasibility, no compact graph
  let [A,B]=groups(rows),g=new Map([...A.keys()].map(a=>[a,[]]));for(let [z,o] of B.values())for(let i of z)for(let j of o){let a=rows[i][0],b=rows[j][0];g.get(a).push(b);g.get(b).push(a)}
  let c=new Map();for(let a of g.keys())if(!c.has(a)){c.set(a,0);let q=[a];for(let i=0;i<q.length;i++)for(let b of g.get(q[i])){if(!c.has(b)){c.set(b,c.get(q[i])^1);q.push(b)}else if(c.get(b)===c.get(q[i]))return false}}return true;
 }
 function machine(rows){for(let e=0;e<8;e++){let t=new Map(),good=true;for(let [a,b,q] of rows){let k=((e>>a)&1)+","+b;if(t.has(k)&&t.get(k)!==q){good=false;break}t.set(k,q)}if(good)return true}return false}
 const N=3**9,dp=new Int8Array(N).fill(99),pow=Array.from({length:9},(_,i)=>3**i);let cases=0,unsat=0,sat=0,subChecks=0,mutants=0,maxL=0,compactVisits=0,directVisits=0,compactMs=0,directMs=0,verifyMs=0,start=Date.now();
 for(let t=0;t<N;t++){let rows=[],indices=[],z=t;for(let i=0;i<9;i++){let x=z%3;z=Math.floor(z/3);if(x){rows.push([Math.floor(i/3),i%3,x-1]);indices.push([i,x])}}
  if(!machine(rows)){dp[t]=rows.length;for(let [i,x] of indices){dp[t]=Math.min(dp[t],dp[t-x*pow[i]]);subChecks++}}
  let now=Date.now(),c=search(rows,true,true);compactMs+=Date.now()-now;now=Date.now();let d=search(rows,false);directMs+=Date.now()-now;cases++;compactVisits+=c.visits;directVisits+=d.visits;ok(c.L===d.L&&c.L===(dp[t]===99?Infinity:dp[t]),"oracle mismatch "+t);
  if(Number.isFinite(c.L)){unsat++;maxL=Math.max(maxL,c.L);now=Date.now();ok(verify(rows,c));verifyMs+=Date.now()-now;let support=[...new Set(c.cycle.map(x=>x>>1))].map(i=>rows[i]);ok(support.length===c.L&&!machine(support));let bad={...c,L:c.L+1};ok(!verify(rows,bad));bad={...c,D:c.D.slice()};bad.D[0]=bad.D[0].slice();bad.D[0][1]=0;ok(!verify(rows,bad));bad={...c,cycle:c.cycle.slice()};bad.cycle[bad.cycle.length-1]=bad.cycle[0];ok(!verify(rows,bad));mutants+=3;}
  else sat++;
 }
 // Greedy inclusion-minimal deletion in input order vs global cardinality optimum.
 function cycleRows(n,off,s){let a=[];for(let i=0;i<n;i++)a.push([off+i,s+i,0],[off+(i+1)%n,s+i,1]);return a}
 function greedy(rows){let a=rows.slice();for(let r of rows){let b=a.filter(x=>x!==r);if(!feasible(b))a=b}return a}
 let families=[];for(let n of [5,11,31,101]){let rows=cycleRows(3,0,0).concat(cycleRows(n,3,3));let c=search(rows,true,true),d=search(rows,false),g=greedy(rows);ok(c.L===6&&d.L===6&&g.length===2*n&&verify(rows,c)&&!feasible(g));ok(g.every((_,i)=>feasible(g.filter((_,j)=>i!==j))));families.push({n,rows:rows.length,minimum:c.L,greedy:g.length,certificateNumbers:2*rows.length**2});}
 // Dense biclique panels, same exact answer, both search algorithms, no general speed claim.
 let dense=[];for(let n of [16,32,64,128]){let rows=[];for(let i=0;i<n;i++)for(let b=0;b<2;b++)rows.push([i,b,b===0?i%2:(i===0?1:i%2)]);let a=Date.now(),c=search(rows,true,true),cm=Date.now()-a;a=Date.now();let d=search(rows,false),dm=Date.now()-a;ok(c.L===d.L&&c.L===5&&verify(rows,c));dense.push({n,rows:rows.length,minimum:c.L,compactArcs:c.edges,explicitArcs:d.edges,compactVisits:c.visits,explicitVisits:d.visits,compactMs:cm,explicitMs:dm});}
 return {cases,unsat,sat,subChecks,mutants,maxL,compactVisits,directVisits,compactMs,directMs,verifyMs,families,dense,elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(study(),null,2));
