/* NX-01 P3/G0 | 2027-01-01 | parent fd039f476ca3324b971085620b30f6bd5a026d71; predecessor blob af60f87adf742279f92c81be6b2e78e0dea0ec04.
SYNTHETIC mixed alphabet A=5, B=2, output=3, total may-transition, universal correctness.
Analytic proof: for distinct residual rows a,b pick suffix where outputs differ. Under T(a,i),T(b,i), root propagation forces both M(a,i),M(b,i). Terminal exclusions force every U(i,s,j) false on that suffix; its ALO conflicts. Thus each pair exclusion is RUP. All injective prefix blockers follow in postorder: assigned slots excluded by pair clauses; each unused slot excluded by the child blocker; next ALO conflicts. Last empty clause refutes width 4. 40 pair + (1+4+12+24+24) prefix clauses = 105. Identity width 5 is SAT; replacing last row by duplicate gives width 4 SAT. General prefix tree factorial, not a polynomial resolution result. The producer hint scan and independent ordered ternary verifier are separate; no external LRAT or named proof assistant. Full frozen emitter text checked against predecessor, and independent arithmetic ordered DIMACS matched on 30 sources. The 30 source identities are row rotations and output permutations, not independent structural families. Raw proof reuse may be legitimate; an envelope with stale source/CNF must fail. Even a fresh valid proof does not authenticate origin. Source wire externally supplied. Historical OMEGA-006 UNKNOWN, G0 OPEN, G1 LOCKED, NX-01 PARTIAL. No novelty priority. Prior art Van Gelder, Verifying RUP Proofs of Propositional Unsatisfiability (2008); Haken DOI 10.1016/0304-3975(85)90144-6. Related prior binary source-indexed RUP is a different fixed profile. Costs V8 coarse wall ms; RAM, external checker, energy, physical copy, dependencies and optimized baseline unmeasured. NEXT: export one ordered certificate to standard LRAT with exact DIMACS and independent external replay when available; do not repeat historical source search without a new identified link.
Actual V8 run: {"status":"FINITE_PASS","sources":30,"positive":30,"negative":180,"satChecks":60,"proofSteps":3150,"hints":70260,"baseClauses":4800,"rawCnfBytes":60420,"proofBytes":331166,"rawReuse":0,"compileMs":9,"proofMs":336,"checkMs":34}
Run: node check_nx01_mixed_alphabet_ordered_rup.js [optional frozen predecessor JS path].
*/
function run(priorText){
 const A=(x,m)=>{if(!x)throw Error(m)}, I=n=>Array.from({length:n},(_,i)=>i), J=JSON.stringify, eq=(a,b)=>J(a)===J(b), now=()=>Date.now();
 // Frozen producer from fd039f4; compare its complete function text when source is supplied.
 function emit(g,w){const ids=new Map(), C=[], id=(...k)=>{let s=k.join(":");if(!ids.has(s))ids.set(s,ids.size+1);return ids.get(s)};
 const T=(a,i)=>id("T",a,i), U=(i,b,j)=>id("U",i,b,j), R=()=>id("root"), M=(a,i)=>id("M",a,i), E=(v,j)=>id("E",v,j);
 for(let a=0;a<5;a++)C.push(I(w).map(i=>T(a,i)));
 for(let i=0;i<w;i++)for(let b=0;b<2;b++)C.push(I(3).map(j=>U(i,b,j)));
 C.push([R()]);for(let a=0;a<5;a++)for(let i=0;i<w;i++)M(a,i);
 for(let v=0;v<g.labels.length;v++)for(let j=0;j<3;j++)E(v,j);
 for(let a=0;a<5;a++)for(let i=0;i<w;i++)C.push([-R(),-T(a,i),M(a,i)]);
 for(let a=0;a<5;a++)for(let b=0;b<2;b++)for(let i=0;i<w;i++)for(let j=0;j<3;j++)C.push([-M(a,i),-U(i,b,j),E(g.edges[a][b],j)]);
 for(let v=0;v<g.labels.length;v++)for(let j=0;j<3;j++)if(j!==g.labels[v])C.push([-E(v,j)]);
 return {vars:ids.size,C};
 }
 const norm=s=>s.replace(/\s+/g,"");
 if(priorText!==undefined)A(norm(priorText).includes(norm(emit.toString())),"frozen producer text mismatch");
 const dim=o=>"p cnf "+o.vars+" "+o.C.length+"\n"+o.C.map(c=>c.join(" ")+" 0\n").join("");
 const wire=rows=>J({type:"finite-total-table/v1",inputA:5,inputB:2,output:3,rows});
 function expected(s,w){
  let o=JSON.parse(s);A(eq(Object.keys(o),["type","inputA","inputB","output","rows"])&&J(o)===s&&o.type==="finite-total-table/v1"&&o.inputA===5&&o.inputB===2&&o.output===3&&[4,5].includes(w)&&o.rows.length===5&&o.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(x=>Number.isInteger(x)&&x>=0&&x<3)),"typed source");
  let labels=[];for(const row of o.rows)for(const x of row)if(!labels.includes(x))labels.push(x);A(labels.length===3,"alphabet");
  const edges=o.rows.map(row=>row.map(x=>labels.indexOf(x))), T=(a,i)=>1+a*w+i,U=(i,b,j)=>1+5*w+6*i+3*b+j,R=11*w+1,M=(a,i)=>R+1+a*w+i,E=(v,j)=>R+1+5*w+3*v+j;
  const C=I(5).map(a=>I(w).map(i=>T(a,i)));
  for(let i=0;i<w;i++)for(let b=0;b<2;b++)C.push(I(3).map(j=>U(i,b,j)));
  C.push([R]);for(let a=0;a<5;a++)for(let i=0;i<w;i++)C.push([-R,-T(a,i),M(a,i)]);
  for(let a=0;a<5;a++)for(let b=0;b<2;b++)for(let i=0;i<w;i++)for(let j=0;j<3;j++)C.push([-M(a,i),-U(i,b,j),E(edges[a][b],j)]);
  for(let v=0;v<3;v++)for(let j=0;j<3;j++)if(j!==labels[v])C.push([-E(v,j)]);
  return {vars:16*w+10,C,T,U,R,M,E,labels,edges,rows:o.rows};
 }
 // Structural proof generator: first derive pair exclusions, then block injective prefixes in postorder.
 function skeleton(w){
  let P=[];for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let i=0;i<w;i++)P.push([-(1+a*w+i),-(1+b*w+i)]);
  function visit(p){if(p.length<w)for(let i=0;i<w;i++)if(!p.includes(i))visit([...p,i]);P.push(p.map((i,a)=>-(1+a*w+i)))}
  visit([]);return P;
 }
 // Producer: discover propagation hints with signed-set scanning.
 function hint(F,c){
  const truth=new Set(c.map(x=>-x)), h=[];
  for(;;){let change=false;for(let i=0;i<F.length;i++){let d=F[i];if(d.some(x=>truth.has(x)))continue;let u=d.filter(x=>!truth.has(-x));if(!u.length){h.push(i+1);return h}if(u.length===1){truth.add(u[0]);h.push(i+1);change=true;}}
   if(!change)return null;
  }
 }
 function prove(e,w){let F=e.C.slice(), proof=[];for(const c of skeleton(w)){let h=hint(F,c);A(h,"producer conflict missing");proof.push({c,h});F.push(c)}return proof}
 // Independent ordered checker: never calls hint, checks each referenced clause using ternary assignments.
 function check(e,proof){
  if(!Array.isArray(proof)||!proof.length||proof.length>10000)return false;
  let F=e.C.slice();
  for(let step=0;step<proof.length;step++){
   let {c,h}=proof[step]||{};if(!Array.isArray(c)||!Array.isArray(h)||!h.length||c.some(x=>!Number.isSafeInteger(x)||!x||Math.abs(x)>e.vars)||new Set(c.map(Math.abs)).size!==c.length||(!c.length&&step!==proof.length-1))return false;
   let v=new Int8Array(e.vars+1);for(const l of c)v[Math.abs(l)]=l>0?-1:1;
   for(let t=0;t<h.length;t++){const ix=h[t];if(!Number.isSafeInteger(ix)||ix<1||ix>F.length)return false;let free=0,last=0;
    for(const l of F[ix-1]){let x=v[Math.abs(l)]*(l>0?1:-1);if(x===1)return false;if(x===0){free++;last=l}}
    if(t===h.length-1){if(free!==0)return false;}else{if(free!==1)return false;v[Math.abs(last)]=last>0?1:-1}
   } F.push(c);
  }return proof.at(-1).c.length===0;
 }
 function receipt(s,w,e,proof){return {schema:"NX01-mixed-table-rup/v1",wire:s,w,cnf:dim(e),proof}}
 function accept(s,w,r){try{if(!eq(Object.keys(r),["schema","wire","w","cnf","proof"])||r.schema!=="NX01-mixed-table-rup/v1"||r.wire!==s||r.w!==w)return false;const e=expected(s,w);return r.cnf===dim(e)&&check(e,r.proof)}catch{return false}}
 function witness(e,w,groups){let bits=new Set([e.R]);for(let a=0;a<5;a++){let i=groups[a];bits.add(e.T(a,i));bits.add(e.M(a,i));for(let b=0;b<2;b++){let x=e.rows[a][b];bits.add(e.U(i,b,x));bits.add(e.E(e.edges[a][b],x))}}
  // For unused implementation states, choose any output to maintain totality.
  for(let i=0;i<w;i++)if(!groups.includes(i))for(let b=0;b<2;b++)bits.add(e.U(i,b,0));
  return e.C.every(c=>c.some(l=>l>0?bits.has(l):!bits.has(-l)));
 }
 const base=[[0,0],[0,1],[1,0],[1,2],[2,1]], perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 const sources=perms.flatMap(p=>I(5).map(shift=>wire(I(5).map(a=>base[(a+shift)%5].map(x=>p[x])))));
 A(new Set(sources).size===30,"source uniqueness");
 let proofSteps=0,hints=0,baseClauses=0,positive=0,negative=0,rawReuse=0,proofBytes=0,proofMs=0,checkMs=0,compileMs=0,rawCnfBytes=0,satChecks=0;let first;
 for(const s of sources){
  let t=now(),e=expected(s,4),g={labels:e.labels,edges:e.edges};A(dim(emit(g,4))===dim(e),"prior exact DIMACS");compileMs+=now()-t;
  t=now();let P=prove(e,4);proofMs+=now()-t;const r=receipt(s,4,e,P);if(!first)first=r;
  t=now();A(accept(s,4,r),"source-bound proof");checkMs+=now()-t;positive++;baseClauses+=e.C.length;proofSteps+=P.length;hints+=P.reduce((n,p)=>n+p.h.length,0);proofBytes+=J(P).length;rawCnfBytes+=r.cnf.length;
  // Non-identity relabelings may preserve UNSAT; proof acceptance alone is not a provenance check.
  let alt=wire(e.rows.map(row=>row.map(x=>(x+1)%3)));let ae=expected(alt,4);
  if(check(ae,P))rawReuse++;
  A(!accept(alt,4,r),"cross-source envelope");negative++;
  let f=JSON.parse(J(r));f.wire=alt;A(!accept(alt,4,f),"rewritten envelope with stale CNF");negative++;
  f=JSON.parse(J(r));f.proof[0].h[0]=0;A(!accept(s,4,f),"bad hint");negative++;
  f=JSON.parse(J(r));f.proof.pop();A(!accept(s,4,f),"missing empty");negative++;
  f=JSON.parse(J(r));f.cnf=f.cnf.replace("\n1 2 3 4 0\n","\n2 1 3 4 0\n");A(f.cnf!==r.cnf&&!accept(s,4,f),"ordered CNF mutation");negative++;
  // Width-five SAT, and a width-four SAT control with just four distinct residuals.
  let ep=expected(s,5);A(witness(ep,5,I(5)),"width five SAT");satChecks++;
  let dup=e.rows.map(row=>row.slice());dup[4]=dup[3].slice();let ds=wire(dup),de=expected(ds,4);
  A(witness(de,4,[0,1,2,3,3]),"duplicate SAT");A(!check(de,P),"RUP must fail on SAT control");satChecks++;negative++;
 }
 A(proofSteps===3150&&positive===30&&negative===180&&satChecks===60,"counts");
 return {status:"FINITE_PASS",sources:sources.length,positive,negative,satChecks,proofSteps,hints,baseClauses,rawCnfBytes,proofBytes,rawReuse,compileMs,proofMs,checkMs,first};
}
const fs=require("node:fs");const result=run(process.argv[2]?fs.readFileSync(process.argv[2],"utf8"):undefined);console.log(JSON.stringify(result,null,2));
