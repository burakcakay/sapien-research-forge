function research(){
"use strict";
const start=Date.now(),assert=(x,m)=>{if(!x)throw Error(m)},I=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((x,y)=>x+y,0n),min=a=>a.reduce((x,y)=>x<y?x:y),sort=a=>a.slice().sort((x,y)=>x<y?-1:x>y?1:0),pos=x=>x>0n?x:0n,clone=x=>JSON.parse(JSON.stringify(x)),valid=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h,nat=x=>typeof x==="string"&&/^(0|[1-9][0-9]*)$/.test(x);
let seed=0x182483a1;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
const S={models:0,contracts:0,anchorTargetChecks:0,finiteDualEqualities:0,localRelaxationChecks:0,certificates:0,finiteCertificates:0,impossibleCertificates:0,rationalCertificates:0,mutationRejects:0,rows:0,multipliers:0,maxTerms:0,opbChars:0,pbpChars:0,oracleMs:0,produceMs:0,verifyMs:0,relaxationMs:0};
const scope=(X,q,c,t,b,a,y,d)=>JSON.stringify(["NX01/paid-erasure-farkas/v1",X,q,c,t,b,a,y,String(d)]);
function opb(n,R){return `* #variable= ${2*n} #constraint= ${R.length}\n`+R.map(([v,k])=>v.map((z,i)=>z===0n?"":`${z>0n?"+":""}${z} x${i+1}`).filter(Boolean).join(" ")+` >= ${k} ;`).join("\n")+"\n"}
function pbp(m,T){return `pseudo-Boolean proof version 3.0\nf ${m} ;\npol `+T.map(([i,w],j)=>`${i}${w==="1"?"":` ${w} *`}${j?" +":""}`).join(" ")+` ;\noutput NONE ;\nconclusion UNSAT : ${m+1} ;\nend pseudo-Boolean proof ;\n`}
function produce(X,q,c,t,b,a,y,d,w){
 let n=c.length,J=I(n),opp=I(q.length).filter(z=>q[z]!==q[a]),D=z=>J.filter(i=>X[a][i]!==X[z][i]),H=D(y),C=c.map(x=>BigInt(x)*d),r=C.map((x,i)=>x-sum(opp.filter(z=>D(z).includes(i)).map(z=>w[z]))),L=sum(opp.map(z=>w[z])),dead=H.length<=t;
 assert(r.every(x=>x>=0n),"capacity");
 let beta=dead?1n:sort(H.map(i=>C[i]))[t],g=J.map(i=>H.includes(i)?dead?1n:pos(beta-C[i]):0n),alpha=dead?1n:min(H.map(i=>r[i]+g[i])),bound=dead?null:L+alpha+BigInt(t)*beta-sum(g),R=[],T=[];
 function add(f,k,m){assert(m>=0n,"positive multiplier");R.push([I(2*n).map(f),k]);if(m)T.push([R.length,String(m)])}
 for(let z of opp)add(i=>i<n&&D(z).includes(i)?1n:0n,1n,dead?(z===y?1n:0n):w[z]+(z===y?alpha:0n));
 add(i=>i>=n&&H.includes(i-n)?1n:0n,BigInt(t),beta);
 for(let i of J)add(j=>j===i||j===i+n?-1n:0n,-1n,g[i]);
 for(let i of J)add(j=>j===i?1n:0n,0n,dead?0n:r[i]+g[i]-(H.includes(i)?alpha:0n));
 for(let i of J)add(j=>j===i+n?1n:0n,0n,dead?0n:C[i]+g[i]-(H.includes(i)?beta:0n));
 add(i=>-C[i%n],-d*BigInt(b),dead?0n:1n);
 return {bound,p:{scope:scope(X,q,c,t,b,a,y,d),den:String(d),a,y,terms:T,opb:opb(n,R),pbp:pbp(R.length,T)}};
}
// Independent sparse premise reconstruction; exact combination checker has no solver or dual-bound rule.
function verify(X,q,c,t,b,a,y,p){
 try{
 let n=c.length,N=q.length,C=c.reduce((a,b)=>a+b,0);
 if(!valid(n,1,16)||!valid(N,2,32)||!Array.isArray(X)||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(x=>valid(x,1,Number.MAX_SAFE_INTEGER))||!Number.isSafeInteger(C)||!valid(t,0,n)||!valid(b,0,C)||!valid(a,0,N-1)||!valid(y,0,N-1)||q[a]===q[y]||!p||p.a!==a||p.y!==y||!nat(p.den)||p.den==="0"||p.den.length>100)return null;
 let d=BigInt(p.den);if(p.scope!==scope(X,q,c,t,b,a,y,d))return null;
 let R=[],add=(entries,k)=>{let v=Array(2*n).fill(0n);for(let [i,z] of entries)v[i]+=z;R.push([v,k])};
 for(let z=0;z<N;z++)if(q[z]!==q[a]){let row=[];for(let i=0;i<n;i++)if(X[z][i]!==X[a][i])row.push([i,1n]);add(row,1n)}
 let row=[];for(let i=0;i<n;i++)if(X[a][i]!==X[y][i])row.push([n+i,1n]);add(row,BigInt(t));
 for(let i=0;i<n;i++)add([[i,-1n],[i+n,-1n]],-1n);
 for(let i=0;i<2*n;i++)add([[i,1n]],0n);
 add(I(2*n).map(i=>[i,-d*BigInt(c[i%n])]),-d*BigInt(b));
 if(p.opb!==opb(n,R)||!Array.isArray(p.terms)||!p.terms.length||p.terms.length>R.length||p.pbp!==pbp(R.length,p.terms))return null;
 let v=Array(2*n).fill(0n),rhs=0n,last=0;
 for(let term of p.terms){if(!Array.isArray(term)||term.length!==2||!valid(term[0],last+1,R.length)||!nat(term[1])||term[1]==="0"||term[1].length>128)return null;last=term[0];let w=BigInt(term[1]),[a,k]=R[last-1];for(let j=0;j<v.length;j++)v[j]+=w*a[j];rhs+=w*k}
 return v.every(x=>x===0n)&&rhs>0n?{rows:R.length,rhs:String(rhs)}:null;
 }catch{return null}
}
function oracle(X,q,c,t){let inf=c.reduce((a,b)=>a+b,0)+1,M=new Map();function f(B,U,s){if(B.every(x=>q[x]===q[B[0]]))return 0;let key=B.join(",")+"|"+U.join(",")+"|"+s;if(M.has(key))return M.get(key);let best=inf;for(let i of U){let u=U.filter(j=>j!==i),parts=new Map();for(let z of B){if(!parts.has(X[z][i]))parts.set(X[z][i],[]);parts.get(X[z][i]).push(z)}let v=Math.max(...Array.from(parts.values()).map(P=>f(P,u,s)));if(s)v=Math.max(v,f(B,u,s-1));best=Math.min(best,inf,c[i]+v)}M.set(key,best);return best}return f(I(q.length),I(c.length),t)}
function relax(X,q,c,t,a,y){let n=c.length,best=Infinity;for(let m=0;m<3**n;m++){let p=[],e=[],x=m,cost=0;for(let i=0;i<n;i++,x=Math.floor(x/3)){if(x%3===1)p.push(i);if(x%3===2)e.push(i);if(x%3)cost+=c[i]}if(cost>=best||e.filter(i=>X[a][i]!==X[y][i]).length<t)continue;if(I(q.length).every(z=>q[z]===q[a]||p.some(i=>X[a][i]!==X[z][i])))best=cost}return best}
function panel(X,q,c,t,k){
 let z=Date.now(),v=oracle(X,q,c,t),inf=c.reduce((a,b)=>a+b,0)+1;S.oracleMs+=Date.now()-z;S.contracts++;let best=null;
 for(let a of I(q.length)){
 let d=k%2?2n:1n,C=c.map(x=>BigInt(x)*d),r=C.slice(),w=q.map(()=>0n);
 for(let z of I(q.length))if(q[z]!==q[a]){let H=I(c.length).filter(i=>X[a][i]!==X[z][i]);if(H.length){w[z]=min(H.map(i=>r[i]));if(k%2)w[z]/=2n;for(let i of H)r[i]-=w[z]}}
 let L=sum(w);
 for(let y of I(q.length))if(q[y]!==q[a]){
 S.anchorTargetChecks++;let H=I(c.length).filter(i=>X[a][i]!==X[y][i]),value;
 if(H.length<=t){value=null;assert(v===inf,"infinity")}else{let beta=sort(H.map(i=>C[i]))[t],g=H.map(i=>pos(beta-C[i])),old=L+min(H.map(j=>r[j]+sum(sort(H.filter(i=>i!==j).map(i=>C[i])).slice(0,t)))),neu=L+BigInt(t)*beta-sum(g)+min(H.map((j,k)=>r[j]+g[k]));assert(old===neu,"dual equality");S.finiteDualEqualities++;value=(neu+d-1n)/d;assert(v===inf||value<=BigInt(v),"oracle bound")}
 if(k%17===0){let z=Date.now(),R=relax(X,q,c,t,a,y);S.relaxationMs+=Date.now()-z;S.localRelaxationChecks++;assert(value===null?R===Infinity:R===Infinity||value<=BigInt(R),"relax bound");assert(v===inf||R<=v,"necessary relaxation")}
 if(!best||value===null||(best.value!==null&&value>best.value))best={a,y,d,w,value};
 }}
 if(!best||best.value===0n)return;
 let {a,y,d,w,value}=best,b=value===null?inf-1:Number(value-1n),z0=Date.now(),r=produce(X,q,c,t,b,a,y,d,w);S.produceMs+=Date.now()-z0;
 assert(value===null?r.bound===null:(r.bound+d-1n)/d===value,"producer bound");
 z0=Date.now();let out=verify(X,q,c,t,b,a,y,r.p);S.verifyMs+=Date.now()-z0;assert(out,"receiver");
 S.certificates++;if(value===null)S.impossibleCertificates++;else S.finiteCertificates++;if(d>1n)S.rationalCertificates++;
 S.rows+=out.rows;S.multipliers+=r.p.terms.length;S.maxTerms=Math.max(S.maxTerms,r.p.terms.length);S.opbChars+=r.p.opb.length;S.pbpChars+=r.p.pbp.length;
 for(let mutate of [x=>x.scope+=" ",x=>x.opb+=" ",x=>x.pbp+=" ",x=>{x.terms[0][1]="-1";x.pbp=pbp(out.rows,x.terms)},x=>{x.terms=[];x.pbp=pbp(out.rows,x.terms)}]){let bad=clone(r.p);mutate(bad);assert(!verify(X,q,c,t,b,a,y,bad),"mutation");S.mutationRejects++}
 if(value!==null){let bad=clone(r.p);bad.scope=scope(X,q,c,t,b+1,a,y,d);assert(!verify(X,q,c,t,b+1,a,y,bad),"budget mutation");S.mutationRejects++}
}
for(let m=0;m<512;m++){let X=[[0,0,0],...I(3).map(j=>I(3).map(i=>(m>>(3*j+i))&1))],q=[0,1,1,1];S.models++;for(let c of [[1,1,1],[1,2,3],[3,2,1]])for(let t=0;t<=2;t++)panel(X,q,c,t,m)}
for(let k=0;k<96;k++){let X=I(5).map(()=>I(5).map(()=>rnd(3))),q=I(5).map(()=>rnd(3)),c=I(5).map(()=>1+rnd(6));S.models++;for(let t=0;t<=2;t++)panel(X,q,c,t,k+513)}
let X=[[0,0],[1,1]],q=[0,1],c=[1,3],p=produce(X,q,c,1,3,0,1,1n,[0n,1n]).p;assert(verify(X,q,c,1,3,0,1,p),"example");let bad=clone(p);bad.scope=scope(X,q,[1,1],1,2,0,1,1n);assert(oracle(X,q,[1,1],1)===2&&!verify(X,q,[1,1],1,2,0,1,bad),"satisfiable rebound source");S.mutationRejects++;
let A=I(16).map(z=>I(4).map(i=>(z>>i)&1)),Q=A.map(([a,b,c,d])=>(a&b)|(c&d)),rel=[];for(let a of I(16))for(let y of I(16))if(Q[a]!==Q[y])rel.push(relax(A,Q,[1,1,1,1],0,a,y));assert(Math.max(...rel)===2&&oracle(A,Q,[1,1,1,1],0)===4,"strict relaxation gap");
let bigC=[4503599627370495,4503599627370496],bigD=100000000000000000003n,bigB=9007199254740990,big=produce(X,q,bigC,1,bigB,0,1,bigD,[0n,1n]).p;assert(verify(X,q,bigC,1,bigB,0,1,big),"exact big integer");
return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",stats:S,example:{opb:p.opb,pbp:p.pbp,terms:p.terms,rhs:verify(X,q,c,1,3,0,1,p).rhs},countermodel:{anchorTargetRelaxations:rel.length,maxRelaxation:2,minimax:4},largeIntegerTest:{den:String(bigD),rhs:verify(X,q,bigC,1,bigB,0,1,big).rhs},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3-G0, 2026-12-08. Parent 182483a19e99a5b009136dad685feb39fd3410f6; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27. ANALYTIC_PLUS_FINITE_NOT_FORMAL. Parent paid-erasure-packing blob 76defe7704d5bee6585ff1e86aacc09db2be1b70. No novelty claim, no new local optimization. New result: the previous min-over-successful-label correction has a single nonnegative linear-combination proof without case splitting; generates OPB and candidate VeriPB v3 syntax. No external checker run.

Scope: explicit finite deterministic nondestructive one-shot labelled observations, positive integer state-independent paid costs, at most t visible adversarial erasures, exact query. For anchor a and opposite y, any winning strategy against adversary that erases first t attempts from D_y and succeeds otherwise has success/erasure indicator vectors p,e. All opposite z must satisfy sum_{i in D_z} p_i >= 1. In particular a success from D_y implies t prior paid erasures in D_y, so sum_{D_y} e_i >= t. For every label p_i+e_i<=1, p_i,e_i>=0, and cost <= b. These necessary premises are source-derived; feasibility is not sufficient for a winning strategy. External contract includes entire observation table, query, costs, loss, budget, anchor and opposite labels and positive integer scale d. Root model only; a continuation can be projected but parent receipt integration is not implemented.

Let C_i=d*c_i, integer dual weights w_z >=0, load_i=sum_{z:i in D_z} w_z <= C_i, r_i=C_i-load_i, L=sum w_z. For |D_y|>t choose beta=(t+1)-th smallest C_i in D_y, gamma_i=max(0,beta-C_i) for i in D_y and zero elsewhere, alpha=min_{i in D_y}(r_i+gamma_i). For every j in D_y, beta lies between t-th and (t+1)-th order statistics of D_y without j (at endpoints use the usual vacuous bounds; t=0 yields beta=min C, gamma=0). Thus sum of t cheapest costs excluding j equals t*beta-sum gamma_i+gamma_j. The old correction min_j(r_j+sum_t cheapest excluding j) equals alpha+t*beta-sum gamma. No search over cases is needed to certify it.

Multiply coverage rows by w_z (plus alpha on row y), erasure count by beta, disjointness rows -p_i-e_i>=-1 by gamma_i, nonnegativity of p_i by r_i+gamma_i-alpha*1_{D_y}(i), nonnegativity of e_i by C_i+gamma_i-beta*1_{D_y}(i), and scaled negative budget row -sum C_i(p_i+e_i)>=-d*b by 1. All coefficients are nonnegative by construction. Summation cancels every variable and gives 0>=L+alpha+t*beta-sum gamma_i-d*b, a contradiction iff the right side is strictly positive. For |D_y|<=t, coverage y plus erasure count plus disjointness for i in D_y gives 0>=1+t-|D_y|. No integrality needed for linear-combination soundness; integer budget rounding follows automatically from strict positivity. At most (#opposites+3n+2) premise rows and multipliers, at most O(n*N) literal records (not bit-complexity bound; weights need log magnitude bits). A single pol line is not constant work. This replaces a special trusted numerical bound with exact premise reconstruction and a generic positive-sum checker. Serializer shared, source rows reconstructed separately, exact byte comparison. The receiver accepts only this restricted certificate format, not arbitrary VeriPB, not a formally verified kernel. OPB/PBP exports are candidates until parsed by actual VeriPB/CakePB.

Countermodel: all 16 states, q=(a AND b) OR (c AND d), unit costs, t=0. Every anchor has a size-two certificate, so every anchor/target transcript relaxation is feasible at budget 2, but exact minimax is 4. Thus all relaxed local SAT witnesses do not establish a global winning strategy. Do not promote local feasibility. Rebound satisfiable contract c=(1,1), t=1, b=2 rejects original valid contradiction for c=(1,3), t=1,b=3 even after scope string changed. Exact integer regression uses denominator 100000000000000000003 and safe integer cost total 9007199254740991. 
Literature: Koops et al. CP 2025, Practically Feasible Proof Logging for Pseudo-Boolean Optimization, https://doi.org/10.4230/LIPIcs.CP.2025.21 ; VeriPB v3 proof-format overview https://veripb.org/overview.html . Classical nonnegative linear combinations/Farkas reasoning; specific order-statistic identity independently derived, priority unestablished. No external VeriPB/CakePB, Lean, Coq or LRAT checker available/executed. Historical OMEGA-006 original unavailable. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. Actual experiment: 512 binary anchor tables x three costs x three loss budgets, 96 seeded ternary tables x three loss budgets, independent Bellman reference, 3-valued transcript enumeration on selected inputs, exact BigInt arithmetic, repeated scope/proof/formula mutations. Seeded models may duplicate. Timings single run in V8; no strongest baseline comparison, energy, peak RAM, discovery and dependency validation NOT MEASURED. No actual Olivia/Corsa. NEXT: use independently installed verified PB backend on exact serialized input and proof, formalize source-to-transcript necessity and bind to hybrid continuation receipt. No merge. 
Actual execution of archived function:
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "models": 608,
    "contracts": 4896,
    "anchorTargetChecks": 31554,
    "finiteDualEqualities": 17370,
    "localRelaxationChecks": 1872,
    "certificates": 4896,
    "finiteCertificates": 1405,
    "impossibleCertificates": 3491,
    "rationalCertificates": 2448,
    "mutationRejects": 25886,
    "rows": 63504,
    "multipliers": 20350,
    "maxTerms": 14,
    "opbChars": 1278757,
    "pbpChars": 643215,
    "oracleMs": 716,
    "produceMs": 429,
    "verifyMs": 407,
    "relaxationMs": 107
  },
  "example": {
    "opb": "* #variable= 4 #constraint= 9\n+1 x1 +1 x2 >= 1 ;\n+1 x3 +1 x4 >= 1 ;\n-1 x1 -1 x3 >= -1 ;\n-1 x2 -1 x4 >= -1 ;\n+1 x1 >= 0 ;\n+1 x2 >= 0 ;\n+1 x3 >= 0 ;\n+1 x4 >= 0 ;\n-1 x1 -3 x2 -1 x3 -3 x4 >= -3 ;\n",
    "pbp": "pseudo-Boolean proof version 3.0\nf 9 ;\npol 1 3 * 2 3 * + 3 2 * + 9 + ;\noutput NONE ;\nconclusion UNSAT : 10 ;\nend pseudo-Boolean proof ;\n",
    "terms": [
      [
        1,
        "3"
      ],
      [
        2,
        "3"
      ],
      [
        3,
        "2"
      ],
      [
        9,
        "1"
      ]
    ],
    "rhs": "1"
  },
  "countermodel": {
    "anchorTargetRelaxations": 126,
    "maxRelaxation": 2,
    "minimax": 4
  },
  "largeIntegerTest": {
    "den": "100000000000000000003",
    "rhs": "100000000000000000003"
  },
  "elapsedMs": 3927
}
*/
