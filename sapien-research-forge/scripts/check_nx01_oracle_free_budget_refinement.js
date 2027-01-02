function research(){
const A=(x,m)=>{if(!x)throw Error(m)}, sum=a=>a.reduce((s,x)=>s+x,0),bits=(m,n)=>Array.from({length:n},(_,i)=>i).filter(i=>m&(1<<i)),key=s=>s.join(","),cp=x=>JSON.parse(JSON.stringify(x));
let seed=0x43524731;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
const S={models:0,contracts:0,yes:0,no:0,expanded:0,known:0,rounds:0,relaxVisits:0,baselineVisits:0,proofNodes:0,localLeaves:0,mutations:0,producerMs:0,checkerMs:0,referenceMs:0,fewerKnown:0,moreKnown:0,equalKnown:0};
function producer(X,q,c,t,b){
 const n=c.length,N=q.length,C=sum(c),root=[(1<<N)-1,(1<<n)-1,t],known=new Map(), expanded=new Set();let rounds=0,visits=0;
 const left=u=>b-C+sum(bits(u,n).map(i=>c[i]));
 function kids(s,i){let [B,U,t]=s, m=new Map();for(let z of bits(B,N))m.set(X[z][i],(m.get(X[z][i])||0)|(1<<z));let k=[...m.values()].map(v=>[v,U^(1<<i),t]);if(t)k.push([B,U^(1<<i),t-1]);return k}
 function bound(s){let [B,U,t]=s,J=bits(U,n),Z=bits(B,N),budget=left(U);
  for(let a of Z){let O=Z.filter(z=>q[z]!==q[a]),D=z=>J.filter(i=>X[a][i]!==X[z][i]);
   for(let y of O)if(D(y).length<=t)return ["dead",a,y];
   let r=c.slice(),w=[];for(let z of O){let v=Math.min(...D(z).map(i=>r[i]));if(v){w.push([z,v]);for(let i of D(z))r[i]-=v}}
   let L=sum(w.map(x=>x[1]));
   for(let y of O){let H=D(y),delta=Math.min(...H.map(j=>r[j]+sum(H.filter(i=>i!==j).map(i=>c[i]).sort((a,b)=>a-b).slice(0,t))));if(L+delta>budget)return ["bound",a,y,w]}
  }return null
 }
 function get(s){let k=key(s);if(!known.has(k)){let Z=bits(s[0],N),term=Z.every(z=>q[z]===q[Z[0]]);known.set(k,{s,leaf:term?["term"]:bound(s),actions:null})}return known.get(k)}
 function expand(v){let [B,U,t]=v.s;v.actions=bits(U,n).filter(i=>c[i]<=left(U)).map(i=>[i,kids(v.s,i)]);expanded.add(key(v.s))}
 let truth,memo,choose;
 for(;;){rounds++;memo=new Map();choose=new Map();
  function evalr(s){let k=key(s);if(memo.has(k))return memo.get(k);visits++;let v=get(s),r;if(v.leaf)r=v.leaf[0]==="term";else if(v.actions===null)r=true;else{r=false;for(let [i,cs] of v.actions)if(cs.every(evalr)){choose.set(k,i);r=true;break}}memo.set(k,r);return r}
  truth=evalr(root);
  if(!truth)break;
  let frontier=new Map(),seen=new Set();function walk(s){let k=key(s);if(seen.has(k))return;seen.add(k);let v=get(s);if(v.leaf)return;if(v.actions===null){frontier.set(k,v);return}let act=v.actions.find(x=>x[0]===choose.get(k));A(act,"choice");act[1].forEach(walk)}walk(root);
  if(!frontier.size)break;for(let v of frontier.values())expand(v)
 }
 let nodes=[],seen=new Set();
 function emit(s){let k=key(s);if(seen.has(k))return;seen.add(k);let v=get(s),r=v.leaf;
  if(!r){A(v.actions!==null,"unresolved leaf");if(truth){let [i,cs]=v.actions.find(x=>x[0]===choose.get(k));cs.forEach(emit);r=["win",i,cs.map(key)]}
   else{let a=v.actions.map(([i,cs])=>{let x=cs.find(z=>memo.get(key(z))===false);A(x,"missing losing child");emit(x);return [i,key(x)]});r=["lose",a]}}
  nodes.push([s,r])
 }emit(root);
 return {packet:{scope:JSON.stringify([X,q,c,t,b]),truth,nodes},expanded:expanded.size,known:known.size,rounds,visits}
}
// Independent receiver: does not call producer, bound generator, or reference.
function receive(X,q,c,t,b,p){
 try{
  const n=c.length,N=q.length,C=sum(c),R=[2**N-1,2**n-1,t];if(!Number.isInteger(n)||n<1||n>10||N<1||N>16||!Array.isArray(X)||X.length!==N||!X.every(r=>Array.isArray(r)&&r.length===n&&r.every(Number.isSafeInteger))||!q.every(Number.isSafeInteger)||!c.every(x=>Number.isSafeInteger(x)&&x>=1&&x<=1000000)||!Number.isInteger(t)||t<0||t>n||!Number.isInteger(b)||b<0||b>C||!p||p.scope!==JSON.stringify([X,q,c,t,b])||typeof p.truth!=="boolean"||!Array.isArray(p.nodes)||!p.nodes.length||p.nodes.length>100000)return false;
  let checked=new Map();
  for(let item of p.nodes){if(!Array.isArray(item)||item.length!==2)return false;let [s,r]=item;if(!Array.isArray(s)||s.length!==3||!s.every(Number.isInteger)||!Array.isArray(r))return false;let [B,U,e]=s,k=key(s);if(B<1||B>R[0]||U<0||U>R[1]||e<0||e>t||checked.has(k))return false;
   let Z=[],J=[],budget=b;for(let j=0;j<N;j++)if((B>>j)&1)Z.push(j);for(let i=0;i<n;i++)if((U>>i)&1)J.push(i);else budget-=c[i];if(budget<0)return false;
   const term=Z.every(z=>q[z]===q[Z[0]]),legal=J.filter(i=>c[i]<=budget),children=i=>{let a=new Set();for(let z of Z){let v=0;for(let h of Z)if(X[h][i]===X[z][i])v+=2**h;a.add(key([v,U-2**i,e]))}if(e)a.add(key([B,U-2**i,e-1]));return a};let deps=[];
   if(r[0]==="term"){if(!p.truth||!term||r.length!==1)return false}
   else if(term)return false;
   else if(r[0]==="win"){if(!p.truth||r.length!==3||!legal.includes(r[1])||!Array.isArray(r[2]))return false;let cs=children(r[1]);if(r[2].length!==cs.size||new Set(r[2]).size!==cs.size||!r[2].every(x=>cs.has(x)&&checked.has(x)))return false;deps=r[2]}
   else if(r[0]==="lose"){if(p.truth||r.length!==2||!Array.isArray(r[1])||r[1].length!==legal.length)return false;for(let j=0;j<legal.length;j++){let x=r[1][j];if(!Array.isArray(x)||x.length!==2||x[0]!==legal[j]||!children(x[0]).has(x[1])||!checked.has(x[1]))return false;deps.push(x[1])}}
   else if(r[0]==="dead"||r[0]==="bound"){if(p.truth||r.length!==(r[0]==="dead"?3:4))return false;let a=r[1],y=r[2];if(!Z.includes(a)||!Z.includes(y)||q[a]===q[y])return false;let H=J.filter(i=>X[a][i]!==X[y][i]);if(r[0]==="dead"){if(H.length>e)return false}
    else{if(H.length<=e||!Array.isArray(r[3]))return false;let used=new Set(),L=0,res=c.slice();for(let z of r[3]){if(!Array.isArray(z)||z.length!==2||!Z.includes(z[0])||q[z[0]]===q[a]||used.has(z[0])||!Number.isSafeInteger(z[1])||z[1]<1||z[1]>1000000)return false;used.add(z[0]);L+=z[1];for(let i of J)if(X[a][i]!==X[z[0]][i])res[i]-=z[1]}
     if(J.some(i=>res[i]<0))return false;
     // Independently enumerate the t failed labels and the first successful separator.
     let delta=Infinity;for(let j of H){let others=H.filter(i=>i!==j);for(let m=0;m<2**others.length;m++){let F=others.filter((_,k)=>(m>>k)&1);if(F.length===e)delta=Math.min(delta,res[j]+sum(F.map(i=>c[i])))}}if(!(L+delta>budget))return false;
    }}
   else return false;checked.set(k,deps)
  }
  let root=key(R);if(key(p.nodes.at(-1)[0])!==root)return false;let reach=new Set();function walk(k){if(reach.has(k))return;reach.add(k);for(let x of checked.get(k))walk(x)}walk(root);return reach.size===checked.size;
 }catch{return false}
}
// Independent classical exact budget decision, short-circuiting and memoization; no bounds.
function reference(X,q,c,t,b){
 let M=new Map(),n=c.length,N=q.length,C=sum(c);
 function W(B,U,e){let k=key([B,U,e]);if(M.has(k))return M.get(k);let Z=bits(B,N),r=Z.every(z=>q[z]===q[Z[0]]);if(!r){let budget=b-C+sum(bits(U,n).map(i=>c[i]));for(let i of bits(U,n)){if(c[i]>budget)continue;let next=U^(1<<i),p=new Map();for(let z of Z)p.set(X[z][i],(p.get(X[z][i])||0)|(1<<z));if((!e||W(B,next,e-1))&&[...p.values()].every(z=>W(z,next,e))){r=true;break}}}M.set(k,r);return r}
 return {truth:W((1<<N)-1,(1<<n)-1,t),visits:M.size}
}
function test(X,q,c,t,b,mutate){
 let t0=Date.now(),r=producer(X,q,c,t,b);S.producerMs+=Date.now()-t0;t0=Date.now();let a=reference(X,q,c,t,b);S.referenceMs+=Date.now()-t0;A(a.truth===r.packet.truth,"reference mismatch");t0=Date.now();A(receive(X,q,c,t,b,r.packet),"receiver");S.checkerMs+=Date.now()-t0;
 S.contracts++;S[a.truth?"yes":"no"]++;S.expanded+=r.expanded;S.known+=r.known;S.rounds+=r.rounds;S.relaxVisits+=r.visits;S.baselineVisits+=a.visits;S.proofNodes+=r.packet.nodes.length;S.localLeaves+=r.packet.nodes.filter(x=>["bound","dead"].includes(x[1][0])).length;S[r.known<a.visits?"fewerKnown":r.known>a.visits?"moreKnown":"equalKnown"]++;
 if(mutate){let p=r.packet;for(let change of [z=>z.scope+=" ",z=>z.truth=!z.truth,z=>{z.nodes.at(-1)[0][0]=0},z=>{let x=z.nodes.find(x=>x[1][0]==="win"||x[1][0]==="lose"&&x[1][1].length);if(x){let rr=x[1];(rr[0]==="win"?rr[2]:rr[1]).pop()}else z.nodes.at(-1)[1]=["term",1]}]){let z=cp(p);change(z);A(!receive(X,q,c,t,b,z),"mutation accepted");S.mutations++}}
 return {truth:a.truth,expanded:r.expanded,known:r.known,rounds:r.rounds,relaxVisits:r.visits,baselineVisits:a.visits,proof:r.packet.nodes.length}
}
for(let m=0;m<256;m++){let X=Array.from({length:4},(_,j)=>[(m>>(2*j))&1,(m>>(2*j+1))&1]);S.models++;for(let t=0;t<=1;t++)for(let b=0;b<=3;b++)test(X,[0,0,1,1],[1,2],t,b,b===1)}
for(let k=0;k<100;k++){let N=4+rnd(5),n=3+rnd(4),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=Array.from({length:N},()=>rnd(2)),c=Array.from({length:n},()=>1+rnd(4));S.models++;for(let t=0;t<=2;t++)for(let b of [...new Set([0,Math.floor(sum(c)/2),sum(c)])])test(X,q,c,t,b,true)}
let X=Array.from({length:16},(_,j)=>bits(15,4).map(i=>(j>>i)&1)),q=X.map(([a,b,c,d])=>(a&b)|(c&d)),c=[1,1,1,1];S.models++;let strict=test(X,q,c,0,3,true),win=test(X,q,c,0,4,true);A(!strict.truth&&win.truth&&strict.rounds>1,"strict refinement");
let p=producer([[0],[1]],[0,1],[1],0,0).packet;A(!p.truth&&receive([[0],[1]],[0,1],[1],0,0,p),"negative control");let z=cp(p);z.nodes[0][1]=["bound",0,1,[[1,2]]];A(!receive([[0],[1]],[0,1],[1],0,0,z),"overweight accepted");S.mutations++;
return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",stats:S,strict,win};
}
console.log(JSON.stringify(research(),null,2));

