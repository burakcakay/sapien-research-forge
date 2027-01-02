function research(){
const t0=Date.now(), assert=(x,m)=>{if(!x)throw Error(m)},sub=(a,b)=>(a&b)===a,pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
const counts={tables:0,admitted:0,nonuniform:0,negativeWitnesses:0,receiverAccepted:0,mutationsRejected:0,positiveContracts:0,referenceStates:0,quotientStates:0,producerMs:0,receiverMs:0,enumeratedProfileMs:0,referenceSolveMs:0,quotientSolveMs:0};
function diff(X,a,b){let m=0;for(let i=0;i<X[a].length;i++)if(X[a][i]!==X[b][i])m|=1<<i;return m}
function compile(X,Q){
 let N=X.length,n=X[0].length,F=(1<<n)-1,M=new Set(),D=Array.from({length:N},()=>new Map());
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)if(Q[a]!==Q[b]){let d=diff(X,a,b);M.add(d);D[a].set(d,b);D[b].set(d,a)}
 let H=[...M].sort((a,b)=>pop(a)-pop(b)||a-b).filter((a,i,ar)=>!ar.slice(0,i).some(b=>sub(b,a)));
 for(let d of H)for(let a=0;a<N;a++)if(!D[a].has(d)){let b=D.findIndex(row=>row.has(d));return {ok:false,P:F^d,terminal:a,nonterminal:b,other:D[b].get(d)}}
 return {ok:true,H,witness:H.map(d=>D.map(row=>row.get(d)))};
}
function check(X,Q,p){
 let N=X.length,n=X[0].length,F=(1<<n)-1;
 if(!p||typeof p.ok!=="boolean")return false;
 if(!p.ok){let {P,terminal:a,nonterminal:b,other:c}=p;if(!Number.isInteger(P)||P<0||P>F||[a,b,c].some(i=>!Number.isInteger(i)||i<0||i>=N))return false;
 let agree=(x,y)=>{for(let i=0;i<n;i++)if((P>>i&1)&&X[x][i]!==X[y][i])return false;return true};
 return Q[b]!==Q[c]&&agree(b,c)&&Q.every((q,j)=>q===Q[a]||!agree(a,j))}
 let H=p.H,W=p.witness;if(!Array.isArray(H)||!Array.isArray(W)||H.length!==W.length)return false;
 for(let k=0;k<H.length;k++){let d=H[k];if(!Number.isInteger(d)||d<0||d>F||!Array.isArray(W[k])||W[k].length!==N)return false;
 for(let l=0;l<k;l++)if(sub(H[l],d)||sub(d,H[l]))return false;
 for(let a=0;a<N;a++){let b=W[k][a];if(!Number.isInteger(b)||b<0||b>=N||Q[b]===Q[a])return false;for(let i=0;i<n;i++)if((X[a][i]!==X[b][i])!==Boolean(d>>i&1))return false}}
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)if(Q[a]!==Q[b]){
 let covered=false;for(let d of H){let valid=true;for(let i=0;i<n;i++)if((d>>i&1)&&X[a][i]===X[b][i]){valid=false;break}if(valid){covered=true;break}}if(!covered)return false}
 return true;
}
function uniformRef(X,Q){let n=X[0].length,N=X.length;for(let P=0;P<(1<<n);P++){let fs=new Map();for(let a=0;a<N;a++){let key=X[a].filter((_,i)=>P>>i&1).join(",");if(!fs.has(key))fs.set(key,new Set());fs.get(key).add(Q[a])}let v=[...fs.values()].map(s=>s.size===1);if(v.some(Boolean)&&!v.every(Boolean))return false}return true}
function solve(X,Q,c,s,p){
 let n=c.length,N=X.length,F=(1<<n)-1,INF=c.reduce((a,b)=>a+b,0)+1,full=(1<<N)-1,mem=new Map();
 function direct(B,U,t){let vals=new Set();for(let a=0;a<N;a++)if(B>>a&1)vals.add(Q[a]);if(vals.size===1)return 0;let k=`${B}/${U}/${t}`;if(mem.has(k))return mem.get(k);let best=INF;for(let i=0;i<n;i++)if(U>>i&1){let fs=new Map();for(let a=0;a<N;a++)if(B>>a&1)fs.set(X[a][i],(fs.get(X[a][i])||0)|(1<<a));let u=U^(1<<i),v=0;for(let b of fs.values())v=Math.max(v,direct(b,u,t));if(t)v=Math.max(v,direct(B,u,t-1));best=Math.min(best,INF,c[i]+v)}mem.set(k,best);return best}
 let z=Date.now(),v=direct(full,F,s);counts.referenceSolveMs+=Date.now()-z;counts.referenceStates+=mem.size;
 const memo=new Map();function quot(P,U,t){if(p.H.every(d=>(P&d)!==0))return 0;let k=`${P}/${U}/${t}`;if(memo.has(k))return memo.get(k);let best=INF;for(let i=0;i<n;i++)if(U>>i&1){let b=1<<i,w=quot(P|b,U^b,t);if(t)w=Math.max(w,quot(P,U^b,t-1));best=Math.min(best,INF,c[i]+w)}memo.set(k,best);return best}
 z=Date.now();let w=quot(0,F,s);counts.quotientSolveMs+=Date.now()-z;counts.quotientStates+=memo.size;assert(v===w,"minimax");counts.positiveContracts++;return v===INF?null:v;
}
function test(X,Q,run,mutate){
 let z=Date.now(),p=compile(X,Q);counts.producerMs+=Date.now()-z;z=Date.now();assert(check(X,Q,p),"receiver");counts.receiverMs+=Date.now()-z;counts.receiverAccepted++;counts.tables++;
 z=Date.now();assert(p.ok===uniformRef(X,Q),"uniform reference");counts.enumeratedProfileMs+=Date.now()-z;
 if(p.ok){counts.admitted++;if(run)for(let s=0;s<=2;s++)solve(X,Q,X[0].map((_,i)=>1+(i*3+Q[0])%5),s,p);
 if(mutate&&p.H.length){let m=JSON.parse(JSON.stringify(p));m.witness[0][0]=0;assert(!check(X,Q,m),"fake witness");counts.mutationsRejected++;m=JSON.parse(JSON.stringify(p));m.H.shift();m.witness.shift();assert(!check(X,Q,m),"missing edge");counts.mutationsRejected++}}
 else{counts.nonuniform++;counts.negativeWitnesses++;if(mutate){let m={...p,other:p.nonterminal};assert(!check(X,Q,m),"fake negative");counts.mutationsRejected++}}
 return p;
}
for(let b=0;b<65536;b++){let X=Array.from({length:4},(_,a)=>Array.from({length:3},(_,i)=>(b>>(a*4+i))&1)),Q=Array.from({length:4},(_,a)=>(b>>(a*4+3))&1);test(X,Q,b%37===0,true)}
let X=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a||b)X.push([a,b]);let Q=X.map((_,i)=>i),p=test(X,Q,true,true);assert(p.ok&&p.H.length===2&&p.H.includes(1)&&p.H.includes(2),"nontransitive example");
let sizes=X.map(([a,b])=>[X.filter(r=>r[0]===a).length,X.filter(r=>r[1]===b).length].join(","));assert(new Set(sizes).size>1,"no transitive label-preserving action");
const unit=[solve(X,Q,[1,1],0,p),solve(X,Q,[1,1],1,p)];assert(unit[0]===2&&unit[1]===null,"unit");
const bad=X.map(r=>r.slice());bad[0]=bad[1].slice();assert(!check(bad,Q,p),"source mutation");counts.mutationsRejected++;
let large=[];for(let n of [12,18,24]){let a=Array.from({length:64},(_,j)=>Array.from({length:n},(_,i)=>(j>>(i%6))&1)),q=a.map((_,j)=>j);let z=Date.now(),p=compile(a,q),prod=Date.now()-z;z=Date.now();assert(check(a,q,p),"large source");let verify=Date.now()-z;assert(p.ok&&p.H.length===6,"large");large.push({states:a.length,labels:n,edges:p.H.length,possibleSubsets:2**n,productionMs:prod,verificationMs:verify,certificateChars:JSON.stringify(p).length})}
return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",counts,nontransitive:{states:X.length,edgeMasks:p.H,fibreSizeTypes:[...new Set(sizes)],adaptive0:unit[0],adaptive1:unit[1]},large,elapsedMs:Date.now()-t0}
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01/P3, 2026-12-07. Parent 2fd3fffa50894b9a627eae91ee9259cbf79c40b8; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: explicit finite nonempty deterministic total observation table with finite alphabets, one-shot labelled nondestructive observations, query q, state-independent positive paid integer costs, adversarial visible erasures bounded globally by s. Prototype masks require n<=30 (direct oracle also N<=30); tested numeric alphabets only. No generalized parser. INF=sum(c)+1 sentinel for tested integers. Actual target outputs must still be decoded from transcript.

