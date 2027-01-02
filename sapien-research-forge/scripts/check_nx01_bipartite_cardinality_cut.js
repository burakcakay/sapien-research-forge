/* NX-01 P3 | 2027-01-02 | SYNTHETIC | ANALYTIC_PROOF_CANDIDATE + FINITE_PASS
Parent 470474d2466db91effe8787096c4b97e2a3ba0a7; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. Prior script blob 52d5ec35ec1d16a7ec89ed8659b753095c522ae7. Extends guarded_cardinality_pb to overlapping groups.
Theorem (restricted exact structural dispatch): let each Boolean deletion variable label a distinct edge of a simple bipartite graph L,R; group W_v is its incident variable set. For 0<=b_v<=|W_v|, the explicit source H is EXACTLY the union of all (b_v+1)-subsets of each W_v (empty when b_v=degree). To hit all H is equivalent to keeping at most b_v edges incident on each v: if more are kept, a (b_v+1)-subset survives, and conversely. Maximize kept cardinality via integer flow s->L cap b_l, L->R edge cap 1, R->t cap b_r. Integral feasible flows and kept subsets correspond in both directions. Thus optimum deletion count n-maxflow. A cut S (s in S, t outside) gives max kept <= sum_{l outside S} b_l + sum_{r inside S} b_r + number of edges l inside S,r outside S. Every kept edge is charged at least once by this bound; nonnegativity handles double charges. A feasible kept subset matching the cut capacity proves exact optimum without rerunning flow. By max-flow/min-cut and integer augmentation such a certificate always exists in this class. Source binding compares the full canonical explicit H against reconstructed family; no omitted edge or extra unrelated constraint accepted. Receipt is not full source recovery from answer, and not authenticated. Cut/keep certificate uses O(n+|V|) entries, verification after group/source binding O(n+|V|) combinatorial operations for cut and capacity checks; current code also rechecks each explicit clause, so cost includes total source incidences and enumeration/sorting. Dense BFS producer O(n*|V|^2) arithmetic scans (at most n augmentations). Strong classical reference is the same bipartite b-matching/max-flow reduction; no speedup against it claimed. Independent small brute force checks original explicit H only, not graph constraints. Opposite two stars show pooled cut improves max-side deletion lower bound from 1 to 2. Triangle with degree cap 1 has fractional keep 1.5 vs integral 1; nonbipartite dispatch requires additional machinery (e.g. blossom constraints), not an impossibility of efficient matching. No universal PB proof advantage. No general source discovery: graph+capacities supplied externally; structural acquisition cost not measured.
Literature: Ford & Fulkerson 1956, https://doi.org/10.4153/CJM-1956-045-5 ; Edmonds 1965 maximum matching polyhedron, https://www.math.u-szeged.hu/~hajnal/courses/MSc_Optimalizalas/Edmonds.pdf ; CP 2025 proof logging https://drops.dagstuhl.de/storage/00lipics/lipics-vol340-cp2025/html/LIPIcs.CP.2025.21/LIPIcs.CP.2025.21.html . Classical exact reduction applied to project; no priority claim.
New typed unary path q=15, deterministic successor max(0,i-1), observation alphabet {0,1,2,3}; full future trace and successor congruence. All width-14 partitions necessarily merge exactly one pair (105); any smaller width would admit a pair of trace-equivalent states. Positive control changes o(1) to 0; only {0,1} merge valid. Not historical source replay. Fixed q-ary count source 9a9ebeb94566eb6f089e6be977c227a97da71778 and result eab05383fd0885e31fafbee14ff30b03aef0ca0e read; neither supplies original OMEGA-006 serialized source, ordered CNF or LRAT. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. No other agents, user PC, paid API, external formal kernel. Memory, energy, bit complexity, dependency acquisition, optimized solver benchmark NOT MEASURED. Coarse single V8 timestamps not benchmark.
Actual V8 stdout: {"status":"FINITE_PASS","stats":{"models":1505,"assignments":58348,"sourceRows":6931,"mutations":5983,"augmentations":2864,"scans":183848},"sourceMs":18,"productionMs":32,"verificationMs":30,"referenceMs":17,"oppositeStars":{"lower":2,"naive":1,"cut":[1,2,3],"keep":[0,2]},"triangle":{"integerKeep":1,"fractionalKeep":1.5},"held":[{"size":6,"variables":36,"sourceRows":240,"lower":24,"receiptBytes":62,"sourceBytes":2441,"sourceMs":0,"produceMs":0,"verifyMs":0,"aug":12,"scans":2366},{"size":10,"variables":100,"sourceRows":2400,"lower":80,"receiptBytes":88,"sourceBytes":25681,"sourceMs":2,"produceMs":1,"verifyMs":3,"aug":20,"scans":9702}],"path":{"q":15,"pairs":105,"valid":0,"positive":1,"distinguished":105,"positiveDistinguished":104},"totalMs":184}
NEXT: discover bipartite incidence from explicit conflict source without trusting group hints; certify factorization or return UNKNOWN; compare source acquisition cost and strong matching baseline. Nonbipartite odd-set extension only with exact source binding.
Reproduce: node sapien-research-forge/scripts/check_nx01_bipartite_cardinality_cut.js
*/
function run(){
"use strict";
const T=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},N=n=>Array.from({length:n},(_,i)=>i),key=x=>x.join(",");
function* comb(a,k,i=0,p=[]){if(k===0){yield p;return}for(let j=i;j<=a.length-k;j++)yield*comb(a,k-1,j+1,[...p,a[j]])}
function source(M){
 const {l,r,E,b}=M;
 if(!Number.isInteger(l)||!Number.isInteger(r)||l<1||r<1||l+r>24||!Array.isArray(E)||E.length>120||!Array.isArray(b)||b.length!==l+r)throw Error("type");
 let W=N(l+r).map(()=>[]);
 E.forEach((e,i)=>{if(!Array.isArray(e)||e.length!==2||!Number.isInteger(e[0])||!Number.isInteger(e[1])||e[0]<0||e[0]>=l||e[1]<0||e[1]>=r||(i&&key(E[i-1])>=key(e)))throw Error("edge");W[e[0]].push(i);W[l+e[1]].push(i)});
 let H=new Map();
 W.forEach((w,i)=>{if(!Number.isInteger(b[i])||b[i]<0||b[i]>w.length)throw Error("capacity");for(const c of comb(w,b[i]+1)){if(H.size>=100000)throw Error("bounded source");H.set(key(c),c)}});
 return [...H.entries()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(x=>x[1]);
}
function solve(M){
 const {l,r,E,b}=M,s=l+r,t=s+1,n=t+1,cap=N(n).map(()=>N(n).map(()=>0));
 for(let i=0;i<l;i++)cap[s][i]=b[i];for(let j=0;j<r;j++)cap[l+j][t]=b[l+j];E.forEach(([i,j])=>cap[i][l+j]=1);
 let aug=0,scans=0;
 function bfs(){let p=N(n).map(()=>-1),q=[s];p[s]=s;for(let k=0;k<q.length;k++){let u=q[k];for(let v=0;v<n;v++){scans++;if(p[v]<0&&cap[u][v]>0){p[v]=u;q.push(v)}}}return p}
 let p;while((p=bfs())[t]>=0){for(let v=t;v!==s;v=p[v]){cap[p[v]][v]--;cap[v][p[v]]++}aug++}
 return {keep:E.map(([i,j],k)=>cap[i][l+j]===0?k:-1).filter(k=>k>=0),cut:N(l+r).filter(i=>p[i]>=0),lower:E.length-aug,aug,scans};
}
function verify(M,H,C){
 try{
 if(JSON.stringify(H)!==JSON.stringify(source(M)))return false;
 const {l,r,E,b}=M;if(!C||!Array.isArray(C.keep)||!Array.isArray(C.cut)||!Number.isInteger(C.lower))return false;
 const valid=(a,n)=>a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<n&&(!i||a[i-1]<v));
 if(!valid(C.keep,E.length)||!valid(C.cut,l+r))return false;
 let K=new Set(C.keep),S=new Set(C.cut),deg=N(l+r).map(()=>0);
 C.keep.forEach(k=>{let [i,j]=E[k];deg[i]++;deg[l+j]++});
 if(deg.some((d,i)=>d>b[i])||H.some(e=>e.every(k=>K.has(k))))return false;
 let bound=b.reduce((sum,c,i)=>sum+((i<l?!S.has(i):S.has(i))?c:0),0)+E.filter(([i,j])=>S.has(i)&&!S.has(l+j)).length;
 return C.keep.length===bound&&C.lower===E.length-bound;
 }catch{return false}
}
function make(l,r,E,b){return {l,r,E:E.slice().sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0),b}}
function exact(H,n){let best=0;for(let mask=0;mask<2**n;mask++){if(H.some(e=>e.every(i=>(mask>>i)&1)))continue;let z=0;for(let k=0;k<n;k++)z+=(mask>>k)&1;best=Math.max(best,z)}return n-best}
let stats={models:0,assignments:0,sourceRows:0,mutations:0,augmentations:0,scans:0},prod=0,ver=0,ref=0,src=0,seen=new Set();
let all=N(9).map(i=>[Math.floor(i/3),i%3]);
for(let mask=1;mask<512;mask++){
 let E=all.filter((_,i)=>(mask>>i)&1),d=N(6).map(()=>0);for(let [i,j] of E){d[i]++;d[3+j]++}
 for(let mode=0;mode<3;mode++){
 let b=d.map((x,i)=>mode===0?Math.min(1,x):mode===1?Math.max(0,x-1):Math.min(x,(i+mask)%3));let M=make(3,3,E,b),id=JSON.stringify(M);if(seen.has(id))continue;seen.add(id);
 let z=Date.now(),H=source(M);src+=Date.now()-z;z=Date.now();let C=solve(M);prod+=Date.now()-z;z=Date.now();A(verify(M,H,C),"receipt");ver+=Date.now()-z;z=Date.now();A(exact(H,E.length)===C.lower,"reference");ref+=Date.now()-z;
 stats.models++;stats.assignments+=2**E.length;stats.sourceRows+=H.length;stats.augmentations+=C.aug;stats.scans+=C.scans;
 for(let bad of [{...C,lower:C.lower+1},{...C,cut:[-1]},{...C,keep:[E.length]}]){A(!verify(M,H,bad),"mutation");stats.mutations++}
 if(H.length){A(!verify(M,H.slice(1),C),"missing axiom");stats.mutations++}
 }
}
let M=make(3,3,[[0,1],[0,2],[1,0],[2,0]],[1,1,1,1,1,1]),H=source(M),C=solve(M);A(verify(M,H,C)&&C.lower===2&&H.length===2,"opposite stars");
let naive=Math.max(...[0,1].map(side=>M.b.slice(side*3,side*3+3).reduce((sum,b,i)=>sum+M.E.filter(e=>e[side]===i).length-b,0)));A(naive===1,"naive");
let held=[];for(let size of [6,10]){let E=N(size).flatMap(i=>N(size).map(j=>[i,j])),M=make(size,size,E,N(2*size).map(()=>2));let z=Date.now(),H=source(M),sourceMs=Date.now()-z;z=Date.now();let C=solve(M),produceMs=Date.now()-z;z=Date.now();A(verify(M,H,C)&&C.lower===size*size-2*size,"held");let verifyMs=Date.now()-z;held.push({size,variables:E.length,sourceRows:H.length,lower:C.lower,receiptBytes:JSON.stringify({keep:C.keep,cut:C.cut,lower:C.lower}).length,sourceBytes:JSON.stringify(H).length,sourceMs,produceMs,verifyMs,aug:C.aug,scans:C.scans})}
// Nonbipartite negative: three retained edges with degree cap 1 on a triangle.
// fractional 1/2 each feasible, integer maximum 1.
let tri=[[0,1],[1,2],[0,2]],max=0;for(let m=0;m<8;m++){let d=[0,0,0],k=0;tri.forEach(([i,j],a)=>{if((m>>a)&1){d[i]++;d[j]++;k++}});if(d.every(x=>x<=1))max=Math.max(max,k)}A(max===1,"triangle");
// New unary path: exact output and successor congruence, and independent trace comparison.
let q=15,ids=N(q),next=i=>Math.max(0,i-1),o=ids.map(i=>i===0?0:[1,1,2,3][(i-1)%4]),coarse=o.slice();coarse[1]=0;
let valid=(e,o)=>ids.every(i=>ids.every(j=>e[i]!==e[j]||(o[i]===o[j]&&e[next(i)]===e[next(j)])));
let trace=(i,o)=>ids.map(()=>{let z=o[i];i=next(i);return z}).join(",");
let path={q,pairs:0,valid:0,positive:0,distinguished:0,positiveDistinguished:0};
for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let e=ids.slice();e[j]=i;path.pairs++;path.valid+=+valid(e,o);path.positive+=+valid(e,coarse);path.distinguished+=+(trace(i,o)!==trace(j,o));path.positiveDistinguished+=+(trace(i,coarse)!==trace(j,coarse))}
A(valid(ids,o)&&path.pairs===105&&path.valid===0&&path.positive===1&&path.distinguished===105&&path.positiveDistinguished===104,"path");
return {status:"FINITE_PASS",stats,sourceMs:src,productionMs:prod,verificationMs:ver,referenceMs:ref,oppositeStars:{lower:C.lower,naive,cut:C.cut,keep:C.keep},triangle:{integerKeep:max,fractionalKeep:1.5},held,path,totalMs:Date.now()-T}
}
console.log(JSON.stringify(run(),null,2));
