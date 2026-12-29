/* NX-01 P3/G0 2026-12-29. Parent d658883816948869da578ddb82d90c580b3b06df; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Scope: explicit partial deterministic four-symbol words, alphabet Z_q, binary terminal output, one fixed cut after two symbols; other layers unrestricted. For each graph vertex use a distinct two-symbol prefix, each edge a distinct two-symbol suffix. Only the two endpoint rows of each edge are defined, with opposite targets. A legal deterministic cut encoding separates every conflict edge; conversely any proper coloring gives a legal cut encoding and a deterministic suffix decoder (unrestricted later memory). Thus exact cut width is chromatic number, not clique number. This is known graph-coloring/partial-function machinery, not a novelty claim. Related archive: check_nx01_two_read_memory_coloring.js, check_nx01_qary_path_dag.js, check_nx01_transversal_cut_certificate.js. New finite panel: join K_(q-3) + C5, q=3..7, edge-critical negative controls; each needs q colors, clique bound q-1, because clique and cycle palettes are disjoint and C5 needs 3. Upper uses q colors. Enumerates unlabeled partitions via restricted growth strings, and checks conflicts using literal rows; each single edge removal has a q-1 coloring checked against mutated source and rejected when restored. This is synthetic, fixed-cut only, not a uniform width bound, original OMEGA-006, external LRAT or formal proof. No outside agents invoked. Date.now single V8 measurement, not benchmark; RAM/energy/physical copy/dependency costs unmeasured. Literature: Witsenhausen 1976 DOI 10.1109/TIT.1976.1055607; Karp 1972 chromatic number; no priority claim. NEXT: generate compact source-bound join/odd-cycle certificates on implicit suffix DAGs and compare equal-assurance DSATUR/graph SAT. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No merge.
Actual V8 output: [{"q":3,"prefixes":5,"rows":10,"edges":5,"cliqueMax":2,"minimumCutWidth":3,"testedPartitions":16,"edgeDeletionControls":5,"restoredRejects":5,"lowerMutationRejects":5,"upper":[0,1,0,1,2],"enumerationMs":0},{"q":4,"prefixes":6,"rows":20,"edges":10,"cliqueMax":3,"minimumCutWidth":4,"testedPartitions":122,"edgeDeletionControls":10,"restoredRejects":10,"lowerMutationRejects":10,"upper":[0,1,2,1,2,3],"enumerationMs":1},{"q":5,"prefixes":7,"rows":32,"edges":16,"cliqueMax":4,"minimumCutWidth":5,"testedPartitions":715,"edgeDeletionControls":16,"restoredRejects":16,"lowerMutationRejects":16,"upper":[0,1,2,3,2,3,4],"enumerationMs":9},{"q":6,"prefixes":8,"rows":46,"edges":23,"cliqueMax":5,"minimumCutWidth":6,"testedPartitions":3845,"edgeDeletionControls":23,"restoredRejects":23,"lowerMutationRejects":23,"upper":[0,1,2,3,4,3,4,5],"enumerationMs":70},{"q":7,"prefixes":9,"rows":62,"edges":31,"cliqueMax":6,"minimumCutWidth":7,"testedPartitions":20648,"edgeDeletionControls":31,"restoredRejects":31,"lowerMutationRejects":31,"upper":[0,1,2,3,4,5,4,5,6],"enumerationMs":410}]
*/
function run(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i);
const stats=[];
for(let q=3;q<=7;q++){
 const t=q-3,n=t+5,edges=[];
 for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)
 if(u<t||v<t||v-u===1||(u===t&&v===n-1))edges.push([u,v]);
 const enc=x=>[Math.floor(x/q),x%q];
 const rows=edges.flatMap(([u,v],e)=>[[u,e,0],[v,e,1]]).map(([u,e,y])=>({p:enc(u),s:enc(e),y}));
 A(n<=q*q&&edges.length<=q*q,"alphabet capacity");
 const id=a=>a[0]*q+a[1],key=(c,s)=>c*q*q+s;
 // A source-level verifier: do not use the intended edge list.
 function literal(c,deleted=-1){
  const M=new Map(),bad=new Set();
  for(const {p,s,y} of rows){const e=id(s);if(e===deleted)continue;
   const k=key(c[id(p)],e);if(M.has(k)&&M.get(k)!==y)bad.add(e);M.set(k,y);}
  return [...bad];
 }
 const upper=[...seq(t),t,t+1,t,t+1,t+2];A(literal(upper).length===0,"upper");
 let tested=0,cliqueMax=0;const witnesses=new Map(),c=Array(n).fill(0);
 // Independent adjacency extracted from explicit rows, not graph recipe.
 const adj=Array.from({length:n},()=>Array(n).fill(false));
 for(const a of rows)for(const b of rows)if(id(a.s)===id(b.s)&&a.y!==b.y)adj[id(a.p)][id(b.p)]=true;
 for(let mask=1;mask<1<<n;mask++){const v=seq(n).filter(i=>mask>>i&1);
  if(v.every((u,i)=>v.slice(i+1).every(w=>adj[u][w])))cliqueMax=Math.max(cliqueMax,v.length);}
 const start=Date.now();
 function enumerate(i,used){
  if(i===n){tested++;const bad=literal(c);A(bad.length>0,"unexpected q-1 color");
   if(bad.length===1&&!witnesses.has(bad[0]))witnesses.set(bad[0],c.slice());
   return;
  }
  for(let j=0;j<Math.min(used+1,q-1);j++){c[i]=j;enumerate(i+1,Math.max(used,j+1));}
 }
 enumerate(0,0);const elapsed=Date.now()-start;
 A(cliqueMax===q-1,"clique gap");A(witnesses.size===edges.length,"edge critical");
 let deletionControls=0;
 for(let e=0;e<edges.length;e++){const w=witnesses.get(e);A(new Set(w).size<=q-1&&literal(w,e).length===0,"deleted upper");A(literal(w).length===1&&literal(w)[0]===e,"restored reject");deletionControls++;}
 // Mutations: change one endpoint output so that its claimed conflict vanishes.
 // Lower certificate checks all claimed clique and join/cycle edges against literal source.
 function lowerCheck(R){const found=new Set();for(const a of R)for(const b of R)if(id(a.s)===id(b.s)&&a.y!==b.y){const u=id(a.p),v=id(b.p);found.add(Math.min(u,v)+":"+Math.max(u,v));}
  return edges.every(([u,v])=>found.has(u+":"+v));}
 A(lowerCheck(rows),"source lower");let rejects=0;
 for(let e=0;e<edges.length;e++){let r=rows.map(x=>({...x}));r[2*e+1].y=0;A(!lowerCheck(r),"mutant");rejects++;}
 stats.push({q,prefixes:n,rows:rows.length,edges:edges.length,cliqueMax,minimumCutWidth:q,testedPartitions:tested,edgeDeletionControls:deletionControls,restoredRejects:deletionControls,lowerMutationRejects:rejects,upper,enumerationMs:elapsed});
}
return stats;
}
console.log(JSON.stringify(run(),null,2));
