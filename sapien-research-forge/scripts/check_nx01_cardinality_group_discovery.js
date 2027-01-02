/* NX-01 P3 | 2027-01-02 | SYNTHETIC | ANALYTIC_PROOF_CANDIDATE + FINITE_PASS
Parent d08704bbb6db74fb5fc039509a6bee46e64af11c; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Source precedent: check_nx01_bipartite_cardinality_cut.js blob 1e6d7c391dbdd72a11bc5d13f789878936aa7d4b.
Theorem: given n variable IDs and a duplicate-free explicit hyperedge set H of arities >=3, recognize exactly the following restricted class: H is the union of complete r_i-uniform families on active groups W_i, 3<=r_i<=|W_i|, pairwise group intersections <=1, variable incidence <=2, group intersection graph bipartite. Invisible inactive groups are unnecessary for this representation. Algorithm: connect equal-arity hyperedges sharing >=2 IDs. Each complete family is connected, since one can exchange one element at a time (intersection r_i-1>=2). Different groups cannot connect. Thus each component uniquely recovers W_i and r_i among active groups in this profile. Check complete family equality in both directions, linear intersections, incidence and bipartite coloring. A passing receipt regenerates exactly H; failing discovery rejects only this profile, not satisfiability or all possible flow reductions. Add one private endpoint of each missing color per variable, capacity 1; active group capacity r_i-1. This yields a simple bipartite graph. Kept variables satisfy all source clauses iff degree caps hold. Integer max flow plus equal cut and feasible kept set proves exact deletion optimum n-flow. Ford/Fulkerson (1956), DOI 10.4153/CJM-1956-045-5; related classical line-graph clique partition, no priority claim. Pair-index discovery uses O(sum binom(|e|,2)) entries and union-find operations, plus group recovery, coloring, pair checks and complete-family validation. Completeness checking stops on first absent source row; successful checks enumerate exactly |H| rows. This implementation uses dense residual BFS, not best classical flow; memory and bit complexity not measured. A group witness is source-dependent, not a full recovery from an optimum value, nor authenticated. No proof of general r=2, non-linear groups, arbitrary hypergraphs, or global speedup. Negative K4 triple row deletion keeps component union but breaks completion; odd group cycle rejected. Mixed arities accepted. Raw n=5 exhaustive reference enumerates all candidate W and r and exact covers, independent of the pair-index procedure. Generated graphs sampled deterministically, deduplicated by explicit source. New unary path q=16: finite pair merges suffice since any coarser congruence implies equal traces; distinct trace pairs rule out every smaller exact quotient. Positive control merges only states 0 and 1 after coarse observation. No historical OMEGA-006 source, canonical CNF or LRAT validation: fixed 11 Dec source is a count checker, not original canonical byte stream. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: r=2 triangle-free root recognition plus mixed binary/higher-arity constraints, with negative ambiguity fixtures and optimized equal-assurance comparison.
Reproduce: node sapien-research-forge/scripts/check_nx01_cardinality_group_discovery.js
Observed V8 run (wall-clock milliseconds are single-run coarse aggregate; raw inputs generation, RAM, energy, I/O, optimized baseline and bit complexity unmeasured):
{"status":"FINITE_PASS","stats":{"raw":1024,"accepted":190,"rejected":992,"generated":160,"uniqueGenerated":158,"assignments":419040,"mutations":756,"groupComparisons":1024,"sourceRows":1018,"discoveryMs":84,"productionMs":27,"verificationMs":15,"referenceMs":133},"controls":{"incompleteGroup":"REJECT","oddCycle":"REJECT","mixedArity":"ACCEPT","duplicate":"REJECT"},"path":{"q":16,"pairs":120,"valid":0,"positive":1,"traceDistinct":120,"positiveDistinct":119},"totalMs":389}
*/
function run(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)}, ids=n=>Array.from({length:n},(_,i)=>i), key=a=>a.join(","), cmp=(a,b)=>a-b;
function* choose(a,k,i=0,p=[]){if(!k){yield p;return}for(let j=i;j<=a.length-k;j++)yield* choose(a,k-1,j+1,[...p,a[j]])}
const canonical=(n,H)=>{if(!Number.isSafeInteger(n)||n<0||!Array.isArray(H))return null;let s=new Set;for(let e of H){if(!Array.isArray(e)||e.length<3||e.some((v,i)=>!Number.isInteger(v)||v<0||v>=n||(i&&e[i-1]>=v))||s.has(key(e)))return null;s.add(key(e))}return s};
function verifyGroups(n,H,G){
 const s=canonical(n,H);if(!s||!Array.isArray(G))return false;
 let seen=new Set, members=ids(n).map(()=>[]), pairs=new Set;
 for(let i=0;i<G.length;i++){let {w,r,c}=G[i];if(!Array.isArray(w)||!Number.isInteger(r)||r<3||r>w.length||![0,1].includes(c)||w.some((v,j)=>!Number.isInteger(v)||v<0||v>=n||(j&&w[j-1]>=v)))return false;
 for(let v of w){members[v].push(i);if(members[v].length>2)return false}
 for(let p of choose(w,2)){let k=key(p);if(pairs.has(k))return false;pairs.add(k)}
 for(let e of choose(w,r)){let k=key(e);if(!s.has(k)||seen.has(k))return false;seen.add(k)}
 }
 return seen.size===s.size&&members.every(m=>m.length<2||G[m[0]].c!==G[m[1]].c)
}
function discover(n,H){
 if(!canonical(n,H))return null;
 let par=ids(H.length),find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i},pair=new Map;
 for(let i=0;i<H.length;i++)for(let p of choose(H[i],2)){let k=H[i].length+":"+key(p);if(pair.has(k))par[find(i)]=find(pair.get(k));else pair.set(k,i)}
 let components=new Map;for(let i=0;i<H.length;i++){let k=find(i);if(!components.has(k))components.set(k,{w:new Set,r:H[i].length,c:-1});for(let v of H[i])components.get(k).w.add(v)}
 let G=[...components.values()].map(g=>({...g,w:[...g.w].sort(cmp)})),m=ids(n).map(()=>[]),adj=G.map(()=>[]);
 G.forEach((g,i)=>g.w.forEach(v=>m[v].push(i)));
 for(let a of m){if(a.length>2)return null;if(a.length===2){adj[a[0]].push(a[1]);adj[a[1]].push(a[0])}}
 for(let i=0;i<G.length;i++)if(G[i].c<0){G[i].c=0;let Q=[i];for(let j=0;j<Q.length;j++)for(let k of adj[Q[j]]){if(G[k].c<0){G[k].c=1-G[Q[j]].c;Q.push(k)}else if(G[k].c===G[Q[j]].c)return null}}
 return verifyGroups(n,H,G)?G:null
}
function root(n,G){let b=G.map(g=>g.r-1),c=G.map(g=>g.c),m=ids(n).map(()=>[]);G.forEach((g,i)=>g.w.forEach(v=>m[v].push(i)));let E=m.map(a=>{for(let side of [0,1])if(!a.some(i=>c[i]===side)){a.push(b.length);b.push(1);c.push(side)}return a.sort((i,j)=>c[i]-c[j])});return {b,c,E}}
function solve(n,G){
 let {b,c,E}=root(n,G),N=b.length+2,s=N-2,t=N-1,R=ids(N).map(()=>ids(N).map(()=>0));
 b.forEach((v,i)=>{if(c[i]===0)R[s][i]=v;else R[i][t]=v});for(let [i,j] of E)R[i][j]=1;
 let Q;for(;;){let p=ids(N).map(()=>-1);p[s]=s;Q=[s];for(let h=0;h<Q.length;h++)for(let j=0;j<N;j++)if(R[Q[h]][j]>0&&p[j]<0){p[j]=Q[h];Q.push(j)}if(p[t]<0)break;for(let j=t;j!==s;j=p[j]){R[p[j]][j]--;R[j][p[j]]++}}
 let keep=ids(n).filter(i=>R[E[i][0]][E[i][1]]===0);return {G,keep,cut:Q.filter(i=>i<b.length),lower:n-keep.length}
}
function verify(n,H,C){
 if(!C||!verifyGroups(n,H,C.G)||!Array.isArray(C.keep)||!Array.isArray(C.cut))return false;
 let {b,c,E}=root(n,C.G),K=new Set(C.keep),S=new Set(C.cut);
 if(K.size!==C.keep.length||S.size!==C.cut.length||[...K].some(i=>!Number.isInteger(i)||i<0||i>=n)||[...S].some(i=>!Number.isInteger(i)||i<0||i>=b.length))return false;
 let d=b.map(()=>0);for(let e of K)for(let v of E[e])d[v]++;
 let cut=b.reduce((a,v,i)=>a+((c[i]===0&&!S.has(i))||(c[i]===1&&S.has(i))?v:0),0)+E.filter(([i,j])=>S.has(i)&&!S.has(j)).length;
 return d.every((v,i)=>v<=b[i])&&cut===K.size&&C.lower===n-K.size&&H.every(e=>e.some(v=>!K.has(v)))
}
function brute(n,H){let best=n;let masks=H.map(e=>e.reduce((a,v)=>a|1<<v,0));for(let z=0;z<2**n;z++){if(masks.some(e=>(z&e)===0))continue;let k=0;for(let a=z;a;a&=a-1)k++;best=Math.min(best,k)}return best}
function independentProfile(n,H){ // exhaustive candidate group subsets, independent of pair connectivity
 let hs=new Set(H.map(key)),cand=[];for(let r=3;r<=n;r++)for(let w of choose(ids(n),r)) { // enumerate W below, using each possible W size separately
 for(let k=3;k<=w.length;k++){let rows=[...choose(w,k)].map(key);if(rows.every(e=>hs.has(e)))cand.push({w,r:k,rows})}}
 function rec(todo,G){if(!todo.size){let m=ids(n).map(()=>0);for(let g of G)for(let v of g.w)m[v]++;if(m.some(v=>v>2))return false;for(let bits=0;bits<2**G.length;bits++){if(G.every((g,i)=>G.every((h,j)=>i>=j||!g.w.some(v=>h.w.includes(v))||((bits>>i&1)!==(bits>>j&1)))))return true}return false}
 let e=todo.values().next().value;for(let g of cand)if(g.rows.includes(e)&&g.rows.every(x=>todo.has(x))&&G.every(h=>h.w.filter(v=>g.w.includes(v)).length<=1)){let next=new Set(todo);g.rows.forEach(x=>next.delete(x));if(rec(next,[...G,g]))return true}return false}
 return rec(hs,[])
}
const start=Date.now(), stats={raw:0,accepted:0,rejected:0,generated:0,uniqueGenerated:0,assignments:0,mutations:0,groupComparisons:0,sourceRows:0,discoveryMs:0,productionMs:0,verificationMs:0,referenceMs:0};
function test(n,H,expected){let t=Date.now(),G=discover(n,H);stats.discoveryMs+=Date.now()-t;A(!!G===expected,"profile");if(!G){stats.rejected++;return}stats.accepted++;stats.sourceRows+=H.length;t=Date.now();let C=solve(n,G);stats.productionMs+=Date.now()-t;t=Date.now();A(verify(n,H,C),"receipt");stats.verificationMs+=Date.now()-t;t=Date.now();A(brute(n,H)===C.lower,"brute optimum");stats.referenceMs+=Date.now()-t;stats.assignments+=2**n;
 for(let bad of [{...C,lower:C.lower+1},{...C,cut:[-1]},{...C,keep:[n]}]){A(!verify(n,H,bad),"mutation");stats.mutations++}
 if(H.length){A(!verify(n,H.slice(1),C),"missing source row");stats.mutations++}
}
let all=[...choose(ids(5),3)];for(let m=0;m<2**all.length;m++){let H=all.filter((_,i)=>m>>i&1),expected=independentProfile(5,H);stats.raw++;stats.groupComparisons++;test(5,H,expected)}
let seed=20270102,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};let seen=new Set;
for(let rep=0;rep<160;rep++){let E=ids(16).filter(()=>rand()%100<70).slice(0,12).map(i=>[i>>2,i%4]);let H=[],trueG=[];
 for(let side of [0,1])for(let j=0;j<4;j++){let w=ids(E.length).filter(i=>E[i][side]===j),r=3+(rand()>>>16)%2;if(w.length>=r){trueG.push({w,r,c:side});H.push(...choose(w,r))}}
 A(verifyGroups(E.length,H,trueG),"generated source");stats.generated++;let k=E.length+":"+H.map(key).sort().join(";");if(seen.has(k))continue;seen.add(k);stats.uniqueGenerated++;test(E.length,H,true)}
