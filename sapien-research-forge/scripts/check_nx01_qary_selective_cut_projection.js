/* NX-01 P3/G0 | 2026-12-30 | parent 3dc24b8f94a3e1f48b2a4a6c37e94b71aae9a2b1
Pinned source d010c086350778f9b96356bce40cca22bf050dcb (path/DAG script blob 9a9ebeb94566eb6f089e6be977c227a97da71778); predecessor suffix checker blob 6f91cb7d4fabf3e40783d74c90d56d9de9ccfbbd. Ordered q=2,d=2 clauses matched predecessor. This is a synthetic extension, not historical OMEGA-006.
Theorem (analytic, not formal): q>=2,d>=2, total may-transition rows, fixed width q, modular sum, root unit eliminated. Retain any subset K of complete reach layers 1..d. A=q+(d-1)q^2. Each gap g between retained layers contributes q^(2g+2) implications; first gap contributes q^(2g). Final eliminated gap g contributes (q-1)q^(2g+1), or (q-1)q^(2d-1) if no retained layers. If terminal retained, add q(q-1) units instead. Count is exact for canonical DP without subsumption, because paths have distinct layer-tagged transition literals and boundary literals. Projection equivalence: source implies each gap clause by induction. Conversely, propagate each retained set through eliminated gaps, starting with root true; endpoint clauses force all reached retained endpoints, final blockers exclude wrong outputs. Assign eliminated variables these reachable sets. Retained supersets are permitted. This proves equivalence for every retained-variable assignment, not just transition models.
Minimization: remove retained terminal (strictly reduces count, also when it is the sole retained cut). For any internal gap g>=2, inserting a cut after one step decreases cost since q^(2g+2)>q^4+q^(2g). For a final gap g>=2 from a retained cut, inserting a cut after one step decreases cost since (q-1)q^(2g+1)>q^4+(q-1)q^(2g-1). For first gap g>=3, split after two steps: q^(2g)>q^4+q^(2g-2+2) would be WRONG; instead split one step before endpoint, cost q^(2g-2)+q^4, strictly smaller. A first gap of length 1 followed by an interior gap of length 1 can be merged, saving q^2 (if followed by final gap and d=2, full removal also saves q^2). With no retained cuts and d>=3, inserting cut d-1 decreases cost: (q-1)q^(2d-1)>q^(2d-2)+(q-1)q^3. Thus unique optimum K={2,...,d-1} (empty for d=2); d>=3 count A+(d-2)q^4+(q-1)q^3, d=2 count A+(q-1)q^3. Only whole-layer canonical DP counts; not minimum arbitrary CNF, not all individual-variable orders. Baseline BVE uses min occurrence product, dedup and strict subsumption, no gate extraction, no CDCL. Reference Een/Biere 2005 DOI 10.1007/11499107_5; Li et al IJCAI 2023 DOI 10.24963/ijcai.2023/220. No novelty priority. Timing coarse single run, no speed claim. No formal proof, LRAT, actual Corsa/Olivia, RAM, energy, physical copy, dependency cost. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: certify individual-variable elimination or exploit exact-width permutation symmetry with independent projected equivalence.
Raw executed results: {"profiles":[{"q":2,"d":2,"source":29,"subsets":4,"best":14,"kept":[],"bve":{"clauses":14,"removed":9,"pairs":24,"peak":29},"ms":3},{"q":2,"d":3,"source":49,"subsets":8,"best":34,"kept":[2],"bve":{"clauses":34,"removed":9,"pairs":60,"peak":49},"ms":8},{"q":2,"d":4,"source":69,"subsets":16,"best":54,"kept":[2,3],"bve":{"clauses":54,"removed":9,"pairs":124,"peak":69},"ms":25},{"q":2,"d":5,"source":89,"subsets":32,"best":74,"kept":[2,3,4],"bve":{"clauses":74,"removed":9,"pairs":188,"peak":89},"ms":92},{"q":2,"d":6,"source":109,"subsets":64,"best":94,"kept":[2,3,4,5],"bve":{"clauses":94,"removed":9,"pairs":252,"peak":109},"ms":338},{"q":3,"d":2,"source":109,"subsets":4,"best":66,"kept":[],"bve":{"clauses":66,"removed":19,"pairs":162,"peak":109},"ms":19},{"q":3,"d":3,"source":199,"subsets":8,"best":156,"kept":[2],"bve":{"clauses":156,"removed":19,"pairs":630,"peak":199},"ms":79},{"q":3,"d":4,"source":289,"subsets":16,"best":246,"kept":[2,3],"bve":{"clauses":246,"removed":19,"pairs":1359,"peak":289},"ms":494},{"q":4,"d":2,"source":305,"subsets":4,"best":212,"kept":[],"bve":{"clauses":212,"removed":33,"pairs":576,"peak":305},"ms":152},{"q":4,"d":3,"source":577,"subsets":8,"best":484,"kept":[2],"bve":{"clauses":484,"removed":33,"pairs":3536,"peak":577},"ms":620}],"exactSets":164,"pairs":128585,"assignments":59049,"valid":4,"negative":1}
*/
console.log(JSON.stringify((function run(){
 const A=(b,m)=>{if(!b)throw Error(m)}, I=n=>Array.from({length:n},(_,i)=>i), norm=c=>[...new Set(c)].sort((a,b)=>a-b), key=c=>norm(c).join(","), canon=F=>[...new Set(F.map(key))].sort().join(";");
 function build(q,d){
  let n=0;const rows=[],T=I(d).map(t=>I(t? q:1).map(i=>I(q).map(a=>{let row=I(q).map(()=>++n);rows.push(row);return row})));
  const R=I(d+1).map(t=>I(t?q:1).map(r=>I(t?q:1).map(()=>++n))), F=rows.map(c=>c.slice());
  F.push([R[0][0][0]]);
  for(let t=0;t<d;t++)for(const r of I(t?q:1))for(const a of I(q))for(const i of I(t?q:1))for(const j of I(q))F.push([-R[t][r][i],-T[t][i][a][j],R[t+1][(r+a)%q][j]]);
  for(const r of I(q))for(const i of I(q))if(r!==i)F.push([-R[d][r][i]]);
  return {q,d,rows,T,R,F};
 }
 const fixed=[[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13],[-13,-1,14],[-13,-2,15],[-13,-3,16],[-13,-4,17],[-14,-5,18],[-14,-6,19],[-15,-9,18],[-15,-10,19],[-14,-7,20],[-14,-8,21],[-15,-11,20],[-15,-12,21],[-16,-5,20],[-16,-6,21],[-17,-9,20],[-17,-10,21],[-16,-7,18],[-16,-8,19],[-17,-11,18],[-17,-12,19],[-19],[-20]];
 A(JSON.stringify(build(2,2).F)===JSON.stringify(fixed),"pinned binary order");
 function eliminate(F,p){
  const pos=[],neg=[],rest=new Map();
  for(const c of F){if(c.includes(p))pos.push(c);else if(c.includes(-p))neg.push(c);else rest.set(key(c),c)}
  for(const a of pos)for(const b of neg){let c=norm([...a.filter(x=>x!==p),...b.filter(x=>x!==-p)]);if(!c.some(x=>c.includes(-x)))rest.set(key(c),c)}
  return {F:[...rest.values()],pairs:pos.length*neg.length};
 }
 function sub(F){
  const S=new Set(F.map(key));return F.filter(c=>{
   if(c.length>15)return !F.some(a=>a.length<c.length&&a.every(l=>c.includes(l)));
   for(let m=0;m<(1<<c.length)-1;m++)if(S.has(key(c.filter((_,j)=>m&(1<<j)))))return false;
   return true
  });
 }
 function bve(z){let F=sub(z.F),pending=z.R.flat(2),pairs=0,removed=0,peak=F.length;
  while(pending.length){const occ=p=>F.filter(c=>c.includes(p)).length*F.filter(c=>c.includes(-p)).length;
   let chosen=false;for(const p of [...pending].sort((a,b)=>occ(a)-occ(b)||a-b)){const e=eliminate(F,p);pairs+=e.pairs;const G=sub(e.F);if(G.length<=F.length){F=G;pending=pending.filter(x=>x!==p);removed++;peak=Math.max(peak,F.length);chosen=true;break}}
   if(!chosen)break
  }return {clauses:F.length,removed,pairs,peak}
 }
 function expected(z,K){
  const {q,d,T,R,rows}=z,G=rows.map(c=>c.slice()), stops=[0,...K,...(K.includes(d)?[]:[d])];
  for(let h=1;h<stops.length;h++){const s=stops[h-1],e=stops[h],keep=K.includes(e);
   function walk(t,r,i,c){if(t===e){if(keep)G.push([...c,R[t][r][i]]);else if(r!==i)G.push(c);return}
    for(const a of I(q))for(const j of I(q))walk(t+1,(r+a)%q,j,[...c,-T[t][i][a][j]]);
   }
   if(s===0)walk(0,0,0,[]);else for(const r of I(q))for(const i of I(q))walk(s,r,i,[-R[s][r][i]]);
  }
  if(K.includes(d))for(const r of I(q))for(const i of I(q))if(r!==i)G.push([-R[d][r][i]]);
  return G
 }
 function count(q,d,K){let n=q+(d-1)*q*q,s=0;for(const e of K){n+=q**(2*(e-s)+(s?2:0));s=e}
  return n+(s===d?q*(q-1):(q-1)*q**(2*(d-s)+(s?1:-1)))
 }
 let exactSets=0,pairs=0;const profiles=[];
 for(const [q,d] of [[2,2],[2,3],[2,4],[2,5],[2,6],[3,2],[3,3],[3,4],[4,2],[4,3]]){
  const z=build(q,d),t0=Date.now(),costs=[];
  for(let m=0;m<2**d;m++){const K=I(d).map(i=>i+1).filter(i=>m&(1<<(i-1)));let F=z.F;
   const vars=[z.R[0][0][0],...I(d).map(i=>i+1).filter(i=>!K.includes(i)).reverse().flatMap(i=>z.R[i].flat())];
   for(const p of vars){const e=eliminate(F,p);F=e.F;pairs+=e.pairs}
   const G=expected(z,K),n=count(q,d,K);A(F.length===n&&G.length===n&&canon(F)===canon(G),"set/count "+q+","+d+","+m);exactSets++;costs.push(n);
  }
  const K=I(Math.max(0,d-2)).map(i=>i+2),m=K.reduce((s,t)=>s+(1<<(t-1)),0),best=Math.min(...costs);
  A(costs[m]===best&&costs.filter(x=>x===best).length===1,"unique optimum");
  const baseline=bve(z);profiles.push({q,d,source:z.F.length,subsets:costs.length,best,kept:K,bve:baseline,ms:Date.now()-t0})
 }
 // Independent explicit word/transition semantics, q=2,d=3, arbitrary nonempty rows.
 const z=build(2,3),K=[2],G=expected(z,K),words=I(8).map(w=>I(3).map(t=>(w>>t)&1));
 let assignments=0,valid=0,negative=0;
 const sat=(F,S)=>F.every(c=>c.some(l=>l>0?S.has(l):!S.has(-l)));
 function reach(S){const L=new Set(S);L.add(z.R[0][0][0]);let ok=true;for(const w of words){let mem=[0],r=0;for(let t=0;t<3;t++){r=(r+w[t])%2;mem=[...new Set(mem.flatMap(i=>I(2).filter(j=>S.has(z.T[t][i][w[t]][j]))))];for(const i of mem)L.add(z.R[t+1][r][i])}if(mem.some(i=>i!==r))ok=false}return {L,ok}}
 for(let m=0;m<3**z.rows.length;m++){let v=m,S=new Set();for(const row of z.rows){let mask=v%3+1;v=Math.floor(v/3);for(const j of I(2))if(mask&(1<<j))S.add(row[j])}
  const {L,ok}=reach(S);A(sat(z.F,L)===ok&&sat(G,L)===ok,"operational projection");assignments++;valid+=Number(ok);
 }
 A(valid===4,"four label permutations");
 // Remove terminal prohibition, verify a real false-positive operational assignment.
 let S=new Set();for(let t=0;t<3;t++)for(const i of I(t?2:1))for(const a of I(2))S.add(z.T[t][i][a][(i+a)%2]);S.add(z.T[2][0][0][1]);
 const {L,ok}=reach(S),mut=z.F.filter(c=>!(c.length===1&&c[0]===-z.R[3][0][1]));
 A(!ok&&!sat(G,L)&&sat(mut,L),"mutation source semantics");negative++;
 return {profiles,exactSets,pairs,assignments,valid,negative};
})(),null,2));
