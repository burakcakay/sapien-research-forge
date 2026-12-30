/* Xi-NEXUS NX-01 P3/G0 | 2026-12-30 | parent 642156b1c37388b9e23d29bd8071aae2d5abef9e
Source: d010c086350778f9b96356bce40cca22bf050dcb path/DAG result and 642156b1c37388b9e23d29bd8071aae2d5abef9e depth2 source blob d61a0391267cfe6768d7ce3e68c9254cb7412320. Pinned ordered binary source matched exactly; larger models synthetic, not historical OMEGA-006.
Analytic derivation: total nonempty may-transition rows, modular-sum source with q residuals per noninitial cut, width q. Let d>=2, A=q+(d-1)q^2. Eliminate root via unit resolution and a contiguous suffix of k reach layers, retaining cut t=d-k if 1<=k<d. Every forbidden suffix path yields one negative clause on its k transition variables and the cut reach variable. Distinct clauses because transition variables include layer, state, input, next state, and cut variable fixes source residue. Remaining prefix clauses are unchanged except root unit elimination. Count C(0)=D-1, C(k)=A+q^2+(d-k-1)q^4+(q-1)q^(2k+1) for 1<=k<d; C(d)=A+(q-1)q^(2d-1). Both directions: any source extension satisfies path blockers by induction; a projected satisfying assignment extends by propagating retained reach through the eliminated suffix (and root=true); blockers ensure no wrong terminal is reached. This preserves transition projection, not all auxiliary assignments. For 1<=k<d-1, C(k+1)-C(k)=(q-1)q^(2k+1)(q^2-1)-q^4>0. C(0)-C(1)=q^3+q(q-1)>0. Correction to first commit e4e7e3d2c8b653e7731595bf808cb2f7f5d14de7: the initial explanatory comment omitted the terminal exclusions q(q-1); executable counts and all recorded finite results were already correct. C(d)=C(d-1)-q^2. For d=2 full projection wins; for d>=3 C(d)>C(1), since at d=3 the difference is (q-1)q^3(q^2-1)-q^4-q^2>0 and grows with d. Thus k=1 is unique count optimum in THIS suffix-block family when d>=3, not all CNFs or all elimination orders. General DP and simple nonincreasing BVE (dedup, no subsumption/gate extraction) are comparators, not industrial strength. Reference: Een/Biere 2005 DOI 10.1007/11499107_5. Finite tests compare generated formula to independent generic DP, and explicit word operational oracle using least reachable extension; no external LRAT/formal proof. Times coarse single run, not speed claim; peak clause count not RAM. No physical copy, energy, dependency cost. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: selective noncontiguous cut elimination with proof-carrying cost bound vs full BVE including subsumption; no historical provenance promotion.
Executed raw results: {"profiles":[{"q":2,"d":2,"source":29,"sizes":[28,18,14],"dpPairs":[4,12,24],"peaks":[29,29,29],"best":2,"bve":{"clauses":14,"removed":9,"pairs":24,"peak":29},"combinedMs":2},{"q":2,"d":3,"source":49,"sizes":[48,38,46,42],"dpPairs":[4,12,44,60],"peaks":[49,49,49,49],"best":1,"bve":{"clauses":34,"removed":9,"pairs":60,"peak":49},"combinedMs":5},{"q":2,"d":4,"source":69,"sizes":[68,58,66,146,142],"dpPairs":[4,12,44,172,188],"peaks":[69,69,69,146,142],"best":1,"bve":{"clauses":54,"removed":9,"pairs":124,"peak":69},"combinedMs":11},{"q":2,"d":5,"source":89,"sizes":[88,78,86,166,534,530],"dpPairs":[4,12,44,172,620,636],"peaks":[89,89,89,166,534,530],"best":1,"bve":{"clauses":74,"removed":9,"pairs":188,"peak":89},"combinedMs":29},{"q":3,"d":2,"source":109,"sizes":[108,75,66],"dpPairs":[9,63,162],"peaks":[109,109,109],"best":2,"bve":{"clauses":66,"removed":19,"pairs":162,"peak":109},"combinedMs":12},{"q":3,"d":3,"source":199,"sizes":[198,165,516,507],"dpPairs":[9,63,549,630],"peaks":[199,199,516,507],"best":1,"bve":{"clauses":156,"removed":19,"pairs":630,"peak":199},"combinedMs":57},{"q":3,"d":4,"source":289,"sizes":[288,255,606,4413,4404],"dpPairs":[9,63,549,4923,5004],"peaks":[289,289,606,4413,4404],"best":1,"bve":{"clauses":246,"removed":19,"pairs":1359,"peak":289},"combinedMs":264},{"q":4,"d":2,"source":305,"sizes":[304,228,212],"dpPairs":[16,208,576],"peaks":[305,305,305],"best":2,"bve":{"clauses":212,"removed":33,"pairs":576,"peak":305},"combinedMs":90},{"q":4,"d":3,"source":577,"sizes":[576,500,3124,3108],"dpPairs":[16,208,3280,3536],"peaks":[577,577,3124,3108],"best":1,"bve":{"clauses":484,"removed":33,"pairs":3536,"peak":577},"combinedMs":432}],"exactSets":37,"assignments":59049,"valid":4,"semanticChecks":236196,"lifts":59049,"sourceMutationControls":2,"semanticMs":6579}
*/
function experiment(){
 const A=(x,m)=>{if(!x)throw Error(m)}, I=n=>Array.from({length:n},(_,i)=>i), norm=c=>[...new Set(c)].sort((a,b)=>a-b), key=c=>norm(c).join(","), canon=F=>[...new Set(F.map(key))].sort().join(";");
 function build(q,d){
  let n=0;const rows=[],T=I(d).map(t=>I(t===0?1:q).map(i=>I(q).map(a=>{const row=I(q).map(()=>++n);rows.push(row);return row;})));
  // first layer ordering is a then j; subsequent layers i,a,j.
  const R=I(d+1).map(t=>I(t===0?1:q).map(r=>I(t===0?1:q).map(()=>++n)));
  const F=rows.map(c=>c.slice());F.push([R[0][0][0]]);
  for(let t=0;t<d;t++)for(const r of I(t===0?1:q))for(const a of I(q))for(const i of I(t===0?1:q))for(const j of I(q))F.push([-R[t][r][i],-T[t][i][a][j],R[t+1][(r+a)%q][j]]);
  for(const r of I(q))for(const j of I(q))if(r!==j)F.push([-R[d][r][j]]);
  return {q,d,T,R,F,rows,n};
 }
 const fixed=[[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13],[-13,-1,14],[-13,-2,15],[-13,-3,16],[-13,-4,17],[-14,-5,18],[-14,-6,19],[-15,-9,18],[-15,-10,19],[-14,-7,20],[-14,-8,21],[-15,-11,20],[-15,-12,21],[-16,-5,20],[-16,-6,21],[-17,-9,20],[-17,-10,21],[-16,-7,18],[-16,-8,19],[-17,-11,18],[-17,-12,19],[-19],[-20]];
 A(JSON.stringify(build(2,2).F)===JSON.stringify(fixed),"pinned predecessor ordered clause mismatch");
 function expected(z,k){
  const {q,d,T,R,rows}=z,t=d-k,G=rows.map(c=>c.slice());
  if(t>0){
   for(const a of I(q))for(const j of I(q))G.push([-T[0][0][a][j],R[1][a][j]]);
   for(let l=1;l<t;l++)for(const r of I(q))for(const a of I(q))for(const i of I(q))for(const j of I(q))G.push([-R[l][r][i],-T[l][i][a][j],R[l+1][(r+a)%q][j]]);
  }
  if(k===0){for(const r of I(q))for(const j of I(q))if(r!==j)G.push([-R[d][r][j]]);}
  else{
   function walk(l,r,i,cl){if(l===d){if(r!==i)G.push(cl);return;}for(const a of I(q))for(const j of I(q))walk(l+1,(r+a)%q,j,[...cl,-T[l][i][a][j]]);}
   if(t===0)walk(0,0,0,[]);else for(const r of I(q))for(const i of I(q))walk(t,r,i,[-R[t][r][i]]);
  }
  return G;
 }
 function dp(F,vars,bounded=false){
  let cur=F.map(norm), pending=[...vars],pairs=0,peak=cur.length,removed=0;
  while(pending.length){
   const counts=p=>{let a=0,b=0;for(const c of cur){if(c.includes(p))a++;if(c.includes(-p))b++;}return a*b;};
   const ranked=pending.map(p=>[counts(p),p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let chosen=null;
   for(const [,p] of ranked){
    const pos=cur.filter(c=>c.includes(p)),neg=cur.filter(c=>c.includes(-p));
    const rest=cur.filter(c=>!c.includes(p)&&!c.includes(-p)),map=new Map(rest.map(c=>[key(c),c]));
    for(const a of pos)for(const b of neg){pairs++;const c=norm([...a.filter(x=>x!==p),...b.filter(x=>x!==-p)]);if(!c.some(x=>c.includes(-x)))map.set(key(c),c);}
    if(!bounded||map.size<=cur.length){chosen=p;cur=[...map.values()];break;}
   }
   if(chosen===null)break;
   pending=pending.filter(p=>p!==chosen);removed++;peak=Math.max(peak,cur.length);
  }
  return {cur,pairs,peak,removed};
 }
 const count=(q,d,k)=>{const alo=q+(d-1)*q*q;if(k===d)return alo+(q-1)*q**(2*d-1);if(k===0)return (d-1)*(q*q+q**4)+2*q*q;return alo+q*q+(d-k-1)*q**4+(q-1)*q**(2*k+1);};
 const profiles=[], panels=[[2,2],[2,3],[2,4],[2,5],[3,2],[3,3],[3,4],[4,2],[4,3]];let exactSets=0;
 for(const [q,d] of panels){
  const z=build(q,d),sizes=[],dpPairs=[],peaks=[],clock=Date.now();
  A(z.F.length===count(q,d,0)+1,"source count");
  for(let k=0;k<=d;k++){
   const vars=[z.R[0][0][0],...z.R.slice(Math.max(1,d-k+1)).flat(2)];
   const actual=dp(z.F,vars),G=expected(z,k);
   A(canon(actual.cur)===canon(G),"DP mismatch "+q+","+d+","+k);
   A(G.length===count(q,d,k)&&new Set(G.map(key)).size===G.length,"count/duplicates");exactSets++;
   sizes.push(G.length);dpPairs.push(actual.pairs);peaks.push(actual.peak);
  }
  const best=sizes.indexOf(Math.min(...sizes));A(best===(d===2?d:1),"crossover");
  const b=dp(z.F,z.R.flat(2),true);
  profiles.push({q,d,source:z.F.length,sizes,dpPairs,peaks,best,bve:{clauses:b.cur.length,removed:b.removed,pairs:b.pairs,peak:b.peak},combinedMs:Date.now()-clock});
 }
 // Independent operational oracle uses explicit input words and reachable memories, not CNF.
 const z=build(2,3),Gs=I(4).map(k=>expected(z,k)), words=I(8).map(w=>I(3).map(t=>(w>>t)&1));
 const sat=(F,val)=>F.every(c=>c.some(l=>l>0?val(l):!val(-l)));
 let assignments=0,valid=0,semanticChecks=0,lifts=0;
 const start=Date.now();
 for(let m=0;m<3**z.rows.length;m++){
  let h=m;const S=new Set();for(const row of z.rows){const mask=h%3+1;h=Math.floor(h/3);for(let j=0;j<2;j++)if(mask&(1<<j))S.add(row[j]);}
  let ok=true;const reach=new Set([z.R[0][0][0]]);
  for(const w of words){let mem=[0],r=0;for(let t=0;t<3;t++){r=(r+w[t])%2;mem=[...new Set(mem.flatMap(i=>I(2).filter(j=>S.has(z.T[t][i][w[t]][j]))))];for(const i of mem)reach.add(z.R[t+1][r][i]);}if(mem.some(i=>i!==r))ok=false;}
  const val=i=>S.has(i)||reach.has(i);assignments++;if(ok)valid++;
  A(sat(z.F,val)===ok,"source lift");lifts++;
  for(const G of Gs){A(sat(G,val)===ok,"projected least lift");semanticChecks++;}
  // For each partial projection the retained least reachable set is forced by its prefix implications.
 }
 A(valid===4,"(2!)^2 expected");
 // Source mutation control: forbid/allow precisely wrong terminal at residue 0.
 const S=new Set(),R=new Set([z.R[0][0][0]]);
 for(let t=0;t<3;t++)for(const i of I(t===0?1:2))for(const a of I(2))S.add(z.T[t][i][a][(i+a)%2]);
 S.add(z.T[2][0][0][1]);
 for(const w of words){let r=0,mem=[0];for(let t=0;t<3;t++){r=(r+w[t])%2;mem=[...new Set(mem.flatMap(i=>I(2).filter(j=>S.has(z.T[t][i][w[t]][j]))))];for(const i of mem)R.add(z.R[t+1][r][i]);}}
 const val=i=>S.has(i)||R.has(i),deleted=-z.R[3][0][1],mut=z.F.filter(c=>!(c.length===1&&c[0]===deleted));
 A(!sat(z.F,val)&&sat(mut,val)&&!sat(Gs[3],val),"negative source mutation");
 const allAux=z.R.flat(2);A(canon(dp(mut,allAux).cur)!==canon(Gs[3]),"mutated source bound");
 return {profiles,exactSets,assignments,valid,semanticChecks,lifts,sourceMutationControls:2,semanticMs:Date.now()-start};
}
console.log(JSON.stringify(experiment(),null,2));
