function research(){
"use strict";
const start=Date.now(),assert=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((s,x)=>s+x,0),pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
const stats={coverCases:0,impossible:0,packingChecks:0,exactPacking:0,strictPacking:0,mutationRejects:0,forcedNodes:0,forcedEdges:0,coverMs:0,oracleMs:0,packingMs:0};
function oracle(X,q,c){
 const n=c.length,N=q.length,F=(1<<n)-1,A=(1<<N)-1,mem=new Map(),inf=sum(c)+1;
 function V(B,U){let k=B+":" +U;if(mem.has(k))return mem.get(k);let z=Array.from({length:N},(_,j)=>j).filter(j=>B>>j&1);
 let v=inf;if(z.every(j=>q[j]===q[z[0]]))v=0;else for(let i=0;i<n;i++)if(U>>i&1){let parts=new Map();for(let j of z)parts.set(X[j][i],(parts.get(X[j][i])||0)|(1<<j));v=Math.min(v,inf,c[i]+Math.max(...Array.from(parts.values(),b=>V(b,U^(1<<i)))))}
 mem.set(k,v);return v}
 let v=V(A,F);return {value:v===inf?null:v,states:mem.size,V,inf,A,F};
}
function cover(X,c){let n=c.length,v=Infinity,best=null;for(let S=0;S<1<<n;S++){let w=sum(c.filter((_,i)=>S>>i&1));if(w>=v)continue;if(X.slice(1).every(row=>row.some((x,i)=>S>>i&1&&x!==X[0][i]))){v=w;best=Array.from({length:n},(_,i)=>i).filter(i=>S>>i&1)}}return {value:best===null?null:v,selected:best}}
function binding(X,q,c){return JSON.stringify(["NX01/anchor-packing/v1",X,q,c,0])}
 // An independent source-bound receiver. BigInt arithmetic for rational dual feasibility.
function verify(X,q,c,p){
 try{
 const N=q.length,n=c.length;
 if(!N||!n||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(x=>Number.isSafeInteger(x)&&x>0)||!p||p.scope!==binding(X,q,c))return null;
 const {a,den,weights,selected}=p;if(!Number.isSafeInteger(a)||a<0||a>=N||!Number.isSafeInteger(den)||den<=0||!Array.isArray(weights)||!Array.isArray(selected))return null;
 let seen=new Set(),w=Array(n).fill(0n),s=0n;
 for(let item of weights){if(!Array.isArray(item)||item.length!==2)return null;let [j,z]=item;if(!Number.isSafeInteger(j)||j<0||j>=N||q[j]===q[a]||seen.has(j)||!Number.isSafeInteger(z)||z<=0)return null;seen.add(j);s+=BigInt(z);for(let i=0;i<n;i++)if(X[j][i]!==X[a][i])w[i]+=BigInt(z)}
 if(w.some((z,i)=>z>BigInt(c[i])*BigInt(den)))return null;
 let S=new Set();for(let i of selected){if(!Number.isSafeInteger(i)||i<0||i>=n||S.has(i))return null;S.add(i)}
 for(let x=0;x<N;x++)for(let y=x+1;y<N;y++)if(q[x]!==q[y]&&!selected.some(i=>X[x][i]!==X[y][i]))return null;
 let upper=selected.reduce((a,i)=>a+BigInt(c[i]),0n),lower=(s+BigInt(den)-1n)/BigInt(den);
 if(lower>upper)return null;
 return {lower:String(lower),upper:String(upper),exact:lower===upper};
 }catch{return null}
}
function produce(X,q,c,selected){let remaining=c.slice(),weights=[];for(let j=1;j<X.length;j++){let d=c.map((_,i)=>i).filter(i=>X[j][i]!==X[0][i]);if(!d.length)continue;let z=Math.min(...d.map(i=>remaining[i]));if(z){weights.push([j,z]);for(let i of d)remaining[i]-=z}}return {scope:binding(X,q,c),a:0,den:1,weights,selected}}
for(let M=0;M<512;M++){
 const X=[[0,0,0],...Array.from({length:3},(_,j)=>Array.from({length:3},(_,i)=>(M>>(3*j+i))&1))],q=[0,1,1,1];
 for(let c of [[1,1,1],[1,2,3],[3,2,1]]){
 let t=Date.now(),o=oracle(X,q,c);stats.oracleMs+=Date.now()-t;t=Date.now();let C=cover(X,c);stats.coverMs+=Date.now()-t;assert(o.value===C.value,"set cover reduction");stats.coverCases++;
 if(C.value===null){stats.impossible++;continue}
 t=Date.now();let p=produce(X,q,c,C.selected),r=verify(X,q,c,p);stats.packingMs+=Date.now()-t;assert(r&&Number(r.lower)<=C.value&&Number(r.upper)===C.value,"packing soundness");stats.packingChecks++;stats.exactPacking+=r.exact;stats.strictPacking+=!r.exact;
 let bad=JSON.parse(JSON.stringify(p));bad.scope+=" ";assert(!verify(X,q,c,bad),"source scope");stats.mutationRejects++;
 bad=JSON.parse(JSON.stringify(p));bad.weights.push([0,1]);assert(!verify(X,q,c,bad),"same-query weight");stats.mutationRejects++;
 bad=JSON.parse(JSON.stringify(p));bad.selected=[];assert(!verify(X,q,c,bad),"invalid upper");stats.mutationRejects++;
 }
}
const panel=[];
for(let n=1;n<=16;n++){
 const X=[Array(n).fill(0),...Array.from({length:n},(_,j)=>Array.from({length:n},(_,i)=>Number(i===j)))],q=[0,...Array(n).fill(1)],c=Array(n).fill(1),F=(1<<n)-1;
 const p=produce(X,q,c,Array.from({length:n},(_,i)=>i)),t=Date.now(),r=verify(X,q,c,p),ms=Date.now()-t;assert(r&&r.exact&&r.lower===String(n),"star exact");
 // Independently enumerate the forced losing proof reachable under all affordable actions.
 // On an anchor-only history, success branch 1 is terminal, hence only branch 0 can witness failure.
 let seen=new Set(),edges=0,stack=[F];while(stack.length){let U=stack.pop();if(seen.has(U))continue;seen.add(U);let left=pc(U)-1;assert(left>=0,"remaining");if(!left)continue;for(let i=0;i<n;i++)if(U>>i&1){edges++;stack.push(U^(1<<i))}}
 assert(seen.size===2**n-1,"forced nodes");assert(edges===n*(2**(n-1)-1),"forced edges");stats.forcedNodes+=seen.size;stats.forcedEdges+=edges;
 if(n<=10){let o=oracle(X,q,c);assert(o.value===n,"explicit oracle star");for(let U of seen){let B=1;for(let i=0;i<n;i++)if(U>>i&1)B|=1<<(i+1);assert(o.V(B,U)===pc(U),"forced node losing at budget |U|-1")}}
 let bad=JSON.parse(JSON.stringify(p));bad.weights[0][1]++;assert(!verify(X,q,c,bad),"overpacked");stats.mutationRejects++;
 panel.push({n,explicitCells:(n+1)*n,forcedLowerNodes:seen.size,forcedEdges:edges,dualWeights:p.weights.length,upperLabels:p.selected.length,receiptAsciiBytes:JSON.stringify(p).length,verifyMs:ms,explicitOracle:n<=10});
}
// K4 vertex cover: rows are six edges; any dual feasible solution <=2 by summing the 4 capacity constraints; uniform 1/3 attains 2.
let X=[Array(4).fill(0)];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)X.push(Array.from({length:4},(_,k)=>Number(k===i||k===j)));
let q=[0,...Array(6).fill(1)],c=Array(4).fill(1),o=oracle(X,q,c),C=cover(X,c),p={scope:binding(X,q,c),a:0,den:3,weights:Array.from({length:6},(_,j)=>[j+1,1]),selected:C.selected},r=verify(X,q,c,p);assert(o.value===3&&r.lower==="2"&&r.upper==="3"&&!r.exact,"integrality gap");
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",stats,panel,negative:{K4:{optimum:o.value,bestLPBound:2,receipt:r}},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01 P3/G0, 2026-12-08. Parent 86b61817abe1abcbf8294218f006d6acdff4c48b. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27. ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE; not FORMAL. Scope: explicit finite nonempty deterministic nondestructive labelled one-shot observations, positive integer paid costs, no erasures. General anchor lower bound: choose source state a, nonnegative rational weights lambda_y on q(y)!=q(a), satisfying for each sensor i sum_{y:f_i(y)!=f_i(a)} lambda_y <= c_i. Along the actual transcript at a every opposite-query y must be separated by at least one chosen sensor, else same transcript leads to same output. Summing the inequalities over paid labels on that path gives cost >= sum lambda. Integer optimum >= ceil(sum lambda). Upper bound: a fixed set of sensors separating every different-query pair has cost sum c_i. Receiver accepts exact optimum only when lower=upper; external source binding includes no-erasure profile, table, query and cost. It uses exact BigInt rational numerator checks, not producer/oracle. General certificate is sound but incomplete; does not reconstruct full state, only query. No positive-erasure claim in this receipt.

