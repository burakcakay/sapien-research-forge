'use strict';
// NX-01 integrated bounded experimental receiver; not Q-LANG kernel.
// Parent c5c2f546260ec439f384b257fd3862302559a32e
// Legacy Git blobs: {"check_nx01_p1.js":"3426ed3c1605fddb65192634e23b0d9959b05299","check_nx01_p2.js":"39c6bcf94885d63902c4c7a2316d78d16209eec4","check_nx01_dispatch.js":"9cd9b8f9abf013ae57a332792060c4aec357e3f9"}
// Trusted adapters copied from the pinned public source; test drivers omitted.
function p1Adapter(){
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


return {make,verify,assignments,formulaOfRelation,satisfies,span,mask};
}
function p2Adapter(){
const J=JSON.stringify,eq=(a,b)=>J(a)===J(b),cp=x=>JSON.parse(J(x)),range=n=>Array.from({length:n},(_,i)=>i);
function ok(x,msg="assertion"){if(!x)throw Error(msg)}
const group=(xs,f)=>{let m=new Map();for(const x of xs){let y=f(x);if(!m.has(y))m.set(y,[]);m.get(y).push(x)}return [...m.values()]};
let stats={oog_cases:0,configuration_rows:0,local_inequalities:0,quotient_pair_checks:0,clock_cases:0,clock_root_candidates:0,clock_phase_pairs:0,binary_tables:0,mutations_rejected:0,oog_bytes:0,clock_bytes:0,profiles:[],clocks:[]};
function reject(f){let fail=false;try{f()}catch(e){fail=true}ok(fail,"bad certificate accepted");stats.mutations_rejected++}
function valid(m){let n=m.obs.length;ok(n>=1&&n<=8&&m.obs.every(x=>x===0||x===1)&&m.act.length===2&&!eq(m.act[0],m.act[1])&&m.act.every(a=>a.length===n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n))&&Number.isInteger(m.k)&&m.k>=1&&m.k<=6&&m.profile==="OOG-copy/1"&&m.cost==="copies"&&m.reset===false&&m.query==="max-terminal-leaves","profile")}
function cfg(ids,cols){return {ids,c:cols.filter(c=>new Set(c).size>1).sort((a,b)=>J(a).localeCompare(J(b)))}}
function roots(m){return group(range(m.obs.length),x=>m.obs[x]).map(ids=>cfg(ids,range(m.k).map(()=>ids.slice())))}
function moves(m,s){let out=[];for(let i=0;i<s.c.length;i++)for(let a=0;a<2;a++){let cols=s.c.map((c,j)=>j===i?c.map(x=>m.act[a][x]):c);let ix=group(range(s.ids.length),j=>m.obs[cols[i][j]]);out.push({i,a,ch:ix.map(g=>cfg(g.map(j=>s.ids[j]),cols.map(c=>g.map(j=>c[j]))))})}return out}
function discover(m){let states=new Map(),q=roots(m);for(let h=0;h<q.length;h++){let s=q[h],key=J(s);if(states.has(key))continue;let e=moves(m,s);states.set(key,{s,e,u:1,t:null});for(const z of e)q.push(...z.ch)}return states}
function pairWord(m,x,y){let q=[[x,y,[]]],seen=new Set();for(let h=0;h<q.length;h++){let [a,b,w]=q[h],key=a+","+b;if(seen.has(key))continue;seen.add(key);if(m.obs[a]!==m.obs[b])return w;for(let i=0;i<2;i++)q.push([m.act[i][a],m.act[i][b],[...w,i]])}return null}
function partition(m){let blocks=group(range(m.obs.length),x=>m.obs[x]);for(;;){let ix=range(m.obs.length);blocks.forEach((b,i)=>b.forEach(x=>ix[x]=i));let next=blocks.flatMap(b=>group(b,x=>J(m.act.map(a=>ix[a[x]]))));if(eq(next,blocks))return blocks;blocks=next}}
function rank(rows){let a=rows.map(r=>r.map(BigInt)),r=0;for(let j=0;j<(a[0]||[]).length;j++){let p=a.findIndex((v,i)=>i>=r&&v[j]!==0n);if(p<0)continue;[a[r],a[p]]=[a[p],a[r]];for(let i=r+1;i<a.length;i++)if(a[i][j]!==0n){let b=a[i][j],c=a[r][j];a[i]=a[i].map((v,k)=>v*c-a[r][k]*b)}r++}return r}
function produce(m){valid(m);let G=discover(m),changed=true;while(changed){changed=false;for(let r of G.values())for(let z of r.e){let kids=z.ch.map(s=>G.get(J(s))),v=kids.reduce((t,k)=>t+k.u,0);if(v>r.u){r.u=v;r.t={i:z.i,a:z.a,ch:kids.map(k=>k.t)};changed=true}}}let b=partition(m),sep=[];for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)sep.push([i,j,pairWord(m,b[i][0],b[j][0])]);let rt=roots(m).map(s=>G.get(J(s)));return {claim:cp(m),blocks:b,sep,upper:[...G].map(([key,v])=>[key,v.u]),trees:rt.map(v=>v.t),value:rt.reduce((t,v)=>t+v.u,0)}}
function verify(m,c,count=false){valid(m);ok(eq(m,c.claim),"claim binding");let n=m.obs.length,flat=c.blocks.flat();ok(eq(flat.slice().sort((a,b)=>a-b),range(n))&&c.blocks.every(b=>b.length>0),"partition coverage");let ix=range(n);c.blocks.forEach((b,i)=>b.forEach(x=>ix[x]=i));for(let b of c.blocks)for(let x of b)ok(m.obs[x]===m.obs[b[0]]&&m.act.every(a=>ix[a[x]]===ix[a[b[0]]]),"stability");
let seen=new Set();for(let [i,j,w] of c.sep){ok(Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&j>i&&j<c.blocks.length&&!seen.has(i+","+j)&&Array.isArray(w)&&w.every(a=>a===0||a===1),"separator coverage");seen.add(i+","+j);let x=c.blocks[i][0],y=c.blocks[j][0];for(let a of w){x=m.act[a][x];y=m.act[a][y]}ok(m.obs[x]!==m.obs[y],"separator invalid")}ok(seen.size===c.blocks.length*(c.blocks.length-1)/2,"missing separator");
let U=new Map(c.upper);ok(U.size===c.upper.length,"duplicate potential");let visited=new Set(),q=roots(m),ineq=0;for(let h=0;h<q.length;h++){let s=q[h],key=J(s);if(visited.has(key))continue;visited.add(key);let v=U.get(key);ok(Number.isInteger(v)&&v>=1&&v<=s.ids.length,"missing/bad potential");for(let z of moves(m,s)){let child=z.ch.map(t=>U.get(J(t)));ok(child.every(Number.isInteger)&&v>=child.reduce((a,b)=>a+b,0),"Bellman upper violation");q.push(...z.ch);ineq++}}ok(visited.size===U.size,"extraneous potential");
function walk(s,t){if(t===null)return 1;ok(t&&Number.isInteger(t.i)&&Number.isInteger(t.a)&&Array.isArray(t.ch),"tree");let z=moves(m,s).find(z=>z.i===t.i&&z.a===t.a);ok(z&&z.ch.length===t.ch.length,"tree action");return z.ch.reduce((r,v,i)=>r+walk(v,t.ch[i]),0)}
let rt=roots(m);ok(c.trees.length===rt.length,"root trees");let lower=rt.reduce((r,s,i)=>r+walk(s,c.trees[i]),0),upper=rt.reduce((r,s)=>r+U.get(J(s)),0);ok(lower===upper&&c.value===upper,"not optimal");if(count){stats.configuration_rows+=visited.size;stats.local_inequalities+=ineq;stats.oog_bytes+=J(c).length}return upper}
function star(n,k){let q=n-2,L=q,H=q+1;return {profile:"OOG-copy/1",cost:"copies",reset:false,query:"max-terminal-leaves",k,obs:range(n).map(x=>+(x===H)),act:[range(n).map(x=>x<q?(x+1)%q:x),range(n).map(x=>x<q?(x===0?H:L):x)]}}
function bits(k){return {profile:"OOG-copy/1",cost:"copies",reset:false,query:"max-terminal-leaves",k,obs:[0,0,0,0,0,1],act:[[4,4,5,5,4,5],[4,5,4,5,4,5]]}}

