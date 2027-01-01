/* NX-01 P3 | 2027-01-01 | SYNTHETIC | parent 7109d8d94524025005d423ea8d307b3318ace765; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Delta after direct_pb_onehot_gap: source-derived weighted pair-conflict lower cut, general k, not solver proof log.
Typed partial F:X x S -> {0,1}; deterministic cut encoder X->[k], arbitrary query decoder, independent unit-cost deletion of defined cells. For i!=j define h_ij=#common defined suffixes with different values. A receipt is nonnegative integer doubled radii w_i with w_i+w_j<=2h_ij, bound L=ceil(sum of smallest n-k+1 w_i /2), 1<=k<n. Any feasible deletion has row deletion counts e_i. Same-label pair implies e_i+e_j>=h_ij>= (w_i+w_j)/2, since each differing shared suffix needs a distinct deleted endpoint cell. For each cluster C of size t>=2 sum over all pairs, divide by t-1: sum_C e_i>=sum_C w_i/2. At most k-1 singleton clusters (n>k); all w_i nonnegative. Summing yields global cut sum d>=L. This is an analytic argument, not formal. It holds for partial functions without invoking triangle inequality. Verification recomputes pair conflicts from trusted typed source and sorts w; O(n^2 m+n log n) elementary operations; receipt core n integer radii and L, plus scope, no enumeration of decoder centers. Exact scope uses canonical JSON array [F,k], not authentication or historical source identity. Source copy bytes are counted. The code uses doubled half-integer radii; no assertion that these optimize all rational radius vectors. Discovery may be exponential in this demonstration; no optimized producer benchmark.
Held-out q=6 directed path: root --i in Z6--> state i --two suffix digits in Z6--> terminal output bit. Queries 0..20 indexed by two digits; unused suffixes outside contract. Six disjoint coordinate blocks of lengths r=(1,2,3,4,5,6); each row has ones on its own block only. h_ij=r_i+r_j, w=2r. For 1<=k<6, keep k-1 largest rows as singleton exact decoders; all other rows share zero decoder, deleting their own ones. Lower equals upper sum of smallest 7-k radii. k=6 positive control zero. For k=3 lower=10 vs 7 from uniform min distance h=3 (prior uniform argument generalized using integer errors: a non-singleton t has min total 2t-1, and at most k clusters). Negative control T with pair-specific single shared conflict: each pair h=1, every valid radius vector sum<=3, so best doubled-radius bound <=2, while k=1 true cost=3. No general completeness. This illustrates shared-query geometry not exhausted by pairwise distances.
Census all 3x3 ternary partial matrices, k=1,2: search doubled radii 0..6, independent binary center-subset oracle, reject scope/overclaim/invalid radius mutations. Held-out partition oracle uses restricted growth strings and column-majority counts. Both producer and checker run V8, integer ms single execution. No academic novelty priority claim. Baselines: categorical clustering Fomin et al JCSS 136 (2023) 171-194; Koops et al CP2025 DOI 10.4230/LIPIcs.CP.2025.21 proof logging RoundingSat/Sat4j and formal VeriPB/CakePB (not executed). Main/PR comparison, open PR titles, parent, relevant prior scripts, G0 source binding and program PDF read; original OMEGA-006 packet and separate full evidence pack unavailable in this run. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. No Corsa/other agents or external proof checker executed, no speed promotion. Peak RAM, energy, bit complexity, physical copy, dependency acquisition, external solver costs NOT MEASURED. NEXT: combine radius cuts with independent query-disjoint packing to address strict triangle gap; translate to actual proof-logged PB inference and compare equal assurance if available.
Raw V8 execution: {"status":"FINITE_PASS","stats":{"matrices":19683,"contracts":39366,"centerSubsets":708588,"radiusVectors":6751269,"validVectors":83655,"checkedReceipts":39366,"tight":30384,"strict":8982,"mutations":118108},"held":[{"k":1,"opt":21,"scans":1,"lower":21,"uniformMinDistanceLower":11,"receiptASCII":308},{"k":2,"opt":15,"scans":32,"lower":15,"uniformMinDistanceLower":9,"receiptASCII":308},{"k":3,"opt":10,"scans":122,"lower":10,"uniformMinDistanceLower":7,"receiptASCII":308},{"k":4,"opt":6,"scans":187,"lower":6,"uniformMinDistanceLower":5,"receiptASCII":307},{"k":5,"opt":3,"scans":202,"lower":3,"uniformMinDistanceLower":3,"receiptASCII":307},{"k":6,"opt":0,"scans":203,"lower":0,"uniformMinDistanceLower":0,"receiptASCII":0}],"triangle":{"source":[[0,0,null],[1,null,0],[null,1,1]],"lower":2,"opt":3},"productionMs":299,"verifyMs":514,"oracleMs":1057}
*/
function run(){
"use strict";
const A=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>a.reduce((s,x)=>s+x,0), range=n=>Array.from({length:n},(_,i)=>i);
function dist(F,i,j){let d=0;for(let s=0;s<F[i].length;s++)if(F[i][s]!==null&&F[j][s]!==null&&F[i][s]!==F[j][s])d++;return d}
function bound(w,k){return Math.ceil((sum(w)-sum(w.slice().sort((a,b)=>b-a).slice(0,k-1)))/2)}
function verify(F,k,C){
  if(!Array.isArray(F)||!F.length||!Array.isArray(F[0])||!F[0].length||!F.every(r=>Array.isArray(r)&&r.length===F[0].length&&r.every(v=>v===0||v===1||v===null))||!Number.isInteger(k)||k<1||k>=F.length)return false;
  if(!C||C.scope!==JSON.stringify([F,k])||!Array.isArray(C.w)||C.w.length!==F.length||!C.w.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=2*F[0].length)||!Number.isSafeInteger(C.L))return false;
  for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let h=0;for(let s=0;s<F[0].length;s++){const x=F[i][s],y=F[j][s];h+=+(x!==null&&y!==null&&x!==y)}if(C.w[i]+C.w[j]>2*h)return false}
  const ordered=C.w.slice().sort((a,b)=>a-b);
  return C.L===Math.ceil(ordered.slice(0,F.length-k+1).reduce((a,b)=>a+b,0)/2);
}
function receipt(F,k,w){return {scope:JSON.stringify([F,k]),w:w.slice(),L:bound(w,k)}}
function centerOracle(F,k){const m=F[0].length,P=2**m,H=F.map(r=>range(P).map(p=>r.reduce((d,v,j)=>d+ +(v!==null&&v!==((p>>j)&1)),0)));let opt=Infinity,scans=0;const c=[];function rec(t){if(c.length===k){scans++;let z=0;for(const r of H)z+=Math.min(...c.map(p=>r[p]));opt=Math.min(opt,z);return}for(let i=t;i<=P-(k-c.length);i++){c.push(i);rec(i+1);c.pop()}}rec(0);return [opt,scans]}
function partitions(F,k){let best=Infinity,scans=0,c=[0];function rec(i,last){if(i===F.length){scans++;let cost=0;for(let a=0;a<=last;a++)for(let j=0;j<F[0].length;j++){let zero=0,one=0;for(let r=0;r<F.length;r++)if(c[r]===a){zero+=F[r][j]===0;one+=F[r][j]===1}cost+=Math.min(zero,one)}best=Math.min(best,cost);return}for(let a=0;a<=Math.min(last+1,k-1);a++){c[i]=a;rec(i+1,Math.max(a,last))}}rec(1,0);return [best,scans]}
let stats={matrices:0,contracts:0,centerSubsets:0,radiusVectors:0,validVectors:0,checkedReceipts:0,tight:0,strict:0,mutations:0};
let productionMs=0,verifyMs=0,oracleMs=0;const vals=[null,0,1];
for(let code=0;code<3**9;code++){
  let v=code,F=range(3).map(()=>range(3).map(()=>{let x=vals[v%3];v=Math.floor(v/3);return x}));stats.matrices++;
  let t=Date.now(),a=dist(F,0,1)*2,b=dist(F,0,2)*2,c=dist(F,1,2)*2,bs=[-1,-1],ws=[];
  for(let x=0;x<=6;x++)for(let y=0;y<=6;y++)for(let z=0;z<=6;z++){stats.radiusVectors++;if(x+y>a||x+z>b||y+z>c)continue;stats.validVectors++;const w=[x,y,z],s=x+y+z,L=[Math.ceil(s/2),Math.ceil((s-Math.max(x,y,z))/2)];for(let i=0;i<2;i++)if(L[i]>bs[i]){bs[i]=L[i];ws[i]=w}}
  productionMs+=Date.now()-t;
  for(let k=1;k<=2;k++){
    stats.contracts++;t=Date.now();const C=receipt(F,k,ws[k-1]);A(verify(F,k,C)&&C.L===bs[k-1],"receipt");stats.checkedReceipts++;
    A(!verify(F,k,{...C,L:C.L+1}),"overclaim");
    A(!verify(F,k,{...C,w:[7,...C.w.slice(1)]}),"radius mutation");
    A(!verify(F,k,{...C,scope:JSON.stringify([F,3-k])}),"scope mutation");stats.mutations+=3;
    verifyMs+=Date.now()-t;t=Date.now();const [opt,scans]=centerOracle(F,k);oracleMs+=Date.now()-t;stats.centerSubsets+=scans;A(C.L<=opt,"unsound bound");if(C.L===opt)stats.tight++;else stats.strict++;
  }
}
const r=[1,2,3,4,5,6],F=r.map((_,i)=>r.flatMap((w,j)=>Array(w).fill(+(i===j)))),w=r.map(x=>2*x),held=[];
for(let k=1;k<=6;k++){const [opt,scans]=partitions(F,k);const want=k===6?0:sum(r.slice(0,7-k));A(opt===want,"weighted onehot optimum");let C=k===6?null:receipt(F,k,w);if(C){A(verify(F,k,C)&&C.L===want,"weighted certificate");const altered=F.map(row=>row.slice());altered[0][0]=null;A(!verify(altered,k,C),"source scope");A(!verify(altered,k,receipt(altered,k,w)),"changed conflict");stats.mutations+=2}
held.push({k,opt,scans,lower:C?.L??0,uniformMinDistanceLower:k===6?0:2*(6-k+1)-1,receiptASCII:C?JSON.stringify(C).length:0})}
const T=[[0,0,null],[1,null,0],[null,1,1]],TC=receipt(T,1,[1,1,1]);A(verify(T,1,TC)&&TC.L===2&&centerOracle(T,1)[0]===3,"strict pairwise gap");
return {status:"FINITE_PASS",stats,held,triangle:{source:T,lower:TC.L,opt:3},productionMs,verifyMs,oracleMs};
}
console.log(JSON.stringify(run(),null,2));
