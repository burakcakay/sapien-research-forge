/* NX-01 P3 | 2026-12-31 | SYNTHETIC | parent c094d1576f84bac762fad1f385906f27ef57e519; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Typed F:X×Q partial -> [q], unit independently deletable rows, deterministic encoder at most k labels, unconstrained decoder per query, q=4 in checker. Let T=product of observed alphabets (dummy 0 for empty column), P=|T|. Any decoder outside T can be projected into T without increasing any source mismatch. Duplicate centers may be removed, and selected centers padded to min(k,P) without increasing loss. Exact optimum is min over center subsets S of size min(k,P) of sum_x min_{t in S} d(x,t) (Hamming mismatch on defined entries). This is a query-sufficient optimization representation, not source reconstruction.
PB encoding: z_t selects center, sum z=min(k,P); for each source x and r=0..d_x-1 where d_x is number of defined entries, u_xr + sum_{t:d(x,t)<=r} z_t >=1. Minimize sum u. For fixed z, u forced exactly at thresholds below nearest distance, and can be zero otherwise. Thus both directions preserve optimal value; encoder recovered by nearest-center assignment, decoder by chosen centers. P can be exponential in Q; variables P+D, inequalities D+2, at most O(PD) coefficient entries (D=defined rows); no universal polynomial reduction size or speedup claim. Alternative polynomial-size assignment/decoder PB encoding is a relevant baseline. The verifier checks canonical ordered OPB text against independent typed reconstruction, feasible upper witness, and lower via all exact-cardinality z subsets, not a VeriPB/CakePB proof. No external checker or formal proof. Checker bounded P<=20; producer only used on fixture.
Fixture F=[000,001,110,10?,?02] (query order fixed, ? undefined), q=4. K4 on states 0..3: every pair conflicts, so width 3 impossible. States 3,4 compatible, so width 4 sufficient. Delete (state 1, query 2) zero-based; then states 0,1 and states 3,4 can share classes, state 2 separate. Thus exact radius to width 3 is 1. New fixture, not historical OMEGA-006 or prior parity witness. Independent encoder enumeration plus PB threshold certificate for k=2,3,4 and control k=3. No agent execution. Reference Koops et al CP2025 DOI 10.4230/LIPIcs.CP.2025.21 (proof logging with VeriPB/CakePB; not run); no discovery priority.
Read main README/registry, 14 open PRs, 225 changed paths in #27, five related PR path lists, parent script, research-program excerpts, archived G0 records. No new original OMEGA-006 packet link; historical replay not claimed. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. Date.now single V8 execution, coarse ms. Peak RAM, energy, bit complexity, dependency acquisition, physical copy and equal-assurance external proof cost NOT MEASURED.
NEXT: compare this threshold formulation to polynomial assignment-decoder PB and actual independent proof-logged solver on held-out source when available; no repeated width fixture. Executed result: {"status":"FINITE_PASS","out":[{"k":2,"control":false,"centers":12,"variables":25,"constraints":15,"subsets":66,"receiptASCII":217,"opbASCII":910,"min":3,"yes":0,"scanned":32},{"k":3,"control":false,"centers":12,"variables":25,"constraints":15,"subsets":220,"receiptASCII":525,"opbASCII":910,"min":1,"yes":0,"scanned":243},{"k":4,"control":false,"centers":12,"variables":25,"constraints":15,"subsets":495,"receiptASCII":1075,"opbASCII":910,"min":0,"yes":24,"scanned":1024},{"k":3,"control":true,"centers":8,"variables":20,"constraints":14,"subsets":56,"receiptASCII":187,"opbASCII":688,"min":0,"yes":6,"scanned":243}],"mutations":24,"buildMs":13,"verifyMs":35,"bruteMs":41}
*/
function run(){
"use strict";
const assert=(x,m)=>{if(!x)throw Error(m)}, copy=x=>JSON.parse(JSON.stringify(x)), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const F=[[0,0,0],[0,0,1],[1,1,0],[1,0,null],[null,0,2]], H=copy(F); H[1][2]=null;
const q=4;
function valid(F,k){return Number.isInteger(k)&&k>=1&&Array.isArray(F)&&F.length>0&&F[0].length>0&&F.every(r=>r.length===F[0].length&&r.every(v=>v===null||Number.isInteger(v)&&v>=0&&v<q))}
function symbols(F){return F[0].map((_,j)=>{const a=[...new Set(F.map(r=>r[j]).filter(v=>v!==null))].sort((a,b)=>a-b);return a.length?a:[0]})}
function build(F,k){
assert(valid(F,k),"type");let centers=[[]];for(const a of symbols(F))centers=centers.flatMap(c=>a.map(y=>[...c,y]));
const P=centers.length, cap=Math.min(k,P), rows=[],pen=[],dist=F.map(r=>centers.map(c=>r.reduce((s,y,j)=>s+(y!==null&&y!==c[j]),0)));
const ids=Array.from({length:P},(_,i)=>i+1);rows.push([ids.map(i=>[i,1]),cap],[ids.map(i=>[i,-1]),-cap]);
let V=P;for(let i=0;i<F.length;i++)for(let r=0;r<F[i].filter(y=>y!==null).length;r++){const u=++V;pen.push(u);rows.push([[...ids.filter(j=>dist[i][j-1]<=r).map(j=>[j,1]),[u,1]],1])}
return {P,V,cap,rows,pen,centers};
}
function opb(M){const sum=t=>t.map(([i,a])=>`${a>0?"+":""}${a} x${i}`).join(" ");return `* #variable= ${M.V} #constraint= ${M.rows.length}\nmin: ${sum(M.pen.map(i=>[i,1]))} ;\n${M.rows.map(([t,b])=>`${sum(t)} >= ${b} ;`).join("\n")}\n`}
// Independent source binding: reconstruct product by recursive traversal, and row supports by direct per-coordinate mismatch counts.
function bind(F,k,s){
if(!valid(F,k)||typeof s!=="string")return null;
const choices=[];for(let j=0;j<F[0].length;j++){const a=[];for(let y=0;y<q;y++)if(F.some(r=>r[j]===y))a.push(y);choices.push(a.length?a:[0])}
const C=[];function rec(a){if(a.length===choices.length){C.push(a);return}for(const y of choices[a.length])rec(a.concat(y))}rec([]);
const P=C.length,cap=Math.min(k,P);let V=P,rows=[],pen=[];
const line=(t,b)=>[t,b];rows.push(line(C.map((_,i)=>[i+1,1]),cap),line(C.map((_,i)=>[i+1,-1]),-cap));
for(const a of F){let d=0;for(const y of a)if(y!==null)d++;for(let r=0;r<d;r++){const t=[];for(let j=0;j<P;j++){let same=0;for(let s=0;s<a.length;s++)if(a[s]!==null&&a[s]===C[j][s])same++;if(d-same<=r)t.push([j+1,1])}pen.push(++V);t.push([V,1]);rows.push(line(t,1))}}
const parts=s.split("\n");if(parts.pop()!==""||parts.shift()!==`* #variable= ${V} #constraint= ${rows.length}`)return null;
const expectedObj="min: "+pen.map(i=>`+1 x${i}`).join(" ")+" ;";if(parts.shift()!==expectedObj||parts.length!==rows.length)return null;
for(let j=0;j<rows.length;j++){const [t,b]=rows[j];const match=parts[j].match(/^(.*?) >= (-?\d+) ;$/);if(!match||Number(match[2])!==b)return null;const parsed=match[1].split(" ");if(parsed.length!==2*t.length)return null;for(let z=0;z<t.length;z++)if(parsed[z*2]!== (t[z][1]>0?"+1":"-1")||parsed[z*2+1]!==`x${t[z][0]}`)return null}
return {P,V,cap,rows,pen};
}
function subsets(P,k,fn){function rec(a,j){if(a.length===k){fn(a);return}for(let i=j;i<=P-(k-a.length)+1;i++)rec(a.concat(i),i+1)}rec([],1)}
function produce(F,k){const M=build(F,k),source=opb(M),costs=[];let best=Infinity,pick=null;subsets(M.P,M.cap,S=>{let cost=0;for(const a of F){let d=Infinity;for(const j of S){let v=0;for(let r=0;r<a.length;r++)if(a[r]!==null&&a[r]!==M.centers[j-1][r])v++;d=Math.min(d,v)}cost+=d}costs.push(cost);if(cost<best){best=cost;pick=S}});
const assignment=Array(M.V+1).fill(0);for(const j of pick)assignment[j]=1;for(const [t] of M.rows.slice(2)){if(!t.slice(0,-1).some(([i])=>assignment[i]))assignment[t.at(-1)[0]]=1}
return {source,receipt:{best,costs,assignment:assignment.slice(1)},P:M.P,V:M.V,rows:M.rows.length}}
function verify(F,k,P){
try{const M=bind(F,k,P.source),R=P.receipt;if(!M||!R||!Number.isInteger(R.best)||R.best<0||!Array.isArray(R.costs)||!Array.isArray(R.assignment)||R.assignment.length!==M.V||R.assignment.some(x=>x!==0&&x!==1))return false;
const x=[0,...R.assignment];for(const [t,b] of M.rows)if(t.reduce((v,[i,a])=>v+a*x[i],0)<b)return false;if(M.pen.reduce((s,i)=>s+x[i],0)!==R.best)return false;
let idx=0,ok=true;
// Independent subset census via bit masks (bounded checker; fail closed on larger products).
if(M.P>20)return false;
for(let mask=0;mask<2**M.P;mask++){let pop=0;for(let i=0;i<M.P;i++)pop+=(mask>>i)&1;if(pop!==M.cap)continue;
// Certificate costs are indexed lexicographically; use map of mask below rather than numeric-mask order.
}
const order=[];for(let mask=0;mask<2**M.P;mask++){const S=[];for(let i=0;i<M.P;i++)if((mask>>i)&1)S.push(i+1);if(S.length===M.cap)order.push(S)}
order.sort((a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0});
for(const S of order){const forced=M.rows.slice(2).reduce((s,[t])=>s+(!t.slice(0,-1).some(([i])=>S.includes(i))?1:0),0);if(R.costs[idx++]!==forced||forced<R.best)ok=false}
return ok&&idx===R.costs.length;
}catch{return false}}
function brute(F,k){let min=Infinity,yes=0,scanned=0;const c=Array(F.length).fill(0);function rec(i){if(i<F.length){for(let a=0;a<k;a++){c[i]=a;rec(i+1)}return}scanned++;let loss=0;for(let a=0;a<k;a++)for(let j=0;j<F[0].length;j++){let best=Infinity;for(let y=0;y<q;y++){let cost=0;for(let i=0;i<F.length;i++)if(c[i]===a&&F[i][j]!==null&&F[i][j]!==y)cost++;best=Math.min(best,cost)}loss+=best}min=Math.min(min,loss);if(!loss)yes++}rec(0);return {min,yes,scanned}}
const cases=[[F,2],[F,3],[F,4],[H,3]],out=[];let mutations=0,buildMs=0,verifyMs=0,bruteMs=0;
for(const [f,k] of cases){let t=Date.now();const P=produce(f,k);buildMs+=Date.now()-t;t=Date.now();assert(verify(f,k,P),"valid");verifyMs+=Date.now()-t;t=Date.now();const B=brute(f,k);bruteMs+=Date.now()-t;assert(B.min===P.receipt.best,"optimum");for(const kind of ["bound","missing","order","cost","witness","claim"]){const M=copy(P);let other=f;if(kind==="bound")M.source=M.source.replace(" >= "+Math.min(k,P.P)+" ;"," >= 0 ;");if(kind==="missing")M.source=M.source.replace(/\+1 x1 /,"");if(kind==="order"){const L=M.source.split("\n");[L[4],L[5]]=[L[5],L[4]];M.source=L.join("\n")}if(kind==="cost")M.receipt.costs[0]++;if(kind==="witness")M.receipt.assignment[0]=2;if(kind==="claim"){other=copy(f);other[0][0]=3}assert(!verify(other,k,M),"mutation "+kind);mutations++}
out.push({k,control:f===H,centers:P.P,variables:P.V,constraints:P.rows,subsets:P.receipt.costs.length,receiptASCII:JSON.stringify(P.receipt).length,opbASCII:P.source.length,...B})}
assert(out[1].min===1&&out[1].yes===0&&out[2].min===0&&out[3].min===0&&out[3].yes>0,"q-1 expectations");
return {status:"FINITE_PASS",out,mutations,buildMs,verifyMs,bruteMs};
}
console.log(JSON.stringify(run(),null,2));
