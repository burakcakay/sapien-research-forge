/* NX-01 P3 | 2026-12-30 | parent e806dfc1ef232e068599fddc03470eaf26bcfdd3; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: two-read directed path, fixed finite partial table F:X x Y -> {0,1} or undefined (-1), q=|X|, m=|Y|, labeled w memory states; total nonempty set-valued encoder A(x) and decoder B(s,y), including unused states and undefined cells. Universal correctness on defined source cells, not on undefined cells. Not original OMEGA-006.
Analytic proof candidate: for each I subset X, let g(I)=0 if some column contains both defined bits on I, else 3^(m-number of columns defined at least once on I). g(empty)=3^m. Each memory state s is uniquely described by its encoder column I={x:s in A(x)} and all m nonempty decoder output sets. Exactly g(I) decoder completions. Thus ordered w columns must cover X; inclusion-exclusion yields N_w=sum_{U subset X} (-1)^(q-|U|) (sum_{I subset U}g(I))^w. This counts every valid labeled architecture once, including dead states, not just deterministic selectors. Construct g by direct scan O(q*m*2^q), subset zeta O(q*2^q) integer additions and O(2^q) entries; integer bits, memory bytes, exponential arithmetic separate. For width w, evaluate at most 2^q powers via repeated squaring O(2^q log(w+1)) arithmetic ops. This avoids explicit width-dependent profile enumeration for this two-read scope, not general multi-layer case.
Signed spectrum C(b)=sum of signs for U with base b=sum_{I subset U}g(I). Remove zero coefficients and b=0 (w>=1). Two spectra with nonzero difference support R are equal on all positive widths iff difference vanishes on widths 1..R (Vandermonde determinant times product of positive distinct bases). A differing width <=R is an actual numerical witness. Histogram is canonical for count sequence, not lossless architecture or minimal bit encoding. Conflict graph determines feasibility (choose any encoder state per x; no conflicting x can share a state), but not counts; same graph/same table dimensions counterexample 18 vs 2. Witsenhausen 1976 doi:10.1109/TIT.1976.1055607; Bjorklund/Husfeldt 2006 https://eccc.weizmann.ac.il/eccc-reports/2006/TR06-044/index.html (classical independent-set cover inclusion-exclusion). Weighted decoder-completion application independently derived, no academic priority claim. Prior partial_five_pair_filter and two_read_memory_coloring cover feasibility not this count spectrum.
Synthetic q=9 distinct prefixes, one probe per unordered pair: lower endpoint output 0, upper 1, other rows undefined. q-1 selectors exhausted modulo label permutations by restricted growth partitions, raw output consistency checked; every valid set-valued architecture would admit a valid deterministic selector, so impossibility transfers. Positive q=9 and one-cell mutation (edge removal via agreeing outputs) at width 8, direct traversal. Distinct from q=8 total bit-probe census. At minimum width one block per required class (K9 or K9-edge); free decoder cells give factorial(w)*3^free. 
Experiment executed in isolated JS runtime, no other agents, formal checker or LRAT. Timings are coarse single-run phase times, not general speed claim; RAM/energy/bit-operation cost/dependency/physical copy/independent discovery NOT MEASURED. Pair comparisons use same spectrum evaluator, not an independent proof checker; small full encoder+decoder census independently checks numeric counts. No G0 closure or merge.
NEXT: extend weighted cover spectrum to multiple layers with explicit boundary of which decoder freedoms feed next stage; seek a sound counterexample to compositionality before any symbolic generalization. Compare weighted cover baseline under equal assurance. NX-01 PARTIAL; G0 OPEN/G1 LOCKED.
Actual result: {"status":"FINITE_PASS","tables":729,"checked":1458,"census":1600884,"valid":"36428","buildMs":7,"bruteMs":980,"pairs":3240,"equal":408,"unequal":2832,"maxWitness":2,"complementChecks":729,"pairMs":60,"counterexample":{"width":2,"counts":["18","2"]},"q9":{"neg":{"candidates":21146,"valid":0,"first":null},"pos":{"candidates":21147,"valid":1,"first":[0,1,2,3,4,5,6,7,8]},"removed":{"candidates":21146,"valid":1,"first":[0,0,1,2,3,4,5,6,7]},"p1":{"tested":72,"bad":0},"p2":{"tested":72,"bad":0},"mut":{"tested":72,"bad":8},"freeK":252,"freeM":217,"atomsK":10,"atomsM":17,"n8":"0","n9":"622757866649608402786930244817682637951700451622210538202389613446561605381353633015687925810411050657716261621659069471134080","m8":"1383033811562349588633504125049940856941313291625513795806685202000912363561869690829754938568088767146412160","partitionMs":354,"largeSpectrumMs":4}}
*/

