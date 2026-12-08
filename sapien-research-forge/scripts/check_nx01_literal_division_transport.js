/* NX-01/P3-G0 literal-normal division transport audit, 2026-12-08.
Parent f50dc6871c5b2a1abbe9a96a41ac3331185c9c18; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Analytic statement: given signed row sum_i a_i x_i >= b, let S=sum_{a_i<0}(-a_i), replace negative terms by (-a_i)(1-x_i), and RHS by b+S. This is exact Boolean literal normalization. If positive d divides every a_i, then d divides S, and ceil((b+S)/d)=ceil(b/d)+S/d. Consequently VeriPB literal-normal division d, which rounds coefficients and RHS upward, denotes exactly the previous signed exact-coefficient division (with ceil RHS). Addition and positive multiplication commute with normalization by cancelling complementary literals and subtracting their common coefficient from RHS. By induction, every step in the restricted exact proof dialect transports to the standard literal-normal arithmetic semantics. This is an arithmetic semantics lemma, not verified parser conformance, formal proof or source-compiler proof. General literal division is sound because literals are nonnegative Boolean values and the rounded LHS is integral. Outside exact divisibility, signed and literal rounding are not interchangeable: -x>=0 divided by 2 gives (1-x)>=1 in literal form; naive signed rounding gives 0>=0. Combined with x>=1, the standard literal proof refutes, whereas the local restricted checker rejects the division. This is intended incompleteness, not unsoundness. Do not replace the restricted checker with this unbounded diagnostic replay on hostile input.
Primary spec: https://veripb.org/overview.html (Boolean Division d versus variable-normal c); Koops et al. CP 2025 https://doi.org/10.4230/LIPIcs.CP.2025.21. Known arithmetic, independently derived transport and finite audit; no priority claim.
Actual V8 execution: old source binder and bounded checker used for fixture baseline; new independent literal arithmetic replay checks each produced negative proof. Small exhaustive signed row panel, same prior 3-state source panel plus distinct seeded contracts; not a general benchmark. No external VeriPB/CakePB/Lean binaries available in container; github.com DNS failed. No actual Olivia/Corsa run; original OMEGA-006 and full historical proof packet unavailable. Node loader supplied but not run here. Energy, peak RAM, discovery, dependency security, equal-assurance strongest performance NOT MEASURED. No merge or proof-status promotion. NX-01 PARTIAL; G0 OPEN/G1 LOCKED. NEXT external VeriPB elaboration/CakePB execution on these exact inputs and machine-formal source lift; do not add optimizations until those gates addressed.
*/
function replayLiteral(opb,pbp){
 const assert=(x)=>{if(!x)throw Error("invalid literal replay")}, int=s=>{assert(/^[+-]?\d+$/.test(s));return BigInt(s)}, ceil=(a,d)=>a>=0n?(a+d-1n)/d:a/d;
 function addTerm(r,l,a){assert(a>=0n&&l!==0);if(!a)return;let opp=r[0].get(-l)||0n,k=opp<a?opp:a;
  if(k){if(opp===k)r[0].delete(-l);else r[0].set(-l,opp-k);r[1]-=k;a-=k}
  if(a)r[0].set(l,(r[0].get(l)||0n)+a)}
 function signed(terms,rhs){let r=[new Map(),rhs];for(let [i,a] of terms){if(a<0n){r[1]-=a;addTerm(r,-i,-a)}else addTerm(r,i,a)}return r}
 function copy(r){return [new Map(r[0]),r[1]]}
 function divide(r,d){assert(d>0n);return [new Map([...r[0]].map(([i,a])=>[i,ceil(a,d)])),ceil(r[1],d)]}
 function mul(r,d){assert(d>0n);return [new Map([...r[0]].map(([i,a])=>[i,a*d])),r[1]*d]}
 function add(r,s){let x=copy(r);x[1]+=s[1];for(let [i,a] of s[0])addTerm(x,i,a);return x}
 function value(r,x){return [...r[0]].reduce((z,[i,a])=>z+a*BigInt(i>0?x[i-1]:1-x[-i-1]),0n)>=r[1]}
 // Literal-normal semantics, independently of the existing signed checker.
 function check(){
  const ls=opb.trimEnd().split("\n"),h=ls.shift().match(/^\* #variable= (\d+) #constraint= (\d+)$/);assert(h&&+h[2]===ls.length);
  const n=+h[1],rows=[null];let divisions=0,ops=0,negativeDivisions=0;
  for(let s of ls){let m=s.match(/^((?:[+-]\d+ x[1-9]\d* )+)>= (-?\d+) ;$/);assert(m);let ts=m[1].trim().split(" "),terms=[];for(let i=0;i<ts.length;i+=2){let v=+ts[i+1].slice(1);assert(v>=1&&v<=n);terms.push([v,int(ts[i])])}rows.push(signed(terms,int(m[2])))}
  const p=pbp.trimEnd().split("\n");assert(p.shift()==="pseudo-Boolean proof version 3.0"&&p.shift()===`f ${ls.length} ;`&&p.pop()==="end pseudo-Boolean proof ;");
  let end=p.pop()?.match(/^conclusion UNSAT : (\d+) ;$/);assert(end&&p.pop()==="output NONE ;");
  const get=x=>{if(typeof x!=="string")return x;let i=Number(x);assert(Number.isSafeInteger(i)&&i>0&&i<rows.length);return rows[i]};
  for(let line of p){assert(/^pol [1-9]\d*(?: (?:[1-9]\d*|[+*d]))* ;$/.test(line));let st=[];for(let x of line.slice(4,-2).split(" ")){if(/^\d+$/.test(x)){st.push(x);continue}assert(st.length>=2);let b=st.pop(),a=get(st.pop());ops++;if(x==="+")st.push(add(a,get(b)));else if(x==="*")st.push(mul(a,int(b)));else{divisions++;if([...a[0].keys()].some(i=>i<0))negativeDivisions++;st.push(divide(a,int(b)))}}assert(st.length===1);rows.push(get(st[0]))}
  assert(+end[1]===rows.length-1);const r=rows.at(-1);return {contradiction:[...r[0].values()].reduce((a,b)=>a+b,0n)<r[1],divisions,negativeDivisions,ops};
 }
 return {check,signed,divide,value,ceil};
}
function run(src){
 const assert=(x,m)=>{if(!x)throw Error(m)},T=Function("module",src[0]+"\nreturn make;")(undefined)(src.slice(1,3)),bounded=Function("module",src[3]+"\nreturn checkBounded;")(undefined),binder=Function("module",src[4]+"\nreturn bindIndependent;")(undefined);
 const S={contracts:0,negative:0,positive:0,sourceBound:0,literalReplays:0,divisions:0,negativeDivisions:0,ops:0,exactDivisionRows:0,nonexactDivisionRows:0,assignmentChecks:0,divisionMs:0,fixtureMs:0,replayMs:0,boundMs:0};
 const t0=Date.now(),L=replayLiteral("","");
 // All two-variable signed rows in this coefficient/RHS box; exact transport and general rounding soundness.
 let begin=Date.now();
 for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++)for(let k=-8;k<=8;k++)for(let d=1;d<=5;d++){
  const row=L.signed([[1,BigInt(a)],[2,BigInt(b)]],BigInt(k)),r=L.divide(row,BigInt(d)),exact=a%d===0&&b%d===0;
  S[exact?"exactDivisionRows":"nonexactDivisionRows"]++;
  for(let x=0;x<=1;x++)for(let y=0;y<=1;y++){
   const v=L.value(row,[x,y]),z=L.value(r,[x,y]);assert(!v||z,"literal division unsound");
   if(exact)assert(z===(BigInt(a/d*x+b/d*y)>=L.ceil(BigInt(k),BigInt(d))),"exact signed transport");
   S.assignmentChecks++;
  }
 }
 S.divisionMs=Date.now()-begin;
 function test(a){
  S.contracts++;let start=Date.now(),truth=T.R.reference(...a).truth;
  if(truth){S.positive++;return}S.negative++;
  let o=T.P.oracle(...a.slice(0,4)),s=T.P.slice(...a,o,true),f=T.P.bind(...a,s.packet);assert(f,"fixture");s.packet.opb=f.opb;s.packet.pbp=T.P.compile(f,s.wit,a[2]);S.fixtureMs+=Date.now()-start;
  start=Date.now();let p=binder(T.mw(a),T.pw(s.packet));assert(p&&bounded(p.opb,p.pbp),"source and old exact checker");S.boundMs+=Date.now()-start;S.sourceBound++;
  start=Date.now();let r=replayLiteral(p.opb,p.pbp).check();S.replayMs+=Date.now()-start;assert(r.contradiction,"literal replay");S.literalReplays++;for(let k of ["divisions","negativeDivisions","ops"])S[k]+=r[k];
 }
 for(let k=0;k<64;k++)for(let q=1;q<7;q++)for(let t=0;t<=2;t++)for(let b=0;b<=5;b++)test([Array.from({length:3},(_,i)=>[(k>>(2*i))&1,(k>>(2*i+1))&1]),Array.from({length:3},(_,i)=>(q>>i)&1),[2,3],t,b]);
 let seed=0x9b37fa21,rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n},seen=new Set();
 for(let j=0;j<96;j++){let n=3+rnd(4),N=4+rnd(5),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=X.map(()=>rnd(3)),c=Array.from({length:n},()=>1+rnd(5));let a=[X,q,c,rnd(3),rnd(c.reduce((a,b)=>a+b,0)+1)],s=JSON.stringify(a);if(!seen.has(s)){seen.add(s);test(a)}}
 // A standard literal-normal division refutation outside the local exact subset.
 const op="* #variable= 1 #constraint= 2\n-1 x1 >= 0 ;\n+1 x1 >= 1 ;\n",proof="pseudo-Boolean proof version 3.0\nf 2 ;\npol 1 2 d ;\npol 3 2 + ;\noutput NONE ;\nconclusion UNSAT : 4 ;\nend pseudo-Boolean proof ;\n";
 const standard=replayLiteral(op,proof).check().contradiction,old=!!bounded(op,proof);
 assert(standard&&!old,"nonexact subset counterexample");
 // Satisfiable control: x=0 satisfies both premises; exact same proof must not give contradiction.
 const satOp=op.replace("+1 x1 >= 1","+1 x1 >= 0");assert(!replayLiteral(satOp,proof).check().contradiction,"satisfiable control");
 return {status:"ANALYTIC_DIVISION_TRANSPORT_PLUS_FINITE_NOT_EXTERNAL_FORMAL",stats:S,seededDistinct:seen.size,control:{literalDivisionRefutation:standard,oldExactChecker:old,satisfiableControlContradiction:false},elapsedMs:Date.now()-t0}
}
if(typeof module!=="undefined"){module.exports={replayLiteral,run};if(require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),names=["check_nx01_typed_wire_boundary.js","check_nx01_oracle_free_budget_refinement.js","check_nx01_guarded_pb_composition.js","check_nx01_bounded_pb_liveness.js","check_nx01_independent_pb_source_binder.js"],hashes=["2069447e7d3e20f69415e7f9187ab361129cbe69","115b65c8119e1960fd28a729684f76375d87f0da","294d3427c443a75b6404675367dd08b1bdfa9996","8a07015d44de07b2d452d499e36ee7b3d0b4cb76","e14b91526a7b407c7b72b613495a2a1f3da5a384"];const src=names.map((n,i)=>{const b=fs.readFileSync(path.join(__dirname,n));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==hashes[i])throw Error("pinned dependency");return b.toString("utf8")});console.log(JSON.stringify(run(src),null,2));}}
/* Actual V8 output:
{
  "status": "ANALYTIC_DIVISION_TRANSPORT_PLUS_FINITE_NOT_EXTERNAL_FORMAL",
  "stats": {
    "contracts": 7008,
    "negative": 6305,
    "positive": 703,
    "sourceBound": 6305,
    "literalReplays": 6305,
    "divisions": 5297,
    "negativeDivisions": 5297,
    "ops": 25809,
    "exactDivisionRows": 7293,
    "nonexactDivisionRows": 17272,
    "assignmentChecks": 98260,
    "divisionMs": 220,
    "fixtureMs": 1037,
    "replayMs": 339,
    "boundMs": 899
  },
  "seededDistinct": 96,
  "control": {
    "literalDivisionRefutation": true,
    "oldExactChecker": false,
    "satisfiableControlContradiction": false
  },
  "elapsedMs": 2548
}
*/
