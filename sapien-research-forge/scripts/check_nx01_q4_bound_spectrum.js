/* NX-01 P3 | SYNTHETIC | 2026-12-30 | parent 0a7701dc00bda72dc6eb41bf007ef32ff5d8bb20 | PR #27
One directed two-read path, four input states, two suffix symbols, output alphabet Z4. Encoder maps each input to nonempty subsets of k labeled memory states; decoder maps each (memory,suffix) to nonempty subsets of Z4. Every path must satisfy each specified output; null imposes no restriction. Full source residual tuples (0,1),(0,2),(3,1),(3,2) are pairwise distinct but neither suffix alone distinguishes all four; any shared memory label forces identical specified tuples, so k>=4. k=4 forces a bijection and singleton decoders, exactly 4!=24 architectures. Relaxing the second observation of input 1 permits only merger with input 0 at k=3, exactly 3!=6. All counts include unreachable decoder freedom. 
For decoder type d, signature s(d) contains precisely inputs whose full partial tuple it satisfies; H(s) counts types. For every I, sum_{s superset I} H(s)=g(I), where g(I)=0 if a suffix has incompatible required values; otherwise product of (2^q-1) per unconstrained suffix, one per constrained suffix. Superset zeta matrix is unit triangular, hence these checks are necessary and sufficient for H, independent of enumerating decoder types. For U subset of inputs, B(U)=sum_I subset U g(I)=sum_s H(s)2^|U intersection s| counts all possible single labeled memory columns with encoder incidence confined to U. Inclusion-exclusion enforces every input has nonempty incidence: N(k)=sum_U (-1)^(n-|U|) B(U)^k. Aggregate equal positive bases and remove zeros; uniqueness follows from Vandermonde. Independent verifier binds external typed source/profile to H and entire canonical spectrum; recomputes projection from g rather than trusting H. Exact for this two-read model, NOT the preceding three-read polynomial chain nor original OMEGA-006; no LRAT, formal proof, agent invocation, or G0 closure. 
Producer enumerates (2^q-1)^2 decoder types; verifier uses subset completion counts and direct superset checks (O(3^n) additions if enumerating supersets, current loop O(4^n) checks); exact integer evaluation. Semantic reference exhaustively enumerates (2^k-1)^n encoders and counts completions without either formula. No speedup claim, RAM/energy/bit-operation/dependency/physical-copy costs NOT MEASURED. No novelty priority claim. Related: Witsenhausen 1976 DOI 10.1109/TIT.1976.1055607; Pnueli et al. 1998 translation validation. 
Executed result: {"cases":[{"source":"full","k":1,"count":"0","valid":0,"trials":1},{"source":"full","k":2,"count":"0","valid":0,"trials":81},{"source":"full","k":3,"count":"0","valid":0,"trials":2401},{"source":"full","k":4,"count":"24","valid":24,"trials":50625},{"source":"relaxed","k":1,"count":"0","valid":0,"trials":1},{"source":"relaxed","k":2,"count":"0","valid":0,"trials":81},{"source":"relaxed","k":3,"count":"6","valid":6,"trials":2401},{"source":"relaxed","k":4,"count":"6180","valid":132,"trials":50625}],"accepted":2,"rejected":64,"queries":8,"encoderTrials":106216,"spectra":[[["225","1"],["226","-4"],["227","6"],["228","-4"],["229","1"]],[["225","1"],["226","-3"],["227","3"],["228","-1"],["240","-1"],["241","2"],["243","-2"],["244","1"]]],"wallMs":94}
NEXT: bind three-read polynomial certificates to same external typed claim; historical original OMEGA-006 missing, G0 OPEN, G1 LOCKED, NX-01 PARTIAL.
*/
function experiment(){
"use strict";
const assert=(x,m)=>{if(!x)throw Error(m)};
const full=[[0,1],[0,2],[3,1],[3,2]], relaxed=[[0,1],[0,null],[3,1],[3,2]];
const q=4,n=4,limit=1<<n,D=(1<<q)-1,pc=x=>{let k=0;while(x){k++;x&=x-1}return k};
const profile="two-read-all-path-nonempty-q4-v1";
const add=(m,b,c)=>{const v=(m.get(b)||0n)+c;if(v)m.set(b,v);else m.delete(b)};
const canon=m=>[...m].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([b,c])=>[String(b),String(c)]);
function produce(F){
 const H=Array(limit).fill(0);
 for(let a=1;a<=D;a++)for(let b=1;b<=D;b++){let s=0;for(let x=0;x<n;x++)if((F[x][0]===null||a===1<<F[x][0])&&(F[x][1]===null||b===1<<F[x][1]))s|=1<<x;H[s]++}
 const M=new Map();
 for(let U=0;U<limit;U++){let B=0n;for(let s=0;s<limit;s++)B+=BigInt(H[s])*2n**BigInt(pc(s&U));add(M,B,(n-pc(U))%2?-1n:1n)}
 return {profile,source:JSON.stringify(F),H,spectrum:canon(M)};
}
// Independent count of decoder completions for required input subset.
function g(F,I){let ways=1;for(let j=0;j<2;j++){const values=new Set();for(let x=0;x<n;x++)if((I&(1<<x))&&F[x][j]!==null)values.add(F[x][j]);if(values.size>1)return 0;if(!values.size)ways*=D}return ways}
function verify(F,r){
 if(!r||r.profile!==profile||r.source!==JSON.stringify(F)||!Array.isArray(r.H)||r.H.length!==limit||r.H.some(h=>!Number.isInteger(h)||h<0||h>D*D))return false;
 // Superset zeta transform of H must match independently calculated g on every subset.
 for(let I=0;I<limit;I++){let sum=0;for(let s=0;s<limit;s++)if((s&I)===I)sum+=r.H[s];if(sum!==g(F,I))return false}
 const M=new Map();for(let U=0;U<limit;U++){let B=0n;for(let I=U;;I=(I-1)&U){B+=BigInt(g(F,I));if(I===0)break}add(M,B,(n-pc(U))%2?-1n:1n)}
 return JSON.stringify(canon(M))===JSON.stringify(r.spectrum);
}
function evaluate(r,k){return r.spectrum.reduce((a,[b,c])=>a+BigInt(c)*BigInt(b)**BigInt(k),0n)}
// Semantic reference: enumerate all nonempty encoder successor sets and count legal decoder
// completions directly from the source requirements, without g, H, zeta or inclusion-exclusion.
function brute(F,k){let count=0n,valid=0,trials=0;const masks=(1<<k)-1,E=Array(n);
 function go(i){if(i<n){for(let m=1;m<=masks;m++){E[i]=m;go(i+1)}return}trials++;
 let ways=1n;for(let label=0;label<k;label++)for(let j=0;j<2;j++){let out=-1;for(let x=0;x<n;x++)if((E[x]&(1<<label))&&F[x][j]!==null){if(out!==-1&&out!==F[x][j])return;out=F[x][j]}if(out===-1)ways*=BigInt(D)}valid++;count+=ways}
 go(0);return {count:String(count),valid,trials}}
 const start=Date.now(),out={cases:[],accepted:0,rejected:0,queries:0,encoderTrials:0};
 const receipts=[produce(full),produce(relaxed)];const sources=[full,relaxed];
 for(let i=0;i<2;i++){let F=sources[i],r=receipts[i];assert(verify(F,r),"valid");out.accepted++;
 function reject(m){assert(!verify(F,m),"mutation accepted");out.rejected++}
 const clone=()=>JSON.parse(JSON.stringify(r));
 for(let s=0;s<limit;s++){let m=clone();m.H[s]++;reject(m)}
 for(let z=0;z<r.spectrum.length;z++){let m=clone();m.spectrum[z][1]=String(BigInt(m.spectrum[z][1])+1n);reject(m);m=clone();m.spectrum.splice(z,1);reject(m)}
 let m=clone();m.profile+="x";reject(m);m=clone();m.source=receipts[1-i].source;reject(m);
 m=JSON.parse(JSON.stringify(receipts[1-i]));m.source=r.source;reject(m);
 for(let k=1;k<=4;k++){let b=brute(F,k);assert(BigInt(b.count)===evaluate(r,k),"semantic mismatch");out.queries++;out.encoderTrials+=b.trials;out.cases.push({source:i?"relaxed":"full",k,...b})}
 }
 assert(out.cases[2].count==="0"&&out.cases[3].count==="24"&&out.cases[6].count==="6","preregistered width controls");
 out.spectra=receipts.map(r=>r.spectrum);out.wallMs=Date.now()-start;return out;
}
console.log(JSON.stringify(experiment(),null,2));
