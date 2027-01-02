/* NX-01 P3 | 2026-12-30 | SYNTHETIC | parent b2225dab56a329338ef0c74947c9c0cdcf0c0421 | draft PR #27
Scope: new q=4 partial two-read directed path with source X={v0..v4,u0..u4,z}, queries A indexed by 20 edges of Mycielski(C5), outputs Z4. Each edge query constrains only its endpoints to j mod 4 and (j+1) mod 4. Total deterministic encoder E:X-> [k] and decoder D:[k] x A -> Z4 must satisfy every defined cell. All-path nonempty set-valued architectures have the same existence condition by selecting one successor per nonempty set. A valid deterministic encoder is exactly a proper graph coloring: each conflict pair needs different memory, and any color class has consistent partial decoder cells, arbitrarily complete undefined entries. This is not a count of all nondeterministic architectures. Triangle-free graph has clique number 2, but chromatic number 4. Proof: 4-color by a 3-coloring of C5, give each twin its base color and apex fourth color. In a hypothetical 3-coloring, rename apex color 2. Twins cannot use 2. Replace each base vertex with color 2 by its twin color; adjacent base vertices cannot both initially have 2, and the twin is adjacent to every neighbor of its base vertex. This yields a 2-coloring of C5, contradiction. Deleting only the apex obligation for edge u0-z permits explicit 3-coloring [2,0,1,0,1,2,0,1,0,1,2]. Expected outcomes before execution: 0 k=3, positive k=4, positive relaxed k=3; no exact count assumed. Independent ordered CNF reconstruction from edge list compared with source-derived CNF, exact DIMACS text in memory. k-width CNF: n ALO + n*binom(k,2) AMO + k*|E| conflicts; all one-hot maps independently scanned, local Boolean masks exhaustively verify each one-hot block. Single missing conflict clause admits the explicit relaxed witness even against unchanged source; independent expected sequence rejects. This is a fresh synthetic source->CNF binding, not the historical OMEGA-006 or an LRAT proof. Historical qary script at d010c086350778f9b96356bce40cca22bf050dcb blob 9a9ebeb94566eb6f089e6be977c227a97da71778 only counts encodings, not original serialized source/ordered proof input. This run targets the G0-linked source lowering obligation and does not close G0. Prior final spectrum projection remains pending. Classical mathematics: Mycielski 1955 DOI 10.4064/cm-3-2-161-162; Witsenhausen 1976 DOI 10.1109/TIT.1976.1055607. No novelty priority claim. Single V8 wall-time; no optimized baseline or speed claim. RAM/bit ops/energy/dependency/physical copy NOT MEASURED. No external agents or formal proof. NEXT: bind actual historical source and ordered CNF if identified; otherwise independently verify final spectrum projection, not repeat width witness. NX-01 PARTIAL, G0 OPEN/G1 LOCKED.
Executed output: {"status":"FINITE_PASS","q":4,"n":11,"edges":20,"triangles":0,"cases":[{"label":"negative","width":3,"clauses":104,"count":0,"semanticBranches":1416,"fullMaps":177147,"localMasks":88,"witness":null},{"label":"positive","width":4,"clauses":157,"count":12480,"semanticBranches":103748,"fullMaps":4194304,"localMasks":176,"witness":[0,1,0,1,2,0,1,0,1,2,3]},{"label":"relaxed","width":3,"clauses":101,"count":30,"semanticBranches":1416,"fullMaps":177147,"localMasks":88,"witness":[0,1,0,1,2,0,1,2,1,2,0]}],"queries":79,"missingClauseIndex1":92,"missingClause":[-18,-33],"mutatedWitness":[2,0,1,0,1,2,0,1,0,1,2],"lowerMs":0,"semanticMs":90,"cnfMs":22492,"totalMs":22584}
*/
function experiment(){
 const start=Date.now(),assert=(x,m)=>{if(!x)throw Error(m)},n=11,q=4;
 const pairs=[];for(let i=0;i<5;i++){let j=(i+1)%5;pairs.push([i,j],[5+i,j],[5+j,i],[5+i,10])}
 const edges=pairs.map(e=>e.sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 assert(edges.length===20&&new Set(edges.map(e=>e.join(","))).size===20,"edges");
 const F=Array.from({length:n},()=>Array(edges.length).fill(null));
 edges.forEach(([x,y],j)=>{F[x][j]=j%q;F[y][j]=(j+1)%q});
 const removed=edges.findIndex(([x,y])=>x===5&&y===10),relaxed=F.map(r=>r.slice());relaxed[10][removed]=null;
 const range=n=>Array.from({length:n},(_,i)=>i),V=(x,c,k)=>1+x*k+c;
 function lower(F,k){
  const clauses=[];
  for(let x=0;x<F.length;x++){
   clauses.push(range(k).map(c=>V(x,c,k)));
   for(let c=0;c<k;c++)for(let d=c+1;d<k;d++)clauses.push([-V(x,c,k),-V(x,d,k)]);
  }
  for(let x=0;x<F.length;x++)for(let y=x+1;y<F.length;y++)
   if(F[x].some((a,j)=>a!==null&&F[y][j]!==null&&a!==F[y][j]))for(let c=0;c<k;c++)clauses.push([-V(x,c,k),-V(y,c,k)]);
  return clauses;
 }
 // Separate reconstruction from the declared edge list, not lower().
 function expected(edges,k){
  const rows=Array.from({length:n},(_,x)=>Array.from({length:k},(_,c)=>x*k+c+1));
  const head=rows.flatMap(r=>[r,...r.flatMap((v,i)=>r.slice(i+1).map(u=>[-v,-u]))]);
  return head.concat(edges.flatMap(([x,y])=>rows[x].map((v,i)=>[-v,-rows[y][i]])));
 }
 function dimacs(clauses,k){return `p cnf ${n*k} ${clauses.length}\n`+clauses.map(c=>c.join(" ")+" 0\n").join("")}
 function sat(clauses,k,e){
  return clauses.every(row=>row.some(l=>{const v=Math.abs(l)-1,yes=e[Math.floor(v/k)]===v%k;return l>0?yes:!yes}));
 }
 // Direct semantic decoder completion: no graph or CNF given to this routine.
 function semantic(F,k){
  const enc=[],D=Array.from({length:k},()=>Array(F[0].length).fill(null));
  let visited=0,count=0,first=null;
  function dfs(x){
   if(x===F.length){count++;if(!first)first={enc:enc.slice(),dec:D.map(r=>r.slice())};return}
   for(let c=0;c<k;c++){visited++;let r=D[c],changed=[],ok=true;
    for(let j=0;j<r.length;j++){const a=F[x][j];if(a===null)continue;if(r[j]===null){r[j]=a;changed.push(j)}else if(r[j]!==a){ok=false;break}}
    if(ok){enc.push(c);dfs(x+1);enc.pop()}for(const j of changed)r[j]=null;
   }
  }dfs(0);return {count,visited,first};
 }
 // Independently evaluate the conflict clauses on every complete one-hot map.
 // Exactly-one clause block is separately exhaustively tested on local Boolean masks.
 function exhaustive(clauses,k){
  const stride=1+k*(k-1)/2,tail=clauses.slice(n*stride).map(r=>r.map(l=>{assert(l<0,"negative conflict literal");let v=-l-1;return [Math.floor(v/k),v%k]}));
  let local=0;for(let x=0;x<n;x++)for(let m=0;m<2**k;m++){
   const truth=clauses.slice(x*stride,(x+1)*stride).every(row=>row.some(l=>{let bit=(m>>(Math.abs(l)-1)%k)&1;return l>0?bit===1:bit===0}));
   assert(truth===(m>0&&(m&(m-1))===0),"exactly one");local++;
  }
  let count=0,enc=Array(n).fill(0),tested=k**n;
  for(let i=0;i<tested;i++){
   let ok=true;for(let t=0;t<tail.length;t++){const [[x,a],[y,b]]=tail[t];if(enc[x]===a&&enc[y]===b){ok=false;break}}
   if(ok)count++;
   for(let x=0;x<n;x++){if(++enc[x]<k)break;enc[x]=0}
  }return {count,tested,local}
 }
 const cases=[];let semanticMs=0,cnfMs=0,lowerMs=0,queries=0;
 for(const [label,src,k,es,expect] of [["negative",F,3,edges,0],["positive",F,4,edges,1],["relaxed",relaxed,3,edges.filter((_,i)=>i!==removed),1]]){
  let t=Date.now(),C=lower(src,k);assert(dimacs(C,k)===dimacs(expected(es,k),k),"ordered source/CNF mismatch");lowerMs+=Date.now()-t;
  t=Date.now();const a=semantic(src,k);semanticMs+=Date.now()-t;
  t=Date.now();const b=exhaustive(C,k);cnfMs+=Date.now()-t;
  assert(a.count===b.count&&(expect?a.count>0:a.count===0),"semantic/CNF disagreement");
  if(a.first){assert(sat(C,k,a.first.enc),"positive clause replay");for(let x=0;x<n;x++)for(let j=0;j<src[x].length;j++)if(src[x][j]!==null){assert(a.first.dec[a.first.enc[x]][j]===src[x][j],"decoder execution");queries++}}
  cases.push({label,width:k,clauses:C.length,count:a.count,semanticBranches:a.visited,fullMaps:b.tested,localMasks:b.local,witness:a.first?.enc??null});
 }
 // Predeclared explicit relaxed witness, and a one-clause missing-binding false positive.
 const witness=[2,0,1,0,1,2,0,1,0,1,2],C=lower(F,3),target=[-V(5,2,3),-V(10,2,3)],idx=C.findIndex(r=>r.join(",")===target.join(","));
 assert(idx>=0&&!sat(C,3,witness)&&sat(lower(relaxed,3),3,witness),"relaxed witness");
 const bad=C.filter((_,i)=>i!==idx);assert(sat(bad,3,witness)&&dimacs(bad,3)!==dimacs(expected(edges,3),3),"single clause missing");
 const conflict=Array.from({length:n},()=>Array(n).fill(false));for(const [x,y] of edges)conflict[x][y]=conflict[y][x]=true;
 let triangles=0;for(let x=0;x<n;x++)for(let y=x+1;y<n;y++)for(let z=y+1;z<n;z++)if(conflict[x][y]&&conflict[y][z]&&conflict[x][z])triangles++;
 assert(triangles===0,"triangle free");
 return {status:"FINITE_PASS",q,n,edges:edges.length,triangles,cases,queries,missingClauseIndex1:idx+1,missingClause:target,mutatedWitness:witness,lowerMs,semanticMs,cnfMs,totalMs:Date.now()-start};
}
console.log(JSON.stringify(experiment()));
