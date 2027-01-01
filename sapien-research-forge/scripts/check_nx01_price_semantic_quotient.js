/*
NX-01 P3/G0 | 2027-01-01 | SYNTHETIC | parent 422bb893fa668e9668857b77ac1e44d7d403bfec; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
Exact layered price-semantic quotient (not a new general ADD minimization theorem).
Type: fixed root R, nonempty masks, fixed static nonnegative integer prices, k distinct hot masks disjoint from static mask identities, cap D>=1. Independently variable t in [0,D]^k integers. g is capped minimum static cover of a residual. g is monotone by inclusion. For stage j, f_r(J)=g(r intersect all M_i for i in J), J subset remaining hot indices. B_r(t)=min(D,min_J(f_r(J)+sum_{i in J}t_i)).
Theorem: B_r=B_s over the full price cube iff f_r=f_s. Sufficiency by formula. Necessity: price zero on J and D elsewhere; any set using an outside index costs >=D, and among subsets of J monotonicity implies J has lowest static cost. Hence B_r(t^J)=f_r(J), including capped cases. The identical probe proves pointwise dominance iff terminal profiles pointwise dominate. Scope: numeric capped optimum, not full recovery or identity of all witnesses. Restricting price domain can destroy necessity. No general lower bound on arbitrary circuits; minimal number of classes at each fixed stage among representations that identify states and preserve all price answers. Ordered signature is terminal g, then ordered pair of child classes. Induction proves exact profile equivalence; certificate checks reachable coverage, surjectivity, uniqueness, terminal values and transitions. A chosen minimizing branch sequence can be replayed from the raw root and a static witness lifted for optimum < D; cap D does not assert attainability. Verifier independently enumerates static subsets for terminals (exponential; bounded synthetic prototype, not a fast production checker). Source scope compared as exact serialized object; not cryptographic authentication. Raw-mask input cost and mapping storage remain. Expected O(sum |L_j|) signature work after reachability/terminal costs (hashing, not bit-complexity); warm numeric O(sum |C_j|), not universal improvement; receipt includes all raw reachable masks. Reference warm DP on same layers, both numeric only; excludes witness, compilation and verification. Five V8 Date.now replays, not calibrated CPU/RAM/energy/I/O/dependency costs. Literature: Bryant 1986 doi:10.1109/TC.1986.1676819; Bahar et al. ICCAD 1993 doi:10.1109/ICCAD.1993.580054. No priority claim. Prior residual_cut_quotient is partial Boolean suffix language; prior multi_mask_meet_dag merges identical masks only; this result uses price-probe recovery of static cost profiles. G0 OPEN/G1 LOCKED, NX-01 PARTIAL, OMEGA-006 historical source unavailable; no historical CNF/LRAT validation, external agents or formal kernel. NEXT: independently verified efficient static core + source-bound quotient receipt, benchmark with classical reduced ADD and witness parity; investigate restricted/correlated prices separately.
Actual V8 execution: {"status":"FINITE_PASS","small":{"cases":315,"pairs":1485,"probes":3600,"checks":5040,"witnesses":1665,"merged":707,"smallMs":90},"panel":{"rawNodes":511,"quotientNodes":17,"rawEdges":510,"quotientEdges":30,"layerRaw":[1,2,4,8,16,32,64,128,256],"layerQuotient":[1,2,2,2,2,2,2,2,2],"compileMs":1,"verifyMs":0,"requests":2048,"repeats":5,"times":[{"rawMs":223,"quotientMs":21},{"rawMs":277,"quotientMs":19},{"rawMs":221,"quotientMs":27},{"rawMs":247,"quotientMs":25},{"rawMs":267,"quotientMs":24}],"uniqueValues":3,"changes":1351,"receiptBytes":3286},"negative":{"rawNodes":511,"quotientNodes":511,"restrictedPrices":"zero price hides different continuation costs"},"rejected":8}
Run: node check_nx01_price_semantic_quotient.js
*/
function run(){
 const A=(b,m)=>{if(!b)throw Error(m)},J=JSON.stringify,seq=n=>Array.from({length:n},(_,i)=>i),clone=x=>JSON.parse(J(x)),now=()=>Date.now();
 const valid=s=>s&&s.type==="nx01-price-quotient/v1"&&Number.isInteger(s.q)&&s.q>=1&&s.q<=12&&Number.isInteger(s.D)&&s.D>0&&s.D<=1e6&&Number.isInteger(s.root)&&s.root>=0&&s.root<2**s.q&&Array.isArray(s.hot)&&Array.isArray(s.static)&&s.hot.length<=12&&s.static.length<=12&&s.hot.every(m=>Number.isInteger(m)&&m>0&&m<2**s.q)&&new Set(s.hot).size===s.hot.length&&s.static.every(p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&p[0]>0&&p[0]<2**s.q&&!s.hot.includes(p[0])&&Number.isInteger(p[1])&&p[1]>=0&&p[1]<=s.D);
 const source=(q,D,root,hot,stat)=>({type:"nx01-price-quotient/v1",q,D,root,hot,static:stat});
 function compile(s){
  A(valid(s),"source");let g=Array(2**s.q).fill(s.D);g[0]=0;
  for(let r=1;r<g.length;r++)for(let [m,c] of s.static)if((r&m)!==r)g[r]=Math.min(g[r],c+g[r&m]);
  let L=[[s.root]],k=s.hot.length;
  for(let m of s.hot)L.push([...new Set(L.at(-1).flatMap(r=>[r,r&m]))].sort((a,b)=>a-b));
  let C=L.map(()=>[]),N=L.map(()=>[]);
  for(let j=k;j>=0;j--){let ids=new Map(),next=j<k?new Map(L[j+1].map((r,i)=>[r,C[j+1][i]])):null;
   for(let r of L[j]){let sig=next?[next.get(r),next.get(r&s.hot[j])]:[g[r]],key=J(sig);if(!ids.has(key)){ids.set(key,N[j].length);N[j].push(sig)}C[j].push(ids.get(key))}
  }
  return {type:s.type,scope:clone(s),L,C,N};
 }
 // Independent reference uses exhaustive static selections, not producer recurrence.
 function staticRef(s,r){let v=s.D,w=null;for(let b=0;b<2**s.static.length;b++){let x=r,c=0;for(let i=0;i<s.static.length;i++)if(b>>i&1){x&=s.static[i][0];c+=s.static[i][1]}if(x===0&&c<v){v=c;w=b}}return [v,w]}
 function verify(s,z){
  if(!valid(s)||!z||z.type!==s.type||J(s)!==J(z.scope))return false;
  let k=s.hot.length;if(![z.L,z.C,z.N].every(a=>Array.isArray(a)&&a.length===k+1))return false;
  let reachable=new Set([s.root]);
  for(let j=0;j<=k;j++){
   let l=z.L[j],c=z.C[j],n=z.N[j];if(![l,c,n].every(Array.isArray)||J(l)!==J([...reachable].sort((a,b)=>a-b))||c.length!==l.length||!c.every(i=>Number.isInteger(i)&&i>=0&&i<n.length)||new Set(c).size!==n.length)return false;
   if(j<k)reachable=new Set([...reachable,...[...reachable].map(r=>r&s.hot[j])]);
  }
  for(let j=k;j>=0;j--){
   let next=j<k?new Map(z.L[j+1].map((r,i)=>[r,z.C[j+1][i]])):null,keys=new Set();
   for(let sig of z.N[j]){if(keys.has(J(sig)))return false;keys.add(J(sig))}
   for(let i=0;i<z.L[j].length;i++){let r=z.L[j][i],expected=next?[next.get(r),next.get(r&s.hot[j])]:[staticRef(s,r)[0]];if(J(expected)!==J(z.N[j][z.C[j][i]]))return false}
  }return true;
 }
 function evaluate(s,z,t){let k=t.length,p=z.N.map(()=>[]);p[k]=z.N[k].map(a=>a[0]);for(let j=k-1;j>=0;j--)p[j]=z.N[j].map(([a,b])=>Math.min(p[j+1][a],t[j]+p[j+1][b]));return p}
 function direct(s,j,r,t){let best=s.D;for(let b=0;b<2**(s.hot.length-j);b++){let x=r,c=0;for(let h=j;h<s.hot.length;h++)if(b>>(h-j)&1){x&=s.hot[h];c+=t[h-j]}best=Math.min(best,c+staticRef(s,x)[0])}return best}
 function profile(s,j,r){return seq(2**(s.hot.length-j)).map(b=>{let x=r;for(let h=j;h<s.hot.length;h++)if(b>>(h-j)&1)x&=s.hot[h];return staticRef(s,x)[0]})}
 function lift(s,z,t,p){let id=z.C[0][0],r=s.root,c=0,hot=[];if(p[0][id]===s.D)return null;for(let j=0;j<t.length;j++){let [a,b]=z.N[j][id];if(p[j+1][a]>t[j]+p[j+1][b]){id=b;r&=s.hot[j];c+=t[j];hot.push(j)}else id=a}let [v,w]=staticRef(s,r);A(w!==null&&c+v===p[0][0],"lift optimum");let x=s.root,cc=0;for(let j of hot){x&=s.hot[j];cc+=t[j]}for(let i=0;i<s.static.length;i++)if(w>>i&1){x&=s.static[i][0];cc+=s.static[i][1]}A(x===0&&cc===p[0][0],"raw witness");return [hot,w]}
 let started=now(),cases=0,pairs=0,probes=0,checks=0,witnesses=0,merged=0;
 for(let a=1;a<8;a++)for(let b=a+1;b<8;b++)for(let c=1;c<8;c++)if(c!==a&&c!==b)for(let u=0;u<3;u++){
  let s=source(3,3,7,[a,b],[[c,u]]),z=compile(s);A(verify(s,z),"receipt");cases++;
  for(let j=0;j<=2;j++){let l=z.L[j],prof=l.map(r=>profile(s,j,r));for(let i=0;i<l.length;i++)for(let h=i+1;h<l.length;h++){let same=J(prof[i])===J(prof[h]);A(same===(z.C[j][i]===z.C[j][h]),"minimal");pairs++;if(same)merged++;for(let m=0;m<2**(2-j);m++){let t=seq(2-j).map(i=>m>>i&1?0:s.D);A(direct(s,j,l[i],t)===prof[i][m]&&direct(s,j,l[h],t)===prof[h][m],"probe");probes+=2}}}
  for(let x=0;x<=3;x++)for(let y=0;y<=3;y++){let t=[x,y],p=evaluate(s,z,t);A(p[0][0]===direct(s,0,7,t),"value");checks++;if(lift(s,z,t,p))witnesses++}
 }
 let smallMs=now()-started;
 // Strong compression family: one static mask removes all queried bits.
 let k=8,root=255,Q=511,h=seq(k).map(i=>Q^(1<<i)),s=source(9,20,root,h,[[256,10]]),t0=now(),z=compile(s),compileMs=now()-t0;t0=now();A(verify(s,z),"panel receipt");let verifyMs=now()-t0;
 let n=z.L.reduce((a,l)=>a+l.length,0),m=z.N.reduce((a,l)=>a+l.length,0);A(n===511&&m===17,"compression expected");
 // Same fixed layer structure, numeric-only reference (no quotient), identical terminal values.
 let raw=z.L.map((l,j)=>j===k?l.map(r=>staticRef(s,r)[0]):l.map(r=>{let ix=new Map(z.L[j+1].map((u,i)=>[u,i]));return [ix.get(r),ix.get(r&s.hot[j])]}));
 function rawEval(t){let p=raw[k];for(let j=k-1;j>=0;j--)p=raw[j].map(([a,b])=>Math.min(p[a],t[j]+p[b]));return p[0]}
 let prices=seq(2048).map(i=>seq(k).map(j=>((i*(j+3)+j*j+Math.floor(i/11))%4))),times=[],values=[];
 for(let rep=0;rep<5;rep++){let a,b,t=now();a=prices.map(rawEval);let rawMs=now()-t;t=now();b=prices.map(x=>evaluate(s,z,x)[0][0]);let quotientMs=now()-t;A(J(a)===J(b),"panel values");if(!rep)values=a;times.push({rawMs,quotientMs})}
 let neg=source(9,300,root,h,h.map((x,i)=>[x^256,1<<i])),nz=compile(neg);A(verify(neg,nz)&&nz.L.every((l,j)=>l.length===nz.N[j].length),"no compression");
 // Narrow prices cannot recover coefficients: with only price zero, both nonempty residuals are eliminated by a hot choice.
 let cs=source(3,5,3,[4],[[6,1],[5,2]]),cz=compile(cs);A(verify(cs,cz),"control");A(direct(cs,0,1,[0])===direct(cs,0,2,[0])&&direct(cs,0,1,[5])!==direct(cs,0,2,[5]),"restricted-domain counterexample");
 let rejected=0;function reject(s2,z2){A(!verify(s2,z2),"mutation accepted");rejected++}
 let bad=clone(z);bad.C[k][0]=bad.C[k][1];reject(s,bad);bad=clone(z);bad.N[k][0][0]++;reject(s,bad);bad=clone(z);bad.N[0][0].reverse();reject(s,bad);bad=clone(z);bad.L[1].pop();reject(s,bad);bad=clone(z);bad.N[k].push(bad.N[k][0]);reject(s,bad);reject({...s,root:127},z);reject({...s,static:[[256,11]]},z);reject({...s,hot:s.hot.slice().reverse()},z);
 return {status:"FINITE_PASS",small:{cases,pairs,probes,checks,witnesses,merged,smallMs},panel:{rawNodes:n,quotientNodes:m,rawEdges:2*(n-z.L[k].length),quotientEdges:2*(m-z.N[k].length),layerRaw:z.L.map(x=>x.length),layerQuotient:z.N.map(x=>x.length),compileMs,verifyMs,requests:prices.length,repeats:times.length,times,uniqueValues:new Set(values).size,changes:values.slice(1).filter((x,i)=>x!==values[i]).length,receiptBytes:J(z).length},negative:{rawNodes:nz.L.reduce((a,x)=>a+x.length,0),quotientNodes:nz.N.reduce((a,x)=>a+x.length,0),restrictedPrices:"zero price hides different continuation costs"},rejected};
}
console.log(JSON.stringify(run(),null,2));