Set cover equivalence: choose anchor a with q(a)=0 and all other rows q=1; arbitrary incidence matrix for other rows, anchor all zeros. For any exact adaptive strategy its all-zero path must hit every incidence row; conversely read any hitting set, return 1 on first nonzero output, 0 otherwise. Thus adaptive worst-case optimum equals minimum weighted set cover, and fixed optimum equals same. The decision version on this explicit profile is NP-complete (set cover reduction and subset witness); not a P=NP result. Reference: Karp (1972), doi:10.1007/978-1-4684-2001-2_9. Packing is classical weak LP duality (Vazirani, Approximation Algorithms, ch.13). Related decision tree hardness Hyafil/Rivest (1976), doi:10.1016/0020-0190(76)90095-8, different objective (expected identification cost). No priority claim.

Exact representation-size separation for PREVIOUS SOURCE-SLICE FORMAT: n+1 source rows 0,e_1,...,e_n, q(0)=0, q(e_i)=1, unit costs, budget n-1. Every nonempty remaining label set U reached along zero outcomes has belief {0} union {e_i:i in U}, remaining budget |U|-1, and is losing. For |U|>=2 every unused action affordable; its 1 outcome is terminal winning, its 0 outcome is the unique losing child. Thus any valid negative slice of prior format must include every nonempty U (induction by cardinality), exactly 2^n-1 distinct mandatory state variables; each non-singleton U contributes |U| forced child edges, total n(2^(n-1)-1). Equality by construction. This lower bound is ONLY for that per-state rule schema without new inference/quotient rules, not LRAT generally or all proofs. Its explicit source size is n(n+1) cells. The new packing receipt uses n unit weights and n upper labels, O(n log n) payload bits excluding source and scope copy, polynomial source verification (current implementation checks all unequal-query pairs). n=16 panel is structural enumeration, outside prior JS binder n<=12 scope, no claim original checker replayed at n=16. K4 vertex cover countermodel: six edge rows and four vertex sensors. Each row uses two vertices, so summing four capacity constraints gives 2 sum lambda<=4; 1/3 per edge attains 2. Integer optimum 3. Even rounded LP lower is insufficient. Do not label nonmatching receipts exact.

