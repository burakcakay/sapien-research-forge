/* NX-01 P3 | 2026-12-30 | parent 2fb0fa85c42c0838331afbb7e3d67549f30a4018; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Parent row-width blob 7664c03c89baac5a62a305ca296cfdace6adcf31; earlier integrated codec d76a75498a174ec0fbc392354ea8f96ca8081200.
Synthetic two-step total universal contract: X={0,1,2,3}, Y={0,1}, Z={0,1}, labeled intermediate S of width w. A:X->nonempty subsets S, B:S x Y->nonempty subsets Z. Require union of B over A(x) equals singleton F(x,y). Not historical OMEGA-006 or LRAT.
Analytic: partition X into k equal-residual-row classes with sizes g_i. Reachable states have unique class ownership by totality and correctness; assign m_i>=1 distinct labeled states per class, leaving u=w-sum m_i dead. For each group, A is a g_i x m_i 0/1 incidence matrix with no zero row or column, M(g,m)=sum_j (-1)^j C(m,j)(2^(m-j)-1)^g. All live B rows are fixed by F. Dead B rows arbitrary nonempty outputs, radix (2^|Z|-1)^|Y|. Hence exact count by disjoint partitions. D(i,l)=sum_m C(l,m) M(g_i,m) D(i+1,l-m); base D(k,l)=(2^|Z|-1)^(|Y|l). O(k*w^2) arithmetic transitions and O(k*w) memo entries excluding exact integer and M precomputation costs. Count depends on multiplicity vector, not just quotient width. Example (1,3) vs (2,2) both width min 2, width3 counts 132 vs 96. Counterexample to using only k in lossless codec. F(x,y)=bit_y(x), four distinct rows: width3 impossible, width4 positive, extra edge rejected. Both suffixes required. Count is for full labeled architectures including dead B rows, but minimal quotient alone is only query-sufficient. No general multi-layer integration or rank/unrank implemented. Related classical antecedents Bryant 1986 DOI 10.1109/TC.1986.1676819 and Cameron/Prellberg/Stark 2006 DOI 10.37236/1111. No priority claim. 
Actual V8 run: {"tested":1750329,"valid":28804,"countChecks":256,"panels":{"4":{"functions":4,"architecturesPerFunction":4537},"1,3":{"functions":48,"architecturesPerFunction":132},"2,2":{"functions":36,"architecturesPerFunction":96},"1,1,2":{"functions":144,"architecturesPerFunction":6},"1,1,1,1":{"functions":24,"architecturesPerFunction":0}},"dpTerms":864,"dpEntries":688,"synth":256,"wordChecks":2048,"negativeWidth3":0,"positiveWidth4":true,"extraEdgeRejected":true,"censusMs":135,"dpMs":2,"synthMs":1}
Single Date.now run, no equal-assurance speed benchmark, RAM/energy/dependency/physical copy costs unmeasured. No actual Olivia/Corsa, formal proof, historical binding or G0 promotion. NEXT: multi-layer incoming class-size vector sufficiency, compare with scalar reachable count and reject invalid merge; rank/unrank only after that. NX-01 PARTIAL, G0 OPEN/G1 LOCKED.
*/
console.log(JSON.stringify((function run(){
 const ok=(b,m)=>{if(!b)throw Error(m)},range=n=>Array.from({length:n},(_,i)=>i);
 const C=(n,k)=>{let z=1n;for(let i=1;i<=k;i++)z=z*BigInt(n-i+1)/BigInt(i);return z};
 function M(g,m){let a=0n;for(let j=0;j<=m;j++)a+=(j%2?-1n:1n)*C(m,j)*((1n<<BigInt(m-j))-1n)**BigInt(g);return a}
 function count(gs,w,y,z){let memo=new Map(),terms=0;function D(i,l){if(i===gs.length)return ((1n<<BigInt(z))-1n)**BigInt(y*l);if(l<gs.length-i)return 0n;let key=i+","+l;if(memo.has(key))return memo.get(key);let v=0n;for(let m=1;m<=l-(gs.length-i-1);m++){terms++;v+=C(l,m)*M(gs[i],m)*D(i+1,l-m)}memo.set(key,v);return v}return {N:D(0,w),terms,entries:memo.size}}
 const sizes=f=>{let a=[0,0,0,0];for(let x=0;x<4;x++)a[(f>>(2*x))&3]++;return a.filter(Boolean).sort((a,b)=>a-b)};
 const hist=Array(256).fill(0);let tested=0,valid=0;
 const start=Date.now();
 for(let b=0;b<729;b++){
  let v=b,B=range(6).map(()=>{let n=v%3+1;v=Math.floor(v/3);return n});
  const sig=Array(8).fill(-1);
  for(let s=1;s<8;s++){let o=[0,0];for(let i=0;i<3;i++)if(s&(1<<i))for(let y=0;y<2;y++)o[y]|=B[2*i+y];if(o.every(x=>x===1||x===2))sig[s]=(o[0]-1)+2*(o[1]-1)}
  for(let a=1;a<=7;a++)for(let c=1;c<=7;c++)for(let d=1;d<=7;d++)for(let e=1;e<=7;e++){tested++;if(Math.min(sig[a],sig[c],sig[d],sig[e])<0)continue;hist[sig[a]+4*sig[c]+16*sig[d]+64*sig[e]]++;valid++}
 }
 const censusMs=Date.now()-start;
 let panels={},dpTerms=0,dpEntries=0;const t=Date.now();
 for(let f=0;f<256;f++){let gs=sizes(f),r=count(gs,3,2,2);ok(r.N===BigInt(hist[f]),"count "+f);dpTerms+=r.terms;dpEntries+=r.entries;let k=gs.join(",");if(!panels[k])panels[k]={functions:0,architecturesPerFunction:hist[f]};panels[k].functions++}
 const dpMs=Date.now()-t;
 const F=228; // rows 0,1,2,3, i.e. x's low and high bits
 ok(sizes(F).length===4&&hist[F]===0,"width3 negative");
 function evaluates(A,B,w,f){for(let x=0;x<4;x++)for(let y=0;y<2;y++){let o=0;for(let s=0;s<w;s++)if(A[x]&(1<<s))o|=B[2*s+y];if(o!==(1<<((f>>(2*x+y))&1)))return false}return true}
 const pA=[1,2,4,8],pB=range(8).map(i=>1<<((F>>i)&1));
 ok(evaluates(pA,pB,4,F),"width4 positive");ok(!evaluates([3,2,4,8],pB,4,F),"edge mutation");
 ok(panels["1,3"].architecturesPerFunction===132&&panels["2,2"].architecturesPerFunction===96,"same minimum, different multiplicity");
 let synth=0;const st=Date.now();for(let f=0;f<256;f++){let r=range(4).map(x=>(f>>(2*x))&3),u=[...new Set(r)],A=r.map(x=>1<<u.indexOf(x)),B=u.flatMap(x=>[1<<(x&1),1<<((x>>1)&1)]);ok(evaluates(A,B,u.length,f),"synth");synth++}
 return {tested,valid,countChecks:256,panels,dpTerms,dpEntries,synth,wordChecks:2048,negativeWidth3:hist[F],positiveWidth4:true,extraEdgeRejected:true,censusMs,dpMs,synthMs:Date.now()-st};
})(),null,2));