For each state x and cross-query pair x,y define D(x,y)={i:f_i(x)!=f_i(y)}. Let H be the inclusion-minimal sets among all cross-query D, including empty edge if present. A successful-label set P globally determines q iff it hits every edge H. Local determinacy at x iff it hits every D incident to x. The following are equivalent: (a) for every P, all nonempty fibres of f_P are terminal or all nonterminal; (b) every state x is incident to every global minimal edge h in H (exact D=h, query differs). Proof b=>a: local hitting implies hits all H by witnesses; global hitting implies hits all D by minimality. a=>b contraposition: absent incident h at x, put P=I minus h. No incident D disjoint from P, because then D subset h and global minimality forces D=h. Thus x fibre terminal. Some cross-query pair realizes h and lies in a nonterminal fibre. This also constructs a negative certificate. Empty H corresponds to constant q; empty edge retained for indistinguishable conflicting states. Source-bound positive certificate checks antichain, exact incident witness for each x,h and coverage of every cross-query pair. These imply H equals the global minimal edge family; no trusted group action. Negative receiver checks explicit terminal and nonterminal fibre witnesses. For explicit N states, n labels, K<=N(N-1)/2 distinct masks: simple preprocessing O(N^2 n+K^2 n), witness/coverage receiver O(n(K^2+N|H|+N^2|H|)) in a general set model, excluding sorting overhead; no 2^n subset enumeration for profile detection. Witness size O(|H|(n+N log N)) bits, ignoring encoding overhead. These are polynomial in explicit table size, not succinct input size.

