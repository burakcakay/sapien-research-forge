function research(){
"use strict";
const assert=(p,m)=>{if(!p)throw Error(m)}, seq=n=>Array.from({length:n},(_,i)=>i), now=()=>Date.now();
function source(m,C,a,b){assert(Number.isSafeInteger(m)&&m>=0&&m<=24&&Array.isArray(C)&&C.every(v=>Number.isSafeInteger(v)&&v>=0&&v<2**m)&&[a,b].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=m),"source");return [...new Set(C.filter(Boolean))].sort((x,y)=>x-y)}
// Producer: column elimination with high pivots; no ambient vector enumeration.
function basis(C,I){const p=new Map(), B=[];for(const i of I){let x=C[i-1];while(x){const j=31-Math.clz32(x);if(p.has(j))x^=p.get(j);else{p.set(j,x);B.push(i);break}}}return B}
function generate(m,raw,a,b){
 const C=source(m,raw,a,b), I=seq(C.length).map(i=>i+1),A=[],P=[],memo=new Map(),axioms=new Map();let visits=0,reuse=0;
 const rank=B=>basis(C,B).length, inside=(B,v)=>rank([...B,v])===B.length;
 const canon=B=>basis(C,I.filter(i=>inside(B,i)));
 const base=c=>{const k=c.join(",");if(!axioms.has(k)){A.push(c);axioms.set(k,{base:A.length})}return axioms.get(k)};
 const emit=(c,h)=>{P.push({c,h});return {proof:P.length}};
 function go(B){
  const key=B.join(",");if(memo.has(key)){reuse++;return memo.get(key)}visits++;
  const W=basis(C,I.filter(v=>!inside(B,v))).slice(0,b+1);
  if(W.length<=b)return {sat:I.filter(i=>inside(B,i))};
  const neg=B.map(x=>-x), H=[];
  for(const w of W){
   const c=[...neg,-w];
   if(B.length===a){H.push(base(c));continue}
   const J=[...B,w], D=canon(J), child=go(D);
   if(child.sat)return child;
   const h=[];
   for(const v of D)if(!J.includes(v))h.push(base([...c,v]));
   h.push(child.ref);H.push(emit(c,h));
  }
  H.push(base(W));const r={ref:emit(neg,H)};memo.set(key,r);return r;
 }
 const r=go([]);
 if(r.sat)return {sat:r.sat,visits,reuse};
 const dimacs=`p cnf ${C.length} ${A.length}\n`+A.map(c=>[...c,0].join(" ")).join("\n")+"\n";
 const lrat=P.map(({c,h},i)=>[A.length+i+1,...c,0,...h.map(v=>v.base??A.length+v.proof),0].join(" ")).join("\n")+"\n";
 return {dimacs,lrat,axioms:A.length,lines:P.length,hints:P.reduce((n,p)=>n+p.h.length,0),maxWidth:Math.max(0,...A.map(x=>x.length)),visits,reuse};
}
// Receiver: independently check input types, rank via row elimination, exact
// ordered textual CNF syntax and each theory axiom. Only a relaxation is needed.
function checkSource(m,raw,a,b){
 if(!Number.isInteger(m)||m<0||m>24||!Array.isArray(raw)||raw.some(x=>!Number.isInteger(x)||x<0||x>=2**m)||![a,b].every(x=>Number.isInteger(x)&&x>=0&&x<=m))throw Error("input");
 return Array.from(new Set(raw)).filter(x=>x!==0).sort((x,y)=>x-y);
}
function rowRank(m,C,ids){
 const rows=seq(m).map(k=>ids.map(i=>(C[i-1]>>>k)&1));let r=0;
 for(let col=0;col<ids.length&&r<m;col++){let p=r;while(p<m&&!rows[p][col])p++;if(p===m)continue;[rows[p],rows[r]]=[rows[r],rows[p]];for(let j=r+1;j<m;j++)if(rows[j][col])for(let t=col;t<ids.length;t++)rows[j][t]^=rows[r][t];r++}
 return r;
}
function parseInts(line){if(!/^-?(?:0|[1-9]\d*)(?: -?(?:0|[1-9]\d*))*$/.test(line)||line.includes("-0"))throw Error("syntax");const a=line.split(" ").map(Number);if(a.some(x=>!Number.isSafeInteger(x)))throw Error("integer");return a}
function textLines(s){if(typeof s!=="string"||!s.endsWith("\n"))throw Error("newline");return s.slice(0,-1).split("\n")}
function clauseOK(c,n){return c.every(x=>x!==0&&Math.abs(x)<=n)&&new Set(c.map(Math.abs)).size===c.length}
function parseCNF(s,n){const L=textLines(s),head=L.shift(),mat=/^p cnf (0|[1-9]\d*) (0|[1-9]\d*)$/.exec(head);if(!mat||Number(mat[1])!==n||Number(mat[2])!==L.length)throw Error("header");return L.map(l=>{const x=parseInts(l);if(x.pop()!==0||!clauseOK(x,n)||!x.length)throw Error("clause");return x})}
function bind(m,raw,a,b,dimacs){
 try{const C=checkSource(m,raw,a,b),Q=parseCNF(dimacs,C.length),r=ids=>rowRank(m,C,ids);
 return Q.every(c=>{const neg=c.filter(x=>x<0).map(x=>-x),pos=c.filter(x=>x>0);
  return (!pos.length&&neg.length===a+1&&r(neg)===a+1)||
   (!neg.length&&pos.length===b+1&&r(pos)===b+1)||
   (pos.length===1&&neg.length>0&&r(neg)===r([...neg,pos[0]]));
 })?Q:null}catch{return null}
}
function checkRUP(n,base,lrat){
 try{const Q=base.slice(),L=textLines(lrat);for(const line of L){
  const p=parseInts(line),id=p.shift(),z=p.indexOf(0);if(id!==Q.length+1||z<0||p.at(-1)!==0)throw Error("id");
  const c=p.slice(0,z),h=p.slice(z+1,-1);if(!clauseOK(c,n)||!h.length)throw Error("proof clause");
  const T=new Set(c.map(x=>-x));for(let j=0;j<h.length;j++){const k=h[j];if(k<=0||k>Q.length)throw Error("hint");const old=Q[k-1];if(old.some(x=>T.has(x)))throw Error("satisfied hint");const open=old.filter(x=>!T.has(-x));if(j===h.length-1){if(open.length!==0)throw Error("no conflict")}else{if(open.length!==1)throw Error("not unit");T.add(open[0])}}
  Q.push(c);
 }return L.length>0&&Q.at(-1).length===0}catch{return false}
}
function verify(m,raw,a,b,p){try{const C=checkSource(m,raw,a,b),I=seq(C.length).map(i=>i+1);
 if("sat" in p){const S=p.sat;if(!Array.isArray(S)||new Set(S).size!==S.length||S.some(i=>!Number.isInteger(i)||i<1||i>C.length))return false;
 return rowRank(m,C,S)<=a&&rowRank(m,C,I.filter(i=>!S.includes(i)))<=b}
 const Q=bind(m,raw,a,b,p.dimacs);return Q!==null&&checkRUP(C.length,Q,p.lrat)
 }catch{return false}}
