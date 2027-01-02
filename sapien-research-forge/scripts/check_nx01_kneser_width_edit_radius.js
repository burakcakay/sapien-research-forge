/* NX-01 P3/G0 | 2026-12-31 | SYNTHETIC | parent 681ba8a850eaf6d24c1edae4aa6045fb28bbce01; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Typed source: q=4 alphabet, length-2 prefixes index the 15 pairs of six points; length-3 suffixes index the 45 disjoint-pair conflicts; each suffix has two distinct required outputs, other words undefined. At the cut, a deterministic encoder and a partial decoder satisfy all rows iff the encoder is a proper coloring of KG(6,2). Other memory cuts unrestricted. With a fixed encoder the minimum number of individual row deletions equals its monochromatic edge count: each query is independent, has exactly two rows, and a conflicting cell needs exactly one deletion. For all-run-correct nonempty set-valued transitions a deterministic refinement exists, so existence bounds also apply.
Analytic lower bound for width 3: partition the 15 edges of K6 into at most three classes. Any six edges have >=3 disjoint pairs. Indeed for maximum degree D>=3 pick a maximum star; each remaining edge is disjoint from >=D-2 of its spokes, hence >=(6-D)(D-2)>=3 for D=3,4,5. For D<=2 there are >=15-6=9 disjoint pairs. If no class has six edges, all three have five. A five-edge class either is a full star or has >=2 disjoint pairs: D=3,4 gives (5-D)(D-2)>=2; D<=2 gives >=10-5=5. At most one class can be a full star because two full stars intersect. Thus this case has >=4 defects. Upper bound: color all edges incident to 0 first, then 1, then the remaining K4; exactly three disjoint pairs in the final class. Therefore minimum row deletion radius for width 3 is exactly 3; deleting any <=2 rows cannot lower width 4 to 3. Width 4 construction: three successive stars and the remaining K3. Clique number is 3. Counts refer to unlabeled partitions; proper width-4 count is 160*4!=3840 labeled encoders, not complete machines.
Independent Python subset partition DP in this round returned (min defect, number of minimum partitions)=(3,30) for k=3 and (0,160) for k=4. V8 restricted-growth search checks exact counts from typed rows; 5/6-subset checks verify local combinatorial bounds; restoring each of 3 deleted rows rejects the chosen encoder. First V8 run passed in 1678 ms; this rerun followed an unsuccessful attempt to retrieve parent tree metadata (no write). No historical OMEGA-006 or LRAT: pinned d010c086... source counts clauses but does not serialize them. No Corsa/Olivia execution, formal proof, general speed claim, peak RAM/energy/bit cost/physical copying or real operator lifecycle measurements. Analytic proof + finite checks only. Classical precedents: Witsenhausen 1976 DOI 10.1109/TIT.1976.1055607; Lovasz 1978 DOI 10.1016/0097-3165(78)90022-5; certified compilation Bryant et al. 2025 DOI 10.1613/JAIR.1.15958. No priority claim. NEXT: use robust certificates as held-out source-binding and equal-assurance lifecycle comparison; no additional width-only sweep. G0 OPEN/G1 LOCKED; NX-01 PARTIAL.
Executed V8 output: {"status":"FINITE_PASS","q":4,"n":15,"rows":90,"queries":45,"buildMs":1,"proofCheckMs":30,"five":3003,"six":5005,"zeroFive":6,"minSix":3,"minNonstarFive":2,"a":{"k":3,"leaves":2391485,"nodes":3587235,"min":3,"count":30,"proper":0,"first":[0,0,0,0,0,1,1,1,1,2,2,2,2,2,2],"ms":1752},"b":{"k":4,"leaves":160,"nodes":2555,"min":0,"count":160,"proper":160,"first":[0,0,0,0,0,1,1,1,1,2,2,2,3,3,3],"ms":4},"removed":[{"prefix":[3,2],"suffix":[2,2,2],"output":3},{"prefix":[3,1],"suffix":[2,2,3],"output":0},{"prefix":[3,0],"suffix":[2,3,0],"output":1}],"relaxedRows":87,"restoreRejected":3,"replayMs":0,"totalMs":1787}
*/
console.log(JSON.stringify((function run(){
 const t0=Date.now(), A=(x,m)=>{if(!x)throw Error(m)}, q=4,n=15;
 const V=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)V.push([i,j]);
 const dis=(i,j)=>!V[i].some(x=>V[j].includes(x));
 const digits=(v,l)=>Array.from({length:l},(_,i)=>Math.floor(v/q**(l-i-1))%q);
 const id=a=>a.reduce((s,x)=>s*q+x,0);
 const rows=[];let e=0;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(dis(i,j)){
  rows.push({prefix:digits(i,2),suffix:digits(e,3),output:e%q},{prefix:digits(j,2),suffix:digits(e,3),output:(e+1)%q});e++;
 }
 function parse(R){
  const m=new Map();
  for(const r of R){A(r.prefix.length===2&&r.suffix.length===3&&[...r.prefix,...r.suffix,r.output].every(x=>Number.isInteger(x)&&x>=0&&x<q)&&id(r.prefix)<n,"type");const s=id(r.suffix);if(!m.has(s))m.set(s,[]);m.get(s).push([id(r.prefix),r.output]);}
  const adj=Array.from({length:n},()=>[]),pairs=[];
  for(const [s,g] of m){A(g.length<=2,"one query per pair");if(g.length===2){A(g[0][0]!==g[1][0]&&g[0][1]!==g[1][1],"conflict");const [i,j]=[g[0][0],g[1][0]].sort((a,b)=>a-b);adj[j].push(i);pairs.push([i,j,s]);}}
  return {adj,pairs};
 }
 const {adj,pairs}=parse(rows);
 A(rows.length===90&&pairs.length===45,"size");
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)A(adj[j].filter(x=>x===i).length===Number(dis(i,j)),"source binding");
 const buildMs=Date.now()-t0;
 const tv=Date.now();let five=0,six=0,zeroFive=0,minSix=99,minNonstarFive=99;
 for(let s=0;s<1<<n;s++){
  const ix=[];for(let i=0;i<n;i++)if(s&(1<<i))ix.push(i);
  if(ix.length!==5&&ix.length!==6)continue;
  const d=ix.reduce((sum,j)=>sum+adj[j].filter(i=>s&(1<<i)).length,0);
  if(ix.length===6){six++;minSix=Math.min(minSix,d);A(d>=3,"six bound");}
  else{five++;const center=V[ix[0]].find(x=>ix.every(i=>V[i].includes(x)));if(center===undefined){minNonstarFive=Math.min(minNonstarFive,d);A(d>=2,"nonstar five bound");}else{zeroFive++;A(d===0,"star");}}
 }
 A(five===3003&&six===5005&&zeroFive===6,"local census");
 const proofCheckMs=Date.now()-tv;
 function census(k,prune){
  const c=Array(n).fill(0),t=Date.now();let leaves=0,nodes=0,min=Infinity,count=0,first=null,proper=0;
  function dfs(i,used,cost){nodes++;if(i===n){leaves++;if(cost===0)proper++;if(cost<min){min=cost;count=0;first=c.slice();}if(cost===min)count++;return;}
   for(let a=0;a<Math.min(k,used+1);a++){c[i]=a;let d=cost;for(const j of adj[i])if(c[j]===a)d++;if(prune&&d>0)continue;dfs(i+1,Math.max(used,a+1),d);}
  }
  dfs(0,0,0);return {k,leaves,nodes,min,count,proper,first,ms:Date.now()-t};
 }
 const a=census(3,false),b=census(4,true);
 A(a.min===3&&a.count===30&&a.proper===0&&b.min===0&&b.count===160,"predeclared partition counts");
 const t=Date.now();const witness=V.map(v=>v[0]<2?v[0]:2);
 const conflicting=pairs.filter(([i,j])=>witness[i]===witness[j]).map(p=>p[2]);
 A(conflicting.length===3,"upper bound");
 const removed=rows.filter(r=>conflicting.includes(id(r.suffix))&&r.output===(id(r.suffix)+1)%q);
 const relaxed=rows.filter(r=>!removed.includes(r));
 function replay(R,c){const cells=new Map();for(const r of R){const key=c[id(r.prefix)]+":"+id(r.suffix);if(cells.has(key)&&cells.get(key)!==r.output)return false;cells.set(key,r.output);}return true;}
 A(removed.length===3&&replay(relaxed,witness)&&replay(rows,b.first),"positive controls");
 for(const r of removed)A(!replay([...relaxed,r],witness),"single restore");
 const replayMs=Date.now()-t;
 return {status:"FINITE_PASS",q,n,rows:rows.length,queries:pairs.length,buildMs,proofCheckMs,five,six,zeroFive,minSix,minNonstarFive,a,b,removed,relaxedRows:relaxed.length,restoreRejected:removed.length,replayMs,totalMs:Date.now()-t0};
})(),null,2));
