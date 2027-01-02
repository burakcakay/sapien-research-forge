/* NX-01 P3 | 2027-01-01 | SYNTHETIC | parent 7c2854dc6079fbeb09545cdc9477f0c863f95bbd; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Typed partial binary F, static encoder to k labels, unrestricted suffix decoder, independent unit cell deletion. Delta from weighted_radius_conflict_cut: pack cell-disjoint local obstructions, including odd cycles, then apply its radius bound to residual source. For k=1 an opposite pair at a query forces >=1 deletion. For k=2 any odd simple conflict cycle forces >=1 deletion from its witness cells, even if cells repeat within a cycle: otherwise its vertices would be 2-colored. Across cuts supports must be disjoint, NOT necessarily queries or vertices; summing gives packing bound p. Removing support cells gives residual H; any feasible global deletion restricted to H is feasible there. Thus D >= p + L_radius(H), and max with full-source radius is safe. For k=1 greedy opposite matching within each query attains sum of minority counts, hence exact. For k=2 not complete in general; no general optimization or speed claim. Producer searches odd cycles naively, potentially exponential; n=3 uses exact doubled-radius search, n>3 uniform only. No novelty priority claim.
PB derivation for odd cycle length l: for each color add the two source mismatch inequalities d+Y-X>=0 and decoder at-most-one inequality, yielding d_i+d_j-X_i-X_j>=-1 for an edge. Sum cycle edges; a witness cell appears at most twice. Add nonnegativity of deletion bits until its coefficient is 2. Divide by 2 and round RHS up: D_support - sum_cycle X_color >= -(l-1)/2. Sum both colors and the per-vertex at-least-one encoder inequalities: 2D_support>=1; divide and round to D_support>=1. For k=1 pair edge plus row ALO gives D_support>=1. Sum disjoint cuts and nonnegativity for unused defined cells to get global packing inequality. Implemented restricted integer addition/exact division replay on three held-out examples; source axioms reconstructed in the script, not imported OPB bytes or external VeriPB proof. PB trace covers packing only; residual radius remains analytic. Checker not formally verified. No LRAT or historical OMEGA-006 claim. Reference Koops et al CP2025 DOI 10.4230/LIPIcs.CP.2025.21 and Dold et al CP2026 DOI 10.4230/LIPIcs.CP.2026.21 (external formal baseline not run).
Same-query two-triangle fixture: duplicate parent 3x3 partial rows, six states, three queries, k=2; all rows have a zero-distance twin, so every global radius weight must be zero. Two disjoint cell obstructions share all three queries and certify exact 2, showing query-disjointness is unnecessarily restrictive. C5 pair-specific query fixture yields exact 1 despite no triangle and global radius zero. Positive controls are exact independent encoder oracle; overclaim, cross-scope, duplicated support, deleted witness and modified PB RHS rejected. Exhaustive 3x3 ternary matrices compare k=1,2; same census as parent but new certificate family. Timing single V8 Date.now, coarse ms; producer/semantic checker/oracle costs recorded separately; PB replay time, RAM, energy, bit complexity, acquisition, physical copy and external equal-assurance costs NOT MEASURED. Full source scope is JSON, not authentication. Main and draft PR #27 read, open PRs checked, 228 changed paths compared, relevant predecessor scripts and program PDF excerpts read. Original OMEGA-006 and separate full evidence pack not obtained; no other agents invoked. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: sparse proof trace and independent source-to-OPB serialization + actual VeriPB/CakePB replay if permitted, then general-k obstruction packing or fractional cell capacity; no more width-only sweeps.
Executed V8 result: {"status":"FINITE_PASS","stats":{"matrices":19683,"contracts":39366,"tight":39366,"strictOverRadius":8982,"mutations":98313,"packingCuts":29508,"oracleEncoders":177147,"productionMs":10702,"verificationMs":878,"oracleMs":667},"held":[{"name":"parentTriangle","opt":3,"scans":1,"globalRadius":2,"packing":3,"combined":3,"receiptASCII":221,"pb":{"ok":true,"steps":7,"axioms":18,"traceASCII":517},"queryOverlap":false},{"name":"sameQueriesTwoTriangles","opt":2,"scans":64,"globalRadius":0,"packing":2,"combined":2,"receiptASCII":258,"pb":{"ok":true,"steps":25,"axioms":48,"traceASCII":3150},"queryOverlap":true},{"name":"oddCycle5","opt":1,"scans":32,"globalRadius":0,"packing":1,"combined":1,"receiptASCII":275,"pb":{"ok":true,"steps":17,"axioms":45,"traceASCII":2621},"queryOverlap":false}]}
*/
function run(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)}, range=n=>Array.from({length:n},(_,i)=>i), sum=a=>a.reduce((x,y)=>x+y,0), clone=x=>JSON.parse(JSON.stringify(x));
const stats={matrices:0,contracts:0,tight:0,strictOverRadius:0,mutations:0,packingCuts:0,oracleEncoders:0,productionMs:0,verificationMs:0,oracleMs:0};
const valid=(F,k)=>Array.isArray(F)&&F.length>=2&&Array.isArray(F[0])&&F[0].length>0&&F.every(r=>Array.isArray(r)&&r.length===F[0].length&&r.every(v=>v===null||v===0||v===1))&&(k===1||k===2)&&k<F.length;
const scope=(F,k)=>JSON.stringify(["NX01/cell-disjoint-odd-cycle/v1",F,k]);
function dist(F,i,j){return sum(F[i].map((v,s)=>+(v!==null&&F[j][s]!==null&&v!==F[j][s])))}
function radius(F,k){
 const n=F.length,m=F[0].length;let best=0,w=Array(n).fill(0);
 function score(v){return Math.ceil(sum(v.slice().sort((a,b)=>a-b).slice(0,n-k+1))/2)}
 if(n===3){for(let a=0;a<=2*m;a++)for(let b=0;b<=2*m;b++)for(let c=0;c<=2*m;c++){if(a+b>2*dist(F,0,1)||a+c>2*dist(F,0,2)||b+c>2*dist(F,1,2))continue;const v=[a,b,c],z=score(v);if(z>best){best=z;w=v}}}
 else {let h=Infinity;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)h=Math.min(h,dist(F,i,j));w.fill(h);best=score(w)}
 return {w,L:best}
}
function candidates(F,k){
 const n=F.length,m=F[0].length,edge=(i,j)=>range(m).find(s=>F[i][s]!==null&&F[j][s]!==null&&F[i][s]!==F[j][s]);
 if(k===1){for(let s=0;s<m;s++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(F[i][s]!==null&&F[j][s]!==null&&F[i][s]!==F[j][s])return {v:[i,j],q:[s]};return null}
 for(let len=3;len<=n;len+=2){let out=null;for(let start=0;start<n&&!out;start++){
   function dfs(v,q){if(out)return;if(v.length===len){const s=edge(v.at(-1),start);if(s!==undefined)out={v:v.slice(),q:[...q,s]};return}for(let j=start+1;j<n&&!out;j++)if(!v.includes(j)){const s=edge(v.at(-1),j);if(s!==undefined)dfs([...v,j],[...q,s])}}
   dfs([start],[])
 }if(out)return out}return null
}
function support(c,m){const a=new Set();for(let p=0;p<c.q.length;p++){a.add(c.v[p]*m+c.q[p]);a.add(c.v[(p+1)%c.v.length]*m+c.q[p])}return [...a]}
function produce(F,k){
 const H=clone(F),cuts=[],m=F[0].length;let c;
 while((c=candidates(H,k))!==null){cuts.push(c);for(const id of support(c,m))H[Math.floor(id/m)][id%m]=null}
 const residual=radius(H,k),global=radius(F,k);
 return {scope:scope(F,k),cuts,residual,global,L:Math.max(global.L,cuts.length+residual.L)}
}
function verify(F,k,P){
 if(!valid(F,k)||!P||P.scope!==scope(F,k)||!Array.isArray(P.cuts))return false;
 const n=F.length,m=F[0].length,H=clone(F),used=new Set();
 for(const c of P.cuts){
  if(!c||!Array.isArray(c.v)||!Array.isArray(c.q)||new Set(c.v).size!==c.v.length||!c.v.every(i=>Number.isInteger(i)&&i>=0&&i<n)||!c.q.every(s=>Number.isInteger(s)&&s>=0&&s<m))return false;
  if(k===1?(c.v.length!==2||c.q.length!==1):(c.v.length<3||c.v.length%2!==1||c.q.length!==c.v.length))return false;
  const local=new Set();
  for(let p=0;p<c.q.length;p++){const i=c.v[p],j=c.v[(p+1)%c.v.length],s=c.q[p];if(F[i][s]===null||F[j][s]===null||F[i][s]===F[j][s])return false;local.add(i*m+s);local.add(j*m+s)}
  for(const id of local){if(used.has(id))return false;used.add(id);H[Math.floor(id/m)][id%m]=null}
 }
 function checkR(G,R){if(!R||!Array.isArray(R.w)||R.w.length!==n||!R.w.every(w=>Number.isSafeInteger(w)&&w>=0&&w<=2*m))return false;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let h=0;for(let s=0;s<m;s++)if(G[i][s]!==null&&G[j][s]!==null&&G[i][s]!==G[j][s])h++;if(R.w[i]+R.w[j]>2*h)return false}return R.L===Math.ceil(sum(R.w.slice().sort((a,b)=>a-b).slice(0,n-k+1))/2)}
 return checkR(F,P.global)&&checkR(H,P.residual)&&P.L===Math.max(P.global.L,P.cuts.length+P.residual.L)
}
// Independent exact encoder oracle: optimize each decoder cell by enumerating both outputs.
function oracle(F,k){const n=F.length,m=F[0].length;let best=Infinity;for(let code=0;code<k**n;code++){let v=code,c=range(n).map(()=>{const a=v%k;v=Math.floor(v/k);return a}),z=0;for(let a=0;a<k;a++)for(let s=0;s<m;s++){let loss=[0,0];for(let i=0;i<n;i++)if(c[i]===a&&F[i][s]!==null)for(let b=0;b<2;b++)loss[b]+=+(F[i][s]!==b);z+=Math.min(...loss)}best=Math.min(best,z)}return [best,k**n]}
// Restricted integer PB calculus: constraints vector dot boolean >= rhs; add, exact coefficient division + ceil rhs.
function pb(F,k,P,mutate=false){
 const n=F.length,m=F[0].length,N=n*k+2*k*m+n*m,ix=(i,a)=>i*k+a,iy=(a,s,b)=>n*k+2*(a*m+s)+b,id=(i,s)=>n*k+2*k*m+i*m+s;
 const z=()=>Array(N).fill(0), row=(pairs,b)=>{const v=z();for(const [i,w] of pairs)v[i]+=w;return {v,b}}, eq=(a,b)=>a.b===b.b&&a.v.length===b.v.length&&a.v.every((x,i)=>x===b.v[i]);
 const base=[],X=[],Y=[],M=[],D=[];
 function put(r){base.push(r);return base.length-1}
 for(let i=0;i<n;i++){X[i]=put(row(range(k).map(a=>[ix(i,a),1]),1));M[i]=[];D[i]=[]}
 for(let a=0;a<k;a++){Y[a]=[];for(let s=0;s<m;s++)Y[a][s]=put(row([[iy(a,s,0),-1],[iy(a,s,1),-1]],-1))}
 for(let i=0;i<n;i++)for(let s=0;s<m;s++)if(F[i][s]!==null){D[i][s]=put(row([[id(i,s),1]],0));M[i][s]=range(k).map(a=>put(row([[id(i,s),1],[iy(a,s,F[i][s]),1],[ix(i,a),-1]],0)))}
 const proof=[],all=base.slice();
 function add(refs){const v=z();let b=0;for(const j of refs){const r=all[j];b+=r.b;for(let i=0;i<N;i++)v[i]+=r.v[i]}proof.push({refs:refs.slice(),d:1,v,b});all.push({v,b});return all.length-1}
 function div(j,d){const r=all[j];A(r.v.every(v=>v%d===0),"producer division");const v=r.v.map(v=>v/d),b=Math.ceil(r.b/d);proof.push({refs:[j],d,v,b});all.push({v,b});return all.length-1}
 let finalCuts=[];
 for(const c of P.cuts){const cells=support(c,m), per=[];
  for(let a=0;a<k;a++){
   const edges=[],count=new Map();
   for(let p=0;p<c.q.length;p++){const i=c.v[p],j=c.v[(p+1)%c.v.length],s=c.q[p];edges.push(add([M[i][s][a],M[j][s][a],Y[a][s]]));for(const v of [i*m+s,j*m+s])count.set(v,(count.get(v)||0)+1)}
   if(k===1)per.push(edges[0]);else{const refs=edges.slice();for(const h of cells)for(let r=count.get(h);r<2;r++)refs.push(D[Math.floor(h/m)][h%m]);per.push(div(add(refs),2))}
  }
  const g=add([...per,...c.v.map(i=>X[i])]);const t=k===1?g:div(g,2);const expected=row(cells.map(h=>[id(Math.floor(h/m),h%m),1]),1);A(eq(all[t],expected),"wrong local PB goal");finalCuts.push(t)
 }
 const used=new Set(P.cuts.flatMap(c=>support(c,m))),remaining=[];
 for(let i=0;i<n;i++)for(let s=0;s<m;s++)if(F[i][s]!==null&&!used.has(i*m+s))remaining.push(D[i][s]);
 const goal=add([...finalCuts,...remaining]),expected=row(range(n).flatMap(i=>range(m).filter(s=>F[i][s]!==null).map(s=>[id(i,s),1])),P.cuts.length);
 if(mutate)proof[proof.length-1].b++;
 // Independent replay from source-derived axioms. Only earlier references, exact division and integer ceiling.
 const checked=base.slice();
 for(const st of proof){if(!Number.isSafeInteger(st.d)||st.d<1||!st.refs.length||!st.refs.every(j=>Number.isInteger(j)&&j>=0&&j<checked.length))return {ok:false,steps:proof.length};const coeff=Array.from({length:N},(_,i)=>sum(st.refs.map(j=>checked[j].v[i]))),rhs=sum(st.refs.map(j=>checked[j].b));if(coeff.some(x=>x%st.d)||!eq({v:coeff.map(x=>x/st.d),b:Math.ceil(rhs/st.d)},st))return {ok:false,steps:proof.length};checked.push({v:st.v,b:st.b})}
 return {ok:eq(checked[goal],expected),steps:proof.length,axioms:base.length,traceASCII:JSON.stringify(proof).length}
}
for(let code=0;code<3**9;code++){
 let v=code,F=range(3).map(()=>range(3).map(()=>{const a=[null,0,1][v%3];v=Math.floor(v/3);return a}));stats.matrices++;
 for(const k of [1,2]){stats.contracts++;let t=Date.now(),P=produce(F,k);stats.productionMs+=Date.now()-t;t=Date.now();
  A(verify(F,k,P),"receipt");A(!verify(F,k,{...P,L:P.L+1}),"overclaim");A(!verify(F,k,{...P,scope:scope(F,3-k)}),"scope");stats.mutations+=2;if(P.cuts.length){A(!verify(F,k,{...P,cuts:[...P.cuts,P.cuts[0]]}),"duplicate cells");stats.mutations++}
  stats.verificationMs+=Date.now()-t;t=Date.now();const [opt,scans]=oracle(F,k);stats.oracleMs+=Date.now()-t;stats.oracleEncoders+=scans;
  A(P.L<=opt,"unsound");if(P.L===opt)stats.tight++;if(P.L>P.global.L)stats.strictOverRadius++;stats.packingCuts+=P.cuts.length;if(k===1)A(P.L===opt,"k=1 must exact")
 }
}
const T=[[0,0,null],[1,null,0],[null,1,1]],twins=[...T,...T],C5=range(5).map(i=>range(5).map(s=>i===s?0:i===(s+1)%5?1:null));
const held=[];
for(const [name,F,k,want,wantPack] of [["parentTriangle",T,1,3,3],["sameQueriesTwoTriangles",twins,2,2,2],["oddCycle5",C5,2,1,1]]){
 const P=produce(F,k),[opt,scans]=oracle(F,k);A(verify(F,k,P)&&P.L===want&&opt===want&&P.cuts.length===wantPack,"held");const Q=pb(F,k,P);A(Q.ok&&!pb(F,k,P,true).ok,"PB replay / mutation");const H=clone(F);const h=support(P.cuts[0],F[0].length)[0];H[Math.floor(h/F[0].length)][h%F[0].length]=null;A(!verify(H,k,P),"source mutation");const C=clone(P);C.scope=scope(H,k);A(!verify(H,k,C),"changed conflict");stats.mutations+=3;held.push({name,opt,scans,globalRadius:P.global.L,packing:P.cuts.length,combined:P.L,receiptASCII:JSON.stringify(P).length,pb:Q,queryOverlap:P.cuts.length>1&&P.cuts[0].q.some(s=>P.cuts[1].q.includes(s))})
}
return {status:"FINITE_PASS",stats,held}
}
console.log(JSON.stringify(run(),null,2));
