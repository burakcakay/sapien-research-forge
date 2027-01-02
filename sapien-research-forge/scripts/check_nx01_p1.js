// NX-01/P1 standalone, synthetic, no dependencies. Node.js: node check_nx01_p1.js
'use strict';
function require_(b,msg){if(!b)throw new Error(msg)}

function eq(a,b){return JSON.stringify(a)===JSON.stringify(b)}

function validClaim(c){return c&&c.profile==="NX01-P1/2CNF-XOR/v1"&&Number.isSafeInteger(c.n)&&c.n>=1&&c.n<=256&&Array.isArray(c.clauses)&&c.clauses.every(cl=>Array.isArray(cl)&&cl.length>=1&&cl.length<=2&&cl.every(l=>Number.isInteger(l)&&l!==0&&Math.abs(l)<=c.n))}

function litv(l){return 2*(Math.abs(l)-1)+(l>0?1:0)}

function satisfies(c,x){return Array.isArray(x)&&x.length===c.n&&x.every(v=>v===0||v===1)&&c.clauses.every(cl=>cl.some(l=>x[Math.abs(l)-1]===Number(l>0)))}

function supports(c){
 const m=new Map(); for(let i=0;i<c.n;i++)m.set(String(i),[i]);
 for(const cl of c.clauses){let s=[...new Set(cl.map(l=>Math.abs(l)-1))].sort((a,b)=>a-b);m.set(s.join(","),s)}
 return [...m.values()].sort((a,b)=>a.length-b.length||a[0]-b[0]||(a[1]??0)-(b[1]??0))
}

function graph(c,s=[],p=0){
 const g=Array.from({length:2*c.n},()=>[]);
 for(const cl of c.clauses){const u=litv(cl[0]),v=litv(cl[cl.length-1]);g[u^1].push(v);g[v^1].push(u)}
 for(let j=0;j<s.length;j++){let v=2*s[j]+((p>>j)&1);g[v^1].push(v)}
 return g
}

function solve(g){
 const n=g.length,r=Array.from({length:n},()=>[]),seen=Array(n).fill(false),order=[],comp=Array(n).fill(-1);
 for(let u=0;u<n;u++)for(let v of g[u])r[v].push(u);
 function dfs(u){seen[u]=true;for(const v of g[u])if(!seen[v])dfs(v);order.push(u)}
 for(let i=0;i<n;i++)if(!seen[i])dfs(i);
 function back(u,k){comp[u]=k;for(const v of r[u])if(comp[v]<0)back(v,k)}
 let k=0;for(const u of order.reverse())if(comp[u]<0)back(u,k++);
 for(let i=0;i<n;i+=2)if(comp[i]===comp[i+1])return {bad:i};
 return {model:Array.from({length:n/2},(_,i)=>Number(comp[2*i+1]>comp[2*i]))}
}

function path(g,a,b){
 const prev=Array(g.length).fill(-1),q=[a];prev[a]=a;
 for(let i=0;i<q.length&&prev[b]<0;i++)for(const v of g[q[i]])if(prev[v]<0){prev[v]=q[i];q.push(v)}
 require_(prev[b]>=0,"missing path");const out=[b];while(out[out.length-1]!==a)out.push(prev[out[out.length-1]]);return out.reverse()
}

function pathOK(g,p,a,b){return Array.isArray(p)&&p.length>=2&&p.length<=g.length&&p[0]===a&&p[p.length-1]===b&&p.every((v,i)=>Number.isInteger(v)&&v>=0&&v<g.length&&(i===0||g[p[i-1]].includes(v)))}

function project(x,s){return s.reduce((p,i,j)=>p+(x[i]<<j),0)}

