"use strict";
function experiment(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const pc=x=>{let a=0;while(x){x&=x-1;a++}return a};
 const parity=x=>pc(x)&1;
 const code=(m,ext)=>Array.from({length:ext?2**m:2**m-1},(_,i)=>ext?2**m+i:i+1);
 const dualWords=(cols,r)=>Array.from({length:2**r},(_,u)=>cols.reduce((a,c,i)=>a+(parity(u&c)?2**i:0),0));
 // Independent subset reference: enumerate every supported dual word, not rank.
 function subset(cols,r){
  const n=cols.length,N=2**n,full=N-1,words=dualWords(cols,r),v=new Uint32Array(N),j=new Uint8Array(N),d=Array(r+1).fill(n+1);d[0]=0;
  for(let s=0;s<N;s++){let count=0;for(const w of words)if((w&s)===w)count++;const k=Math.log2(count);assert(Number.isInteger(k),"dual cardinality");j[s]=k;d[k]=Math.min(d[k],pc(s));}
  for(let s=full-1;s>=0;s--){let b=Infinity;for(let i=0;i<n;i++)if(!(s&(1<<i)))b=Math.min(b,v[s|(1<<i)]);v[s]=2**(r-j[s])+b;}
  let lower=0;for(let k=0;k<r;k++)lower+=(d[k+1]-d[k])*2**(r-k);
  return {n,r,weights:d.slice(1),numerator:v[0],denominator:2**r,lower,subsets:N};
 }
 // Independent adaptive literal-world reference: actual membership and both outcome branches.
 function literal(cols){
  const n=cols.length,full=(1<<n)-1,worlds=Array.from({length:1<<n},(_,i)=>i);
  const good=worlds.map(w=>cols.reduce((a,c,i)=>a^((w>>i&1)?c:0),0)===0);
  const memo=new Map();
  function f(mask,val,ws){
   let a=0;for(const w of ws)a+=+good[w];if(!a||a===ws.length)return 0;
   const key=mask*(full+1)+val;if(memo.has(key))return memo.get(key);
   let best=Infinity;
   for(let i=0;i<n;i++)if(!(mask>>i&1)){const bit=1<<i,l=[],h=[];for(const w of ws)(w&bit?h:l).push(w);best=Math.min(best,ws.length+f(mask|bit,val,l)+f(mask|bit,val|bit,h));}
   memo.set(key,best);return best;
  }
  return {numerator:f(0,0,worlds),denominator:worlds.length,nonterminal_states:memo.size};
 }
 // Family proof witness: descending column labels.
 function produce(cols,m,ext){
  const r=m+Number(ext),n=cols.length,order=Array.from({length:n},(_,i)=>i).sort((i,j)=>cols[j]-cols[i]);
  const ds=[0];for(let j=1;j<=m;j++)ds.push(2**m-2**(m-j));if(ext)ds.push(2**m);
  let num=0;for(let j=0;j<r;j++)num+=(ds[j+1]-ds[j])*2**(r-j);
  return {order,numerator:num,denominator:2**r};
 }
 // External model fixes columns and family. Check full family, permutation and independently
 // compute suffix ranks and the lower bound at every prefix. No trust in producer-supplied weights.
 function verify(cols,m,ext,p){
  if(!Number.isInteger(m)||m<2||m>12||typeof ext!=="boolean")return false;
  const r=m+Number(ext),n=2**m-Number(!ext),lo=ext?2**m:1,hi=ext?2**(m+1)-1:2**m-1;
  if(cols.length!==n||new Set(cols).size!==n||cols.some(x=>!Number.isInteger(x)||x<lo||x>hi))return false;
  if(!p||!Array.isArray(p.order)||p.order.length!==n||new Set(p.order).size!==n||p.order.some(x=>!Number.isInteger(x)||x<0||x>=n)||p.denominator!==2**r)return false;
  const b=Array(r).fill(0);let rank=0,sum=0,bound=0;
  // At prefix i, unread nonzero projective columns span at least ceil(log2(n-i+1));
  // affine columns in last-bit-one hyperplane span at least 1+ceil(log2(n-i)).
  for(let i=n-1;i>=0;i--){
   let x=cols[p.order[i]];
   for(let k=r-1;k>=0;k--)if(x>>k&1){if(b[k])x^=b[k];else{b[k]=x;rank++;break;}}
   const remaining=n-i;
   const lb=ext?1+Math.ceil(Math.log2(remaining)):Math.ceil(Math.log2(remaining+1));
   if(rank!==lb)return false;sum+=2**rank;bound+=2**lb;
  }
  return rank===r&&sum===bound&&sum===p.numerator;
 }
 // Exhaustive fixed order permutations on two same-weight counterexamples, independent of subset DP.
 function orders(cols,r){
  const n=cols.length,words=dualWords(cols,r);let best=Infinity,count=0;
  const mass=Array.from({length:2**n},(_,s)=>2**r/words.filter(w=>(w&s)===w).length);
  function rec(s,c){if(s===2**n-1){best=Math.min(best,c);count++;return;}for(let i=0;i<n;i++)if(!(s>>i&1))rec(s|1<<i,c+mass[s]);}
  rec(0,0);return {numerator:best,denominator:2**r,orders:count};
 }
 let refs=[],large=[],negative=0,subsets=0,literalStates=0,permutations=0;
 for(const ext of [false,true])for(const m of [2,3,4]){
  const cols=code(m,ext),r=m+Number(ext),p=produce(cols,m,ext),s=subset(cols,r);
  assert(verify(cols,m,ext,p),"family certificate");assert(s.numerator===p.numerator&&s.lower===s.numerator,"subset optimum");
  subsets+=s.subsets;let l=null;if(cols.length<=9){l=literal(cols);literalStates+=l.nonterminal_states;assert(l.numerator*p.denominator===p.numerator*l.denominator,"literal optimum");}
  refs.push({family:ext?"extended Hamming":"Hamming",m,...s,literal:l});
 }
 for(const [name,cols] of [["three repetition blocks",[1,1,1,2,2,2,4,4,4]],["repetition plus duplicated simplex",[1,1,1,2,2,4,4,6,6]]]){
  const s=subset(cols,3),l=literal(cols),o=orders(cols,3);subsets+=s.subsets;literalStates+=l.nonterminal_states;permutations+=o.orders;
  assert(s.numerator*l.denominator===l.numerator*s.denominator&&o.numerator===s.numerator,"counterexample reference");
  assert(JSON.stringify(s.weights)==="[3,6,9]","same hierarchy");refs.push({family:name,...s,literal:l,permutation:o});
 }
 assert(refs[6].numerator===42&&refs[7].numerator===44,"strict gap");
 for(const ext of [false,true])for(const m of [3,4,6,8,10,12]){
  const cols=code(m,ext);let pt=[],vt=[],p;
  for(let t=0;t<5;t++){let a=Date.now();p=produce(cols,m,ext);pt.push(Date.now()-a);a=Date.now();assert(verify(cols,m,ext,p),"large witness");vt.push(Date.now()-a);}
  // Invalid claimed number, missing index, wrong external scope, duplicate index.
  const badcols=cols.slice();badcols[0]=badcols[1];
  const bad=[!verify(cols,m,ext,{...p,numerator:p.numerator+1}),!verify(cols,m,ext,{...p,order:p.order.slice(1)}),!verify(badcols,m,ext,p),!verify(cols,m,ext,{...p,order:[p.order[1],...p.order.slice(1)]})];
  // Valid permutation with suboptimal early ranks: alternate high-bit-one and high-bit-zero.
  const shuffled=p.order.slice();[shuffled[0],shuffled[shuffled.length-1]]=[shuffled[shuffled.length-1],shuffled[0]];
  bad.push(!verify(cols,m,ext,{...p,order:shuffled}));
  assert(bad.every(Boolean),"mutation");negative+=bad.length;
  large.push({family:ext?"extended Hamming":"Hamming",m,n:cols.length,numerator:p.numerator,denominator:p.denominator,expected_reads:p.numerator/p.denominator,certificate_ascii_bytes:JSON.stringify(p).length,model_ascii_bytes:JSON.stringify(cols).length,producer_ms:pt,verify_ms:vt});
 }
 return {status:"FINITE_PASS_NOT_FORMAL",refs,large,counts:{reference_profiles:refs.length,subset_states:subsets,literal_nonterminal_states:literalStates,complete_permutations:permutations,large_family_profiles:large.length,family_certificate_checks:6+large.length*5,rejected_mutations:negative},limitations:"Date.now integer milliseconds; no strongest-equivalent optimized timing, peak RAM, energy, actual hardware reads, Corsa or formal proof."};
}
console.log(JSON.stringify(experiment(),null,2));
