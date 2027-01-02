/*
Ξ-NEXUS NX-01/P3: LRAT export and independent source binding, 2026-12-04.
Parent 76f7b4054d9aea56aec398909178f5631f9cc749; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Main tree, 13 open PR summaries, branch tree, prior RESOLUTION BRIDGE,
research program pp.8-11 and dated REDTEAM gate summary read.
Original comprehensive evidence and OMEGA-006 translator/packet not recovered.
G0 OPEN / G1 LOCKED / NX-01 PARTIAL. No live agents or actual Corsa.

Analytic lemma (standard resolution/RUP transfer):
For any checked ordinary resolution C=(A minus p) union (B minus not p),
negate all literals of C. Parent A then propagates p, parent B conflicts.
For weakening C superset A, negating C immediately conflicts with A.
Thus each non-tautological resolution/weakening step has a positive-hint
LRAT line with at most two antecedents (one for weakening). Preload all
conservative fresh XOR definitions and selected external row units as
DIMACS premises, renumber the original clause IDs, then export all derived
steps. Gate definitions depend only on earlier variables, not proof clauses;
hoisting them does not assume derived conclusions. Every satisfying source
assignment has a unique extension to these gates and satisfies every selected
row unit. Therefore UNSAT of this CNF implies UNSAT of the source, regardless
of whether all source equations were selected. This is an analytic compiler
soundness argument, not a machine-formal proof. A standard proof alone
certifies only its DIMACS input; the external source-to-CNF binding is essential.
A valid unrelated contradictory CNF+LRAT packet must not certify a SAT source.

Independent receiver reconstructs DIMACS from external source and ledger;
a separate generic textual positive-hint LRAT (RUP-only) checker implements
unit propagation, not the producer's resolution rules. No RAT, deletion,
binary format, general LRAT parser, authentication or hardened wire claims.
Standard references: Cruz-Filipe et al., Efficient Certified RAT Verification
https://arxiv.org/abs/1612.02353 ; cake_lpr https://github.com/tanyongkiam/cake_lpr .
Classical proof format/translation; no academic priority claim.
A genuinely certified checker was investigated: public assembly/source
retrievable via connector, but no installed executable or local DNS/download
path to build it in this run. NO cake_lpr/ACL2/Coq/Lean execution. The independent
JS check does NOT meet the certified-kernel gate. No formal G0 promotion.
NEXT: run exported DIMACS/LRAT through pinned actual cake_lpr in authorized
environment; separately formalize source-to-CNF encoding soundness and recover
historical OMEGA-006 provenance. Freeze prior regressions. No auto-merge,
P05/X10 changes or private source upload.
Costs: single-run integer-ms, near zero unresolved. Serialized ASCII lengths
not RAM. Discovery, peak RAM, energy, physical acquisition, dependency
authentication, production integration, file IO and equal-assurance
classical proof-logger costs NOT MEASURED. No speedup claim.
Actual V8 execution summary:
{
  "status": "LRAT_RUP_SUBSET_PASS_NOT_CERTIFIED_KERNEL",
  "counts": {
    "distinctScopes": 85,
    "negative": 45,
    "positive": 40,
    "lratAccepted": 45,
    "proofLines": 81234,
    "hints": 162246,
    "extensionAssignments": 5866,
    "mutationRejections": 270,
    "rawUnrelatedAcceptances": 45
  },
  "panels": [
    {
      "label": "cycle unsat",
      "n": 3,
      "rows": 3,
      "witnessRows": 3,
      "oldPacketAscii": 2916,
      "cnfAscii": 624,
      "lratAscii": 4114,
      "ledgerAscii": 227,
      "baseClauses": 60,
      "proofLines": 164,
      "hints": 326,
      "maxHints": 2,
      "producerMs": 4,
      "exportMs": 2,
      "verifyMs": 2
    },
    {
      "label": "cycle unsat",
      "n": 8,
      "rows": 8,
      "witnessRows": 8,
      "oldPacketAscii": 33086,
      "cnfAscii": 7568,
      "lratAscii": 51762,
      "ledgerAscii": 2380,
      "baseClauses": 621,
      "proofLines": 1715,
      "hints": 3422,
      "maxHints": 2,
      "producerMs": 18,
      "exportMs": 8,
      "verifyMs": 16
    },
    {
      "label": "cycle unsat",
      "n": 8,
      "rows": 8,
      "witnessRows": 8,
      "oldPacketAscii": 33859,
      "cnfAscii": 7680,
      "lratAscii": 53042,
      "ledgerAscii": 2413,
      "baseClauses": 629,
      "proofLines": 1756,
      "hints": 3504,
      "maxHints": 2,
      "producerMs": 17,
      "exportMs": 8,
      "verifyMs": 20
    },
    {
      "label": "constant contradiction",
      "n": 1,
      "rows": 1,
      "witnessRows": 1,
      "oldPacketAscii": 208,
      "cnfAscii": 19,
      "lratAscii": 10,
      "ledgerAscii": 12,
      "baseClauses": 2,
      "proofLines": 1,
      "hints": 2,
      "maxHints": 2,
      "producerMs": 0,
      "exportMs": 0,
      "verifyMs": 0
    },
    {
      "label": "affine regression",
      "n": 5,
      "rows": 6,
      "witnessRows": 6,
      "oldPacketAscii": 41020,
      "cnfAscii": 9451,
      "lratAscii": 64598,
      "ledgerAscii": 2916,
      "baseClauses": 763,
      "proofLines": 2099,
      "hints": 4192,
      "maxHints": 2,
      "producerMs": 23,
      "exportMs": 8,
      "verifyMs": 18
    },
    {
      "label": "affine regression",
      "n": 7,
      "rows": 8,
      "witnessRows": 8,
      "oldPacketAscii": 125175,
      "cnfAscii": 29818,
      "lratAscii": 201319,
      "ledgerAscii": 8985,
      "baseClauses": 2273,
      "proofLines": 6169,
      "hints": 12330,
      "maxHints": 2,
      "producerMs": 62,
      "exportMs": 27,
      "verifyMs": 58
    },
    {
      "label": "affine regression",
      "n": 9,
      "rows": 10,
      "witnessRows": 10,
      "oldPacketAscii": 292274,
      "cnfAscii": 69378,
      "lratAscii": 475870,
      "ledgerAscii": 20641,
      "baseClauses": 5047,
      "proofLines": 13531,
      "hints": 27052,
      "maxHints": 2,
      "producerMs": 128,
      "exportMs": 52,
      "verifyMs": 132
    },
    {
      "label": "affine regression",
      "n": 11,
      "rows": 12,
      "witnessRows": 12,
      "oldPacketAscii": 572971,
      "cnfAscii": 143921,
      "lratAscii": 938348,
      "ledgerAscii": 42076,
      "baseClauses": 9469,
      "proofLines": 25145,
      "hints": 50278,
      "maxHints": 2,
      "producerMs": 321,
      "exportMs": 105,
      "verifyMs": 249
    }
  ],
  "seed": 4192604,
  "limitations": "Independent text checker in JS, not formally verified or actual cake_lpr. Timings single runs integer ms; no equal-assurance comparative claim. New cycle fixtures synthetic; affine family regression. No old 183 corpus rerun."
}
*/

