/* NX-01 P3 | 2027-01-02 TRT | SYNTHETIC, parent 9cd8b992327d4a7676041a62ef448200c508a5a7, main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9, PR #27.
Predecessor: check_nx01_integer_slope_receipt.js blob af5baa0b65cfb8f2cc0a704f13dee33e4be5efdb. One missing link: independently certify optimum values, not trust the coefficient table.
Typed finite cover model: residual R subset of q labelled elements, actions with cover C_a and nonnegative integer cost c_a(t)=b_a+h_a*t, h_a in {0,1}, t in integer [0,H]. Applying action removes C_a from R. Full union covers universe. Actions may be selected once without loss (idempotence, nonnegative costs). Claim is externally supplied source, root index, price, exact optimum value. Receipt carries exact serialized source, not a signature; no authentication claim.
ANALYTIC PROOF: choose nonnegative dual element weights y with sum_{e in C_a} y_e <= c_a for every action. Baseline L(R)=sum_{e in R} y_e satisfies L(R)<=c_a+L(R\C_a). Sparse P(R)=L(R) except explicit overrides strictly above L; P(empty)=0. At unlisted R the inequality is automatic because P(successor)>=L(successor). At each listed R check every action against P(successor). If P(root)=claimed value, telescope along any feasible plan to lower-bound cost. An actual decreasing residual path of that cost proves upper bound. Sound for all residuals, completeness by setting overrides to exact distances at every residual with positive gap; producer only recursively raises successors needed by current raised state, exact distances ensure termination and local inequalities. Integer exact safe bounded Number arithmetic (typed limits); no external proof-assistant claim. This specializes classical feasible shortest path potentials and set-cover LP duality. Young/Tarjan/Orlin (1991) https://www.cs.ucr.edu/~neal/Tarjan91Faster and Isabelle Archive ShortestPath https://isa-afp.org/browser_info/current/AFP/ShortestPath/ShortestPath.html are background, not novelty priority.
Complexity: q elements, a actions, b overrides. Stored numerical entries q+2b plus plan <=q, scope and serialization separately; sparse verifier O(a*q+b*a*q) straightforward bit-loop arithmetic plus source binding/plan/parse; dense verifier O(a*2^q) inequalities (O(1) dense lookup), dense exact DP producer O(a*2^q) transitions. No general savings: b may reach 2^q-1, and greedy dual can be weak. Three pair covers of 3 elements cost 1: any nonnegative feasible dual has sum <=3/2 by summing constraints, optimum integer cover costs 2. Sparse override is needed even with best fractional dual. Sparse verifier does not prove all residual values are exact, only the external root optimum. Scope is bounded synthetic profile, not original OMEGA-006 or canonical CNF/LRAT. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No external agents. 
Independent reference enumerates action subsets; random generator uses deterministic seeded high-bit draw and dedup; no distributional claims. Nine-state numeric directed predecessor path: independent subset oracle, all 21147 unlabeled partitions, deterministic transition compatibility + equal observation at t=9, width 8 impossible, width 9 valid; relaxed source merges roots 0 and 1. This tests query sufficiency, not lossless source recovery. 
Benchmark: disjoint singleton family, exact closed-form min(static,t) reference already strong; dense potential vs sparse potential verifies same root claim and plan; dense producer used in both, no general acceleration or equal-assurance advantage over optimized classical dual-only verifier. 32 prices, 5 alternating-order V8 replays; coarse ms, no peak RAM, energy, I/O, bit complexity or external dependency costs measured. Byte counts serialized ASCII scope+receipt, not RAM. Main/PR list checked; no new original historical packet available. NEXT: use endpoint primal/dual receipts to certify entire integer slope runs, reuse feasible affine duals when valid across interval; compare against direct coefficient DP with equivalent assurance and nontrivial overlap.
Actual executed output: {"status":"FINITE_PASS","models":192,"certificates":12288,"referenceSubsets":851976,"dualChecks":123171,"sparseEdges":9189,"denseEdges":1843200,"overrides":918,"zeroOverrides":12061,"rejected":10,"partitions":21147,"triangle":{"optimum":2,"dualBase":1,"rows":[[2,1],[4,1],[7,2]],"plan":[0,1]},"path":{"observations":[0,1,3,6,10,15,21,28,36],"relaxedObservations":[0,0,3,6,10,15,21,28,36],"full8":0,"full9":1,"relaxed8":1,"relaxed9":2},"benchmark":{"queries":32,"replays":5,"distinctOptima":26,"denseProduceMs":59,"extraProduceMs":1,"sparseMedianMs":0,"denseMedianMs":92,"times":{"sparse":[0,0,1,1,0],"dense":[87,85,92,101,96]},"perReplayDualChecks":640,"perReplaySparseEdges":0,"perReplayDenseEdges":654720,"sparseBytes":12473,"denseBytes":133724},"totalMs":1786}
*/
function experiment(){
 const T=()=>Date.now(),start=T(),A=(x,m)=>{if(!x)throw Error(m)},J=JSON.stringify,copy=x=>JSON.parse(J(x)),range=n=>Array.from({length:n},(_,i)=>i);
 const type="NX01/typed-cover-price/v1",cnt={models:0,certificates:0,referenceSubsets:0,dualChecks:0,sparseEdges:0,denseEdges:0,overrides:0,zeroOverrides:0,rejected:0,partitions:0};
 const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 function valid(s){return s&&s.type===type&&Number.isInteger(s.q)&&s.q>=1&&s.q<=12&&Number.isInteger(s.H)&&s.H>=0&&s.H<=10000&&Array.isArray(s.a)&&s.a.length>=1&&s.a.length<=30&&s.a.every(a=>Array.isArray(a)&&a.length===3&&Number.isInteger(a[0])&&a[0]>0&&a[0]<2**s.q&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<=100000&&[0,1].includes(a[2]))&&s.a.reduce((u,a)=>u|a[0],0)===2**s.q-1&&Array.isArray(s.roots)&&s.roots.length>0&&s.roots.every(r=>Number.isInteger(r)&&r>=0&&r<2**s.q)&&Array.isArray(s.next)&&s.next.length===s.roots.length&&s.next.every(r=>Number.isInteger(r)&&r>=0&&r<s.roots.length)}
 const source=(q,H,a,roots,next)=>({type,q,H,a,roots,next});
 const cost=(a,t)=>a[1]+a[2]*t;
 function scope(s,i,t,z){return valid(s)&&Number.isInteger(i)&&i>=0&&i<s.roots.length&&Number.isInteger(t)&&t>=0&&t<=s.H&&z&&z.scope===J(s)&&z.i===i&&z.t===t}
 function claimOK(v){return Number.isSafeInteger(v)&&v>=0&&v<=3300000}
 function table(s,t){const n=2**s.q,d=Array(n).fill(0),p=Array(n).fill(-1);for(let r=1;r<n;r++){d[r]=Infinity;for(let j=0;j<s.a.length;j++){let c=r&~s.a[j][0];if(c===r)continue;let v=d[c]+cost(s.a[j],t);if(v<d[r]){d[r]=v;p[r]=j}}A(Number.isSafeInteger(d[r]),"cover")}return {d,p}}
 function base(y,r){let v=0;for(let i=0;i<y.length;i++)if(r&(1<<i))v+=y[i];return v}
 function dual(s,r,t){let y=Array(s.q).fill(0);for(let i=0;i<s.q;i++)if(r&(1<<i)){let slack=Infinity;for(let a of s.a)if(a[0]&(1<<i))slack=Math.min(slack,cost(a,t)-base(y,a[0]));A(Number.isSafeInteger(slack)&&slack>=0,"dual generation");y[i]=slack}return y}
 function path(s,r,p){let out=[];while(r){let j=p[r];A(j>=0,"path");out.push(j);r&=~s.a[j][0]}return out}
 function produce(s,i,t,dp){let r=s.roots[i],y=dual(s,r,t),m=new Map();function raise(u){if(dp.d[u]===base(y,u)||m.has(u))return;m.set(u,dp.d[u]);for(let a of s.a){let v=u&~a[0];if(v!==u&&dp.d[u]>cost(a,t)+base(y,v))raise(v)}}raise(r);return {scope:J(s),i,t,y,rows:[...m].sort((a,b)=>a[0]-b[0]),plan:path(s,r,dp.p)}}
 function upper(s,i,t,v,plan){if(!Array.isArray(plan)||plan.length>s.q)return false;let r=s.roots[i],c=0;for(let j of plan){if(!Number.isInteger(j)||j<0||j>=s.a.length)return false;let a=s.a[j],u=r&~a[0];if(u===r)return false;r=u;c+=cost(a,t)}return r===0&&c===v}
 function verify(s,i,t,v,z,metrics){if(!scope(s,i,t,z)||!claimOK(v)||!Array.isArray(z.y)||z.y.length!==s.q||!z.y.every(claimOK)||!Array.isArray(z.rows)||z.rows.length>=2**s.q)return false;
  let y=z.y,m=new Map(),prior=0;
  for(let a of s.a){if(metrics)metrics.dualChecks++;if(base(y,a[0])>cost(a,t))return false}
  for(let row of z.rows){if(!Array.isArray(row)||row.length!==2)return false;let [r,w]=row;if(!Number.isInteger(r)||r<=prior||r>=2**s.q||!claimOK(w)||w<=base(y,r))return false;prior=r;m.set(r,w)}
  const P=r=>m.has(r)?m.get(r):base(y,r);
  if(P(s.roots[i])!==v||!upper(s,i,t,v,z.plan))return false;
  for(let [r,w] of m)for(let a of s.a){if(metrics)metrics.sparseEdges++;if(w>cost(a,t)+P(r&~a[0]))return false}
  return true
 }
 function denseVerify(s,i,t,v,z,metrics){if(!scope(s,i,t,z)||!claimOK(v)||!Array.isArray(z.d)||z.d.length!==2**s.q||z.d[0]!==0||!z.d.every(claimOK)||z.d[s.roots[i]]!==v||!upper(s,i,t,v,z.plan))return false;for(let r=1;r<z.d.length;r++)for(let a of s.a){if(metrics)metrics.denseEdges++;if(z.d[r]>cost(a,t)+z.d[r&~a[0]])return false}return true}
 function reference(s,t){let n=2**s.q,by=Array(n).fill(Infinity);for(let b=0;b<2**s.a.length;b++){let u=0,c=0;for(let j=0;j<s.a.length;j++)if(b&(1<<j)){u|=s.a[j][0];c+=cost(s.a[j],t)}by[u]=Math.min(by[u],c);cnt.referenceSubsets++}return range(n).map(r=>Math.min(...by.filter((_,u)=>(r&u)===r)))}
 let seed=0x527a43d1;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 let seen=new Set();for(let k=0;k<192;){let q=4,n=16,a=[...range(q).map(i=>[1<<i,1+rand(9),0]),...range(3).map(()=>[1+rand(15),rand(10),0]),...range(3).map(()=>[1+rand(15),rand(5),1])],s=source(q,12,a,range(n),range(n));if(seen.has(J(s)))continue;seen.add(J(s));k++;cnt.models++;
  for(let t of [0,1,4,12]){let dp=table(s,t),ref=reference(s,t);for(let i=0;i<n;i++){let z=produce(s,i,t,dp),v=ref[i];A(dp.d[i]===v&&verify(s,i,t,v,z,cnt),"sparse/ref");A(denseVerify(s,i,t,v,{scope:J(s),i,t,d:dp.d,plan:z.plan},cnt),"dense/ref");cnt.certificates++;cnt.overrides+=z.rows.length;if(!z.rows.length)cnt.zeroOverrides++}}
 }
 // Integral gap: three pair covers cost 1. Any fractional packing <=3/2; integer plan costs 2.
 const tri=source(3,0,[[3,1,0],[5,1,0],[6,1,0]],[7],[0]),td=table(tri,0),tz=produce(tri,0,0,td),tv=reference(tri,0)[7];A(tv===2&&tz.rows.length>0&&verify(tri,0,tv*0,tv,tz,cnt),"triangle");
 function reject(s,i,t,v,z){A(!verify(s,i,t,v,z,null),"accepted mutation");cnt.rejected++}
 let z=copy(tz);z.rows=[];reject(tri,0,0,2,z);
 z=copy(tz);z.rows=z.rows.filter(x=>x[0]!==7);reject(tri,0,0,2,z);
 z=copy(tz);let child=z.rows.find(x=>x[0]!==7);A(!!child,"child needed");z.rows=z.rows.filter(x=>x[0]!==child[0]);reject(tri,0,0,2,z);
 z=copy(tz);z.y=[1,1,1];reject(tri,0,0,2,z);
 z=copy(tz);z.plan=[z.plan[0]];reject(tri,0,0,2,z);
 z=copy(tz);z.rows.push(z.rows[0]);reject(tri,0,0,2,z);
 z=copy(tz);z.rows.find(x=>x[0]===7)[1]++;reject(tri,0,0,3,z);
 z=copy(tz);let alt=copy(tri);alt.a[0][1]=0;reject(alt,0,0,2,z);
 z=copy(tz);z.scope=J(alt);reject(alt,0,0,2,z);
 z=copy(tz);z.t=1;reject(tri,0,0,2,z);
 // Nine numeric observations on deterministic predecessor path, independent subset reference.
 const q=8,roots=range(9).map(i=>(1<<i)-1),next=range(9).map(i=>Math.max(0,i-1)),pathS=source(q,9,[...range(q).map(i=>[1<<i,i+1,0]),...range(q).map(i=>[1<<i,0,1])],roots,next);
 let pd=table(pathS,9),pr=reference(pathS,9),obs=roots.map((r,i)=>{let v=pr[r];A(verify(pathS,i,9,v,produce(pathS,i,9,pd),cnt),"path");return v});
 let relaxed=copy(pathS);relaxed.roots[1]=0;let robs=relaxed.roots.map((r,i)=>{let v=pr[r];A(verify(relaxed,i,9,v,produce(relaxed,i,9,pd),cnt),"relaxed");return v});
 let pcounts={full8:0,full9:0,relaxed8:0,relaxed9:0};
 function partitions(a,m){if(a.length===9){cnt.partitions++;const ok=o=>a.every((x,i)=>a.slice(0,i).every((y,j)=>x!==y||(o[i]===o[j]&&a[next[i]]===a[next[j]])));let w=m+1;if(ok(obs)){pcounts.full9++;if(w<=8)pcounts.full8++}if(ok(robs)){pcounts.relaxed9++;if(w<=8)pcounts.relaxed8++}return}for(let c=0;c<=m+1;c++)partitions([...a,c],Math.max(c,m))}partitions([0],0);A(cnt.partitions===21147&&pcounts.full8===0&&pcounts.full9===1&&pcounts.relaxed8===1&&pcounts.relaxed9===2,"partition counts");
 // Equal claim, same plan: dense feasible potential vs sparse dual+override verification.
 const n=10,full=2**n-1,large=source(n,124,[...range(n).map(i=>[1<<i,10*(i+1),0]),...range(n).map(i=>[1<<i,0,1])],[full],[0]);
 let rows=[],t0=T();for(let t of range(32).map(i=>i*4)){let dp=table(large,t);rows.push({t,dp,v:range(n).reduce((s,i)=>s+Math.min(10*(i+1),t),0)})}let denseProduceMs=T()-t0;
 t0=T();for(let e of rows){e.z=produce(large,0,e.t,e.dp);e.dz={scope:J(large),i:0,t:e.t,d:e.dp.d,plan:e.z.plan};A(e.z.rows.length===0&&e.dp.d[full]===e.v,"integral case")}let extraProduceMs=T()-t0;
 let bm={dualChecks:0,sparseEdges:0,denseEdges:0},times={sparse:[],dense:[]};
 for(let rep=0;rep<5;rep++){for(let mode of (rep%2?["dense","sparse"]:["sparse","dense"])){let t0=T();for(let e of rows)A(mode==="sparse"?verify(large,0,e.t,e.v,e.z,bm):denseVerify(large,0,e.t,e.v,e.dz,bm),"benchmark");times[mode].push(T()-t0)}}
 const med=a=>[...a].sort((a,b)=>a-b)[2],sum=a=>a.reduce((x,y)=>x+y,0);
 return {status:"FINITE_PASS",...cnt,triangle:{optimum:tv,dualBase:base(tz.y,7),rows:tz.rows,plan:tz.plan},path:{observations:obs,relaxedObservations:robs,...pcounts},benchmark:{queries:rows.length,replays:5,distinctOptima:new Set(rows.map(e=>e.v)).size,denseProduceMs,extraProduceMs,sparseMedianMs:med(times.sparse),denseMedianMs:med(times.dense),times,perReplayDualChecks:bm.dualChecks/5,perReplaySparseEdges:bm.sparseEdges/5,perReplayDenseEdges:bm.denseEdges/5,sparseBytes:sum(rows.map(e=>J(e.z).length)),denseBytes:sum(rows.map(e=>J(e.dz).length))},totalMs:T()-start}
}
console.log(JSON.stringify(experiment(),null,2));
