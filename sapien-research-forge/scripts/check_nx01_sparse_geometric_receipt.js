/* NX-01 P3 | 2026-12-30 | SYNTHETIC | parent 27101e5eb8190736cae3c3ebf6a360ce69500f53, PR #27
Source: check_nx01_radix_coefficient_receipt.js blob 29843b1c4b26b6afc9f5b7a7aeae5b9b22d42d32.
Analytic proof: encode exponent vector in base D=wa+1, E=D^R-1. For the signed factored source K, the union of possible one-column monomial codes has cardinality k (cancellations ignored). The support of K^w is bounded by binom(w+k-1,w) since each term arises from a multiset of w possible codes. Claim support s is read, not trusted as a bound on true support. Difference has at most T=min(E+1,binom(w+k-1,w)+s) distinct exponents; coefficients bounded in abs by 2C, C=2^{w(|U|+a)}. For each distinct prime p with primitive g and p-1>E, g^e are pairwise distinct for 0<=e<=E. T evaluations at X=g^j, j=0..T-1, force difference coefficients to vanish mod p by invertible Vandermonde on actual difference support. Product M>2C implies all coefficients vanish as integers. No giant radix integer needed. Primes 2^31-1 and 2^61-1 checked by Lucas-Lehmer (31,61 prime), orders by complete factorizations and small-factor trial division. Source H multiplicity independently reconstructed: for each subset t of obligations count compatible decoders as product of 3,1,0 per observation coordinate; superset Mobius inversion gives exact H. Receiver checks external F,w,U and canonical nonzero coefficient rows. Scope: generated finite binary partial tensors; no general untrusted parser, source validation or production integration. Resource caps/insufficient prime order or product => no acceptance; unknown explicitly distinct. CRT alias test adds p31 to one coefficient; first field accepts, full receiver rejects. The override is test-only, not a production entrypoint. Verification uses the factored kernel, not producer convolution. Cost roughly O(2^(qa)*(qa*m+qa)+2^|U|*2^a*R + sum_fields[T*(2^|U|*a+s+log w)+(2^|U|*a+s)*log E]) field/integer operations with exponentiation and support bound overhead; dense radix upper bit size is O(E log C). T may be exponential or exceed previous cost, no universal advantage. All timings single JS run, coarse; no equal-assurance optimized baseline, peak memory, energy, bit-op, physical copy or dependency costs measured. Signature multiplicity verified; final projection not verified.
New q=5 partial two-read directed path: complement of C9 (27 edges); a valid deterministic encoder partitions into independent sets of size <=2, so needs >=5 labels. Five-colorings: singleton 9 choices, unique matching of remaining 8-path, 5! assignments =>1080. Removing conflict edge (0,2) via deletion of one obligation enables unique triple {0,1,2}, remaining three pairs and 4! assignments =>24. All-path nonempty set-valued execution implies a deterministic selector, so same existence bound under that assumption. Semantic search prunes incompatible partial encoder assignments; visited counts are attempted branches, not exhaustive full maps. Positive decoder checked.
Classical precedent Ben-Or/Tiwari STOC 1988 DOI 10.1145/62212.62241; Vandermonde, CRT, Mobius inversion classical. No novelty claim. Analytic proof + finite tests only, G0 OPEN/G1 LOCKED, NX-01 PARTIAL. Historical OMEGA-006 and LRAT not reproduced; no external agents. NEXT independent final spectrum projection and compare equal-assurance verifier with optimized classical exact coefficient computation; avoid further local tuning without held-out capability.
Executed result: {"valid":976,"rejected":3904,"unknown":8,"points":40028,"maxTerms":1771,"produceMs":69,"prepareMs":26,"verifyMs":2179,"special":[{"w":20,"U":3,"R":3,"E":"9260","terms":1771,"bound":"1771","fields":[31,61],"points":7084,"radixBitUpper":"574181"}],"aliasControls":1,"path":{"edges":27,"negative":{"valid":0,"visited":2532},"positive":{"valid":1080,"visited":28055},"relaxed":{"valid":24,"visited":4324},"queries":54},"totalMs":3879}
*/
function run(){
 const start=Date.now(), A=(b,m)=>{if(!b)throw Error(m)}, pc=n=>{let k=0;while(n){n&=n-1;k++}return k}, range=n=>Array.from({length:n},(_,i)=>i);
 const add=(m,k,v)=>{let c=(m.get(k)||0n)+v;if(c)m.set(k,c);else m.delete(k)};
 const rows=m=>[...m].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([k,v])=>[String(k),String(v)]);
 const pow=(a,n,p)=>{let b=1n;while(n){if(n&1n)b=b*a%p;a=a*a%p;n>>=1n}return b};
 const fields=[[31,7n,[2,3,3,7,11,31,151,331]],[61,37n,[2,3,3,5,5,7,11,13,31,41,61,151,331,1321]]].map(([n,g,fac])=>{
   const p=(1n<<BigInt(n))-1n;let s=4n;for(let i=0;i<n-2;i++)s=(s*s-2n)%p;
   A(s===0n,"Lucas-Lehmer");let product=1n;for(const f of fac){for(let i=2;i*i<=f;i++)A(f%i!==0,"factor composite");product*=BigInt(f)}
   A(product===p-1n&&pow(g,p-1n,p)===1n&&fac.every(f=>pow(g,(p-1n)/BigInt(f),p)!==1n),"order");
   return {p,g,n};
 });
 function produce(F,w,U){
   const q=F.length,a=F[0].length,m=F[0][0].length,H=new Map();
   for(let n=0;n<3**m;n++){let k=n,d=[];for(let y=0;y<m;y++){d.push(k%3+1);k=Math.floor(k/3)}let s=0;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j].every((v,y)=>v<0||d[y]===2**v))s|=1<<(x*a+j);add(H,BigInt(s),1n)}
   const S=[...H.keys()].sort((a,b)=>Number(a-b)),D=BigInt(w*a+1),K=new Map();
   for(let I=0;I<1<<q;I++)if((I&U)===I)for(let J=0;J<1<<a;J++){let e=0n;for(let j=0;j<a;j++)if(J>>j&1){let need=0;for(let x=0;x<q;x++)if(I>>x&1)need|=1<<(x*a+j);S.forEach((s,i)=>{if((Number(s)&need)===need)e+=D**BigInt(i)})}add(K,e,(a-pc(J))%2?-1n:1n)}
   let P=new Map([[0n,1n]]);for(let k=0;k<w;k++){let N=new Map();for(const [i,c] of P)for(const [j,d] of K)add(N,i+j,c*d);P=N}
   return {profile:"NX01-sparse-coeff-v1",source:JSON.stringify(F),w,U,H:rows(H),P:rows(P)};
 }
 function prep(F,w,U){
   const q=F.length,a=F[0].length,m=F[0][0].length,L=q*a,D=BigInt(w*a+1),C=1n<<BigInt(w*(pc(U)+a));
   // Independently reconstruct multiplicities: superset zeta counts by coordinate compatibility, then Mobius invert.
   const h=range(1<<L).map(t=>{let z=1n;for(let y=0;y<m;y++){let allowed=3;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(t>>(x*a+j)&1&&F[x][j][y]>=0)allowed&=1<<F[x][j][y];z*=BigInt(allowed===3?3:allowed===0?0:1)}return z});
   for(let i=0;i<L;i++)for(let t=0;t<h.length;t++)if(!(t>>i&1))h[t]-=h[t|1<<i];
   const S=range(h.length).filter(t=>h[t]>0n),H=S.map(s=>[String(s),String(h[s])]),E=D**BigInt(S.length)-1n,blocks=[];
   for(let I=U;;I=(I-1)&U){let block=[];for(let j=0;j<a;j++){let e=0n;for(let i=0;i<S.length;i++){let ok=true;for(let x=0;x<q;x++)if((I>>x&1)&&!(S[i]>>(x*a+j)&1))ok=false;if(ok)e+=D**BigInt(i)}block.push(e)}blocks.push(block);if(I===0)break}
   // Support bound: all possible one-column exponents, without assuming cancellation or claim completeness.
   const raw=new Set();for(const block of blocks){let z=[0n];for(const e of block)z=z.concat(z.map(x=>x+e));for(const e of z)raw.add(e)}
   let k=BigInt(raw.size),bound=1n;for(let i=1n;i<=BigInt(w);i++)bound=bound*(k+i-1n)/i;
   const eligible=fields.filter(f=>f.p-1n>E),chosen=[];let M=1n;for(const f of eligible){chosen.push(f);M*=f.p;if(M>2n*C)break}
   return {H,E,C,blocks,bound,chosen,M};
 }
 function verify(F,w,U,r,ctx,override){
   if(r.profile!=="NX01-sparse-coeff-v1"||r.source!==JSON.stringify(F)||r.w!==w||r.U!==U||JSON.stringify(r.H)!==JSON.stringify(ctx.H)||!Array.isArray(r.P))return {ok:false,points:0};
   let last=-1n,claim=[];for(const row of r.P){if(!Array.isArray(row)||row.length!==2||typeof row[0]!=="string"||typeof row[1]!=="string"||!/^(0|[1-9][0-9]*)$/.test(row[0])||! /^-?[1-9][0-9]*$/.test(row[1]))return {ok:false,points:0};let e=BigInt(row[0]),c=BigInt(row[1]);if(e<=last||e>ctx.E||c>ctx.C||c< -ctx.C)return {ok:false,points:0};last=e;claim.push([e,c])}
   let t=ctx.bound+BigInt(claim.length);if(t>ctx.E+1n)t=ctx.E+1n;
   if(ctx.M<=2n*ctx.C||t>100000n)return {ok:false,unknown:true,points:0};
   let points=0;
   for(const {p,g} of (override||ctx.chosen)){
     const bc=ctx.blocks.map(b=>b.map(e=>[pow(g,e,p),1n])),cc=claim.map(([e,c])=>[pow(g,e,p),1n,c%p]);
     for(let j=0n;j<t;j++){let rhs=0n;for(const b of bc){let z=1n;for(const el of b){z=z*(el[1]-1n)%p;el[1]=el[1]*el[0]%p}rhs=(rhs+z)%p}
       let lhs=0n;for(const el of cc){lhs=(lhs+el[1]*el[2])%p;el[1]=el[1]*el[0]%p}
       rhs=pow((rhs+p)%p,BigInt(w),p);points++;if((lhs-rhs)%p!==0n)return {ok:false,points}
     }
   }
   return {ok:true,points};
 }
 let valid=0,rejected=0,points=0,maxTerms=0,produceMs=0,prepareMs=0,verifyMs=0,unknown=0;
 const panel=[];for(let n=0;n<81;n++){let k=n;const F=range(2).map(()=>range(2).map(()=>{let b=k%3-1;k=Math.floor(k/3);return [b]}));for(let w=1;w<=3;w++)panel.push([F,w])}
 const high=range(3).map(x=>range(2).map(j=>range(3).map(y=>y===(x*2+j)%3?Math.floor((x*2+j)/3):-1)));
 panel.push([high,2]);const wide=[[[0]],[[1]]];panel.push([wide,20]);
 const special=[];
 for(const [F,w] of panel)for(let U=0;U<1<<F.length;U++){
   let t=Date.now(),r=produce(F,w,U);produceMs+=Date.now()-t;t=Date.now();let ctx=prep(F,w,U);prepareMs+=Date.now()-t;t=Date.now();let res=verify(F,w,U,r,ctx);verifyMs+=Date.now()-t;
   if(res.unknown){unknown++;continue}A(res.ok,"valid");valid++;points+=res.points;maxTerms=Math.max(maxTerms,r.P.length);
   let P=r.P.length?r.P.map(([e,c],i)=>i?[e,c]:[e,String(BigInt(c)+1n)]).filter(x=>x[1]!=="0"):[["0","1"]];
   for(const bad of [{...r,P},{...r,P:r.P.length?r.P.slice(1):[["0","1"]]},{...r,H:r.H.map(([s,h],i)=>i?[s,h]:[s,String(BigInt(h)+1n)])},{...r,source:"[]"}]){A(!verify(F,w,U,bad,ctx).ok,"mutation");rejected++}
   if(F===high&&U===7||F===wide&&U===3){special.push({w,U,R:ctx.H.length,E:String(ctx.E),terms:r.P.length,bound:String(ctx.bound),fields:ctx.chosen.map(x=>x.n),points:res.points,radixBitUpper:String(ctx.E*BigInt(w*(pc(U)+F[0].length)+2)+BigInt(w*(pc(U)+F[0].length)+1))})}
   if(F===wide&&U===3){const d=new Map(r.P.map(([e,c])=>[BigInt(e),BigInt(c)]));add(d,0n,fields[0].p);const bad={...r,P:rows(d)};A(ctx.chosen.length===2,"CRT required");A(verify(F,w,U,bad,ctx,[fields[0]]).ok&&!verify(F,w,U,bad,ctx).ok,"single-prime alias");}
 }
 // q=5 partial directed path: complement of C9, independent sets have size <=2.
 const n=9,edges=[];for(let x=0;x<n;x++)for(let y=x+1;y<n;y++)if(y-x!==1&&y-x!==8)edges.push([x,y]);
 const F=range(n).map(()=>range(edges.length).map(()=>-1));edges.forEach(([x,y],j)=>{F[x][j]=j%5;F[y][j]=(j+1)%5});
 function enumerate(F,w){let valid=0,visited=0,first=null,dec=range(w).map(()=>range(F[0].length).map(()=>-1)),enc=[];
   function dfs(x){if(x===F.length){valid++;if(!first)first={enc:enc.slice(),dec:dec.map(r=>r.slice())};return}
     for(let c=0;c<w;c++){visited++;let row=dec[c],changes=[],ok=true;for(let j=0;j<row.length;j++)if(F[x][j]>=0){if(row[j]===-1){row[j]=F[x][j];changes.push(j)}else if(row[j]!==F[x][j]){ok=false;break}}if(ok){enc.push(c);dfs(x+1);enc.pop()}for(const j of changes)row[j]=-1}
   }dfs(0);return {valid,visited,first};
 }
 const neg=enumerate(F,4),pos=enumerate(F,5),rel=F.map(r=>r.slice());rel[2][edges.findIndex(([x,y])=>x===0&&y===2)]=-1;const ctl=enumerate(rel,4);
 A(neg.valid===0&&pos.valid===1080&&ctl.valid===24,"q5 semantic count");let queries=0;for(let x=0;x<n;x++)for(let j=0;j<edges.length;j++)if(F[x][j]>=0){A(pos.first.dec[pos.first.enc[x]][j]===F[x][j],"path execute");queries++}
 return {valid,rejected,unknown,points,maxTerms,produceMs,prepareMs,verifyMs,special,aliasControls:1,path:{edges:edges.length,negative:{valid:neg.valid,visited:neg.visited},positive:{valid:pos.valid,visited:pos.visited},relaxed:{valid:ctl.valid,visited:ctl.visited},queries},totalMs:Date.now()-start};
}
console.log(JSON.stringify(run()));