// Explicit adversarial controls: one missing triple from K4, odd intersection cycle, mixed arity.
let complete=[...choose(ids(4),3)],odd=[[0,1,2],[0,3,4],[1,3,5]],mixed=[[0,1,2],[2,3,4,5]];
A(discover(4,complete)&&!discover(4,complete.slice(1)),"incomplete group");
A(!discover(6,odd)&&discover(6,mixed),"odd cycle / mixed profile");
let malformed=[[0,1,2],[0,1,2]];A(!discover(3,malformed),"duplicate");
let q=16,st=ids(q),next=i=>Math.max(i-1,0),o=st.map(i=>i===0?0:1+((i*i+3*i)%7)),coarse=o.slice();coarse[1]=0;
let valid=(e,o)=>st.every(i=>st.every(j=>e[i]!==e[j]||(o[i]===o[j]&&e[next(i)]===e[next(j)]))),trace=(i,o)=>st.map(()=>{let z=o[i];i=next(i);return z}).join(",");
let path={q,pairs:0,valid:0,positive:0,traceDistinct:0,positiveDistinct:0};for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let e=st.slice();e[j]=i;path.pairs++;path.valid+=+valid(e,o);path.positive+=+valid(e,coarse);path.traceDistinct+=+(trace(i,o)!==trace(j,o));path.positiveDistinct+=+(trace(i,coarse)!==trace(j,coarse))}
A(valid(st,o)&&path.pairs===120&&path.valid===0&&path.positive===1&&path.traceDistinct===120&&path.positiveDistinct===119,"path");
return {status:"FINITE_PASS",stats,controls:{incompleteGroup:"REJECT",oddCycle:"REJECT",mixedArity:"ACCEPT",duplicate:"REJECT"},path,totalMs:Date.now()-start};
}
console.log(JSON.stringify(run(),null,2));
