/* NX-01 P3 | 2026-12-31 Istanbul | SYNTHETIC | parent 4e2e1c4099deb67bc57355d24370b1ff4855f2ef | PR #27
Extends check_nx01_q4_bound_spectrum.js and check_nx01_encoder_column_spectrum.js. Three-read all-path nonempty typed model X=3,A=2,Y=2, output {0,1,2}, partial F (-1 unconstrained); labeled first/terminal widths w,v.
Proof: independent completion counts g(t) of every subset of obligations give unique signature multiplicities H by superset Mobius inversion. For U subset X and encoder column I subset U, define z_{I,j} component 1 iff I x {j} subset signature. K_U=sum_I product_j(Z^{z_{I,j}}-1). Inner inclusion-exclusion enforces all transition rows nonempty; outer IE on U enforces encoder rows nonempty. P_U=K_U^w, coordinate exponents <=wa. Encode with D=wa+1, exponent e in [0,D^R-1], coefficient bound C=2^{w(|U|+a)} from number of expanded signed terms. B=4C. Equality at B is exact: smallest nonzero difference coefficient abs<=2C<B cannot vanish mod B after dividing by its power. Receiver evaluates factored kernel directly, checks canonical rows/bounds/all U; rejects or UNKNOWN above cap; recomputes grouped b=sum_s H_s 2^{z_s} spectrum. Thus necessary/sufficient within supported capacity and trusted typed F,w; positive v arbitrary; no lossless architecture recovery. No trust in producer recurrence.
Independent semantic reference enumerates actual terminal decoder tuples, counts compatible nonempty transitions, positive subset-cover union DP over encoder columns, no signed IE, polynomial or signature counting. New q3 path has jointly distinct first residuals even though each A branch fails to distinguish all three. Full requires w>=3,v>=3; w=v=3 forces bijections and singleton transitions, 36 architectures. Dropping one obligation permits merger x0,x1 and two terminal types, 4 at w=v=2. Nonempty all-path permits deterministic selectors. Mutations include coherent reprojection and source rebinding.
First attempted run had empty spectrum mutation indexing error (w insufficient, spectrum legitimately empty), fixed by inserting false term in empty spectrum; full rerun. Classical antecedents Pnueli et al 1998 https://weizmann.elsevierpure.com/en/publications/translation-validation-2/ and Gribkoff et al 2014 https://proceedings.mlr.press/r12/gribkoff14a.html . No novelty claim. Bounded generated inputs, not hardened parser, exact arithmetic, no formal proof. Wall times single execution, verification timing good receipts only; no equal-assurance optimized baseline, RAM/energy/bit-op/dependency/physical copy unmeasured. No original OMEGA-006/LRAT, no other agents invoked. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. NEXT equal-assurance amortized cost vs optimized subset-cover DP, G0 lineage separate.
Executed result: {"accept":6,"reject":132,"checks":18,"terminalTuples":240198,"coefficientRows":1322,"produceMs":12,"verifyMs":11,"referenceMs":3858,"cases":[{"name":"full","w":1,"v":1,"count":"0"},{"name":"full","w":2,"v":1,"count":"0"},{"name":"full","w":3,"v":1,"count":"0"},{"name":"full","w":1,"v":2,"count":"0"},{"name":"full","w":2,"v":2,"count":"0"},{"name":"full","w":3,"v":2,"count":"0"},{"name":"full","w":1,"v":3,"count":"0"},{"name":"full","w":2,"v":3,"count":"0"},{"name":"full","w":3,"v":3,"count":"36"},{"name":"relaxed","w":1,"v":1,"count":"0"},{"name":"relaxed","w":2,"v":1,"count":"0"},{"name":"relaxed","w":3,"v":1,"count":"0"},{"name":"relaxed","w":1,"v":2,"count":"0"},{"name":"relaxed","w":2,"v":2,"count":"4"},{"name":"relaxed","w":3,"v":2,"count":"204"},{"name":"relaxed","w":1,"v":3,"count":"0"},{"name":"relaxed","w":2,"v":3,"count":"744"},{"name":"relaxed","w":3,"v":3,"count":"152964"}],"maxReceiptBytes":6671,"totalMs":4049}
*/
function experiment(){
"use strict";
const start=Date.now(), A=(v,m)=>{if(!v)throw Error(m)}, R=n=>Array.from({length:n},(_,i)=>i), pc=n=>{let c=0;for(;n;n&=n-1)c++;return c}, copy=x=>JSON.parse(JSON.stringify(x)), eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const q=3,n=3,a=2,m=2,L=64,Q=7,profile="three-read-all-path-nonempty-q3-v1";
const F0=[[[0,0],[0,0]],[[0,0],[2,0]],[[1,0],[0,0]]],F1=copy(F0);F1[1][1][0]=-1;
const ds=R(49).map(t=>[t%7+1,Math.floor(t/7)+1]);
const add=(M,k,c)=>{let z=(M.get(k)||0n)+c;if(z)M.set(k,z);else M.delete(k)};
const rows=M=>[...M].sort(([x],[y])=>x<y?-1:x>y?1:0).map(([x,c])=>[String(x),String(c)]);
const sign=(x,y)=>pc(x)%2===y%2?1n:-1n;
function project(H,P,w){let M=new Map(),D=BigInt(w*a+1);for(let U=0;U<8;U++)for(const [e,c] of P[U]){let k=BigInt(e),b=0n;for(const [s,h] of H){b+=BigInt(h)*(1n<<(k%D));k/=D}add(M,b,BigInt(c)*sign(U,n))}return rows(M)}
function produce(F,w){
 let h=new Map();for(const d of ds){let s=0;for(let x=0;x<n;x++)for(let j=0;j<a;j++)if(F[x][j].every((v,y)=>v<0||d[y]===1<<v))s|=1<<(a*x+j);add(h,BigInt(s),1n)}
 const H=rows(h),D=BigInt(w*a+1),pw=H.map((_,i)=>D**BigInt(i)),P=[];
 for(let U=0;U<8;U++){
  let K=new Map();for(let I=U;;I=(I-1)&U){for(let J=0;J<4;J++){let e=0n;for(let j=0;j<a;j++)if(J>>j&1){let t=R(n).reduce((r,x)=>r|((I>>x&1)?1<<(a*x+j):0),0);H.forEach(([s],i)=>{if((Number(s)&t)===t)e+=pw[i]})}add(K,e,sign(J,a))}if(!I)break}
  let p=new Map([[0n,1n]]);for(let z=0;z<w;z++){let N=new Map();for(const [e,c] of p)for(const [f,d] of K)add(N,e+f,c*d);p=N}P.push(rows(p))
 }return {profile,q,w,source:JSON.stringify(F),H,P,spectrum:project(H,P,w)}
}
function verify(F,w,r){
 if(!r||r.profile!==profile||r.q!==q||r.w!==w||r.source!==JSON.stringify(F)||!Array.isArray(r.P)||r.P.length!==8)return "reject";
 let h=R(L).map(t=>{let z=1n;for(let y=0;y<m;y++){let v=new Set();for(let x=0;x<n;x++)for(let j=0;j<a;j++)if((t>>(x*a+j)&1)&&F[x][j][y]>=0)v.add(F[x][j][y]);if(v.size>1)return 0n;if(!v.size)z*=BigInt(Q)}return z});
 for(let b=0;b<n*a;b++)for(let t=0;t<L;t++)if(!(t>>b&1))h[t]-=h[t|1<<b];
 const H=h.flatMap((v,s)=>v?[[String(s),String(v)]]:[]);if(!eq(H,r.H))return "reject";
 const D=BigInt(w*a+1),E=D**BigInt(H.length)-1n,pw=H.map((_,i)=>D**BigInt(i)),spec=new Map();
 for(let U=0;U<8;U++){
  let bits=BigInt(w*(pc(U)+a)+2),C=1n<<(bits-2n);if(E*bits>2000000n)return "unknown";
  let lhs=0n,last=-1n;if(!Array.isArray(r.P[U]))return "reject";
  for(const row of r.P[U]){
   if(!Array.isArray(row)||row.length!==2||typeof row[0]!=="string"||typeof row[1]!=="string"||!/^(0|[1-9][0-9]*)$/.test(row[0])||!(/^-?[1-9][0-9]*$/).test(row[1]))return "reject";
   let e=BigInt(row[0]),c=BigInt(row[1]);if(e<=last||e>E||c>C||c< -C)return "reject";last=e;lhs+=c<<(bits*e);
   let b=0n,k=e;for(let i=0;i<H.length;i++){b+=BigInt(H[i][1])*(1n<<(k%D));k/=D}add(spec,b,c*sign(U,n))
  }
  let rhs=0n;for(let I=U;;I=(I-1)&U){let prod=1n;for(let j=0;j<a;j++){
   let e=0n;for(let i=0;i<H.length;i++){let ok=true;for(let x=0;x<n;x++)if((I>>x&1)&&!(Number(H[i][0])>>(a*x+j)&1))ok=false;if(ok)e+=pw[i]}prod*=((1n<<(bits*e))-1n)
  }rhs+=prod;if(!I)break}if(lhs!==rhs**BigInt(w))return "reject";
 }return eq(rows(spec),r.spectrum)?"accept":"reject"
}
const evaluate=(r,v)=>r.spectrum.reduce((s,[b,c])=>s+BigInt(c)*BigInt(b)**BigInt(v),0n);
// Independent explicit terminal tuple enumeration + positive subset-cover DP.
function reference(F,v){
 const types=ds.map(d=>R(n).map(x=>R(a).map(j=>F[x][j].every((z,y)=>z<0||d[y]===1<<z))));
 let ans=[0n,0n,0n],trials=0,chosen=[];
 function go(t){if(t<v){for(let i=0;i<ds.length;i++){chosen[t]=i;go(t+1)}return}trials++;
  let g=R(8).map(I=>{let z=1n;for(let j=0;j<a;j++){let count=0;for(const i of chosen){let ok=true;for(let x=0;x<n;x++)if((I>>x&1)&&!types[i][x][j]){ok=false;break}if(ok)count++}z*=((1n<<BigInt(count))-1n)}return z});
  let dp=[1n,0n,0n,0n,0n,0n,0n,0n];for(let w=1;w<=3;w++){let next=Array(8).fill(0n);for(let c=0;c<8;c++)if(dp[c])for(let I=0;I<8;I++)if(g[I])next[c|I]+=dp[c]*g[I];dp=next;ans[w-1]+=dp[7]}
 }go(0);return {ans:ans.map(String),trials}
}
let out={accept:0,reject:0,checks:0,terminalTuples:0,coefficientRows:0,produceMs:0,verifyMs:0,referenceMs:0,cases:[],maxReceiptBytes:0};
for(const [name,F] of [["full",F0],["relaxed",F1]]){
 let receipts=[];for(let w=1;w<=3;w++){
  let t=Date.now(),r=produce(F,w);out.produceMs+=Date.now()-t;t=Date.now();let verdict=verify(F,w,r);out.verifyMs+=Date.now()-t;A(verdict==="accept","valid "+verdict);out.accept++;receipts.push(r);
  out.coefficientRows+=r.P.reduce((s,x)=>s+x.length,0);out.maxReceiptBytes=Math.max(out.maxReceiptBytes,JSON.stringify(r).length);
  function reject(b){A(verify(F,w,b)==="reject","bad accepted");out.reject++}
  for(let U=0;U<8;U++){if(!r.P[U].length)continue;let bad=copy(r);bad.P[U]=[];bad.spectrum=project(bad.H,bad.P,w);reject(bad);
   bad=copy(r);let P=bad.P[U];P[0][1]=String(BigInt(P[0][1])+1n);if(P[0][1]==="0")P.shift();bad.spectrum=project(bad.H,bad.P,w);reject(bad)}
  let bad=copy(r);bad.P.pop();reject(bad);bad=copy(r);bad.H[0][1]=String(BigInt(bad.H[0][1])+1n);bad.spectrum=project(bad.H,bad.P,w);reject(bad);
  bad=copy(r);if(bad.spectrum.length)bad.spectrum[0][1]=String(BigInt(bad.spectrum[0][1])+1n);else bad.spectrum=[["1","1"]];reject(bad);
  bad=produce(name==="full"?F1:F0,w);bad.source=r.source;reject(bad);bad=copy(r);bad.w=w+1;reject(bad);bad=copy(r);bad.q=2;reject(bad)
 }
 for(let v=1;v<=3;v++){let t=Date.now(),ref=reference(F,v);out.referenceMs+=Date.now()-t;out.terminalTuples+=ref.trials;for(let w=1;w<=3;w++){let count=String(evaluate(receipts[w-1],v));A(count===ref.ans[w-1],"reference mismatch");out.checks++;out.cases.push({name,w,v,count})}}
}
const get=(name,w,v)=>out.cases.find(x=>x.name===name&&x.w===w&&x.v===v).count;
A(get("full",2,3)==="0"&&get("full",3,2)==="0"&&get("full",3,3)==="36"&&get("relaxed",2,2)==="4","width controls");out.totalMs=Date.now()-start;return out
}
console.log(JSON.stringify(experiment(),null,2));
