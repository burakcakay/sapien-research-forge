/* NX-01/P3: exact original-coordinate clause minimum and multiplicity, independent finite census. Node.js, no dependencies. */
function experiment(){
"use strict";
// All clauses [type,i,j] in checked-model-relative coordinates: u = not i, a = i=>j, x = not(i and j).
const key=c=>c.join(","), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=(n,c)=>Array.isArray(c)&&c.length===3&&Number.isInteger(c[1])&&Number.isInteger(c[2])&&c[1]>=0&&c[1]<n&&c[2]>=0&&c[2]<n&&((c[0]==="u"&&c[1]===c[2])||(c[0]==="a"&&c[1]!==c[2])||(c[0]==="x"&&c[1]<c[2]));
const sat=(F,b)=>F.every(([t,i,j])=>t==="a"?!(b&(1<<i))||!!(b&(1<<j)):t==="u"?!(b&(1<<i)):!(b&(1<<i))||!(b&(1<<j)));
function universe(n){let a=[];for(let i=0;i<n;i++){a.push(["u",i,i]);for(let j=0;j<n;j++)if(i!==j)a.push(["a",i,j]);for(let j=i+1;j<n;j++)a.push(["x",i,j]);}return a;}
function graph(n,F){let a=Array.from({length:n},()=>[]),x=[];for(const [t,i,j] of F){if(t==="a")a[i].push(j);else x.push([i,j]);}return {a,x};}
function paths(a,seeds){let p=Array(a.length).fill(null),q=[];for(const s of seeds)if(p[s]===null){p[s]=[s];q.push(s);}for(let h=0;h<q.length;h++){let i=q[h];for(const j of a[i])if(p[j]===null){p[j]=p[i].concat(j);q.push(j);}}return p;}
function proof(n,F,[t,i,j]){const {a,x}=graph(n,F),p=paths(a,t==="x"?[i,j]:[i]);if(t==="a"&&p[j])return {p:[p[j]],c:null};for(const [u,v] of x)if(p[u]&&p[v])return {p:[p[u],p[v]],c:[u,v]};return null;}
function checkproof(n,F,[t,i,j],w){if(!w||!Array.isArray(w.p))return false;let {a,x}=graph(n,F),seeds=t==="x"?[i,j]:[i];if(!w.p.every(p=>Array.isArray(p)&&p.length>=1&&p.length<=n&&seeds.includes(p[0])&&p.every((v,k)=>Number.isInteger(v)&&v>=0&&v<n&&(!k||a[p[k-1]].includes(v)))))return false;let end=p=>p[p.length-1];if(w.c===null)return t==="a"&&w.p.length===1&&end(w.p[0])===j;return Array.isArray(w.c)&&w.c.length===2&&w.p.length===2&&eq(w.p.map(end),w.c)&&x.some(z=>eq(z,w.c));}
function produce(n,F){
 let {a,x}=graph(n,F),R=a.map((_,i)=>paths(a,[i]).map(Boolean)),dead=[],groups=[],live=Array.from({length:n},(_,i)=>i).filter(i=>!x.some(([u,v])=>R[i][u]&&R[i][v]));
 for(let i=0;i<n;i++)if(!live.includes(i))dead.push(i);
 for(const i of live)if(!groups.some(g=>g.includes(i)))groups.push(live.filter(j=>R[i][j]&&R[j][i]));
 let c=groups.length, r=groups.map(g=>g[0]),ord=r.map(i=>r.map(j=>R[i][j])),bad=r.map(i=>r.map(j=>x.some(([u,v])=>(R[i][u]||R[j][u])&&(R[i][v]||R[j][v]))));
 let covers=[],max=[],pairs=[];
 for(let i=0;i<c;i++)for(let j=0;j<c;j++)if(i!==j&&ord[i][j]&&!r.some((_,k)=>k!==i&&k!==j&&ord[i][k]&&ord[k][j]))covers.push([i,j]);
 for(let i=0;i<c;i++)for(let j=i+1;j<c;j++)if(bad[i][j])pairs.push([i,j]);
 for(const [i,j] of pairs)if(!pairs.some(([u,v])=>(u!==i||v!==j)&&((ord[i][u]&&ord[j][v])||(ord[i][v]&&ord[j][u]))))max.push([i,j]);
 let G=dead.map(i=>["u",i,i]);for(const g of groups)if(g.length>1)for(let k=0;k<g.length;k++)G.push(["a",g[k],g[(k+1)%g.length]]);
 for(const [i,j] of covers)G.push(["a",r[i],r[j]]);for(const [i,j] of max)G.push(["x",Math.min(r[i],r[j]),Math.max(r[i],r[j])]);
 let basis=groups.filter((_,i)=>!covers.concat(max).some(p=>p.includes(i)));
 let count=dead.length?BigInt(dead.length+1)**BigInt(dead.length-1):1n;
 for(const g of groups)for(let k=2;k<g.length;k++)count*=BigInt(k);
 for(const [i,j] of covers.concat(max))count*=BigInt(groups[i].length*groups[j].length);
 return {dead,groups,covers,max,G,basis,minimum:G.length,number:String(count),forward:G.map(c=>proof(n,F,c)),backward:F.map(c=>proof(n,G,c))};
}
// Independent semantic structure checker: use repeated Boolean closure on canonical G, not the producer BFS or original graph.
function receive(n,F,target,p){
 try{
 if(!Number.isInteger(n)||n<1||n>64||!Array.isArray(F)||!F.every(c=>valid(n,c))||!p||!Array.isArray(p.G)||!p.G.every(c=>valid(n,c))||new Set(p.G.map(key)).size!==p.G.length)return false;
 if(!target||target.minimum!==p.minimum||target.number!==p.number||!eq(target.basis,p.basis)||p.minimum!==p.G.length)return false;
 if(!Array.isArray(p.forward)||p.forward.length!==p.G.length||!Array.isArray(p.backward)||p.backward.length!==F.length||!p.G.every((c,k)=>checkproof(n,F,c,p.forward[k]))||!F.every((c,k)=>checkproof(n,p.G,c,p.backward[k])))return false;
 let all=p.dead.concat(...p.groups);if(all.length!==n||new Set(all).size!==n||!all.every(i=>Number.isInteger(i)&&i>=0&&i<n)||p.groups.some(g=>g.length===0))return false;
 let G=p.G,rep=p.groups.map(g=>g[0]),c=rep.length,idx=new Map();p.groups.forEach((g,i)=>g.forEach(v=>idx.set(v,i)));
 let want=p.dead.map(i=>["u",i,i]);for(const g of p.groups)if(g.length>1)for(let k=0;k<g.length;k++)want.push(["a",g[k],g[(k+1)%g.length]]);
 for(const [i,j] of p.covers)want.push(["a",rep[i],rep[j]]);for(const [i,j] of p.max)want.push(["x",Math.min(rep[i],rep[j]),Math.max(rep[i],rep[j])]);
 if(!eq(want,G))return false;
 // quotient graph closure by repeated relaxation; check DAG, every singleton live, every edge necessary.
 const closure=(i,skip=-1)=>{let s=new Set([i]);for(let changed=true;changed;){changed=false;for(let k=0;k<p.covers.length;k++)if(k!==skip){let [u,v]=p.covers[k];if(s.has(u)&&!s.has(v)){s.add(v);changed=true;}}}return s;};
 if(!p.covers.concat(p.max).every(z=>Array.isArray(z)&&z.length===2&&z.every(i=>Number.isInteger(i)&&i>=0&&i<c)&&z[0]!==z[1]))return false;
 const R=rep.map((_,i)=>closure(i));
 for(let i=0;i<c;i++){if(R.some((s,j)=>i!==j&&s.has(i)&&R[i].has(j)))return false;if(p.max.some(([u,v])=>R[i].has(u)&&R[i].has(v)))return false;}
 if(p.covers.some(([i,j],k)=>closure(i,k).has(j)))return false;
 if(p.max.some(([i,j],k)=>p.max.some(([u,v],l)=>k!==l&&((R[i].has(u)&&R[j].has(v))||(R[i].has(v)&&R[j].has(u))))))return false;
 let B=p.groups.filter((_,i)=>!p.covers.concat(p.max).some(z=>z.includes(i)));if(!eq(B,p.basis))return false;
 let z=p.dead.length?BigInt(p.dead.length+1)**BigInt(p.dead.length-1):1n;for(const g of p.groups)for(let k=2;k<g.length;k++)z*=BigInt(k);for(const [i,j] of p.covers.concat(p.max))z*=BigInt(p.groups[i].length*p.groups[j].length);if(String(z)!==p.number)return false;
 return true;
 }catch{return false;}
}
function target(p){return {minimum:p.minimum,number:p.number,basis:p.basis};}
function clone(x){return JSON.parse(JSON.stringify(x));}
// Exhaustive subset DP: each normalized clause processed once; min cost and number of optimal subsets per truth-table relation.
let counts={relations:0,by_n:[],equivalence:0,minimum_and_count:0,kernel_shifts:0,mutations_rejected:0,path_witnesses:0},t0=Date.now();
for(let n=1;n<=4;n++){
 const U=universe(n),full=(1<<(1<<n))-1;
 let dp=new Map([[full,[0,1n]]]);
 for(const c of U){let mask=0;for(let b=0;b<(1<<n);b++)if(sat([c],b))mask|=1<<b;let next=new Map([...dp].map(([k,v])=>[k,v.slice()]));for(const [r,[m,k]] of dp){let s=r&mask,v=next.get(s);if(!v||m+1<v[0])next.set(s,[m+1,k]);else if(m+1===v[0])v[1]+=k;}dp=next;}
 for(const [r,[m,k]] of dp){
  const F=U.filter(c=>{for(let b=0;b<(1<<n);b++)if((r&(1<<b))&&!sat([c],b))return false;return true;});
  let p=produce(n,F),g=target(p);if(!receive(n,F,g,p))throw Error("receiver");
  if(p.minimum!==m||p.number!==String(k))throw Error("min/count n="+n+" r="+r+" "+JSON.stringify(p)+" expected "+m+" "+k);
  counts.relations++;counts.minimum_and_count++;counts.path_witnesses+=p.forward.length+p.backward.length;
  let span=new Set([0]);for(const group of p.basis){let d=group.reduce((a,i)=>a|(1<<i),0);for(const v of [...span])span.add(v^d);}
  for(let b=0;b<(1<<n);b++){if(sat(p.G,b)!==!!(r&(1<<b)))throw Error("equiv");counts.equivalence++;let ok=true;for(let a=0;a<(1<<n);a++)if(!!(r&(1<<a))!==!!(r&(1<<(a^b))))ok=false;if(ok!==span.has(b))throw Error("kernel");counts.kernel_shifts++;}
  const bads=[q=>q.minimum++,q=>q.number="0",q=>q.basis.push([]),q=>q.groups.push([])];if(p.forward.length)bads.push(q=>q.forward.pop());if(p.backward.length)bads.push(q=>q.backward[0].p=[]);for(const f of bads){let q=clone(p);f(q);if(receive(n,F,g,q))throw Error("mutation accepted");counts.mutations_rejected++;}
 }
 counts.by_n.push({n,relations:dp.size});
}
let census_ms=Date.now()-t0,bench=[],seed=20261203;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
for(const n of [8,16,32,64]){
 let U=universe(n),F=U.filter(c=>rng()<0.20),s=Date.now(),p=produce(n,F),produce_ms=Date.now()-s;s=Date.now();if(!receive(n,F,target(p),p))throw Error("large");let verify_ms=Date.now()-s;
 bench.push({n,input_clauses:F.length,output_clauses:p.minimum,certificate_json_bytes:JSON.stringify(p).length,source_json_bytes:JSON.stringify(F).length,output_json_bytes:JSON.stringify(p.G).length,produce_ms,verify_ms,dead:p.dead.length,live_groups:p.groups.length});
}
// Structured all-live workloads (chain of equality pairs; dense redundant arcs) avoid the all-dead random bias.
for(const n of [16,32,64]){
 let F=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&(Math.floor(i/2)<=Math.floor(j/2)))F.push(["a",i,j]);
 let s=Date.now(),p=produce(n,F),produce_ms=Date.now()-s;s=Date.now();if(!receive(n,F,target(p),p))throw Error("structured");bench.push({n,kind:"live_equality_chain",input_clauses:F.length,output_clauses:p.minimum,certificate_json_bytes:JSON.stringify(p).length,source_json_bytes:JSON.stringify(F).length,output_json_bytes:JSON.stringify(p.G).length,produce_ms,verify_ms:Date.now()-s,dead:p.dead.length,live_groups:p.groups.length});
}
return {status:"PASS",counts,census_ms,bench,seed_initial:20261203,clock:"V8 Date.now integer ms; single runs, no speedup inference",scope:"normalized Horn 2-CNF in known satisfying base coordinates; no auxiliary variables; no Corsa or proof assistant invocation"};
}
console.log(JSON.stringify(experiment(),null,2));
