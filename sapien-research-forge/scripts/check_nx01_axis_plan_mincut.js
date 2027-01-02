/* NX-01 P3 | 2026-12-31 | SYNTHETIC | parent 8255fe30c05b85ec01065c270ef93f3d8b7162a9 | main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9 | draft PR #27.
Analytic proof candidate: exact offline two-axis planner for additive nonnegative integer lifecycle costs. For each query (i,j,d,a,b), direct d, row operator marginal a, column marginal b; row setup R_i and column setup C_j include build and verification. All three methods assumed already semantically equivalent and equally assured; this script tests the planner, not that assumption or actual spectrum runtime. Every query may choose any available method, independently. No cache eviction, budget constraints, shared setup dependencies or nonlinear batch costs. Duplicate query records allowed. Let A=min(d,a), B=min(d,b), M=min(A,B). Row selected iff node r is on sink side; column selected iff c is on source side. Add s->r capacity R_i, c->t capacity C_j. For each query add constant M, r->t B-M, s->c A-M, r->c d-A-B+M=d-max(A,B)>=0. In the four selections (none,row,col,both), constant plus cut yields (d,A,B,M). Hence min cut plus sum M equals global optimum, including mixed axes and direct fallback. Edmonds-Karp O(V E^2) classical bound; implementation dense matrix scans, so sparse bound not asserted for this code. Receiver independently reconstructs capacities from the four costs, checks exact source/profile, flow bounds and conservation, cut=flow, and original semantic plan cost. Weak duality gives optimality without rerunning search. Complete for integer instances by max-flow/min-cut. Graph O(rows+cols+queries) arcs (before coalescing); dense prototype uses O(V^2) storage/scans. Source validation bounded to 64 setup nodes and 4096 queries, amounts <=1e6, safe exact integer sums; not hardened against hostile objects. Input is ordered typed workload; exact JSON binding is not cryptographic authentication. Certificate contains side bits and per-positive-arc flows. Per-query local optimization is not optimal globally: three direct costs 5, shared row setup 7 and per-query cost 1; global 10 vs local 15. No universal acceleration: model excludes batch nonlinearities, memory limits, online future, and shared dependencies. q6 path is synthetic separate regression: K3 join C5, 8 states, 23 partial observations, each edge endpoints required distinct outputs 0 and 1 in alphabet size 6, deterministic first memory and fixed identity terminal; chromatic number 3+3=6, deletion of cycle edge gives 3+2=5. All-path set-valued nonempty encoder cannot improve lower bound because selecting one state from each preserves constraints. Count 6P3 * (2^5-2)=3600, relaxed 5P3 *2=120. Search uses incremental partial decoder constraints, no historical source replay. Literature: Kolmogorov/Zabih 2004 DOI 10.1109/TPAMI.2004.1262177; Ford/Fulkerson 1956 DOI 10.4153/CJM-1956-045-5. Classical graph-cut application, no priority claim. G0 OPEN G1 LOCKED NX-01 PARTIAL. Original OMEGA-006, LRAT, formal proof, actual Corsa/Olivia, physical copy, energy, peak RAM, bit ops and actual operator lifecycle not measured. Timings coarse Date.now, single V8 execution. NEXT: plug in held-out measured equivalent-assurance operator costs; explicitly account for nonlinear batch and shared dependency counterexamples; do not promote synthetic cost gain.
Executed result: {"smallCases":321,"brutePlans":51112,"accept":322,"reject":1610,"augmentations":1541,"receiptChars":101357,"buildMs":23,"verifyMs":12,"bruteMs":359,"localChecks":2048,"counter":{"direct":15,"optimal":10},"large":{"queries":672,"vertices":66,"allDirect":39355,"cost":26121,"receiptChars":12752,"ms":19,"possibleSetupPlans":"18446744073709551616"},"path":{"edges":23,"negative":{"count":0,"branches":2830,"witness":null},"positive":{"count":3600,"branches":33342,"witness":[0,1,2,3,4,3,4,5]},"control":{"count":120,"branches":2830,"witness":[0,1,2,3,4,3,4,3]}},"totalMs":480}
*/
function experiment(){
"use strict";
const ok=(b,m)=>{if(!b)throw Error(m)}, seq=n=>Array.from({length:n},(_,i)=>i), now=()=>Date.now();
let seed=317261;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
function valid(P){return P&&Array.isArray(P.R)&&Array.isArray(P.C)&&P.R.length>0&&P.C.length>0&&P.R.length+P.C.length<=64&&Array.isArray(P.Q)&&[...P.R,...P.C].every(x=>Number.isInteger(x)&&x>=0&&x<=1e6)&&P.Q.length<=4096&&P.Q.every(q=>Array.isArray(q)&&q.length===5&&q.every(x=>Number.isInteger(x)&&x>=0&&x<=1e6)&&q[0]<P.R.length&&q[1]<P.C.length)}
function semantic(P,r,c){let z=P.R.reduce((s,x,i)=>s+(r[i]?x:0),0)+P.C.reduce((s,x,j)=>s+(c[j]?x:0),0);for(const [i,j,d,a,b] of P.Q)z+=Math.min(d,r[i]?a:Infinity,c[j]?b:Infinity);return z}
function matrix(n){return seq(n).map(()=>Array(n).fill(0))}
function compile(P){
 ok(valid(P),"invalid source");const m=P.R.length,n=P.C.length,t=m+n+1,N=t+1,K=matrix(N);let offset=0;
 P.R.forEach((v,i)=>K[0][i+1]+=v);P.C.forEach((v,j)=>K[m+j+1][t]+=v);
 for(const [i,j,d,a,b] of P.Q){const r=i+1,c=m+j+1,A=Math.min(d,a),B=Math.min(d,b),M=Math.min(A,B);offset+=M;K[r][t]+=B-M;K[0][c]+=A-M;K[r][c]+=d-A-B+M}
 return {K,t,offset};
}
function produce(P){
 const {K,t,offset}=compile(P),N=t+1,D=K.map(r=>r.slice());let value=0,aug=0,parent;
 while(true){parent=Array(N).fill(-1);parent[0]=0;let queue=[0];for(let k=0;k<queue.length&&parent[t]<0;k++){let u=queue[k];for(let v=0;v<N;v++)if(parent[v]<0&&D[u][v]>0){parent[v]=u;queue.push(v)}}
 if(parent[t]<0)break;let f=Infinity;for(let v=t;v;v=parent[v])f=Math.min(f,D[parent[v]][v]);for(let v=t;v;v=parent[v]){D[parent[v]][v]-=f;D[v][parent[v]]+=f}value+=f;aug++}
 let flow=[];for(let u=0;u<N;u++)for(let v=0;v<N;v++)if(K[u][v])flow.push(K[u][v]-D[u][v]);
 return {receipt:{profile:"nx01-axis-plan-v1",source:JSON.stringify(P),side:parent.map(x=>x>=0?1:0),flow,cost:offset+value},aug};
}
// Independent checker: reconstruct network from all four semantic local costs,
// check external claim, feasible flow and cut, and evaluate selected methods.
function verify(P,W){
 if(!valid(P)||!W||W.profile!=="nx01-axis-plan-v1"||W.source!==JSON.stringify(P))return false;
 const m=P.R.length,n=P.C.length,t=m+n+1,N=t+1,K=matrix(N);let offset=0;
 for(let i=0;i<m;i++)K[0][i+1]=P.R[i];for(let j=0;j<n;j++)K[m+j+1][t]=P.C[j];
 for(const [i,j,d,a,b] of P.Q){
   const f00=Math.min(d,a),f01=Math.min(d,a,b),f10=d,f11=Math.min(d,b);
   const e=f10+f01-f00-f11;if(e<0)return false;
   offset+=f01;K[i+1][t]+=f11-f01;K[0][m+j+1]+=f00-f01;K[i+1][m+j+1]+=e;
 }
 if(!Array.isArray(W.side)||W.side.length!==N||W.side.some(x=>x!==0&&x!==1)||W.side[0]!==1||W.side[t]!==0||!Array.isArray(W.flow)||!Number.isSafeInteger(W.cost))return false;
 let balance=Array(N).fill(0),cut=0,k=0;for(let u=0;u<N;u++)for(let v=0;v<N;v++)if(K[u][v]){let f=W.flow[k++];if(!Number.isSafeInteger(f)||f<0||f>K[u][v])return false;balance[u]-=f;balance[v]+=f;if(W.side[u]&&!W.side[v])cut+=K[u][v]}
 if(k!==W.flow.length||balance.slice(1,t).some(x=>x!==0)||balance[0]!==-cut||balance[t]!==cut)return false;
 let r=seq(m).map(i=>!W.side[i+1]),c=seq(n).map(j=>!!W.side[m+j+1]);
 return W.cost===offset+cut&&W.cost===semantic(P,r,c);
}
function brute(P){const m=P.R.length,n=P.C.length;let best=Infinity,checks=0;for(let mask=0;mask<2**(m+n);mask++){let r=seq(m).map(i=>!!(mask>>i&1)),c=seq(n).map(j=>!!(mask>>(m+j)&1));best=Math.min(best,semantic(P,r,c));checks++}return {best,checks}}
const out={smallCases:0,brutePlans:0,accept:0,reject:0,augmentations:0,receiptChars:0,buildMs:0,verifyMs:0,bruteMs:0,localChecks:0};
for(let d=0;d<=7;d++)for(let a=0;a<=7;a++)for(let b=0;b<=7;b++){let P={R:[0],C:[0],Q:[[0,0,d,a,b]]},{K,t,offset}=compile(P);for(let x=0;x<2;x++)for(let y=0;y<2;y++){let side=[1,1-x,y,0],cut=0;for(let i=0;i<=t;i++)for(let j=0;j<=t;j++)if(side[i]&&!side[j])cut+=K[i][j];ok(offset+cut===semantic(P,[x],[y]),"local identity");out.localChecks++}}
const counter={R:[7],C:[100,100,100],Q:[[0,0,5,1,1],[0,1,5,1,1],[0,2,5,1,1]]};
function trial(P,br=true){let t=now(),{receipt:W,aug}=produce(P);out.buildMs+=now()-t;out.augmentations+=aug;t=now();ok(verify(P,W),"valid receipt rejected");out.verifyMs+=now()-t;out.accept++;out.receiptChars+=JSON.stringify(W).length;
 if(br){t=now();let B=brute(P);out.bruteMs+=now()-t;ok(B.best===W.cost,"brute discrepancy");out.brutePlans+=B.checks;out.smallCases++}
 for(let f of [w=>w.cost++,w=>w.side[0]=0,w=>w.flow.push(0),w=>w.source+=" ",w=>{if(w.flow.length)w.flow[0]=-1;else w.flow=[-1]}]){let bad=JSON.parse(JSON.stringify(W));f(bad);ok(!verify(P,bad),"accepted bad receipt");out.reject++}
 return W}
out.counter={direct:15,optimal:trial(counter).cost};ok(out.counter.optimal===10,"counter");
for(let k=0;k<320;k++){let m=1+rand(5),n=1+rand(5),P={R:seq(m).map(()=>rand(40)),C:seq(n).map(()=>rand(40)),Q:[]};for(let i=0;i<m;i++)for(let j=0;j<n;j++)if(rand(4)){P.Q.push([i,j,rand(30),rand(35),rand(35)]);if(rand(5)===0)P.Q.push([i,j,rand(30),rand(35),rand(35)])}trial(P)}
let big={R:seq(32).map(()=>100+rand(300)),C:seq(32).map(()=>100+rand(300)),Q:[]};for(let i=0;i<32;i++)for(let j=0;j<32;j++)if(rand(3))big.Q.push([i,j,20+rand(80),rand(70),rand(70)]);
let t=now(),W=trial(big,false);out.large={queries:big.Q.length,vertices:66,allDirect:big.Q.reduce((s,q)=>s+q[2],0),cost:W.cost,receiptChars:JSON.stringify(W).length,ms:now()-t,possibleSetupPlans:"18446744073709551616"};
// q=6 path: X=K3 join C5, observations indexed by edges; fixed identity
// terminal outputs in [6]. Only two endpoint obligations per edge (0 and 1).
let edges=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)edges.push([i,j]);for(let i=0;i<3;i++)for(let j=3;j<8;j++)edges.push([i,j]);for(let i=0;i<5;i++)edges.push([3+i,3+(i+1)%5]);
function pathWidth(E,w){let enc=[],D=seq(w).map(()=>Array(E.length).fill(-1)),obs=seq(8).map(()=>[]);E.forEach(([a,b],i)=>{obs[a].push([i,0]);obs[b].push([i,1])});let count=0,branches=0,witness=null;
 function rec(x){if(x===8){count++;if(!witness)witness=enc.slice();return}for(let z=0;z<w;z++){branches++;if(obs[x].some(([i,y])=>D[z][i]>=0&&D[z][i]!==y))continue;let changed=[];for(const [i,y] of obs[x])if(D[z][i]<0){D[z][i]=y;changed.push(i)}enc[x]=z;rec(x+1);for(const i of changed)D[z][i]=-1}}
 rec(0);if(witness){let dec=seq(w).map(()=>Array(E.length).fill(0));E.forEach(([a,b],i)=>{dec[witness[a]][i]=0;dec[witness[b]][i]=1});E.forEach(([a,b],i)=>ok(dec[witness[a]][i]===0&&dec[witness[b]][i]===1,"witness execution"))}return {count,branches,witness}}
out.path={edges:edges.length,negative:pathWidth(edges,5),positive:pathWidth(edges,6),control:pathWidth(edges.slice(0,-1),5)};ok(out.path.negative.count===0&&out.path.positive.count===3600&&out.path.control.count===120,"q6 path");
return out
}
console.log(JSON.stringify(experiment(),null,2));