function geometry(n,rows){
 const parent=Array.from({length:n},(_,i)=>i),pin=Array(n).fill(false);
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 function join(i,j){i=root(i);j=root(j);if(i!==j)parent[Math.max(i,j)]=Math.min(i,j)}
 // Nonempty local relations on <=2 bits. Stabilizer determined by cardinality and pair difference.
 for(const {support:s,allowed:R} of rows){
   require_(R.length>0,"empty local relation");
   if(s.length===1){if(R.length===1)pin[s[0]]=true;continue}
   if(R.length===4)continue;
   if(R.length%2===1){pin[s[0]]=pin[s[1]]=true;continue}
   const d=R[0]^R[1];if(d===3)join(s[0],s[1]);else if(d===1)pin[s[1]]=true;else if(d===2)pin[s[0]]=true;else throw Error("bad relation")
 }
 const groups=new Map();for(let i=0;i<n;i++){let j=root(i);if(!groups.has(j))groups.set(j,[]);groups.get(j).push(i)}
 const components=[...groups.values()].map(indices=>({indices,pinned:indices.some(i=>pin[i])}));
 const basis=components.filter(g=>!g.pinned).map(g=>Array.from({length:n},(_,i)=>Number(g.indices.includes(i))));
 // Each frozen component emits all coordinates; a free component emits differences to its root.
 const quotient=components.flatMap(g=>g.pinned?g.indices.map(i=>[i]):g.indices.slice(1).map(i=>[g.indices[0],i]));
 return {components,basis,quotient,rank:quotient.length}
}

function independentGeometry(n,rows,g){
 // Independent general finite-field checker: no DSU, no cardinality classification.
 // Reconstruct local annihilators by checking every shift and every dual row.
 if(!g||!Array.isArray(g.basis)||!Array.isArray(g.quotient)||!Number.isInteger(g.rank))return false;
 const dot=(a,b)=>{let x=a&b,t=0;while(x){t^=1;x&=x-1n}return t};
 const pack=(v)=>v.reduce((a,b,i)=>a|(BigInt(b)<<BigInt(i)),0n);
 const rank=(rows)=>{const piv=new Map();for(let v of rows){while(v){const i=v.toString(2).length-1;if(piv.has(i))v^=piv.get(i);else{piv.set(i,v);break}}}return piv.size};
 const K=[];
 for(const {support:s,allowed:R} of rows){
   const size=1<<s.length,shifts=Array.from({length:size},(_,i)=>i).filter(d=>R.every(x=>R.includes(x^d)));
   for(let h=1;h<size;h++)if(shifts.every(d=>dot(BigInt(h),BigInt(d))===0)){
     K.push(s.reduce((v,i,j)=>v|((h>>j)&1?1n<<BigInt(i):0n),0n))
   }
 }
 const basis=[];
 for(const v of g.basis){if(!Array.isArray(v)||v.length!==n||!v.every(x=>x===0||x===1))return false;basis.push(pack(v))}
 const r=rank(K);
 if(basis.length!==n-r||rank(basis)!==basis.length||!basis.every(v=>K.every(k=>dot(v,k)===0)))return false;
 const D=[];
 for(const row of g.quotient){
  if(!Array.isArray(row)||row.length<1||row.length>2||new Set(row).size!==row.length||!row.every(i=>Number.isInteger(i)&&i>=0&&i<n))return false;
  D.push(row.reduce((v,i)=>v|(1n<<BigInt(i)),0n))
 }
 return D.length===r&&g.rank===r&&rank(D)===r&&D.every(d=>basis.every(v=>dot(d,v)===0))
}

function make(c){
 require_(validClaim(c),"outside profile");require_(solve(graph(c)).model,"UNSAT outside nonempty profile");
 const local=supports(c).map(s=>({support:s,cells:Array.from({length:1<<s.length},(_,p)=>{
   const g=graph(c,s,p),r=solve(g);
   if(r.model){require_(satisfies(c,r.model)&&project(r.model,s)===p,"generator bad model");return {kind:"MODEL",x:r.model}}
   return {kind:"UNSAT_PATHS",a:r.bad,forward:path(g,r.bad,r.bad^1),backward:path(g,r.bad^1,r.bad)}
 })}));
 const rows=local.map(z=>({support:z.support,allowed:z.cells.flatMap((v,p)=>v.kind==="MODEL"?[p]:[])}));
 return {claim:JSON.parse(JSON.stringify(c)),local,geometry:geometry(c.n,rows)}
}