function pow(a,b,m){let x=BigInt(a),y=BigInt(b),M=BigInt(m),r=1n;while(y){if(y&1n)r=r*x%M;x=x*x%M;y>>=1n}return Number(r)}
function vp(a,p){let v=0;if(a===0)return Infinity;while(a%p===0){a/=p;v++}return v}
function pf(n){let a=[];for(let p=2;p<=n;p++)if(n%p===0){a.push(p);while(n%p===0)n/=p}return a}
function periodProduce(v){let T=v.length;let d=T;for(let p of pf(T))while(d%p===0&&v.every((x,i)=>x===v[(i+d/p)%T]))d/=p;return {d,w:pf(d).map(p=>[p,v.findIndex((x,i)=>x!==v[(i+d/p)%T])])}}
function periodVerify(v,c){let T=v.length,d=c.d;ok(Number.isInteger(d)&&d>0&&T%d===0&&v.every((x,i)=>x===v[(i+d)%T]),"period");let ps=pf(d);ok(eq(c.w.map(x=>x[0]),ps),"prime coverage");for(let [p,i] of c.w)ok(Number.isInteger(i)&&i>=0&&i<T&&v[i]!==v[(i+d/p)%T],"nonminimal");return d}
function oraclePeriod(v){for(let d=1;d<=v.length;d++)if(v.every((x,i)=>x===v[(i+d)%v.length]))return d}
function next(a,M){let b=1;for(let i=0;i<100;i++){let c=pow(a,b,M);if(c===b)return b;b=c}throw Error("no fixed point")}
function claimValid(c){ok(c.profile==="CHRONON-finite/1"&&c.query==="all-forward-observations"&&c.cost==="phase-steps"&&[2,3,5,7].includes(c.p)&&Number.isInteger(c.k)&&c.k>=1&&c.k<=8&&c.p**c.k<=1000&&Number.isInteger(c.a)&&c.a>0&&c.a<c.p**c.k&&vp(c.a-1,c.p)>=(c.p===2?2:1)&&["full","constant","coarse","pulse"].includes(c.sensor),"clock profile")}
function sense(c,a){let m=c.p**c.k;if(c.sensor==="full")return a;if(c.sensor==="constant")return 0;if(c.sensor==="pulse")return +(a===c.a);return +(a%(m/c.p)===c.a%(m/c.p))}
function clockProduce(c){claimValid(c);let M=c.p**c.k,orb=[c.a];for(let x=next(c.a,M);x!==c.a;x=next(x,M)){ok(!orb.includes(x),"non-cycle");orb.push(x)}return {claim:cp(c),orb,period:periodProduce(orb.map(x=>sense(c,x)))}}
function clockVerify(c,b,count=false){claimValid(c);ok(eq(c,b.claim),"clock binding");let M=c.p**c.k,orb=b.orb;ok(orb.length>=1&&orb.length<=M&&orb[0]===c.a&&new Set(orb).size===orb.length&&orb.every(x=>Number.isInteger(x)&&x>0&&x<M&&vp(x-1,c.p)>=(c.p===2?2:1)),"orbit shape");for(let i=0;i<orb.length;i++){let a=orb[i],y=orb[(i+1)%orb.length];ok(pow(a,y,M)===y,"bad fixed point");let candidates=0;for(let x=1;x<M;x+=c.p===2?4:c.p){if(count)stats.clock_root_candidates++;if(pow(a,x,M)===x)candidates++}ok(candidates===1,"nonunique fixed point")}let v=orb.map(x=>sense(c,x)),d=periodVerify(v,b.period);if(count){stats.clock_bytes+=J(b).length;stats.clock_cases++}return d}