function run(bridgeSource){
 const fail=m=>{throw Error(m)}, req=(x,m)=>{if(!x)fail(m)};
 const sorted=a=>[...new Set(a)].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);
 const kit=new Function(bridgeSource.replace("let counts={models:","return {scope,witness,literal,produce,verify};\n let counts={models:").replace("console.log(JSON.stringify(research(),null,2));","return research();"))();
 // Independently reconstruct the external CNF from a conservative extension ledger.
 function compile(s,ledger){
  req(s.profile==="GF2_LINEAR_NONDEFINABILITY_V1"&&s.goal==="NO_SOLUTION"&&Number.isInteger(s.n)&&s.n>=1&&s.n<=20&&Array.isArray(s.rows)&&s.rows.length<=256,"scope");
  for(const row of s.rows)req(Array.isArray(row)&&row.length===2&&Number.isInteger(row[0])&&row[0]>=0&&row[0]<2**s.n&&[0,1].includes(row[1]),"row");
  const zero=s.n+1, clauses=[[-zero]], gates=new Map();let last=zero;
  const known=v=>Number.isInteger(v)&&v>0&&v<=last;
  for(const rec of ledger){
   if(rec[0]==="g"){
    const [,a,b,z]=rec;
    req(rec.length===4&&known(a)&&known(b)&&a!==b&&a!==zero&&b!==zero&&z===last+1,"fresh definition");
    // Enumerate forbidden truth assignments, independently of bridge clause generator.
    for(let A=0;A<2;A++)for(let B=0;B<2;B++)for(let Z=0;Z<2;Z++)
     if((A+B)%2!==Z)clauses.push([A?-a:a,B?-b:b,Z?-z:z]);
    gates.set(z,[a,b]);last=z;
   }else if(rec[0]==="a"){
    const [,i,path]=rec;req(rec.length===3&&Number.isInteger(i)&&i>=0&&i<s.rows.length&&Array.isArray(path),"source index");
    const [mask,rhs]=s.rows[i];let cur=zero,j=0;
    for(let v=1;v<=s.n;v++)if((mask>>>(v-1))&1){
     const out=path[j++];req(known(out),"unknown row wire");
     if(cur===v)req(out===zero,"cancel");
     else if(cur===zero)req(out===v,"zero identity");
     else {const d=gates.get(out);req(d&&d.includes(cur)&&d.includes(v),"wrong row wire")}
     cur=out;
    }
    req(j===path.length,"row path length");clauses.push([rhs?cur:-cur]);
   }else fail("unrecognized ledger tag");
  }
  const cnf="p cnf "+last+" "+clauses.length+"\n"+clauses.map(c=>sorted(c).concat(0).join(" ")).join("\n")+"\n";
  return {cnf,clauses,last};
 }
 function exportLRAT(s,p){
  req(JSON.stringify(s)===JSON.stringify(p.scope),"external mismatch");
  const ledger=p.steps.filter(t=>t[0]==="g"||t[0]==="a");
  const base=compile(s,ledger);
  const local=[{c:base.clauses[0],id:1}], lines=[];let b=1,next=base.clauses.length+1, maxHints=0;
  for(const st of p.steps){
   const [tag,a,d,v]=st;
   if(tag==="g"||tag==="a"){
    for(let k=0;k<(tag==="g"?4:1);k++){local.push({c:base.clauses[b],id:b+1});b++}
   }else{
    let c,h;
    if(tag==="r"){const A=local[a],B=local[d];req(A.c.includes(v)&&B.c.includes(-v),"pivot");c=sorted(A.c.filter(x=>x!==v).concat(B.c.filter(x=>x!==-v)));h=[A.id,B.id]}
    else if(tag==="w"){c=sorted(d);h=[local[a].id]}
    else fail("unknown proof tag");
    req(!c.some(x=>c.includes(-x)),"tautology");
    const id=next++;lines.push([id,...c,0,...h,0].join(" "));local.push({c,id});maxHints=Math.max(maxHints,h.length);
   }
  }
  req(b===base.clauses.length&&local[p.end]&&local[p.end].c.length===0,"missing empty");
  // The existing generator ends at its empty clause. Reject unexpected trailing material.
  req(local[p.end].id===next-1,"unexpected final position");
  return {ledger,cnf:base.cnf,lrat:lines.join("\n")+"\n",maxHints,baseClauses:b,proofLines:lines.length};
 }
 // Independent textual checker for positive-hint LRAT (RUP-only subset).
 // No producer calls, XOR semantics, resolution or weakening tags in this checker.
 function rupCheck(cnf,lrat){
  try{
   const ints=s=>s.trim().split(/\s+/).map(x=>{req(/^-?\d+$/.test(x),"token");const v=Number(x);req(Number.isSafeInteger(v),"integer");return v});
   const C=cnf.trim().split(/\r?\n/),hdr=C.shift().trim().split(/\s+/);
   req(hdr.length===4&&hdr[0]==="p"&&hdr[1]==="cnf","header");
   const n=Number(hdr[2]),m=Number(hdr[3]);req(Number.isSafeInteger(n)&&n>=1&&Number.isSafeInteger(m)&&m===C.length,"counts");
   const db=new Map(),valid=c=>c.every(x=>x!==0&&Math.abs(x)<=n)&&new Set(c).size===c.length&&!c.some(x=>c.includes(-x));
   C.forEach((l,i)=>{const c=ints(l);req(c.pop()===0&&valid(c),"input clause");db.set(i+1,c)});
   let last=m,empty=false,steps=0,hints=0;
   for(const l of lrat.trim().split(/\r?\n/)){
    req(!empty,"trailing proof");const a=ints(l),id=a.shift(),sep=a.indexOf(0);
    req(id>last&&sep>=0&&a[a.length-1]===0,"proof syntax");
    const c=a.slice(0,sep),hs=a.slice(sep+1,-1);req(valid(c)&&hs.length>0,"clause/hints");
    const env=new Map(c.map(x=>[Math.abs(x),x<0]));let conflict=false;
    for(let i=0;i<hs.length;i++){
     const h=hs[i];req(h>0&&db.has(h)&&!conflict,"hint");
     const row=db.get(h);let free=[];
     for(const x of row){if(!env.has(Math.abs(x)))free.push(x);else req(env.get(Math.abs(x))!==(x>0),"satisfied hint")}
     if(free.length===0){conflict=true;req(i===hs.length-1,"unused hints")}
     else {req(free.length===1,"not unit");const x=free[0];env.set(Math.abs(x),x>0)}
    }
    req(conflict,"no contradiction");db.set(id,c);last=id;steps++;hints+=hs.length;empty=c.length===0;
   }
   req(empty,"no empty clause");return {steps,hints};
  }catch{return null}
 }
 function boundCheck(s,p){try{if(compile(s,p.ledger).cnf!==p.cnf)return null;return rupCheck(p.cnf,p.lrat)}catch{return null}}
 // Independently check conservative extensions on every original assignment of small scopes:
 // a satisfying original assignment must satisfy the exported premise CNF after gate evaluation.
 function extensionCheck(s,p){
  const rows=compile(s,p.ledger).clauses;let checks=0;
  for(let x=0;x<2**s.n;x++){
   const env=Array.from({length:s.n+2},(_,i)=>i>=1&&i<=s.n?(x>>>(i-1))&1:0);
   let ok=true;
   for(const [mask,rhs] of s.rows){let a=mask&x,b=0;while(a){a&=a-1;b^=1}if(b!==rhs){ok=false;break}}
   for(const [tag,a,b,z] of p.ledger)if(tag==="g")env[z]=env[a]^env[b];
   // Every gate and every selected row's unit must agree with direct parity of that row.
   let k=1;req(env[s.n+1]===0,"zero");
   for(const [tag,a,b,z] of p.ledger){
    if(tag==="g"){for(let t=0;t<4;t++)req(rows[k++].some(l=>env[Math.abs(l)]===Number(l>0)),"bad extension")}
    else{let v=s.rows[a][0]&x,par=0;while(v){v&=v-1;par^=1}req(rows[k++].some(l=>env[Math.abs(l)]===Number(l>0))===(par===s.rows[a][1]),"row parity")}
   }
   if(ok)req(rows.every(c=>c.some(l=>env[Math.abs(l)]===Number(l>0))),"lost model");
   checks++;
  }return checks;
 }
 const counts={distinctScopes:0,negative:0,positive:0,lratAccepted:0,proofLines:0,hints:0,extensionAssignments:0,mutationRejections:0,rawUnrelatedAcceptances:0};
 const seen=new Set(),panels=[],examples=[];
 function test(s,label,keep=false){
  const key=JSON.stringify(s);if(seen.has(key))return;seen.add(key);counts.distinctScopes++;
  const ws=kit.witness(s),oracle=kit.literal(s);req((ws===null)===(oracle!==null),"literal mismatch");
  if(!ws){counts.positive++;return}
  counts.negative++;const start=Date.now(),p=kit.produce(s,ws),producerMs=Date.now()-start;
  req(kit.verify(s,p),"legacy proof rejected");
  let t=Date.now(),ex=exportLRAT(s,p),exportMs=Date.now()-t;
  t=Date.now();const check=boundCheck(s,ex),verifyMs=Date.now()-t;req(check,"LRAT rejected");
  counts.lratAccepted++;counts.proofLines+=check.steps;counts.hints+=check.hints;counts.extensionAssignments+=extensionCheck(s,ex);
  const bad=[];
  bad.push({...ex,lrat:ex.lrat.trim().split("\n").slice(0,-1).join("\n")+"\n"});
  let lines=ex.lrat.trim().split("\n"),parts=lines[lines.length-1].split(" ");parts[parts.length-2]="999999999";lines[lines.length-1]=parts.join(" ");bad.push({...ex,lrat:lines.join("\n")+"\n"});
  bad.push({...ex,cnf:ex.cnf.replace(/^-([0-9]+) 0$/m,"$1 0")});
  const ledger=JSON.parse(JSON.stringify(ex.ledger));const a=ledger.find(r=>r[0]==="a");a[1]=s.rows.length;bad.push({...ex,ledger});
  for(const z of bad){req(!boundCheck(s,z),"mutation accepted");counts.mutationRejections++}
  const sat=kit.scope(s.n,s.rows.map(([m,b])=>[m,0]));req(kit.literal(sat)!==null,"sat control");
  req(!boundCheck(sat,ex),"stale proof accepted");counts.mutationRejections++;
  const fake={...ex,cnf:"p cnf 1 2\n1 0\n-1 0\n",lrat:"3 0 1 2 0\n"};
  req(rupCheck(fake.cnf,fake.lrat),"raw unrelated CNF should verify");counts.rawUnrelatedAcceptances++;
  req(!boundCheck(sat,fake),"unrelated proof bound to SAT scope");counts.mutationRejections++;
  if(keep){panels.push({label,n:s.n,rows:s.rows.length,witnessRows:ws.length,oldPacketAscii:JSON.stringify(p).length,cnfAscii:ex.cnf.length,lratAscii:ex.lrat.length,ledgerAscii:JSON.stringify(ex.ledger).length,baseClauses:ex.baseClauses,proofLines:check.steps,hints:check.hints,maxHints:ex.maxHints,producerMs,exportMs,verifyMs});if(examples.length===0)examples.push({scope:s,ledger:ex.ledger,cnf:ex.cnf,lrat:ex.lrat})}
 }
 // New fixed-seed graph-cycle fixtures: planted parity constraints with/without one flipped edge.
 let seed=4192604;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let i=0;i<40;i++){
  const n=3+i%6,perm=Array.from({length:n},(_,j)=>j);
  for(let j=n-1;j>0;j--){let k=(rng()>>>8)%(j+1);[perm[j],perm[k]]=[perm[k],perm[j]]}
  const x=(rng()>>>9)%2**n;
  const rows=perm.map((v,j)=>{let u=perm[(j+1)%n];return [(1<<v)|(1<<u),((x>>v)^(x>>u))&1]});
  test(kit.scope(n,rows),"cycle sat");
  const bad=rows.map((r,j)=>[r[0],r[1]^Number(j===i%n)]);test(kit.scope(n,bad),"cycle unsat",i===0||i===5||i===11);
 }
 // New affine circuits, including explicit empty support contradiction.
 test(kit.scope(1,[[0,1]]),"constant contradiction",true);
 for(const n of [4,6,8,10]){
  const rows=[[1<<n,1],...Array.from({length:n},(_,i)=>[(1<<n)|(1<<i),0]),[(1<<(n+1))-1,0]];
  // Reorder previous family instances (regression, not a new mathematical discovery).
  test(kit.scope(n+1,rows.reverse()),"affine regression",true);
 }
 return {status:"LRAT_RUP_SUBSET_PASS_NOT_CERTIFIED_KERNEL",counts,panels,example:examples[0],seed:4192604,limitations:"Independent text checker in JS, not formally verified or actual cake_lpr. Timings single runs integer ms; no equal-assurance comparative claim. New cycle fixtures synthetic; affine family regression. No old 183 corpus rerun."};
}

if(typeof require!=="undefined"&&require.main===module){
 const fs=require("fs"),path=require("path"),crypto=require("crypto");
 const src=fs.readFileSync(path.join(__dirname,"check_nx01_resolution_bridge.js"));
 const sha=crypto.createHash("sha1").update("blob "+src.length+"\0").update(src).digest("hex");
 if(sha!=="b594021ce032780d6849d34e7208e3e1bb949764")throw Error("unexpected bridge blob "+sha);
 const result=run(src.toString("utf8"));
 if(process.argv[2]){const out=process.argv[2];fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,"example.cnf"),result.example.cnf);fs.writeFileSync(path.join(out,"example.lrat"),result.example.lrat);fs.writeFileSync(path.join(out,"scope-ledger.json"),JSON.stringify({scope:result.example.scope,ledger:result.example.ledger},null,2));}
 console.log(JSON.stringify(result,null,2));
}