/*
NX-01/P3-G0, 2026-12-08. Parent 0d235521ff93febae51dafd04a16d11323f4e0ba; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. ANALYTIC_PROOF_CANDIDATE + FINITE. No proof-status promotion.
New delta: the previous guarded-PB producer used exact Bellman values to select losing successors. This independent prototype removes that dependency using optimistic frontier refinement, reuses the already established paid-erasure packing bound, and emits two-sided source-bound DAG receipts. It does not generate PB text or invoke the previous compiler; the negative receipt has the same per-action losing-child structure plus local witnesses and is a candidate input for that compiler. Not a general new game algorithm or speed claim.
Proof: finite explicit deterministic nondestructive one-shot sensors; positive integer costs, visible adversarial erasures, exact finite query. At a state (B,U,t), residual budget is root budget minus costs of used labels. True terminal = uniform query; sound local negative leaves use indistinguishability under t losses or the previous paid-erasure bound. In the latter, for any anchor a and opposite target y, let D_z be separating labels, nonnegative integer w_z with sum of weights incident to each i <= c_i, r_i residual, L=sum w. An adversary erases first t attempts in D_y and answers others according to a. Any successful strategy has successful labels covering all opposites and at least one j in D_y, plus t distinct erased D_y labels excluding j. Thus cost >= L + min_j(r_j+sum of t cheapest costs in D_y without j). If |D_y|<=t, all distinguishing labels can be erased. The checker independently enumerates the failed-label subsets instead of using the producer's sorting identity.
For an expanded set E, define R_E on the finite acyclic continuation graph: actual terminal true; certified local losing leaf false; remaining unexpanded state true; expanded ordinary state OR over every affordable action of AND over every legal child. By induction on |U|, actual winning W implies R_E. Growing E changes previously optimistic leaves to an AND/OR expression, so R_E is pointwise nonincreasing. If R_E(root)=false, for each affordable action choose one false child, recursively until certified negative leaf or empty action set. This is an exact negative DAG receipt, checked without the generator or reference. If R_E(root)=true, choose a winning abstract action at each expanded state and follow all legal outcomes. If no unresolved ordinary frontier remains, this is a concrete winning strategy DAG (induction on |U|). Otherwise expand all unresolved frontier nodes of this strategy. Every unsuccessful optimistic round adds at least one previously unexpanded reachable ordinary node; there are D reachable nodes, so at most D+1 rounds, with no polynomial guarantee in source size. Using memoization per round costs at most O((D+1)(D+edges)) Boolean evaluations in the full reachable graph, excluding local witness discovery. The independent receiver requires exact external scope, root, legal labels/children, all affordable actions in negative splits, all outcomes in positive splits, strictly decreasing U, and no disconnected nodes; it validates integer weights directly and rejects overspending. It has no reference optimizer. It is not formally verified. Shared states and duplicate outcome values are handled as canonical state keys.
The named q=(a&b)|(c&d) case with budget 3 is an explicit strict refinement case; budget 4 succeeds. Local negative rules remain incomplete. No external certified PB checker or formal source-lift proof executed: local container lacked VeriPB/CakePB/Lean/Coq, direct GitLab and raw GitHub DNS failed. OMEGA-006 original packet/translator not obtained; no actual Olivia/Corsa execution. Primary antecedents: Clarke et al. CAV 2000 https://doi.org/10.1007/10722167_15 and de Alfaro et al. game abstraction-refinement; this is a scoped application, no academic priority. Prior guarded PB code at parent read. Prior main proof policy and relevant open PR metadata compared. No private source files included.
Tests: exhaustive 256 binary tables with fixed query and costs, 100 seeded ternary profiles (not guaranteed unique), one named profile plus a separate control. Stronger short-circuit memoized budget decision comparator (no algebraic bounds). Its visited states and producer known states are not equal work units; producer includes local bound computation and repeated rounds, checker enumerates small subsets, no general speedup. Timings Date.now single run in V8, model discovery, peak RAM, energy, external dependency validation and strongest equal-assurance total performance NOT MEASURED. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. NEXT: connect these independently accepted receipts to previous guarded-PB compiler without Bellman oracle, then check exact emitted proof with pinned external verifier and formalize source lift; freeze unrelated local optimization. No merge.
Actual output:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE",
  "stats": {
    "models": 357,
    "contracts": 2950,
    "yes": 508,
    "no": 2442,
    "expanded": 1733,
    "known": 7421,
    "rounds": 4107,
    "relaxVisits": 14731,
    "baselineVisits": 23418,
    "proofNodes": 6971,
    "localLeaves": 2548,
    "mutations": 5657,
    "producerMs": 195,
    "checkerMs": 70,
    "referenceMs": 124,
    "fewerKnown": 1663,
    "moreKnown": 2,
    "equalKnown": 1285
  },
  "strict": {
    "truth": false,
    "expanded": 16,
    "known": 53,
    "rounds": 9,
    "relaxVisits": 242,
    "baselineVisits": 53,
    "proof": 21
  },
  "win": {
    "truth": true,
    "expanded": 9,
    "known": 19,
    "rounds": 5,
    "relaxVisits": 43,
    "baselineVisits": 19,
    "proof": 19
  }
}
*/
