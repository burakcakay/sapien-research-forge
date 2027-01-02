// NX-01 operational rank AND minimum worst-case depth certificate.
// Run: node check_nx01_operational.js ; no dependencies, synthetic inputs.
function need(x,m='check failed'){if(!x)throw Error(m)}
const enc=JSON.stringify, clone=x=>JSON.parse(enc(x));
const ints=(a,n)=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n);
function model(o,a,k){return {profile:'NX01/operational-rank-depth/1',o,a,k,cost:'one copy/action per step; initial observation free',deps:[]}}
function valid(s){need(s&&Object.keys(s).sort().join(',')==='a,cost,deps,k,o,profile'&&s.profile==='NX01/operational-rank-depth/1'&&s.cost==='one copy/action per step; initial observation free'&&Array.isArray(s.deps)&&s.deps.length===0);let n=s.o.length;need(n>=1&&n<=8&&ints(s.o,2)&&Array.isArray(s.a)&&s.a.length===2&&s.a.every(t=>t.length===n&&ints(t,n))&&Number.isInteger(s.k)&&s.k>=1&&s.k<=5)}
function quotient(s,p){
 valid(s);let n=s.o.length;need(p.length===n&&ints(p,n));let c=Math.max(...p)+1;need(new Set(p).size===c);let o=Array(c).fill(-1),a=[Array(c).fill(-1),Array(c).fill(-1)];
 for(let i=0;i<n;i++){let j=p[i];if(o[j]<0){o[j]=s.o[i];for(let t=0;t<2;t++)a[t][j]=p[s.a[t][i]]}need(o[j]===s.o[i]&&a.every((v,t)=>v[j]===p[s.a[t][i]]))}
 return {o,a,k:s.k}
}
function minimal(s){let p=s.o.slice();for(;;){let m=new Map(),q=p.map((v,i)=>{let k=enc([v,...s.a.map(t=>p[t[i]])]);if(!m.has(k))m.set(k,m.size);return m.get(k)});if(new Set(p).size===m.size)return q;p=q}}
function support(rows){let m=new Map(rows.map(r=>[enc(r),r]));return [...m.keys()].sort().map(k=>m.get(k))}
function graph(m,compressed){
 let states=[],edges=[],idx=new Map(),canon=compressed?support:x=>x;
 function add(rows){rows=canon(rows);let key=enc(rows);if(!idx.has(key)){need(states.length<250000,'resource limit');idx.set(key,states.length);states.push(rows)}return idx.get(key)}
 let roots=[0,1].map(b=>m.o.flatMap((x,i)=>x===b?[Array(m.k).fill(i)]:[])).filter(a=>a.length).map(add);
 for(let i=0;i<states.length;i++){let rows=states[i],es=[];if(rows.length>1)for(let j=0;j<m.k;j++)for(let t of m.a){let b=[[],[]];for(let r of rows){let rr=r.slice();rr[j]=t[r[j]];b[m.o[rr[j]]].push(rr)}es.push(b.filter(x=>x.length).map(add))}edges.push(es)}
 return {states,edges,roots}
}
const sum=(a,v)=>a.reduce((s,i)=>s+v[i],0);
function goal(g,v,h){return {rank:sum(g.roots,v),depth:Math.max(...g.roots.map(i=>h[i]))}}
function construct(g){
 // Every action either goes to one equal-size state or strictly smaller states.
 let N=g.states.length,sz=g.states.map(s=>s.length),max=Math.max(...sz),groups=Array.from({length:max+1},()=>[]),rev=Array.from({length:N},()=>[]),v=Array(N).fill(1),h=Array(N).fill(Infinity);
 for(let i=0;i<N;i++){groups[sz[i]].push(i);for(let e of g.edges[i]){if(e.length===1&&sz[e[0]]===sz[i])rev[e[0]].push(i);else need(e.every(j=>sz[j]<sz[i]))}}
 for(let k=1;k<=max;k++){
  let bucket=Array.from({length:k+1},()=>[]);
  for(let i of groups[k]){for(let e of g.edges[i])if(sz[e[0]]<k)v[i]=Math.max(v[i],sum(e,v));bucket[v[i]].push(i)}
  // Reverse maximum propagation on equal-size arcs (one branch only).
  for(let r=k;r>=1;r--)for(let j=0;j<bucket[r].length;j++){let i=bucket[r][j];if(v[i]!==r)continue;for(let p of rev[i])if(v[p]<r){v[p]=r;bucket[r].push(p)}}
  // Tight shrinking actions are exits with known optimal child heights.
  let B=new Map();function put(i,d){if(d<h[i]){h[i]=d;if(!B.has(d))B.set(d,[]);B.get(d).push(i)}}
  for(let i of groups[k]){if(v[i]===1)put(i,0);for(let e of g.edges[i])if(sz[e[0]]<k&&sum(e,v)===v[i])put(i,1+Math.max(...e.map(j=>h[j])))}
  // Multi-source reverse shortest paths along tight equal-size arcs.
  for(let d=0;d<=N;d++)for(let i of B.get(d)||[]){if(h[i]!==d)continue;for(let p of rev[i])if(v[p]===v[i])put(p,d+1)}
  for(let i of groups[k])need(Number.isInteger(h[i])&&h[i]<=N,'nonterminating witness');
 }
 return {v,h,goal:goal(g,v,h)}
}
function reference(g){
 // Independent depth-bounded recurrence on ordered, labelled rows, no quotient.
 // V_d(s) is the maximum leaves of a tree of depth <= d; first attainment
 // of the final value is the minimum depth. No rank/height certificate used.
 let N=g.states.length,v=Array(N).fill(1),h=Array(N).fill(0),rounds=0;
 for(let d=1;d<=N+1;d++){let w=g.edges.map(es=>Math.max(1,...es.map(e=>sum(e,v))));let changed=false;for(let i=0;i<N;i++)if(w[i]!==v[i]){need(w[i]>v[i]);h[i]=d;changed=true}if(!changed)return {goal:goal(g,v,h),v,h,rounds};v=w;rounds++}
 throw Error('reference did not stabilize')
}
function certificate(s){let p=minimal(s),g=graph(quotient(s,p),true),r=construct(g);return {scope:enc(s),p,v:r.v,h:r.h,goal:r.goal}}
function verify(s,expected,c){
 try{
  valid(s);need(c&&Object.keys(c).sort().join(',')==='goal,h,p,scope,v'&&c.scope===enc(s)&&enc(c.goal)===enc(expected));let g=graph(quotient(s,c.p),true),N=g.states.length,v=c.v,h=c.h;
  need(Array.isArray(v)&&Array.isArray(h)&&v.length===N&&h.length===N);
  for(let i=0;i<N;i++)need(Number.isInteger(v[i])&&v[i]>=1&&v[i]<=g.states[i].length&&Number.isInteger(h[i])&&h[i]>=0&&h[i]<=N);
  for(let i=0;i<N;i++){
   need((h[i]===0)===(v[i]===1));let tight=false;
   for(let e of g.edges[i]){let a=sum(e,v);need(a<=v[i]);if(a===v[i]){let d=1+Math.max(...e.map(j=>h[j]));need(h[i]<=d);if(h[i]===d)tight=true}}
   need(v[i]===1||tight);
  }
  need(enc(goal(g,v,h))===enc(expected));return true
 }catch(e){return false}
}
function star(n,k){let q=n-2;return model([...Array(n-1).fill(0),1],[Array.from({length:n},(_,i)=>i<q?(i+1)%q:i),Array.from({length:n},(_,i)=>i===0||i===n-1?n-1:n-2)],k)}
function allMaps(n){return Array.from({length:n**n},(_,u)=>Array.from({length:n},(_,i)=>Math.floor(u/n**i)%n))}
function run(){
 const counts={contracts:0,exhaustive_contracts:0,random_contracts:0,star_contracts:0,support_states:0,labelled_states:0,action_checks:0,strict_state_reductions:0,negative_checks:0,reference_rounds:0,depth_exceeds_pair_bound:0};
 let stars=[],maxReduction={ratio:0},seed=20261202,unique=new Set();
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function test(s,lane){
  let c=certificate(s),g=graph(quotient(s,c.p),true),ref=graph(s,false),r=reference(ref);
  need(enc(r.goal)===enc(c.goal),'oracle mismatch');need(verify(s,r.goal,c));
  counts.contracts++;counts[lane+'_contracts']++;counts.support_states+=g.states.length;counts.labelled_states+=ref.states.length;counts.action_checks+=g.edges.reduce((s,e)=>s+e.length,0);counts.reference_rounds+=r.rounds;if(g.states.length<ref.states.length)counts.strict_state_reductions++;
  if(c.goal.depth>s.o.length-2&&c.goal.rank>1)counts.depth_exceeds_pair_bound++;
  let ratio=ref.states.length/g.states.length;if(ratio>maxReduction.ratio)maxReduction={ratio,labelled:ref.states.length,support:g.states.length,scope:s,goal:c.goal};
  // independent model, target, rank, depth and coverage mutations.
  let bad=clone(c);bad.v[0]++;need(!verify(s,r.goal,bad),'rank');counts.negative_checks++;
  bad=clone(c);bad.h[0]++;need(!verify(s,r.goal,bad),'depth');counts.negative_checks++;
  bad=clone(c);bad.h.pop();need(!verify(s,r.goal,bad),'coverage');counts.negative_checks++;
  let wrong=clone(s);wrong.o[0]^=1;need(!verify(wrong,r.goal,c),'model binding');counts.negative_checks++;
  need(!verify(s,{rank:r.goal.rank,depth:r.goal.depth+1},c),'goal binding');counts.negative_checks++;
  if(lane==='star'){let m=Math.min(s.k,s.o.length-2);need(c.goal.rank===m+2&&c.goal.depth===m*(m+1)/2);stars.push({n:s.o.length,k:s.k,...c.goal,support:g.states.length,labelled:ref.states.length,certificate_bytes:enc(c).length})}
  return c
 }
 for(let n=1;n<=3;n++){let maps=allMaps(n);for(let obs=0;obs<2**n;obs++)for(let a of maps)for(let b of maps)for(let k of [1,2])test(model(Array.from({length:n},(_,i)=>(obs>>i)&1),[a,b],k),'exhaustive')}
 for(let i=0;i<160;i++){let n=4;let s=model(Array.from({length:n},()=>rand(2)),[Array.from({length:n},()=>rand(n)),Array.from({length:n},()=>rand(n))],1+(i%3));if(unique.has(enc(s)))throw Error('duplicate larger contract');unique.add(enc(s));test(s,'random')}
 for(let n=4;n<=6;n++)for(let k=1;k<=n-2;k++)test(star(n,k),'star');
 // Cyclic Bellman equality alone can falsely certify an unreachable two-leaf reward.
 let s=model([0,0],[[0,1],[0,1]],1),g=graph(quotient(s,[0,1]),true);
 let forged={scope:enc(s),p:[0,1],v:[2],h:[1],goal:{rank:2,depth:1}};
 need(g.states.length===1&&g.edges[0].every(e=>sum(e,forged.v)===2));need(!verify(s,forged.goal,forged));counts.negative_checks++;
 // Duplicate columns are separately consumable physical copies, NOT redundant.
 let x=certificate(star(4,1)),y=certificate(star(4,2));need(x.goal.rank===3&&y.goal.rank===4);
 const benchmark=[];
 function median(a){return a.sort((x,y)=>x-y)[Math.floor(a.length/2)]}
 for(let [n,k] of [[4,2],[5,3],[6,3],[6,4]]){
  let s=star(n,k),c=certificate(s);let trials={construct:[],verify:[],reference:[]};
  for(let j=0;j<5;j++){
   let t=Date.now();let r=certificate(s);trials.construct.push(Date.now()-t);need(enc(r.goal)===enc(c.goal));
   t=Date.now();need(verify(s,c.goal,c));trials.verify.push(Date.now()-t);
   t=Date.now();let rr=reference(graph(s,false));trials.reference.push(Date.now()-t);need(enc(rr.goal)===enc(c.goal));
  }
  benchmark.push({n,k,median_ms:Object.fromEntries(Object.entries(trials).map(([k,v])=>[k,median(v)])),certificate_bytes:enc(c).length});
 }
 return {status:'PASS',counts,unique_larger_contracts:unique.size,stars,maxReduction,benchmark,seed:20261202,clock:'Date.now integer ms; values near zero are unresolved',controls:{cyclic_false_optimum_rejected:true,duplicate_columns:{k1:x.goal,k2:y.goal}},unmeasured:['peak RSS','peak allocations','energy','network','authentication','actual Corsa runtime']};
}
const result=run();if(typeof console!=='undefined')console.log(JSON.stringify(result,null,2));