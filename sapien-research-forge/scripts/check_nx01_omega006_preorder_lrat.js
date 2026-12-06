/*
NX-01/G0: signed preorder minimum carrier and two-state source-bound RUP, 2026-12-05.
Parent 7ba37b514ce95a28acb3fe582125a768f2f5c5e9; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Scope: classical nonempty carrier; names can alias; signed ground directed distinct-name pins; reflexive/transitive R, no symmetry, no explicit equality or free logic. n=1..64,k=0..8, bounded prototype.
Analytic derivation:
1. Quotient any preorder by mutual reachability: R is constant on equivalence classes in both arguments by transitivity, so all signed pins survive. Thus min preorder carrier = min poset carrier. For any name-to-label map, the least reflexive/transitive closure of positive image edges satisfies all pins iff it excludes all negative image edges. This gives the independent finite oracle.
2. CNF: x(i,a) is membership in a nonempty label set, r(a,b) represents off-diagonal R (diagonal true). Each distinct triple adds transitivity; repeated-index triples are tautological. For each positive pin require R for EVERY selected pair, for each negative pin forbid it for EVERY selected pair. Choose any one selected label per name to recover a model; a model gives singleton sets. Hence no AMO needed. Exact variables nk+k(k-1); clauses n+k(k-1)(k-2)+|P|k(k-1)+|N|k^2, including k=0 (empty ALO). k>=1 model can pad unused labels with isolated points. This is an analytic proof, not machine-formal.
3. k=2 exact linear decision: four reflexive relations on two labels: identity, two orientations of a total order (isomorphic), universal. Identity uses signed parity components (positive same, negative different); universal iff no negatives. For chain 0<=1, negative a !<= b forces a=1,b=0; propagate all forced-high names along positive arcs, conflict iff reaching forced-low. Each is O(n+|P|+|N|). For k>=3 fixed, graph k-coloring reduces via a negative pin per undirected edge (identity is allowed, reflexivity prevents equal labels); in NP. Classical complexity, no P=NP or priority claim.
4. In the CNF at k=2 fixing both off-diagonal relation bits leaves a 2-CNF. If unsatisfiable, either UP already conflicts or a variable and its negation lie in one implication SCC (Aspvall/Plass/Tarjan 1979). Under each of the two values of this variable UP conflicts. Derive two clauses blocking the profile and root value by RUP, then block the profile itself by RUP. Four profiles cost <=12 addition lines, combine pairs to two unit clauses on the first relation bit then derive empty: <=15 positive-hint LRAT lines. Hint and byte counts are not constant; UP implementation scans clauses, not linear SCC proof production. Every proof checked by separate interpreter against reconstructed source CNF; encoder is shared, no independent formal translation. No RAT/deletion.
5. Strict chain P={(i,i+1)}, N={(i+1,i)}: transitivity forces n distinct equivalence classes (if i<j were equivalent, reverse edge of the chain would hold). Chain of n is upper witness. Negative-pin graph is a path with chromatic number 2, so ignoring directed positive constraints has unbounded additive/multiplicative gap. With P removed the same N has min 2. This is not full recovery or all-query preservation, only existence of model for declared pins.
Sources: Aspvall, Plass, Tarjan 1979 DOI 10.1016/0020-0190(79)90002-4; Cruz-Filipe et al. 2017 DOI 10.1007/978-3-319-63046-5_14; Karp 1972 DOI 10.1007/978-1-4684-2001-2_9.
Finite tests: 729 three-name ternary directed scopes; 256 distinct deterministic four-name synthetic scopes (not real held-out data); six overlaps; independent partition/closure oracle vs DPLL; separate direct k=2 decision; corrupted witness/proof rejection; five strict-chain scopes. Timing arrays are raw Date.now millisecond values, direct 1000 queries vs single proof/verify, different assurance; not superiority. Energy, peak RAM, discovery, dependency authentication, acquisition, file IO, independent formal checking NOT MEASURED. No actual Corsa/Olivia, original OMEGA-006 provenance unknown. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. NEXT independent formal source-to-CNF lemma and certified checker with pinned source, not another local optimization. No merge.
*/
function run(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const edges=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>[i,j]).filter(e=>e[0]!==e[1])).flat();
 function valid(s,k){if(!s||!Number.isInteger(s.n)||s.n<1||s.n>64||!Number.isInteger(k)||k<0||k>8)return false;for(const a of [s.P,s.N]){if(!Array.isArray(a)||a.length>s.n*s.n)return false;let last=-1;for(let z=0;z<a.length;z++){let e=a[z];if(!Array.isArray(e)||e.length!==2||!e.every(Number.isInteger)||!Number.isInteger(e[0])||!Number.isInteger(e[1])||e[0]<0||e[1]<0||e[0]>=s.n||e[1]>=s.n||e[0]===e[1])return false;let id=e[0]*s.n+e[1];if(id<=last)return false;last=id}}return true}
 function encode(s,k){
  assert(valid(s,k),"scope");let n=s.n,V=n*k+k*(k-1),F=[],x=(i,c)=>1+i*k+c;
  const r=(a,b)=>n*k+1+a*(k-1)+b-(b>a?1:0);
  for(let i=0;i<n;i++)F.push(Array.from({length:k},(_,c)=>x(i,c)));
  for(let a=0;a<k;a++)for(let b=0;b<k;b++)for(let c=0;c<k;c++)if(a!==b&&b!==c&&a!==c)F.push([-r(a,b),-r(b,c),r(a,c)]);
  for(const [i,j] of s.P)for(let a=0;a<k;a++)for(let b=0;b<k;b++)if(a!==b)F.push([-x(i,a),-x(j,b),r(a,b)]);
  for(const [i,j] of s.N)for(let a=0;a<k;a++)for(let b=0;b<k;b++)F.push(a===b?[-x(i,a),-x(j,b)]:[-x(i,a),-x(j,b),-r(a,b)]);
  assert(F.length===n+k*(k-1)*(k-2)+s.P.length*k*(k-1)+s.N.length*k*k,"size");
  return {V,F,x,r};
 }
 // Independent exact semantic oracle: enumerate partitions/labels, close positive
 // edges on the image, reject any negative reached. Does not use CNF or UP.
 function oracle(s,k){if(k===0)return false;let l=[];
  function visit(){if(l.length===s.n){let R=Array.from({length:k},(_,a)=>Array.from({length:k},(_,b)=>a===b));for(const [a,b] of s.P)R[l[a]][l[b]]=true;for(let h=0;h<k;h++)for(let i=0;i<k;i++)for(let j=0;j<k;j++)R[i][j]=R[i][j]||(R[i][h]&&R[h][j]);return s.N.every(([a,b])=>!R[l[a]][l[b]])}
   for(let c=0;c<k;c++){l.push(c);if(visit())return true;l.pop()}return false}return visit()
 }
 // Unit-propagation producer and ordinary exact DPLL reference for general k.
 function up(F,V,assumptions){let A=new Int8Array(V+1),hints=[];for(const x of assumptions){assert(!A[Math.abs(x)]||A[Math.abs(x)]===Math.sign(x),"assumption");A[Math.abs(x)]=Math.sign(x)}
  let changed=true;while(changed){changed=false;for(let j=0;j<F.length;j++){let u=0,last=0,sat=false;for(const x of F[j]){let v=A[Math.abs(x)]*Math.sign(x);if(v===1){sat=true;break}if(v===0){u++;last=x}}if(sat)continue;if(!u){hints.push(j+1);return {conflict:true,hints,A}}if(u===1){A[Math.abs(last)]=Math.sign(last);hints.push(j+1);changed=true}}}return {conflict:false,A,hints}
 }
 function solve(F,V,p=[]){let u=up(F,V,p);if(u.conflict)return null;let next=0;for(const c of F){if(c.some(x=>u.A[Math.abs(x)]*Math.sign(x)===1))continue;next=Math.abs(c.find(x=>!u.A[Math.abs(x)]));break}if(!next)return u.A;return solve(F,V,[...p,next])||solve(F,V,[...p,-next])}
 function decode(s,k,a){let {x,r}=encode(s,k);let l=Array.from({length:s.n},(_,i)=>Array.from({length:k},(_,c)=>c).find(c=>a[x(i,c)]===1));let R=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>i===j||a[r(i,j)]===1));return {l,R}}
 function checkModel(s,k,m){if(!valid(s,k)||!m||!Array.isArray(m.l)||m.l.length!==s.n||!Array.isArray(m.R)||m.R.length!==k)return false;for(let i=0;i<s.n;i++)if(!Number.isInteger(m.l[i])||m.l[i]<0||m.l[i]>=k)return false;for(let i=0;i<k;i++){if(!Array.isArray(m.R[i])||m.R[i].length!==k||m.R[i][i]!==true)return false;for(let j=0;j<k;j++)if(typeof m.R[i][j]!=="boolean")return false}for(let i=0;i<k;i++)for(let j=0;j<k;j++)for(let h=0;h<k;h++)if(m.R[i][j]&&m.R[j][h]&&!m.R[i][h])return false;return s.P.every(([a,b])=>m.R[m.l[a]][m.l[b]])&&s.N.every(([a,b])=>!m.R[m.l[a]][m.l[b]])}
 function proof2(s){let {F,V,r}=encode(s,2),base=F.length,lines=[];
  function add(p){let u=up(F,V,p);assert(u.conflict,"not RUP");let clause=p.map(x=>-x),id=F.length+1;lines.push([id,...clause,0,...u.hints,0]);F.push(clause)}
  let a=r(0,1),b=r(1,0);
  for(const sa of [a,-a])for(const sb of [b,-b]){let p=[sa,sb];if(!up(F,V,p).conflict){let root=0;for(let v=1;v<=s.n*2;v++)if(up(F,V,[...p,v]).conflict&&up(F,V,[...p,-v]).conflict){root=v;break}assert(root,"2SAT contradictory SCC not found");add([...p,root]);add([...p,-root])}add(p)}
  add([a]);add([-a]);add([]);assert(lines.length<=15&&F.length===base+lines.length,"bound");return lines.map(l=>l.join(" ")).join("\n")+"\n"
 }
 // Separate positive-hint RUP interpreter. It reconstructs the original source
 // CNF, does not accept an external CNF or producer's mutable clause database.
 function verify(s,k,proof){if(!valid(s,k)||typeof proof!=="string"||proof.length>2e6||!proof.endsWith("\n"))return false;let {F,V}=encode(s,k),D=new Map(F.map((c,i)=>[i+1,c])),done=false;
  for(const line of proof.slice(0,-1).split("\n")){if(done||! /^-?[0-9]+(?: -?[0-9]+)*$/.test(line))return false;let a=line.split(" ").map(Number);if(!a.every(Number.isSafeInteger)||a.length<4)return false;let id=a.shift(),sep=a.indexOf(0);if(id!==D.size+1||sep<0||a.pop()!==0)return false;let C=a.slice(0,sep),H=a.slice(sep+1);if(!H.length||new Set(C).size!==C.length||C.some(l=>!l||Math.abs(l)>V||C.includes(-l)))return false;
   let m=new Map(C.map(l=>[Math.abs(l),l<0])),conf=false;for(let i=0;i<H.length;i++){let c=D.get(H[i]);if(!c||conf)return false;let open=[];for(const l of c){let z=m.get(Math.abs(l));if(z===undefined)open.push(l);else if(z===(l>0))return false}if(open.length===1){let l=open[0];m.set(Math.abs(l),l>0)}else if(open.length===0&&i===H.length-1)conf=true;else return false}if(!conf)return false;D.set(id,C);done=C.length===0
  }return done
 }
 // Direct classical k=2 decision: try identity (signed parity), a two-element
 // chain (negative pins force endpoints; positive reach propagates), universal.
 // Orientation of the chain is irrelevant because names may swap labels.
 function fast2(s){if(!s.N.length)return true;let adj=Array.from({length:s.n},()=>[]);for(let [a,b] of s.P) {adj[a].push([b,0]);adj[b].push([a,0])}for(let [a,b] of s.N){adj[a].push([b,1]);adj[b].push([a,1])}let c=Array(s.n).fill(-1),ok=true;
  for(let a=0;a<s.n;a++)if(c[a]<0){c[a]=0;let q=[a];for(let i=0;i<q.length;i++){let u=q[i];for(let [v,d] of adj[u]){let w=c[u]^d;if(c[v]<0){c[v]=w;q.push(v)}else if(c[v]!==w)ok=false}}}if(ok)return true;
  let high=new Set(s.N.map(e=>e[0])),low=new Set(s.N.map(e=>e[1])),g=Array.from({length:s.n},()=>[]);for(let [a,b] of s.P)g[a].push(b);let q=[...high];for(let i=0;i<q.length;i++){let a=q[i];if(low.has(a))return false;for(let b of g[a])if(!high.has(b)){high.add(b);q.push(b)}}return true
 }
 let C={exhaustiveScopes:0,heldOutScopes:0,overlapScopes:0,checks:0,sat:0,unsat:0,fast2:0,proofs:0,maxLines:0,mutations:0};
 function test(s,k){let {F,V}=encode(s,k),o=oracle(s,k),a=solve(F,V);C.checks++;assert(o===!!a,"CNF/oracle");if(a){C.sat++;let m=decode(s,k,a);assert(checkModel(s,k,m),"semantic upper");let bad={...m,l:m.l.slice()};bad.l[0]=k;assert(!checkModel(s,k,bad),"model mutation");C.mutations++}else C.unsat++;
  if(k===2){assert(fast2(s)===o,"fast2");C.fast2++;if(!o){let p=proof2(s);assert(verify(s,2,p),"proof");C.proofs++;C.maxLines=Math.max(C.maxLines,p.trimEnd().split("\n").length);let lines=p.trimEnd().split("\n"),first=lines[0].split(" ");first[first.length-2]="999999999";let changed=[first.join(" "),...lines.slice(1)].join("\n")+"\n";for(let bad of [changed,lines.slice(0,-1).join("\n")+"\n"]){assert(!verify(s,2,bad),"proof mutation");C.mutations++}}}
 }
 let t0=Date.now();let e=edges(3);for(let m=0;m<3**e.length;m++){let u=m,P=[],N=[];for(const a of e){let d=u%3;u=Math.floor(u/3);if(d===1)P.push(a);if(d===2)N.push(a)}let s={n:3,P,N};C.exhaustiveScopes++;for(let k=0;k<=3;k++)test(s,k)}
 // Fixed distinct four-name synthetic holdout codes: no low-bit PRNG ambiguity.
 e=edges(4);for(let i=0;i<256;i++){let u=(i*7919+104729)%(3**e.length),P=[],N=[];for(const a of e){let d=u%3;u=Math.floor(u/3);if(d===1)P.push(a);if(d===2)N.push(a)}let s={n:4,P,N};C.heldOutScopes++;for(let k=0;k<=4;k++)test(s,k)}
 for(const e of edges(3)){let s={n:3,P:[e],N:[e]};C.overlapScopes++;for(let k=0;k<=3;k++)test(s,k)}
 let panels=[];for(let n=2;n<=6;n++){let P=[],N=[];for(let i=0;i<n-1;i++){P.push([i,i+1]);N.push([i+1,i])}let s={n,P,N};let t=Date.now(),lower=oracle(s,n-1),upper=oracle(s,n);assert(!lower&&upper,"strict chain");let ms=Date.now()-t,negOnly={n,P:[],N};assert(oracle(negOnly,2),"negative graph coloring");let {F,V}=encode(s,n-1);panels.push({n,minCarrier:n,negativeGraphChromatic:2,oracleMs:ms,lowerCNFVariables:V,lowerCNFClauses:F.length});if(n>=3){let p=proof2(s);assert(verify(s,2,p)&&!verify(negOnly,2,p),"cross source")}}
 // Compare the direct specialized decision with the proof-producing route on
 // sparse strict chains; exact same decision, unequal assurance/output.
 let timings=[];for(let n of [8,16,32,64]){let P=[],N=[];for(let i=0;i<n-1;i++){P.push([i,i+1]);N.push([i+1,i])}let s={n,P,N};let a=[],b=[],c=[],p;for(let rep=0;rep<5;rep++){let t=Date.now();for(let j=0;j<1000;j++)assert(!fast2(s),"direct");a.push(Date.now()-t);t=Date.now();p=proof2(s);b.push(Date.now()-t);t=Date.now();assert(verify(s,2,p),"timing proof");c.push(Date.now()-t)}timings.push({n,direct1000ms:a,producerSingleMs:b,verifierSingleMs:c,proofBytes:p.length,lines:p.trimEnd().split("\n").length})}
 return {status:"ANALYTIC_AND_FINITE_RUP_NOT_FORMAL",counts:C,elapsedMs:Date.now()-t0,chainPanels:panels,timings};
}
console.log(JSON.stringify(run(),null,2));
// Recorded V8 execution: {"status":"ANALYTIC_AND_FINITE_RUP_NOT_FORMAL","counts":{"exhaustiveScopes":729,"heldOutScopes":256,"overlapScopes":6,"checks":4220,"sat":1288,"unsat":2932,"fast2":991,"proofs":552,"maxLines":15,"mutations":2392},"elapsedMs":4107,"chainPanels":[{"n":2,"minCarrier":2,"negativeGraphChromatic":2,"oracleMs":0,"lowerCNFVariables":2,"lowerCNFClauses":3},{"n":3,"minCarrier":3,"negativeGraphChromatic":2,"oracleMs":1,"lowerCNFVariables":8,"lowerCNFClauses":15},{"n":4,"minCarrier":4,"negativeGraphChromatic":2,"oracleMs":1,"lowerCNFVariables":18,"lowerCNFClauses":55},{"n":5,"minCarrier":5,"negativeGraphChromatic":2,"oracleMs":12,"lowerCNFVariables":32,"lowerCNFClauses":141},{"n":6,"minCarrier":6,"negativeGraphChromatic":2,"oracleMs":267,"lowerCNFVariables":50,"lowerCNFClauses":291}],"timings":[{"n":8,"direct1000ms":[14,14,14,14,14],"producerSingleMs":[1,1,1,1,0],"verifierSingleMs":[0,0,0,0,0],"proofBytes":347,"lines":15},{"n":16,"direct1000ms":[29,28,28,29,29],"producerSingleMs":[1,1,1,1,1],"verifierSingleMs":[0,0,0,0,0],"proofBytes":380,"lines":15},{"n":32,"direct1000ms":[56,55,56,58,55],"producerSingleMs":[2,2,2,2,2],"verifierSingleMs":[1,0,0,1,0],"proofBytes":381,"lines":15},{"n":64,"direct1000ms":[110,113,115,112,110],"producerSingleMs":[5,5,4,4,5],"verifierSingleMs":[0,0,1,1,0],"proofBytes":419,"lines":15}]}
