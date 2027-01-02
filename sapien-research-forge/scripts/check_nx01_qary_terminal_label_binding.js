/* NX-01 P3/G0 | 2027-01-01 | parent cab9e961a24c0d97e0eeeb4c59ae67e9543eca9a; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Source: historical count script 9a9ebeb94566eb6f089e6be977c227a97da71778 and report eab05383fd0885e31fafbee14ff30b03aef0ca0e at d010c086350778f9b96356bce40cca22bf050dcb; existing qary_ordered_projection, depth2_resolution_projection and exact_width_synthesis read. Historical files specify counts, NOT original canonical CNF bytes. This is an independent ordered reconstruction and new terminal-label binding mutation, not historical LRAT or OMEGA-006 replay.
Types: truth-table wire for F_pi(a,b)=pi((a+b) mod 3); first-occurrence residual node ID; external terminal output label; total may-transition T; existential R. Under any output permutation pi, equality of suffix signatures is unchanged, so unlabeled residual DAG identical; output map must be retained. 36 transition variables, 19 reach variables, 109 clauses. The canonical typed compiler emits -R(terminal,v,j) for j != pi(v), not j != v. For fixed T, nonempty rows checked by ALO, root and positive propagation force least reachable R; terminal exclusion checks all runs. Correctness iff exists R (induction and least model). For width exactly q, first-input reachable subsets nonempty and disjoint by zero suffix; thus singleton permutation p and second rows forced by pi,p, yielding q! models per source, disjoint across distinct pi. Dropping external terminal map makes all six distinct source wires have exactly the identity-source CNF, so even a valid SAT certificate for wrong source can be accepted. Both sources are SAT; satisfiability alone is insufficient to check source binding. This is a scoped counterexample, not a general claim about existing production compiler.
Two independent ordered clause generators (typed truth table and fixed arithmetic indexing), independent direct word oracle and Horn CNF evaluation after substitution. 36 positive tables plus all single extra successor mutations, deduplicated; NOT exhaustive full ternary transition universe. First development run logged a word [0,0] which need not distinguish the first permutation; corrected witness extraction to actually find a disagreeing word; all main counts unchanged on rerun. New result below. V8 coarse Date.now; no RAM/energy/physical copies/dependency/optimized baseline measurement. Classical bounded synthesis reference Faymonville et al arXiv:1803.09570; certified proof checking Cruz-Filipe et al arXiv:1612.02353. No priority claim. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. No historical proof, external verifier, other agent or merge. NEXT: source-bound receipt must bind output-label table as well as ordered CNF, with typed terminal label identity validated before proof acceptance; integrate on a distinct profile without rerunning this panel.
Actual rerun: {"status":"FINITE_PASS","profiles":6,"variables":55,"clauses":109,"orderedClauseChecks":654,"uniqueMatrices":900,"sourceTransitionChecks":5400,"correctAccepts":36,"falseAcceptWithDroppedOutputMap":30,"falseRejectWithDroppedOutputMap":30,"example":{"wire":"{\"alphabet\":[0,1,2],\"depth\":2,\"outputs\":[0,2,1,2,1,0,1,0,2]}","T":[1,2,4,1,2,4,2,4,1,4,1,2],"word":[0,1],"expected":2,"actual":1},"compileMs":7,"oracleMs":31,"cnfMs":711}
*/
console.log(JSON.stringify((function run(){
 const A=(b,m)=>{if(!b)throw Error(m)}, I=n=>Array.from({length:n},(_,i)=>i),q=3, P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]], equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b), clock=()=>Date.now();
 function compile(wire,bug=false){
  const s=JSON.parse(wire);A(s.alphabet.join()==="0,1,2"&&s.depth===2&&s.outputs.length===9&&s.outputs.every(x=>I(q).includes(x)),"source type");
  const prefixes=[[""],I(q).map(String),I(q).flatMap(a=>I(q).map(b=>""+a+b))];
  const levels=prefixes.map((ps,t)=>{const sig=p=>{let i=parseInt(p||"0",q)*q**(2-t);return s.outputs.slice(i,i+q**(2-t)).join(",")};const keys=[...new Set(ps.map(sig))];return {keys,map:new Map(ps.map(p=>[p,keys.indexOf(sig(p))]))}});
  A(equal(levels.map(x=>x.keys.length),[1,3,3]),"scope");
  const out=levels[2].keys.map(Number),edges=[];
  for(let t=0;t<2;t++)for(let v=0;v<levels[t].keys.length;v++){let p=prefixes[t].find(p=>levels[t].map.get(p)===v);for(let a=0;a<q;a++)edges.push([t,v,a,levels[t+1].map.get(p+a)])}
  const w=[1,3,3],ids=new Map(),T=(t,i,a,j)=>["T",t,i,a,j].join(":"),R=(t,v,i)=>["R",t,v,i].join(":");
  for(let t=0;t<2;t++)for(let i=0;i<w[t];i++)for(let a=0;a<q;a++)for(let j=0;j<w[t+1];j++)ids.set(T(t,i,a,j),ids.size+1);
  for(let t=0;t<3;t++)for(let v=0;v<levels[t].keys.length;v++)for(let i=0;i<w[t];i++)ids.set(R(t,v,i),ids.size+1);
  const C=[];for(let t=0;t<2;t++)for(let i=0;i<w[t];i++)for(let a=0;a<q;a++)C.push(I(q).map(j=>ids.get(T(t,i,a,j))));
  C.push([ids.get(R(0,0,0))]);
  for(const [t,v,a,u] of edges)for(let i=0;i<w[t];i++)for(let j=0;j<q;j++)C.push([-ids.get(R(t,v,i)),-ids.get(T(t,i,a,j)),ids.get(R(t+1,u,j))]);
  for(let v=0;v<q;v++)for(let j=0;j<q;j++)if(j!==(bug?v:out[v]))C.push([-ids.get(R(2,v,j))]);
  return {edges,out,C,vars:ids.size,wire,dimacs:`p cnf ${ids.size} ${C.length}\n`+C.map(c=>c.join(" ")+" 0\n").join("")};
 }
 function expected(pi){
  const C=[],root=37,T=(a,j)=>1+a*3+j,U=(i,b,j)=>10+(i*3+b)*3+j,M=(a,i)=>38+a*3+i,E=(s,j)=>47+s*3+j;
  for(let a=0;a<3;a++)C.push([T(a,0),T(a,1),T(a,2)]);
  for(let i=0;i<3;i++)for(let b=0;b<3;b++)C.push([U(i,b,0),U(i,b,1),U(i,b,2)]);
  C.push([root]);
  for(let a=0;a<3;a++)for(let j=0;j<3;j++)C.push([-root,-T(a,j),M(a,j)]);
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)C.push([-M(a,i),-U(i,b,j),E((a+b)%3,j)]);
  for(let s=0;s<3;s++)for(let j=0;j<3;j++)if(j!==pi[s])C.push([-E(s,j)]);
  return C;
 }
 function wire(pi){return JSON.stringify({alphabet:[0,1,2],depth:2,outputs:I(q).flatMap(a=>I(q).map(b=>pi[(a+b)%q]))})}
 function make(pi,p){return [...p.map(i=>1<<i),...I(q).flatMap(i=>I(q).map(b=>1<<pi[(p.indexOf(i)+b)%q]))]}
 function oracle(w,T){let s=JSON.parse(w);if(T.some(m=>m===0))return false;for(let a=0;a<3;a++)for(let b=0;b<3;b++){let z=0;for(let i=0;i<3;i++)if(T[a]&(1<<i))z|=T[3+3*i+b];if(z!==(1<<s.outputs[3*a+b]))return false}return true}
 function cnf(C,T){let x=new Uint8Array(56);for(let i=0;i<36;i++)x[i+1]=(T[Math.floor(i/3)]>>(i%3))&1;
  const lit=l=>l>0?x[l]!==0:x[-l]===0;let changed=true;while(changed){changed=false;for(const c of C){if(c.some(l=>l<=36&&l>=-36&&lit(l)))continue;let r=c.filter(l=>Math.abs(l)>36);if(r.some(l=>l<0&&lit(l)))continue;let pos=r.filter(l=>l>0);A(pos.length<=1,"not Horn after substitution");if(pos.length===0)return false;if(!x[pos[0]]){x[pos[0]]=1;changed=true}}}return C.every(c=>c.some(lit))}
 let t=clock();const S=P.map(pi=>({pi,good:compile(wire(pi)),bad:compile(wire(pi),true)}));
 for(const s of S){A(s.good.vars===55&&s.good.C.length===109&&equal(s.good.C,expected(s.pi)),"ordered source CNF");A(equal(s.good.edges,S[0].good.edges)&&equal(s.good.out,s.pi),"typed label");A(s.bad.dimacs===S[0].good.dimacs,"erased label collision")}
 A(new Set(S.map(s=>s.good.dimacs)).size===6,"injective bound CNF");const compileMs=clock()-t;
 const M=new Map();for(const pi of P)for(const p of P){let T=make(pi,p);M.set(T.join(),T);for(let row=0;row<T.length;row++){for(let j=0;j<3;j++)if(!(T[row]&(1<<j))){let U=T.slice();U[row]|=1<<j;M.set(U.join(),U)}}}
 let good=0,checks=0,falseAccept=0,falseReject=0,oracleMs=0,cnfMs=0,example=null;
 for(const s of S)for(const T of M.values()){
  let t=clock(),o=oracle(s.good.wire,T);oracleMs+=clock()-t;t=clock();let c=cnf(s.good.C,T),b=cnf(s.bad.C,T);cnfMs+=clock()-t;A(o===c,"projection mismatch");checks++;if(o)good++;if(b&&!o){falseAccept++;if(!example){let out=JSON.parse(s.good.wire).outputs;for(let a=0;a<3&&!example;a++)for(let b=0;b<3&&!example;b++){let actual=Math.log2(T[3+3*Math.log2(T[a])+b]);if(actual!==out[3*a+b])example={wire:s.good.wire,T,word:[a,b],expected:out[3*a+b],actual}}A(example,"concrete witness")}}if(!b&&o)falseReject++;
 }
 A(good===36&&falseAccept===30&&falseReject===30,"exact expected mutation separation");
 return {status:"FINITE_PASS",profiles:S.length,variables:55,clauses:109,orderedClauseChecks:6*109,uniqueMatrices:M.size,sourceTransitionChecks:checks,correctAccepts:good,falseAcceptWithDroppedOutputMap:falseAccept,falseRejectWithDroppedOutputMap:falseReject,example,compileMs,oracleMs,cnfMs};
})(),null,2));