Actual finite panel: all 512 labelled 3x3 incidence matrices, three cost vectors each; distinct general Bellman reference vs enumerated covers; greedy dual producer and separately coded receiver. For n<=10 star panel additionally checks every forced state against explicit Bellman. For larger stars enumerate forced subgraph only; no proof search/benchmark against prior external checker. Negative controls wrong scope, same-query weights, empty upper set, overpacking. K4 bound analytically derived and witness checked. Timings Date.now single run, not a robust comparison; peak RAM, energy, discovery, dependency verification and strongest equal-assurance end-to-end costs NOT MEASURED. Scope includes full source; cannot claim total receipt O(n log n). Actual independent formally verified checker still unavailable: upstream cake_lpr pin 033aad53d1733bd4b8ca41cf6f1b5fb5d84f8de2 manifest and Makefile were retrieved through connector; raw assembly URLs inaccessible, no local lean/lake/coqc/cake_lpr/lrat-check/cadical binary. No verified checker execution or checked proof. Reference Tan/Heule/Myreen (2021) https://research.chalmers.se/en/publication/531575 ; LRAT doi:10.1007/978-3-319-63046-5_14. Original OMEGA-006 and full archive not recovered, actual Olivia/Corsa not called. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. NEXT: prove the packing inference in trusted core, compose with general budget proof as optional sound bound (never replace complete fallback); preserve exact serialized CNF binding and replay independent verified LRAT when dependency obtainable. No merge.
Actual output:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",
  "stats": {
    "coverCases": 1536,
    "impossible": 507,
    "packingChecks": 1029,
    "exactPacking": 933,
    "strictPacking": 96,
    "mutationRejects": 3103,
    "forcedNodes": 131054,
    "forcedEdges": 982905,
    "coverMs": 13,
    "oracleMs": 42,
    "packingMs": 11
  },
  "panel": [
    {
      "n": 1,
      "explicitCells": 2,
      "forcedLowerNodes": 1,
      "forcedEdges": 0,
      "dualWeights": 1,
      "upperLabels": 1,
      "receiptAsciiBytes": 109,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 2,
      "explicitCells": 6,
      "forcedLowerNodes": 3,
      "forcedEdges": 2,
      "dualWeights": 2,
      "upperLabels": 2,
      "receiptAsciiBytes": 131,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 3,
      "explicitCells": 12,
      "forcedLowerNodes": 7,
      "forcedEdges": 9,
      "dualWeights": 3,
      "upperLabels": 3,
      "receiptAsciiBytes": 157,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 4,
      "explicitCells": 20,
      "forcedLowerNodes": 15,
      "forcedEdges": 28,
      "dualWeights": 4,
      "upperLabels": 4,
      "receiptAsciiBytes": 187,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 5,
      "explicitCells": 30,
      "forcedLowerNodes": 31,
      "forcedEdges": 75,
      "dualWeights": 5,
      "upperLabels": 5,
      "receiptAsciiBytes": 221,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 6,
      "explicitCells": 42,
      "forcedLowerNodes": 63,
      "forcedEdges": 186,
      "dualWeights": 6,
      "upperLabels": 6,
      "receiptAsciiBytes": 259,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 7,
      "explicitCells": 56,
      "forcedLowerNodes": 127,
      "forcedEdges": 441,
      "dualWeights": 7,
      "upperLabels": 7,
      "receiptAsciiBytes": 301,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 8,
      "explicitCells": 72,
      "forcedLowerNodes": 255,
      "forcedEdges": 1016,
      "dualWeights": 8,
      "upperLabels": 8,
      "receiptAsciiBytes": 347,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 9,
      "explicitCells": 90,
      "forcedLowerNodes": 511,
      "forcedEdges": 2295,
      "dualWeights": 9,
      "upperLabels": 9,
      "receiptAsciiBytes": 397,
      "verifyMs": 0,
      "explicitOracle": true
    },
    {
      "n": 10,
      "explicitCells": 110,
      "forcedLowerNodes": 1023,
      "forcedEdges": 5110,
      "dualWeights": 10,
      "upperLabels": 10,
      "receiptAsciiBytes": 452,
      "verifyMs": 1,
      "explicitOracle": true
    },
    {
      "n": 11,
      "explicitCells": 132,
      "forcedLowerNodes": 2047,
      "forcedEdges": 11253,
      "dualWeights": 11,
      "upperLabels": 11,
      "receiptAsciiBytes": 512,
      "verifyMs": 0,
      "explicitOracle": false
    },
    {
      "n": 12,
      "explicitCells": 156,
      "forcedLowerNodes": 4095,
      "forcedEdges": 24564,
      "dualWeights": 12,
      "upperLabels": 12,
      "receiptAsciiBytes": 576,
      "verifyMs": 0,
      "explicitOracle": false
    },
    {
      "n": 13,
      "explicitCells": 182,
      "forcedLowerNodes": 8191,
      "forcedEdges": 53235,
      "dualWeights": 13,
      "upperLabels": 13,
      "receiptAsciiBytes": 644,
      "verifyMs": 0,
      "explicitOracle": false
    },
    {
      "n": 14,
      "explicitCells": 210,
      "forcedLowerNodes": 16383,
      "forcedEdges": 114674,
      "dualWeights": 14,
      "upperLabels": 14,
      "receiptAsciiBytes": 716,
      "verifyMs": 0,
      "explicitOracle": false
    },
    {
      "n": 15,
      "explicitCells": 240,
      "forcedLowerNodes": 32767,
      "forcedEdges": 245745,
      "dualWeights": 15,
      "upperLabels": 15,
      "receiptAsciiBytes": 792,
      "verifyMs": 0,
      "explicitOracle": false
    },
    {
      "n": 16,
      "explicitCells": 272,
      "forcedLowerNodes": 65535,
      "forcedEdges": 524272,
      "dualWeights": 16,
      "upperLabels": 16,
      "receiptAsciiBytes": 872,
      "verifyMs": 0,
      "explicitOracle": false
    }
  ],
  "negative": {
    "K4": {
      "optimum": 3,
      "bestLPBound": 2,
      "receipt": {
        "lower": "2",
        "upper": "3",
        "exact": false
      }
    }
  },
  "elapsedMs": 285
}
*/
