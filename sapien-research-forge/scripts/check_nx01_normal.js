/* NX-01 P3 canonical live-SCC 2-CNF normal form; node check_nx01_normal.js */
function run(){
 const ck=(v,msg="assert")=>{if(!v)throw Error(msg)},bit=i=>1n<<BigInt(i),has=(x,i)=>!!(x&bit(i)),bits=function*(x){while(x){let b=x&-x;yield b.toString(2).length-1;x^=b}}, eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), pair=(i,j)=>i<j?[i,j]:[j,i], key=(i,j)=>pair(i,j).join(","), lit=(x,l)=>has(x,Math.abs(l)-1)===(l>0), sat=(x,F)=>F.every(([a,b])=>lit(x,a)||lit(x,b));
 const all=n=>Array.from({length:2**n},(_,i)=>BigInt(i));
 function closure(D){let R=D.map((_,i)=>bit(i));for(let i=D.length-1;i>=0;i--)for(let j of D[i]){ck(j>i);R[i]|=R[j]}return R}
 function scan(R,X){return R.map(r=>{let v=0n;for(let j of bits(r))v|=X[j];return v})}
 function propagate(D,X){let B=X.slice();for(let i=D.length-1;i>=0;i--)for(let j of D[i])B[i]|=B[j];return B}
 function graph(n,F,b){
  ck(Number.isInteger(n)&&n>=1&&n<=512&&typeof b==="bigint"&&b>=0n&&b<bit(n)&&Array.isArray(F)&&F.every(c=>Array.isArray(c)&&c.length===2&&c.every(l=>Number.isInteger(l)&&l!==0&&Math.abs(l)<=n))&&sat(b,F));
  let G=Array.from({length:n},()=>new Set),rev=G.map(()=>new Set),ex=[];
  for(let [a,d] of F){if(!lit(b,a))[a,d]=[d,a];let i=Math.abs(a)-1,j=Math.abs(d)-1;if(lit(b,d))ex.push([i,j]);else{G[i].add(j);rev[j].add(i)}}
  let seen=new Set,order=[];function visit(i){if(seen.has(i))return;seen.add(i);for(let j of G[i])visit(j);order.push(i)}for(let i=0;i<n;i++)visit(i);
  let p=Array(n).fill(-1),M=[];function assign(i,c){if(p[i]>=0)return;p[i]=c;M[c]|=bit(i);for(let j of rev[i])assign(j,c)}for(let i of order.reverse())if(p[i]<0){M.push(0n);assign(i,M.length-1)}
  let D=M.map(()=>new Set),X=M.map(()=>0n);for(let i=0;i<n;i++)for(let j of G[i])if(p[i]!==p[j])D[p[i]].add(p[j]);for(let [i,j] of ex){X[p[i]]|=bit(p[j]);X[p[j]]|=bit(p[i])}
  return {p,M,D,X}
 }
 function canonical(g){
  let {M,D,X}=g,R=closure(D),B=propagate(D,X),live=R.map((r,i)=>!(r&B[i]));
  let ids=M.map((_,i)=>i).filter(i=>live[i]), A=[],E=[];
  for(let i of ids)for(let j of D[i])if(live[j]&&![...D[i]].some(k=>k!==j&&has(R[k],j)))A.push([i,j]);
  let edges=[];for(let i of ids)for(let j of bits(X[i]))if(live[j]&&i<j)edges.push([i,j]);
  function dominates(a,b){return (has(R[a[0]],b[0])&&has(R[a[1]],b[1]))||(has(R[a[0]],b[1])&&has(R[a[1]],b[0]))}
  for(let a of edges)if(!edges.some(b=>a!==b&&dominates(a,b)))E.push(a);
  A.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);E.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  let free=new Set(ids);for(let [i,j] of [...A,...E]){free.delete(i);free.delete(j)}
  return {R,B,live,ids,A,E,basis:[...free].map(i=>M[i]).sort((a,b)=>a<b?-1:a>b?1:0)}
 }
 function model(g,T,x){let u=0n;for(let i of T.ids){let z=x&g.M[i];if(z&&z!==g.M[i])return false;if(z)u|=bit(i)}if(g.M.some((m,i)=>!T.live[i]&&!!(x&m)))return false;return valid(T.A,T.E,u)}
 function valid(A,E,u){return A.every(([i,j])=>!has(u,i)||has(u,j))&&E.every(([i,j])=>!has(u,i)||!has(u,j))}
 function rank(rows,n){let r=0,a=rows.slice();for(let i=0;i<n;i++){let j=a.findIndex((x,k)=>k>=r&&has(x,i));if(j<0)continue;[a[r],a[j]]=[a[j],a[r]];for(let k=r+1;k<a.length;k++)if(has(a[k],i))a[k]^=a[r];r++}return r}
 const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
 // Independent literal truth-table oracle for P1 K, without using the producer's graph.
 function kernelRows(n,F,S){
  let supports=new Set(Array.from({length:n},(_,i)=>String(i)));for(let [a,b] of F){let i=Math.abs(a)-1,j=Math.abs(b)-1;supports.add(i===j?String(i):key(i,j))}
  let K=[];for(let q of supports){let I=q.split(",").map(Number),mask=I.reduce((m,i)=>m|bit(i),0n),P=new Set(S.map(x=>x&mask)),V=all(I.length).map(v=>I.reduce((m,i,j)=>m|(has(v,j)?bit(i):0n),0n)),H=V.filter(d=>[...P].every(x=>P.has(x^d)));for(let k of V)if(H.every(d=>!parity(k&d)))K.push(k)}return K
 }
 function span(B){let s=[0n];for(let b of B)s=s.concat(s.map(x=>x^b));return new Set(s)}
 // Independently reconstruct the poset and incompatibility relation from actual quotient models.
 function oracle(g,T,S,b){
  let U=S.map(x=>g.M.reduce((u,m,i)=>u|((x^b)&m?bit(i):0n),0n));
  let ids=T.ids, le=(i,j)=>U.every(u=>!has(u,i)||has(u,j)), bad=(i,j)=>U.every(u=>!has(u,i)||!has(u,j)), A=[], E=[];
  for(let i of ids)for(let j of ids)if(i!==j&&le(i,j)&&!ids.some(k=>k!==i&&k!==j&&le(i,k)&&le(k,j)))A.push([i,j]);
  for(let i of ids)for(let j of ids)if(i<j&&bad(i,j)&&!ids.some(k=>k!==i&&le(i,k)&&bad(k,j))&&!ids.some(k=>k!==j&&le(j,k)&&bad(i,k)))E.push([i,j]);
  return {A,E,U}
 }
 // For each canonical clause, provide a concrete deletion separator (only that clause need fail).
 function witnesses(g,T){let ans=[];for(let [i,j] of T.A){let u=T.R[i]&~bit(j); // not generally closed: use reach after removing this cover.
   let D=g.M.map(()=>new Set);for(let [a,b] of T.A)if(a!==i||b!==j)D[a].add(b);u=closure(D)[i];ans.push({u,i,j,type:"arc"})}
  for(let [i,j] of T.E)ans.push({u:T.R[i]|T.R[j],i,j,type:"ex"});return ans}
 function verifyWitness(T,w){let {u,i,j,type}=w;let A=T.A.filter(([a,b])=>type!=="arc"||a!==i||b!==j),E=T.E.filter(([a,b])=>type!=="ex"||a!==i||b!==j);return valid(A,E,u)&&!valid(T.A,T.E,u)}
 let count={relations:0,bases:0,full_membership_checks:0,kernel_checks:0,canonical_oracle_cases:0,indispensability_witnesses:0,rejected_mutations:0,random_formulas:0,recurrence_rows:0,small_formula_candidates:0,small_quotient_relations:0},seed=20261203;
 function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function examine(n,F,S,bs){let V=all(n),set=new Set(S),K=kernelRows(n,F,S),h=n-rank(K,n);for(let b of bs){let g=graph(n,F,b),T=canonical(g),O=oracle(g,T,S,b),H=span(T.basis);
   ck(T.B.every((x,i)=>x===scan(T.R,g.X)[i]));count.recurrence_rows+=T.B.length;ck(eq(T.A,O.A)&&eq(T.E,O.E));count.canonical_oracle_cases++;count.bases++;
   ck(T.basis.length===h&&T.basis.every(x=>K.every(k=>!parity(k&x))));
   for(let x of V){ck(model(g,T,x^b)===set.has(x));count.full_membership_checks++;ck(H.has(x)===K.every(k=>!parity(k&x))&&H.has(x)===S.every(y=>set.has(y^x)));count.kernel_checks++}
   let W=witnesses(g,T);for(let w of W){ck(verifyWitness(T,w));count.indispensability_witnesses++}
   // Independent oracle rejects a removed or extraneous canonical clause and bad external basis.
   for(let [kind,arr] of [["A",T.A],["E",T.E]])if(arr.length){let mut={...T,[kind]:arr.slice(1)};ck(!eq(mut[kind],O[kind]));let w=W.find(w=>w.type===(kind==="A"?"arc":"ex"));ck(valid(mut.A,mut.E,w.u));count.rejected_mutations++}
   let wrong=T.basis.length?T.basis.slice(1):[1n];ck(wrong.length!==h);count.rejected_mutations++;
 }}
 function clauses(n){let L=Array.from({length:2*n},(_,i)=>i%2?-(1+(i>>1)):1+(i>>1));return L.flatMap((a,i)=>L.slice(i).map(b=>[a,b]))}
 for(let n=1;n<=3;n++){let V=all(n),L=clauses(n);for(let m=1;m<2**V.length;m++){let S=V.filter((_,i)=>m&(1<<i)),F=L.filter(c=>S.every(x=>sat(x,[c])));if(V.filter(x=>sat(x,F)).length===S.length){count.relations++;examine(n,F,S,S)}}}
 for(let n=4;n<=7;n++)for(let z=0;z<20;z++){let V=all(n),b=BigInt(rnd(2**n)),L=clauses(n).filter(c=>sat(b,[c])),F=[];for(let i=0;i<3*n;i++)F.push(L.splice(rnd(L.length),1)[0]);let S=V.filter(x=>sat(x,F));examine(n,F,S,[b]);count.random_formulas++}
 // Exhaustive alternative formula universe on <=3 fixed live, distinct quotient coordinates.
 for(let n=1;n<=3;n++){let V=all(n),L=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j)L.push([-i-1,j+1]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)L.push([-i-1,-j-1]);let groups=new Map;
  for(let m=0;m<2**L.length;m++){let F=L.filter((_,i)=>m&(1<<i)),S=V.filter(x=>sat(x,F));count.small_formula_candidates++;let g=graph(n,F,0n),T=canonical(g);if(T.ids.length!==n||g.M.length!==n)continue;let s=S.map(String).join(","),o=groups.get(s)||{min:Infinity,k:0,canonical:T.A.length+T.E.length};if(F.length<o.min){o.min=F.length;o.k=1}else if(F.length===o.min)o.k++;ck(o.canonical===T.A.length+T.E.length);groups.set(s,o)}
  for(let o of groups.values()){ck(o.min===o.canonical&&o.k===1);count.small_quotient_relations++}
 }
 // Negative profile: all-negative complete graph has no redundant exclusions; quadratic output.
 let tight=[];for(let n of [4,8,16,32]){let F=[];for(let i=1;i<=n;i++)for(let j=i+1;j<=n;j++)F.push([-i,-j]);let T=canonical(graph(n,F,0n));ck(T.E.length===n*(n-1)/2&&T.A.length===0);tight.push({n,clauses:T.E.length})}
 let bench=[];for(let n of [64,128,256,512]){let D=Array.from({length:n},(_,i)=>new Set(i+1<n?[i+1]:[])),X=Array(n).fill(0n);for(let i=0;i<n;i++){let j=rnd(n);X[i]|=bit(j);X[j]|=bit(i)}let R=closure(D);ck(scan(R,X).every((x,i)=>x===propagate(D,X)[i]));let reps=10;
  function ms(f){let ts=[];for(let k=0;k<5;k++){let t=Date.now();for(let i=0;i<reps;i++)f();ts.push(Date.now()-t)}return ts.sort((a,b)=>a-b)[2]}
  bench.push({n,edges:n-1,reps_per_batch:reps,scan_or_count:n*(n+1)/2,dag_or_count:n-1,scan_ms:ms(()=>scan(R,X)),dag_ms:ms(()=>propagate(D,X))})
 }
 return {count,tight,bench,status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_EXPERIMENT",seed_initial:20261203,scope:"V8, integer-ms timings; no Corsa, no formal proof, no overall speedup"}
}
console.log(JSON.stringify(run(),null,2));