function verify(c,cert){
 try{
  if(!validClaim(c)||!cert||!eq(c,cert.claim))return false;
  const expected=supports(c);if(!Array.isArray(cert.local)||cert.local.length!==expected.length)return false;
  const rows=[];
  for(let i=0;i<expected.length;i++){
   const s=expected[i],r=cert.local[i];if(!r||!eq(s,r.support)||!Array.isArray(r.cells)||r.cells.length!==(1<<s.length))return false;
   const allowed=[];
   for(let p=0;p<r.cells.length;p++){
    const v=r.cells[p];if(!v)return false;
    if(v.kind==="MODEL"){if(!satisfies(c,v.x)||project(v.x,s)!==p)return false;allowed.push(p)}
    else if(v.kind==="UNSAT_PATHS"){
     const g=graph(c,s,p),a=v.a;if(!Number.isInteger(a)||a<0||a>=g.length||!pathOK(g,v.forward,a,a^1)||!pathOK(g,v.backward,a^1,a))return false;
    }else return false
   }
   if(!allowed.length)return false;rows.push({support:s,allowed})
  }
  // Canonical graph-derived basis and quotient; not a self-issued verifier verdict.
  return independentGeometry(c.n,rows,cert.geometry)&&eq(cert.geometry,geometry(c.n,rows))
 }catch(e){return false}
}

function assignments(n){return Array.from({length:1<<n},(_,m)=>Array.from({length:n},(_,i)=>(m>>i)&1))}

function mask(x){return x.reduce((m,v,i)=>m+(v<<i),0)}

function formulaOfRelation(n,S){
 const clauses=[],ss=[];for(let i=0;i<n;i++){ss.push([i]);for(let j=i+1;j<n;j++)ss.push([i,j])}
 for(const s of ss)for(let p=0;p<1<<s.length;p++)if(!S.some(x=>project(x,s)===p))clauses.push(s.map((i,j)=>((p>>j)&1)?-(i+1):i+1));
 return {profile:"NX01-P1/2CNF-XOR/v1",n,clauses}
}

function span(basis){let s=[0];for(const v of basis){const m=mask(v);s=s.concat(s.map(x=>x^m))}return s.sort((a,b)=>a-b)}

function separationWitness(c,cert,d){
 // Precondition: verify(c,cert) succeeded and d is a length-n Boolean vector.
 if(!Array.isArray(d)||d.length!==c.n||!d.every(x=>x===0||x===1))throw Error("invalid translation");
 for(const row of cert.local){
   const shift=project(d,row.support);
   for(let p=0;p<row.cells.length;p++){
     const w=row.cells[p];
     if(w.kind==="MODEL"&&row.cells[p^shift].kind==="UNSAT_PATHS")return w.x.slice()
   }
 }
 return null
}

function exhaustive(c,cert){
 const X=assignments(c.n),S=X.filter(x=>satisfies(c,x)).map(mask),set=new Set(S);
 const H=X.map(mask).filter(d=>S.every(x=>set.has(x^d)));
 require_(eq(H,span(cert.geometry.basis)),"stabilizer mismatch");
 const q=x=>cert.geometry.quotient.map(row=>row.reduce((a,i)=>a^x[i],0)).join("");
 const keys=new Set(X.map(q));require_(keys.size===2**cert.geometry.rank,"quotient rank");
 for(const x of X)require_((q(x)===q(X[0]))===H.includes(mask(x)),"quotient kernel");
 let witnesses=0;
 for(const d of X){const w=separationWitness(c,cert,d);if(H.includes(mask(d))){require_(w===null,'false separator')}else{require_(w!==null&&satisfies(c,w)&&!satisfies(c,w.map((v,i)=>v^d[i])),'invalid separator');witnesses++}}
 return {directions:X.length,classes:keys.size,witnesses}
}

function clone(x){return JSON.parse(JSON.stringify(x))}

