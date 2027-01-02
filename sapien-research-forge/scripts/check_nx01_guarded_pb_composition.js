function research(){
const start=Date.now(), A=(x,m)=>{if(!x)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0),I=n=>Array.from({length:n},(_,i)=>i),ids=m=>I(16).filter(i=>m&(1<<i)),key=(B,U,t)=>`${B}:${U}:${t}`,clone=x=>JSON.parse(JSON.stringify(x)),scope=(X,q,c,s,b)=>JSON.stringify(["NX01/guarded-pb/v1",X,q,c,s,b]),valid=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
const S={models:0,contracts:0,negative:0,positive:0,pureNodes:0,mixedNodes:0,splitNodes:0,localLeaves:0,interiorLocalLeaves:0,mixedProofs:0,rows:0,vars:0,steps:0,divisions:0,opbChars:0,pbpChars:0,positiveModelsLifted:0,liftRowsChecked:0,mutations:0,oracleMs:0,produceMs:0,bindingMs:0,checkMs:0};
let seed=0x09db7452;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
function oracle(X,q,c,s){
 let n=c.length,F=(1<<n)-1,B=(1<<q.length)-1,inf=sum(c)+1,M=new Map();
 function terminal(B){let a=ids(B);return a.every(j=>q[j]===q[a[0]])}
 function children(B,U,t,i){let p=new Map();for(let j of ids(B))p.set(X[j][i],(p.get(X[j][i])||0)|(1<<j));let u=U^(1<<i),r=[...p.values()].map(z=>[z,u,t]);if(t)r.push([B,u,t-1]);return r}
 function V(B,U,t){if(terminal(B))return 0;let k=key(B,U,t);if(M.has(k))return M.get(k);let v=inf;for(let i of ids(U))v=Math.min(v,inf,c[i]+Math.max(...children(B,U,t,i).map(z=>V(...z))));M.set(k,v);return v}
 return {B,F,inf,V,terminal,children,value:V(B,F,s)}
}
function local(X,q,c,B,U,t,b){
 let J=ids(U),Z=ids(B),best=null;
 for(let a of Z){let O=Z.filter(z=>q[z]!==q[a]),D=z=>J.filter(i=>X[a][i]!==X[z][i]),r=c.slice(),w=q.map(()=>0);
  for(let y of O)if(D(y).length<=t)return {a,y,w,dead:true,alpha:1,beta:t?1:0,g:c.map(i=>0)};
  for(let y of O){w[y]=Math.min(...D(y).map(i=>r[i]));for(let i of D(y))r[i]-=w[y]}
  for(let y of O){let H=D(y),beta=t?H.map(i=>c[i]).sort((a,b)=>a-b)[t]:0,g=c.map((v,i)=>H.includes(i)?Math.max(0,beta-v):0),alpha=Math.min(...H.map(i=>r[i]+g[i])),L=sum(w)+alpha+t*beta-sum(g);if(L>b&&(!best||L>best.L))best={a,y,w,dead:false,alpha,beta,g,L}}
 }return best
}
function slice(X,q,c,s,b,o,mixed,audit=false){
 let N=[],W=new Map(),wit=new Map(),C=sum(c);
 function visit(B,U,t){let k=key(B,U,t);if(W.has(k))return W.get(k);let left=b-C+sum(ids(U).map(i=>c[i]));A(left>=0,"budget");
 let r,proof=null;
 if(o.terminal(B)){A(audit,"negative terminal");r=["term"]}else{
 if(mixed){proof=local(X,q,c,B,U,t,left);if(proof)r=["leaf",proof.a,proof.y];else if(audit&&ids(U).length<=1){let a=ids(B)[0],y=ids(B).find(z=>q[z]!==q[a]);r=["leaf",a,y]}}
 if(!r){let p=[];for(let i of ids(U)){if(c[i]>left)continue;let z=o.children(B,U,t,i).find(z=>o.V(...z)>left-c[i]);if(audit&&!z)z=o.children(B,U,t,i)[0];A(z,"no losing child");p.push([i,z[2]===t?z[0]:0]);visit(...z)}r=["split",p]}}
 let id=N.length+1;N.push([B,U,t,r]);W.set(k,id);if(proof)wit.set(id,proof);return id
 }visit(o.B,o.F,s);return {packet:{scope:scope(X,q,c,s,b),nodes:N},wit}
}
function serialize(V,rows){return `* #variable= ${V} #constraint= ${rows.length}\n`+rows.map(([v,k])=>v.map(([i,w])=>`${BigInt(w)>0n?"+":""}${w} x${i}`).join(" ")+` >= ${k} ;`).join("\n")+"\n"}
// Source binder reconstructs all premises from the external claim. No optimum or dual optimizer.
function bind(X,q,c,s,b,p){
 try{
 let n=c.length,N=q.length,F=2**n-1,rootB=2**N-1,C=sum(c);
 if(!valid(n,1,10)||!valid(N,1,16)||!Array.isArray(X)||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(v=>valid(v,1,1000000))||!valid(s,0,n)||!valid(b,0,C)||!p||p.scope!==scope(X,q,c,s,b)||!Array.isArray(p.nodes)||!p.nodes.length||p.nodes.length>100000)return null;
 let rows=[],meta=[],seen=new Map(),V=p.nodes.length,root=0;
 function row(terms,rhs){let v=new Map();for(let [i,w] of terms)v.set(i,(v.get(i)||0n)+BigInt(w));let a=[...v].filter(z=>z[1]!==0n).sort((a,b)=>a[0]-b[0]).map(([i,w])=>[i,String(w)]);if(!a.length)throw Error("empty input row");rows.push([a,String(rhs)]);return rows.length}
 for(let k=0;k<p.nodes.length;k++){
  let z=p.nodes[k],v=k+1;if(!Array.isArray(z)||z.length!==4)return null;let [B,U,t,r]=z;if(!valid(B,1,rootB)||!valid(U,0,F)||!valid(t,0,s)||!Array.isArray(r)||seen.has(key(B,U,t)))return null;
  let J=[],Z=[],left=b-C;for(let i=0;i<n;i++)if(U&(1<<i)){J.push(i);left+=c[i]}for(let j=0;j<N;j++)if(B&(1<<j))Z.push(j);if(left<0)return null;
  let terminal=Z.every(j=>q[j]===q[Z[0]]),m={v,J,Z,left,t,r};
  if(r[0]==="term"){if(r.length!==1||!terminal)return null;m.main=row([[v,1]],1)}
  else if(terminal)return null;
  else if(r[0]==="split"){
   if(r.length!==2||!Array.isArray(r[1]))return null;let pos=0,child=[];
   for(let i of J){if(c[i]>left)continue;let a=r[1][pos++];if(!Array.isArray(a)||a.length!==2||a[0]!==i||!valid(a[1],0,rootB))return null;let mask=a[1],u=U^(1<<i),id;
    if(!mask){if(!t)return null;id=seen.get(key(B,u,t-1))}
    else{let legal=false;for(let z of Z){let f=0;for(let h of Z)if(X[h][i]===X[z][i])f|=1<<h;if(f===mask){legal=true;break}}if(!legal)return null;id=seen.get(key(mask,u,t))}
    if(!id)return null;child.push(id);
   }if(pos!==r[1].length)return null;m.child=child;m.main=row([[v,-1],...child.map(i=>[i,1])],0)
  }else if(r[0]==="leaf"){
   if(r.length!==3)return null;let a=r[1],y=r[2];if(!Z.includes(a)||!Z.includes(y)||q[a]===q[y])return null;
   let P=new Map(),E=new Map();for(let i of J){P.set(i,++V);E.set(i,++V)}let D=z=>J.filter(i=>X[a][i]!==X[z][i]),H=D(y);m.P=P;m.E=E;m.H=H;m.cover=new Map();m.dis=new Map();m.pnon=new Map();m.enon=new Map();
   for(let z of Z)if(q[z]!==q[a])m.cover.set(z,row([[v,-1],...D(z).map(i=>[P.get(i),1])],0));
   if(t)m.loss=row([[v,-t],...H.map(i=>[E.get(i),1])],0);
   for(let i of J){m.dis.set(i,row([[P.get(i),-1],[E.get(i),-1]],-1));m.pnon.set(i,row([[P.get(i),1]],0));m.enon.set(i,row([[E.get(i),1]],0))}
   if(J.length)m.budget=row(J.flatMap(i=>[[P.get(i),-c[i]],[E.get(i),-c[i]]]),-left)
  }else return null;
  if(B===rootB&&U===F&&t===s)root=v;seen.set(key(B,U,t),v);meta.push(m);
 }
 if(root!==p.nodes.length)return null;
 let reach=new Set();function go(v){if(reach.has(v))return;reach.add(v);for(let x of meta[v-1].child||[])go(x)}go(root);if(reach.size!==meta.length)return null;
 let rootRow=row([[root,1]],1);return {V,rows,meta,root,rootRow,opb:serialize(V,rows)}
 }catch{return null}
}
function compile(f,wit,c){
 const P=[],proofId=new Map(),M=f.rows.length;
 function pol(terms,div=1){A(terms.length&&terms.every(x=>x[1]>0),"terms");let x=terms.map(([i,w],k)=>`${i}${w===1?"":` ${w} *`}${k?" +":""}`).join(" ");P.push(`pol ${x}${div===1?"":` ${div} d`} ;`);return M+P.length}
 for(let m of f.meta){if(m.r[0]==="split"){proofId.set(m.v,pol([[m.main,1],...m.child.map(v=>[proofId.get(v),1])]))}
 else{A(m.r[0]==="leaf","unexpected terminal");let w=wit.get(m.v),T=[],h=m.H,J=m.J,add=(id,z)=>{A(Number.isSafeInteger(z)&&z>=0,"nonnegative");if(z){A(id,"missing premise");T.push([id,z])}};
  if(w.dead){add(m.cover.get(w.y),1);add(m.loss,m.t?1:0);for(let i of h)add(m.dis.get(i),1);proofId.set(m.v,pol(T,1+m.t));continue}
  let r=c.slice();for(let [z,id] of m.cover){let v=w.w[z];add(id,v+(z===w.y?w.alpha:0));for(let i of J)if(f.rows[id-1][0].some(([j])=>j===m.P.get(i)))r[i]-=v}
  add(m.loss,w.beta);for(let i of J){let g=w.g[i],inH=h.includes(i);add(m.dis.get(i),g);add(m.pnon.get(i),r[i]+g-(inH?w.alpha:0));add(m.enon.get(i),c[i]+g-(inH?w.beta:0))}
  add(m.budget,1);let scale=sum(w.w)+w.alpha+m.t*w.beta;A(scale>0,"guard scale");proofId.set(m.v,pol(T,scale))
 }}
 let last=pol([[f.rootRow,1],[proofId.get(f.root),1]]);
 return `pseudo-Boolean proof version 3.0\nf ${M} ;\n${P.join("\n")}\noutput NONE ;\nconclusion UNSAT : ${last} ;\nend pseudo-Boolean proof ;\n`
}
// Generic restricted PB checker parses exact bytes. It knows no source or oracle. Exact coefficient division only.
function check(opb,pbp){
 try{
 let a=opb.trimEnd().split("\n"),h=a.shift().match(/^\* #variable= ([1-9]\d*) #constraint= ([1-9]\d*)$/);if(!h)return null;let n=Number(h[1]),m=Number(h[2]);if(!valid(n,1,1000000)||!valid(m,1,1000000)||a.length!==m)return null;
 let R=[null],divisions=0,steps=0,ops=0;
 for(let l of a){let f=l.match(/^((?:[+-]\d+ x[1-9]\d* )+)>= (-?\d+) ;$/);if(!f)return null;let z=f[1].trim().split(" "),r=new Map(),last=0;for(let i=0;i<z.length;i+=2){let v=Number(z[i+1].slice(1)),w=BigInt(z[i]);if(!valid(v,last+1,n)||!w)return null;last=v;r.set(v,w)}R.push([r,BigInt(f[2])])}
 let b=pbp.trimEnd().split("\n");if(b.shift()!=="pseudo-Boolean proof version 3.0"||b.shift()!==`f ${m} ;`||b.pop()!=="end pseudo-Boolean proof ;")return null;
 let k=b.pop()?.match(/^conclusion UNSAT : ([1-9]\d*) ;$/);if(!k||b.pop()!=="output NONE ;")return null;
 for(let l of b){if(!/^pol [1-9]\d*(?: (?:[1-9]\d*|[+*d]))* ;$/.test(l))return null;let t=l.slice(4,-2).trim().split(" "),stack=[];
  function get(z){if(typeof z!=="bigint"||z<1n||z>=BigInt(R.length))throw Error("reference");return R[Number(z)]}
  function val(z){return typeof z==="bigint"?get(z):z}
  for(let x of t){if(/^\d+$/.test(x)){if(x.length>128)return null;stack.push(BigInt(x));continue}ops++;if(stack.length<2)return null;let B=stack.pop(),C=val(stack.pop()),r=new Map(C[0]),rhs=C[1];
   if(x==="+"){let D=val(B);rhs+=D[1];for(let [i,w] of D[0]){let z=(r.get(i)||0n)+w;if(z)r.set(i,z);else r.delete(i)}}
   else if(x==="*"){if(typeof B!=="bigint"||B<=0n)return null;for(let [i,w] of r)r.set(i,w*B);rhs*=B}
   else if(x==="d"){if(typeof B!=="bigint"||B<=0n)return null;for(let [i,w] of r){if(w%B!==0n)return null;r.set(i,w/B)}rhs=rhs>=0n?(rhs+B-1n)/B:rhs/B;divisions++}
   else return null;stack.push([r,rhs])
  }if(stack.length!==1)return null;R.push(val(stack[0]));steps++
 }
 let id=Number(k[1]);if(id!==R.length-1)return null;let [v,rhs]=R[id];if(v.size||rhs<=0n)return null;return {steps,divisions,ops}
 }catch{return null}
}
function receive(X,q,c,s,b,p){let f=bind(X,q,c,s,b,p);return f&&p.opb===f.opb&&check(p.opb,p.pbp)}
function lift(X,q,c,s,b,f,o){
 let z=Array(f.V+1).fill(0);
 for(let m of f.meta){let [B,U,t]=[m.Z.reduce((v,j)=>v|(1<<j),0),m.J.reduce((v,i)=>v|(1<<i),0),m.t];if(o.V(B,U,t)>m.left)continue;z[m.v]=1;if(m.r[0]!=="leaf")continue;
  let a=m.r[1],target=m.r[2],remain=t;
  while(!o.terminal(B)){
   let i=ids(U).find(i=>o.V(B,U,t)===c[i]+Math.max(...o.children(B,U,t,i).map(x=>o.V(...x))));A(i!==undefined,"strategy lift");
   if(remain&&X[a][i]!==X[target][i]){z[m.E.get(i)]=1;remain--;t--}else{z[m.P.get(i)]=1;B=ids(B).filter(j=>X[j][i]===X[a][i]).reduce((a,j)=>a|(1<<j),0)}U^=1<<i
  }
 }
 for(let [r,k] of f.rows){A(r.reduce((a,[i,w])=>a+BigInt(w)*BigInt(z[i]),0n)>=BigInt(k),"source lift violation");S.liftRowsChecked++}S.positiveModelsLifted++;return z
}
function test(X,q,c,s,b,o,mutate){
 S.contracts++;if(o.value<=b){S.positive++;let a=slice(X,q,c,s,b,o,true,true),f=bind(X,q,c,s,b,a.packet);A(f,"positive bind");lift(X,q,c,s,b,f,o);return}
 S.negative++;let t=Date.now(),plain=slice(X,q,c,s,b,o,false),mixed=slice(X,q,c,s,b,o,true),p=mixed.packet;S.pureNodes+=plain.packet.nodes.length;S.mixedNodes+=p.nodes.length;
 let f=bind(X,q,c,s,b,p);A(f,"negative bind");p.opb=f.opb;p.pbp=compile(f,mixed.wit,c);S.produceMs+=Date.now()-t;
 let leaf=p.nodes.filter(z=>z[3][0]==="leaf").length,split=p.nodes.length-leaf;S.localLeaves+=leaf;S.splitNodes+=split;S.interiorLocalLeaves+=leaf-(p.nodes.at(-1)[3][0]==="leaf"?1:0);if(leaf&&split)S.mixedProofs++;
 t=Date.now();let v=bind(X,q,c,s,b,p);A(v&&v.opb===p.opb,"source binding");S.bindingMs+=Date.now()-t;
 t=Date.now();let out=check(p.opb,p.pbp);A(out,"proof");S.checkMs+=Date.now()-t;
 S.rows+=f.rows.length;S.vars+=f.V;S.steps+=out.steps;S.divisions+=out.divisions;S.opbChars+=p.opb.length;S.pbpChars+=p.pbp.length;
 if(mutate){
  for(let mut of [x=>x.scope+=" ",x=>x.opb=x.opb.replace(/>= (-?\d+) ;/,(_,k)=>`>= ${Number(k)+1} ;`),x=>x.pbp=x.pbp.replace(/conclusion UNSAT : (\d+)/,(_,n)=>`conclusion UNSAT : ${Number(n)-1}`),x=>{let k=x.nodes.findIndex(z=>z[3][0]==="leaf");if(k>=0)x.nodes[k][3][2]=x.nodes[k][3][1];else x.nodes.at(-1)[2]=s+1},x=>{let k=x.nodes.findIndex(z=>z[3][0]==="split"&&z[3][1].length);if(k>=0)x.nodes[k][3][1].pop();else x.nodes.at(-1)[0]=0}]){
   let x=clone(p);mut(x);A(!receive(X,q,c,s,b,x),"mutation accepted");S.mutations++
  }
 }return {p,f,leaf,split}
}
for(let m=0;m<256;m++){let X=I(4).map(j=>I(2).map(i=>(m>>(2*j+i))&1)),q=[0,0,1,1],c=[1,2];S.models++;for(let s=0;s<=1;s++){let t=Date.now(),o=oracle(X,q,c,s);S.oracleMs+=Date.now()-t;for(let b=0;b<=sum(c);b++)test(X,q,c,s,b,o,b===1)}}
for(let k=0;k<120;k++){let n=3+rnd(4),N=4+rnd(5),X=I(N).map(()=>I(n).map(()=>rnd(3))),q=I(N).map(()=>rnd(2)),c=I(n).map(()=>1+rnd(4));S.models++;for(let s=0;s<=1;s++){let t=Date.now(),o=oracle(X,q,c,s);S.oracleMs+=Date.now()-t;for(let b of [...new Set([0,Math.min(sum(c),Math.max(0,o.value-1)),Math.min(sum(c),o.value)])])test(X,q,c,s,b,o,true)}}
let X=I(16).map(j=>I(4).map(i=>(j>>i)&1)),q=X.map(([a,b,c,d])=>(a&b)|(c&d)),c=[1,1,1,1],o=oracle(X,q,c,0),r=test(X,q,c,0,3,o,true);A(o.value===4&&r.leaf>0&&r.split>0&&!local(X,q,c,65535,15,0,3),"strict hybrid example");S.models++;
// Globally winning root with a losing continuation: a valid but unguarded local refutation would be unsound globally.
let GX=[[0,0],[1,0]],GQ=[0,1],GC=[1,1],go=oracle(GX,GQ,GC,0);
let gp={scope:scope(GX,GQ,GC,0,1),nodes:[[1,2,0,["term"]],[3,1,0,["leaf",0,1]],[3,3,0,["split",[[0,1],[1,3]]]]]};
let gf=bind(GX,GQ,GC,0,1,gp);A(gf&&go.value===1,"guard countermodel");let gz=lift(GX,GQ,GC,0,1,gf,go),badrows=gf.rows.map(([v,k],i)=>i+1===gf.meta[1].cover.get(1)?[v.filter(([j])=>j!==2),"1"]:[v,k]);A(badrows.some(([v,k])=>v.reduce((a,[i,w])=>a+BigInt(w)*BigInt(gz[i]),0n)<BigInt(k)),"unguarded fails lift");
let gm=gf.meta[1],badOPB=serialize(gf.V,badrows),badProof=`pseudo-Boolean proof version 3.0\nf ${badrows.length} ;\npol ${gm.cover.get(1)} ${gm.budget} + ${gm.enon.get(0)} + ;\noutput NONE ;\nconclusion UNSAT : ${badrows.length+1} ;\nend pseudo-Boolean proof ;\n`;
A(check(badOPB,badProof)&&!receive(GX,GQ,GC,0,1,{...gp,opb:badOPB,pbp:badProof}),"wrong compiler countermodel");S.mutations++;
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",stats:S,strictHybrid:{value:o.value,budget:3,nodes:r.p.nodes.length,leaves:r.leaf,splits:r.split,opbChars:r.p.opb.length,pbpChars:r.p.pbp.length},wrongCompiler:{sourceValue:go.value,budget:1,unguardedProofAcceptedByArithmetic:true,sourceBinderRejected:true},elapsedMs:Date.now()-start}
}
console.log(JSON.stringify(research(),null,2));

/*
NX-01/P3-G0, 2026-12-08. Parent 09db745218f2362cb5ac211c4bea92d79e1b4067; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. ANALYTIC_PROOF_CANDIDATE + FINITE. Previous Farkas script blob 1a176098b57669183a4d0978b9ee3c6c61bec3f6. New: compose local arithmetic refutations with logical continuation slices into one source-bound PB UNSAT proof; no new local bound or priority claim.

Scope: finite explicit deterministic nondestructive one-shot labelled sensors, state-independent positive integer paid costs, visible adversarial erasures <=t, exact query. State alpha=(B,U,t), remaining budget b_alpha=b_root-sum(cost of used labels), W_alpha=1 iff a winning strategy exists. Source binder independently reconstructs legal outcomes, all affordable actions, root, remaining budgets and leaf constraints. At nonterminal split select one legal successor beta_i for EVERY affordable i, add -W_alpha+sum_i W_beta_i>=0. This is necessary: a winning strategy has at least one winning action with all legal outcomes winning. At a terminal add W>=1. At a leaf choose anchor a and opposite target y in B. Introduce private Boolean p_i,e_i for remaining labels and add guarded coverage sum_{D_z}p_i-W_alpha>=0 for every opposite z; guarded loss sum_{D_y}e_i-t W_alpha>=0; disjointness -p_i-e_i>=-1, nonnegativity, and cost <=b_alpha. No loss row for t=0; empty budget row unnecessary. If W=1 choose a winning strategy, follow anchor a, adversary erases first t attempts in D_y, others succeed. Final query correctness gives coverage, in particular a successful D_y attempt forces t prior failures in D_y. If W=0 choose all private bits zero. Thus if root wins, assigning all W to actual truth and choosing independent witnesses at winning leaves satisfies EVERY bound source row, including root W=1. This is a one-way semantic lift, not equivalence. Formula UNSAT proves source budget infeasibility; SAT cannot prove winning. Private variables are essential.

A previous local positive linear combination with strict contradiction 0>=h>0, after guarding, becomes -M W>=h-M, where M is sum of premise multiplier times original guard RHS (coverage and loss only). Since zero private variables satisfy the W=0 case, 0<h<=M. Divide by M using integer rounding to obtain -W>=0 (equivalently M*(1-W)>=h -> 1-W>=1). Exact-divisible signed variable coefficients give same result as normal literal division. At splits add derived -W_child>=0 once per selected action to derive -W_parent>=0; no unverified branch omission. Finish with root W>=1. Induction in postorder (every action uses one label) yields one pol line per negative node plus one final line; literal record and bit complexity depend on local rows and coefficients. No general polynomial certificate claim. Complete fallback is all splits with unaffordable/no-action base; local leaf rule optional. The generator uses previous greedy integer weights and reference Bellman; no claim of solving acceleration. Root proof and local leaf IDs checked by source binder, arithmetic checker separately parses exact serialized OPB and PBP, accepts restricted positive combination/exact-divisible division, not general VeriPB, not kernel formally verified. Candidate syntax per https://veripb.org/overview.html . Primary context: Koops et al., CP 2025, https://doi.org/10.4230/LIPIcs.CP.2025.21 and Necula, POPL 1997, https://doi.org/10.1145/263699.263712 . No external checker installed/executed. No formal status promotion.

Red team: two sensors costs (1,1), first reveals query, second constant, budget 1. Root winning, after spending budget on second sensor losing continuation. Unguarded coverage and zero remaining budget imply contradiction even though root wins. Generic arithmetic checker accepts corrupted formula refutation; exact source binder rejects. Correct guarded formula has explicit satisfying assignment. Mixed proof on (a&b)|(c&d) unit costs, budget 3: root local bound fails, combination succeeds; oracle optimum 4. Positive panel lifts source strategies into arbitrary selected slices, including terminal nodes. Tests on explicit binary tables, seeded ternary tables (possible duplicates), and named countermodels; no physical data. All timings single V8 run; producer time includes pure slice, mixed slice, binding and assembly, not comparable standalone; source binder shared with producer, arithmetic parser separate. Model discovery, peak RAM, energy, external dependency validation, strongest equal-assurance total cost NOT MEASURED. Historical OMEGA-006 unavailable; no actual Corsa/Olivia invocation. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. NEXT: execute externally verified PB checker on exact OPB/PBP bytes and formalize one-way source lift incl. shared-node guards. No merge.
Actual output:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",
  "stats": {
    "models": 377,
    "contracts": 2684,
    "negative": 2318,
    "positive": 366,
    "pureNodes": 7851,
    "mixedNodes": 2829,
    "splitNodes": 121,
    "localLeaves": 2708,
    "interiorLocalLeaves": 469,
    "mixedProofs": 79,
    "rows": 33946,
    "vars": 17343,
    "steps": 5147,
    "divisions": 1903,
    "opbChars": 714258,
    "pbpChars": 361661,
    "positiveModelsLifted": 367,
    "liftRowsChecked": 12823,
    "mutations": 4651,
    "oracleMs": 287,
    "produceMs": 420,
    "bindingMs": 155,
    "checkMs": 133
  },
  "strictHybrid": {
    "value": 4,
    "budget": 3,
    "nodes": 21,
    "leaves": 12,
    "splits": 9,
    "opbChars": 1876,
    "pbpChars": 614
  },
  "wrongCompiler": {
    "sourceValue": 1,
    "budget": 1,
    "unguardedProofAcceptedByArithmetic": true,
    "sourceBinderRejected": true
  },
  "elapsedMs": 1517
}
*/
