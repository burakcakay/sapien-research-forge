/* NX-01 P3 | 2027-01-01 | SYNTHETIC | parent dda189c2d55569b0fffe4f16089f1045e2668f04; base 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Static deterministic k=2 representation, unrestricted decoder, unit cell erasure. Edge-specific columns have exactly two observed cells (0 and 1), no duplicate edge. D2(F)=|E|-MaxCut(G): any monochromatic edge requires one erasure, and these costs are independent across columns. Clique C requires b(C)=|C|(|C|-1)/2-floor(|C|^2/4) monochromatic edges, hence at least b(C) deletions in its source cell support. For rational nonnegative multipliers a_C/H, if each cell's total weight <=1, sum a_C*b(C)/H lower-bounds total erasures; round up. Checker derives supports and b directly from externally supplied F, not from claimed graph. Edge load equals each of its two cell loads in this special profile.
Held graph K7 minus edge, core A={0,...,4}, independent B={5,6}. For each b in B: five K5 formed by four of A plus b, and ten triangles formed by two of A plus b. All 30 cuts have multiplier 1/8. Each core edge is used in six K5 and two triangles, each spoke in four K5 and four triangles. Capacity exactly 1. RHS (10*4+20*1)/8=15/2 -> D>=8. Dual weights 1/2 for core edges, 1/4 for spokes satisfy every clique and odd-cycle cut: on clique with t core, j<=1 outer, check (t*(t-1)+j*t)/4 >= b(C); on odd cycle at least one core edge (otherwise alternating bipartite), remaining edges >=1/4 each. Dual sum 15/2 shows exact optimum of THIS fractional cut family, not an upper bound on semantic D. Cycle-only uniform edge price 1/3 gives family ceiling at most ceil(20/3)=7; disjoint clique+odd-cycle packing exact DP=6. D=8 analytically: cut <=floor(7^2/4)=12, attained by putting both outer vertices together in one side of size 3. No general speedup or priority claim; classical clique/cut and cutting-plane ideas, adapted to source-bound cell certificate. Reference Gocht et al CP 2020 DOI 10.1007/978-3-030-58475-7_20; Barahona-Mahjoub 1986 cut polytope https://www.lamsade.dauphine.fr/~mahjoub/Papers/BM86.pdf. No historical OMEGA-006, Corsa, external proof checker or formal source-binding proof; G0 OPEN/G1 LOCKED/NX-01 PARTIAL. Main README/registry excerpt, main comparison, open PR titles, pinned preceding script and research program excerpts read. V8 Date.now coarse timings, no RAM/energy/physical copies/dependency/LP time or equal-assurance external comparison. Discovery used two preliminary local SciPy LP searches plus an additional random panel search; exact count/timing of LP calls NOT MEASURED. This script verifies explicit rational primal/dual and exact semantic reference, not a general optimization algorithm. NEXT: allow source columns with more than two cells and construct exact local-support dual obstruction without assuming unique edges; compare against direct PB baseline. No merge.
Actual V8 output: {"status":"FINITE_PASS","source":{"F":[[0,0,0,0,0,0,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[1,null,null,null,null,null,0,0,0,0,0,null,null,null,null,null,null,null,null,null],[null,1,null,null,null,null,1,null,null,null,null,0,0,0,0,null,null,null,null,null],[null,null,1,null,null,null,null,1,null,null,null,1,null,null,null,0,0,0,null,null],[null,null,null,1,null,null,null,null,1,null,null,null,1,null,null,1,null,null,0,0],[null,null,null,null,1,null,null,null,null,1,null,null,null,1,null,null,1,null,1,null],[null,null,null,null,null,1,null,null,null,null,1,null,null,null,1,null,null,1,null,1]],"k":2,"q":2},"certificate":{"scope":"[\"NX01/overlapping-clique-capacity/v1\",[[0,0,0,0,0,0,null,null,null,null,null,null,null,null,null,null,null,null,null,null],[1,null,null,null,null,null,0,0,0,0,0,null,null,null,null,null,null,null,null,null],[null,1,null,null,null,null,1,null,null,null,null,0,0,0,0,null,null,null,null,null],[null,null,1,null,null,null,null,1,null,null,null,1,null,null,null,0,0,0,null,null],[null,null,null,1,null,null,null,null,1,null,null,null,1,null,null,1,null,null,0,0],[null,null,null,null,1,null,null,null,null,1,null,null,null,1,null,null,1,null,1,null],[null,null,null,null,null,1,null,null,null,null,1,null,null,null,1,null,null,1,null,1]],2,2]","H":8,"terms":[{"C":[1,2,3,4,5],"a":1},{"C":[0,2,3,4,5],"a":1},{"C":[0,1,3,4,5],"a":1},{"C":[0,1,2,4,5],"a":1},{"C":[0,1,2,3,5],"a":1},{"C":[0,1,5],"a":1},{"C":[0,2,5],"a":1},{"C":[0,3,5],"a":1},{"C":[0,4,5],"a":1},{"C":[1,2,5],"a":1},{"C":[1,3,5],"a":1},{"C":[1,4,5],"a":1},{"C":[2,3,5],"a":1},{"C":[2,4,5],"a":1},{"C":[3,4,5],"a":1},{"C":[1,2,3,4,6],"a":1},{"C":[0,2,3,4,6],"a":1},{"C":[0,1,3,4,6],"a":1},{"C":[0,1,2,4,6],"a":1},{"C":[0,1,2,3,6],"a":1},{"C":[0,1,6],"a":1},{"C":[0,2,6],"a":1},{"C":[0,3,6],"a":1},{"C":[0,4,6],"a":1},{"C":[1,2,6],"a":1},{"C":[1,3,6],"a":1},{"C":[1,4,6],"a":1},{"C":[2,3,6],"a":1},{"C":[2,4,6],"a":1},{"C":[3,4,6],"a":1}],"L":8},"cellLoadPerEdge":[8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],"jointPrimal":[60,8],"jointDual":{"H":4,"weights":[2,2,2,2,1,1,2,2,2,1,1,2,2,1,1,2,1,1,1,1],"value":[30,4]},"cycleUpper":[20,3],"cliques":68,"cycles":462,"dualChecks":500,"disjoint":6,"dpStates":14911,"encoderChecks":128,"queryChecks":5120,"exact":8,"rejected":9,"constructionMs":0,"verificationMs":5,"comparisonMs":2309,"oracleMs":5}
*/
console.log(JSON.stringify((function experiment(){
"use strict";
const now=()=>Date.now(),A=(x,m)=>{if(!x)throw Error(m)},R=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,x)=>s+x,0),pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
const n=7,k=2,core=R(5),outer=[5,6];
const columns=R(n).flatMap(i=>R(n).slice(i+1).filter(j=>!(i===5&&j===6)).map(j=>[i,j]));
const F=R(n).map(i=>columns.map(([u,v])=>i===u?0:i===v?1:null));
const scope=(F,k)=>JSON.stringify(["NX01/overlapping-clique-capacity/v1",F,k,2]);
function read(F){
 if(!Array.isArray(F)||F.length!==7||!F.every(r=>Array.isArray(r)&&r.length===20&&r.every(x=>x===null||x===0||x===1)))return null;
 let map=new Map(),edges=[];
 for(let s=0;s<20;s++){let u=R(7).filter(i=>F[i][s]!==null);if(u.length!==2||F[u[0]][s]===F[u[1]][s])return null;let id=u.join(",");if(map.has(id))return null;map.set(id,s);edges.push(u);}
 return {map,edges};
}
function cut(G,C,k){
 if(!Array.isArray(C)||C.length<=k||C.some((v,i)=>!Number.isInteger(v)||v<0||v>=7||(i&&v<=C[i-1])))return null;
 let mask=0;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){let e=G.map.get([C[i],C[j]].join(","));if(e===undefined)return null;mask|=1<<e;}
 let a=Math.floor(C.length/k),r=C.length%k,b=k*a*(a-1)/2+r*a;return {mask,b};
}
function verify(F,k,p){
 let G=read(F);if(!G||k!==2||!p||p.scope!==scope(F,k)||!Number.isSafeInteger(p.H)||p.H<1||p.H>1000||!Array.isArray(p.terms)||p.terms.length>200||!Number.isSafeInteger(p.L))return false;
 let loads=R(20).map(()=>0),rhs=0;
 for(let t of p.terms){if(!t||!Number.isSafeInteger(t.a)||t.a<1||t.a>p.H)return false;let c=cut(G,t.C,k);if(!c)return false;for(let i=0;i<20;i++)if(c.mask>>i&1){loads[i]+=t.a;if(loads[i]>p.H)return false;}rhs+=t.a*c.b;}
 return p.L===Math.ceil(rhs/p.H);
}
let G=read(F);A(G,"source");
let t=now(),terms=[];
for(let b of outer){
 for(let a of core)terms.push({C:core.filter(x=>x!==a).concat(b),a:1});
 for(let i of core)for(let j of core)if(i<j)terms.push({C:[i,j,b],a:1});
}
let P={scope:scope(F,k),H:8,terms,L:8},constructionMs=now()-t;
t=now();A(verify(F,k,P),"joint proof");let numerator=sum(terms.map(x=>cut(G,x.C,k).b*x.a));A(numerator===60,"rhs");
let loads=R(20).map(i=>sum(terms.map(x=>(cut(G,x.C,k).mask>>i&1)?x.a:0)));A(loads.every(x=>x===8),"capacity saturation");
let mutated=F.map(r=>r.slice());mutated[0][0]=1;
let bad=[{...P,scope:P.scope+"!"},{...P,L:9},{...P,H:7},{...P,H:0},{...P,terms:P.terms.concat(P.terms[0])},{...P,terms:[{C:[0,5,6],a:1},...P.terms.slice(1)]},{...P,terms:[{C:[0,0,5],a:1},...P.terms.slice(1)]},{...P,terms:[{...P.terms[0],a:-1},...P.terms.slice(1)]}];
let rejected=0;for(let p of bad){A(!verify(F,k,p),"bad cert");rejected++}A(!verify(mutated,k,{...P,scope:scope(mutated,k)}),"bad source");rejected++;
let verificationMs=now()-t;
t=now();
let cuts=new Map(),cliques=0,cycles=0;
for(let m=1;m<1<<7;m++){let C=R(7).filter(i=>m>>i&1),c=cut(G,C,k);if(c){cliques++;cuts.set(c.mask,Math.max(c.b,cuts.get(c.mask)||0));}}
let cy=new Set();
function dfs(path,used,mask){let s=path[0],u=path[path.length-1],e=G.map.get([s,u].sort((a,b)=>a-b).join(","));if(path.length>=3&&path.length%2===1&&e!==undefined&&path[1]<u)cy.add(mask|(1<<e));
 for(let v=s+1;v<7;v++)if(!(used>>v&1)){let f=G.map.get([u,v].sort((a,b)=>a-b).join(","));if(f!==undefined)dfs(path.concat(v),used|(1<<v),mask|(1<<f));}}
for(let s=0;s<7;s++)dfs([s],1<<s,0);
cycles=cy.size;for(let m of cy)cuts.set(m,Math.max(1,cuts.get(m)||0));
let dual=G.edges.map(([i,j])=>j<5?2:1);
let dualChecks=0;for(let [m,b] of cuts){A(sum(dual.map((w,i)=>(m>>i&1)?w:0))>=4*b,"joint dual");dualChecks++}
A(sum(dual)===30&&numerator/8===sum(dual)/4,"strong dual exact");
for(let m of cy)A(pop(m)>=3,"cycle-only upper dual");
let dp=new Map(),all=[...cuts];function pack(m){if(dp.has(m))return dp.get(m);let x=0;for(let [s,b] of all)if((m&s)===s)x=Math.max(x,b+pack(m^s));dp.set(m,x);return x;}
let disjoint=pack((1<<20)-1);A(disjoint===6,"disjoint exact");let comparisonMs=now()-t;
t=now();let best=Infinity,encoderChecks=0,queryChecks=0;
for(let z=0;z<1<<7;z++){let cost=0;for(let s=0;s<20;s++)for(let g=0;g<2;g++){let cnt=[0,0];for(let i=0;i<7;i++)if((z>>i&1)===g&&F[i][s]!==null)cnt[F[i][s]]++;cost+=Math.min(...cnt);queryChecks++;}
 let graphCost=G.edges.filter(([i,j])=>((z>>i)^(z>>j))%2===0).length;A(cost===graphCost&&cost>=P.L,"semantic soundness");best=Math.min(best,cost);encoderChecks++;}
A(best===8,"exact");let oracleMs=now()-t;
return {status:"FINITE_PASS",source:{F,k,q:2},certificate:P,cellLoadPerEdge:loads,jointPrimal:[numerator,8],jointDual:{H:4,weights:dual,value:[sum(dual),4]},cycleUpper:[20,3],cliques,cycles,dualChecks,disjoint,dpStates:dp.size,encoderChecks,queryChecks,exact:best,rejected,constructionMs,verificationMs,comparisonMs,oracleMs};
})(),null,2));