function run(){
 const stats={relations:0,by_n:{},random_satisfiable:0,random_unsat:0,oracle_directions:0,local_cells:0,models:0,negative_paths:0,rejected_mutations:0,quotient_checks:0,explicit_separation_witnesses:0,certificate_ascii_bytes:0};
 function test(c,mutate){
  const cert=make(c);require_(verify(c,cert),"correct certificate rejected");const b=exhaustive(c,cert);stats.oracle_directions+=b.directions;stats.quotient_checks++;stats.explicit_separation_witnesses+=b.witnesses;
  stats.certificate_ascii_bytes+=JSON.stringify(cert).length;
  for(const r of cert.local)for(const v of r.cells){stats.local_cells++;if(v.kind==="MODEL")stats.models++;else stats.negative_paths++}
  if(mutate){
   const wrongs=[];
   const bad1=clone(cert);bad1.claim.clauses.push([1]);wrongs.push(bad1);
   const bad2=clone(cert);bad2.local[0].cells.pop();wrongs.push(bad2);
   const bad3=clone(cert);bad3.geometry.rank++;wrongs.push(bad3);
   if(cert.geometry.basis.length){const z=clone(cert);z.geometry.basis.pop();wrongs.push(z)}
   const bad4=clone(cert);bad4.geometry.basis.push(Array(c.n).fill(0));wrongs.push(bad4);
   if(cert.geometry.basis.length){const zz=clone(cert);zz.geometry.basis[0]=Array(c.n).fill(0);wrongs.push(zz)}
   if(cert.geometry.quotient.length){const zz=clone(cert);zz.geometry.quotient[0]=[];wrongs.push(zz)}
   const bad5=clone(cert);const pos=bad5.local.flatMap(r=>r.cells).find(v=>v.kind==="MODEL");pos.x=[];wrongs.push(bad5);
   const neg=clone(cert);const nv=neg.local.flatMap(r=>r.cells).find(v=>v.kind==="UNSAT_PATHS");if(nv){nv.forward=[];wrongs.push(neg)}
   for(const z of wrongs){require_(!verify(c,z),"accepted mutation");stats.rejected_mutations++}
  }
  return cert
 }
 for(let n=1;n<=3;n++){
  let count=0;const X=assignments(n);
  for(let relation=1;relation<1<<X.length;relation++){
   const S=X.filter((_,i)=>(relation>>i)&1),c=formulaOfRelation(n,S);
   if(!eq(X.filter(x=>satisfies(c,x)),S))continue;
   test(c,true);count++;stats.relations++
  }
  stats.by_n[n]=count
 }
 require_(stats.relations===183,"relation count");
 // Deterministic seed; brute oracle independent of SCC/model generator.
 let seed=0x6e785031;function rand(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%m}
 for(let t=0;t<160;t++){
  const n=4+rand(5),clauses=Array.from({length:rand(3*n+1)},()=>Array.from({length:1+rand(2)},()=> (rand(2)?1:-1)*(1+rand(n))));
  const c={profile:"NX01-P1/2CNF-XOR/v1",n,clauses};
  if(assignments(n).some(x=>satisfies(c,x))){test(c,false);stats.random_satisfiable++}
  else{let rejected=false;try{make(c)}catch(e){rejected=true}require_(rejected,"UNSAT accepted");stats.random_unsat++}
 }
 const c={profile:"NX01-P1/2CNF-XOR/v1",n:2,clauses:[[-1,2],[1,-2]]};
 const z=make(c);require_(eq(z.geometry.basis,[[1,1]]),"historical witness");
 const fake=clone(z);fake.geometry.basis=[];require_(!verify(c,fake),"historical defect");stats.rejected_mutations++;
 const wrongClaim={...c,clauses:[[1]]};require_(!verify(wrongClaim,z),"misbound");stats.rejected_mutations++;
 const outside={profile:c.profile,n:3,clauses:[[1,2,3]]};require_(!verify(outside,z),"3CNF accepted");stats.rejected_mutations++;
 // Explicit 3-bit even-parity countermodel: full pair projections, proper stabilizer.
 const even=assignments(3).filter(x=>(x[0]^x[1]^x[2])===0);
 require_([ [0,1],[0,2],[1,2] ].every(s=>new Set(even.map(x=>project(x,s))).size===4),"parity projection");
 require_(even.length===4&&even.some(x=>!even.some(y=>mask(y)===(mask(x)^1))),"parity countermodel");
 stats.parity_countermodel=true;stats.historical_basis=z.geometry.basis;stats.historical_quotient=z.geometry.quotient;return stats
}
console.log(JSON.stringify(run(),null,2));
