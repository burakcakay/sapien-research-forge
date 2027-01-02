/* NX-01 P3 | 2026-12-30 | parent 3f624160803ccc9356bb7d1934af42e90dd9486b | draft PR #27
SYNTHETIC continuation of check_nx01_decoder_signature_dp.js. Fixed first width w, arbitrary positive terminal width v, finite X,A,Y, binary partial F, nonempty set-valued transitions and decoder outputs, all-path correctness on defined cells. No original OMEGA-006 binding, no LRAT/formal proof, G0 OPEN/G1 LOCKED, NX-01 PARTIAL.
For each nonempty encoder E:X->P([w]) excluding empty, let R=[w]xA, U_(s,a)={(x,a):s in E(x)}. Each terminal decoder d:Y->{{0},{1},{0,1}} has signature s(d) of obligations it satisfies; compatible rows C_d={r:U_r subset s(d)}. Use the preceding intersection-signature DP to obtain multiplicities H(s). For a set J subset R of allowed row candidates, permit arbitrary subsets on J (including empty) and force rows outside J empty. Each labeled terminal decoder/state independently chooses whether it belongs to each compatible row in J, giving 2^|J intersect C_d| choices. Summing over decoders independently yields B_E(J)^v, B_E(J)=sum_s H(s)*2^|J intersect C_s|. Inclusion-exclusion on empty rows gives N(w,v)=sum_E sum_J (-1)^(|R|-|J|) B_E(J)^v. All decoder states including unused ones counted, all E rows nonempty by enumeration. Combine equal positive bases and discard zero coefficients. Unique canonical finite spectrum for fixed w: for difference with R' distinct positive bases, evaluation at v=1..R' is an invertible Vandermonde times invertible diagonal, hence an inequivalence has witness v<=R'. Minimal among finite distinct-base exponential representations, NOT minimum arbitrary data representation, not lossless reconstruction, not a compositional congruence across w.
Exact arithmetic upper bound after signature computation: O((2^w-1)^|X| * 2^(w|A|) * R_s * w|A|) elementary arithmetic/mask operations (loose), R_s realized signature count. Spectrum storage at most number of raw terms; v-independent construction. Evaluation uses exponentiation, bit cost grows with v. Compare previous histogram binom(v+R_s-1,R_s-1); this is a change of parameter dependence, not general speed superiority. Fixed w can be expensive, no optimized baseline measured. Direct full traversal checks small panels; explicit terminal assignment reference counts compatible rows independently for wider panel. Implementation uses small Number-indexed masks for w,v,row counts, not unbounded machine-size support. Width-four synthetic path F=[[0,1],[0,3],[2,1],[2,3]] has two noninjective suffix maps whose joint signatures separate every pair; any nonempty all-path executor gives deterministic selectors, so exhaustive deterministic width-three failure also rules out set-valued realization. Four-state permutation constructions and mutated encoders tested. No claim of historical source replay. Classical precursors: Bjorklund/Husfeldt/Koivisto, Set Partitioning via Inclusion-Exclusion, SIAM J Comput 2009 DOI 10.1137/070683933; Milch et al AAAI 2008 Counting Formulas. No priority claim.
Initial run failed at the counterexample assertion: v=1 cannot distinguish the two models at w=2. Corrected witness v=2; retained equality at v=1 as negative information, reran complete suite and brute controls. Coefficient mutations test evaluation sensitivity only, not independent production certificate rejection.
NEXT: avoid explicit first-encoder enumeration by grouping identical obligation row types; independent external-claim-bound receiver with exact coefficient verification and held-out equal-cost comparator. Peak RAM, energy, bit-operation cost, dependency and physical copying not measured; Date.now V8 wall times coarse, no speed claim. No other agents run.
Executed output: {"checks":324,"census":540432,"wideChecks":128,"wideAssignments":2332800,"mutations":130,"discoveryMs":32,"evalMs":5,"bruteMs":755,"referenceMs":11768,"collision":{"width1":[["3","1"],["4","-1"],["6","-1"],["8","1"]],"width2v1":"9","width2v2":["1197","1485"]},"large":{"signatures":16,"rawTerms":144,"nonzeroBases":18,"histograms":"3247943160","countBits":681,"buildMs":1,"evalMs":0},"path":{"width3":331776,"valid3":0,"positive":24,"positiveQueries":192,"mutatedBad":24},"totalMs":13054}
*/
function experiment(){
"use strict";
const S=n=>Array.from({length:n},(_,i)=>i), assert=(x,m)=>{if(!x)throw Error(m)}, add=(M,k,v)=>M.set(k,(M.get(k)||0n)+v), now=()=>Date.now();
const digits=(z,b,n,offset=0)=>S(n).map(()=>{const x=z%b+offset;z=Math.floor(z/b);return x});
const pop=n=>{let k=0;for(;n;n&=n-1)k++;return k};
function signature(F){
 const q=F.length,a=F[0].length,m=F[0][0].length,L=q*a;
 let H=new Map([[(1n<<BigInt(L))-1n,1n]]);
 for(let y=0;y<m;y++){const M=[1,2,3].map(b=>{let s=0n;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j][y]<0||b===(1<<F[x][j][y]))s|=1n<<BigInt(x*a+j);return s});const next=new Map();for(const [u,h] of H)for(const v of M)add(next,u&v,h);H=next}
 return H;
}
function spectrum(F,w){
 const q=F.length,a=F[0].length,H=signature(F),R=w*a,B=new Map();let terms=0;
 for(let i=0;i<((1<<w)-1)**q;i++){
  const E=digits(i,(1<<w)-1,q,1);
  const U=S(R).map(r=>{const s=Math.floor(r/a),j=r%a;let u=0n;for(let x=0;x<q;x++)if(E[x]>>s&1)u|=1n<<BigInt(x*a+j);return u});
  const compat=[...H].map(([sig,h])=>[U.reduce((k,u,r)=>k+((sig&u)===u?1<<r:0),0),h]);
  for(let J=0;J<1<<R;J++){let b=0n;for(const [mask,h] of compat)b+=h*(1n<<BigInt(pop(J&mask)));add(B,b,(R-pop(J))%2?-1n:1n);terms++}
 }
 for(const [b,c] of B)if(c===0n)B.delete(b);
 return {B,terms,signatures:H.size};
}
const value=(B,v)=>[...B].reduce((n,[b,c])=>n+c*b**BigInt(v),0n);
function brute(F,w,v){
 const q=F.length,a=F[0].length,m=F[0][0].length,e=(1<<w)-1,t=(1<<v)-1;let total=0n,census=0;
 for(let i=0;i<e**q;i++){const E=digits(i,e,q,1);for(let j=0;j<t**(w*a);j++){const T=digits(j,t,w*a,1);for(let k=0;k<3**(v*m);k++){
  const D=digits(k,3,v*m,1);census++;let good=true;
  for(let x=0;x<q&&good;x++)for(let b=0;b<a&&good;b++)for(let y=0;y<m&&good;y++){if(F[x][b][y]<0)continue;let out=0;for(let s=0;s<w;s++)if(E[x]>>s&1)for(let u=0;u<v;u++)if(T[s*a+b]>>u&1)out|=D[u*m+y];if(out!==(1<<F[x][b][y]))good=false}
  if(good)total++;
 }}}
 return {total,census};
}
function directTerminal(F,w,v){
 const q=F.length,a=F[0].length,m=F[0][0].length,e=(1<<w)-1;let total=0n,assignments=0;
 for(let i=0;i<e**q;i++){const E=digits(i,e,q,1);for(let k=0;k<3**(v*m);k++){const D=digits(k,3,v*m,1);assignments++;let ways=1n;
  for(let s=0;s<w;s++)for(let j=0;j<a;j++){let compatible=0;for(let u=0;u<v;u++){let ok=true;for(let x=0;x<q&&ok;x++)if(E[x]>>s&1)for(let y=0;y<m;y++)if(F[x][j][y]>=0&&D[u*m+y]!==1<<F[x][j][y]){ok=false;break}if(ok)compatible++}ways*=(1n<<BigInt(compatible))-1n}
  total+=ways;
 }}
 return {total,assignments};
}
const table=(z,m)=>{const f=digits(z,3,4*m,-1);return S(2).map(x=>S(2).map(a=>f.slice((2*x+a)*m,(2*x+a+1)*m)))};
let checks=0,census=0,wideChecks=0,wideAssignments=0,discoveryMs=0,evalMs=0,bruteMs=0,referenceMs=0,mutations=0;
for(let z=0;z<81;z++)for(let w=1;w<=2;w++){
 const F=table(z,1);let t=now();const {B}=spectrum(F,w);discoveryMs+=now()-t;
 for(let v=1;v<=2;v++){t=now();const n=value(B,v);evalMs+=now()-t;t=now();const r=brute(F,w,v);bruteMs+=now()-t;assert(n===r.total,"direct architecture mismatch");checks++;census+=r.census}
 if(B.size){const bad=new Map(B);const [b,c]=bad.entries().next().value;bad.set(b,c+1n);assert(value(B,1)!==value(bad,1),"coefficient mutation");mutations++}
}
for(let z=0;z<6561;z+=211)for(let w=1;w<=2;w++){const F=table(z,2);let t=now();const {B}=spectrum(F,w);discoveryMs+=now()-t;for(let v=3;v<=4;v++){t=now();const n=value(B,v);evalMs+=now()-t;t=now();const r=directTerminal(F,w,v);referenceMs+=now()-t;assert(n===r.total,"explicit terminal mismatch");wideChecks++;wideAssignments+=r.assignments}}
const F1=[[[0],[-1]],[[0],[-1]]],F2=[[[0],[-1]],[[-1],[-1]]];
const canonical=B=>[...B].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([b,c])=>[String(b),String(c)]);
assert(JSON.stringify(canonical(spectrum(F1,1).B))===JSON.stringify(canonical(spectrum(F2,1).B)),"width-one equivalence");
assert(JSON.stringify(canonical(signature(F1)))!==JSON.stringify(canonical(signature(F2))),"different signatures");
const c0=value(spectrum(F1,2).B,1),d0=value(spectrum(F2,2).B,1),c1=value(spectrum(F1,2).B,2),c2=value(spectrum(F2,2).B,2);assert(c0===d0&&c1!==c2,"composition distinction");assert(brute(F1,2,2).total===c1&&brute(F2,2,2).total===c2,"collision brute");
const large=S(2).map(x=>S(2).map(a=>S(20).map(y=>y===2*x+a?0:-1)));let t=now();const big=spectrum(large,2),largeBuildMs=now()-t;t=now();const huge=value(big.B,20),largeEvalMs=now()-t;assert(huge>0n,"large count");
let hist=1n;for(let i=1n;i<=15n;i++)hist=hist*(20n+i)/i;
const F=[[0,1],[0,3],[2,1],[2,3]];let width3=0,valid3=0,positive=0,positiveQueries=0,mutatedBad=0;
for(let e=0;e<3**4;e++){const E=digits(e,3,4);for(let d=0;d<4**6;d++){const D=digits(d,4,6);width3++;if(F.every((r,x)=>r.every((b,a)=>D[2*E[x]+a]===b)))valid3++}}
for(let e=0;e<4**4;e++){const E=digits(e,4,4);if(new Set(E).size!==4)continue;const D=Array(8);for(let x=0;x<4;x++)for(let a=0;a<2;a++)D[2*E[x]+a]=F[x][a];for(let x=0;x<4;x++)for(let a=0;a<2;a++){assert(D[2*E[x]+a]===F[x][a],"positive path");positiveQueries++}positive++;const bad=E.slice();bad[0]=bad[1];for(let x=0;x<4;x++)for(let a=0;a<2;a++)if(D[2*bad[x]+a]!==F[x][a])mutatedBad++}
assert(width3===331776&&valid3===0&&positive===24&&positiveQueries===192&&mutatedBad===24,"path width");
return {checks,census,wideChecks,wideAssignments,mutations,discoveryMs,evalMs,bruteMs,referenceMs,collision:{width1:canonical(spectrum(F1,1).B),width2v1:String(c0),width2v2:[String(c1),String(c2)]},large:{signatures:big.signatures,rawTerms:big.terms,nonzeroBases:big.B.size,histograms:String(hist),countBits:huge.toString(2).length,buildMs:largeBuildMs,evalMs:largeEvalMs},path:{width3,valid3,positive,positiveQueries,mutatedBad}};
}
console.log(JSON.stringify(experiment()));
