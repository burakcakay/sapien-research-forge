/* Ξ-NEXUS NX-01 P3/G0, 2026-12-30 TR. Parent 94e97eb3c9cb0745801a2aba56f1788681344061; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27. Prior ordered source blob 7200539e84346c7e989a06709d31d249a93d042f. Fixed reconstructed binary depth-2 XOR may-transition model, not original OMEGA-006 or historical DIMACS bytes.
Analytic proof: F=G and deleted clauses, where G keeps every clause except those with positive correct-terminal reach heads 18/21. Those heads never occur negatively. Any model of G can be repaired to a model of F by setting 18 and 21 true, keeping all T bits fixed; F implies G by subset. In the q-ary modular-sum DAG (q residuals and q candidate memory states at penultimate layer, q inputs), the same pure positive correct-terminal heads allow removing q^3 clauses, for q>=2,d>=2 under fixed terminal output labeling. This is an upper bound, not general minimum. Known pure-literal existential elimination; independent scoped application, not priority.
Minimum subset proof: a source-invalid assignment violating only clause i proves every projection-equivalent subset must include i. Here 21 such witnesses plus the repaired 21-clause subset establish a unique minimum over original clauses. Full-model equivalence is distinct; exhaustively test 256 remaining choices after mandatory clauses are forced. Full-model optimum over original subset only, not arbitrary CNF. Independent direct trajectory oracle, full assignment enumeration and pure-head repair. No LRAT, external Corsa, formal proof, benchmark/RAM/energy/copy cost, or general complexity breakthrough. Literature: Lang/Liberatore/Marquis JAIR 18 (2003) formula-variable independence and forgetting; Belov/Janota/Lynce/Marques-Silva CP 2012 DOI 10.1007/978-3-642-33558-7_14. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: independently check source-bound proof for q-ary pure-head reduction (wrong-terminal units resolution) and compare optimized baseline; no historical proof claim.
Actual execution output: {"status":"FINITE_PASS","variables":21,"clauses":29,"valuations":2097152,"sourceMasks":4096,"sourceProjection":[1689,2406],"mandatory":[1,2,3,4,5,6,7,8,9,10,11,13,15,16,18,20,22,25,27,28,29],"omit":[12,14,17,19,21,23,24,26],"witnesses":[{"clause":1,"transition":1380,"reach":297},{"clause":2,"transition":1425,"reach":291},{"clause":3,"transition":2374,"reach":301},{"clause":4,"transition":2342,"reach":301},{"clause":5,"transition":2150,"reach":301},{"clause":6,"transition":358,"reach":301},{"clause":7,"transition":1365,"reach":0},{"clause":8,"transition":1381,"reach":297},{"clause":9,"transition":1382,"reach":297},{"clause":10,"transition":1429,"reach":291},{"clause":11,"transition":1433,"reach":291},{"clause":13,"transition":1705,"reach":307},{"clause":15,"transition":2662,"reach":301},{"clause":16,"transition":1625,"reach":307},{"clause":18,"transition":1382,"reach":301},{"clause":20,"transition":2390,"reach":301},{"clause":22,"transition":1433,"reach":307},{"clause":25,"transition":2470,"reach":301},{"clause":27,"transition":2713,"reach":307},{"clause":28,"transition":1445,"reach":331},{"clause":29,"transition":1365,"reach":171}],"fullModels":2,"reducedModels":8,"extraFullModels":6,"extraExample":{"transition":2406,"reach":13},"repairChecks":8,"subsetChecks":256,"projectionMin":21,"projectionMinCount":1,"fullMin":25,"fullMinChoices":[[12,14,17,19],[12,14,17,21],[12,14,19,23],[12,14,21,23],[12,17,19,24],[12,17,21,24],[12,19,23,24],[12,21,23,24],[14,17,19,26],[14,17,21,26],[14,19,23,26],[14,21,23,26],[17,19,24,26],[17,21,24,26],[19,23,24,26],[21,23,24,26]]}
*/
function run(F){
 const A=(b,m)=>{if(!b)throw Error(m)};
 const bit=(m,i)=>(m>>>(i-1))&1;
 // Direct source oracle: all four input words and all may-transition paths.
 function valid(t){
  for(let i=0;i<6;i++)if(!(t&(3<<(2*i))))return false;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   if(bit(t,1+2*a+i)&&bit(t,5+4*i+2*b+j)&&j!==(a^b))return false;
  return true;
 }
 const expected=Array.from({length:4096},(_,t)=>valid(t));
 const cs=F.map(c=>{let p=0,n=0;for(const l of c){if(l>0)p|=1<<(l-1);else n|=1<<(-l-1)}return [p,n]});
 const full=(1<<F.length)-1, badWitness=Array(F.length).fill(null), masks=new Uint32Array(1<<21);
 const good=new Set(), original=[];
 function violated(m){let v=0;for(let i=0;i<cs.length;i++){const [p,n]=cs[i];if(!(m&p)&&(m&n)===n)v|=1<<i}return v;}
 for(let m=0;m<masks.length;m++){
  const v=violated(m);masks[m]=v;
  if(!v){original.push(m);good.add(m&4095)}
  else if(!expected[m&4095] && (v&(v-1))===0){const i=31-Math.clz32(v);if(badWitness[i]===null)badWitness[i]=m}
 }
 for(let t=0;t<4096;t++)A(good.has(t)===expected[t],"original source equivalence");
 const mandatory=badWitness.flatMap((m,i)=>m===null?[]:[i+1]), omit=badWitness.flatMap((m,i)=>m===null?[i+1]:[]);
 const M=mandatory.reduce((v,i)=>v|(1<<(i-1)),0);
 A(mandatory.length===21&&omit.join(",")==="12,14,17,19,21,23,24,26","expected partition");
 // Independent semantic check: deleted clauses have only positive terminal heads 18/21.
 A(omit.every(i=>F[i-1].filter(l=>l>0).length===1&&[18,21].includes(F[i-1].find(l=>l>0))),"pure heads");
 A(mandatory.every(i=>F[i-1].every(l=>l!==-18&&l!==-21)),"no negative heads");
 const kept=[], projected=new Set(); let repaired=0;
 for(let m=0;m<masks.length;m++)if(!(masks[m]&M)){
  kept.push(m);projected.add(m&4095);
  const lifted=m|(1<<17)|(1<<20);
  A(violated(lifted)===0&&(lifted&4095)===(m&4095),"repair");repaired++;
 }
 for(let t=0;t<4096;t++)A(projected.has(t)===expected[t],"joint projection");
 for(const i of mandatory){const m=badWitness[i-1];A(!valid(m&4095)&&violated(m)===(1<<(i-1)),"indispensable witness")}
 const extra=kept.filter(m=>masks[m]!==0);A(extra.length>0,"full model distinction");
 // Exhaustively compare all superformulas of mandatory core; all other subsets already excluded by witnesses.
 let fullMin=Infinity, fullMinChoices=[], projectionMin=Infinity, projectionMinCount=0;
 for(let b=0;b<(1<<omit.length);b++){
  let k=M,count=mandatory.length, chosen=[];
  for(let i=0;i<omit.length;i++)if(b&(1<<i)){k|=1<<(omit[i]-1);count++;chosen.push(omit[i])}
  const accepts=kept.filter(m=>!(masks[m]&k));
  A(accepts.every(m=>valid(m&4095))&&new Set(accepts.map(m=>m&4095)).size===good.size,"superformula projection");
  if(count<projectionMin){projectionMin=count;projectionMinCount=1}else if(count===projectionMin)projectionMinCount++;
  if(accepts.length===original.length){
   if(count<fullMin){fullMin=count;fullMinChoices=[chosen]}else if(count===fullMin)fullMinChoices.push(chosen);
  }
 }
 return {status:"FINITE_PASS",variables:21,clauses:F.length,valuations:masks.length,sourceMasks:4096,sourceProjection:[...good].sort((a,b)=>a-b),mandatory,omit,witnesses:mandatory.map(i=>({clause:i,transition:badWitness[i-1]&4095,reach:badWitness[i-1]>>>12})),fullModels:original.length,reducedModels:kept.length,extraFullModels:extra.length,extraExample:{transition:extra[0]&4095,reach:extra[0]>>>12},repairChecks:repaired,subsetChecks:1<<omit.length,projectionMin,projectionMinCount,fullMin,fullMinChoices};
}
console.log(JSON.stringify(run([[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13],[-13,-1,14],[-13,-2,15],[-13,-3,16],[-13,-4,17],[-14,-5,18],[-14,-6,19],[-15,-9,18],[-15,-10,19],[-14,-7,20],[-14,-8,21],[-15,-11,20],[-15,-12,21],[-16,-5,20],[-16,-6,21],[-17,-9,20],[-17,-10,21],[-16,-7,18],[-16,-8,19],[-17,-11,18],[-17,-12,19],[-19],[-20]]),null,2));