function spanRank(xs){let S=new Set([0]);for(const x of xs)if(!S.has(x))for(const y of [...S])S.add(x^y);return Math.log2(S.size)}
// Stronger small-rank classic reference: enumerate generating column sets for
// smaller side, with Gaussian rank checks; no proof construction. Separately,
// for small d, brute partitions with span rank is independent.
function oracle(m,C,a,b){C=checkSource(m,C,a,b);if(a>b)[a,b]=[b,a];const I=seq(C.length).map(i=>i+1),r=X=>basis(C,X).length;let visited=0;
 function rec(B,start){if(B.length===a||start>I.length){visited++;return r(I.filter(i=>r([...B,i])>B.length))<=b}
  for(let j=start;j<=I.length;j++)if(r([...B,j])===B.length+1&&rec([...B,j],j+1))return true;
  // If ambient rank is smaller than a, a smaller basis can suffice.
  if(B.length===r(I)){visited++;return true}return false
 }
 return {sat:rec([],1),visited}
}
function brute(C,a,b){C=[...new Set(C.filter(Boolean))];for(let s=0;s<2**C.length;s++){const L=[],R=[];C.forEach((v,j)=>(s&(1<<j)?L:R).push(v));if(spanRank(L)<=a&&spanRank(R)<=b)return true}return false}
function ambientClauses(m,d,a,b){const M=(1n<<BigInt(m))-1n;let k=d+0;let q=BigInt(k)+M*(M-1n);for(const x of [a,b]){const t=(1n<<BigInt(x))-1n;if(t===0n)q+=M;else if(t<M)q+=M+2n*(M*t-t*(t+1n)/2n)}return q.toString()}
const o={cases:0,sat:0,unsat:0,bruteComparisons:0,oracleComparisons:0,slackUnsatNotCount:0,mutations:0,axioms:0,proofLines:0,hints:0,bytes:0,dagNodes:0,reuses:0,ms:{producer:0,reference:0,bindAndRUP:0},fixtures:[]};const started=now();
function run(m,raw,a,b,name){
 const C=source(m,raw,a,b),r=basis(C,seq(C.length).map(i=>i+1)).length;
 let t=now();const p=generate(m,raw,a,b);o.ms.producer+=now()-t;t=now();const q=oracle(m,raw,a,b);o.ms.reference+=now()-t;o.oracleComparisons++;assert(q.sat===("sat" in p),"oracle");
 if(C.length<=10){assert(brute(C,a,b)===q.sat,"brute");o.bruteComparisons++}
 t=now();assert(verify(m,raw,a,b,p),"receiver");o.ms.bindAndRUP+=now()-t;o.cases++;
 if(q.sat){o.sat++;assert(!verify(m,raw,a,b,{sat:[C.length+1]}),"bad sat");o.mutations++}
 else{
  o.unsat++;if(a+b>r&&C.length<=2**a+2**b-2**(a+b-r)-1)o.slackUnsatNotCount++;
  o.axioms+=p.axioms;o.proofLines+=p.lines;o.hints+=p.hints;o.bytes+=p.dimacs.length+p.lrat.length;o.dagNodes+=p.visits;o.reuses+=p.reuse;
  assert(!verify(m,raw,a,b,{...p,lrat:p.lrat.replace(/\d+ 0\n$/,"999999999 0\n")}),"bad hint");
  assert(!verify(m,raw,a,b,{...p,lrat:p.lrat.slice(0,p.lrat.lastIndexOf("\n",p.lrat.length-2)+1)}),"truncated");
  assert(!verify(m,raw,a,b,{...p,dimacs:p.dimacs.replace(/^p cnf \d+/,"p cnf "+(C.length+1))}),"header");
  assert(!verify(m,raw,a,b,{...p,dimacs:p.dimacs.replace(/\n/,"\n0\n")}),"bad base");
  o.mutations+=4;
 }
 if(name)o.fixtures.push({name,m,rank:r,d:C.length,a,b,sat:q.sat,referenceLeaves:q.visited,dagNodes:p.visits,reuses:p.reuse,axioms:p.axioms??0,proofLines:p.lines??0,hints:p.hints??0,bytes:q.sat?0:p.dimacs.length+p.lrat.length,ambientCNFClausesAnalytic:ambientClauses(m,C.length,a,b),maxWidth:p.maxWidth??0, ...(!q.sat&&name==="K3,3"?{dimacs:p.dimacs,lrat:p.lrat}:{})});
}
for(let s=1;s<128;s++){const C=seq(7).filter(i=>s&(1<<i)).map(i=>i+1);if(spanRank(C)!==3)continue;for(const [a,b] of [[0,2],[1,1],[1,2],[2,2]])run(3,C,a,b)}
let seed=0x72d4c9b1;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const seen=new Set();while(seen.size<60){const m=4+(seen.size%2),C=seq(9).map(()=>1+rnd()%((1<<m)-1)).sort((x,y)=>x-y);if(spanRank(C)!==m||seen.has(m+":"+C))continue;seen.add(m+":"+C);for(const [a,b] of [[1,m-1],[2,m-1],[2,m-2]])run(m,C,a,b)}
function bip(p,q){let C=[];for(let i=0;i<p;i++)for(let j=p;j<p+q;j++)C.push((1<<i)^(j===p+q-1?0:1<<j));return C}
for(const q of [3,4,5,6,8,12]){const C=bip(3,q),m=q+2;run(m,C,2,m-1,"K3,"+q);if(q<=6)run(m,C,3,m-1,"K3,"+q+" SAT control")}
run(3,[0,1,1,2,2,3,4,4,5,6,7],2,2,"duplicate/zero control");run(0,[],0,0,"empty columns");
const fake="p cnf 1 2\n1 0\n-1 0\n",fakeProof="3 0 1 2 0\n";
assert(checkRUP(1,parseCNF(fake,1),fakeProof),"fake syntax valid");assert(bind(1,[1],1,1,fake)===null,"semantic fake accepted");assert(verify(1,[1],1,1,{sat:[1]}),"sat source");o.mutations++;
// A well-formed rank-overflow axiom may be correct for one external source and
// invalid for another with the same number of distinct nonzero columns.
const one="p cnf 3 1\n-1 -2 -3 0\n";
assert(bind(3,[1,2,4],2,2,one)!==null&&bind(3,[1,2,3],2,2,one)===null,"source substitution");o.mutations++;
o.totalMs=now()-started;return o;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01 P3: source-column-only lazy affine refutation, 2026-12-06.
Parent 9a08d4927496aa60bf7018575b1d8ba2f3f0cb64; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR 27.
Status ANALYTIC_PROOF_CANDIDATE + finite execution; not machine-formal.
External source: a declared GF(2) generator matrix C with m rows (m<=24 in
prototype), rank budgets a,b in [0,m]. Translation does not affect ranks.
If source is an explicit row table rather than declared affine matrix,
the previous independently checked affine binding is an additional prerequisite;
this prototype does not assert affinity for arbitrary row tables.
Collapse duplicates, omit zero columns: existence of a feasible partition is
preserved since all equal columns may be assigned to a side already containing
that vector, and zeros are rank-free. Use one Boolean L_v per distinct nonzero
source column, no variables for the other 2^m-1 vectors.

