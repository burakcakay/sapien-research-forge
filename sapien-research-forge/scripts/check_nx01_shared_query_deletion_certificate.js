/* NX-01 P3 | 2026-12-31 | SYNTHETIC | parent cc8d970ea2f0e7ccdc244227e33223c51dd068ab; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
New relative to check_nx01_kneser_width_edit_radius.js (blob 5e23239826d62a89f21d84fc8dd35d47a6607df9): shared suffix queries, each with >2 source rows, not one independent pair per query.
Typed partial function F:X x Q -> Y; distinct (x,suffix) rows, independently deletable unit-cost obligations; deterministic cut encoder c:X->[k], unrestricted decoder per suffix, other memory cuts unrestricted. For fixed c minimum row deletions=sum over (color,suffix) of (number of rows - largest output multiplicity). Proof: each cell must retain a single output, choosing a most frequent output achieves the lower bound independently. Pair-conflict edge counts are not deletion counts: 3 zero and 3 one rows sharing a query have 9 pair conflicts but 3 deletions suffice.
For n>=2, k=n-1, exact deletion radius=min over distinct source states x,y of number of common suffixes with different outputs. Every width n-1 encoder merges some pair; their conflicting suffixes require distinct deletions. Conversely merge only a minimum pair, give all other states separate labels and delete one row per conflicting suffix. This is an analytic proof, not formal. Lower receipt: for every pair list b conflicting suffixes using distinct typed source row IDs; upper receipt: explicit b row IDs and merged pair with direct replay. Independent checker reads original source and rejects omissions, repeated suffixes, wrong upper count. For deletion-only updates an exact complete per-pair conflict list can be filtered (both endpoints deleted still invalidate only one witness); with merely b witnesses filtering only guarantees a lower bound. No edit authenticity without trusted source; additions/updates not implemented.
Fixture: six states 0..5, q=6 alphabet, one prefix digit, two suffix digits encode seven nonzero 3-bit vectors; output inner product over GF(2). Each distinct pair differs on exactly four suffixes (nonzero linear functional is balanced). Width 6, radius to width 5 is 4. For all-run-correct nonempty set-valued execution, deterministic refinement preserves correctness. This is source-specific sufficient representation, not reconstruction. Literature: Witsenhausen IEEE TIT 1976 DOI 10.1109/TIT.1976.1055607; binary simplex equidistance is classical; Dold et al. CP 2026 DOI 10.4230/LIPIcs.CP.2026.21 is stronger formal certification baseline (not run). No originality or speedup claim.
Main README/registry, 14 open PR titles, comparison 223 paths, prior script, threshold basis and refutation, pinned d010c086... path/DAG script and report read, program PDF search excerpt consulted. Pinned source counts clauses but does not serialize canonical CNF. OMEGA-006 historical source and full proof pack not obtained, no LRAT/formal verifier, no agent execution. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. No merge. Timing Date.now integer ms, single run, patch only after trusted complete list, producer/checker separately measured, reference uses independent decoder cell counts (not optimized); no equal-assurance lifecycle speed claim. Peak RAM, energy, bit cost, acquisition, physical copy costs NOT MEASURED.
NEXT: general k certificates using partition lower bounds or proof-logged pseudo-Boolean optimization; compare end-to-end with certified reference, do not repeat width-only sweeps.
Raw executed V8 result: {"status":"FINITE_PASS","rows":42,"pairs":15,"baseRadius":4,"widths":[{"k":5,"scanned":15625,"yes":0},{"k":6,"scanned":46656,"yes":720},{"k":5,"scanned":15625,"yes":120}],"restores":4,"matched":904,"hist":{"2":300,"3":603,"4":1},"mutations":2712,"pairEdges":9,"deletion":3,"receiptBytes":534,"buildMs":1,"verifyMs":1,"widthMs":778,"patchMs":24,"referenceMs":520,"productionMs":143,"checkMs":157,"totalMs":1749}
*/
function run(){
"use strict";
const t0=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},n=6,q=6,range=k=>Array.from({length:k},(_,i)=>i);
const pairs=range(n).flatMap(i=>range(n-i-1).map(z=>[i,i+1+z]));
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const rows=range(n).flatMap(x=>range(7).map(z=>({id:7*x+z,prefix:[x],suffix:[Math.floor((z+1)/q),(z+1)%q],output:parity(x&(z+1))})));
const getS=r=>r.suffix[0]*q+r.suffix[1];
function table(R){
 const T=Array.from({length:n},()=>new Map());
 const ids=new Set();
 for(const r of R){A(Number.isInteger(r.id)&&!ids.has(r.id)&&r.prefix.length===1&&r.suffix.length===2&&[...r.prefix,...r.suffix,r.output].every(x=>Number.isInteger(x)&&x>=0&&x<q)&&r.prefix[0]<n,"typed source");ids.add(r.id);const a=T[r.prefix[0]],s=getS(r);A(!a.has(s),"duplicate source cell");a.set(s,r);}
 return T;
}
function produce(R){
 const T=table(R),conf=pairs.map(([i,j])=>[...T[i]].filter(([s,r])=>T[j].has(s)&&T[j].get(s).output!==r.output).map(([s,r])=>[r.id,T[j].get(s).id]));
 const b=Math.min(...conf.map(x=>x.length)),p=conf.findIndex(x=>x.length===b);
 const [i,j]=pairs[p];
 return {b,lower:conf.map(x=>x.slice(0,b)),merge:[i,j],remove:conf[p].map(x=>x[1])};
}
function verify(R,C){
 try{
  // independent typed row lookup, explicit pair enumeration, no producer table.
  if(!C||!Number.isInteger(C.b)||C.b<0||!Array.isArray(C.lower)||C.lower.length!==n*(n-1)/2||!Array.isArray(C.merge)||C.merge.length!==2||!Array.isArray(C.remove)||C.remove.length!==C.b||new Set(C.remove).size!==C.b)return false;
  const by=new Map(),cells=new Set();for(const r of R){
   if(!Number.isInteger(r.id)||by.has(r.id)||r.prefix.length!==1||r.suffix.length!==2||![...r.prefix,...r.suffix,r.output].every(x=>Number.isInteger(x)&&x>=0&&x<q)||r.prefix[0]>=n)return false;
   const key=r.prefix[0]+":"+r.suffix.join(",");if(cells.has(key))return false;cells.add(key);by.set(r.id,r);
  }
  let z=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const w=C.lower[z++];if(!Array.isArray(w)||w.length!==C.b)return false;
   const seen=new Set();for(const p of w){if(!Array.isArray(p)||p.length!==2)return false;const u=by.get(p[0]),v=by.get(p[1]);if(!u||!v||u.prefix[0]!==i||v.prefix[0]!==j||u.suffix.join(",")!==v.suffix.join(",")||u.output===v.output||seen.has(u.suffix.join(",")))return false;seen.add(u.suffix.join(","));}
  }
  const [i,j]=C.merge;if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||i>=j||j>=n||C.remove.some(id=>!by.has(id)))return false;
  const removed=new Set(C.remove),D=new Map();for(const r of R){if(removed.has(r.id))continue;const c=r.prefix[0]===j?i:r.prefix[0],key=c+":"+r.suffix.join(",");if(D.has(key)&&D.get(key)!==r.output)return false;D.set(key,r.output);}
  return true;
 }catch{return false;}
}
// Independent semantic reference: for every single-merge encoder choose
// the optimal decoder output in each cell by counting labels. No distances.
function direct(R){
 let best=Infinity;
 for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
  const m=new Map();for(const r of R){const x=r.prefix[0]===b?a:r.prefix[0],key=x+":"+r.suffix.join(",");if(!m.has(key))m.set(key,Array(q).fill(0));m.get(key)[r.output]++;}
  let cost=0;for(const v of m.values())cost+=v.reduce((a,b)=>a+b,0)-Math.max(...v);best=Math.min(best,cost);
 }
 return best;
}
function count(R,k){
 const c=Array(n).fill(0);let yes=0,scanned=0;
 function dfs(i){if(i<n){for(let a=0;a<k;a++){c[i]=a;dfs(i+1)}return}
  scanned++;const m=new Map();for(const r of R){const key=c[r.prefix[0]]+":"+r.suffix.join(",");if(m.has(key)&&m.get(key)!==r.output)return;m.set(key,r.output);}yes++;
 }dfs(0);return {k,scanned,yes};
}
let t=Date.now();const p=produce(rows);const buildMs=Date.now()-t;
t=Date.now();A(p.b===4&&verify(rows,p)&&direct(rows)===4,"base");const verifyMs=Date.now()-t;
const relaxed=rows.filter(r=>!p.remove.includes(r.id));
t=Date.now();const widths=[count(rows,5),count(rows,6),count(relaxed,5)];const widthMs=Date.now()-t;
A(widths[0].yes===0&&widths[1].yes===720&&widths[2].yes===120,"width controls");
let restores=0;for(const id of p.remove){A(direct([...relaxed,rows[id]])===1,"restore");restores++;}
const edits=[[],...rows.map(r=>[r.id]),...rows.flatMap((r,i)=>rows.slice(i+1).map(s=>[r.id,s.id]))];
const baseWitnesses=p.lower;
let patchMs=0,referenceMs=0,productionMs=0,checkMs=0,mutations=0,matched=0,hist={};
const clone=x=>JSON.parse(JSON.stringify(x));
for(const deleted of edits){
 const removed=new Set(deleted),R=rows.filter(r=>!removed.has(r.id));
 let t=Date.now(); // exact delta here because all base pairs have exactly four conflicts.
 const delta=Math.min(...baseWitnesses.map(w=>w.filter(([a,b])=>!removed.has(a)&&!removed.has(b)).length));patchMs+=Date.now()-t;
 t=Date.now();const ref=direct(R);referenceMs+=Date.now()-t;
 t=Date.now();const C=produce(R);productionMs+=Date.now()-t;
 t=Date.now();A(verify(R,C)&&delta===ref&&ref===C.b,"delta exact");checkMs+=Date.now()-t;matched++;hist[ref]=(hist[ref]||0)+1;
 const bad=clone(C);bad.lower.pop();A(!verify(R,bad),"missing pair");mutations++;
 const dup=clone(C);dup.lower[0][1]=dup.lower[0][0];A(!verify(R,dup),"duplicate query");mutations++;
 const wrong=clone(C);wrong.remove.pop();A(!verify(R,wrong),"upper witness loss");mutations++;
}
// Same query, 3 rows of each binary label: deleting 3 rows removes 9 edges.
const single=rows.filter(r=>getS(r)===1);
const pairEdges=single.reduce((s,r,i)=>s+single.slice(i+1).filter(v=>r.output!==v.output).length,0);
const deletion=single.length-Math.max(...[0,1].map(y=>single.filter(r=>r.output===y).length));
A(pairEdges===9&&deletion===3,"shared query counterexample");
return {status:"FINITE_PASS",rows:rows.length,pairs:pairs.length,baseRadius:p.b,widths,restores,matched,hist,mutations,pairEdges,deletion,receiptBytes:JSON.stringify(p).length,buildMs,verifyMs,widthMs,patchMs,referenceMs,productionMs,checkMs,totalMs:Date.now()-t0};
}
console.log(JSON.stringify(run(),null,2));
