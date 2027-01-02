/* NX-01/P3 | 2027-01-02 | SYNTHETIC, ANALYTIC + FINITE, NOT FORMAL
Parent c41e479e22e9dc7c91ceb2a0b62857d95901018c; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Predecessor boundary source blob 6687c1b87ad34060b41e4c3e1c2c6eda3d1f0706. Historical count source and result blobs read at d010c086350778f9b96356bce40cca22bf050dcb; no new original OMEGA-006 link, canonical CNF or LRAT replay.
Typed model: n>=2 states 0..n-1, single total deterministic intervention f(i)=min(i+1,n-1), finite alphabet, sensor o, query all future observation words including empty. Let r=max({i<n-1:o(i)!=o(i+1)} union {-1}). Exact minimal behavioral quotient: each state <=r is singleton, all >r one class, width r+2. Proof: tail is constant, closed under f, hence equivalent. For i<j with i<=r, at time r-i, i reaches r, j reaches constant tail; outputs differ. This is a two-sided certificate, not full recovery of microstates; lower bound applies to deterministic exact representations of all initial states. A width n-1 partition of n states has exactly one merged pair. q=21 baseline last two different; coarse changes final label to penultimate, with previous boundary distinct; expected 0 and 1 accepted pair merges. One sensor edit touches only two adjacent-break flags. Max segment tree provides O(n) construction/storage, O(log n) update, O(1) width query under trusted in-memory state, and O(1) distinguishing time calculation given r. External receipt r needs checking last break and constant tail, worst-case O(n) reads; no persistent authentication. Exact direct trace oracle O(n^2) observations, not best classical baseline; a reverse scan is O(n) and dynamic ordered set is also O(log n). No speed superiority claimed. Operation counts only; RAM, energy, I/O, bit complexity, optimized equal-assurance baseline and physical copy cost unmeasured. Sensor edits only; changing transition topology is outside scope.
Literature: E.F. Moore, Gedanken-Experiments on Sequential Machines (1956), doi:10.1515/9781400882618-006, established behavioral equivalence/refinement; specialized path derivation, no novelty priority claim.
Actual V8: {"status":"FINITE_PASS","n":21,"baselineWidth":21,"coarseWidth":20,"stats":{"smallProfiles":3276,"largeProfiles":464,"traceSamples":345681,"pairChecks":157308,"badReceipts":3740,"editQueries":903,"treeWrites":10320,"rootReads":4183,"fullMergeAccepted":0,"coarseMergeAccepted":1,"mergeCandidates":420}}; wall 93 ms (one coarse run, all stages including oracle).
NX-01 PARTIAL, G0 OPEN, G1 LOCKED. NEXT: source-bound historical CNF/LRAT if new link exists; otherwise test changing edit-set boundary distance receipts under equal cache rights, or dynamic transition edits beyond unary sensor-only case. No external workers or actual Corsa run.
Run: node sapien-research-forge/scripts/check_nx01_unary_path_sensor_edit_width.js
*/
function run(){
 const A=(c,m)=>{if(!c)throw Error(m)};
 const stats={smallProfiles:0,largeProfiles:0,traceSamples:0,pairChecks:0,badReceipts:0,editQueries:0,treeWrites:0,rootReads:0,fullMergeAccepted:0,coarseMergeAccepted:0,mergeCandidates:0};
 function tree(o){
  let n=o.length,s=1;while(s<n-1)s*=2;let t=Array(2*s).fill(-1);
  function leaf(i,count){if(i<0||i>=n-1)return;t[s+i]=o[i]!==o[i+1]?i:-1;if(count)stats.treeWrites++;for(let j=(s+i)>>1;j;j>>=1){t[j]=Math.max(t[2*j],t[2*j+1]);if(count)stats.treeWrites++}}
  for(let i=0;i<n-1;i++)t[s+i]=o[i]!==o[i+1]?i:-1;for(let i=s-1;i;i--)t[i]=Math.max(t[2*i],t[2*i+1]);
  return {edit(i,x){o[i]=x;leaf(i-1,true);leaf(i,true);stats.editQueries++},r(){stats.rootReads++;return t[1]}};
 }
 function verify(o,r){let n=o.length;if(!Number.isInteger(r)||r< -1||r>=n-1)return false;if(r>=0&&o[r]===o[r+1])return false;return o.slice(r+1).every(x=>x===o[n-1])}
 // Independent oracle: direct chronological sensor traces, no adjacent-break computation.
 function oracle(o){const n=o.length,signatures=[];for(let i=0;i<n;i++){let row=[],s=i;for(let h=0;h<n;h++){row.push(o[s]);s=Math.min(s+1,n-1);stats.traceSamples++}signatures.push(JSON.stringify(row))}return signatures}
 function check(o,r){const n=o.length;A(verify(o,r),"receipt");const sig=oracle(o);A(new Set(sig).size===r+2,"width");for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){stats.pairChecks++;A((sig[i]===sig[j])===(i>r&&j>r),"partition");if(i<=r){let k=r-i;A(o[Math.min(i+k,n-1)]!==o[Math.min(j+k,n-1)],"explicit distinguishing time")}}let bad=r===-1?0:-1;A(!verify(o,bad),"mutation");stats.badReceipts++}
 for(let n=2;n<=7;n++)for(let k=0;k<3**n;k++){let x=k,o=[];for(let i=0;i<n;i++){o.push(x%3);x=Math.floor(x/3)}let C=tree(o);check(o,C.r());stats.smallProfiles++}
 const n=21,base=Array.from({length:n},(_,i)=>(i*i+3*i+2)%5);base[18]=3;base[19]=1;base[20]=4;
 const coarse=base.slice();coarse[20]=1;
 const congr=(o,p)=>o.every((_,i)=>o.every((_,j)=>p[i]!==p[j]||(o[i]===o[j]&&p[Math.min(i+1,n-1)]===p[Math.min(j+1,n-1)])));
 for(const [o,key] of [[base,"fullMergeAccepted"],[coarse,"coarseMergeAccepted"]]){let C=tree(o);check(o,C.r());stats.largeProfiles++;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let p=Array.from({length:n},(_,k)=>k);p[j]=i;stats.mergeCandidates++;stats[key]+=+congr(o,p)}}
 A(stats.fullMergeAccepted===0&&stats.coarseMergeAccepted===1,"width q-1 controls");
 const o=base.slice(),C=tree(o);for(let i=0;i<n;i++)for(let x=0;x<n;x++){C.edit(i,x);check(o,C.r());stats.largeProfiles++;C.edit(i,base[i]);A(C.r()===n-2,"restore")}
 // Adversarial persistent tail erasure: move the last break all the way left, then restore one.
 for(let i=n-2;i>=0;i--){C.edit(i,o[n-1]);check(o,C.r());stats.largeProfiles++}A(C.r()===-1,"constant");C.edit(0,20);check(o,C.r());stats.largeProfiles++;A(C.r()===0,"one break");
 return {status:"FINITE_PASS",n,baselineWidth:21,coarseWidth:20,stats};
}
console.log(JSON.stringify(run(),null,2));
