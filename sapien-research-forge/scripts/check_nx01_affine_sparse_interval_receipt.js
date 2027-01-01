/* NX-01 P3 | 2027-01-02 | SYNTHETIC. Parent 66ec53250c7df4d9d77ccdec19ccbc733102bef7; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
One missing link: certify continuous affine optimum regions from sparse point receipts without replaying optimization at interior prices. Source: finite residual bitsets; action removes a fixed subset; costs b+h*t, b nonnegative integer, h in {0,1}, t in real [0,H]. Complete coverage assumed. Strict progress plans suffice by nonnegative costs. Source, root and claimed piecewise affine function (with plans) are external, receipt binds exact JSON, not authentication.
THEOREM: On [l,u], let a fixed feasible plan p have affine cost A(t). If independent lower potentials certify F(l)=A(l), F(u)=A(u), then for every feasible plan p' its affine cost minus A is nonnegative at both endpoints, hence throughout interval. Thus F=A on [l,u]. Conversely if a feasible plan is optimal throughout interval, exact point potentials exist at both ends. For adjacent regions, one shared point certificate suffices (equal boundary values checked). No dense coefficient table is trusted. Endpoint duals and nonnegative sparse corrections may also be interpolated on their union to produce feasible affine potentials, but verifier need not construct them. Each point potential is certified by nonnegative dual element weights and all outgoing inequalities for explicit positive overrides; unlisted states follow baseline dual and nonnegative overrides. Telescoping yields lower bound. Upper plan is replayed once per segment and its coefficients checked. Endpoints alone without common plan are insufficient: F=min(t,2) on [0,4], correct endpoints (0,2), midpoint F(2)=2 not chord 1.
At most q+1 positive-length regions because strict progress uses <=q actions, hence integer slopes 0..q and each slope has one dominance interval. Coefficient DP producer O(a*q*2^q) numeric transitions; this implementation additionally copies plans. Endpoint tables O((s+1)*a*2^q). Sparse verification O(a*q*sum(1+b_j)+s*q) bit-loop operations, b_j overrides at endpoint j; dense endpoint O((s+1)*a*2^q). Rational endpoint denominators <=q, scaled integer arithmetic bounded by validated profile. No general sparse bound: worst case exponential. Exact real-price sufficiency, not lossless state recovery. Synthetic ten-state predecessor example tests deterministic continuation congruence (binary observation but ten distinguishable histories); not historical OMEGA-006/LRAT. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No other agent or external formal checker.
Related primary literature: Young/Tarjan/Orlin, Networks 21 (1991), https://www.cs.ucr.edu/~neal/Tarjan91Faster ; classical parametric shortest path and feasible potentials. No priority claim. Benchmark uses connected overlapping covers, same plan/endpoint assurance, compares dense point potentials not strongest possible parametric/LP/PB comparator. Timing coarse V8 wall clock, 20 repeated verifications per replay; no peak RAM, energy, bit complexity, I/O or dependency cost measured. Producer uses exact dense endpoint DP in both cases; no general end-to-end speedup. Independent finite reference enumerates action subsets and checks endpoints/midpoints on small models, not exhaustive real sampling; analytical proof covers continuum.
Execution provenance: first experiment passed but publication wrapper had a ReferenceError (J undefined outside experiment); no write occurred. Corrected wrapper uses JSON.stringify. Rerun output: {"status":"FINITE_PASS","models":96,"rootClaims":1536,"segments":1949,"endpointCertificates":3485,"nonzeroSparseEndpoints":38,"sparseRows":162,"referenceSubsets":24580,"referencePoints":5850,"rejected":10,"partitions":115975,"smallChecks":{"sparse":{"dual":27880,"sparse":1296,"dense":0,"plan":2909},"dense":{"dual":0,"sparse":0,"dense":418200,"plan":2909}},"negative":{"endpoints":[0,2],"midOpt":2,"chord":1},"path":{"obs":[1,0,0,0,0,0,0,0,0,0],"relaxed":[1,1,0,0,0,0,0,0,0,0],"full9":0,"full10":1,"relaxed9":1,"relaxed10":2},"benchmark":{"segments":[{"l":[0,1],"h":[3,2],"b":0,"m":9,"p":[3,4,5,9,10,11,15,16,17]},{"l":[3,2],"h":[2,1],"b":6,"m":5,"p":[1,10,11,15,16,17,18]},{"l":[2,1],"h":[7,2],"b":10,"m":3,"p":[1,11,16,17,18,19]},{"l":[7,2],"h":[5,1],"b":17,"m":1,"p":[0,7,17,19,20]},{"l":[5,1],"h":[12,1],"b":22,"m":0,"p":[0,1,7,14,19]}],"endpoints":6,"nonzeroSparseEndpoints":3,"rows":793,"sparseBytes":7665,"denseBytes":8689,"coeffMs":11,"sparseProduceMs":37,"denseProduceMs":15,"replays":5,"checksPerReplay":20,"sparseMedianMs":166,"denseMedianMs":376,"times":{"sparse":[166,176,166,161,174],"dense":[364,376,376,388,348]},"sparseChecks":{"dual":126,"sparse":16653,"plan":32},"denseChecks":{"dense":64386,"plan":32}},"elapsedMs":4122}
NEXT: exploit certificates jointly across multiple roots and price regions with explicit scope and dependency checks, compare against optimized classical coefficient/parametric solver; preserve G0 lineage blocker.
Reproduce: node check_nx01_affine_sparse_interval_receipt.js
*/
function experiment(){
 const start=Date.now(), A=(p,m)=>{if(!p)throw Error(m)}, J=JSON.stringify, clone=x=>JSON.parse(J(x)), seq=n=>Array.from({length:n},(_,i)=>i), gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const rat=(n,d=1)=>{if(d<0){n=-n;d=-d}let g=gcd(n,d);return [n/g,d/g]}, cmp=(a,b)=>Math.sign(a[0]*b[1]-b[0]*a[1]), mid=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],2*a[1]*b[1]);
 const type="NX01/affine-cover-interval/v1", src=(q,H,a,roots,next=roots.map((_,i)=>Math.max(0,i-1)))=>({type,q,H,a,roots,next});
 const int=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
 function valid(s){return s&&s.type===type&&int(s.q,1,12)&&int(s.H,1,10000)&&Array.isArray(s.a)&&int(s.a.length,1,30)&&s.a.every(a=>Array.isArray(a)&&a.length===3&&int(a[0],1,2**s.q-1)&&int(a[1],0,10000)&&int(a[2],0,1))&&s.a.reduce((u,a)=>u|a[0],0)===2**s.q-1&&Array.isArray(s.roots)&&int(s.roots.length,1,64)&&s.roots.every(r=>int(r,0,2**s.q-1))&&Array.isArray(s.next)&&s.next.length===s.roots.length&&s.next.every(i=>int(i,0,s.roots.length-1))}
 const priceOK=(s,x)=>Array.isArray(x)&&x.length===2&&int(x[0],0,120000)&&int(x[1],1,12)&&x[0]<=s.H*x[1]&&gcd(x[0],x[1])===1;
 const cost=(a,x)=>a[1]*x[1]+a[2]*x[0], line=(b,m,x)=>b*x[1]+m*x[0], base=(y,r)=>y.reduce((v,w,i)=>v+((r&(1<<i))?w:0),0);
 const metrics=()=>({dual:0,sparse:0,dense:0,plan:0}), counts={models:0,rootClaims:0,segments:0,endpointCertificates:0,nonzeroSparseEndpoints:0,sparseRows:0,referenceSubsets:0,referencePoints:0,rejected:0,partitions:0};
 function coeff(s){let n=2**s.q,C=seq(n).map(()=>Array(s.q+1).fill(null));C[0][0]={b:0,p:[]};for(let r=1;r<n;r++)for(let j=0;j<s.a.length;j++){let [M,b,h]=s.a[j],v=r&~M;if(v===r)continue;for(let m=h;m<=s.q;m++){let x=C[v][m-h];if(x&&(!C[r][m]||x.b+b<C[r][m].b))C[r][m]={b:x.b+b,p:[j,...x.p]}}}return C}
 function envelope(s,row){let e=[];for(let m=0;m<row.length;m++){if(!row[m])continue;let l=[0,1],h=[s.H,1],b=row[m].b;for(let n=0;n<row.length;n++){if(n===m||!row[n])continue;let x=rat(row[n].b-b,m-n);if(m>n&&cmp(x,h)<0)h=x;if(m<n&&cmp(x,l)>0)l=x}if(cmp(l,h)<0)e.push({l,h,b,m,p:row[m].p})}return e.sort((a,b)=>cmp(a.l,b.l))}
 function table(s,x){let d=Array(2**s.q).fill(0);for(let r=1;r<d.length;r++){d[r]=Infinity;for(let a of s.a){let v=r&~a[0];if(v!==r)d[r]=Math.min(d[r],cost(a,x)+d[v])}A(Number.isSafeInteger(d[r]),"cover")}return d}
 function lower(s,r,x,d){let y=Array(s.q).fill(0);for(let i=0;i<s.q;i++)if(r&(1<<i))y[i]=Math.min(...s.a.filter(a=>a[0]&(1<<i)).map(a=>cost(a,x)-base(y,a[0])));let rows=new Map();function raise(u){if(d[u]===base(y,u)||rows.has(u))return;rows.set(u,d[u]);for(let a of s.a){let v=u&~a[0];if(v!==u&&d[u]>cost(a,x)+base(y,v))raise(v)}}raise(r);return {y,rows:[...rows].sort((a,b)=>a[0]-b[0])}}
 function packageOf(s,i,e,mode){let x=[e[0].l,...e.map(z=>z.h)],r=s.roots[i];return {scope:J(s),i,lower:x.map(t=>{let d=table(s,t);return mode==="dense"?{d}:lower(s,r,t,d)})}}
 function checkPlan(s,r,z,m){if(!Array.isArray(z.p)||z.p.length>s.q)return false;let b=0,h=0;for(let j of z.p){if(!int(j,0,s.a.length-1))return false;let a=s.a[j],u=r&~a[0];if(u===r)return false;r=u;b+=a[1];h+=a[2];m.plan++}return r===0&&b===z.b&&h===z.m}
 function lowerOK(s,r,x,v,z,mode,m){const cap=3000000,N=2**s.q;if(!z||!int(v,0,cap))return false;
 if(mode==="dense"){if(!Array.isArray(z.d)||z.d.length!==N||z.d[0]!==0||!z.d.every(w=>int(w,0,cap))||z.d[r]!==v)return false;for(let u=1;u<N;u++)for(let a of s.a){m.dense++;if(z.d[u]>cost(a,x)+z.d[u&~a[0]])return false}return true}
 if(!Array.isArray(z.y)||z.y.length!==s.q||!z.y.every(w=>int(w,0,cap))||!Array.isArray(z.rows)||z.rows.length>=N)return false;
 let y=z.y,map=new Map(),prev=0;
 for(let a of s.a){m.dual++;if(base(y,a[0])>cost(a,x))return false}
 for(let row of z.rows){if(!Array.isArray(row)||row.length!==2)return false;let [u,w]=row;if(!int(u,prev+1,N-1)||!int(w,0,cap)||w<=base(y,u))return false;prev=u;map.set(u,w)}
 const P=u=>map.has(u)?map.get(u):base(y,u);if(P(r)!==v)return false;
 for(let [u,w] of map)for(let a of s.a){m.sparse++;if(w>cost(a,x)+P(u&~a[0]))return false}return true
 }
 // Claim e is external; receipt never chooses the source, root or expected envelope.
 function verify(s,i,e,z,mode,m=metrics()){if(!valid(s)||!int(i,0,s.roots.length-1)||!z||z.scope!==J(s)||z.i!==i||!Array.isArray(e)||!int(e.length,1,s.q+1)||!Array.isArray(z.lower)||z.lower.length!==e.length+1)return false;
 let prev=[0,1],last=s.q+1,v=null,r=s.roots[i];
 for(let j=0;j<e.length;j++){let p=e[j];if(!p||!priceOK(s,p.l)||!priceOK(s,p.h)||cmp(p.l,prev)!==0||cmp(p.l,p.h)>=0||!int(p.b,0,120000)||!int(p.m,0,last-1)||!checkPlan(s,r,p,m))return false;let lv=line(p.b,p.m,p.l),hv=line(p.b,p.m,p.h);
 if(j===0){if(!lowerOK(s,r,p.l,lv,z.lower[0],mode,m))return false}else if(lv!==v)return false;
 if(!lowerOK(s,r,p.h,hv,z.lower[j+1],mode,m))return false;prev=p.h;last=p.m;v=hv}
 return cmp(prev,[s.H,1])===0
 }
 // Independent reference: all action subsets, then evaluate their affine costs.
 function reference(s){let plans=[];for(let b=0;b<2**s.a.length;b++){let u=0,c=0,h=0;for(let j=0;j<s.a.length;j++)if(b&(1<<j)){let a=s.a[j];u|=a[0];c+=a[1];h+=a[2]}plans.push([u,c,h]);counts.referenceSubsets++}return (r,x)=>{counts.referencePoints++;let v=Infinity;for(let [u,c,h] of plans)if((u&r)===r)v=Math.min(v,line(c,h,x));return v}}
 let seed=0x84a1bd3f;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 let seen=new Set(),m=metrics(),dmet=metrics(),example=null;
 for(let k=0;k<96;){let q=4,s=src(q,9,[...seq(q).map(i=>[1<<i,1+rand(9),rand(2)]),...seq(4).map(()=>[1+rand(15),rand(9),rand(2)])],seq(16));if(seen.has(J(s)))continue;seen.add(J(s));k++;counts.models++;let C=coeff(s),ref=reference(s);
 for(let i=0;i<s.roots.length;i++){let e=envelope(s,C[s.roots[i]]),z=packageOf(s,i,e,"sparse"),dz=packageOf(s,i,e,"dense");A(verify(s,i,e,z,"sparse",m)&&verify(s,i,e,dz,"dense",dmet),"verify");
 for(let p of e)for(let x of [p.l,mid(p.l,p.h),p.h])A(line(p.b,p.m,x)===ref(s.roots[i],x),"subset");
 counts.rootClaims++;counts.segments+=e.length;counts.endpointCertificates+=z.lower.length;for(let p of z.lower){counts.sparseRows+=p.rows.length;if(p.rows.length)counts.nonzeroSparseEndpoints++}if(!example&&e.length>=2&&z.lower.some(p=>p.rows.length))example={s,i,e,z};
 }}
 A(example,"overlap test");
 const {s,i,e,z}=example, reject=(S,I,E,Z)=>{A(!verify(S,I,E,Z,"sparse"),"accepted mutation");counts.rejected++};
 let a=clone(e);a[0].b++;reject(s,i,a,z);
 a=clone(e);a[0].p=[];reject(s,i,a,z);
 a=clone(e);a[0].h=[0,1];reject(s,i,a,z);
 a=clone(e);a[0].l=[0,2];reject(s,i,a,z);
 let w=clone(z);w.lower.pop();reject(s,i,e,w);
 w=clone(z);w.lower[0].y[0]=-1;reject(s,i,e,w);
 w=clone(z);let j=w.lower.findIndex(p=>p.rows.length);w.lower[j].rows=[];reject(s,i,e,w);
 w=clone(z);w.i=(i+1)%s.roots.length;reject(s,i,e,w);
 let alt=clone(s);alt.a[0][1]++;reject(alt,i,e,z);
 // Correct endpoint optima alone do not certify their chord: min(t,2) on [0,4].
 const neg=src(1,4,[[1,0,1],[1,2,0]],[1]),ne=envelope(neg,coeff(neg)[1]),nz=packageOf(neg,0,ne,"sparse"),nr=reference(neg);A(nr(1,[0,1])===0&&nr(1,[4,1])===2&&nr(1,[2,1])===2&&verify(neg,0,ne,nz,"sparse"),"chord counterexample");
 let bad=[{l:[0,1],h:[4,1],b:0,m:1,p:[0]}],bz={scope:J(neg),i:0,lower:[nz.lower[0],nz.lower[nz.lower.length-1]]};reject(neg,0,bad,bz);
 // Ten-state predecessor path: only two observation signatures, but temporal continuations distinguish.
 const path=src(1,3,[[1,1,0],[1,0,1]],[1,...Array(9).fill(0)]),rel=clone(path);rel.roots[1]=1;
 const obs=S=>S.roots.map(r=>table(S,[1,1])[r]),o=obs(path),p=obs(rel),N=10;let pc={full9:0,full10:0,relaxed9:0,relaxed10:0};
 function parts(a,mx){if(a.length===N){counts.partitions++;let ok=o=>a.every((x,i)=>a.slice(0,i).every((y,j)=>x!==y||(o[i]===o[j]&&a[path.next[i]]===a[path.next[j]])));if(ok(o)){pc.full10++;if(mx<9)pc.full9++}if(ok(p)){pc.relaxed10++;if(mx<9)pc.relaxed9++}return}for(let c=0;c<=mx+1;c++)parts([...a,c],Math.max(mx,c))}
 parts([0],0);A(counts.partitions===115975&&pc.full9===0&&pc.full10===1&&pc.relaxed9===1&&pc.relaxed10===2,"path");
 // Connected overlapping benchmark, includes cross-block actions not merely independent singleton covers.
 const large=src(9,12,[...seq(3).flatMap(i=>{let a=1<<(3*i),b=a*2,c=a*4,v=3+2*i;return [[a|b,v,0],[a|c,v,0],[b|c,v,0],[a,0,1],[b,0,1],[c,0,1]]}),[2|8,3,0],[16|64,4,0],[4|128,5,0]],[511]);
 let t0=Date.now(),le=envelope(large,coeff(large)[511]),coeffMs=Date.now()-t0;t0=Date.now();let lz=packageOf(large,0,le,"sparse"),sparseProduceMs=Date.now()-t0;t0=Date.now();let ld=packageOf(large,0,le,"dense"),denseProduceMs=Date.now()-t0;
 let bm=metrics(),dm=metrics(),times={sparse:[],dense:[]};for(let rep=0;rep<5;rep++)for(let mode of (rep%2?["dense","sparse"]:["sparse","dense"])){let t=Date.now();for(let j=0;j<20;j++)A(verify(large,0,le,mode==="sparse"?lz:ld,mode,mode==="sparse"?bm:dm),"benchmark");times[mode].push(Date.now()-t)}
 let allPlan=new Set(le.flatMap(p=>p.p));A([...allPlan].some(j=>j>=18),"cross action unused");
 const med=a=>[...a].sort((a,b)=>a-b)[2];
 return {status:"FINITE_PASS",...counts,smallChecks:{sparse:m,dense:dmet},negative:{endpoints:[0,2],midOpt:2,chord:1},path:{obs:o,relaxed:p,...pc},benchmark:{segments:le.map(({l,h,b,m,p})=>({l,h,b,m,p})),endpoints:lz.lower.length,nonzeroSparseEndpoints:lz.lower.filter(x=>x.rows.length).length,rows:lz.lower.reduce((v,x)=>v+x.rows.length,0),sparseBytes:J({claim:le,receipt:lz}).length,denseBytes:J({claim:le,receipt:ld}).length,coeffMs,sparseProduceMs,denseProduceMs,replays:5,checksPerReplay:20,sparseMedianMs:med(times.sparse),denseMedianMs:med(times.dense),times,sparseChecks:{dual:bm.dual/100,sparse:bm.sparse/100,plan:bm.plan/100},denseChecks:{dense:dm.dense/100,plan:dm.plan/100}},elapsedMs:Date.now()-start}
}
console.log(JSON.stringify(experiment(),null,2));
