/* NX-01 P3 | 2026-12-31 | SYNTHETIC | parent 491cf22b54d5c3d910a733c8a69b623f2bd299f8; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
Analytic derivation: objective F(x,y) from prior two-axis planner, with additive resident memory M=sum W_i x_i+sum W_j y_j <= B (all nonnegative integers, no eviction). NP-hard even independent queries: encode 0-1 knapsack items by one row each, row setup 0, direct cost p_i, row marginal 0, row memory w_i, column memory B+1 so columns infeasible. Minimizing equals maximizing packed profit; decision NP-complete for binary encoded bounded objective inputs (general family, not this bounded implementation). For integer lambda>=0, each fixed-assignment node S has bound L=min_S(F+lambda*M)-lambda*B <= min_{S,M<=B}F. Add lambda W to setup arcs; force fixed bits with H=1+sum finite capacities, so any violating cut exceeds a satisfying cut. Maxflow=cut certifies exact relaxed min. A feasible incumbent cost U and full binary partition tree with leaves either fixed selected memory>B or certified L>=U give global optimality by weak duality and partition coverage. Complete via full branching even lambda=0; potentially exponential. Independent verifier reconstructs capacities via the four local truth values, checks fixed bits, flow and cut, bound, feasible incumbent, both branches. No proof of external operator semantics; typed workload exact JSON equality, not authenticated. Bounded safe integer toy implementation; no hostile parser hardening.
Strict duality gap: profits 8,9; weights 2,3; B=3. Feasible optimum cost 8; for every real lambda>=0 L=17-max(0,8-2lambda)-max(0,9-3lambda)-3lambda; maximum 6 at lambda=3. Optimal plan selecting second item alone is unsupported by scalar prices (requires lambda>=4 and <=3 simultaneously). Thus even all real multipliers cannot certify optimum in this instance. Branch certificate closes gap. No actual measured lifecycle, no stronger baseline claim; synthetic objective units. Literature Aissi/Mahjoub 2024 DOI 10.1007/s10107-023-01987-9, Fisher 1981 DOI 10.1287/mnsc.27.1.1; classical budgeted cut/Lagrangian branch-and-bound, no priority claim.
q=7 synthetic independent directed path: seven sources 0..6, second input bit index 0..2, third input toggle 0..1; output in Z7 (only 0,1 used). Pairwise full signatures distinguish all seven first-cut classes; width 6 impossible, width 7 yields 7! deterministic encoders, second memory width 2 suffices. Delete the single partial source obligation (x=6, bit index 2) covering both toggles, allowing only pair (2,6) to merge or (other compatible state, if any); exact control verified by exhaustive enumeration. Not original OMEGA-006 or LRAT. Fixed historical script d010c086350778f9b96356bce40cca22bf050dcb blob 9a9ebeb94566eb6f089e6be977c227a97da71778 only counts clauses, has no canonical emitted CNF bytes; no historical byte equality claimed. G0 OPEN G1 LOCKED NX-01 PARTIAL. No live agents or formal proof. RAM, bit operations, energy, physical copying, real operator lifecycle/dependency costs not measured. NEXT measured equal-assurance lifecycle inputs, shared dependency and batch cost admissibility, compare exact budget DP/ILP/PB proof baseline.
Executed result (single V8 run; Date.now coarse; JSON ASCII chars): {"cases":101,"plans":4380,"nodes":435,"flowSolves":2070,"accept":101,"reject":539,"rootClosed":67,"bytes":46990,"produceMs":110,"verifyMs":10,"bruteMs":13,"counter":{"best":8,"rootLB":6,"nodes":5},"path":{"negative":{"count":0,"scanned":279936,"queries":0,"witness":null},"positive":{"count":5040,"scanned":823543,"queries":42,"witness":[0,1,2,3,4,5,6]},"control":{"count":720,"scanned":279936,"queries":40,"witness":[0,1,2,3,4,5,2]}},"pathMs":4498,"totalMs":4655}
*/
function experiment(){
"use strict";
const ok=(x,m)=>{if(!x)throw Error(m)}, range=n=>Array.from({length:n},(_,i)=>i), now=()=>Date.now();
let seed=183973;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const size=P=>P.R.length+P.C.length, mem=(P,x)=>P.W.reduce((s,w,i)=>s+w*x[i],0);
function cost(P,x){let c=[...P.R,...P.C].reduce((s,a,i)=>s+a*x[i],0);for(const [i,j,d,a,b] of P.Q)c+=Math.min(d,x[i]?a:Infinity,x[P.R.length+j]?b:Infinity);return c}
const valid=P=>P&&Array.isArray(P.R)&&Array.isArray(P.C)&&P.R.length>=1&&P.C.length>=1&&size(P)<=12&&Array.isArray(P.W)&&P.W.length===size(P)&&Array.isArray(P.Q)&&P.Q.length<=100&&[...P.R,...P.C,...P.W,P.B].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000)&&P.Q.every(q=>Array.isArray(q)&&q.length===5&&q.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000)&&q[0]<P.R.length&&q[1]<P.C.length);
function network(P,F,l,independent=false){
 const n=size(P),m=P.R.length,t=n+1,K=range(n+2).map(()=>Array(n+2).fill(0));let off=0;
 const add=(u,v,w)=>{ok(w>=0,"capacity");K[u][v]+=w};
 [...P.R,...P.C].forEach((v,i)=>{let a=v+l*P.W[i];if(i<m)add(0,i+1,a);else add(i+1,t,a)});
 for(const [i,j,d,a,b] of P.Q){const r=i+1,c=m+j+1;
  if(!independent){let A=Math.min(d,a),B=Math.min(d,b),M=Math.min(A,B);off+=M;add(r,t,B-M);add(0,c,A-M);add(r,c,d-A-B+M)}
  else{let local=(x,y)=>Math.min(d,x?a:Infinity,y?b:Infinity),z=local(1,1),u=local(0,1)-z,v=local(1,0)-z;off+=z;add(r,t,u);add(0,c,v);add(r,c,local(0,0)-z-u-v)}
 }
 const H=1+K.reduce((s,r)=>s+r.reduce((a,b)=>a+b,0),0);
 F.forEach((x,i)=>{if(x!==-1){let side=i<m?1-x:x;if(side)add(0,i+1,H);else add(i+1,t,H)}});
 return {K,t,off}
}
function mincut(P,F,l){let {K,t,off}=network(P,F,l),D=K.map(r=>r.slice()),pa,v=0;
 for(;;){pa=Array(t+1).fill(-1);pa[0]=0;let q=[0];for(let i=0;i<q.length&&pa[t]<0;i++){let a=q[i];for(let b=0;b<=t;b++)if(pa[b]<0&&D[a][b]>0){pa[b]=a;q.push(b)}}if(pa[t]<0)break;
 let f=Infinity;for(let b=t;b;b=pa[b])f=Math.min(f,D[pa[b]][b]);for(let b=t;b;b=pa[b]){D[pa[b]][b]-=f;D[b][pa[b]]+=f}v+=f}
 let side=pa.map(a=>+(a>=0)),x=range(size(P)).map(i=>i<P.R.length?1-side[i+1]:side[i+1]),flow=[];
 for(let a=0;a<=t;a++)for(let b=0;b<=t;b++)if(K[a][b])flow.push(K[a][b]-D[a][b]);
 ok(F.every((z,i)=>z<0||x[i]===z)&&cost(P,x)+l*mem(P,x)===off+v,"cut semantics");
 return {l,side,flow,lb:off+v-l*P.B,x}
}
function verifyCut(P,F,w){
 if(!w||!Number.isSafeInteger(w.l)||w.l<0||w.l>1000)return false;
 let {K,t,off}=network(P,F,w.l,true);
 if(!Array.isArray(w.side)||w.side.length!==t+1||w.side[0]!==1||w.side[t]!==0||w.side.some(x=>x!==0&&x!==1)||!Array.isArray(w.flow))return false;
 let x=range(size(P)).map(i=>i<P.R.length?1-w.side[i+1]:w.side[i+1]);if(!F.every((z,i)=>z<0||z===x[i]))return false;
 let bal=Array(t+1).fill(0),cut=0,k=0;
 for(let a=0;a<=t;a++)for(let b=0;b<=t;b++)if(K[a][b]){let f=w.flow[k++];if(!Number.isSafeInteger(f)||f<0||f>K[a][b])return false;bal[a]-=f;bal[b]+=f;if(w.side[a]&&!w.side[b])cut+=K[a][b]}
 return k===w.flow.length&&bal[0]===-cut&&bal[t]===cut&&bal.slice(1,t).every(x=>x===0)&&w.lb===off+cut-w.l*P.B&&cost(P,x)+w.l*mem(P,x)===off+cut
}
function produce(P){ok(valid(P),"source");let x=Array(size(P)).fill(0),best=cost(P,x),nodes=0,cuts=0,rootLB;
 function rec(F){nodes++;if(F.reduce((s,z,i)=>s+(z===1?P.W[i]:0),0)>P.B)return {kind:"infeasible"};
 let bound=null;for(const l of [0,1,2,3,4,8]){let w=mincut(P,F,l);cuts++;if(mem(P,w.x)<=P.B&&cost(P,w.x)<best){best=cost(P,w.x);x=w.x.slice()}if(!bound||w.lb>bound.lb)bound=w}
 if(nodes===1)rootLB=bound.lb;
 if(bound.lb>=best)return {kind:"bound",w:bound};
 let i=F.indexOf(-1);ok(i>=0,"unclosed full assignment");let a=F.slice(),b=F.slice();a[i]=0;b[i]=1;return {kind:"split",i,zero:rec(a),one:rec(b)}
 }
 const tree=rec(Array(size(P)).fill(-1));return {receipt:{profile:"nx01-budgeted-axis-v1",source:JSON.stringify(P),x,best,tree},nodes,cuts,rootLB}
}
function verify(P,W){
 if(!valid(P)||!W||W.profile!=="nx01-budgeted-axis-v1"||W.source!==JSON.stringify(P)||!Array.isArray(W.x)||W.x.length!==size(P)||W.x.some(x=>x!==0&&x!==1)||mem(P,W.x)>P.B||W.best!==cost(P,W.x))return false;
 let nodes=0;
 function rec(F,z){if(!z||++nodes>2**(size(P)+1)-1)return false;
 if(z.kind==="infeasible")return F.reduce((s,x,i)=>s+(x===1?P.W[i]:0),0)>P.B;
 if(z.kind==="bound")return verifyCut(P,F,z.w)&&z.w.lb>=W.best;
 if(z.kind!=="split"||!Number.isInteger(z.i)||F[z.i]!==-1)return false;
 let a=F.slice(),b=F.slice();a[z.i]=0;b[z.i]=1;return rec(a,z.zero)&&rec(b,z.one)
 }
 return rec(Array(size(P)).fill(-1),W.tree)
}
function brute(P){let best=Infinity;for(let k=0;k<2**size(P);k++){let x=range(size(P)).map(i=>(k>>i)&1);if(mem(P,x)<=P.B)best=Math.min(best,cost(P,x))}return best}
const out={cases:0,plans:0,nodes:0,flowSolves:0,accept:0,reject:0,rootClosed:0,bytes:0,produceMs:0,verifyMs:0,bruteMs:0};
let start=now();
function trial(P){let t=now(),z=produce(P);out.produceMs+=now()-t;let W=z.receipt;t=now();ok(verify(P,W),"receipt");out.verifyMs+=now()-t;out.accept++;t=now();ok(brute(P)===W.best,"brute");out.bruteMs+=now()-t;out.cases++;out.plans+=2**size(P);out.nodes+=z.nodes;out.flowSolves+=z.cuts;out.bytes+=JSON.stringify(W).length;if(z.nodes===1)out.rootClosed++;
 const clone=()=>JSON.parse(JSON.stringify(W));let muts=[w=>w.best++,w=>w.source+=" ",w=>w.tree={kind:"infeasible"},w=>w.x.push(0)];
 let b=clone(),stack=[b.tree];while(stack.length){let a=stack.pop();if(a.kind==="bound"){a.w.flow.push(0);break}if(a.kind==="split")stack.push(a.zero,a.one)}
 for(const m of muts){let w=clone();m(w);ok(!verify(P,w),"mutation accepted");out.reject++}
 ok(!verify(P,b),"flow mutation accepted");out.reject++;
 if(W.tree.kind==="split"){let w=clone();delete w.tree.one;ok(!verify(P,w),"missing branch accepted");out.reject++}
 return {best:W.best,rootLB:z.rootLB,nodes:z.nodes}
}
const counter={R:[0,0],C:[100,100],W:[2,3,4,4],B:3,Q:[[0,0,8,0,0],[1,1,9,0,0]]};
out.counter=trial(counter);ok(out.counter.best===8&&out.counter.rootLB===6&&out.counter.nodes>1,"duality gap");
for(let k=0;k<100;k++){let m=1+rand(4),n=1+rand(4),P={R:range(m).map(()=>rand(12)),C:range(n).map(()=>rand(12)),W:range(m+n).map(()=>1+rand(8)),B:rand(20),Q:[]};for(let i=0;i<m;i++)for(let j=0;j<n;j++)if(rand(4))P.Q.push([i,j,rand(25),rand(25),rand(25)]);trial(P)}
// New independent q=7 path, X=0..6, second read selects bit 0..2,
// third read toggles output by 0 or 1. Only bit 2 of x=6 is relaxed.
// x=6 (110) and x=2 (010) can then share a state. Output alphabet Z7.
function width(k,relax){let count=0,scanned=0,witness=null,x=Array(7).fill(0);
 const obs=range(7).map(a=>range(3).map(i=>relax&&a===6&&i===2?-1:(a>>i)&1));
 function rec(i){if(i===7){scanned++;let D=range(k).map(()=>[-1,-1,-1]);for(let a=0;a<7;a++)for(let j=0;j<3;j++){let b=obs[a][j];if(b<0)continue;if(D[x[a]][j]>=0&&D[x[a]][j]!==b)return;D[x[a]][j]=b}count++;if(!witness)witness=x.slice();return}for(let z=0;z<k;z++){x[i]=z;rec(i+1)}}
 rec(0);let queries=0;if(witness){let D=range(k).map(()=>[0,0,0]);for(let a=0;a<7;a++)for(let j=0;j<3;j++)if(obs[a][j]>=0)D[witness[a]][j]=obs[a][j];for(let a=0;a<7;a++)for(let j=0;j<3;j++)if(obs[a][j]>=0)for(let t=0;t<2;t++){ok((D[witness[a]][j]^t)===(obs[a][j]^t),"path");queries++}}
 return {count,scanned,queries,witness}
}
let t=now();out.path={negative:width(6,false),positive:width(7,false),control:width(6,true)};out.pathMs=now()-t;ok(out.path.negative.count===0&&out.path.positive.count===5040&&out.path.control.count===720,"q7 counts");out.totalMs=now()-start;return out
}
console.log(JSON.stringify(experiment(),null,2));
