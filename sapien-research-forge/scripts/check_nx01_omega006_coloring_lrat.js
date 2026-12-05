/*
NX-01/G0: signed equivalence minimum carrier, direct source-bound DIMACS + LRAT/RUP, 2026-12-05.
Parent 201e3d7b05839448e14b1027b70e1119851d7c17; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Scope: classical nonempty carrier, names can alias, equivalence R, ground distinct-name
unordered signed pins, no explicit equality, no free logic. n=1..64, k=0..8 in prototype.
Theorem (independent derivation; classical coloring and RUP, no priority claim):
use x(i,c) for membership in a nonempty set of colors, not necessarily one-hot.
Each name gets an ALO clause. Each P edge requires equality of color sets (two
implications per color); each N edge requires disjoint sets (one clause per color).
Any model of carrier <= k induces one-hot class labels and satisfies CNF.
Conversely choose least true color at each vertex: P preserves it and N separates
it. Interpret R as identity on k (or fewer used) colors. k=0 is impossible since
n>=1. Therefore exact minimum carrier k is a checked upper coloring plus source-bound
UNSAT proof at k-1. Number of variables nk, clauses n+2k|P|+k|N|; no AMO or trusted
quotient conversion needed. Loops excluded by scope, positive loop redundant,
negative loop directly inconsistent. Overlap P/N is supported.
For k=2 the constraints are signed parity (P=0,N=1). Consistent parity components
give a coloring; inconsistent closed walk of odd sign parity propagates a chosen
color around the walk back to its opposite (positive edges transmit the same color,
negative edges forbid current color and ALO forces other). In the inconsistent
component either chosen color at a root leads to unit-propagation contradiction.
Derive not x(root,0), not x(root,1) by RUP, then empty by ALO. Thus at most THREE
positive-hint LRAT addition lines for every infeasible k=2 signed instance; each
branch has at most 2n unit assignments plus conflict, final 3 hints. This is a
line bound, not constant bytes or time; graph parity BFS is a stronger direct
decision baseline. More generally if a P-path joins a negative edge's endpoints,
each root color propagates along P and conflicts with N, giving at most k+1
lines and O(kn) hints (per branch walk <= n plus conflict, or nk+1 for generic UP).
For arbitrary k, recursively branch on the next vertex's color, deriving the
negated prefix when UP conflicts; if all children refuted, their blocking clauses
are units under negated parent and ALO conflicts. This gives a finite proof, but
exponential worst case, no P=NP or superiority claim. Direct graph coloring is
classical; see Karp 1972 DOI 10.1007/978-1-4684-2001-2_9; LRAT Cruz-Filipe et al.
2017 DOI 10.1007/978-3-319-63046-5_14, arxiv.org/abs/1612.02353.
Producer and receiver share bounded scope convention; receiver reconstructs exact
source DIMACS independently and separately decodes/checks positive RUP hints.
No RAT/deletion support, no formally verified kernel, no hostile JS realm claim.
The proof bound uses appropriate root; prototype searches roots by repeated UP,
not linear parity BFS. Test independent label enumerator on all 729 ternary
signed profiles n=4 and all 1024 simple negative graphs n=5, each k=0..n;
some scopes overlap across previous experiments and do not represent new data.
Finite tests are new proof generation/checks, not academic novelty.
7 structured timing panels are single-run integer ms; near-zero unreliable;
peak RAM, energy, discovery, acquisition, independent dependency authentication,
file I/O and equal-assurance optimized proof logger benchmark NOT MEASURED.
No actual Corsa/Olivia or external certified checker; original OMEGA-006 packet
and translator not recovered. NX-01 PARTIAL, G0 OPEN/G1 LOCKED. NEXT: machine-formal
source-to-CNF lemma and pinned independent LRAT checker, then preorder encoding
and held-out proof-carrying minimum carrier. No auto merge.
*/
function run(){
 const check=(x,m)=>{if(!x)throw Error(m)};
 const valid=(s,k)=>{if(!s||!Number.isInteger(s.n)||s.n<1||s.n>64||!Number.isInteger(k)||k<0||k>8)return false;for(const a of [s.P,s.N]){if(!Array.isArray(a)||a.length>s.n*s.n)return false;let prev=-1;for(let i=0;i<a.length;i++){const e=a[i];if(!Array.isArray(e)||e.length!==2||!Number.isInteger(e[0])||!Number.isInteger(e[1])||e[0]<0||e[0]>=e[1]||e[1]>=s.n)return false;let id=e[0]*s.n+e[1];if(id<=prev)return false;prev=id}}return true};
 function encode(s,k){
  const F=[],v=(i,c)=>i*k+c+1;
  for(let i=0;i<s.n;i++)F.push(Array.from({length:k},(_,c)=>v(i,c)));
  for(const [i,j] of s.P)for(let c=0;c<k;c++)F.push([-v(i,c),v(j,c)],[-v(j,c),v(i,c)]);
  for(const [i,j] of s.N)for(let c=0;c<k;c++)F.push([-v(i,c),-v(j,c)]);
  return F;
 }
 const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>[...c,0].join(" ")).join("\n")+"\n";
 function expectedCNF(s,k){ // independently reconstruct ordered source clauses, no quotient or producer object
  let body=[],id=(a,c)=>1+a*k+c;
  for(let a=0;a<s.n;a++){let row="";for(let c=0;c<k;c++)row+=id(a,c)+" ";body.push(row+"0")}
  for(let e=0;e<s.P.length;e++){let a=s.P[e][0],b=s.P[e][1];for(let c=0;c<k;c++){let x=id(a,c),y=id(b,c);body.push(`${-x} ${y} 0`,`${-y} ${x} 0`)}}
  for(let e=0;e<s.N.length;e++){let a=s.N[e][0],b=s.N[e][1];for(let c=0;c<k;c++)body.push(`${-id(a,c)} ${-id(b,c)} 0`)}
  return `p cnf ${s.n*k} ${body.length}\n${body.join("\n")}\n`;
 }
 function produce(s,k){
  check(valid(s,k),"scope");let F=encode(s,k),base=F.length,lines=[],hintCount=0;
  const v=(i,c)=>i*k+c+1;
  function up(prefix){
   const a=new Int8Array(s.n*k+1);for(const x of prefix)a[Math.abs(x)]=Math.sign(x);
   const hints=[];let change=true;
   while(change){change=false;for(let j=0;j<F.length;j++){let u=0,last=0,sat=false;
    for(const x of F[j]){let z=a[Math.abs(x)]*Math.sign(x);if(z===1){sat=true;break}if(z===0){u++;last=x}}
    if(sat)continue;
    if(!u){hints.push(j+1);return hints}
    if(u===1){a[Math.abs(last)]=Math.sign(last);hints.push(j+1);change=true}
   }}return null;
  }
  function add(prefix,h){let c=prefix.map(x=>-x);F.push(c);lines.push([F.length,...c,0,...h,0].join(" "));hintCount+=h.length;return F.length}
  function finish(){return {kind:"UNSAT",cnf:dimacs(F.slice(0,base),s.n*k),proof:lines.join("\n")+"\n",lines:lines.length,hints:hintCount}}
  let h=up([]);if(h){add([],h);return finish()}
  // A single vertex whose every color propagates to contradiction yields k+1 lines.
  for(let i=0;i<s.n;i++){let hs=[];for(let c=0;c<k;c++){let h=up([v(i,c)]);if(!h)break;hs.push(h)}
   if(hs.length===k){let ids=hs.map((h,c)=>add([v(i,c)],h));add([],[...ids,i+1]);return finish()}
  }
  function visit(prefix){
   let h=up(prefix);if(h)return {id:add(prefix,h)};
   let i=prefix.length;if(i===s.n)return {labels:prefix.map((x,j)=>x-1-j*k)};
   let ids=[];for(let c=0;c<k;c++){let z=visit([...prefix,v(i,c)]);if(z.labels)return z;ids.push(z.id)}
   return {id:add(prefix,[...ids,i+1])};
  }
  let z=visit([]);return z.labels?{kind:"SAT",labels:z.labels}:finish();
 }
 function upper(s,k,labels){
  if(!valid(s,k)||!Array.isArray(labels)||labels.length!==s.n)return false;
  for(let i=0;i<s.n;i++)if(!Number.isInteger(labels[i])||labels[i]<0||labels[i]>=k)return false;
  return s.P.every(([a,b])=>labels[a]===labels[b])&&s.N.every(([a,b])=>labels[a]!==labels[b]);
 }
 // Generic positive-hint RUP-only receiver, separate textual decoding and checker.
 function receive(s,k,p){
  if(!valid(s,k)||!p||p.kind!=="UNSAT"||typeof p.cnf!=="string"||typeof p.proof!=="string"||p.proof.length>20000000||p.cnf!==expectedCNF(s,k))return false;
  const parse=line=>{if(!/^-?[0-9]+(?: -?[0-9]+)*$/.test(line))return null;let a=line.split(" ").map(Number);return a.every(Number.isSafeInteger)?a:null};
  const D=new Map();let rows=p.cnf.trimEnd().split("\n");rows.shift();
  for(let j=0;j<rows.length;j++){let a=parse(rows[j]);if(!a||a.pop()!==0)return false;D.set(j+1,a)}
  if(!p.proof.endsWith("\n"))return false;let lines=p.proof.slice(0,-1).split("\n"),empty=false,prev=D.size;
  for(let i=0;i<lines.length;i++){
   const a=parse(lines[i]);if(!a||empty||a.length<4)return false;const id=a.shift(),sep=a.indexOf(0);if(id!==prev+1||sep<0||a.pop()!==0)return false;
   const c=a.slice(0,sep),hs=a.slice(sep+1);if(!hs.length||new Set(c).size!==c.length||c.some(x=>!x||Math.abs(x)>s.n*k||c.includes(-x)))return false;
   const values=new Map(c.map(x=>[Math.abs(x),x<0]));let conflict=false;
   for(let j=0;j<hs.length;j++){let clause=D.get(hs[j]);if(!clause||conflict)return false;let open=[];
    for(const l of clause){let w=values.get(Math.abs(l));if(w===undefined)open.push(l);else if(w===(l>0))return false}
    if(!open.length){if(j!==hs.length-1)return false;conflict=true}
    else if(open.length===1){let l=open[0];values.set(Math.abs(l),l>0)}
    else return false;
   }
   if(!conflict)return false;D.set(id,c);prev=id;empty=c.length===0;
  }return empty;
 }
 function oracle(s,k){
  const a=[];function f(){let i=a.length;if(i===s.n)return true;
   for(let c=0;c<k;c++){a.push(c);let ok=s.P.every(([x,y])=>y>i||a[x]===a[y])&&s.N.every(([x,y])=>y>i||a[x]!==a[y]);if(ok&&f())return true;a.pop()}return false}
  return f();
 }
 const E=n=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
 const cycle=n=>({n,P:[],N:E(n).filter(([a,b])=>b===a+1||(a===0&&b===n-1))});
 const C={signedScopes:0,graphScopes:0,boundedChecks:0,sat:0,unsat:0,proofLines:0,hints:0,mutations:0,twoColorUnsat:0,twoColorMaxLines:0};
 const start=Date.now();
 function test(s,k){let p=produce(s,k),sat=oracle(s,k);C.boundedChecks++;check((p.kind==="SAT")===sat,"oracle mismatch");
  if(sat){C.sat++;check(upper(s,k,p.labels),"upper");let bad=p.labels.slice();bad[0]=k;check(!upper(s,k,bad),"upper mutation");C.mutations++}
  else{C.unsat++;check(receive(s,k,p),"RUP rejected");C.proofLines+=p.lines;C.hints+=p.hints;
   if(k===2){C.twoColorUnsat++;C.twoColorMaxLines=Math.max(C.twoColorMaxLines,p.lines);check(p.lines<=3,"two-color bound")}
   let rows=p.proof.trimEnd().split("\n");let broken=rows.slice();let a=broken[0].split(" ");a[a.length-2]="999999999";broken[0]=a.join(" ");
   const mut=[{...p,proof:rows.slice(0,-1).join("\n")+"\n"},{...p,proof:broken.join("\n")+"\n"},{...p,cnf:p.cnf+"0\n"}];
   for(const q of mut){check(!receive(s,k,q),"bad packet");C.mutations++}
  }
 }
 let es=E(4);for(let t=0;t<3**es.length;t++){let u=t,P=[],N=[];for(const e of es){let d=u%3;u=Math.floor(u/3);if(d===1)P.push(e);if(d===2)N.push(e)}let s={n:4,P,N};C.signedScopes++;for(let k=0;k<=4;k++)test(s,k)}
 es=E(5);for(let t=0;t<2**es.length;t++){let s={n:5,P:[],N:es.filter((_,i)=>Math.floor(t/2**i)%2)};C.graphScopes++;for(let k=0;k<=5;k++)test(s,k)}
 const elapsedMs=Date.now()-start,panels=[];
 for(const n of [5,15,31,63]){let s=cycle(n),t=Date.now(),p=produce(s,2),producerMs=Date.now()-t;t=Date.now();check(receive(s,2,p),"odd cycle");let verifyMs=Date.now()-t;check(p.lines===3,"odd cycle exact 3");let positive=produce(s,3);check(positive.kind==="SAT"&&upper(s,3,positive.labels),"odd cycle upper");panels.push({kind:"oddCycle",n,k:2,lines:p.lines,hints:p.hints,cnfBytes:p.cnf.length,proofBytes:p.proof.length,producerMs,verifyMs})}
 for(const n of [8,32,64]){let s={n,P:E(n).filter(([a,b])=>b===a+1),N:[[0,n-1]]},k=5,t=Date.now(),p=produce(s,k),producerMs=Date.now()-t;t=Date.now();check(receive(s,k,p),"positive path contradiction");let verifyMs=Date.now()-t;check(p.lines<=k+1,"path bound");panels.push({kind:"positivePath",n,k,lines:p.lines,hints:p.hints,cnfBytes:p.cnf.length,proofBytes:p.proof.length,producerMs,verifyMs})}
 // Independently source-bound rejection: a valid contradictory C5 proof does not prove a path.
 let s=cycle(5),p=produce(s,2),sat={...s,N:s.N.filter(([a,b])=>!(a===0&&b===4))};check(oracle(sat,2)&&!receive(sat,2,p),"wrong source");C.mutations++;
 // Overlapping positive/negative pins are permitted, and are inconsistent.
 let overlap={n:2,P:[[0,1]],N:[[0,1]]};for(let k=0;k<=8;k++){let p=produce(overlap,k);check(p.kind==="UNSAT"&&receive(overlap,k,p),"overlap");check(p.lines<=k+1,"overlap bound")}
 return {status:"ANALYTIC_AND_FINITE_RUP_NOT_FORMAL",counts:C,elapsedMs,panels,overlapCases:9};
}
console.log(JSON.stringify(run(),null,2));
// Recorded V8 execution: {"status":"ANALYTIC_AND_FINITE_RUP_NOT_FORMAL","counts":{"signedScopes":729,"graphScopes":1024,"boundedChecks":9789,"sat":4778,"unsat":5011,"proofLines":9871,"hints":46128,"mutations":19812,"twoColorUnsat":984,"twoColorMaxLines":3},"elapsedMs":1491,"panels":[{"kind":"oddCycle","n":5,"k":2,"lines":3,"hints":23,"cnfBytes":125,"proofBytes":81,"producerMs":0,"verifyMs":0},{"kind":"oddCycle","n":15,"k":2,"lines":3,"hints":63,"cnfBytes":405,"proofBytes":199,"producerMs":0,"verifyMs":0},{"kind":"oddCycle","n":31,"k":2,"lines":3,"hints":127,"cnfBytes":853,"proofBytes":391,"producerMs":1,"verifyMs":0},{"kind":"oddCycle","n":63,"k":2,"lines":3,"hints":255,"cnfBytes":1832,"proofBytes":870,"producerMs":3,"verifyMs":0},{"kind":"positivePath","n":8,"k":5,"lines":6,"hints":46,"cnfBytes":788,"proofBytes":193,"producerMs":0,"verifyMs":0},{"kind":"positivePath","n":32,"k":5,"lines":6,"hints":166,"cnfBytes":3658,"proofBytes":691,"producerMs":1,"verifyMs":1},{"kind":"positivePath","n":64,"k":5,"lines":6,"hints":326,"cnfBytes":7882,"proofBytes":1347,"producerMs":1,"verifyMs":1}],"overlapCases":9}