return {produce,verify,star,bits,clockProduce,clockVerify,sense,oraclePeriod};
}
function p3Adapter(){
 const ok=(v,s)=>{if(!v)throw Error(s||"check")};
 let seed=20261202;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const lit=(l,x)=>Boolean((x>>(Math.abs(l)-1))&1)===(l>0);
 const bad=(A,x)=>{let b=0;for(let i=0;i<A.length;i++)if(!A[i].some(l=>lit(l,x)))b|=1<<i;return b};
 function make(p,m,g){let A=[],seen=new Set;while(A.length<m){let i=1+rnd(p+1),j=1+rnd(p+1);if(i===j&&i===1)continue;let a=i*(rnd(2)?1:-1),b=j*(rnd(2)?1:-1);if(a===-b)continue;let c=[...new Set([a,b])].sort((x,y)=>x-y),k=c.join(",");if(seen.has(k))continue;seen.add(k);A.push(c)}
 return {g,p,m,A,M:(1<<m)-1,W:[0,1].map(s=>Array.from({length:1<<p},(_,x)=>bad(A,(x<<1)|s)))}}
 function profile(W){let seen=new Map;W.forEach((b,x)=>{if(!seen.has(b))seen.set(b,x)});let z=[...seen].sort((a,b)=>pc(a[0])-pc(b[0])||a[0]-b[0]),P=[];for(let [b,x] of z)if(!P.some(a=>(a.b&b)===a.b))P.push({b,x});return P}
 function verify(B,s,cert){if(!cert||cert.g!==B.g||cert.s!==s||JSON.stringify(cert.A)!==JSON.stringify(B.A)||cert.p!==B.p||!Array.isArray(cert.P)||!cert.P.length)return false;
 let P=cert.P;for(let i=0;i<P.length;i++){let {b,x}=P[i];if(!Number.isInteger(x)||x<0||x>=1<<B.p||!Number.isInteger(b)||b<0||b>B.M||bad(B.A,(x<<1)|s)!==b)return false;
 for(let j=0;j<P.length;j++)if(i!==j&&(b&P[j].b)===P[j].b)return false}
 for(let x=0;x<1<<B.p;x++){let b=bad(B.A,(x<<1)|s);if(!P.some(a=>(a.b&b)===a.b))return false}return true}
 const packet=(B,s,P)=>({g:B.g,s,A:B.A,p:B.p,P});

return {make,profile,verify,packet,bad,pc};
}

