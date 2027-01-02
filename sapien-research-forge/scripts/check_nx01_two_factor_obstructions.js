/*
NX-01 | Two-factor allocation: exact obstruction compiler and complexity boundary
2026-12-05. Parent 85514f50c321c31a0b9d891df2758e3f0597bd1b. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR 27.
Status: ANALYTIC_PROOF + finite synthetic tests, not machine-formal or novelty claim.
Contract: explicit finite F subset 2^[d] containing all singletons and complements; two monotone maps into arbitrary finite preorders, each with <=k states, jointly reflecting every inclusion query. k>=1. Prior anchored theorem gives iff a partition S,S^c with c(S),c(S^c)<=k where c(S)=|{A intersect S:A in F}|. Proof recap: for each coordinate j some factor must refute singleton_j <= complement_j. If it refutes that pair, it cannot identify distinct projections differing in j (monotonicity + transitivity). Assign coordinates to such factors; projection realizes the lower bound. No adaptive experiment or general compression claim.

THEOREM A (obstruction compiler). c is monotone because projection from T onto S subset T is surjective on the realized patterns. Let H_k consist of inclusion-minimal B with c(B)>k. A block is feasible iff it contains no member B of H_k. Thus two-factor allocation is exactly NAE-SAT on H_k: for each B, (OR_{j in B} x_j) AND (OR_{j in B} not x_j). General t factors require a nonempty choice per coordinate and exclusion of every monochromatic bad support. Minimality is optional for soundness; greedily remove coordinates while still bad in a single pass (once a deletion is good, any further subset stays good). Lazy loop: get a candidate satisfying learned clauses, compute raw projection counts, return if feasible, otherwise learn both clauses from a minimized bad support. Each iteration eliminates at least the current candidate; finite termination with an exact SAT backend. UNSAT receipt requires source-bound validation of every support and SAT refutation of the learned clauses. SAT receipt is the partition with direct projection counts. This script uses complete candidate enumeration as backend and independent exhaustive coverage as negative receipt, not LRAT or a production SAT implementation.

THEOREM B. Two equal-capacity factors are already NP-complete, even on this explicit family. Reduce 3-uniform hypergraph 2-colorability H=(V,E), n=|V|>=5 (pad). d=2n, add n dummy coordinates. F=all d singletons + d co-singletons + ALL 2-subsets of [d] + the original hyperedges as 3-subsets; k=2n+2+binom(n,2). For any proper S of size r>=5, anchor projections give empty/full, r singletons and r co-singletons; all pairs give binom(r,2) new patterns; a triple not contained projects to size <=2, while each contained triple gives a new distinct pattern. Therefore c(S)=2r+2+binom(r,2)+|E[S]|. Full S lacks the two constants and still has c(S)>k. Every block of size >n exceeds k, hence two covering blocks have size n, and c(S)<=k iff no contained triple. A 2-coloring of H extends to balanced blocks using the n dummies, and a feasible partition restricts to a 2-coloring. Membership NP follows by computing raw projection counts. Source size O(n^2+|E|). For the at-most-three version of NAE from Schaefer, 2-edges {a,b} can be replaced by four triples {a,b,x},{a,b,y},{a,b,z},{x,y,z} with fresh x,y,z, equivalent to a!=b; 1-edge gives a fixed NO instance (Fano). Thus the strict triple restriction suffices. Classical reference: T.J. Schaefer, The complexity of satisfiability problems, STOC 1978, DOI 10.1145/800133.804350, NP2; public author paper search excerpt corroborates it. No exhaustive novelty search. Prior round classified three factors via graph coloring; two-factor boundary is new to this branch, not academic priority.

NEGATIVE RESULT: Explicit minimal-obstruction enumeration may be exponentially worse than the source. For d=2m>=6, F=anchors only, k=2m+2, every proper S of size >=3 has c(S)=2|S|+2 (for size 3 all 8 patterns), full S has 2d; hence exactly all size m+1 subsets are minimal bad supports (m>=3). Count binom(2m,m+1); d=32, source 64 states, 565722720 minimal bad supports although a balanced two-block partition exists. A cardinality constraint or lazy backend can avoid explicitly listing them. No general speedup follows. Fano counterexample: every pair of original vertices lies on exactly one triple; in any 2-coloring at least 9 same-color pairs, but if all 7 triples nonmonochromatic there are exactly 7 such pairs, contradiction. Pair-only conflict test misses this obstruction.

Tests: all 1024 labelled 3-uniform hypergraphs on five vertices, Fano, 64 distinct deterministic held-out anchored contracts, complete anchor obstruction census d=6,8,10,12. Compare direct raw partition enumeration (no balance restriction) to lazy candidate elimination, NAE assignments and independent receipt verification; on SAT check full source order reflection. Candidate symmetry fixes coordinate zero to side one (equal capacities). Timings are coarse tool-runtime wall times, not equal-assurance benchmark or strong SAT comparison. Counts overlap and must not be summed as independent discoveries. Invalid receipt mutations only basic controls. Peak RAM, energy, acquisition, independent formal verification and dependency costs UNMEASURED. No live Olivia/Corsa run. Historical OMEGA-006 packet/translator unavailable; local lean/coq/cake_lpr unavailable. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. NEXT: source-bound lazy learned-clause LRAT with verified external kernel, cardinality-aware backend and actual held-out workload before further allocation variants.
Run: node this_file.js
*/
function experiment(){
 const start=Date.now(),assert=(v,m)=>{if(!v)throw Error(m)},pop=x=>{let n=0;for(;x;x&=x-1)n++;return n},sub=(a,b)=>(a&b)===a;
 const C={hypergraphs:0,hypergraphSAT:0,hypergraphUNSAT:0,naeAssignmentChecks:0,rawProfileChecks:0,rawPartitionChecks:0,lazyProfileChecks:0,lazyCandidates:0,learnedObstructions:0,certificateProfileChecks:0,certificateAssignmentChecks:0,sourceOrderChecks:0,heldOut:0,heldOutSAT:0,heldOutUNSAT:0,mutationsRejected:0,anchorCensusChecks:0};
 const ms={raw:0,lazy:0,verification:0,nae:0}; 
 function anchors(d){const full=(1<<d)-1;return Array.from({length:d},(_,j)=>[1<<j,full^(1<<j)]).flat()}
 function triples(n){const a=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)a.push((1<<i)|(1<<j)|(1<<k));return a}
 function raw(F,s){return new Set(F.map(x=>x&s)).size}
 function source(n,H){let a=anchors(2*n);for(let i=0;i<2*n;i++)for(let j=i+1;j<2*n;j++)a.push((1<<i)|(1<<j));return [...new Set(a.concat(H))]}
 function rawOracle(F,d,k){let full=(1<<d)-1,t=Date.now(),out=null;for(let s=1;s<=full;s+=2){C.rawPartitionChecks++;C.rawProfileChecks+=2;if(raw(F,s)<=k&&raw(F,full^s)<=k){out=s;break}}ms.raw+=Date.now()-t;return out}
 function lazy(F,d,k){const full=(1<<d)-1,t=Date.now(),obs=[];let candidates=Array.from({length:1<<(d-1)},(_,i)=>2*i+1);
   function cost(s){C.lazyProfileChecks++;return raw(F,s)}
   while(candidates.length){let s=candidates[0];C.lazyCandidates++;let b=cost(s)>k?s:cost(full^s)>k?full^s:null;
     if(b===null){ms.lazy+=Date.now()-t;return {s,obs}}
     for(let j=0;j<d;j++)if((b>>j&1)&&cost(b^(1<<j))>k)b^=1<<j;
     assert(b!==0,"positive k");obs.push(b);C.learnedObstructions++;
     candidates=candidates.filter(x=>!sub(b,x)&&!sub(b,full^x));
   }
   ms.lazy+=Date.now()-t;return {s:null,obs}
 }
 function verify(F,d,k,p){
   const full=(1<<d)-1;
   if(!p||!Array.isArray(p.obs)||new Set(p.obs).size!==p.obs.length)return false;
   for(let b of p.obs){if(!Number.isInteger(b)||b<=0||b>full)return false;C.certificateProfileChecks++;if(raw(F,b)<=k)return false;
     for(let j=0;j<d;j++)if(b>>j&1){C.certificateProfileChecks++;if(raw(F,b^(1<<j))>k)return false}}
   if(p.s!==null){if(!Number.isInteger(p.s)||p.s<0||p.s>full)return false;C.certificateProfileChecks+=2;return raw(F,p.s)<=k&&raw(F,full^p.s)<=k}
   for(let s=1;s<=full;s+=2){C.certificateAssignmentChecks++;if(!p.obs.some(b=>sub(b,s)||sub(b,full^s)))return false}return true
 }
 function panel(F,d,k,checkOrder){const full=(1<<d)-1,a=rawOracle(F,d,k),p=lazy(F,d,k),t=Date.now();assert((a!==null)===(p.s!==null),"lazy decision mismatch");assert(verify(F,d,k,p),"certificate");
   if(p.s!==null){assert(!verify(F,d,k,{s:full+1,obs:p.obs}),"bad mask");C.mutationsRejected++;
     if(checkOrder)for(let x of F)for(let y of F){assert(sub(x,y)===(sub(x&p.s,y&p.s)&&sub(x&(full^p.s),y&(full^p.s))),"order reflection");C.sourceOrderChecks++}
   }else{assert(!verify(F,d,k,{s:null,obs:[]}),"empty refutation");C.mutationsRejected++}
   assert(!verify(F,d,k,{s:p.s,obs:[...p.obs,0]}),"invalid empty obstruction");C.mutationsRejected++;ms.verification+=Date.now()-t;return p.s!==null
 }
 function hyp(n,H){const F=source(n,H),k=2*n+2+n*(n-1)/2,t=Date.now();let feasible=false;
   for(let x=0;x<(1<<n);x++){const a=H.every(e=>{const p=e&x;return p!==0&&p!==e});const cnf=H.flatMap(e=>[e,-e]);const b=cnf.every(e=>e>0?Boolean(x&e):Boolean((~x)&(-e)));assert(a===b,"CNF mismatch");C.naeAssignmentChecks++;if(a)feasible=true}
   ms.nae+=Date.now()-t;const actual=panel(F,2*n,k,true);assert(actual===feasible,"hardness reduction mismatch");C.hypergraphs++;C[actual?"hypergraphSAT":"hypergraphUNSAT"]++;return {F:F.length,k,feasible:actual}
 }
 const T=triples(5);for(let code=0;code<(1<<T.length);code++)hyp(5,T.filter((_,i)=>code>>i&1));
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]].map(e=>e.reduce((a,j)=>a|(1<<j),0));
 const fc=hyp(7,fano);assert(!fc.feasible,"Fano");const FF=source(7,fano);for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)assert(raw(FF,(1<<i)|(1<<j))===4,"Fano pair");
 let seed=9341;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>12}
 let seen=new Set();
 while(C.heldOut<64){let d=6+rnd()%4,full=(1<<d)-1,F=new Set(anchors(d));let m=1+rnd()%19;for(let j=0;j<m;j++)F.add(rnd()&full);F=[...F].sort((a,b)=>a-b);let k=1+rnd()%(F.length+1),key=JSON.stringify([d,k,F]);if(seen.has(key))continue;seen.add(key);let r=panel(F,d,k,true);C.heldOut++;C[r?"heldOutSAT":"heldOutUNSAT"]++}
 const census=[];for(let d of [6,8,10,12]){let F=anchors(d),m=d/2,k=2*m+2,full=(1<<d)-1,count=0;for(let s=0;s<=full;s++){let bad=raw(F,s)>k;let minimal=bad;for(let j=0;j<d&&minimal;j++)if(s>>j&1)minimal=raw(F,s^(1<<j))<=k;assert(minimal===(pop(s)===m+1),"anchor exponential family");C.anchorCensusChecks++;if(minimal)count++}census.push({d,k,count})}
 return {counts:C,timingsMs:{...ms,total:Date.now()-start},fano:fc,anchorCensus:census}
}
console.log(JSON.stringify(experiment(),null,2));
// Recorded execution: {"counts":{"hypergraphs":1025,"hypergraphSAT":1023,"hypergraphUNSAT":2,"naeAssignmentChecks":32896,"rawProfileChecks":127628,"rawPartitionChecks":63814,"lazyProfileChecks":237360,"lazyCandidates":30695,"learnedObstructions":29637,"certificateProfileChecks":574767,"certificateAssignmentChecks":13119,"sourceOrderChecks":5035295,"heldOut":64,"heldOutSAT":35,"heldOutUNSAT":29,"mutationsRejected":2178,"anchorCensusChecks":5440},"timingsMs":{"raw":341,"lazy":2244,"verification":3055,"nae":33,"total":5704},"fano":{"F":126,"k":37,"feasible":false},"anchorCensus":[{"d":6,"k":8,"count":15},{"d":8,"k":10,"count":56},{"d":10,"k":12,"count":210},{"d":12,"k":14,"count":792}]}
