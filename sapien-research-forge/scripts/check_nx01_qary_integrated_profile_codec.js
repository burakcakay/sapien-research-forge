/* NX-01 P3 2026-12-30. Parent b1051e8689278aabe1406d78f625a78d03756d61; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Input source blobs: cfd3a898ad005e93c28bde396a1587e0f434b894 (codec), 090410da04d3b73f806a5b60c4d7dd4de180ccb2 (DP). Synthetic total universal modular-sum layered contract; not OMEGA-006. G0 OPEN/G1 LOCKED.
Analytic integration: For fixed layer t and previous reachable count n, dead-row radix is constant. For profile p=(m_0,...,m_{q-1},u), weight is multinomial(p)*product H(n,m_r)*dead*tail(w-u). Its prefix factor is product of C(remaining,m)*H(n,m). Weighted DP sums disjoint completions. Thus DP prefix skipping computes exactly the same lexicographic block start as explicit profile enumeration. Within a block use unchanged mixed-radix order: labels, residue incidence matrices, dead rows, suffix. Induction on layer gives exact same index for all valid tables, including unreachable rows; not merely query-equivalent. All rows nonempty; terminal label fixed. Width <=20 implementation mask limit. O(q*w^2) arithmetic transitions per (t,n), O(q*w) DP entries per selector, excluding big integer bit costs and H; full-layer output must be written explicitly. No claim of general speedup. Reference is explicit composition enumeration with shared local codec, not independent proof of that codec; explicit input-word oracle separately checks semantics and mutations. New q=5,w=4 first-layer census: all 15^5 nonempty row masks; any overlapping rows force unequal outputs under common zero suffix because continuation is total. Width 5 positive identity and one-edge negative. This is not historical proof replay. Classical antecedents Cover DOI 10.1109/TIT.1973.1054929; Cameron/Prellberg/Stark DOI 10.37236/1111. No priority claim. Date.now single-run timings, including lazy cache effects; RAM/energy/dependency/copy not measured; no formal proof or actual Corsa/Olivia. NEXT: optimize/measure exact big integer and cache memory cost with a stronger direct codec baseline; G0 historical source binding remains open.
Executed V8 output: {"equal":524,"semantic":524,"mutations":1368,"reject":1308,"accepted":60,"badWidth":759375,"disjoint":0,"panels":[{"q":2,"W":[1,2],"N":"0","samples":0,"preRef":0,"preDP":0,"refDecode":0,"dpDecode":0,"refRank":0,"dpRank":0,"verify":0,"ref":{"terms":0,"profiles":0,"dp":1,"H":0},"dp":{"terms":0,"profiles":0,"dp":1,"H":0}},{"q":2,"W":[2,2],"N":"2","samples":2,"preRef":0,"preDP":0,"refDecode":1,"dpDecode":0,"refRank":0,"dpRank":1,"verify":0,"ref":{"terms":0,"profiles":1,"dp":2,"H":4},"dp":{"terms":2,"profiles":0,"dp":2,"H":4}},{"q":2,"W":[3,2],"N":"60","samples":60,"preRef":0,"preDP":0,"refDecode":2,"dpDecode":6,"refRank":13,"dpRank":3,"verify":1,"ref":{"terms":0,"profiles":3,"dp":3,"H":9},"dp":{"terms":5,"profiles":0,"dp":3,"H":9}},{"q":2,"W":[3,2,2],"N":"120","samples":120,"preRef":0,"preDP":0,"refDecode":12,"dpDecode":18,"refRank":21,"dpRank":10,"verify":1,"ref":{"terms":0,"profiles":5,"dp":4,"H":9},"dp":{"terms":9,"profiles":0,"dp":4,"H":9}},{"q":2,"W":[4,2],"N":"1202","samples":64,"preRef":0,"preDP":1,"refDecode":4,"dpDecode":9,"refRank":4,"dpRank":3,"verify":2,"ref":{"terms":0,"profiles":6,"dp":4,"H":15},"dp":{"terms":9,"profiles":0,"dp":4,"H":15}},{"q":3,"W":[3,3],"N":"6","samples":6,"preRef":0,"preDP":0,"refDecode":1,"dpDecode":1,"refRank":2,"dpRank":0,"verify":0,"ref":{"terms":0,"profiles":1,"dp":2,"H":6},"dp":{"terms":3,"profiles":0,"dp":2,"H":6}},{"q":3,"W":[4,3,3],"N":"49608","samples":64,"preRef":0,"preDP":0,"refDecode":10,"dpDecode":17,"refRank":12,"dpRank":12,"verify":9,"ref":{"terms":0,"profiles":6,"dp":4,"H":11},"dp":{"terms":14,"profiles":0,"dp":4,"H":11}},{"q":3,"W":[5,4,3],"N":"6247882456200","samples":64,"preRef":1,"preDP":0,"refDecode":12,"dpDecode":14,"refRank":18,"dpRank":13,"verify":7,"ref":{"terms":0,"profiles":22,"dp":6,"H":25},"dp":{"terms":39,"profiles":0,"dp":6,"H":29}},{"q":4,"W":[4,4],"N":"24","samples":24,"preRef":0,"preDP":0,"refDecode":3,"dpDecode":4,"refRank":3,"dpRank":4,"verify":1,"ref":{"terms":0,"profiles":1,"dp":2,"H":7},"dp":{"terms":4,"profiles":0,"dp":2,"H":7}},{"q":5,"W":[5,5],"N":"120","samples":120,"preRef":0,"preDP":0,"refDecode":19,"dpDecode":27,"refRank":28,"dpRank":24,"verify":4,"ref":{"terms":0,"profiles":1,"dp":2,"H":8},"dp":{"terms":5,"profiles":0,"dp":2,"H":8}}],"large":{"q":5,"W":[20,5],"countBits":393,"profiles":"15504","samples":64,"pre":1,"decode":31,"rank":40,"check":4,"stats":{"terms":560,"profiles":0,"dp":17,"H":69}}}
*/
console.log(JSON.stringify((function run(){
 const A=(x,m)=>{if(!x)throw Error(m)}, I=n=>Array.from({length:n},(_,i)=>i), prod=a=>a.reduce((x,y)=>x*y,1n), sum=a=>a.reduce((x,y)=>x+y,0n);
 const C=(n,k)=>{if(k<0||k>n)return 0n;let z=1n;for(let i=1;i<=k;i++)z=z*BigInt(n-i+1)/BigInt(i);return z}, rad=w=>(1n<<BigInt(w))-1n;
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const mult=p=>{let l=p.reduce((a,b)=>a+b,0),v=1n;for(let m of p){v*=C(l,m);l-=m}return v};
 function make(q,W,fast){
  A(Number.isInteger(q)&&q>=2&&W.length>=2&&W.at(-1)===q&&W.every(w=>Number.isInteger(w)&&w>=1&&w<=20),"scope");
  const hmem=new Map(),cmem=new Map(), selectors=new Map();let terms=0, profiles=0;
  function H(n,m,u=m){let key=[n,m,u].join();if(!hmem.has(key))hmem.set(key,sum(I(u+1).map(j=>(j%2?-1n:1n)*C(u,j)*rad(m-j)**BigInt(n))));return hmem.get(key)}
  function factor(t,n,p){return [t===W.length-1?1n:mult(p),...p.slice(0,q).map(m=>H(n,m)),rad(W[t])**BigInt(q*((t?W[t-1]:1)-n))]}
  function select(t,n){
   const key=[t,n].join();if(selectors.has(key))return selectors.get(key);
   let w=W[t],dead=rad(w)**BigInt(q*((t?W[t-1]:1)-n)),obj;
   if(t===W.length-1){let p=I(q).map(()=>1).concat(0);const N=dead*H(n,1)**BigInt(q);obj={N,locate:k=>({p,off:k}),start:x=>{A(x.join()===p.join(),"terminal profile");return 0n}}}
   else if(!fast){
    let blocks=[],N=0n;function rec(p,l){if(p.length===q){p=p.concat(l);let s=prod(factor(t,n,p))*count(t+1,w-l);profiles++;if(s){blocks.push({p,s,start:N});N+=s}return}for(let m=1;m<=l-(q-p.length-1);m++)rec(p.concat(m),l-m)}rec([],w);
    obj={N,locate:k=>{let b=blocks.find(b=>k<b.start+b.s);A(b,"reference interval");return {p:b.p,off:k-b.start}},start:p=>{let b=blocks.find(b=>b.p.join()===p.join());A(b,"reference profile");return b.start}};
   }else{
    let memo=new Map();function D(r,l){if(!r)return dead*count(t+1,w-l);if(l<r)return 0n;let key=[r,l].join();if(!memo.has(key)){let v=0n;for(let m=1;m<=l-r+1;m++){terms++;v+=C(l,m)*H(n,m)*D(r-1,l-m)}memo.set(key,v)}return memo.get(key)}
    const N=D(q,w);
    function walk(k,p){let l=w,pref=1n,offset=0n,out=[];for(let r=q;r>0;r--){let chosen=false;for(let m=1;m<=l-r+1;m++){let a=C(l,m)*H(n,m),b=pref*a*D(r-1,l-m);if(p?m===p[q-r]:k<b){A(b>0n,"zero profile");out.push(m);pref*=a;l-=m;chosen=true;break}offset+=b;if(!p)k-=b}A(chosen,"profile missing")}if(p)A(p[q]===l,"dead profile");return {p:out.concat(l),off:k,start:offset}}
    obj={N,locate:k=>walk(k,null),start:p=>walk(0n,p).start};
   }
   selectors.set(key,obj);return obj;
  }
  function count(t,n){if(t===W.length)return 1n;let key=[t,n].join();if(!cmem.has(key))cmem.set(key,select(t,n).N);return cmem.get(key)}
  const N=count(0,1);
  function label(p,known,k=0n){let c=p.slice(),r=0n,out=[];for(let i=0;i<p.reduce((a,b)=>a+b,0);i++){let ok=false;for(let j=0;j<c.length;j++)if(c[j]){c[j]--;let z=mult(c);if(known?known[i]===j:k<z){out.push(j);ok=true;break}if(known)r+=z;else k-=z;c[j]++}A(ok,"label")}A(known||k===0n,"label remainder");return known?r:out}
  function matrix(n,m,known,k=0n){let r=0n,missing=(1<<m)-1,rows=[];for(let i=0;i<n;i++){let row=0;for(let j=0;j<m;j++){let b=1<<j,free=((1<<m)-1)^((1<<(j+1))-1),u=pop(missing),v=pop(missing&free),e=pop(free)-v;
    let z=sum(I(v+1).map(a=>C(v,a)*((1n<<BigInt(e))-(a===0&&!row?1n:0n))*H(n-i-1,m,u-a)));
    if(known?!!(known[i]&b):k>=z){if(known)r+=z;else k-=z;row|=b;missing&=~b}}
    A(row!==0,"empty matrix row");rows.push(row)}A(missing===0&&(known||k===0n),"matrix cover");return known?r:rows}
  function derive(t,prev,row){A(Array.isArray(row)&&row.length===prev.length*q&&row.every(x=>Number.isInteger(x)&&x>0&&x<2**W[t]),"row scope");let next=I(W[t]).map(()=>q);for(let i=0;i<prev.length;i++)if(prev[i]<q)for(let a=0;a<q;a++)for(let j=0;j<W[t];j++)if(row[i*q+a]&(1<<j)){let r=(prev[i]+a)%q;A(next[j]===q||next[j]===r,"collision");next[j]=r}A(I(q).every(r=>next.includes(r)),"missing residue");if(t===W.length-1)A(next.every((r,i)=>r===i),"wrong terminal");return next}
  function local(t,prev,p,row,next,k=0n){let n=prev.filter(x=>x<q).length,fs=factor(t,n,p),dig=[];
   if(!row){for(let j=fs.length-1;j>=0;j--){A(fs[j]>0n,"radix");dig[j]=k%fs[j];k/=fs[j]}A(k===0n,"local index");next=t===W.length-1?I(q):label(p,null,dig[0])}
   else dig[0]=t===W.length-1?0n:label(p,next);
   let out=I(prev.length*q).map(()=>0);
   for(let r=0;r<q;r++){let sr=I(prev.length).filter(i=>prev[i]<q).map(i=>i*q+(r-prev[i]+q)%q),tr=I(next.length).filter(j=>next[j]===r);
    if(row)dig[r+1]=matrix(n,tr.length,sr.map(i=>tr.reduce((v,j,l)=>v|((row[i]&(1<<j))?1<<l:0),0)));
    else{let M=matrix(n,tr.length,null,dig[r+1]);sr.forEach((i,l)=>out[i]=tr.reduce((v,j,b)=>v|((M[l]&(1<<b))?1<<j:0),0))}}
   let dead=I(prev.length*q).filter(i=>prev[Math.floor(i/q)]===q),R=rad(W[t]);if(row){let z=0n;for(let i of dead)z=z*R+BigInt(row[i]-1);dig[q+1]=z;return dig.reduce((s,x,i)=>s*fs[i]+x,0n)}
   let z=dig[q+1];for(let i=dead.length-1;i>=0;i--){out[dead[i]]=Number(z%R)+1;z/=R}return {next,row:out};
  }
  function unrank(k){A(typeof k==="bigint"&&k>=0n&&k<N,"index range");let prev=[0],T=[];for(let t=0;t<W.length;t++){let n=prev.filter(x=>x<q).length,{p,off}=select(t,n).locate(k),tail=count(t+1,W[t]-p[q]),z=local(t,prev,p,null,null,off/tail);k=off%tail;prev=z.next;T.push(z.row)}A(k===0n,"tail remainder");return T}
  function rank(T){A(Array.isArray(T)&&T.length===W.length,"table scope");let prev=[0],k=0n;for(let t=0;t<W.length;t++){let n=prev.filter(x=>x<q).length,next=derive(t,prev,T[t]),p=I(q+1).map(r=>next.filter(x=>x===r).length);k+=select(t,n).start(p)+local(t,prev,p,T[t],next)*count(t+1,W[t]-p[q]);prev=next}A(k<N,"index bound");return k}
  return {N,rank,unrank,stats:()=>({terms,profiles,dp:cmem.size,H:hmem.size})}
 }
 function oracle(q,W,T){if(!Array.isArray(T)||T.length!==W.length)return false;let w0=1;for(let t=0;t<W.length;t++){if(!Array.isArray(T[t])||T[t].length!==w0*q||T[t].some(v=>!Number.isInteger(v)||v<=0||v>=2**W[t]))return false;w0=W[t]}for(let x=0;x<q**W.length;x++){let z=x,r=0,s=[0];for(let t=0;t<W.length;t++){let a=z%q;z=Math.floor(z/q);r=(r+a)%q;let next=new Set();for(let i of s)for(let j=0;j<W[t];j++)if(T[t][i*q+a]&(1<<j))next.add(j);s=[...next]}if(s.length!==1||s[0]!==r)return false}return true}
 let panels=[],equal=0,semantic=0,mutations=0,reject=0,accepted=0;
 for(let [q,W,expected] of [[2,[1,2],"0"],[2,[2,2],"2"],[2,[3,2],"60"],[2,[3,2,2],"120"],[2,[4,2],"1202"],[3,[3,3],"6"],[3,[4,3,3],"49608"],[3,[5,4,3],"6247882456200"],[4,[4,4],"24"],[5,[5,5],"120"]]){
   let t=Date.now(),B=make(q,W,false),preRef=Date.now()-t;t=Date.now();let F=make(q,W,true),preDP=Date.now()-t;A(B.N===F.N&&String(F.N)===expected,"count");
   let ks=F.N<=128n?I(Number(F.N)).map(BigInt):I(64).map(i=>BigInt(i)*(F.N-1n)/63n);let refDecode=0,dpDecode=0,refRank=0,dpRank=0,verify=0;
   for(let k of ks){t=Date.now();let U=B.unrank(k);refDecode+=Date.now()-t;t=Date.now();let T=F.unrank(k);dpDecode+=Date.now()-t;A(JSON.stringify(T)===JSON.stringify(U),"ordering");
    t=Date.now();A(B.rank(T)===k,"ref rank");refRank+=Date.now()-t;t=Date.now();A(F.rank(T)===k,"fast rank");dpRank+=Date.now()-t;t=Date.now();A(oracle(q,W,T),"semantic");verify+=Date.now()-t;equal++;semantic++;
    if(k===ks[0]||k===ks.at(-1)){for(let l=0;l<W.length;l++)for(let i=0;i<T[l].length;i++)for(let j=-1;j<W[l];j++){let V=T.map(r=>r.slice());V[l][i]=j<0?0:V[l][i]^(1<<j);let truth=oracle(q,W,V),ok=true;try{let h=F.rank(V);A(JSON.stringify(F.unrank(h))===JSON.stringify(V),"mutated roundtrip")}catch(e){ok=false}A(ok===truth,"mutation classification");mutations++;if(ok)accepted++;else reject++}}
   }
   panels.push({q,W,N:String(F.N),samples:ks.length,preRef,preDP,refDecode,dpDecode,refRank,dpRank,verify,ref:B.stats(),dp:F.stats()});
 }
 // New q=5,width=4 lower bound: enumerate every total first-layer relation.
 let badWidth=0,disjoint=0;for(let x=0;x<15**5;x++){let z=x,used=0,ok=true;for(let a=0;a<5;a++){let mask=z%15+1;z=Math.floor(z/15);if(used&mask)ok=false;used|=mask}badWidth++;if(ok)disjoint++}A(disjoint===0,"width lower bound");
 // positive and edge mutation with all 25 words checked by explicit oracle.
 let P=[I(5).map(a=>1<<a),I(25).map(i=>1<<((Math.floor(i/5)+i%5)%5))];A(oracle(5,[5,5],P),"positive");let U=P.map(x=>x.slice());U[0][0]|=2;A(!oracle(5,[5,5],U),"collision negative");
 // DP-only larger panel; no explicit reference. Exact inverse and independent word oracle.
 let q=5,W=[20,5],t=Date.now(),F=make(q,W,true),pre=Date.now()-t,decode=0,rank=0,check=0;for(let i=0;i<64;i++){let k=BigInt(i)*(F.N-1n)/63n;t=Date.now();let T=F.unrank(k);decode+=Date.now()-t;t=Date.now();A(F.rank(T)===k,"large rank");rank+=Date.now()-t;t=Date.now();A(oracle(q,W,T),"large semantic");check+=Date.now()-t}
 return {equal,semantic,mutations,reject,accepted,badWidth,disjoint,panels,large:{q,W,countBits:F.N.toString(2).length,profiles:String(C(20,5)),samples:64,pre,decode,rank,check,stats:F.stats()}};
})(),null,2));
