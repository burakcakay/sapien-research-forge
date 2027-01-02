/* NX-01 P3 | 2027-01-01 | SYNTHETIC | parent cfb06f431cd27f9f5adbaad40463fa3ba0d41f97; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Delta: rational cell-capacity combination of source-checked obstructions. For a fixed partial binary source F, static encoder of width 2, unrestricted deterministic decoder, unit deletion cost, any odd cycle witnessed by conflicting source cells requires at least one deletion within its support. More generally any sound local inequality sum_{c in S_j} d_c >= b_j, d_c in {0,1}, admits nonnegative integer multipliers a_j with positive common denominator D and sum_{j:c in S_j} a_j <= D. Multiply and add local inequalities, add nonnegativity with residual coefficients D-load(c), then divide by D and round RHS up: global cost >= ceil(sum_j a_j*b_j / D). This is classical fractional hypergraph packing / cutting planes; no priority claim. Here b_j=1, triangles only, source rechecked independently, integer capacities checked with BigInt; no imported OPB or external formal checker. Scope JSON is exact external-source matching, not authentication.
For an arbitrary simple graph G, one query per edge contains a 0 at one endpoint and 1 at the other, elsewhere undefined. For any width-2 encoder, exactly one of these cells must be removed for every monochromatic edge, none for crossing edges. Thus D_2=|E|-MaxCut(G). On K_n every triangle weight 1/(n-2) saturates each edge's two private cells. Any fractional packing of arbitrary odd cycles (unit RHS) has value <= |E|/3 since each cycle needs at least 3 edges and each edge has capacity 1. Therefore ceil(|E|/3) is the best rounded fractional odd-cycle-only certificate on K_n, while exact D_2=|E|-floor(n^2/4). On K5 it is 4 vs maximum disjoint odd-cycle packing 2 (three triangles would leave exactly one edge, contradicting even degrees of their disjoint union). Parent n>3 uniform radius bound gives 2 and residual uniform radius zero after any packing; hence previous combined scheme at most 2. K6 gives 5 vs optimum 6, proving limitations even with all odd cycles. Asymptotic ratio of unrounded bounds to optimum tends to 2/3. Clique-density local cut b_j=choose(r,2)-floor(r^2/4) is an analytic repair on this graph family, not implemented. General fractional producer need not optimize; uniform triangle weights are used here, combine with disjoint packing via max only. No claim for arbitrary matrices of exact optimization or general speedup.
Tests: all 1024 labeled simple graphs n=5 plus complete graphs n=3..8 (K5 repeated as held-out control, 1029 distinct matrices). Independent exact semantic decoder oracle enumerates encoders; disjoint reference enumerates all simple odd cycles for n<=6. All measured times are one coarse Date.now JS run; receiver includes mutation checks; disjoint timings exclude larger profiles; no acquisition, peak RAM, bit complexity, energy, physical copy, dependency or equal-assurance optimized solver measurements. Receipt ASCII includes full source. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. Original OMEGA-006 and full separate evidence package unavailable; no historical LRAT or actual Corsa/Olivia invocation. Main and branch compared (182 commits ahead), open PR list read, PR24 and parent odd-cycle/paid-erasure/width records inspected, research-program PDF excerpts read. Sources: Barahona & Mahjoub (1986), On the cut polytope, Mathematical Programming 36:157-173; Koops et al. CP2025 doi:10.4230/LIPIcs.CP.2025.21. NEXT: clique-density PB cuts plus exact source-bound OPB serialization and independent checker, then held-out capacity beyond pair-private queries. No merge.
Executed output: {"status":"FINITE_PASS","stats":{"graphs":1030,"encoderChecks":33272,"valid":1030,"mutations":5016,"strictOverDisjoint":39,"strictOverParentUniform":38,"tight":1027,"producerMs":18,"receiverMs":43,"oracleMs":112,"disjointMs":45},"held":[{"n":3,"edges":3,"triangles":1,"D":1,"fractional":1,"disjoint":1,"parentUniform":1,"opt":1,"receiptASCII":132},{"n":4,"edges":6,"triangles":4,"D":2,"fractional":2,"disjoint":1,"parentUniform":2,"opt":2,"receiptASCII":287},{"n":5,"edges":10,"triangles":10,"D":3,"fractional":4,"disjoint":2,"parentUniform":2,"opt":4,"receiptASCII":587},{"n":6,"edges":15,"triangles":20,"D":4,"fractional":5,"disjoint":4,"parentUniform":3,"opt":6,"receiptASCII":1099},{"n":7,"edges":21,"triangles":35,"D":5,"fractional":7,"disjoint":null,"parentUniform":3,"opt":9,"receiptASCII":1865},{"n":8,"edges":28,"triangles":56,"D":6,"fractional":10,"disjoint":null,"parentUniform":4,"opt":12,"receiptASCII":2936}]}
*/
console.log(JSON.stringify((function experiment(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)}, range=n=>Array.from({length:n},(_,i)=>i), copy=x=>JSON.parse(JSON.stringify(x));
const stats={graphs:0,encoderChecks:0,valid:0,mutations:0,strictOverDisjoint:0,strictOverParentUniform:0,tight:0,producerMs:0,receiverMs:0,oracleMs:0,disjointMs:0};
function matrix(n,E){return range(n).map(i=>E.map(([a,b])=>i===a?0:i===b?1:null))}
function scope(F){return JSON.stringify(["NX01/fractional-triangle/v1",2,F])}
function produce(F,E){
 const n=F.length, idx=new Map(E.map(([i,j],s)=>[i+":"+j,s])), T=[],load=Array(E.length).fill(0);
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let h=j+1;h<n;h++){const q=[idx.get(i+":"+j),idx.get(j+":"+h),idx.get(i+":"+h)];if(q.every(x=>x!==undefined)){T.push({v:[i,j,h],q,a:1});for(const s of q)load[s]++}}
 const D=Math.max(1,...load);return {scope:scope(F),D,T,L:Math.ceil(T.length/D)}
}
function verify(F,P){
 if(!Array.isArray(F)||F.length<3||!Array.isArray(F[0])||!F.every(r=>Array.isArray(r)&&r.length===F[0].length&&r.every(x=>x===null||x===0||x===1))||!P||P.scope!==scope(F)||!Number.isSafeInteger(P.D)||P.D<=0||!Number.isSafeInteger(P.L)||P.L<0||!Array.isArray(P.T))return false;
 const n=F.length,m=F[0].length,D=BigInt(P.D),loads=new Map();let s=0n;
 for(const t of P.T){
  if(!t||!Array.isArray(t.v)||!Array.isArray(t.q)||t.v.length!==3||t.q.length!==3||new Set(t.v).size!==3||!t.v.every(i=>Number.isSafeInteger(i)&&i>=0&&i<n)||!t.q.every(j=>Number.isSafeInteger(j)&&j>=0&&j<m)||!Number.isSafeInteger(t.a)||t.a<=0)return false;
  const cells=new Set();
  for(let h=0;h<3;h++){const i=t.v[h],j=t.v[(h+1)%3],q=t.q[h];if(F[i][q]===null||F[j][q]===null||F[i][q]===F[j][q])return false;cells.add(i+":"+q);cells.add(j+":"+q)}
  const a=BigInt(t.a);s+=a;for(const c of cells){const z=(loads.get(c)||0n)+a;if(z>D)return false;loads.set(c,z)}
 }
 return BigInt(P.L)===(s+D-1n)/D;
}
// Exact semantic reference: independently minimize each decoder cell over both possible outputs.
function oracle(F){let best=Infinity;for(let c=0;c<2**F.length;c++){let z=0;for(let a=0;a<2;a++)for(let q=0;q<F[0].length;q++){let zeros=0,ones=0;for(let i=0;i<F.length;i++)if(((c>>i)&1)===a){if(F[i][q]===0)zeros++;if(F[i][q]===1)ones++}z+=Math.min(zeros,ones)}best=Math.min(best,z)}return best}
// Exact maximum packing of ALL simple odd cycles, on pair-private queries only (edge-disjoint = cell-disjoint).
function disjoint(n,E){const idx=new Map(E.map(([i,j],s)=>[i+":"+j,s])), edge=(i,j)=>idx.get(Math.min(i,j)+":"+Math.max(i,j)), masks=new Set();
 for(let start=0;start<n;start++){function dfs(v,mask){const e=edge(v.at(-1),start);if(v.length>=3&&v.length%2===1&&e!==undefined)masks.add(mask|(1<<e));for(let j=start+1;j<n;j++)if(!v.includes(j)){const s=edge(v.at(-1),j);if(s!==undefined)dfs([...v,j],mask|(1<<s))}}dfs([start],0)}
 const all=[...masks],M=new Map();function f(mask){if(M.has(mask))return M.get(mask);let b=0;for(const a of all)if((a&mask)===a)b=Math.max(b,1+f(mask^a));M.set(mask,b);return b}return f((1<<E.length)-1)
}
function run(n,E,complete=false){
 const F=matrix(n,E);let t=Date.now(),P=produce(F,E);stats.producerMs+=Date.now()-t;t=Date.now();
 A(verify(F,P),"valid");stats.valid++;
 const bad=[{...P,L:P.L+1},{...P,D:0},{...P,scope:P.scope+"!"}];
 if(P.T.length){const B=copy(P);B.T[0].a=P.D+1;bad.push(B);const C=copy(P);C.T[0].v[1]=C.T[0].v[0];bad.push(C);const H=copy(F),w=P.T[0];H[w.v[0]][w.q[0]]=null;A(!verify(H,{...P,scope:scope(H)}),"changed source witness");stats.mutations++}
 for(const b of bad){A(!verify(F,b),"mutation");stats.mutations++}
 stats.receiverMs+=Date.now()-t;t=Date.now();const opt=oracle(F);stats.oracleMs+=Date.now()-t;stats.encoderChecks+=2**n;
 t=Date.now();const pack=n<=6?disjoint(n,E):null;stats.disjointMs+=Date.now()-t;
 const uniform=E.length===n*(n-1)/2?Math.ceil((n-1)/2):0; // parent's n>3 uniform radius; for n=3 only compare packing
 A(P.L<=opt&&(pack===null||pack<=opt),"soundness");
 if(pack!==null&&P.L>pack)stats.strictOverDisjoint++;
 if(n>=4&&pack!==null&&P.L>Math.max(pack,uniform))stats.strictOverParentUniform++;
 if(Math.max(P.L,pack??0)===opt)stats.tight++;
 if(complete){A(opt===E.length-Math.floor(n*n/4),"complete optimum");A(P.L===Math.ceil(E.length/3),"fractional optimal rounding")}
 stats.graphs++;return {n,edges:E.length,triangles:P.T.length,D:P.D,fractional:P.L,disjoint:pack,parentUniform:uniform,opt,receiptASCII:JSON.stringify(P).length};
}
const allE=n=>range(n).flatMap(i=>range(n).filter(j=>i<j).map(j=>[i,j]));
const E5=allE(5);for(let mask=0;mask<2**E5.length;mask++)run(5,E5.filter((_,j)=>(mask>>j)&1));
const held=range(6).map(i=>run(i+3,allE(i+3),true));
A(held[2].disjoint===2&&held[2].fractional===4&&held[2].opt===4,"K5 separation");
A(held[3].fractional===5&&held[3].opt===6,"K6 fractional gap");
return {status:"FINITE_PASS",stats,held}
})(),null,2));