For a feasible partition, replace left side by C intersect span(left).
This preserves its rank and can only lower right rank. Thus a saturated
feasible partition exists whenever any feasible partition exists. All of the
following clauses are valid on saturated feasible partitions:
(i) negative clause on any independent a+1 columns;
(ii) positive clause on any independent b+1 columns;
(iii) OR of negative antecedents B and positive v if v in span(B).
A verifier only needs to check each actually used axiom by exact linear algebra.
No exact or complete encoding is needed for UNSAT: a refutation of this
relaxation excludes every saturated feasible partition and hence every feasible
partition. SAT of the relaxation alone is insufficient; check the two ranks on
the external source directly. Distinct source IDs are sorted integers.

At DAG node U use the greedy canonical source basis B of C intersect U,
where U was generated by source columns. If rank(C outside U)<=b return SAT.
Otherwise choose independent W of b+1 columns outside U. For each w in W,
if |B|=a the negative B+w is a valid type-(i) base axiom. Else recurse to
U+span(w), obtaining its negative canonical-basis lemma. Derive negative
B+w by RUP: one type-(iii) axiom per missing canonical child basis vector,
then the child lemma as conflict. From all b+1 negative B+w clauses and
the type-(ii) positive W clause, derive negative B by RUP. The root has
empty B. Hints are constructed directly, no ambient closure or hint search.
DAG sharing is sound because canonical basis depends only on U.
For N UNSAT nodes, at most (b+2)N RUP lines, at most
((b+1)(a+1)+1)N theory axioms before dedup, widths at most
max(a+2,b+1); each helper uses at most a+2 hints and node at most b+2.
O(d) Boolean variables, where d is distinct nonzero source columns.
These are proof-output-sensitive bounds, not polynomial total time or
proof-size guarantees. Previous branching bound still applies.
This is a source-theory/Boolean proof split, analogous to lazy DPLL(T);
Katz et al, Lazy Proofs for DPLL(T)-Based SMT Solvers, FMCAD 2016,
https://theory.stanford.edu/~barrett/pubs/KBT%2B16.pdf ;
Cruz-Filipe et al, Efficient Certified RAT Verification,
https://arxiv.org/abs/1612.02353 ; Joret and Vetta, Reducing the rank
of a matroid, https://doi.org/10.46298/dmtcs.2135 .
No academic priority claim.

