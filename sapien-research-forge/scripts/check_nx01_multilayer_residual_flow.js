/* NX-01 P3 | 2026-12-30 | parent 39c307001c2a0609465491b908077742d02fcd31; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Prior variable-residual count blob 886237e1ae698dee8aebdb49e644b94eada00a71, ordered q-ary projection blob 7200539e84346c7e989a06709d31d249a93d042f, historical q-ary count revision d010c086350778f9b96356bce40cca22bf050dcb (script blob 9a9ebeb94566eb6f089e6be977c227a97da71778, report blob eab05383fd0885e31fafbee14ff30b03aef0ca0e). Historical counts, not original ordered CNF bytes; no historical CNF/LRAT claim. This is a new scoped extension of the live variable-residual checkpoint, not a repeated ordered-CNF test.
Types: a total finite function of d input symbols, fixed layered labeled memory widths, total set-valued transitions, every possible run must return the source output; final memory labels are fixed outputs. At a cut, partition prefixes by their complete residual function. If two different residuals shared a reachable memory state, the same distinguishing suffix would give the same nonempty output set for both, contradicting universal correctness. Therefore each reachable memory state has a unique residual owner. Each next residual class r has n_r=sum_c m_c * #{a: delta(c,a)=r} incoming live state/input rows, where m_c is the current live multiplicity. No live row can target a different class; each row and each live target column must be nonempty. The number of possibilities for each block is M(n,m)=sum_j (-1)^j C(m,j)(2^(m-j)-1)^n by inclusion-exclusion. For a target width w, live multiplicities h, u previous dead states and alphabet size A, the layer factor is w!/((w-sum h)! product h_r!) * product M(n_r,h_r) * (2^w-1)^(A*u). This partitions all labeled architectures exactly; no constraints on unreachable rows except totality. At final fixed output labels, all live rows are forced, dead rows arbitrary nonempty subsets of Z. By summing products of layer factors over positive profiles one obtains exact count; source graph and labeled multiplicities (or the incoming count vector n and previous width for future counting, since sum n=A*sum m) suffice. Not a proof of minimal metadata for all source graphs, no polynomial bound on profile enumeration, no rank/unrank implemented. Total reachable count and even unordered multiplicities fail: F(x,a,b)=x AND a, D=[[0,0],[0,1]], m=(1,2) vs (2,1), both sum3, n=(4,2) vs (5,1). With fixed A, fixed terminal transition table and fixed live target labeling (2,1), exact number of middle transition matrices 79 vs 241. Full 3-bit truth table census has independent explicit trajectory semantics; count recurrence uses residual graph, not the oracle.
Six-residual negative: X=0..5, Y=0..2, Z={0,1}, target bit_y(x); widths 5 vs 6. Any total universal nondeterministic correct solution permits choosing one successor per row; exhaustive deterministic first-selection maps plus suffix consistency suffice to reject width 5. Width 6 positive tested with actual masks; extra cross-class transition fails. This is a synthetic new source, not original OMEGA-006 or historical reproduction.
Classical antecedents: Finkbeiner/Schewe 2013 DOI 10.1007/s10009-012-0228-z; Abel/Reineke 2015 DOI 10.1109/ICCAD.2015.7372555; prior incidence-matrix reference Cameron/Prellberg/Stark 2006 DOI 10.37236/1111. No academic priority claim. Analytical candidate plus finite experiment; no formal proof, external LRAT, or agent invocation. No equal-assurance optimized baseline or acceleration claim. Separate coarse Date.now timings for enumeration, count, witness, width control; peak RAM, energy, discovery, dependency and physical copying costs NOT MEASURED. Original OMEGA-006 packet/translator and full companion archive unavailable; G0 OPEN, G1 LOCKED, NX-01 PARTIAL.
Actual V8 execution: {"status":"FINITE_PASS","candidates":59049,"valid":5404,"truthTables":256,"dpTerms":112,"censusMs":321,"countMs":8,"source":{"f":192,"R":[[192],[0,12],[0,3],[0,1]],"D":[[[0,1]],[[0,0],[0,1]],[[0,0],[1,1]]]},"fixedLabelCandidates":235298,"pair":[{"m":[1,2],"n":[4,2],"got":79,"expected":"79"},{"m":[2,1],"n":[5,1],"got":241,"expected":"241"}],"pairMs":1086,"width5Selections":15625,"width5Valid":0,"width6WordChecks":18,"crossClassMutationMismatches":1,"negativeMs":95,"elapsedMs":1510}
NEXT: identify when incoming count vectors are equivalent for future counting (weighted quotient), distinguish necessary vs sufficient metadata, then compare exact profile DP to optimized classical reference. No merge.
*/
console.log(JSON.stringify((function experiment(){
 const start=Date.now(), ok=(b,m)=>{if(!b)throw Error(m)}, seq=n=>Array.from({length:n},(_,i)=>i);
 const C=(n,k)=>{let v=1n;for(let j=1;j<=k;j++)v=v*BigInt(n-j+1)/BigInt(j);return v};
 function M(n,m){let v=0n;for(let j=0;j<=m;j++)v+=(j%2?-1n:1n)*C(m,j)*((1n<<BigInt(m-j))-1n)**BigInt(n);return v}
 function source(f){const R=[],D=[];for(let t=0;t<=3;t++){const len=2**(3-t),mask=(1<<len)-1;R.push([...new Set(seq(2**t).map(p=>(f>>(p*len))&mask))])}
 for(let t=0;t<3;t++){const len=2**(2-t),mask=(1<<len)-1;D.push(R[t].map(s=>[R[t+1].indexOf(s&mask),R[t+1].indexOf((s>>len)&mask)]))}
 return {R,D}}
 function profiles(k,w,p=[],left=w){if(!k)return [p];let r=[];for(let m=1;m<=left-k+1;m++)r.push(...profiles(k-1,w,[...p,m],left-m));return r}
 function incoming(D,m,k){let n=Array(k).fill(0);D.forEach((row,i)=>row.forEach(j=>n[j]+=m[i]));return n}
 const sum=a=>a.reduce((x,y)=>x+y,0);
 function weight(n,m,w,u){let l=w,v=1n;for(let i=0;i<m.length;i++){v*=C(l,m[i])*M(n[i],m[i]);l-=m[i]}return v*((1n<<BigInt(w))-1n)**BigInt(2*u)}
 let terms=0;
 function count(f,w1,w2){let {R,D}=source(f),n1=incoming(D[0],[1],R[1].length),v=0n;
 for(const m of profiles(R[1].length,w1)){const p=weight(n1,m,w1,0),n2=incoming(D[1],m,R[2].length);
 for(const h of profiles(R[2].length,w2)){terms++;v+=p*weight(n2,h,w2,w1-sum(m))*3n**BigInt(2*(w2-sum(h)))}}
 return v}
 function unpack(i,k,base){return seq(k).map(()=>{let x=i%base+1;i=Math.floor(i/base);return x})}
 function outputs(A,B,C,w1,w2){let f=0;for(let x=0;x<2;x++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){let out=0;for(let i=0;i<w1;i++)if(A[x]>>i&1)for(let j=0;j<w2;j++)if(B[2*i+a]>>j&1)out|=C[2*j+b];if(out!==1&&out!==2)return -1;f|=(out-1)<<(4*x+2*a+b)}return f}
 const hist=Array(256).fill(0);let candidates=0,valid=0;const t0=Date.now();
 for(let a=0;a<9;a++)for(let b=0;b<81;b++)for(let c=0;c<81;c++){candidates++;let f=outputs(unpack(a,2,3),unpack(b,4,3),unpack(c,4,3),2,2);if(f>=0){hist[f]++;valid++}}
 const censusMs=Date.now()-t0,t1=Date.now();for(let f=0;f<256;f++)ok(count(f,2,2)===BigInt(hist[f]),"count "+f);
 const countMs=Date.now()-t1;
 const f=192,{R,D}=source(f);ok(JSON.stringify(D[1])==="[[0,0],[0,1]]","source graph");
 let pair=[];const t2=Date.now();
 for(const A of [[1,6],[3,4]]){let m=A.map(x=>seq(3).filter(i=>x>>i&1).length),n=incoming(D[1],m,2),got=0;
 for(let b=0;b<7**6;b++){let B=unpack(b,6,7);if(B.reduce((x,y)=>x|y,0)!==7)continue;if(outputs(A,B,[1,1,1,1,2,2],3,3)===f)got++}
 let want=M(n[0],2)*M(n[1],1);ok(BigInt(got)===want,"fixed label continuation");pair.push({m,n,got,expected:String(want)})}
 ok(pair[0].got===79&&pair[1].got===241,"scalar counterexample");
 const pairMs=Date.now()-t2;
 // Six distinct three-bit residual rows. Any valid total universal relation permits selection of one successor.
 // Enumerate ALL selected deterministic first-transition maps, with a direct suffix consistency test.
 const target=[0,1,2,3,4,5].map(x=>seq(3).map(y=>(x>>y)&1));
 let width5=0,compatible=0;const t3=Date.now();
 for(let k=0;k<5**6;k++){const a=unpack(k,6,5);width5++;let seen=Array(15).fill(-1),good=true;for(let x=0;x<6;x++)for(let y=0;y<3;y++){let j=3*(a[x]-1)+y,v=target[x][y];if(seen[j]>=0&&seen[j]!==v)good=false;seen[j]=v}if(good)compatible++}
 ok(compatible===0,"width5");
 const A=[1,2,4,8,16,32], B=target.flatMap(row=>row.map(v=>1<<v));let positive=0,negative=0,mut=A.slice();mut[0]|=2;
 function probe(A,x,y){let out=0;for(let s=0;s<6;s++)if(A[x]>>s&1)out|=B[3*s+y];return out}
 for(let x=0;x<6;x++)for(let y=0;y<3;y++){const expected=1<<target[x][y];ok(probe(A,x,y)===expected,"width6");positive++;if(probe(mut,x,y)!==expected)negative++}
 ok(negative===1,"added cross-class transition");
 const negativeMs=Date.now()-t3;
 return {status:"FINITE_PASS",candidates,valid,truthTables:256,dpTerms:terms,censusMs,countMs,source:{f,R,D},fixedLabelCandidates:2*7**6,pair,pairMs,width5Selections:width5,width5Valid:compatible,width6WordChecks:positive,crossClassMutationMismatches:negative,negativeMs,elapsedMs:Date.now()-start};
})(),null,2));
