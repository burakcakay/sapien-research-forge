"use strict";
function run(){
 const ck=(v,m="assertion")=>{if(!v)throw Error(m)}, eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), cp=x=>JSON.parse(JSON.stringify(x));
 const ids=m=>{let out=[];for(let i=0;m;i++,m>>>=1)if(m&1)out.push(i);return out}, pc=m=>ids(m).length, mask=a=>a.reduce((m,i)=>m|(1<<i),0), arcs=c=>[[c[0]^1,c[1]],[c[1]^1,c[0]]], lit=(w,l)=>!!((w>>(l>>1))&1)!==!!(l&1);
 function bad(A,w){return mask(A.flatMap((c,i)=>lit(w,c[0])||lit(w,c[1])?[]:[i]))}
 function contradiction(n,A,q,E){
  let g=Array.from({length:2*n},()=>[]);
  for(let i of ids(E))for(let [u,v] of arcs(A[i]))g[u].push([u,v,i]);
  for(let i=0;i<q.length;i++)for(let [u,v] of arcs([q[i],q[i]]))g[u].push([u,v,-i-1]);
  function path(s,t){let todo=[s],p=new Map([[s,null]]);for(let u of todo){if(u===t)break;for(let a of g[u])if(!p.has(a[1])){p.set(a[1],a);todo.push(a[1])}}if(!p.has(t))return null;let a=[];while(t!==s){let e=p.get(t);a.push(e);t=e[0]}return a.reverse()}
  for(let i=0;i<2*n;i+=2){let a=path(i,i^1),b=a&&path(i^1,i);if(b)return {root:i,paths:[a,b]}}
  return null
 }
 function core(n,A,q,p){ // Receiver derives exact mutable support, not an asserted core ID list.
  if(!p||!Number.isInteger(p.root)||p.root<0||p.root>=2*n||!Array.isArray(p.paths)||p.paths.length!==2)return null;
  let m=0;for(let j=0;j<2;j++){let u=p.root^j,ps=p.paths[j];if(!Array.isArray(ps)||!ps.length)return null;
   for(let e of ps){if(!Array.isArray(e)||e.length!==3||!e.every(Number.isInteger)||e[0]!==u)return null;let [a,b,i]=e,c=i>=0?A[i]:q[-i-1]===undefined?null:[q[-i-1],q[-i-1]];if(!c||!arcs(c).some(x=>x[0]===a&&x[1]===b))return null;if(i>=0)m|=1<<i;u=b}
   if(u!==(p.root^j^1))return null
  }return m||null // Consistent immutable pins required.
 }
 function upper(n,A,q,w){return Number.isInteger(w)&&w>=0&&w<2**n&&q.every(l=>lit(w,l))?bad(A,w):null}
 function groups(cs){
  let gs=[];for(let c of cs){let h={support:c.m,cs:[c]};for(let i=gs.length-1;i>=0;i--)if(gs[i].support&h.support){h.support|=gs[i].support;h.cs.push(...gs[i].cs);gs.splice(i,1)}gs.push(h)}
  return gs.map(g=>{let load=Array(30).fill(0),weighted=g.cs.map(c=>({p:c.p,w:0,m:c.m}));for(let pass=0;pass<2;pass++)for(let c of weighted)if(ids(c.m).every(i=>load[i]<2)){c.w++;for(let i of ids(c.m))load[i]++}return weighted.filter(c=>c.w>0).map(c=>({p:c.p,w:c.w}))}).filter(g=>g.length)
 }
 function verify(n,A,q,P){
  if(!P||!eq(P.q,q)||!Array.isArray(P.groups))return null;
  const ub=upper(n,A,q,P.assignment);if(ub===null)return null;
  let seen=0,out=[];for(let g of P.groups){if(!Array.isArray(g)||!g.length)return null;let s=0,load=Array(A.length).fill(0),row=[];
   for(let c of g){let m=core(n,A,q,c.p);if(m===null||!Number.isInteger(c.w)||c.w<1||c.w>2)return null;for(let i of ids(m)){load[i]+=c.w;if(load[i]>2)return null}s|=m;row.push({m,w:c.w})}
   if(s&seen)return null;seen|=s;out.push(row)
  }return {gs:out,ub}
 }
 function evaluate(P,E){let sum=0,block=0;for(let g of P.gs){let w=0;for(let c of g)if((E&c.m)===c.m)w+=c.w;sum+=w;block+=Math.ceil(w/2)}return [Math.ceil(sum/2),block,pc(E&P.ub)]}
 // Exact budget refutation: branch on every mutable clause of one verified contradiction.
 function refute(n,A,q,E,k){if(k<0)return null;let p=contradiction(n,A,q,E);if(!p)return null;let m=core(n,A,q,p);ck(m&&((m&E)===m));let children=[];if(k>0)for(let i of ids(m)){let v=refute(n,A,q,E^(1<<i),k-1);if(!v)return null;children.push(v)}return {p,children}}
 function checkRefute(n,A,q,E,k,R){if(!R||k<0||!Array.isArray(R.children))return false;let m=core(n,A,q,R.p);if(m===null||(m&E)!==m)return false;let ii=ids(m);return k===0?R.children.length===0:R.children.length===ii.length&&ii.every((i,j)=>checkRefute(n,A,q,E^(1<<i),k-1,R.children[j]))}
 const nodes=r=>1+r.children.reduce((n,c)=>n+nodes(c),0);
 const A=[[0,0],[1,1],[2,2],[3,3],[0,2],[0,3],[1,2],[1,3]], Q=[[],[0],[1],[2],[3],[0,2],[0,3],[1,2],[1,3]];
 let R={profile:"mutable distinct unit-cost 2-CNF clauses; immutable consistent hard pins; fixed declared universe",small:{models_queries:0,core_packets:0,exact_refutations:0,refutation_nodes:0,rejected:0,edit_pairs:0,strict_group_gain:0,exact_global_intervals:0,exact_group_intervals:0,strict_over_zero:0,positive_radius_pairs:0},triangles:[]};
 let t0=Date.now();
 for(let q of Q){
  let W=[0,1,2,3].filter(w=>q.every(l=>lit(w,l))).map(w=>({w,b:bad(A,w)})), truth=Array.from({length:256},(_,E)=>W.reduce((a,b)=>pc(E&b.b)<pc(E&a.b)?b:a)), rho=truth.map((w,E)=>pc(E&w.b));
  let cs=[];for(let E=1;E<256;E++)if(rho[E]>0&&ids(E).every(i=>rho[E^(1<<i)]===0)){let p=contradiction(2,A,q,E);ck(core(2,A,q,p)===E);cs.push({p,m:E});R.small.core_packets++}
  for(let E=0;E<256;E++){
   let opt=rho[E],P={q:q.slice(),groups:groups(cs.filter(c=>(c.m&E)===c.m)),assignment:truth[E].w},V=verify(2,A,q,P);ck(V);R.small.models_queries++;
   let z=cp(P);z.q=[0,1];ck(!verify(2,A,q,z));R.small.rejected++;
   z=cp(P);z.assignment=4;ck(!verify(2,A,q,z));R.small.rejected++;
   if(P.groups.length){z=cp(P);z.groups.push(cp(z.groups[0]));ck(!verify(2,A,q,z));R.small.rejected++;
    z=cp(P);z.groups[0][0].w=3;ck(!verify(2,A,q,z));R.small.rejected++;
    z=cp(P);z.groups[0][0].p.paths[0]=[];ck(!verify(2,A,q,z));R.small.rejected++}
   if(opt>0){let p=refute(2,A,q,E,opt-1);ck(checkRefute(2,A,q,E,opt-1,p));ck(refute(2,A,q,E,opt)===null);R.small.exact_refutations++;R.small.refutation_nodes+=nodes(p);
    z=cp(p);z.p.paths[0]=[];ck(!checkRefute(2,A,q,E,opt-1,z));R.small.rejected++;
    if(opt>1){z=cp(p);z.children.pop();ck(!checkRefute(2,A,q,E,opt-1,z));R.small.rejected++}
   }
   for(let F=0;F<256;F++){let [a,b,u]=evaluate(V,F);ck(a<=b&&b<=rho[F]&&rho[F]<=u,"interval");R.small.edit_pairs++;R.small.strict_group_gain+=+(a<b);R.small.exact_global_intervals+=+(a===u);R.small.exact_group_intervals+=+(b===u);R.small.strict_over_zero+=+(b>0);R.small.positive_radius_pairs+=+(rho[F]>0)}
  }
 }
 R.small.elapsed_ms=Date.now()-t0;
 for(let t=1;t<=4;t++){
  // F_H from disjoint triangles, one shared immutable pin z. Six clauses per triangle.
  let n=3*t+1,z=2*(n-1),A=[],q=[z],gs=[],w=1<<(n-1);
  for(let j=0;j<t;j++){let v=3*j,base=A.length;A.push([2*v,2*v+2],[2*v+2,2*v+4],[2*v,2*v+4],[2*v+1,z+1],[2*v+3,z+1],[2*v+5,z+1]);w|=(1<<v)|(1<<(v+1));let cs=[[0,3,4],[1,4,5],[2,3,5]].map(a=>{let m=mask(a.map(i=>i+base));let p=contradiction(n,A,q,m);ck(core(n,A,q,p)===m);return {p,w:1}});gs.push(cs)}
  let P={q,groups:gs,assignment:w},V=verify(n,A,q,P),E=(1<<A.length)-1;ck(V);let [g,b,u]=evaluate(V,E);ck(g===Math.ceil(1.5*t)&&b===2*t&&u===b);
  let row={t,variables:n,clauses:A.length,disjoint_core_packing_optimum:t,global_fractional_ceiling:g,block_ceiling:b,assignment_upper:u,certificate_ascii_json_bytes:JSON.stringify(P).length};
  // Independently enumerate pinned assignments for each complete fixture (<=4096).
  let ref=Infinity;for(let x=0;x<2**(n-1);x++)ref=Math.min(ref,pc(bad(A,x|(1<<(n-1)))));ck(ref===u);row.assignment_oracle_checks=2**(n-1);
  // All single clause deletions and restorations: dynamic lower/upper check against enumeration.
  row.toggle_oracle_checks=0;row.exact_after_delete=0;for(let i=0;i<A.length;i++){let F=E^(1<<i),r=Infinity;for(let x=0;x<2**(n-1);x++){r=Math.min(r,pc(F&bad(A,x|(1<<(n-1)))));row.toggle_oracle_checks++}let [a,b,u]=evaluate(V,F);ck(a<=b&&b<=r&&r<=u);row.exact_after_delete+=+(b===u);ck(eq(evaluate(V,E),[g,2*t,2*t]))}
  R.triangles.push(row)
 }
 return R
}
console.log(JSON.stringify(run(),null,2));
