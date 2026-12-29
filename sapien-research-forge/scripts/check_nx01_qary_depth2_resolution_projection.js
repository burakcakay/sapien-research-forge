/* Ξ-NEXUS NX-01 P3/G0 | 2026-12-30 | parent 8ebbc96582ba116a097299cd4d56ea9311e2655d
Source: check_nx01_qary_joint_projection_minimum.js blob 645a28ae57910c889c8fcfcea52871aee176dc63; binary ordered clauses exactly matched. q=3,4 independently generated synthetic d=2 profiles, not historical OMEGA-006.
Analytic result: for total may-transition rows and fixed modular-sum terminal output, existentially eliminate all reach variables. For every a,b,i,j with j != (a+b) mod q, retain binary blocker (!T1[a,i] OR !T2[i,b,j]) and all q+q^2 nonempty-row clauses. Forward: resolve root unit with first reach implication, wrong-terminal unit with second reach implication, then resolve intermediate reach. Reverse: assign actual reachable states; blockers forbid every wrong terminal. Hence exact projected equivalence, q^3(q-1)+q+q^2 clauses and q^2+q^3 transition variables. Not a minimum claim, not a subset of old CNF. q! models: each initial symbol must reach a nonempty disjoint subset of q intermediate states (common b=0 distinguishes them); all subsets are singletons, permutation determines all final rows. This is scoped to width exactly q and depth 2; no general P=NP claim.
Classical baseline: generic Davis-Putnam elimination of all auxiliary vars with min occurrence-product ordering, deduplicated resolvents. Same clause set, no advantage over classical preprocessing established. Literature: Een/Biere SAT 2005 DOI 10.1007/11499107_5. Local resolution checking and constructive model lifting, not LRAT or machine-formal proof. q=3 row tests are factorized, not exhaustive individual full assignments. q=4 structural checks plus two semantic controls. Actual execution: [{"q":2,"source":29,"projected":14,"transitionVars":12,"removedAux":9,"proofs":8,"rejected":16,"dpPairs":24,"dpPeak":29,"masks":4096,"good":2,"lift":2,"rowChecks":108,"rowProduct":2,"positive":1,"negative":1},{"q":3,"source":109,"projected":66,"transitionVars":36,"removedAux":19,"proofs":54,"rejected":108,"dpPairs":162,"dpPeak":109,"masks":0,"good":0,"lift":0,"rowChecks":21609,"rowProduct":6,"positive":1,"negative":1},{"q":4,"source":305,"projected":212,"transitionVars":80,"removedAux":33,"proofs":192,"rejected":384,"dpPairs":576,"dpPeak":305,"masks":0,"good":0,"lift":0,"rowChecks":0,"rowProduct":0,"positive":1,"negative":1}]
No RAM, energy, copy, dependency, or wall-clock measurement. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: depth>=3 block elimination with cost/width crossover versus bounded variable elimination; retain original source binding and don't claim historical LRAT.
*/
const fixed=[[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13],[-13,-1,14],[-13,-2,15],[-13,-3,16],[-13,-4,17],[-14,-5,18],[-14,-6,19],[-15,-9,18],[-15,-10,19],[-14,-7,20],[-14,-8,21],[-15,-11,20],[-15,-12,21],[-16,-5,20],[-16,-6,21],[-17,-9,20],[-17,-10,21],[-16,-7,18],[-16,-8,19],[-17,-11,18],[-17,-12,19],[-19],[-20]];
function run(fixed){
 const A=(b,m)=>{if(!b)throw Error(m)};
 const norm=c=>[...new Set(c)].sort((a,b)=>a-b);
 const key=c=>norm(c).join(",");
 const canon=F=>[...new Set(F.map(key))].sort().join(";");
 const range=q=>Array.from({length:q},(_,i)=>i);
 function build(q){
  const I=range(q), n=q*q+q**3, root=n+1, mid=(a,i)=>root+1+a*q+i, end=(s,j)=>root+1+q*q+s*q+j, t=(a,i)=>1+a*q+i, u=(i,b,j)=>1+q*q+(i*q+b)*q+j;
  const F=[], G=[], proof=[], ids=new Map();
  const add=c=>{F.push(c);ids.set(key(c),F.length);};
  for(const a of I)add(I.map(i=>t(a,i)));
  for(const i of I)for(const b of I)add(I.map(j=>u(i,b,j)));
  G.push(...F.map(c=>c.slice()));
  add([root]);
  for(const a of I)for(const i of I)add([-root,-t(a,i),mid(a,i)]);
  for(const a of I)for(const b of I)for(const i of I)for(const j of I)add([-mid(a,i),-u(i,b,j),end((a+b)%q,j)]);
  for(const s of I)for(const j of I)if(s!==j)add([-end(s,j)]);
  for(const a of I)for(const b of I)for(const i of I)for(const j of I)if(j!==(a+b)%q){
   const c=[-t(a,i),-u(i,b,j)]; G.push(c);
   proof.push({c,ids:[[root],[ -root,-t(a,i),mid(a,i)],[-end((a+b)%q,j)],[-mid(a,i),-u(i,b,j),end((a+b)%q,j)]].map(c=>ids.get(key(c))),p:[root,end((a+b)%q,j),mid(a,i)]});
  }
  return {q,n,F,G,proof,root,mid,end,t,u};
 }
 // Local independent resolution receiver; source IDs 1-based.
 function resolve(a,b,p){
  if(!a||!b||!a.includes(p)||!b.includes(-p))throw Error("pivot");
  const c=norm([...a.filter(x=>x!==p),...b.filter(x=>x!==-p)]);
  if(c.some(x=>c.includes(-x)))throw Error("tautology");
  return c;
 }
 function check(F,w){
  try{
   if(w.ids.length!==4||w.p.length!==3)return false;
   const [a,b,c,d]=w.ids.map(i=>F[i-1]);
   const x=resolve(a,b,w.p[0]), y=resolve(d,c,w.p[1]);
   return key(resolve(x,y,w.p[2]))===key(w.c);
  }catch(e){return false;}
 }
 // Generic classical Davis-Putnam, all auxiliary variables, min product ordering.
 function dp(F,n,last){
  let cur=F.map(norm), pairs=0, peak=cur.length;
  let pending=Array.from({length:last-n},(_,i)=>n+i+1);
  while(pending.length){
   const score=p=>cur.filter(c=>c.includes(p)).length*cur.filter(c=>c.includes(-p)).length;
   pending.sort((a,b)=>score(a)-score(b)||a-b);
   const p=pending.shift(), pos=cur.filter(c=>c.includes(p)), neg=cur.filter(c=>c.includes(-p));
   const rest=cur.filter(c=>!c.includes(p)&&!c.includes(-p)), map=new Map(rest.map(c=>[key(c),c]));
   for(const a of pos)for(const b of neg){pairs++;const c=norm([...a.filter(x=>x!==p),...b.filter(x=>x!==-p)]);if(!c.some(x=>c.includes(-x)))map.set(key(c),c);}
   cur=[...map.values()];peak=Math.max(peak,cur.length);
  }
  return {cur,pairs,peak};
 }
 const sat=(F,val)=>F.every(c=>c.some(l=>l>0?val(l):!val(-l)));
 const out=[];
 for(const q of [2,3,4]){
  const z=build(q),{F,G,n,proof,root,mid,end,t,u}=z,I=range(q);
  if(q===2)A(JSON.stringify(F)===JSON.stringify(fixed),"fixed ordered source mismatch");
  A(F.length===q**4+3*q*q+1&&G.length===q+q*q+q**3*(q-1),"counts");
  let rejected=0;
  for(const w of proof){
   A(check(F,w),"resolution");
   A(!check(F,{...w,c:w.c.slice(0,1)}),"bad conclusion");rejected++;
   A(!check(F,{...w,ids:[0,...w.ids.slice(1)]}),"bad source id");rejected++;
  }
  const base=dp(F,n,root+2*q*q);
  A(canon(base.cur)===canon(G),"DP exact clause set");
  // Reverse lifting: actual least reachability, not recovering arbitrary old R.
  let masks=0, good=0, lift=0, rowChecks=0, rowProduct=0;
  function oracle(val){
   for(const a of I)if(!I.some(i=>val(t(a,i))))return false;
   for(const i of I)for(const b of I)if(!I.some(j=>val(u(i,b,j))))return false;
   for(const a of I)for(const b of I)for(const i of I)for(const j of I)
    if(val(t(a,i))&&val(u(i,b,j))&&j!==(a+b)%q)return false;
   return true;
  }
  function lifted(val){
   let R=new Set([root]);
   for(const a of I)for(const i of I)if(val(t(a,i)))R.add(mid(a,i));
   for(const a of I)for(const b of I)for(const i of I)for(const j of I)if(R.has(mid(a,i))&&val(u(i,b,j)))R.add(end((a+b)%q,j));
   return v=>v<=n?val(v):R.has(v);
  }
  if(q===2)for(let m=0;m<2**n;m++){
   const val=i=>Boolean(m&(1<<(i-1)));const ok=oracle(val); masks++;
   A(sat(G,val)===ok&&sat(F,lifted(val))===ok,"source semantic");
   if(ok){good++;lift++;}
  }
  // q=2,3 exhaustive nonempty first rows, and all possible nonempty last-row subsets separately.
  // Last rows are independent once first rows fixed; count entire nondeterministic universe by product.
  if(q<=3){
   const lim=2**q-1;
   for(let m=0;m<lim**q;m++){
    let h=m;const first=I.map(()=>{const v=h%lim+1;h=Math.floor(h/lim);return v;});
    let prod=1;
    for(const i of I)for(const b of I){
     const relevant=G.filter(c=>c.length===2&&c.every(x=>x<0)&&c.some(x=>I.some(j=>-x===u(i,b,j))));
     let cnt=0;
     for(let s=1;s<=lim;s++){
      const direct=I.every(a=>!(first[a]&(1<<i))||s===(1<<((a+b)%q)));
      const val=v=>v<=q*q?Boolean(first[Math.floor((v-1)/q)]&(1<<((v-1)%q))):Boolean(s&(1<<((v-1-q*q)%q)));
      A(sat(relevant,val)===direct,"row semantic");rowChecks++;if(direct)cnt++;
     }
     prod*=cnt;
    }rowProduct+=prod;
   }
   A(rowProduct===(q===2?2:6),"q! nondeterministic model count");
  }
  // q=4 (and other profiles): a positive permutation and wrong-terminal mutation.
  const val=v=>{if(v<=q*q)return (v-1)%q===Math.floor((v-1)/q);const w=v-1-q*q;return w%q===(Math.floor(w/(q*q))+Math.floor(w/q)%q)%q;};
  A(oracle(val)&&sat(G,val)&&sat(F,lifted(val)),"positive");
  const bad=v=>v===u(0,0,1)||val(v);
  A(!oracle(bad)&&!sat(G,bad)&&!sat(F,lifted(bad)),"negative");
  out.push({q,source:F.length,projected:G.length,transitionVars:n,removedAux:1+2*q*q,proofs:proof.length,rejected,dpPairs:base.pairs,dpPeak:base.peak,masks,good,lift,rowChecks,rowProduct,positive:1,negative:1});
 }
 return out;
}
console.log(JSON.stringify(run(fixed),null,2));
