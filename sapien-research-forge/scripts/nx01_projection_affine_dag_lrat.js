function research(){
"use strict";
const seq=n=>Array.from({length:n},(_,i)=>i), assert=(x,m)=>{if(!x)throw Error(m)}, now=()=>Date.now(), span=(xs)=>{let S=new Set([0]);for(const x of xs)if(!S.has(x))for(const y of [...S])S.add(x^y);return [...S].sort((a,b)=>a-b)}, rank=xs=>Math.log2(span(xs).length);
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const source=(C,m)=>seq(2**m).map(i=>C.reduce((v,c,j)=>v|(parity(i&c)<<j),0));
const basis=xs=>{let b=[];for(const x of xs)if(!span(b).includes(x))b.push(x);return b};
const key=U=>U.join(",");
function encode(C,m,a,b){
 const M=2**m-1;let n=2*M,Q=[];const L=v=>v,R=v=>M+v,add=(...c)=>Q.push(c);
 for(const v of [...new Set(C)].sort((x,y)=>x-y))if(v)add(L(v),R(v));
 for(const off of [0,M])for(let u=1;u<=M;u++)for(let v=u+1;v<=M;v++)add(-off-u,-off-v,off+(u^v));
 const tables=[];
 for(const [off,k] of [[0,2**a-1],[M,2**b-1]]){
  let T=[];if(k===0){for(let i=1;i<=M;i++)add(-off-i)}
  else if(k<M){let old=[];for(let i=1;i<=M;i++){
   const cur=seq(Math.min(k,i)).map(()=>++n);T.push(cur);add(-off-i,cur[0]);
   old.forEach((y,j)=>{add(-y,cur[j]);if(j+1<cur.length)add(-off-i,-y,cur[j+1]);else add(-off-i,-y)});old=cur;
  }}tables.push(T);
 }return {Q,n,tables};
}
// Independently reconstruct the variable/ordered clause contract from external rows.
// C is a claimed coordinate map: row indices 2^i must supply independent basis,
// all rows must be precisely their XOR combinations, including translated origin.
// No call to encode, no reuse of its variable allocator.
function bind(F,C,m,a,b,E){
 try{
  const d=C.length,M=2**m-1;if(!Number.isInteger(m)||m<1||m>6||d<1||d>30||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>m||b>m||F.length!==M+1||new Set(F).size!==F.length||F.some(x=>!Number.isInteger(x)||x<0||x>=2**d)||C.some(c=>!Number.isInteger(c)||c<0||c>M))return false;
  const rows=seq(m).map(j=>F[2**j]^F[0]);
  for(let j=0;j<d;j++)if(rows.reduce((c,r,i)=>c+(((r>>>j)&1)*2**i),0)!==C[j])return false;
  for(let i=0;i<=M;i++){let v=F[0];for(let j=0;j<m;j++)if(i&(1<<j))v^=rows[j];if(F[i]!==v)return false}
  // Independent clause multiset, including multiplicities. Proof uses actual ordered Q.
  const expected=[];const put=c=>expected.push(c.slice().sort((x,y)=>x-y).join(","));
  for(let v=1;v<=M;v++)if(C.includes(v))put([v,M+v]);
  for(let u=1;u<=M;u++)for(let v=u+1;v<=M;v++){let w=u^v;if(w<=v)continue;for(const o of [0,M]){put([-o-u,-o-v,o+w]);put([-o-u,-o-w,o+v]);put([-o-v,-o-w,o+u])}}
  let base=2*M;
  for(let side=0;side<2;side++){
   const o=side*M,k=2**([a,b][side])-1;
   if(!k){for(let i=1;i<=M;i++)put([-o-i]);continue}if(k>=M)continue;
   const id=(i,j)=>base+seq(i-1).reduce((s,t)=>s+Math.min(k,t+1),0)+j;
   for(let i=1;i<=M;i++){put([-o-i,id(i,1)]);for(let j=1;j<=Math.min(k,i-1);j++){put([-id(i-1,j),id(i,j)]);put(j<Math.min(k,i)?[-o-i,-id(i-1,j),id(i,j+1)]:[-o-i,-id(i-1,j)])}}
   base+=seq(M).reduce((s,t)=>s+Math.min(k,t+1),0);
  }
  const actual=E.Q.map(c=>c.slice().sort((x,y)=>x-y).join(",")).sort();expected.sort();return E.n===base&&actual.length===expected.length&&actual.every((x,i)=>x===expected[i]);
 }catch{return false}
}
function hints(Q,n,c){
 const A=new Int8Array(n+1),h=[];for(const l of c)A[Math.abs(l)]=-Math.sign(l);
 for(;;){let change=false;for(let i=0;i<Q.length;i++){let u=0,count=0,ok=false;for(const l of Q[i]){const x=A[Math.abs(l)]*Math.sign(l);if(x===1){ok=true;break}if(!x){u=l;count++;if(count>1)break}}if(ok||count>1)continue;h.push(i+1);if(!count)return h;A[Math.abs(u)]=Math.sign(u);change=true}if(!change)return null}
}
function checkProof(E,P){
 try{const Q=E.Q.slice();for(const [c,h] of P){if(!Array.isArray(c)||!Array.isArray(h)||!h.length||c.some(l=>!Number.isSafeInteger(l)||!l||Math.abs(l)>E.n)||new Set(c.map(Math.abs)).size!==c.length)return false;const T=new Set(c.map(l=>-l));for(let j=0;j<h.length;j++){const id=h[j];if(!Number.isSafeInteger(id)||id<1||id>Q.length)return false;const old=Q[id-1];if(old.some(l=>T.has(l)))return false;const open=old.filter(l=>!T.has(-l));if(j===h.length-1){if(open.length)return false}else{if(open.length!==1)return false;T.add(open[0])}}Q.push(c)}return P.length>0&&P.at(-1)[0].length===0}catch{return false}
}
function solve(C,m,a,b,E){
 const M=2**m-1,Q=E.Q.slice(),P=[],memo=new Map();let visits=0,reuse=0,edges=0,leaves=0,treeNodes=0;
 const emit=c=>{const h=hints(Q,E.n,c);assert(h!==null,"not RUP "+c);P.push([c,h]);Q.push(c)};
 function go(U){
  const ky=key(U);if(memo.has(ky)){reuse++;return memo.get(ky)}visits++;
  const B=basis(U),neg=B.map(x=>-x),W=basis(C.filter(v=>!U.includes(v))).slice(0,b+1);
  if(W.length<=b)return {sat:U};
  let size=1;
  for(const w of W){
   if(B.length<a){edges++;const r=go(span([...B,w]));if(r.sat)return r;size+=r.size}
   // For leaf this follows from left rank overflow. Otherwise child lemma
   // is forced by closure from B and w, regardless of its canonical basis.
   emit([...neg,-w]);
  }
  if(B.length===a)leaves++;
  emit(neg);const r={size};memo.set(ky,r);return r;
 }
 const r=go([0]);return r.sat?{sat:r.sat,visits,reuse,edges}:{P,visits,reuse,edges,leaves,treeNodes:r.size};
}
function witness(C,m,a,b,E,U){
 const M=2**m-1,R=span(C.filter(x=>!U.includes(x))),T=new Set();
 for(const [off,S] of [[0,U],[M,R]])for(const v of S)if(v)T.add(off+v);
 for(let z=0;z<2;z++){let count=0;for(let i=1;i<=E.tables[z].length;i++){if(T.has(z*M+i))count++;E.tables[z][i-1].forEach((v,j)=>{if(j<count)T.add(v)})}}
 return E.Q.every(c=>c.some(l=>l>0?T.has(l):!T.has(-l)));
}
function brute(F,d,a,b){for(let S=0;S<2**d;S++){if(new Set(F.map(x=>x&S)).size<=2**a&&new Set(F.map(x=>x&((2**d-1)^S))).size<=2**b)return true}return false}
const o={cases:0,sat:0,unsat:0,slackUnsat:0,sourceRejects:0,proofRejects:0,lines:0,hints:0,proofBytes:0,dagNodes:0,unrolledNodes:0,reuses:0,ms:{encode:0,bind:0,oracle:0,generate:0,verify:0},fixtures:[]};
const t0=now(),measure=(k,f)=>{let t=now(),r=f();o.ms[k]+=now()-t;return r};
function panel(C,m,a,b,name){
 const F=source(C,m),E=measure("encode",()=>encode(C,m,a,b));assert(measure("bind",()=>bind(F,C,m,a,b,E)),"bind");
 const expected=measure("oracle",()=>brute(F,C.length,a,b)),s=measure("generate",()=>solve(C,m,a,b,E));assert(expected===!!s.sat,"decision");
 const bad={...E,Q:E.Q.slice(1)};assert(!bind(F,C,m,a,b,bad),"bad formula");o.sourceRejects++;
 const wrong=F.slice();[wrong[1],wrong[2]]=[wrong[2],wrong[1]];if(m>=2){assert(!bind(wrong,C,m,a,b,E),"bad map");o.sourceRejects++}
 o.cases++;
 if(s.sat){assert(measure("verify",()=>witness(C,m,a,b,E,s.sat)),"SAT encoding");o.sat++}
 else{assert(measure("verify",()=>checkProof(E,s.P)),"proof");o.unsat++;if(a+b>m)o.slackUnsat++;o.lines+=s.P.length;o.hints+=s.P.reduce((n,p)=>n+p[1].length,0);o.dagNodes+=s.visits;o.unrolledNodes+=s.treeNodes;o.reuses+=s.reuse;
  const raw=s.P.map(([c,h],i)=>[E.Q.length+i+1,...c,0,...h,0].join(" ")).join("\n")+"\n";o.proofBytes+=raw.length;
  const p=s.P.slice();p[p.length-1]=[[],[E.Q.length+p.length+99]];assert(!checkProof(E,p),"bad hint");o.proofRejects++;
  assert(!checkProof(E,s.P.slice(0,-1)),"truncation");o.proofRejects++;
  if(name)o.fixtures.push({name,m,d:C.length,a,b,clauses:E.Q.length,variables:E.n,lines:s.P.length,bytes:raw.length,dagNodes:s.visits,treeNodes:s.treeNodes,reuses:s.reuse});
 }
}
for(let mask=1;mask<128;mask++){const C=seq(7).filter(i=>mask&(1<<i)).map(i=>i+1);if(rank(C)!==3)continue;for(const [a,b] of [[1,1],[1,2],[2,2],[2,3]])panel(C,3,a,b)}
let state=0x9aa17b11;function rnd(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0}
const seen=new Set();while(seen.size<24){const C=seq(8).map(()=>1+rnd()%15).sort((a,b)=>a-b);if(rank(C)!==4||seen.has(C.join(",")))continue;seen.add(C.join(","));for(const [a,b] of [[1,2],[2,2],[2,3]])panel(C,4,a,b)}
panel([1,2,3,4,5,6,7],3,2,2,"Fano");panel([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],4,2,3,"PG(3,2)");
panel([1,2,4,8,16,3,5,9,17,6,10,18,12,20,24],5,2,3,"rank5 pair sums");
o.total_ms=now()-t0;return o;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01 P3 affine branch DAG to positive-hint LRAT, 2026-12-06.
Parent 1dfdaaf33401f68425f206a39d3b34e2db353d38; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Analytic derivation + finite tests; NOT external or machine-formal verification.
For explicit nonempty affine Boolean source F, M=|F|=2^m, columns C in GF(2)^m.
Two membership sets L,R over nonzero vectors, with zero implicit, closed under
XOR (for distinct nonzero u,v add -L_u,-L_v,L_(u xor v), same for R).
Cover every nonzero source column by L_v or R_v; cardinality at most 2^a-1
and 2^b-1 respectively. Necessity: use the two covering subspaces.
Sufficiency: assign each column to one covering side; XOR closure gives
subspaces, cardinality gives rank bounds. Exact for coordinate partitions;
does not imply arbitrary preorder representation outside anchored scope.
The CNF has O(M^2+M(2^a+2^b)+d) clauses; explicit F only, not polynomial
in a succinct generator's size. Source row order and affine map are checked
independently, and the exact clause multiset and variable count are bound.
For each branch DAG node U use clause D_U = OR of -L_v over a canonical
basis of U. At a nonterminal node w_1..w_(b+1) are independent columns
outside U. From D_(U+span(w_i)), obtain D_U OR -L_(w_i) by RUP: assuming
all basis(U) and w_i true, closure forces every canonical child basis bit.
At a leaf dim U=a, those assumptions force 2^(a+1)-1 nonzero L bits, so
the left counter refutes. Once all b+1 helper clauses are derived,
assuming basis(U) forces all w_i outside L, cover forces their R bits,
closure forces 2^(b+1)-1 R bits and right counter refutes. Thus D_U is
RUP and D_{0} is empty. Strictly postorder DAG; shared child lemma is
reusable regardless of generating path. At most (b+2)N proof lines for N
UNSAT DAG nodes; hint lengths and bytes not guaranteed small.
Independent positive ordered RUP hint checker; not full LRAT, no external
verified kernel, no parser of serialized LRAT, raw proof generated in
standard addition-only line format in memory. Source binder compares
multiset but proof references actual ordered Q. SAT witness satisfies
every compiled clause; literal partition enumeration independently decides.
This provides a new path from the previous affine semantic certificate
to a clause proof without duplicating shared nodes. It does not transport
to the old projection-count CNF and is not a speedup claim. The branch
generator is a fresh implementation; prior receipt file is not imported.
Reference: Sinz CP 2005 DOI 10.1007/11564751_73; Cruz-Filipe et al CADE
2017 DOI 10.1007/978-3-319-63046-5_14. Classical extension/closure and RUP;
no priority claim. The tests are finite synthetic (rank3 subsets, 24
seeded rank4 matrices and three structured fixtures). The direct oracle
is exhaustive, not strongest optimized SAT. No energy, peak RAM,
discovery, dependency, I/O or equal-assurance performance measurement.
Main README, all 13 open PR titles, main/head compare, P1/P2 and Corsa
closure reports, G0 source binding and prior branch/refutation code read.
Program PDF relevant excerpt and historical OMEGA-006 ledger accessible;
original packet/translator, complete evidence archive unavailable.
No live Olivia/Corsa; external Lean/Coq/cake_lpr absent, raw host DNS
unresolved. G0 OPEN/G1 LOCKED, NX-01 PARTIAL, OMEGA-006 UNKNOWN.
NEXT: external verified checker on exact emitted ordered CNF/LRAT and
source-binding proof, compare native solver and cheap rank bound on
held-out workloads; do not promote G0. No merge.
Actual results (one code-mode execution; coarse wall clock):
{
  "cases": 443,
  "sat": 256,
  "unsat": 187,
  "slackUnsat": 12,
  "sourceRejects": 886,
  "proofRejects": 374,
  "lines": 3144,
  "hints": 73801,
  "proofBytes": 310458,
  "dagNodes": 841,
  "unrolledNodes": 1003,
  "reuses": 162,
  "ms": {
    "encode": 20,
    "bind": 153,
    "oracle": 120,
    "generate": 317,
    "verify": 55
  },
  "fixtures": [
    {
      "name": "Fano",
      "m": 3,
      "d": 7,
      "a": 2,
      "b": 2,
      "clauses": 123,
      "variables": 50,
      "lines": 28,
      "bytes": 2150,
      "dagNodes": 7,
      "treeNodes": 13,
      "reuses": 6
    },
    {
      "name": "PG(3,2)",
      "m": 4,
      "d": 15,
      "a": 2,
      "b": 3,
      "clauses": 487,
      "variables": 156,
      "lines": 55,
      "bytes": 9806,
      "dagNodes": 11,
      "treeNodes": 21,
      "reuses": 10
    },
    {
      "name": "rank5 pair sums",
      "m": 5,
      "d": 15,
      "a": 2,
      "b": 3,
      "clauses": 1559,
      "variables": 348,
      "lines": 75,
      "bytes": 26964,
      "dagNodes": 15,
      "treeNodes": 21,
      "reuses": 6
    }
  ],
  "total_ms": 910
}

*/