The receiver uses row elimination (producer column elimination), strict
generated DIMACS and addition-only positive-hint LRAT text syntax, exact
ordered clause IDs, validates each axiom, then validates RUP. It is not a full
LRAT checker, is not machine-formally verified and has no external kernel.
A syntactically valid empty-clause RUP of a deliberately wrong CNF is rejected
by theory binding on a satisfiable one-column source. Same-size source
substitution invalidates a rank clause. These are intentional controls.
A SAT model is checked directly by row rank. The reference enumerates
generating subsets of the smaller side, and small cases additionally enumerate
all literal partitions with span rank. The subset reference shares producer
basis routine, so only the small span comparisons are fully separate rank
implementation. Graph fixtures are deterministic constructed graphic matroids,
not production data. K3,q rank budgets (2,m-1) are nontrivial negative cases
not eliminated by the earlier distinct-column cardinality bound. Ambient CNF
sizes are exact analytical counts of the parent encoding, not produced for
large ranks. Timings are coarse single-run aggregates, not equal-assurance
benchmark; no energy, peak memory, discovery, dependency or external solver
measurement. Source and proof bytes are ASCII. No live Olivia or Corsa.
Main branch, 13 open PR titles, main/head comparison, prior P1/P2, G0 source
binding, proof policy and parent DAG code checked; program PDF and REDTEAM
record excerpts retrieved; original OMEGA-006 packet/translator and full
evidence package not obtained. No external verified checker in local
environment; direct DNS failed. G0 OPEN, G1 LOCKED, NX-01 PARTIAL,
OMEGA-006 UNKNOWN. NEXT: run an externally verified checker on exact
emitted CNF/LRAT, formally verify rank axiom and saturation binding, and
compare proof generation/verification with a native SAT solver and strong
rank-based baseline. No auto-merge or status promotion.

