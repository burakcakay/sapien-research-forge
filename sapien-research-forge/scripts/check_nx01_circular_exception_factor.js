/*
NX-01/P3 2026-12-29. Parent cdb5ec43607a49f66e094a3c9e9c5d696e2635a8; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
SYNTHETIC, ANALYTIC + FINITE, NOT FORMAL, NOT HISTORICAL OMEGA-006.
Scope: fixed cyclic order on q hidden states, k static deterministic noiseless binary tests, nondestructive/resettable access, positive state-independent integer costs, identity target. No order discovery, destructive copies, or noise. Code uses small bitmasks (panel q<=12), not production parser.
THEOREM 1 (minimum exceptions, independently derived from prior closure criterion): all constants can be retained, nonarc tests forced into exception set E. For each remaining cut take the two boundary indices a<b. A clean subset has max a<=min b and nondecreasing b as a increases (ties sorted by b). Therefore it has a common integer pivot p and is a nondecreasing subsequence of b in the eligible list a<=p<=b sorted by (a,b,label). Conversely every such subsequence meets both conditions. Minimum r=k-|constants|-max_p LNDS(p). This is a specialization of classical circle-graph maximum clique including shared endpoints; NOT a novelty claim. Gavril (1973) https://doi.org/10.1002/net.3230030305 ; Ward, Gozzard, Datta (2017) https://doi.org/10.7155/jgaa.00428 ; decision tree costs Cicalese et al. (2014) https://proceedings.mlr.press/v32/cicalese14.html . Abstract-level primary-source checks, not exhaustive literature review.
CERTIFICATE: one retained clean set gives lower bound on maximum retained cardinality; for each pivot a partition of the ordered list into h strictly decreasing subsequences of b gives upper bound h (a nondecreasing subsequence uses at most one member of each). Maximum h equals retained nonconstant count. Patience upper_bound rank yields such a partition: when a later b gets the same rank, it is strictly smaller than the previous tail. Equal endpoints and duplicate/complement tests preserved as separate labels; constants counted separately. Verifier reconstructs source endpoints, checks literal pair cells, verifies partitions and equality; rejects too-small and too-large retained sets. Pair-closure suffices by the parent theorem: after one proper arc outcome all other pair intersections are linear intervals within it, and intersection of intervals remains interval. Discovery O(qk log(k+1)) after explicit qk source read; certificate O(qk) rank entries; verifier here intentionally uses literal pair checking O(qk^2) plus sorting and O(qk) partition checks, not a claimed optimal checker. A separate endpoint-based feasibility verifier would avoid pair enumeration.
THEOREM 2: every reachable candidate set B=A intersect M_z, where A is the intersection of good-test outcomes (an arc including full), z in {unasked,0,1}^r encodes observed exceptional outcomes, M_z their intersection. Good probes update A, exceptional probes update z; all outcomes computed against B, not A. Repeated/already constant probes never improve positive-cost minimax. At most (q(q-1)+1)*3^r nonempty represented states; distinct B may have multiple representations, and at most 2^q-1 distinct B exist. Bellman recurrence on informative splits is exact by induction on |B|, terminal singleton cost 0, no split cost infinity. For arbitrary positive costs, induction proves both upper policy and lower bound over all informative choices. Prefix sums for each M_z allow O(1) cardinality of intersection with cyclic arc; precomputed good transition table. In ideal word-RAM with O(1) endpoint intersections and ternary digit arithmetic fitting a word, O(k q^2 3^r + (q+r)3^r + k q^2) arithmetic operations, O(q^2 3^r + q 3^r + k q^2) table entries (excluding source and discovery certificate). Test implementation uses bitmasks and scans for arc extraction/checks; not a runtime benchmark of ideal bound. All tests arcs -> at most r+1 connected components of B: each of the r exceptional outcomes and A has <=2 cyclic boundaries, intersection has boundary subset of their union. Tight for q=2(r+1) with r+1 separated singleton exclusions, one retained singleton, r exceptions, and all negative outcomes; bound on candidate shape, not guaranteed identifiability or tight total states.
RED TEAM: factor keys are not canonical candidate sets. Equal-rights reachable literal subset baseline can be smaller; observed counts below, no speed claim. This bound also applies to its number of distinct reachable sets, so FPT does not separate methods. No claim for arbitrary order discovery, destructive reads or physical copy costs. Identity only; coarse queries need terminal homogeneity instead of singleton. No P=NP.
Reproduction: node check_nx01_circular_exception_factor.js. V8 run of the exact function below; first run 148 contracts, final run includes separate guaranteed-identifiable generator. Both synthetic, not independent agent or external data. Finite checks count root and local values against literal row-filter reference, brute subset maximum clean size, malformed retained sets, replay all states for finite optimum. Actual timing, memory, energy, dependency/authentication, physical copies, production formal verifier NOT MEASURED. Main README/registry, 14 open PR summaries and 185 changed paths, prior circular closure/half-interval and related reachable-policy/OMEGA source binding read, 11-page program read; no exhaustive cross-PR code review, historical original packet/translator/full proof bundle unavailable, no Olivia/Corsa execution. G0 OPEN/G1 LOCKED/NX-01 PARTIAL.
NEXT: quotient factor keys by actual candidate set without materializing q-bit masks per transition, compare full cost with equal-rights reachable subset baseline on a genuine external contract. Do not repeat this finite panel. Historical G0 lineage remains separate.
Actual final V8 result: {"status":"ANALYTIC_PLUS_FINITE_NOT_FORMAL","seed":2026122917,"stats":{"contracts":184,"uniqueContracts":184,"bruteSubsets":140656,"minDeletionChecks":184,"receiptRejects":324,"weightedChecks":368,"finiteChecks":102,"infiniteChecks":266,"allFactorNodeChecks":28210,"decodedPaths":938,"factorStates":28210,"referenceStates":12890,"factorSplitChecks":201278,"referenceSplitChecks":104476,"factorMoreStates":274,"factorFewerStates":0,"maxExceptions":5,"positiveExceptions":140,"nonarcContracts":94,"heldoutContracts":36,"heldoutFinite":72},"tight":[{"q":8,"r":3,"components":4,"cost":"INF"},{"q":10,"r":4,"components":5,"cost":"INF"},{"q":12,"r":5,"components":6,"cost":"INF"}]}
*/
function panel(){
 const A=(b,m)=>{if(!b)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),pop=x=>{let c=0;for(;x;x&=x-1)c++;return c},F=q=>(1<<q)-1;
 const ends=(q,m)=>seq(q).filter(i=>((m>>i)&1)!==((m>>((i+q-1)%q))&1)),arc=(q,m)=>ends(q,m).length<=2;
 const chords=(q,T)=>T.map((m,i)=>({i,e:ends(q,m)})).filter(x=>x.e.length===2).map(({i,e:[a,b]})=>({i,a,b})).sort((x,y)=>x.a-y.a||x.b-y.b||x.i-y.i);
 const constants=(q,T)=>seq(T.length).filter(i=>T[i]===0||T[i]===F(q));
 function discover(q,T){
  const C=chords(q,T);let best=[],rows=[];
  for(let p=0;p<q;p++){const L=C.filter(x=>x.a<=p&&p<=x.b),tails=[],prev=[],rank=[];
   for(let j=0;j<L.length;j++){let l=0,h=tails.length;while(l<h){const m=(l+h)>>1;if(L[tails[m]].b<=L[j].b)l=m+1;else h=m}prev[j]=l?tails[l-1]:-1;tails[l]=j;rank[j]=l+1}
   let w=[];for(let j=tails.length?tails[tails.length-1]:-1;j>=0;j=prev[j])w.push(L[j].i);if(w.length>best.length)best=w.reverse();rows.push({h:tails.length,rank})}
  return {good:[...constants(q,T),...best].sort((a,b)=>a-b),rows};
 }
 function verify(q,T,P){
  if(!P||!Array.isArray(P.good)||!Array.isArray(P.rows)||P.rows.length!==q||new Set(P.good).size!==P.good.length||P.good.some(i=>!Number.isInteger(i)||i<0||i>=T.length))return false;
  const C=chords(q,T),K=constants(q,T),f=F(q);
  if(K.some(i=>!P.good.includes(i))||P.good.some(i=>!arc(q,T[i])))return false;
  for(const i of P.good)for(const j of P.good)for(const x of [T[i],f^T[i]])for(const y of [T[j],f^T[j]])if(!arc(q,x&y))return false;
  let H=0;for(let p=0;p<q;p++){const L=C.filter(x=>x.a<=p&&p<=x.b),R=P.rows[p];if(!R||!Number.isInteger(R.h)||R.h<0||R.h>L.length||!Array.isArray(R.rank)||R.rank.length!==L.length)return false;
   const last=Array(R.h).fill(Infinity);for(let j=0;j<L.length;j++){const z=R.rank[j]-1;if(!Number.isInteger(z)||z<0||z>=R.h||last[z]<=L[j].b)return false;last[z]=L[j].b}H=Math.max(H,R.h)}
  return P.good.length===K.length+H;
 }
 function brute(q,T){
  const f=F(q),k=T.length,bad=seq(k).map(i=>{let b=arc(q,T[i])?0:1<<i;for(let j=0;j<i;j++)if([T[i],f^T[i]].some(x=>[T[j],f^T[j]].some(y=>!arc(q,x&y))))b|=1<<j;return b}),ok=new Uint8Array(1<<k);ok[0]=1;let best=0;
  for(let m=1;m<ok.length;m++){const i=31-Math.clz32(m),t=m^(1<<i);if(ok[t]&&!(m&bad[i])){ok[m]=1;best=Math.max(best,pop(m))}}return best;
 }
 function factor(q,T,c,P){
  A(verify(q,T,P),"invalid certificate");const f=F(q),G=P.good,E=seq(T.length).filter(i=>!G.includes(i)),r=E.length,arcs=[f],id=new Map([[f,0]]),trans=[];
  const add=m=>{if(!m)return -1;A(arc(q,m),"nonarc good history");if(!id.has(m)){id.set(m,arcs.length);arcs.push(m)}return id.get(m)};
  for(let j=0;j<arcs.length;j++)trans[j]=G.map(i=>[add(arcs[j]&(f^T[i])),add(arcs[j]&T[i])]);
  const pow=seq(r).map(i=>3**i),Z=3**r,M=[],prefix=[];
  for(let z=0;z<Z;z++){let m=f;for(let j=0;j<r;j++){const d=Math.floor(z/pow[j])%3;if(d)m&=d===1?f^T[E[j]]:T[E[j]]}M[z]=m;const p=[0];for(let s=0;s<2*q;s++)p.push(p[s]+((m>>(s%q))&1));prefix[z]=p}
  const desc=arcs.map(m=>[m===f?0:seq(q).find(i=>(m>>i&1)&&!(m>>((i+q-1)%q)&1)),pop(m)]);
  const count=(a,z)=>a<0?0:prefix[z][desc[a][0]+desc[a][1]]-prefix[z][desc[a][0]],memo=new Map(),policy=new Map();let splits=0;
  function v(a,z){const key=a*Z+z,n=count(a,z);if(n<=1)return 0;if(memo.has(key))return memo.get(key);let best=Infinity;
   function cut(i,a0,z0,a1,z1){splits++;const l=count(a0,z0),h=count(a1,z1);A(l+h===n,"split conservation");if(!l||!h)return;const x=c[i]+Math.max(v(a0,z0),v(a1,z1));if(x<best){best=x;policy.set(key,[i,a0,z0,a1,z1])}}
   for(let j=0;j<G.length;j++){const [a0,a1]=trans[a][j];cut(G[j],a0,z,a1,z)}
   for(let j=0;j<r;j++)if(Math.floor(z/pow[j])%3===0)cut(E[j],a,z+pow[j],a,z+2*pow[j]);
   memo.set(key,best);return best;
  }
  const cost=v(0,0);let worst=0,paths=0;if(Number.isFinite(cost))for(let s=0;s<q;s++){let a=0,z=0,paid=0;while(count(a,z)>1){const x=policy.get(a*Z+z);A(x,"missing policy");const [i,a0,z0,a1,z1]=x;paid+=c[i];if(T[i]>>s&1){a=a1;z=z1}else{a=a0;z=z0}}A((arcs[a]&M[z])===(1<<s),"bad decode");worst=Math.max(worst,paid);paths++}
  if(Number.isFinite(cost))A(worst===cost,"policy cost");return {cost,memo,arcs,M,Z,paths,splits,r};
 }
 function reference(q,T,c){const memo=new Map();let splits=0;function v(B){if(B.length<=1)return 0;const key=B.join(",");if(memo.has(key))return memo.get(key);let best=Infinity;for(let i=0;i<T.length;i++){splits++;const l=B.filter(s=>!(T[i]>>s&1)),r=B.filter(s=>T[i]>>s&1);if(l.length&&r.length)best=Math.min(best,c[i]+Math.max(v(l),v(r)))}memo.set(key,best);return best}return {v,memo,cost:v(seq(q)),splits:()=>splits}}
 const S={contracts:0,uniqueContracts:0,bruteSubsets:0,minDeletionChecks:0,receiptRejects:0,weightedChecks:0,finiteChecks:0,infiniteChecks:0,allFactorNodeChecks:0,decodedPaths:0,factorStates:0,referenceStates:0,factorSplitChecks:0,referenceSplitChecks:0,factorMoreStates:0,factorFewerStates:0,maxExceptions:0,positiveExceptions:0,nonarcContracts:0,heldoutContracts:0,heldoutFinite:0},seen=new Set(),tight=[];let seed=2026122917>>>0;
 const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed%n},mask=(q,a,l)=>seq(l).reduce((m,j)=>m|(1<<((a+j)%q)),0);
 function check(q,T,kind){
  const key=JSON.stringify([q,T]);if(seen.has(key))return;seen.add(key);S.contracts++;S.bruteSubsets+=2**T.length;if(kind==="heldout")S.heldoutContracts++;
  const P=discover(q,T);A(verify(q,T,P),"certificate");A(P.good.length===brute(q,T),"minimum deletion");S.minDeletionChecks++;
  const r=T.length-P.good.length;S.maxExceptions=Math.max(S.maxExceptions,r);if(r)S.positiveExceptions++;if(T.some(m=>!arc(q,m)))S.nonarcContracts++;
  if(P.good.length){A(!verify(q,T,{...P,good:P.good.slice(1)}),"false nonminimal deletion");S.receiptRejects++}
  if(r){const i=seq(T.length).find(i=>!P.good.includes(i));A(!verify(q,T,{...P,good:[...P.good,i]}),"false clean set");S.receiptRejects++}
  for(let mode=0;mode<2;mode++){const c=T.map(()=>mode?1+rnd(19):1),f=factor(q,T,c,P),g=reference(q,T,c);A(f.cost===g.cost,"root optimum");S.weightedChecks++;if(Number.isFinite(f.cost))S.finiteChecks++;else S.infiniteChecks++;
   if(kind==="heldout"){A(Number.isFinite(f.cost),"heldout identifiability");S.heldoutFinite++}
   const b=g.memo.size,d=g.splits();for(const [key,v] of f.memo){const a=Math.floor(key/f.Z),z=key%f.Z,B=f.arcs[a]&f.M[z];A(v===g.v(seq(q).filter(s=>B>>s&1)),"local optimum");S.allFactorNodeChecks++}
   A(f.memo.size<=f.arcs.length*f.Z&&f.arcs.length<=q*(q-1)+1,"state bound");A(g.memo.size===b&&g.splits()===d,"unreachable factor state");
   S.factorStates+=f.memo.size;S.referenceStates+=b;S.factorSplitChecks+=f.splits;S.referenceSplitChecks+=d;S.decodedPaths+=f.paths;if(f.memo.size>b)S.factorMoreStates++;if(f.memo.size<b)S.factorFewerStates++;
   if(kind==="tight"&&mode===0)tight.push({q,r,components:ends(q,T.reduce((m,t)=>m&~t,F(q))).length/2,cost:Number.isFinite(f.cost)?f.cost:"INF"});
  }
 }
 for(let q=7;q<=12;q++)for(let t=0;t<24;t++){const k=6+rnd(6),a=rnd(q),T=[],e=t%4;for(let j=0;j<k-e;j++)T.push(mask(q,a,1+rnd(q-1)));for(let j=0;j<e;j++)T.push((t+j)%2?mask(q,rnd(q),1+rnd(q-1)):rnd(1<<q));if(t%8===0)T.push(0,F(q));check(q,T,"mixed")}
 for(let r=3;r<=5;r++){const q=2*(r+1),T=seq(r+1).map(i=>1<<(2*i));A(T.length-discover(q,T).good.length===r,"tight r");A(ends(q,T.reduce((m,t)=>m&~t,F(q))).length===2*(r+1),"tight components");check(q,T,"tight")}
 check(8,[3,252,3,7,15,31,85,0,255],"duplicates");
 // New, deliberately identifiable held-out generator: all half-interval boundary classes retained, exceptions unrestricted.
 for(const q of [8,10,12])for(let t=0;t<12;t++){const T=seq(q/2).map(j=>mask(q,j,q/2));for(let j=0;j<1+t%3;j++)T.push(j%2?mask(q,rnd(q),1+rnd(q-1)):rnd(1<<q));check(q,T,"heldout")}
 S.uniqueContracts=seen.size;return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",seed:2026122917,stats:S,tight};
}
console.log(JSON.stringify(panel(),null,2));