function experiment(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)}, pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const now=()=>Date.now();
 function spectrum(F){
  const n=F.length,m=F[0].length,N=1<<n,a=Array(N).fill(0n);
  for(let s=0;s<N;s++){
   let free=0,ok=true;
   for(let j=0;j<m;j++){let v=0;for(let i=0;i<n;i++)if(s>>i&1){const d=F[i][j];if(d>=0)v|=1<<d}if(v===3){ok=false;break}if(v===0)free++}
   if(ok)a[s]=3n**BigInt(free);
  }
  for(let i=0;i<n;i++)for(let s=0;s<N;s++)if(s>>i&1)a[s]+=a[s^(1<<i)];
  const C=new Map();
  for(let s=0;s<N;s++){const b=a[s],sign=(n-pop(s))%2?-1n:1n;C.set(b,(C.get(b)||0n)+sign)}
  return new Map([...C].filter(([b,c])=>b!==0n&&c!==0n));
 }
 const count=(C,w)=>[...C].reduce((s,[b,c])=>s+c*b**BigInt(w),0n);
 const compare=(a,b)=>{const keys=new Set([...a.keys(),...b.keys()]);const d=new Map([...keys].map(k=>[k,(a.get(k)||0n)-(b.get(k)||0n)]).filter(([,c])=>c!==0n));for(let w=1;w<=d.size;w++){let v=count(d,w);if(v!==0n)return w}assert(d.size===0,"Vandermonde bound");return null};
 function brute(F,w){
  const n=F.length,m=F[0].length,b=(1<<w)-1,decN=3**(w*m),encN=b**n;
  let total=0n,candidates=0;const A=Array(n),D=Array(w*m);
  for(let e=0;e<encN;e++){let z=e;for(let i=0;i<n;i++){A[i]=1+z%b;z=Math.floor(z/b)}
   for(let d=0;d<decN;d++){let z=d;for(let i=0;i<D.length;i++){D[i]=1+z%3;z=Math.floor(z/3)}
    let ok=true;for(let x=0;x<n&&ok;x++)for(let y=0;y<m&&ok;y++)if(F[x][y]>=0){
     let out=0;for(let s=0;s<w;s++)if(A[x]>>s&1)out|=D[s*m+y];if(out!==(1<<F[x][y]))ok=false;
    }if(ok)total++;candidates++;
   }
  }return {total,candidates};
 }
 const tables=[];for(let i=0;i<729;i++){let z=i;const F=Array.from({length:3},()=>Array.from({length:2},()=>{let v=z%3-1;z=Math.floor(z/3);return v}));tables.push(F)}
 let census=0,checked=0,valid=0n,ts=now();const specs=tables.map(spectrum);const buildMs=now()-ts;ts=now();
 for(let i=0;i<tables.length;i++)for(let w=1;w<=2;w++){const r=brute(tables[i],w);assert(r.total===count(specs[i],w),"exhaustive architecture mismatch");census+=r.candidates;checked++;valid+=r.total}
 const bruteMs=now()-ts;ts=now();
 let pairs=0,equal=0,unequal=0,maxWitness=0;
 // All pairs among first 81 tables plus deliberately compare every table to its output-complement.
 for(let i=0;i<81;i++)for(let j=i+1;j<81;j++){let w=compare(specs[i],specs[j]);if(w===null){equal++;for(let k=1;k<=8;k++)assert(count(specs[i],k)===count(specs[j],k),"eq check")}else{unequal++;maxWitness=Math.max(maxWitness,w);assert(count(specs[i],w)!==count(specs[j],w),"witness");for(let k=1;k<w;k++)assert(count(specs[i],k)===count(specs[j],k),"first witness")}pairs++}
 for(let i=0;i<tables.length;i++){let F=tables[i].map(r=>r.map(x=>x<0?x:1-x));assert(compare(specs[i],spectrum(F))===null,"output complement invariance")}
 const pairMs=now()-ts;
 const F0=[[0,-1],[1,-1]],F1=[[0,0],[1,0]], C0=spectrum(F0),C1=spectrum(F1);
 assert(count(C0,2)===18n&&count(C1,2)===2n&&brute(F0,2).total===18n&&brute(F1,2).total===2n,"conflict graph counterexample");
 const edgeTable=n=>{let es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)es.push([i,j]);return Array.from({length:n},(_,x)=>es.map(([i,j])=>x===i?0:x===j?1:-1))};
 const K=edgeTable(9),Kminus=K.map(r=>r.slice());Kminus[1][0]=0;
 // Symmetry-reduced deterministic selector enumeration. Raw partial outputs, not graph coloring code.
 function partitionCensus(F,max){
  const n=F.length,m=F[0].length,labels=Array(n).fill(0);let candidates=0,valid=0,first=null;
  function rec(i,used){if(i===n){candidates++;const D=Array(used*m).fill(-1);let ok=true;for(let x=0;x<n&&ok;x++)for(let y=0;y<m;y++)if(F[x][y]>=0){let k=labels[x]*m+y;if(D[k]>=0&&D[k]!==F[x][y]){ok=false;break}D[k]=F[x][y]}if(ok){valid++;if(!first)first=labels.slice()}return}
   for(let c=0;c<Math.min(used+1,max);c++){labels[i]=c;rec(i+1,Math.max(used,c+1))}}
  rec(0,0);return {candidates,valid,first};
 }
 ts=now();const neg=partitionCensus(K,8),pos=partitionCensus(K,9),removed=partitionCensus(Kminus,8);const partitionMs=now()-ts;
 assert(neg.candidates===21146&&neg.valid===0&&pos.candidates===21147&&pos.valid===1&&removed.valid===1,"q9 partition control");
 function execute(F,labels,w,mutation=false){
  const m=F[0].length,D=Array(w*m).fill(3),A=labels.map(x=>1<<x);
  for(let x=0;x<F.length;x++)for(let y=0;y<m;y++)if(F[x][y]>=0)D[labels[x]*m+y]=1<<F[x][y];
  if(mutation)A[0]|=1<<labels[2];
  let tested=0,bad=0;for(let x=0;x<F.length;x++)for(let y=0;y<m;y++)if(F[x][y]>=0){let out=0;for(let s=0;s<w;s++)if(A[x]>>s&1)out|=D[s*m+y];tested++;if(out!==1<<F[x][y])bad++}return {tested,bad};
 }
 const p1=execute(K,pos.first,9),p2=execute(Kminus,removed.first,8),mut=execute(K,pos.first,9,true);
 assert(p1.bad===0&&p2.bad===0&&mut.bad>0,"direct traversal controls");
 ts=now();const CK=spectrum(K),CM=spectrum(Kminus),n8=count(CK,8),n9=count(CK,9),m8=count(CM,8);
 const factorial=n=>{let v=1n;for(let i=2;i<=n;i++)v*=BigInt(i);return v};
 // At minimum width all selected blocks are forced, every unspecified decoder cell has 3 choices.
 const freeFor=(F,labels,w)=>{const touched=new Set();for(let x=0;x<F.length;x++)for(let y=0;y<F[0].length;y++)if(F[x][y]>=0)touched.add(labels[x]+":"+y);return w*F[0].length-touched.size};
 const freeK=freeFor(K,pos.first,9),freeM=freeFor(Kminus,removed.first,8);
 assert(n8===0n&&n9===factorial(9)*3n**BigInt(freeK)&&m8===factorial(8)*3n**BigInt(freeM),"q9 exact count");
 const largeSpectrumMs=now()-ts;
 return {status:"FINITE_PASS",tables:tables.length,checked,census,valid:String(valid),buildMs,bruteMs,pairs,equal,unequal,maxWitness,complementChecks:tables.length,pairMs,counterexample:{width:2,counts:["18","2"]},q9:{neg,pos,removed,p1,p2,mut,freeK,freeM,atomsK:CK.size,atomsM:CM.size,n8:String(n8),n9:String(n9),m8:String(m8),partitionMs,largeSpectrumMs}};
}
console.log(JSON.stringify(experiment(),null,2));