For uniform profile, status-only minimax recurrence is exact for arbitrary paid costs and visible erasure budget: terminal predicate hits H; successful branch changes P identically for every possible outcome, so induction on remaining labels removes outcome dependence from continuation value. Failure branch leaves P and decrements allowance. Lift a policy by executing same labelled actions and decoding q from successful outcomes. No universal polynomial optimum algorithm; hitting set and DP can still be exponential. Uniformity is necessary for this all-fibres terminal contract, not necessary for equality of initial minimax optima at particular costs. Nontransitive countermodel: full 3x3 grid minus (0,0), q unique state, coordinate observations. Every row and column has >=2 states, any both identify. Uniform H={{1},{2}}; unequal per-label fibre cardinalities exclude a transitive action preserving both labelled observation partitions, so extends previous equivariant profile. Unit-cost optimum 2 without erasure, infeasible with one. Nonuniform sources reject quotient, not mathematical solvability. Distinct observation labels remain distinct resources.

Classical context: Skowron and Rauszer, The Discernibility Matrices and Functions in Information Systems (1992), doi:10.1007/978-94-015-7975-9_21 (bibliographic metadata only); Miao et al., Relative reducts in consistent and inconsistent decision tables of the Pawlak rough set model (2009), doi:10.1016/j.ins.2009.08.020 (decision-relative discernibility). The global hypergraph construction is classical; independently derived uniform-fibre test and paid adaptive certificate transfer are scoped contributions; no priority claim. No physical claim. 65,536 labelled binary tables exhaustive for four states, three observation columns and one query column; one nonbinary example; deterministic sampled subset for Bellman comparisons plus example. Three large synthetic repeated-coordinate tables only profile generation/check, no exact optimum comparison or full subset reference. Timings integer Date.now single runs and not equal-assurance strong classical benchmark. No actual Corsa/Olivia or formal kernel, G0 OPEN, G1 LOCKED, OMEGA-006 original packet/translator unavailable, NX-01 PARTIAL. Peak RAM, energy, discovery, dependency verification and strongest baseline NOT MEASURED. NEXT: handle nonuniform fibres with exact continuation equivalence or certified lower/upper bounds, and formalize the source-binding theorem before promotion. No merge.
Actual output:
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "counts": {
    "tables": 65537,
    "admitted": 11777,
    "nonuniform": 53760,
    "negativeWitnesses": 53760,
    "receiverAccepted": 65537,
    "mutationsRejected": 60931,
    "positiveContracts": 977,
    "referenceStates": 5044,
    "quotientStates": 3739,
    "producerMs": 249,
    "receiverMs": 92,
    "enumeratedProfileMs": 388,
    "referenceSolveMs": 14,
    "quotientSolveMs": 2
  },
  "nontransitive": {
    "states": 8,
    "edgeMasks": [
      1,
      2
    ],
    "fibreSizeTypes": [
      "2,3",
      "3,2",
      "3,3"
    ],
    "adaptive0": 2,
    "adaptive1": null
  },
  "large": [
    {
      "states": 64,
      "labels": 12,
      "edges": 6,
      "possibleSubsets": 4096,
      "productionMs": 2,
      "verificationMs": 1,
      "certificateChars": 1158
    },
    {
      "states": 64,
      "labels": 18,
      "edges": 6,
      "possibleSubsets": 262144,
      "productionMs": 2,
      "verificationMs": 2,
      "certificateChars": 1168
    },
    {
      "states": 64,
      "labels": 24,
      "edges": 6,
      "possibleSubsets": 16777216,
      "productionMs": 3,
      "verificationMs": 2,
      "certificateChars": 1179
    }
  ],
  "elapsedMs": 1014
}
*/