Actual one-run output:
{
  "cases": 560,
  "sat": 227,
  "unsat": 333,
  "bruteComparisons": 552,
  "oracleComparisons": 560,
  "slackUnsatNotCount": 11,
  "mutations": 1561,
  "axioms": 8024,
  "proofLines": 3852,
  "hints": 12132,
  "bytes": 175277,
  "dagNodes": 1798,
  "reuses": 589,
  "ms": {
    "producer": 49,
    "reference": 64,
    "bindAndRUP": 76
  },
  "fixtures": [
    {
      "name": "K3,3",
      "m": 5,
      "rank": 5,
      "d": 9,
      "a": 2,
      "b": 4,
      "sat": false,
      "referenceLeaves": 37,
      "dagNodes": 21,
      "reuses": 10,
      "axioms": 96,
      "proofLines": 51,
      "hints": 156,
      "bytes": 2277,
      "ambientCNFClausesAnalytic": "1865",
      "maxWidth": 5,
      "dimacs": "p cnf 9 96\n-1 -2 -3 0\n-1 -2 -4 0\n-1 -2 -5 0\n-1 -2 -6 0\n-1 -2 -7 0\n3 4 5 6 7 0\n-1 -3 -2 0\n-1 -3 -4 0\n-1 -3 -5 0\n-1 -3 -6 0\n-1 -3 -7 0\n2 4 5 6 7 0\n-1 -4 -2 0\n-1 -4 -3 0\n-1 -4 -5 0\n-1 -4 -7 0\n-1 -4 -8 0\n2 3 5 7 8 0\n-1 -5 -2 0\n-1 -5 -3 0\n-1 -5 -4 0\n-1 -5 -6 0\n-1 -5 -7 0\n2 3 4 6 7 0\n-1 -7 -2 0\n-1 -7 -3 0\n-1 -7 -4 0\n-1 -7 -5 0\n-1 -7 -8 0\n2 3 4 5 8 0\n2 3 4 5 7 0\n-2 -3 -1 0\n-2 -3 -4 0\n-2 -3 -5 0\n-2 -3 -6 0\n-2 -3 -7 0\n1 4 5 6 7 0\n-2 -4 -1 0\n-2 -4 -3 0\n-2 -4 -5 0\n-2 -4 -6 0\n-2 -4 -7 0\n1 3 5 6 7 0\n-2 -5 -1 0\n-2 -5 -3 0\n-2 -5 -4 0\n-2 -5 -7 0\n-2 -5 -8 0\n1 3 4 7 8 0\n-2 -7 -1 0\n-2 -7 -3 0\n-2 -7 -4 0\n-2 -7 -5 0\n-2 -7 -8 0\n1 3 4 5 8 0\n1 3 4 5 7 0\n-3 -4 -1 0\n-3 -4 -2 0\n-3 -4 -5 0\n-3 -4 -6 0\n-3 -4 -7 0\n1 2 5 6 7 0\n-3 -6 -1 0\n-3 -6 -2 0\n-3 -6 -4 0\n-3 -6 -7 0\n-3 -6 -9 0\n1 2 4 7 9 0\n-3 -7 -1 0\n-3 -7 -2 0\n-3 -7 -4 0\n-3 -7 -6 0\n-3 -7 -8 0\n1 2 4 6 8 0\n1 2 4 6 7 0\n-4 -5 -1 0\n-4 -5 -2 0\n-4 -5 -3 0\n-4 -5 -6 0\n-4 -5 -7 0\n1 2 3 6 7 0\n-4 -7 -1 0\n-4 -7 -2 0\n-4 -7 -3 0\n-4 -7 -5 0\n-4 -7 -8 0\n1 2 3 5 8 0\n1 2 3 5 7 0\n-7 -8 -1 0\n-7 -8 -2 0\n-7 -8 -3 0\n-7 -8 -4 0\n-7 -8 -9 0\n1 2 3 4 9 0\n1 2 3 4 8 0\n1 2 3 4 7 0\n",
      "lrat": "97 -1 -2 0 1 2 3 4 5 6 0\n98 -1 -2 0 97 0\n99 -1 -3 0 7 8 9 10 11 12 0\n100 -1 -3 0 99 0\n101 -1 -4 0 13 14 15 16 17 18 0\n102 -1 -4 0 101 0\n103 -1 -5 0 19 20 21 22 23 24 0\n104 -1 -5 0 103 0\n105 -1 -7 0 25 26 27 28 29 30 0\n106 -1 -7 0 105 0\n107 -1 0 98 100 102 104 106 31 0\n108 -1 0 107 0\n109 -2 -1 0 97 0\n110 -2 -3 0 32 33 34 35 36 37 0\n111 -2 -3 0 110 0\n112 -2 -4 0 38 39 40 41 42 43 0\n113 -2 -4 0 112 0\n114 -2 -5 0 44 45 46 47 48 49 0\n115 -2 -5 0 114 0\n116 -2 -7 0 50 51 52 53 54 55 0\n117 -2 -7 0 116 0\n118 -2 0 109 111 113 115 117 56 0\n119 -2 0 118 0\n120 -3 -1 0 99 0\n121 -3 -2 0 110 0\n122 -3 -4 0 57 58 59 60 61 62 0\n123 -3 -4 0 122 0\n124 -3 -6 0 63 64 65 66 67 68 0\n125 -3 -6 0 124 0\n126 -3 -7 0 69 70 71 72 73 74 0\n127 -3 -7 0 126 0\n128 -3 0 120 121 123 125 127 75 0\n129 -3 0 128 0\n130 -4 -1 0 101 0\n131 -4 -2 0 112 0\n132 -4 -3 0 122 0\n133 -4 -5 0 76 77 78 79 80 81 0\n134 -4 -5 0 133 0\n135 -4 -7 0 82 83 84 85 86 87 0\n136 -4 -7 0 135 0\n137 -4 0 130 131 132 134 136 88 0\n138 -4 0 137 0\n139 -7 -1 0 105 0\n140 -7 -2 0 116 0\n141 -7 -3 0 126 0\n142 -7 -4 0 135 0\n143 -7 -8 0 89 90 91 92 93 94 0\n144 -7 -8 0 143 0\n145 -7 0 139 140 141 142 144 95 0\n146 -7 0 145 0\n147 0 108 119 129 138 146 96 0\n"
    },
    {
      "name": "K3,3 SAT control",
      "m": 5,
      "rank": 5,
      "d": 9,
      "a": 3,
      "b": 4,
      "sat": true,
      "referenceLeaves": 1,
      "dagNodes": 4,
      "reuses": 0,
      "axioms": 0,
      "proofLines": 0,
      "hints": 0,
      "bytes": 0,
      "ambientCNFClausesAnalytic": "2069",
      "maxWidth": 0
    },
    {
      "name": "K3,4",
      "m": 6,
      "rank": 6,
      "d": 12,
      "a": 2,
      "b": 5,
      "sat": false,
      "referenceLeaves": 67,
      "dagNodes": 28,
      "reuses": 15,
      "axioms": 154,
      "proofLines": 70,
      "hints": 238,
      "bytes": 3685,
      "ambientCNFClausesAnalytic": "7324",
      "maxWidth": 6
    },
    {
      "name": "K3,4 SAT control",
      "m": 6,
      "rank": 6,
      "d": 12,
      "a": 3,
      "b": 5,
      "sat": true,
      "referenceLeaves": 1,
      "dagNodes": 4,
      "reuses": 0,
      "axioms": 0,
      "proofLines": 0,
      "hints": 0,
      "bytes": 0,
      "ambientCNFClausesAnalytic": "7784",
      "maxWidth": 0
    },
    {
      "name": "K3,5",
      "m": 7,
      "rank": 7,
      "d": 15,
      "a": 2,
      "b": 6,
      "sat": false,
      "referenceLeaves": 106,
      "dagNodes": 36,
      "reuses": 21,
      "axioms": 232,
      "proofLines": 92,
      "hints": 344,
      "bytes": 5541,
      "ambientCNFClausesAnalytic": "28991",
      "maxWidth": 7
    },
    {
      "name": "K3,5 SAT control",
      "m": 7,
      "rank": 7,
      "d": 15,
      "a": 3,
      "b": 6,
      "sat": true,
      "referenceLeaves": 1,
      "dagNodes": 4,
      "reuses": 0,
      "axioms": 0,
      "proofLines": 0,
      "hints": 0,
      "bytes": 0,
      "ambientCNFClausesAnalytic": "29963",
      "maxWidth": 0
    },
    {
      "name": "K3,6",
      "m": 8,
      "rank": 8,
      "d": 18,
      "a": 2,
      "b": 7,
      "sat": false,
      "referenceLeaves": 154,
      "dagNodes": 45,
      "reuses": 28,
      "axioms": 333,
      "proofLines": 117,
      "hints": 477,
      "bytes": 7915,
      "ambientCNFClausesAnalytic": "115330",
      "maxWidth": 8
    },
    {
      "name": "K3,6 SAT control",
      "m": 8,
      "rank": 8,
      "d": 18,
      "a": 3,
      "b": 7,
      "sat": true,
      "referenceLeaves": 1,
      "dagNodes": 4,
      "reuses": 0,
      "axioms": 0,
      "proofLines": 0,
      "hints": 0,
      "bytes": 0,
      "ambientCNFClausesAnalytic": "117326",
      "maxWidth": 0
    },
    {
      "name": "K3,8",
      "m": 10,
      "rank": 10,
      "d": 24,
      "a": 2,
      "b": 9,
      "sat": false,
      "referenceLeaves": 277,
      "dagNodes": 66,
      "reuses": 45,
      "axioms": 616,
      "proofLines": 176,
      "hints": 836,
      "bytes": 14469,
      "ambientCNFClausesAnalytic": "1837576",
      "maxWidth": 10
    },
    {
      "name": "K3,12",
      "m": 14,
      "rank": 14,
      "d": 36,
      "a": 2,
      "b": 13,
      "sat": false,
      "referenceLeaves": 631,
      "dagNodes": 120,
      "reuses": 91,
      "axioms": 1590,
      "proofLines": 330,
      "hints": 2010,
      "bytes": 37907,
      "ambientCNFClausesAnalytic": "469803028",
      "maxWidth": 14
    },
    {
      "name": "duplicate/zero control",
      "m": 3,
      "rank": 3,
      "d": 7,
      "a": 2,
      "b": 2,
      "sat": false,
      "referenceLeaves": 22,
      "dagNodes": 7,
      "reuses": 6,
      "axioms": 19,
      "proofLines": 19,
      "hints": 43,
      "bytes": 539,
      "ambientCNFClausesAnalytic": "123",
      "maxWidth": 3
    },
    {
      "name": "empty columns",
      "m": 0,
      "rank": 0,
      "d": 0,
      "a": 0,
      "b": 0,
      "sat": true,
      "referenceLeaves": 1,
      "dagNodes": 1,
      "reuses": 0,
      "axioms": 0,
      "proofLines": 0,
      "hints": 0,
      "bytes": 0,
      "ambientCNFClausesAnalytic": "0",
      "maxWidth": 0
    }
  ],
  "totalMs": 435
}
*/
