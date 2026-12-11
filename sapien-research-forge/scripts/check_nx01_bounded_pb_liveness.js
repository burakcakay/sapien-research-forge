/* NX-01/P3-G0. Parent 549fc137ff49e731f29012ed496d4961b2e08ca5; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
New bounded negative PB endpoint, not a global migration. The previous raw typed adapter limits text size but stores every derived row and allows unbounded coefficient growth within that text. This checker independently parses the existing restricted pol subset, meters input/rows/tokens/support/coefficient magnitude/entry work/live coefficient bits, and releases rows after their final syntactic use. All lines, even irrelevant ones, are checked. It returns NO_JUDGMENT on invalidity or budget exhaustion; never SAT or a strategy. Prior typed model decoder and exact source binder retained at pinned dependencies.
Analytic proof: each accepted input row is a premise, and addition, positive integral multiplication, and exact coefficient division with ceiling RHS preserve validity for integer assignments. Induction gives validity of every derived row, and final 0>=positive refutes the input. For each row r define L(r)=max syntactic future reference line, including final conclusion. At each line, retaining only rows with a future use preserves the value of every referenced premise (induction on line number), hence the same arithmetic result as retaining all rows, when resource limits do not intervene. Last-use deletion cannot change acceptance on inputs within both policies. For chain a_{j+1}=2 a_j with nonzero unit coefficient, stored coefficient bits across retained rows grow as sum(j+1)=Theta(k^2); last-use storage at most two chain rows at any insertion, Theta(k), plus other live rows. This is a bound on retained coefficient/RHS bits, not peak RAM: parser/program, maps, row indices, stack temporaries, binder and runtime overhead are excluded. A fixed 512-bit policy deliberately rejects longer valid chains. The bound on arithmetic work counts entry visits, not CPU instructions; operations on at most 512-bit operands create at most 1024-bit transient products (addition at most 513 bits); support may transiently double before rejection. Input parsing and binder not metered by the arithmetic counter; wire and node caps bound their input, not full process memory/latency. No adversarial same-realm JS guarantee. No formal checker, no claim of VeriPB conformance or academic novelty; source lift remains analytic. Primary context Koops et al. CP 2025 https://doi.org/10.4230/LIPIcs.CP.2025.21 (formal PB toolchain). Last-use reclamation is standard liveness, not a new proof system. No actual Olivia/Corsa run, no original OMEGA-006, no energy/peak RAM/discovery/dependency security/equal-assurance benchmark. NX-01 PARTIAL, G0 OPEN, G1 LOCKED. NEXT: production call-site migration and external verified checker; source lift formalization. No merge.
Actual execution: V8 code-mode with fetched pinned dependency identities; Node loader supplied but not run. Distinct 3-state binary tables, 6 queries, costs [2,3], 2 loss budgets, 3 budgets. Timing includes source binding in both endpoints; live/retain use same new arithmetic engine. Sum of per-proof peaks is descriptive, not simultaneous memory. Positive contracts are reference-classified only, not new positive receipts.
*/
function checkBounded(opb,pbp,retain=false){
 try{
  const LIMIT={chars:2000000,rows:50000,tokens:200000,bits:512,support:1024,work:2000000,live:8000000};
  const assert=(v)=>{if(!v)throw Error("invalid or limit")}, pos=s=>{assert(/^[1-9]\d{0,8}$/.test(s));return Number(s)}, integer=s=>{assert(/^[+-]?\d{1,128}$/.test(s));return BigInt(s)};
  assert(typeof opb==="string"&&typeof pbp==="string"&&opb.length+pbp.length<=LIMIT.chars);
  let aa=opb.trimEnd().split("\n"), h=aa.shift().match(/^\* #variable= ([1-9]\d*) #constraint= ([1-9]\d*)$/);assert(h);let n=pos(h[1]),m=pos(h[2]);assert(n<=1000000&&m<=LIMIT.rows&&aa.length===m);
  let bb=pbp.trimEnd().split("\n");assert(bb.shift()==="pseudo-Boolean proof version 3.0"&&bb.shift()===`f ${m} ;`&&bb.pop()==="end pseudo-Boolean proof ;");let co=bb.pop()?.match(/^conclusion UNSAT : ([1-9]\d*) ;$/);assert(co&&bb.pop()==="output NONE ;"&&bb.length>0&&m+bb.length<=LIMIT.rows&&pos(co[1])===m+bb.length);
  const end=m+bb.length,last=new Map(),program=[],drop=new Map();let tokens=0,work=0,live=0,peak=0,peakRows=0,maxBits=0,ops=0;
  const use=(x,id)=>{if(x!==null){let r=pos(x);assert(r<id);last.set(r,id)}};
  for(let j=0;j<bb.length;j++){let id=m+j+1,l=bb[j];assert(/^pol [1-9]\d*(?: (?:[1-9]\d*|[+*d]))* ;$/.test(l));let ts=l.slice(4,-2).split(" "),st=[];tokens+=ts.length;assert(tokens<=LIMIT.tokens);
   for(let x of ts){if(/^\d+$/.test(x)){assert(x.length<=128);st.push(x);continue}assert(st.length>=2);let b=st.pop(),a=st.pop();use(a,id);if(x==="+")use(b,id);else{assert(b!==null);integer(b)}st.push(null)}
   assert(st.length===1);use(st[0],id);program.push(ts)
  }
  last.set(end,end+1);for(let [id,j] of last){if(!drop.has(j))drop.set(j,[]);drop.get(j).push(id)}
  const store=new Map(),bit=x=>(x<0n?-x:x).toString(2).length;
  function inspect(row){let [v,k]=row;assert(v.size<=LIMIT.support);let s=bit(k);maxBits=Math.max(maxBits,s);assert(s<=LIMIT.bits);work+=v.size+1;assert(work<=LIMIT.work);for(let a of v.values()){let b=bit(a);assert(b<=LIMIT.bits);maxBits=Math.max(maxBits,b);s+=b}return s}
  function put(id,row,sz){if(retain||last.has(id)){assert(live+sz<=LIMIT.live);store.set(id,[row,sz]);live+=sz;peak=Math.max(peak,live);peakRows=Math.max(peakRows,store.size)}}
  function get(x){if(typeof x!=="string")return x;let z=store.get(pos(x));assert(z);return z[0]}
  for(let j=0;j<m;j++){let f=aa[j].match(/^((?:[+-]\d+ x[1-9]\d* )+)>= (-?\d+) ;$/);assert(f);let ts=f[1].trim().split(" "),v=new Map(),old=0;assert(ts.length/2<=LIMIT.support);for(let i=0;i<ts.length;i+=2){let x=pos(ts[i+1].slice(1)),a=integer(ts[i]);assert(x>old&&x<=n&&a!==0n);old=x;v.set(x,a)}let r=[v,integer(f[2])];put(j+1,r,inspect(r))}
  for(let j=0;j<program.length;j++){let id=m+j+1,st=[];for(let x of program[j]){if(/^\d+$/.test(x)){st.push(x);continue}let b=st.pop(),a=get(st.pop()),v=new Map(a[0]),k=a[1];ops++;work+=v.size+1;assert(work<=LIMIT.work);
   if(x==="+"){let d=get(b);work+=d[0].size+1;assert(work<=LIMIT.work);k+=d[1];for(let [i,w] of d[0]){let z=(v.get(i)||0n)+w;if(z)v.set(i,z);else v.delete(i)}}
   else {let d=integer(b);assert(d>0n);if(x==="*"){for(let [i,w] of v)v.set(i,w*d);k*=d}else{assert(x==="d");for(let [i,w] of v){assert(w%d===0n);v.set(i,w/d)}k=k>=0n?(k+d-1n)/d:k/d}}
   let r=[v,k];inspect(r);st.push(r)
  }let row=get(st[0]);put(id,row,inspect(row));if(!retain)for(let r of drop.get(id)||[]){let z=store.get(r);assert(z);live-=z[1];store.delete(r)}}
  let z=store.get(end);assert(z&&z[0][0].size===0&&z[0][1]>0n);return {peakStoredBits:peak,peakStoredRows:peakRows,maxCoefficientBits:maxBits,work,ops,tokens}
 }catch{return null}
}

function makeEndpoint(src){
 const T=Function("module",src[0]+"\nreturn make;")(undefined)(src.slice(1)),N="NO_JUDGMENT",is=Number.isSafeInteger;
 function inspectWire(m,s,retain=false){
  try{let a=T.model(m);if(typeof s!=="string"||s.length>2000000)return null;let p=JSON.parse(s);if(JSON.stringify(p)!==s||!Array.isArray(p)||p.length!==5||p[0]!==T.tagP||typeof p[1]!=="string"||p[1].length>16000||!Array.isArray(p[2])||p[2].length<1||p[2].length>2048||typeof p[3]!=="string"||typeof p[4]!=="string")return null;
   for(let z of p[2]){if(!Array.isArray(z)||z.length!==4||!z.slice(0,3).every(is)||!Array.isArray(z[3]))return null;let r=z[3];if(!(r[0]==="term"&&r.length===1||r[0]==="leaf"&&r.length===3&&is(r[1])&&is(r[2])||r[0]==="split"&&r.length===2&&Array.isArray(r[1])&&r[1].length<=10&&r[1].every(x=>Array.isArray(x)&&x.length===2&&x.every(is))))return null}
   // Binder is still a pinned, unformalized dependency. Exact input bytes required.
   let f=T.P.bind(...a,{scope:p[1],nodes:p[2]});if(!f||f.opb!==p[3])return null;
   return checkBounded(p[3],p[4],retain)
  }catch{return null}
 }
 return {T,inspectWire,receive:(m,s)=>inspectWire(m,s)?"INFEASIBLE_CHECKED":N}
}

function run(src){
 const start=Date.now(),A=(v,m)=>{if(!v)throw Error(m)},E=makeEndpoint(src),{T}=E,{P,R,mw,pw}=T,N="NO_JUDGMENT";
 let stats={contracts:0,positive:0,negative:0,sourceProofs:0,mutations:0,legacyMs:0,boundedMs:0,retainedBitsSum:0,liveBitsSum:0,retainedRowsSum:0,liveRowsSum:0};
 let fixture;
 function packet(a){let o=P.oracle(...a.slice(0,4)),s=P.slice(...a,o,true),f=P.bind(...a,s.packet);A(f,"bind");s.packet.opb=f.opb;s.packet.pbp=P.compile(f,s.wit,a[2]);return s.packet}
 for(let m=0;m<64;m++)for(let q=1;q<7;q++)for(let t=0;t<2;t++)for(let b of [0,2,5]){
  let a=[Array.from({length:3},(_,i)=>[(m>>(2*i))&1,(m>>(2*i+1))&1]),Array.from({length:3},(_,i)=>(q>>i)&1),[2,3],t,b],w=mw(a);stats.contracts++;
  if(R.reference(...a).truth){stats.positive++;continue}stats.negative++;let p=packet(a),s=pw(p);fixture ||= [a,p];
  let time=Date.now();A(T.pb(w,s)==="INFEASIBLE_CHECKED","legacy");stats.legacyMs+=Date.now()-time;time=Date.now();let x=E.inspectWire(w,s);stats.boundedMs+=Date.now()-time;let y=E.inspectWire(w,s,true);A(x&&y&&x.work===y.work&&x.peakStoredBits<=y.peakStoredBits,"liveness");
  stats.sourceProofs++;stats.retainedBitsSum+=y.peakStoredBits;stats.liveBitsSum+=x.peakStoredBits;stats.retainedRowsSum+=y.peakStoredRows;stats.liveRowsSum+=x.peakStoredRows;
  let swap=mw([a[0],a[1].map(z=>1-z),...a.slice(2)]);A(E.receive(swap,s)===N,"source swap");stats.mutations++;
  if(b===2){let z=JSON.parse(s);z[4]=z[4].replace(/conclusion UNSAT : (\d+)/,(_,n)=>`conclusion UNSAT : ${+n-1}`);A(E.receive(w,JSON.stringify(z))===N,"conclusion");stats.mutations++}
 }
 // Appended valid but irrelevant doubling chain: all steps are checked, not just the final cone.
 let [a,p]=fixture,w=mw(a);let lines=p.pbp.trimEnd().split("\n"),f=Number(lines[1].match(/\d+/)[0]),old=Number(lines.at(-2).match(/\d+/)[0]);
 function pad(k,bad=false){let l=lines.slice(0,-3),prev=1,id=old;for(let i=0;i<k;i++){l.push(`pol ${bad&&i===0?old+100000:prev} ${prev} + ;`);prev=++id}l.push(`pol ${old} ;`);return {...p,pbp:[...l,"output NONE ;",`conclusion UNSAT : ${id+1} ;`,"end pseudo-Boolean proof ;",""].join("\n")}}
 let chains=[];for(let k of [8,32,128,256,510]){let s=pw(pad(k)),x=E.inspectWire(w,s),y=E.inspectWire(w,s,true);A(x&&y&&T.pb(w,s)==="INFEASIBLE_CHECKED","chain");chains.push({k,live:x.peakStoredBits,retained:y.peakStoredBits,maxBits:x.maxCoefficientBits,liveRows:x.peakStoredRows,retainedRows:y.peakStoredRows})}
 let oversized=pw(pad(600)),bad=pw(pad(8,true));A(T.pb(w,oversized)==="INFEASIBLE_CHECKED"&&E.receive(w,oversized)===N,"growth cap");A(E.receive(w,bad)===N,"unused invalid step");
 A(E.receive(w,pw(p)+" ")===N&&E.receive(a,pw(p))===N,"wire");
 // Direct arithmetic test: exact signed division rounds a negative RHS toward +infinity.
 let op="* #variable= 1 #constraint= 2\n-2 x1 >= -1 ;\n+1 x1 >= 1 ;\n",proof="pseudo-Boolean proof version 3.0\nf 2 ;\npol 1 2 d ;\npol 3 2 + ;\noutput NONE ;\nconclusion UNSAT : 4 ;\nend pseudo-Boolean proof ;\n";A(checkBounded(op,proof),"signed division");A(!checkBounded(op,proof.replace("1 2 d","1 3 d")),"inexact division");
 return {status:"ANALYTIC_LIVENESS_PLUS_FINITE_NOT_FORMAL",stats,chains,controls:{legacyAccepts600Doublings:true,boundedRejects600Doublings:true,unusedInvalidRejected:true,wireRejected:2,signedDivisionPassed:true,inexactDivisionRejected:true},elapsedMs:Date.now()-start}
}
if(typeof module!=="undefined"){module.exports={checkBounded,makeEndpoint,run};if(require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");const names=["check_nx01_typed_wire_boundary.js","check_nx01_oracle_free_budget_refinement.js","check_nx01_guarded_pb_composition.js"],hashes=["2069447e7d3e20f69415e7f9187ab361129cbe69","115b65c8119e1960fd28a729684f76375d87f0da","294d3427c443a75b6404675367dd08b1bdfa9996"];const src=names.map((n,i)=>{let b=fs.readFileSync(path.join(__dirname,n));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==hashes[i])throw Error("pinned parent");return b.toString("utf8")});console.log(JSON.stringify(run(src),null,2));}}

/* Actual output:
{
  "status": "ANALYTIC_LIVENESS_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "contracts": 2304,
    "positive": 336,
    "negative": 1968,
    "sourceProofs": 1968,
    "mutations": 2640,
    "legacyMs": 174,
    "boundedMs": 271,
    "retainedBitsSum": 67952,
    "liveBitsSum": 24160,
    "retainedRowsSum": 23656,
    "liveRowsSum": 9192
  },
  "chains": [
    {
      "k": 8,
      "live": 18,
      "retained": 85,
      "maxBits": 9,
      "liveRows": 4,
      "retainedRows": 21
    },
    {
      "k": 32,
      "live": 66,
      "retained": 625,
      "maxBits": 33,
      "liveRows": 4,
      "retainedRows": 45
    },
    {
      "k": 128,
      "live": 258,
      "retained": 8545,
      "maxBits": 129,
      "liveRows": 4,
      "retainedRows": 141
    },
    {
      "k": 256,
      "live": 514,
      "retained": 33441,
      "maxBits": 257,
      "liveRows": 4,
      "retainedRows": 269
    },
    {
      "k": 510,
      "live": 1022,
      "retained": 131358,
      "maxBits": 511,
      "liveRows": 4,
      "retainedRows": 523
    }
  ],
  "controls": {
    "legacyAccepts600Doublings": true,
    "boundedRejects600Doublings": true,
    "unusedInvalidRejected": true,
    "wireRejected": 2,
    "signedDivisionPassed": true,
    "inexactDivisionRejected": true
  },
  "elapsedMs": 1072
}
*/
