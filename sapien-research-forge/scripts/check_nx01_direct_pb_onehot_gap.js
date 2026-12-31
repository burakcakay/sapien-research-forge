/* NX-01 P3 | 2026-12-31 | SYNTHETIC | parent b3649f25388da164bc256cdc349cfd7d438f4c2a; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
Held-out typed two-edge directed path: root --a in Z_5--> state a --s in Z_5--> terminal output [a=s]. Static encoder at cut; query-sufficient only, no source reconstruction claim. Unit independently deletable observations, deterministic encoder, unrestricted query decoder, at most k labels. Binary output, q-valued input/state. Source F=identity matrix. Direct PB: X_ia,Y_asv one-hot, d_is + Y_as,F(i,s) - X_ia >= 0 for all defined cells and labels; minimize sum d. Any integral assignment defines encoder/decoder; mismatching cell forces d=1; any encoder/decoder extends with exact mismatch bits. Thus optimum preserved both directions. For general alphabets with n states,m queries,D defined cells, A=sum of per-query alphabet sizes (use nonempty alphabets), variables nk+kA+D, inequalities 2(n+km)+kD, coefficient occurrences 2nk+2kA+3kD. These counts assume two inequalities per equality. No exponential product enumeration needed for formulation; solving not guaranteed polynomial. For full binary one-hot n=m and 1<=k<n, every cluster of size t>=2 costs exactly t (coordinate-wise majority, including ties at t=2); singleton cost zero. At least n-k+1 states must be in nonsingleton clusters, attainable by one large cluster and k-1 singletons. Therefore optimum n-k+1; k>=n gives zero. Deleting cell (0,0) leaves pair 0,1 differing only in column 1, so width n-1 has optimum one; deleting (0,1) additionally yields zero. Any other pair remains conflicting after first deletion. LP relaxation counterexample: for k>=2 set X=1/k, Y=1/2, d=0. Feasible, objective 0 even for positive integral optimum; unbounded additive gap for fixed k=2 and n increasing. No LP-only optimality certificate. Threshold formulation from parent: binary full matrix P=2^m, P+D variables, D+2 inequalities, 2P+D+n*m*P/2 coefficient occurrences. Direct model may have more rows and variables at small scale; asymptotic size separation only. For n=m=12,k=11: direct 540 vars,1872 rows,5544 occurrences; threshold 4240 vars,146 rows,303248 occurrences.
Independent center census and per-encoder majority PB witness checking; independent arithmetic index OPB binding; 3 binding mutations and 1 infeasible witness per profile. Not formal checker/VeriPB/CakePB, no historical OMEGA-006 replay, no agent execution. Reference Koops et al CP2025 DOI 10.4230/LIPIcs.CP.2025.21 (RoundingSat/Sat4j proof logging, not run). No academic novelty claim. Main README/registry, 14 open PRs, 226 changed paths #27, related PRs 21/22/23/24/26, parent script, historical d010c086 qary script/result and program/G0 records read; original packet still absent. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. Single V8 Date.now; RAM, energy, bit complexity, physical copy, dependency acquisition, actual solver and external proof costs NOT MEASURED. NEXT: derive independently checkable PB lower-bound cuts from source cluster conflict geometry; benchmark proof-logged solver if available. Raw execution: {"status":"FINITE_PASS","out":[{"k":2,"defined":25,"optimum":4,"zeroEncoders":0,"encoders":32,"centerSubsets":496,"direct":{"variables":55,"inequalities":80,"coeff":210,"opbASCII":2196},"center":{"variables":57,"inequalities":27,"coeff":489},"lpValue":0},{"k":4,"defined":25,"optimum":2,"zeroEncoders":0,"encoders":1024,"centerSubsets":35960,"direct":{"variables":85,"inequalities":150,"coeff":420,"opbASCII":4167},"center":{"variables":57,"inequalities":27,"coeff":489},"lpValue":0},{"k":5,"defined":25,"optimum":0,"zeroEncoders":120,"encoders":3125,"centerSubsets":201376,"direct":{"variables":100,"inequalities":185,"coeff":525,"opbASCII":5159},"center":{"variables":57,"inequalities":27,"coeff":489},"lpValue":0},{"k":4,"defined":24,"optimum":1,"zeroEncoders":0,"encoders":1024,"centerSubsets":35960,"direct":{"variables":84,"inequalities":146,"coeff":408,"opbASCII":4052},"center":{"variables":56,"inequalities":26,"coeff":472},"lpValue":0},{"k":4,"defined":23,"optimum":0,"zeroEncoders":24,"encoders":1024,"centerSubsets":35960,"direct":{"variables":83,"inequalities":142,"coeff":396,"opbASCII":3937},"center":{"variables":55,"inequalities":25,"coeff":455},"lpValue":0}],"mutations":20,"buildMs":2,"bindMs":2,"dirMs":690,"centerMs":673}
*/
function run(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)}, clone=x=>JSON.parse(JSON.stringify(x));
const F=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>+(i===j)));
function build(f,k){
 const n=f.length,m=f[0].length; A(k>=1&&Number.isInteger(k)&&f.every(r=>r.length===m&&r.every(v=>v===null||v===0||v===1)),"type");
 let V=0,rows=[],pen=[];
 const X=Array.from({length:n},()=>Array.from({length:k},()=>++V));
 const Y=Array.from({length:k},()=>Array.from({length:m},()=>[++V,++V]));
 function one(ids){rows.push([ids.map(i=>[i,1]),1],[ids.map(i=>[i,-1]),-1])}
 X.forEach(one); Y.forEach(a=>a.forEach(one));
 const D=f.map((r,i)=>r.map((v,j)=>{if(v===null)return 0;const d=++V;pen.push(d);for(let a=0;a<k;a++)rows.push([[[d,1],[Y[a][j][v],1],[X[i][a],-1]],0]);return d}));
 return {V,rows,pen,X,Y,D};
}
function serialize(M){const sum=t=>t.map(([i,a])=>`${a>0?"+":""}${a} x${i}`).join(" ");return `* #variable= ${M.V} #constraint= ${M.rows.length}\nmin: ${sum(M.pen.map(i=>[i,1]))} ;\n${M.rows.map(([t,b])=>`${sum(t)} >= ${b} ;`).join("\n")}\n`}
// Independent source-to-OPB binding: arithmetic indices, exact ordered line comparison.
function bind(f,k,s){
 const n=f.length,m=f[0].length, B=n*k+2*k*m, ix=(i,a)=>1+i*k+a, iy=(a,j,v)=>1+n*k+2*(a*m+j)+v;
 let d=B, rs=[],ds=[];const l=(t,b)=>`${t.map(([i,z])=>(z===1?"+1":"-1")+" x"+i).join(" ")} >= ${b} ;`;
 const one=ids=>{rs.push(l(ids.map(i=>[i,1]),1));rs.push(l(ids.map(i=>[i,-1]),-1))};
 for(let i=0;i<n;i++)one(Array.from({length:k},(_,a)=>ix(i,a)));
 for(let a=0;a<k;a++)for(let j=0;j<m;j++)one([iy(a,j,0),iy(a,j,1)]);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(f[i][j]!==null){ds.push(++d);for(let a=0;a<k;a++)rs.push(l([[d,1],[iy(a,j,f[i][j]),1],[ix(i,a),-1]],0))}
 return s===`* #variable= ${d} #constraint= ${rs.length}\nmin: ${ds.map(i=>"+1 x"+i).join(" ")} ;\n${rs.join("\n")}\n`;
}
function feasible(M,z){return M.rows.every(([t,b])=>t.reduce((s,[i,a])=>s+a*z[i],0)>=b-1e-9)}
function obj(M,z){return M.pen.reduce((s,i)=>s+z[i],0)}
// For each encoder, choose decoder by direct majority, materialize every PB bit, and check all rows.
function direct(f,k,M){const n=f.length,m=f[0].length,c=Array(n).fill(0);let best=Infinity,scanned=0,zero=0,witness;
 function rec(i){if(i<n){for(let a=0;a<k;a++){c[i]=a;rec(i+1)}return}scanned++;
 const z=Array(M.V+1).fill(0); for(let i=0;i<n;i++)z[M.X[i][c[i]]]=1;
 const t=Array.from({length:k},()=>Array(m).fill(0));
 for(let a=0;a<k;a++)for(let j=0;j<m;j++){let ones=0,zeros=0;for(let i=0;i<n;i++)if(c[i]===a){ones+=f[i][j]===1;zeros+=f[i][j]===0}t[a][j]=+(ones>zeros);z[M.Y[a][j][t[a][j]]]=1}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(M.D[i][j])z[M.D[i][j]]=+(f[i][j]!==t[c[i]][j]);
 A(feasible(M,z),"PB witness");const cost=obj(M,z);if(!cost)zero++;if(cost<best){best=cost;witness=z}}
 rec(0);return {best,scanned,zero,witness};
}
// Independent center formulation: enumerate all binary decoder word subsets of size k, minimizing observed Hamming cost.
function centers(f,k){const m=f[0].length,P=2**m;const d=f.map(r=>Array.from({length:P},(_,t)=>r.reduce((s,v,j)=>s+ +(v!==null&&v!==((t>>j)&1)),0)));
 let best=Infinity,scanned=0;const pick=[];function rec(i){if(pick.length===k){scanned++;let v=0;for(const row of d){let b=m;for(const t of pick)b=Math.min(b,row[t]);v+=b}best=Math.min(best,v);return}for(let t=i;t<=P-(k-pick.length);t++){pick.push(t);rec(t+1);pick.pop()}}rec(0);
 const D=f.flat().filter(x=>x!==null).length;let coeff=2*P+D;for(let i=0;i<f.length;i++){const h=f[i].filter(x=>x!==null).length;for(let r=0;r<h;r++)for(const z of d[i])coeff+= +(z<=r)}
 return {best,scanned,variables:P+D,inequalities:D+2,coeff};
}
const H=clone(F);H[0][0]=null;const J=clone(H);J[0][1]=null;
const cases=[[F,2,4],[F,4,2],[F,5,0],[H,4,1],[J,4,0]];
let out=[],mutations=0,buildMs=0,dirMs=0,centerMs=0,bindMs=0;
for(const [f,k,want] of cases){
 let t=Date.now();const M=build(f,k),s=serialize(M);buildMs+=Date.now()-t;
 t=Date.now();A(bind(f,k,s),"binding");const lines=s.split("\n");const swapped=lines.slice();[swapped[2],swapped[3]]=[swapped[3],swapped[2]];
 const bad=clone(f);bad[1][1]=0;
 for(const [ff,ss] of [[f,swapped.join("\n")],[f,lines.slice(0,-2).join("\n")+"\n"],[bad,s]]){A(!bind(ff,k,ss),"binding mutation");mutations++}bindMs+=Date.now()-t;
 t=Date.now();const B=direct(f,k,M);dirMs+=Date.now()-t;
 t=Date.now();const C=centers(f,k);centerMs+=Date.now()-t;
 A(B.best===want&&C.best===want,"optimum");
 const z=Array(M.V+1).fill(0);for(const x of M.X)for(const i of x)z[i]=1/k;for(const a of M.Y)for(const y of a)for(const i of y)z[i]=.5;
 A(feasible(M,z)&&obj(M,z)===0,"fractional gap");
 const b=B.witness.slice();b[M.X[0][0]]=2;A(!feasible(M,b),"bad witness");mutations++;
 out.push({k,defined:M.pen.length,optimum:want,zeroEncoders:B.zero,encoders:B.scanned,centerSubsets:C.scanned,direct:{variables:M.V,inequalities:M.rows.length,coeff:M.rows.reduce((s,[t])=>s+t.length,0),opbASCII:s.length},center:{variables:C.variables,inequalities:C.inequalities,coeff:C.coeff},lpValue:0});
}
A(out[1].zeroEncoders===0&&out[2].zeroEncoders===120&&out[3].zeroEncoders===0&&out[4].zeroEncoders===24,"width controls");
return {status:"FINITE_PASS",out,mutations,buildMs,bindMs,dirMs,centerMs};
}
console.log(JSON.stringify(run(),null,2));
