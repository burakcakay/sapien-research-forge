"use strict";
const experiment = function experiment(){
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  let seed=20261203;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  const bits=x=>{let a=[];for(let i=0;x;i++,x>>>=1)if(x&1)a.push(i);return a};
  const xor=a=>a.reduce((x,y)=>x^y,0);
  function dsu(n){let p=Array.from({length:n},(_,i)=>i);function root(x){while(p[x]!==x){p[x]=p[p[x]];x=p[x]}return x}return {root,join(a,b){a=root(a);b=root(b);if(a===b)return false;p[b]=a;return true}}}
  function compile(n,edges,b,p){
    assert(Number.isInteger(n)&&n>=1&&b.length===n&&Number.isInteger(p)&&p>=1&&p<=8&&b.every(x=>Number.isInteger(x)&&x>=0&&x<2**p),"scope");
    assert(edges.every(([u,v,w])=>Number.isInteger(u)&&Number.isInteger(v)&&u>=0&&v>=0&&u<n&&v<n&&u!==v&&Number.isSafeInteger(w)&&w>0),"edges");
    assert(Number.isSafeInteger(edges.reduce((s,e)=>s+e[2],0)),"weight overflow");
    assert(xor(b)===0,"unbalanced");
    let d=dsu(n),adj=Array.from({length:n},()=>[]),chords=[];
    edges.forEach(([u,v],i)=>{if(d.join(u,v)){adj[u].push([v,i]);adj[v].push([u,i])}else chords.push(i)});
    assert(chords.length<=24,"cycle limit");assert(Array.from({length:n},(_,i)=>d.root(i)).every(x=>x===d.root(0)),"connected only");
    let par=Array(n).fill(-1),pe=Array(n).fill(-1),dep=Array(n).fill(0),order=[0];par[0]=0;
    for(let k=0;k<order.length;k++){let u=order[k];for(let [v,e] of adj[u])if(par[v]===-1){par[v]=u;pe[v]=e;dep[v]=dep[u]+1;order.push(v)}}
    let flow=Array(edges.length).fill(0),mask=Array(edges.length).fill(0),bb=b.slice();
    for(let i=n-1;i>0;i--){let v=order[i];flow[pe[v]]=bb[v];bb[par[v]]^=bb[v]}
    chords.forEach((e,j)=>{let [u,v]=edges[e],h=1<<j;mask[e]=h;while(u!==v){if(dep[u]<dep[v])[u,v]=[v,u];mask[pe[u]]^=h;u=par[u]}});
    let g=chords.length,cd=dsu(g);
    for(let m of mask){let a=bits(m);for(let i=1;i<a.length;i++)cd.join(a[0],a[i])}
    let groups=new Map();for(let j=0;j<g;j++){let r=cd.root(j);if(!groups.has(r))groups.set(r,{vars:[],terms:[]});groups.get(r).vars.push(j)}
    let hist=new Map(),fixed=0;
    edges.forEach((e,i)=>{let m=mask[i],v=flow[i],w=e[2];if(!m){if(v)fixed+=w;return}let k=m+":"+v;hist.set(k,(hist.get(k)||0)+w)});
    for(let [k,w] of hist){let [m,v]=k.split(":").map(Number);groups.get(cd.root(bits(m)[0])).terms.push([m,v,w])}
    return {g,mask,flow,fixed,groups:[...groups.values()],hist:hist.size};
  }
  function optimize(c,p){
    let a=Array(c.g).fill(0),cost=c.fixed,states=0,blocks=[];
    for(let {vars,terms} of c.groups){
      let sum=terms.reduce((s,t)=>s+t[2],0),best=-1,ba=null;
      if(vars.length===1){for(let [,v,w] of terms){states++;if(w>best){best=w;ba=[v]}}}
      else {assert(p*vars.length<=20,"block enumeration limit");let n=2**(p*vars.length),base=2**p;
        for(let z=0;z<n;z++){let h=z,score=0;for(let j of vars){a[j]=h%base;h=Math.floor(h/base)}for(let [m,v,w] of terms)if(xor(bits(m).map(j=>a[j]))===v)score+=w;states++;if(score>best){best=score;ba=vars.map(j=>a[j])}}
      }
      vars.forEach((v,i)=>a[v]=ba[i]);cost+=sum-best;blocks.push({vars:vars.length,terms:terms.length,cost:sum-best});
    }
    const f=c.flow.map((v,i)=>v^xor(bits(c.mask[i]).map(j=>a[j])));
    return {cost,flow:f,offsets:a,states,blocks};
  }
  function solve(n,e,b,p){return optimize(compile(n,e,b,p),p)}
  function valid(n,e,b,p,f,cost){if(!Array.isArray(f)||f.length!==e.length||!f.every(x=>Number.isInteger(x)&&x>=0&&x<2**p))return false;let a=Array(n).fill(0),s=0;for(let i=0;i<e.length;i++){let [u,v,w]=e[i];a[u]^=f[i];a[v]^=f[i];if(f[i])s+=w}return s===cost&&a.every((x,i)=>x===b[i])}
  // Independent edge-subset oracle: no cycle basis, no flow construction.
  function oracle(n,e,b){let best=Infinity;for(let z=0;z<2**e.length;z++){let cost=0,d=dsu(n);for(let i=0;i<e.length;i++)if(z>>i&1){d.join(e[i][0],e[i][1]);cost+=e[i][2]}if(cost>=best)continue;let a=Array(n).fill(0);for(let i=0;i<n;i++)a[d.root(i)]^=b[i];if(a.every(x=>x===0))best=cost}return best}
  // Independent raw cycle assignment enumeration, not histogram-based.
  function raw(c,e,p){assert(p*c.g<=22,"raw limit");let best=Infinity,n=2**(p*c.g),base=2**p,ab=Array(c.g),ix=c.mask.map(bits);
    for(let z=0;z<n;z++){let h=z;for(let i=0;i<c.g;i++){ab[i]=h%base;h=Math.floor(h/base)}let cost=0;for(let i=0;i<e.length;i++){let v=c.flow[i];for(let j of ix[i])v^=ab[j];if(v)cost+=e[i][2]}if(cost<best)best=cost}return best}
  let counts={graphs:0,exhaustive:0,seeded:0,rawChecks:0,invalidWitnessRejected:0,sharedGap:0};
  function test(n,e,b,p,kind){
    let s=solve(n,e,b,p);assert(valid(n,e,b,p,s.flow,s.cost),"invalid witness");assert(s.cost===oracle(n,e,b),"subset mismatch");counts[kind]++;
    if(p*(e.length-n+1)<=12){assert(s.cost===raw(compile(n,e,b,p),e,p),"raw mismatch");counts.rawChecks++}
    if(e.length){let f=s.flow.slice();f[0]^=1;assert(!valid(n,e,b,p,f,s.cost),"mutation accepted");counts.invalidWitnessRejected++}
  }
  let all=[];for(let u=0;u<4;u++)for(let v=u+1;v<4;v++)all.push([u,v,1+(u+2*v)%3]);
  for(let z=0;z<64;z++){let e=all.filter((_,i)=>z>>i&1),d=dsu(4);for(let [u,v] of e)d.join(u,v);if([0,1,2,3].some(i=>d.root(i)!==d.root(0)))continue;counts.graphs++;for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)test(4,e,[a,b,c,a^b^c],2,"exhaustive")}
  for(let t=0;t<180;t++){let n=5+rand(4),p=1+rand(3),e=[],seen=new Set();function add(u,v){if(u>v)[u,v]=[v,u];let k=u+":"+v;if(u===v||seen.has(k))return;seen.add(k);e.push([u,v,1+rand(9)])}for(let i=1;i<n;i++)add(i,rand(i));let extras=rand(5),tries=0;while(e.length<n-1+extras&&tries++<40)add(rand(n),rand(n));let b=Array.from({length:n-1},()=>rand(2**p));b.push(xor(b));test(n,e,b,p,"seeded")}
  const tri=[[0,1,1],[1,2,1],[0,2,1]], lab=[1,2,3];
  assert(solve(3,tri,lab,2).cost===2,"shared gap");
  for(let u of [1,2,3]){let b=lab.map(v=>bits(v&u).length%2);assert(solve(3,tri,b,1).cost===1,"individual");counts.sharedGap++}
  function cactus(k,p){let e=[],n=3*k;for(let i=0;i<k;i++){let v=3*i;e.push([v,v+1,1+rand(9)],[v+1,v+2,1+rand(9)],[v,v+2,1+rand(9)]);if(i)e.push([v-1,v,1+rand(9)])}let b=Array.from({length:n-1},()=>rand(2**p));b.push(xor(b));return {n,e,b,p}}
  function median(a){return a.sort((a,b)=>a-b)[Math.floor(a.length/2)]}
  let benchmarks=[];
  for(let k of [3,6,12,24]){let {n,e,b,p}=cactus(k,2),c=compile(n,e,b,p),s=optimize(c,p);assert(valid(n,e,b,p,s.flow,s.cost),"cactus witness");let r={n,m:e.length,p,cycles:c.g,blocks:c.groups.length,hist:c.hist,blockCandidates:s.states,globalCandidates:2**(p*c.g),cost:s.cost,scopeBytes:JSON.stringify({n,e,b,p}).length,flowBytes:JSON.stringify(s.flow).length};let cp=[],op=[],va=[],rw=[];
    for(let j=0;j<5;j++){let a=Date.now();for(let i=0;i<1000;i++)compile(n,e,b,p);cp.push(Date.now()-a);a=Date.now();for(let i=0;i<1000;i++)optimize(c,p);op.push(Date.now()-a);a=Date.now();for(let i=0;i<1000;i++)assert(valid(n,e,b,p,s.flow,s.cost),"bench");va.push(Date.now()-a);if(k<=6){a=Date.now();for(let i=0;i<10;i++)assert(raw(c,e,p)===s.cost,"bench raw");rw.push(Date.now()-a)}}
    Object.assign(r,{compile1000Ms:median(cp),optimize1000Ms:median(op),witnessCheck1000Ms:median(va),raw10Ms:rw.length?median(rw):null});benchmarks.push(r);
  }
  return {seed:20261203,counts,benchmarks,sharedCounterexample:{graph:tri,labels:lab,allThreeNonzeroIndividualCosts:1,commonSupportCost:2},scope:"connected undirected positive integer weights, p<=8, <=24 fundamental cycles, non-singleton block p*g<=20; tests synthetic; V8 Date.now ms; witness verification checks feasibility/cost only, optimum via exact block recurrence, not formal proof"};
};
console.log(JSON.stringify(experiment(),null,2));
