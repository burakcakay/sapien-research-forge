/* NX-01 P3/G0 | 2026-12-31 | SYNTHETIC | parent 129f7181257e160df21794d4eb624346fc5056d6; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Independent analytic derivation: q>=4, n=2q-1, conflict graph complement of C_n. Fixed-cut partial deterministic word problem over Z_q: distinct length-2 prefixes and length-3 suffixes for the q=5 instance (general construction can use longer words); each conflict edge indexes a suffix with distinct required outputs at its endpoints; other words undefined. Other memory layers unrestricted. A valid cut encoder is exactly a coloring, since per-(color,suffix) partial output obligations must agree, then undefined decoder cells can be completed arbitrarily. All-run-correct nonempty set-valued transitions imply a deterministic refinement, so the existence lower bound extends to them; counts are labeled deterministic cut encoders ONLY, not decoder or whole-machine counts. Each color class is a clique of C_n, hence size<=2, so width>=ceil(n/2)=q. At width q exactly one singleton and q-1 adjacent pairs are needed; for each singleton the remaining even path has a unique perfect matching. Thus exactly n*q! labeled encoders, and width q-1 impossible. Removing the obligation at endpoint 2 on conflict (0,2) permits only one triangle in the compatibility graph: {0,1,2}, for n>=7. At width q-1, at least one triple is needed, and that unique triple plus the unique perfect matching of the remaining even path is necessary and sufficient. Exactly (q-1)! encoders. Clique number of conflict graph is floor(n/2)=q-1, so a clique-only bound misses one memory state. Full source and relaxed source share the same typed alphabet. The code predeclares expected 0,1080,24 for q=5 and enumerates all labeled encoders independently from typed source obligations, plus replays upper/control literal rows and restores the removed row. This is distinct from join K_(q-3)+C5, Mycielski(C5), and Hajós examples; classical mathematics, no discovery priority. Witsenhausen 1976 DOI 10.1109/TIT.1976.1055607. No original OMEGA-006 link identified; historical qary source d010c086350778f9b96356bce40cca22bf050dcb emits counts only. Not a historical source-to-CNF or LRAT validation. No formal proof, no Corsa/Olivia invocation, no user machine/external workers. One V8 wall-clock run; no optimized baseline, peak RAM, energy, bit cost, dependency cost, physical copying or real operator lifecycle measured. G0 OPEN/G1 LOCKED; NX-01 PARTIAL. NEXT: actual historical source binding if new provenance appears; otherwise equal-assurance lifecycle measurements, avoid repeating width witness. No merge.
Executed output: {"status":"FINITE_PASS","q":5,"n":9,"sourceRows":54,"queries":27,"removedRow":{"prefix":[0,2],"suffix":[0,0,0],"output":1},"a":{"width":4,"scanned":262144,"count":0,"witness":null,"ms":185},"b":{"width":5,"scanned":1953125,"count":1080,"witness":[4,3,3,2,2,1,1,0,0],"ms":1656},"c":{"width":4,"scanned":262144,"count":24,"witness":[3,3,3,2,2,1,1,0,0],"ms":192},"positiveReplay":{"cells":54,"rows":54},"controlReplay":{"cells":53,"rows":53},"restoredReject":true,"totalMs":2034}
*/
console.log(JSON.stringify((function experiment(){
 const start=Date.now(), q=5,n=2*q-1, A=(x,m)=>{if(!x)throw Error(m)};
 const digits=(v,l)=>Array.from({length:l},(_,i)=>Math.floor(v/q**(l-i-1))%q);
 const id=a=>a.reduce((v,d)=>v*q+d,0);
 const edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(j-i!==1&&j-i!==n-1)edges.push([i,j]);
 const rows=edges.flatMap(([i,j],e)=>[{prefix:digits(i,2),suffix:digits(e,3),output:e%q},{prefix:digits(j,2),suffix:digits(e,3),output:(e+1)%q}]);
 const removed=edges.findIndex(([i,j])=>i===0&&j===2);
 const relaxed=rows.filter(r=>!(id(r.prefix)===2&&id(r.suffix)===removed));
 // Reconstruct decoder-cell obligations solely from typed source rows.
 function obligations(R){
  const groups=new Map();for(const r of R){A(r.prefix.length===2&&r.suffix.length===3&&[...r.prefix,...r.suffix,r.output].every(x=>Number.isInteger(x)&&x>=0&&x<q),"typed row");const s=id(r.suffix);if(!groups.has(s))groups.set(s,[]);groups.get(s).push([id(r.prefix),r.output]);}
  return [...groups.values()];
 }
 function valid(c,groups){
  for(const g of groups)for(let i=0;i<g.length;i++)for(let j=0;j<i;j++)if(g[i][1]!==g[j][1]&&c[g[i][0]]===c[g[j][0]])return false;
  return true;
 }
 function count(R,k){
  const groups=obligations(R),c=Array(n).fill(0);let total=0,first=null;const t=Date.now(),limit=k**n;
  for(let z=0;z<limit;z++){if(valid(c,groups)){total++;if(!first)first=c.slice();}
   for(let j=0;j<n;j++){if(++c[j]<k)break;c[j]=0;}
  }
  return {width:k,scanned:limit,count:total,witness:first,ms:Date.now()-t};
 }
 const a=count(rows,4),b=count(rows,5),c=count(relaxed,4);
 A(a.count===0&&b.count===1080&&c.count===24,"preregistered counts");
 A(!valid(c.witness,obligations(rows)),"restoring removed row must reject relaxed witness");
 function replay(R,w){const D=new Map();for(const r of R){const key=w[id(r.prefix)]+":"+id(r.suffix);if(D.has(key))A(D.get(key)===r.output,"decoder conflict");D.set(key,r.output);}for(const r of R)A(D.get(w[id(r.prefix)]+":"+id(r.suffix))===r.output,"literal replay");return {cells:D.size,rows:R.length};}
 const positiveReplay=replay(rows,b.witness),controlReplay=replay(relaxed,c.witness);
 return {status:"FINITE_PASS",q,n,sourceRows:rows.length,queries:edges.length,removedRow:{prefix:digits(2,2),suffix:digits(removed,3),output:(removed+1)%q},a,b,c,positiveReplay,controlReplay,restoredReject:true,totalMs:Date.now()-start};
})(),null,2));
