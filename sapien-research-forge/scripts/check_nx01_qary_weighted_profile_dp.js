/* NX-01 P3 2026-12-30. Parent 86381701e9b07b8a4b4f582090fa4acf371583c8; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Prior rank/unrank source blob cfd3a898ad005e93c28bde396a1587e0f434b894.
Synthetic total universal modular-sum layered contract; not historical OMEGA-006.
Weighted profile selector replaces explicit positive compositions with D(r,l)=sum_{m=1}^{l-r+1} binom(l,m)H(n,m,m)D(r-1,l-m), D(0,l)=tail[w-l]. Here r residues remain, l labels remain, w fixed; H counts nonzero row/column matrices by inclusion-exclusion. Each choice selects m remaining labels and one incidence matrix. By induction disjoint weighted completions partition the interval; keeping the prefix multiplicative factor is necessary to preserve the predecessor's lexicographic profile-block ordering. Dead-row radix is a common factor outside the sum; fixed terminal has no label permutations. Nonnegative integral tail weights incl. zeros. O(q w^2) arithmetic transitions and O(q w) DP entries per (t,n); H precomputation and BigInt bit costs separate; no claim of polynomial time in binary-encoded w or of optimal runtime. Explicit profile baseline enumerates binom(w,q) profiles; uses factorial multinomial. Tests compare all nonzero blocks and first/middle/last ranks against reference, fixed historical small counts, plus sampled large block inverse (not independent exhaustive correctness). This is profile-level rank/unrank, not a rerun of full table codec. Source of classical enumerative indexing: Cover DOI 10.1109/TIT.1973.1054929; incidence matrices Cameron/Prellberg/Stark DOI 10.37236/1111. No academic priority claim. No formal proof, LRAT, G0 closure, live Corsa/Olivia, memory/energy/physical copy/dependency measurement or strongest optimized baseline. Timings are single-run aggregated Date.now, separate from selection/verification; no speedup promotion. NEXT integrate exact profile-block selector into full codec and compare equal-assurance precompute, rank, decode, checker and bytes.
Raw executed V8 result: {"panels":252,"profiles":6774,"indexChecks":20709,"negative":508,"dpTerms":5796,"compareMs":21,"dpMs":3,"models":[{"q":2,"W":[1,2],"N":"0"},{"q":2,"W":[2,2],"N":"2"},{"q":2,"W":[3,2],"N":"60"},{"q":2,"W":[3,2,2],"N":"120"},{"q":2,"W":[4,2],"N":"1202"},{"q":3,"W":[3,3],"N":"6"},{"q":3,"W":[4,3,3],"N":"49608"},{"q":4,"W":[3,4],"N":"0"},{"q":4,"W":[4,4],"N":"24"},{"q":3,"W":[5,4,3],"N":"6247882456200"}],"large":[{"q":8,"w":24,"n":8,"explicitProfiles":"735471","states":120,"terms":1088,"countBits":251,"ms":1,"samples":129},{"q":10,"w":32,"n":10,"explicitProfiles":"64512240","states":208,"terms":2507,"countBits":407,"ms":3,"samples":129},{"q":12,"w":40,"n":12,"explicitProfiles":"5586853480","states":320,"terms":4814,"countBits":597,"ms":8,"samples":129}]}
*/
console.log(JSON.stringify((function run(){
 const A=(v,m)=>{if(!v)throw Error(m)};
 const C=(n,k)=>{if(k<0||k>n)return 0n;let v=1n;for(let j=1;j<=k;j++)v=v*BigInt(n-j+1)/BigInt(j);return v};
 const H=(n,m)=>{let z=0n;for(let j=0;j<=m;j++)z+=(j%2?-1n:1n)*C(m,j)*((1n<<BigInt(m-j))-1n)**BigInt(n);return z};
 const f=n=>{let r=1n;for(let i=2;i<=n;i++)r*=BigInt(i);return r};
 function selector(q,w,n,tail){
   const h=Array.from({length:w+1},(_,m)=>H(n,m));const memo=new Map();let terms=0;
   function D(r,l){if(!r)return tail[w-l];if(l<r)return 0n;let key=r+','+l;if(memo.has(key))return memo.get(key);let z=0n;for(let m=1;m<=l-r+1;m++){terms++;z+=C(l,m)*h[m]*D(r-1,l-m)}memo.set(key,z);return z}
   const N=D(q,w);
   function locate(k){A(typeof k==='bigint'&&k>=0n&&k<N,'index range');let l=w,p=[],pref=1n,start=0n;for(let r=q;r>0;r--){let found=false;for(let m=1;m<=l-r+1;m++){const a=C(l,m)*h[m],b=pref*a*D(r-1,l-m);if(k>=b){k-=b;start+=b}else{pref*=a;p.push(m);l-=m;found=true;break}}A(found,'prefix')}const size=pref*tail[w-l];A(k<size,'offset');return {p:p.concat(l),start,size,offset:k}}
   function interval(p){A(Array.isArray(p)&&p.length===q+1&&p.every(Number.isSafeInteger),'shape');let l=w,pref=1n,start=0n;for(let r=q;r>0;r--){let a=p[q-r];A(a>=1&&a<=l-r+1,'multiplicity');for(let m=1;m<a;m++)start+=pref*C(l,m)*h[m]*D(r-1,l-m);pref*=C(l,a)*h[a];l-=a}A(p[q]===l,'dead count');let size=pref*tail[w-l];A(size>0n,'zero weight');return {start,size}}
   return {N,locate,interval,states:memo.size,terms}
 }
 // Reference: explicit weak/positive compositions; factorial multinomial, independently computed weights.
 function ref(q,w,n,tail){let out=[],N=0n;const h=Array.from({length:w+1},(_,m)=>H(n,m));function rec(p,l){if(p.length===q){let s=f(w)/f(l);for(const m of p)s/=f(m);for(const m of p)s*=h[m];s*=tail[w-l];if(s){out.push({p:p.concat(l),start:N,size:s});N+=s}return}for(let m=1;m<=l-(q-p.length-1);m++)rec(p.concat(m),l-m)}rec([],w);return {N,out}}
 let panels=0,profiles=0,indexChecks=0,negative=0,dpTerms=0;let compareMs=0,dpMs=0;
 for(let q=2;q<=5;q++)for(let w=q-1;w<=q+5;w++)for(let n of [1,2,4])for(let mode=0;mode<3;mode++){
   const tail=Array.from({length:w+1},(_,s)=>mode===0?1n:mode===1?BigInt(s*s+1):s%2?0n:BigInt(s+1));
   let t=Date.now();const R=ref(q,w,n,tail);compareMs+=Date.now()-t;t=Date.now();const D=selector(q,w,n,tail);dpMs+=Date.now()-t;
   A(R.N===D.N,'total');panels++;dpTerms+=D.terms;
   for(const a of R.out){profiles++;let b=D.interval(a.p);A(b.start===a.start&&b.size===a.size,'interval');for(const off of [0n,a.size/2n,a.size-1n]){const c=D.locate(a.start+off);A(c.p.join()===a.p.join()&&c.offset===off&&c.start===a.start&&c.size===a.size,'locate');indexChecks++}}
   for(const bad of [-1n,D.N]){let ok=false;try{D.locate(bad)}catch{ok=true}A(ok,'bad index accepted');negative++}
 }
 // Full layered count; same factorization as predecessor; terminal fixed labels.
 function count(q,W,fast){let memo=new Map();function go(t,n){if(t===W.length)return 1n;let key=t+','+n;if(memo.has(key))return memo.get(key);let w=W[t],prev=t?W[t-1]:1,dead=((1n<<BigInt(w))-1n)**BigInt(q*(prev-n));let v;if(t===W.length-1)v=dead*H(n,1)**BigInt(q);else{let tail=Array.from({length:w+1},(_,s)=>s<q?0n:go(t+1,s));v=dead*(fast?selector(q,w,n,tail).N:ref(q,w,n,tail).N)}memo.set(key,v);return v}return go(0,1)}
 const models=[];for(const [q,W,expected] of [[2,[1,2],0n],[2,[2,2],2n],[2,[3,2],60n],[2,[3,2,2],120n],[2,[4,2],1202n],[3,[3,3],6n],[3,[4,3,3],49608n],[4,[3,4],0n],[4,[4,4],24n],[3,[5,4,3],6247882456200n]]){let x=count(q,W,true),y=count(q,W,false);A(x===y&&x===expected,'previous model count');models.push({q,W,N:String(x)})}
 // Large profile universe: no reference enumeration; verify sampled boundary and round trip only.
 const large=[];for(const [q,w,n] of [[8,24,8],[10,32,10],[12,40,12]]){let tail=Array.from({length:w+1},(_,s)=>BigInt(s+1));let t=Date.now();let D=selector(q,w,n,tail),ms=Date.now()-t;for(let i=0;i<=128;i++){let k=BigInt(i)*(D.N-1n)/128n;let p=D.locate(k),a=D.interval(p.p);A(a.start+p.offset===k&&a.size===p.size,'large inverse');indexChecks++}large.push({q,w,n,explicitProfiles:String(C(w,q)),states:D.states,terms:D.terms,countBits:D.N.toString(2).length,ms,samples:129})}
 // adversarial zero-weight and malformed profile checks.
 const Z=selector(2,4,2,[0n,0n,1n,0n,1n]);for(const p of [[1,2,1],[0,4,0],[1,1,1],[1,1,2,0]]){let ok=false;try{Z.interval(p)}catch{ok=true}A(ok,'bad profile accepted');negative++}
 return {panels,profiles,indexChecks,negative,dpTerms,compareMs,dpMs,models,large}
})(),null,2));