function integration(){
"use strict";
const P=p1Adapter(), O=p2Adapter(), M=p3Adapter();
const W="NX01/receipt/1", LIMIT=1000000, MAXNODES=150000;
const must=(v,msg="invalid")=>{if(!v)throw new Error(msg)};
const unknown=msg=>{let e=new Error(msg);e.unsupported=true;throw e};
const keys=(o,k)=>{must(o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).sort().join(",")===k.split(",").sort().join(","),"field set");};
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
function canonical(x){
 let nodes=0;
 function enc(v,depth){
  if(++nodes>MAXNODES||depth>64)unknown("wire limit");
  if(v===null||typeof v==="boolean")return JSON.stringify(v);
  if(typeof v==="number"){must(Number.isSafeInteger(v)&&!Object.is(v,-0),"integer");return String(v)}
  if(typeof v==="string"){must(/^[\x20-\x7e]*$/.test(v),"ASCII");return JSON.stringify(v)}
  if(Array.isArray(v))return "["+v.map(z=>enc(z,depth+1)).join(",")+"]";
  must(v&&typeof v==="object","JSON type");let ks=Object.keys(v).sort();must(ks.every(k=>/^[A-Za-z][A-Za-z0-9_]*$/.test(k)&&k!=="constructor"&&k!=="prototype"),"key");
  return "{"+ks.map(k=>JSON.stringify(k)+":"+enc(v[k],depth+1)).join(",")+"}";
 }
 let s=enc(x,0);if(s.length>LIMIT)unknown("wire bytes");return s
}
function parse(s){must(typeof s==="string","wire string");if(s.length>LIMIT)unknown("wire bytes");let x=JSON.parse(s);must(canonical(x)===s,"noncanonical or duplicate key");return x}
const same=(a,b)=>canonical(a)===canonical(b);
const cp=x=>JSON.parse(JSON.stringify(x));
const defs={
 xor:["nonempty-2cnf-gf2/v1","all-shifted-membership","bits"],
 oog:["deterministic-identical-copies-no-reset/v1","behavioral-classes-and-max-leaves","copies"],
 clock:["principal-unit-fixed-point/v1","full-orbit-and-minimal-observation-period","phase-steps"],
 correction:["fixed-separator-unit-clause-deletion/v1","minimum-deletions","clauses"]
};
function scope(profile,model){let [semantics,query,cost]=defs[profile];return {wire:W,profile,semantics,query,cost,model,dependencies:[]}}
function inspect(s){
 keys(s,"wire,profile,semantics,query,cost,model,dependencies");
 if(s.wire!==W||!Object.prototype.hasOwnProperty.call(defs,s.profile))unknown("profile/version");
 let [sem,q,c]=defs[s.profile];if(s.semantics!==sem||s.query!==q||s.cost!==c)unknown("semantic scope");
 must(Array.isArray(s.dependencies),"dependency list");if(s.dependencies.length)unknown("unresolved dependencies");
 let m=s.model;
 if(s.profile==="xor"){
  keys(m,"profile,n,clauses");must(m.profile==="NX01-P1/2CNF-XOR/v1"&&integer(m.n,1,16)&&Array.isArray(m.clauses)&&m.clauses.length<=128&&m.clauses.every(a=>Array.isArray(a)&&a.length>=1&&a.length<=2&&a.every(l=>integer(l,-m.n,m.n)&&l!==0)),"2CNF scope");
 }else if(s.profile==="oog"){
  keys(m,"profile,cost,reset,query,k,obs,act");
  must(Array.isArray(m.obs)&&integer(m.obs.length,1,6)&&m.obs.every(v=>v===0||v===1)&&Array.isArray(m.act)&&m.act.length===2&&m.act.every(a=>Array.isArray(a)&&a.length===m.obs.length&&a.every(v=>integer(v,0,m.obs.length-1)))&&integer(m.k,1,4)&&m.profile==="OOG-copy/1"&&m.cost==="copies"&&m.reset===false&&m.query==="max-terminal-leaves"&&!same(m.act[0],m.act[1]),"OOG scope");
  const n=m.obs.length;if(!(n<=4&&m.k<=2)&&!(n>=4&&m.k<=n-2&&same(m,O.star(n,m.k)))&&!(m.k<=2&&same(m,O.bits(m.k))))unknown("OOG bounded subprofile");
 }else if(s.profile==="clock"){
  keys(m,"profile,query,cost,p,k,a,sensor");
  must(m.profile==="CHRONON-finite/1"&&m.query==="all-forward-observations"&&m.cost==="phase-steps"&&[2,3,5,7].includes(m.p)&&integer(m.k,1,8)&&m.p**m.k<=1000&&integer(m.a,1,m.p**m.k-1)&&m.a%(m.p===2?4:m.p)===1&&["full","constant","coarse","pulse"].includes(m.sensor),"clock scope");
 }else{
  keys(m,"g,p,A,s");must(integer(m.g,0,1000000)&&integer(m.p,0,10)&&(m.s===0||m.s===1)&&Array.isArray(m.A)&&m.A.length<=16&&m.A.every(a=>Array.isArray(a)&&integer(a.length,1,2)&&a.every(l=>integer(l,-m.p-1,m.p+1)&&l!==0)),"correction scope");
 }
 return m
}
function checkProof(s,proof){
 const m=inspect(s);
 if(s.profile==="xor"){
  keys(proof,"claim,local,geometry");must(same(m,proof.claim),"legacy claim");
  keys(proof.geometry,"components,basis,quotient,rank");let g=proof.geometry;must(Array.isArray(g.components),"components");for(let z of g.components)keys(z,"indices,pinned");
  must(Array.isArray(proof.local),"local");for(let row of proof.local){keys(row,"support,cells");must(Array.isArray(row.cells),"cells");for(let v of row.cells){if(v.kind==="MODEL")keys(v,"kind,x");else if(v.kind==="UNSAT_PATHS")keys(v,"kind,a,forward,backward");else must(false,"cell kind")}}
  // Restore legacy comparison field order after canonical wire decoding.
  const geometry={components:g.components.map(z=>({indices:z.indices,pinned:z.pinned})),basis:g.basis,quotient:g.quotient,rank:g.rank};
  must(P.verify(m,{claim:m,local:proof.local,geometry}),"XOR proof");
  return {basis:g.basis,quotient:g.quotient,rank:g.rank}
 }
 if(s.profile==="oog"){
  keys(proof,"claim,blocks,sep,upper,trees,value");must(same(m,proof.claim),"legacy claim");
  function tree(t){if(t===null)return;keys(t,"i,a,ch");must(Array.isArray(t.ch),"tree children");for(let x of t.ch)tree(x)}
  must(Array.isArray(proof.trees),"trees");for(let t of proof.trees)tree(t);
  return {classes:proof.blocks.length,leaves:O.verify(m,{...proof,claim:m})}
 }
 if(s.profile==="clock"){
  keys(proof,"claim,orb,period");keys(proof.period,"d,w");must(same(m,proof.claim),"legacy claim");
  return {period:O.clockVerify(m,{...proof,claim:m}),orbit_length:proof.orb.length}
 }
 keys(proof,"g,s,A,p,P");must(Array.isArray(proof.P),"antichain");for(let z of proof.P)keys(z,"b,x");
 const B={g:m.g,p:m.p,A:m.A,M:(1<<m.A.length)-1};
 must(M.verify(B,m.s,proof),"antichain coverage");return proof.P.map(z=>z.b)
}
function answer(s,core,arg){
 if(s.profile!=="correction"){must(arg===null,"argument");return core}
 must(integer(arg,0,(1<<s.model.A.length)-1),"activation mask");
 return {optimum:Math.min(...core.map(b=>M.pc(b&arg)))}
}
// External requests are passed independently, never extracted from the receipt.
// Entire batch is atomic. Checked core reused only within the call; no persistent trust.
function receive(requestWire,receiptWire){
 try{
  let qs=parse(requestWire),p=parse(receiptWire);keys(p,"scope,proof");
  must(Array.isArray(qs)&&qs.length>=1&&qs.length<=256,"batch size");
  let s=qs[0].scope;inspect(s);must(same(s,p.scope),"receipt scope mismatch");
  for(let q of qs){keys(q,"scope,argument,goal");must(same(s,q.scope),"mixed scope")}
  let core=checkProof(s,p.proof),goals=[];
  for(let q of qs){let got=answer(s,core,q.argument);must(same(got,q.goal),"external goal mismatch");goals.push(got)}
  return {status:"MODEL_CHECKED",judgment:"HOLDS_IN_GIVEN_MODEL",goals,core_checks:1}
 }catch(e){return {status:e&&e.unsupported?"UNKNOWN":"INVALID",judgment:"NO_JUDGMENT",goals:[],core_checks:0}}
}
const req=(s,goal,argument=null)=>({scope:s,argument,goal});
const packet=(s,proof)=>({scope:s,proof});
const checked=(qs,p)=>receive(canonical(qs),canonical(p));
function run(){
 let stat={wire:W,p1_relations:0,p1_translation_checks:0,oog_profiles:0,clock_profiles:0,correction_profiles:0,correction_activation_checks:0,accepted_goals:0,invalid_rejections:0,unknown_rejections:0,cross_profile_rejections:0,atomic_batch_rejections:0,negative_examples:[],bench:[]};
 let fixtures=[];
 function accept(qs,p){let z=checked(qs,p);must(z.status==="MODEL_CHECKED"&&z.core_checks===1&&z.goals.length===qs.length,"expected accept "+p.scope.profile);stat.accepted_goals+=qs.length;return z}
 function reject(qs,p,status="INVALID"){let z=checked(qs,p);must(z.status===status&&z.judgment==="NO_JUDGMENT"&&z.goals.length===0,"expected rejection "+p.scope.profile+" "+JSON.stringify(z));stat[status==="UNKNOWN"?"unknown_rejections":"invalid_rejections"]++}
 function rawReject(qs,wire){let z=receive(canonical(qs),wire);must(z.status==="INVALID"&&z.goals.length===0,"wire rejection");stat.invalid_rejections++}
 function mutate(q,p){
  let v=cp(q);let name=Object.keys(v.goal)[0];v.goal[name]=typeof v.goal[name]==="number"?v.goal[name]+1:[];if(same(v.goal,q.goal))v.goal={incorrect:0};reject([v],p);
  v=cp(q);v.scope.dependencies=["unverified-id"];reject([v],p,"UNKNOWN");
  v=cp(q);v.scope.semantics="different";reject([v],p,"UNKNOWN");
  v=cp(q);v.scope.cost="different";reject([v],p,"UNKNOWN");
  v=cp(q);v.scope.query="different";reject([v],p,"UNKNOWN");
  let x=cp(p);x.scope.model.stale=1;reject([q],x);
  x=cp(p);x.verdict="PROOF_CHECKED";reject([q],x);
 }
 for(let n=1;n<=3;n++){let X=P.assignments(n);for(let r=1;r<1<<X.length;r++){
  let S=X.filter((_,i)=>(r>>i)&1),m=P.formulaOfRelation(n,S);
  if(!same(X.filter(x=>P.satisfies(m,x)),S))continue;
  let proof=P.make(m),s=scope("xor",m),g=proof.geometry,goal={basis:g.basis,quotient:g.quotient,rank:g.rank},q=req(s,goal),p=packet(s,proof);
  let set=new Set(S.map(P.mask)),H=X.map(P.mask).filter(d=>[...set].every(x=>set.has(x^d)));must(same(P.span(g.basis),H),"independent XOR oracle");stat.p1_translation_checks+=X.length;
  accept([q],p);mutate(q,p);let x=cp(p);x.proof.local.pop();reject([q],x);
  stat.p1_relations++;if(n===2&&g.basis.length===1&&g.basis[0].every(v=>v===1)){fixtures[0]=[q,p];x=cp(p);x.proof.geometry.basis=[];reject([q],x)}
 }}
 for(let n=4;n<=6;n++)for(let k=1;k<=n-2;k++){let m=O.star(n,k),s=scope("oog",m),p=packet(s,O.produce(m)),q=req(s,{classes:n,leaves:Math.min(n,k+2)});accept([q],p);mutate(q,p);let x=cp(p);x.proof.upper.pop();reject([q],x);stat.oog_profiles++;fixtures[1]=[q,p]}
 for(let k=1;k<=2;k++){let m=O.bits(k),s=scope("oog",m),p=packet(s,O.produce(m)),q=req(s,{classes:5,leaves:k===1?3:5});accept([q],p);mutate(q,p);let x=cp(p);x.proof.sep.pop();reject([q],x);stat.oog_profiles++}
 for(let [p0,k,a] of [[2,5,5],[2,6,5],[3,3,4],[3,4,4],[3,5,4],[3,5,10],[5,3,6],[5,4,6],[7,3,8]])for(let sensor of ["full","constant","coarse","pulse"]){
  let m={profile:"CHRONON-finite/1",query:"all-forward-observations",cost:"phase-steps",p:p0,k,a,sensor},s=scope("clock",m),proof=O.clockProduce(m),p=packet(s,proof),q=req(s,{period:O.oraclePeriod(proof.orb.map(x=>O.sense(m,x))),orbit_length:proof.orb.length});accept([q],p);mutate(q,p);let x=cp(p);x.proof.period.d=0;reject([q],x);stat.clock_profiles++;fixtures[2]=[q,p]
 }
 for(let g=0;g<16;g++){let B=M.make(4,8,g);for(let ss of [0,1]){
  let s=scope("correction",{g,p:B.p,A:B.A,s:ss}),pr=M.profile(B.W[ss]),p=packet(s,M.packet(B,ss,pr)),qs=[];
  // Direct literal evaluation, not the antichain or min-plus transform.
  for(let E=0;E<256;E++){let best=9;for(let x=0;x<16;x++){let xx=(x<<1)|ss,c=0;for(let j=0;j<B.A.length;j++)if((E>>j)&1){if(!B.A[j].some(l=>((xx>>(Math.abs(l)-1))&1)===(l>0?1:0)))c++}best=Math.min(best,c)}qs.push(req(s,{optimum:best},E));stat.correction_activation_checks++}
  accept(qs,p);mutate(qs[0],p);
  let x=cp(p);x.proof.P.pop();reject([qs[0]],x);
  let wrong=cp(qs);wrong[255].goal.optimum++;reject(wrong,p);stat.atomic_batch_rejections++;
  let mixed=cp(qs);mixed[255].scope.model.s^=1;reject(mixed,p);stat.atomic_batch_rejections++;
  if(g===0&&ss===0)fixtures[3]=[qs[255],p];
  if(g<4){let one=canonical(p),wire=canonical(qs),times={batch:[],single:[],direct:[]};
   const singles=qs.map(q=>canonical([q]));
   for(let rep=0;rep<5;rep++){
    let z=Date.now();must(receive(wire,one).goals.length===256,"batch benchmark");times.batch.push(Date.now()-z);
    z=Date.now();for(let u of singles)must(receive(u,one).status==="MODEL_CHECKED","single benchmark");times.single.push(Date.now()-z);
    z=Date.now();for(let q of qs){let best=Math.min(...B.W[ss].map(b=>M.pc(b&q.argument)));must(best===q.goal.optimum,"direct benchmark")}times.direct.push(Date.now()-z)
   }
   stat.bench.push({g,separator:ss,queries:256,retained:pr.length,proof_bytes:one.length,batch_request_bytes:wire.length,single_request_bytes:singles.reduce((t,v)=>t+v.length,0),batch_total_wire_bytes:wire.length+one.length,single_total_wire_bytes:singles.reduce((t,v)=>t+v.length+one.length,0),times_ms:times});
  }
  stat.correction_profiles++;
 }}
 must(fixtures.length===4&&fixtures.every(Boolean),"fixture coverage");
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){reject([fixtures[i][0]],fixtures[j][1]);stat.cross_profile_rejections++}
 for(let [q,p] of fixtures){
  let wire=canonical(p);rawReject([q]," "+wire);rawReject([q],wire.replace('"proof":','"proof":null,"proof":'));rawReject([q],wire.slice(0,-1)+',"unknown":1}');rawReject([q],wire.slice(0,-1));rawReject([q],wire.replace(/"cost":"/,'"cost":"\\u0000'));
  let r=receive(canonical([q])," ".repeat(LIMIT+1));must(r.status==="UNKNOWN"&&r.goals.length===0,"resource limit");stat.unknown_rejections++;
 }
 // A changed external goal is never allowed to inherit the packet's answer.
 // A copied packet with self-asserted status is not a proof of the new goal.
 stat.negative_examples=["duplicate-key-wire","self-asserted-verdict","cross-profile-replay","missing-completeness-witness","mixed-scope-atomic-batch","unresolved-dependency","changed-external-goal"];
 return stat
}
return {receive,canonical,run}
}
const nx01=integration();
if(typeof module!=='undefined'&&module.exports)module.exports={receive:nx01.receive,canonical:nx01.canonical};
if(typeof module==='undefined'||typeof require==='undefined'||require.main===module)console.log(JSON.stringify(nx01.run(),null,2));
