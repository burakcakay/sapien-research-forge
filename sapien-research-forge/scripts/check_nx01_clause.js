"use strict";
function run(){
 const check=(v,m="check")=>{if(!v)throw Error(m)}, clone=x=>JSON.parse(JSON.stringify(x)), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const bit=(x,i)=>!!(x&(1n<<BigInt(i))), mask=xs=>xs.reduce((a,i)=>a|(1n<<BigInt(i)),0n);
 const lit=(w,l)=>!!((w>>(l>>1))&1)!==!!(l&1);
 const satcl=(w,c)=>lit(w,c[0])||lit(w,c[1]);
 const brute=(n,A,E,q)=>{for(let w=0;w<2**n;w++)if(q.every(l=>lit(w,l))&&A.every((c,i)=>!bit(E,i)||satcl(w,c)))return w;return -1};
 const arcs=c=>[[c[0]^1,c[1]],[c[1]^1,c[0]]];
 function graph(n,A,E,q){
  let g=Array.from({length:2*n},()=>[]), rev=g.map(()=>[]);
  function add(c,id){for(let [u,v] of arcs(c)){g[u].push([v,id]);rev[v].push([u,id])}}
  A.forEach((c,i)=>{if(bit(E,i))add(c,i)});q.forEach((l,i)=>add([l,l],-i-1));return [g,rev];
 }
 function produce(n,A,E,q){
  let [g,rev]=graph(n,A,E,q),seen=new Set(),order=[],comp=Array(2*n).fill(-1);
  function dfs(u){if(seen.has(u))return;seen.add(u);for(let [v] of g[u])dfs(v);order.push(u)}
  for(let i=0;i<2*n;i++)dfs(i);
  function dfs2(u,c){if(comp[u]>=0)return;comp[u]=c;for(let [v] of rev[u])dfs2(v,c)}
  let c=0;for(let u of order.reverse())if(comp[u]<0)dfs2(u,c++);
  function path(s,t){let queue=[s],p=new Map([[s,null]]);for(let u of queue){if(u===t)break;for(let [v,id] of g[u])if(!p.has(v)){p.set(v,[u,v,id]);queue.push(v)}}check(p.has(t));let out=[];for(let v=t;v!==s;){let e=p.get(v);out.push(e);v=e[0]}return out.reverse()}
  for(let i=0;i<2*n;i+=2)if(comp[i]===comp[i+1])return {q:q.slice(),sat:false,root:i,paths:[path(i,i+1),path(i+1,i)]};
  let w=0;for(let i=0;i<n;i++)if(comp[2*i]>comp[2*i+1])w|=1<<i;return {q:q.slice(),sat:true,w};
 }
 // Receiver derives guard from evidence and the independently supplied universe/query.
 // Restricted generated JSON profile; not a hardened parser.
 function verify(n,A,E,q,p){
  if(!p||!eq(p.q,q)||typeof p.sat!=="boolean")return null;
  if(p.sat){
   if(!Number.isInteger(p.w)||p.w<0||p.w>=2**n||!q.every(l=>lit(p.w,l)))return null;
   let ids=[];for(let i=0;i<A.length;i++)if(!satcl(p.w,A[i])){if(bit(E,i))return null;ids.push(i)}
   return {want:0,ids};
  }
  if(!Number.isInteger(p.root)||p.root<0||p.root>=2*n||!Array.isArray(p.paths)||p.paths.length!==2)return null;
  let ids=new Set();
  for(let j=0;j<2;j++){
   let u=p.root^j,target=u^1,ps=p.paths[j];if(!Array.isArray(ps)||!ps.length)return null;
   for(let e of ps){if(!Array.isArray(e)||e.length!==3||!e.every(Number.isInteger)||e[0]!==u)return null;
    let [a,b,id]=e,c;
    if(id>=0){if(id>=A.length||!bit(E,id))return null;c=A[id];ids.add(id)}
    else{let l=q[-id-1];if(l===undefined)return null;c=[l,l]}
    if(!arcs(c).some(z=>z[0]===a&&z[1]===b))return null;u=b;
   }if(u!==target)return null;
  }
  return {want:1,ids:[...ids].sort((a,b)=>a-b)};
 }
 const valid=(g,E)=>g.ids.every(i=>bit(E,i)===!!g.want);
 function buildIndex(gs,E,m){
  let pool=[],keys=new Map(),inc=Array.from({length:m},()=>[]),qmap=[];
  for(let g of gs){let k=g.want+":"+g.ids.join(","),j=keys.get(k);
   if(j===undefined){j=pool.length;keys.set(k,j);pool.push({...g,bad:g.ids.filter(i=>bit(E,i)!==!!g.want).length,weight:0});for(let i of g.ids)inc[i].push(j)}
   qmap.push(j);pool[j].weight++;
  }
  let live=pool.reduce((s,g)=>s+(g.bad===0?g.weight:0),0),touches=0;
  function flip(i,after){for(let j of inc[i]){let g=pool[j],old=g.bad===0;g.bad+=(after===!!g.want?-1:1);check(g.bad>=0);let now=g.bad===0;if(old!==now)live+=now?g.weight:-g.weight;touches++}}
  return {pool,inc,qmap,flip,count:()=>live,touches:()=>touches};
 }
 const A=[[0,0],[1,1],[2,2],[3,3],[0,2],[0,3],[1,2],[1,3]];
 const Q=[[],[0],[1],[2],[3],[0,2],[0,3],[1,2],[1,3]];
 const packets=[],truth=[],guards=[];let checked=0,rejected=0,sat=0,unsat=0;
 for(let e=0;e<256;e++){let E=BigInt(e),pRow=[],tRow=[],gRow=[];
  for(let q of Q){let p=produce(2,A,E,q),g=verify(2,A,E,q,p),actual=brute(2,A,E,q)>=0;check(g&&p.sat===actual,"SCC/receiver");checked++;sat+=+actual;unsat+=+!actual;pRow.push(p);tRow.push(actual);gRow.push(g);
   let m=clone(p);m.q=[0,1];check(verify(2,A,E,q,m)===null);rejected++;
   m=clone(p);if(p.sat)m.w=4;else m.paths[0]=[];check(verify(2,A,E,q,m)===null);rejected++;
   m=clone(p);m.sat=!m.sat;check(verify(2,A,E,q,m)===null);rejected++;
  }packets.push(pRow);truth.push(tRow);guards.push(gRow);
 }
 let triples=0,safe=0,unknown=0,unchangedUnknown=0,indexChecks=0,indexTouches=0,fallback=0;
 for(let e=0;e<256;e++){let idx=buildIndex(guards[e],BigInt(e),8),prev=e;
  for(let step=0;step<256;step++){
   let v=step^(step>>1);
   for(let i=0;i<8;i++)if(((prev^v)>>i)&1)idx.flip(i,!!((v>>i)&1));
   prev=v;let E=BigInt(v),live=0;
   for(let j=0;j<Q.length;j++){let g=guards[e][j],ok=valid(g,E);check(ok===(idx.pool[idx.qmap[j]].bad===0),"index");indexChecks++;triples++;
    if(ok){safe++;live++;check(truth[e][j]===truth[v][j],"unsafe reuse")}
    else{unknown++;unchangedUnknown+=+(truth[e][j]===truth[v][j]);let p=packets[v][j];check(verify(2,A,E,Q[j],p)&&p.sat===truth[v][j],"fallback certificate");fallback++}
   }check(live===idx.count(),"index count");
  }indexTouches+=idx.touches();
 }
 // Exact deletion cost equals min vertex cover, independently enumerate covers.
 let graphs=0,nonempty=0,subsetChecks=0;
 for(let n=1;n<=5;n++){let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
  for(let em=0;em<2**edges.length;em++){let H=edges.filter((_,i)=>(em>>i)&1),F=H.map(([i,j])=>[2*i,2*j]);for(let i=0;i<n;i++)F.push([2*i+1,2*n+1]);
   let E=(1n<<BigInt(F.length))-1n,vc=n+1,opt=n+1;
   check(brute(n+1,F,E,[])>=0);
   for(let w=0;w<2**n;w++){let size=0;for(let i=0;i<n;i++)size+=(w>>i)&1;
    if(H.every(([i,j])=>((w>>i)&1)||((w>>j)&1)))vc=Math.min(vc,size);
    opt=Math.min(opt,F.filter(c=>!satcl(w|(1<<n),c)).length);
   }check(vc===opt,"vertex-cover identity");graphs++;nonempty+=+(H.length>0);
   if(n<=4){let exact=F.length+1;for(let d=0;d<2**F.length;d++){let size=0;for(let i=0;i<F.length;i++)size+=(d>>i)&1;if(size>=exact)continue;subsetChecks++;if(brute(n+1,F,E^BigInt(d),[2*n])>=0)exact=size}check(exact===vc,"clause deletion subset oracle")}
  }
 }
 // Complete graph: n pairwise edge-disjoint paths certified; cut all z outgoing arcs.
 let clique=[];for(let n=3;n<=8;n++){let F=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)F.push([2*i,2*j]);for(let i=0;i<n;i++)F.push([2*i+1,2*n+1]);let E=(1n<<BigInt(F.length))-1n,[g]=graph(n+1,F,E,[]),used=new Set();
  for(let i=0;i<n;i++){let j=(i+1)%n,p=[2*n,2*i+1,2*j,2*n+1];for(let k=0;k<3;k++){let key=p[k]+":"+p[k+1];check(!used.has(key)&&g[p[k]].some(x=>x[0]===p[k+1]));used.add(key)}}check(new Set(g[2*n].map(e=>e[0])).size===n);
  let opt=F.length;for(let w=0;w<2**n;w++)opt=Math.min(opt,F.filter(c=>!satcl(w|(1<<n),c)).length);check(opt===n-1);
  clique.push({n,arc_radius:n,clause_radius:opt,conservative_floor:Math.ceil(n/2)});
 }
 // Benchmark equal trusted guards: deduplicated bitset scan vs incidence index.
 let seed=20261202;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed},now=()=>Date.now(),med=xs=>xs.slice().sort((a,b)=>a-b)[xs.length>>1];
 let bench=[];
 for(let dense of [false,true]){
  let n=20,U=[];for(let i=0;i<2*n;i++)for(let j=i;j<2*n;j++)if(j!==(i^1))U.push([i,j]);
  let a=[];while(a.length<180){let c=U[rng()%U.length];if(!a.includes(c))a.push(c)}
  let e=0n;for(let i=0;i<(dense?90:30);i++)e|=1n<<BigInt(i);
  let q=[];for(let i=0;i<2*n;i++)for(let j=i+1;j<2*n;j++)if(j!==(i^1))q.push([i,j]);
  let ts=now(),ps=q.map(x=>produce(n,a,e,x)),prod_ms=now()-ts;
  ts=now();let gs=ps.map((p,i)=>verify(n,a,e,q[i],p));check(gs.every(Boolean));let verify_ms=now()-ts;
  let events=[];for(let i=0;i<1000;i++)events.push(rng()%a.length);
  let ix=buildIndex(gs,e,a.length),pool=ix.pool.map(g=>({want:g.want,mask:mask(g.ids),weight:g.weight})),raw=JSON.stringify(ps),guardBytes=JSON.stringify(gs).length,indexBytes=JSON.stringify({pool:ix.pool,inc:ix.inc,qmap:ix.qmap}).length;
  let expected=[],E=e;
  for(let i of events){E^=1n<<BigInt(i);let count=0;for(let g of gs)count+=+valid(g,E);expected.push(count);ix.flip(i,bit(E,i));check(count===ix.count(),"large index")}
  let timings={scan:[],index:[],index_build:[],bitset_build:[]};
  for(let t=0;t<7;t++){
   let st=now(),tmp=buildIndex(gs,e,a.length);timings.index_build.push(now()-st);
   st=now();let pp=tmp.pool.map(g=>({want:g.want,mask:mask(g.ids),weight:g.weight}));timings.bitset_build.push(now()-st);
   E=e;st=now();let out=[];for(let i of events){E^=1n<<BigInt(i);let count=0;for(let g of pp){let v=E&g.mask;if(g.want?v===g.mask:v===0n)count+=g.weight}out.push(count)}timings.scan.push(now()-st);check(eq(out,expected));
   E=e;st=now();out=[];for(let i of events){E^=1n<<BigInt(i);tmp.flip(i,bit(E,i));out.push(tmp.count())}timings.index.push(now()-st);check(eq(out,expected));
  }
  bench.push({name:dense?"dense":"sparse",queries:q.length,unique_guards:pool.length,updates:events.length,index_incidence_visits:ix.touches(),bitset_guard_checks:pool.length*events.length,produce_ms_single:prod_ms,verify_ms_single:verify_ms,median_ms:Object.fromEntries(Object.entries(timings).map(([k,v])=>[k,med(v)])),packet_ascii_bytes:raw.length,guard_ascii_bytes:guardBytes,index_ascii_bytes:indexBytes,workload:"static guard validity counts, cumulative edits; fallback not timed; authenticated diff assumed"});
 }
 return {checked,sat,unsat,rejected,triples,safe,unknown,unchangedUnknown,indexChecks,indexTouches,fallback,graphs,nonempty,subsetChecks,clique,bench};
}
console.log(JSON.stringify(run(),null,2));
