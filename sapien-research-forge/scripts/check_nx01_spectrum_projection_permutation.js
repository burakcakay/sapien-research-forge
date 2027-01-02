/* NX-01 P3 | 2026-12-30 | SYNTHETIC | prior b8626b89f621b6f188b5148933a247bcce11439b | draft PR #27
Final spectrum projection certificate. Upstream externally trusted table: H_s positive integer signature multiplicities and signed coefficient rows (U,z,c) from K_U^w, with known q,a,w. Define b(z)=sum_s H_s 2^z_s>0 and signed mass m=(-1)^(q-|U|)c. True spectrum C_b=sum_{rows:b(z)=b} m. Producer hash-aggregates and supplies a permutation of all M row indices sorted by b, plus nonzero canonical spectrum. Independent receiver checks external source/profile/w, exact length, range and uniqueness, independently computes b by binary carries (not producer shifted-sum), checks nondecreasing order and sums each run, omitting zero runs; exact equality to candidate including no trailing entries. Proof: permutation checks ensure every row occurs exactly once. Nondecreasing order makes each equal-base fiber contiguous. Group sum is therefore exactly its signed mass. Conversely sorted order always exists and true canonical spectrum passes. Unique positive bases imply minimal exponential representation for all positive integer v by invertible Vandermonde (classical; cf Ben-Or/Tiwari STOC 1988 DOI 10.1145/62212.62241). No probabilistic assurance or hash assumption. In explicit arbitrary-table coefficient-oracle model with at least one valid row, an exact verifier needs read of every coefficient in worst case: changing an unread coefficient by one changes its positive-base mass and thus true spectrum. This lower bound does not apply if trusted upstream algebra fixes all coefficients without reading them. Cost: O(M) row visits, O(M) seen bits/bytes, O(M log M) comparisons to produce order, O(M log M) certificate index bits, plus exact base arithmetic and input/output reading. Base bit length <= max z+ceil(log2(sum H))+1; carry array size of this order. No speed guarantee relative to direct optimized hash aggregation; verifier avoids sorting or replaying coefficient convolution but still reads all rows. No source-to-upstream coefficient soundness claim: those certificates must be independently bound to the same source/profile/width; this prototype uses synthetic source-derived table in memory. Explicit architecture brute force independently checks bounded positive width queries (not all upstream coefficients). No original OMEGA-006 or LRAT, formal proof, or other agents. Historical qary checker at d010c086350778f9b96356bce40cca22bf050dcb has only count checks, not serialized historical CNF. New q=3 partial directed two-read path uses C7 edge queries, all-path nonempty sets admit deterministic selectors; odd cycle forbids width 2, width 3 admits proper coloring, deleting one endpoint obligation admits width 2. All exact counts below were executed. Single-run wall times only; RAM, energy, bit-operation time, dependencies, physical copy NOT MEASURED. No novelty priority claim. NEXT: external typed binding of independent H, K_U^w and projection receipts with mutation coverage at each boundary; compare equal-assurance optimized sort/hash baselines; preserve G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No recovery of original architectures claimed.
Executed output: {"tables":270,"rows":16370,"terms":2984,"accept":270,"reject":2660,"checks":342,"tested":541242,"collisionRows":12194,"zeroGroups":1192,"receiptBytes":111895,"sourceMs":115,"producerMs":31,"verifyMs":35,"bruteMs":759,"path":{"negative":[0,128],"positive":[126,2187],"relaxed":[2,128],"queries":14},"totalMs":980}
*/
function experiment(){
 "use strict";
 const assert=(p,m)=>{if(!p)throw Error(m)}, seq=n=>Array.from({length:n},(_,i)=>i), pc=n=>{let c=0;for(;n;n&=n-1)c++;return c}, add=(m,k,c)=>{let a=(m.get(k)||0n)+c;if(a)m.set(k,a);else m.delete(k)}, cmp=(a,b)=>a<b?-1:a>b?1:0;
 const canonical=m=>[...m].sort((a,b)=>cmp(a[0],b[0])).map(([b,c])=>[String(b),String(c)]);
 const digits=(i,b,n,off=0)=>seq(n).map(()=>{let x=i%b+off;i=Math.floor(i/b);return x});
 const q=2,a=2, base=(H,z)=>H.reduce((n,h,i)=>n+(h<<BigInt(z[i])),0n);
 function input(F,w){
  const m=F[0][0].length,Hm=new Map();
  for(let i=0;i<3**m;i++){const d=digits(i,3,m,1);let s=0;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j].every((f,y)=>f<0||d[y]===1<<f))s|=1<<(x*a+j);add(Hm,s,1n)}
  const S=[...Hm.keys()].sort((x,y)=>x-y),H=S.map(s=>Hm.get(s)),rows=[];
  for(let U=0;U<1<<q;U++){
   let K=new Map();
   for(let I=U;;I=(I-1)&U){
    for(let J=0;J<1<<a;J++){const z=S.map(s=>seq(a).filter(j=>(J>>j&1)&&seq(q).every(x=>!(I>>x&1)||(s>>(x*a+j)&1))).length);add(K,z.join(","),(a-pc(J))%2?-1n:1n)}
    if(I===0)break;
   }
   let P=new Map([[S.map(()=>0).join(","),1n]]);
   for(let k=0;k<w;k++){let N=new Map();for(const [p,c] of P)for(const [r,d] of K){const z=p.split(",").map((v,i)=>Number(v)+Number(r.split(",")[i]));add(N,z.join(","),c*d)}P=N}
   for(const [z,c] of P)rows.push({U,z:z.split(",").map(Number),c});
  }
  return {H,rows,w,source:JSON.stringify(F),profile:"partial-binary-all-path-v1"};
 }
 // Producer: hash aggregation. Receipt permutation sorts all rows, including cancellations.
 function produce(t){
  let M=new Map(),B=t.rows.map(r=>base(t.H,r.z));
  t.rows.forEach((r,i)=>add(M,B[i],(q-pc(r.U))%2?-r.c:r.c));
  return {source:t.source,profile:t.profile,w:t.w,spectrum:canonical(M),order:seq(B.length).sort((i,j)=>cmp(B[i],B[j])||i-j)};
 }
 // Independent base construction: binary digit additions and carry, not sum of shifted integers.
 function carry(H,z){
  let b=[];
  for(let i=0;i<H.length;i++){let h=H[i].toString(2).split("").reverse();for(let j=0;j<h.length;j++)if(h[j]==="1"){let k=z[i]+j;while(b.length<=k)b.push(0);b[k]++}}
  for(let i=0;i<b.length;i++){let c=Math.floor(b[i]/2);b[i]%=2;if(c){if(i+1===b.length)b.push(0);b[i+1]+=c}}
  return BigInt("0b"+(b.reverse().join("")||"0"));
 }
 // The external upstream table is trusted here; this verifies exactly the projection, not its origin.
 function verify(t,r){
  if(!r||r.source!==t.source||r.profile!==t.profile||r.w!==t.w||!Array.isArray(r.order)||r.order.length!==t.rows.length||!Array.isArray(r.spectrum))return false;
  let seen=new Uint8Array(t.rows.length),prev=null,sum=0n,out=0;
  function flush(){if(!sum)return true;const pair=r.spectrum[out++];return Array.isArray(pair)&&pair.length===2&&pair[0]===String(prev)&&pair[1]===String(sum)}
  for(const i of r.order){
   if(!Number.isSafeInteger(i)||i<0||i>=seen.length||seen[i])return false;seen[i]=1;
   const row=t.rows[i],b=carry(t.H,row.z);if(b<=0n||(prev!==null&&b<prev))return false;
   if(prev!==null&&b!==prev){if(!flush())return false;sum=0n}
   prev=b;let parity=0;for(let x=0;x<q;x++)if(!(row.U>>x&1))parity^=1;sum+=parity?-row.c:row.c;
  }
  return flush()&&out===r.spectrum.length;
 }
 function evalSpec(s,v){return s.reduce((n,[b,c])=>n+BigInt(c)*BigInt(b)**BigInt(v),0n)}
 // Full independent semantic architecture enumeration. No IE, signature or polynomial recurrence.
 function brute(F,w,v){
  const m=F[0][0].length;let valid=0,tested=0;
  for(let e=0;e<((1<<w)-1)**q;e++){const E=digits(e,(1<<w)-1,q,1);
   for(let t=0;t<((1<<v)-1)**(w*a);t++){const T=digits(t,(1<<v)-1,w*a,1);
    for(let d=0;d<3**(v*m);d++){const D=digits(d,3,v*m,1);tested++;let ok=true;
     for(let x=0;x<q&&ok;x++)for(let j=0;j<a&&ok;j++)for(let i=0;i<w&&ok;i++)if(E[x]>>i&1)for(let u=0;u<v&&ok;u++)if(T[i*a+j]>>u&1)for(let y=0;y<m;y++)if(F[x][j][y]>=0&&D[u*m+y]!==1<<F[x][j][y]){ok=false;break}
     if(ok)valid++;
    }
   }
  }return {valid,tested};
 }
 const start=Date.now();let tables=0,rows=0,terms=0,reject=0,accept=0,checks=0,tested=0,sourceMs=0,producerMs=0,verifyMs=0,bruteMs=0,receiptBytes=0,zeroGroups=0,collisionRows=0;
 const models=[...seq(81).map(i=>[i,1]),...seq(9).map(i=>[i*641,2])];
 for(const [i,m] of models){const x=digits(i,3,4*m,-1),F=seq(q).map(u=>seq(a).map(j=>x.slice((u*a+j)*m,(u*a+j+1)*m)));
  for(const w of [1,2,3]){
   let t0=Date.now(),t=input(F,w);sourceMs+=Date.now()-t0;t0=Date.now();const r=produce(t);producerMs+=Date.now()-t0;
   t0=Date.now();assert(verify(t,r),"valid rejected");verifyMs+=Date.now()-t0;accept++;tables++;rows+=t.rows.length;terms+=r.spectrum.length;receiptBytes+=JSON.stringify(r).length;
   const unique=new Set(t.rows.map(z=>String(base(t.H,z.z)))).size;zeroGroups+=unique-r.spectrum.length;collisionRows+=t.rows.length-unique;
   const bad=r.spectrum.length?r.spectrum.map(([b,c],j)=>[b,j?c:String(BigInt(c)+1n)]):[["1","1"]];
   const mutations=[{...r,spectrum:bad},{...r,source:"[]"}, {...r,w:w+1},{...r,profile:"other"},{...r,order:[...r.order,0]}];
   if(r.order.length){mutations.push({...r,order:r.order.slice(1)},{...r,order:r.order.map((i,j)=>j===0?-1:i)});}
   if(r.order.length>1){mutations.push({...r,order:r.order.map((i,j)=>j===1?r.order[0]:i)});let k=r.order.findIndex((i,j)=>j>0&&base(t.H,t.rows[i].z)>base(t.H,t.rows[r.order[j-1]].z));if(k>0){let rev=r.order.slice();[rev[k-1],rev[k]]=[rev[k],rev[k-1]];mutations.push({...r,order:rev})}}
   if(r.spectrum.length)mutations.push({...r,spectrum:r.spectrum.slice(1)});
   for(const b of mutations){assert(!verify(t,b),"mutation accepted");reject++}
   if(w<=2)for(const v of (m===1?[1,2]:[1])){t0=Date.now();const b=brute(F,w,v);bruteMs+=Date.now()-t0;assert(evalSpec(r.spectrum,v)===BigInt(b.valid),"semantic mismatch");checks++;tested+=b.tested}
  }
 }
 // A new q=3 directed two-read partial path: odd cycle C7. Exact counts by explicit decoder consistency.
 const F7=seq(7).map(()=>Array(7).fill(-1));for(let j=0;j<7;j++){F7[j][j]=j%3;F7[(j+1)%7][j]=(j+1)%3}
 function enc(F,k){let count=0,first=null;for(let i=0;i<k**7;i++){const E=digits(i,k,7),D=seq(k).map(()=>Array(7).fill(-1));let ok=true;for(let x=0;x<7&&ok;x++)for(let j=0;j<7;j++)if(F[x][j]>=0){let z=D[E[x]][j];if(z!==-1&&z!==F[x][j]){ok=false;break}D[E[x]][j]=F[x][j]}if(ok){count++;if(!first)first={E,D}}}return {count,tested:k**7,first}}
 const neg=enc(F7,2),pos=enc(F7,3),relaxed=F7.map(r=>r.slice());relaxed[0][6]=-1;const ctrl=enc(relaxed,2);
 assert(neg.count===0&&pos.count===126&&ctrl.count===2,"C7");
 let pathQueries=0;for(let x=0;x<7;x++)for(let j=0;j<7;j++)if(F7[x][j]>=0){assert(pos.first.D[pos.first.E[x]][j]===F7[x][j],"path");pathQueries++}
 // Distinct spectra can agree at width 1; no finite-prefix acceptance without proven support bound.
 assert(evalSpec([["1","2"]],1)===evalSpec([["2","1"]],1)&&evalSpec([["1","2"]],2)!==evalSpec([["2","1"]],2),"moment negative");
 return {tables,rows,terms,accept,reject,checks,tested,collisionRows,zeroGroups,receiptBytes,sourceMs,producerMs,verifyMs,bruteMs,path:{negative:[neg.count,neg.tested],positive:[pos.count,pos.tested],relaxed:[ctrl.count,ctrl.tested],queries:pathQueries},totalMs:Date.now()-start};
}
console.log(JSON.stringify(experiment()));
