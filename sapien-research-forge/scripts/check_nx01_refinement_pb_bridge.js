/* NX-01/P3-G0 2026-12-08. Parent 8b006b528786ec3fa5a3702cce1bfdb0399adeea; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
New delta: translate actual oracle-free receipts into the prior guarded PB compiler without an exact-value oracle in the production path. Positive receipts stay constructive, not PB SAT claims. Independent reference and older exact-optimum-guided producer used ONLY for experiments. Source binder and arithmetic checker reused from parent, not independently formally verified. The negative receipt translation maps each per-action child to its legal successful partition or visible-erasure transition, and retains the exact local packing weights. The existing source binder reconstructs all premises; no trust in the producer is required for the negative judgement provided the binder and arithmetic checker are sound.

Analytic composition: for a negative receipt DAG with d nodes, ell local leaves, at most n remaining labels and N possible source states, the bound form has d+2*sum_leaf |U| Boolean variables, <=1+(d-ell)+ell*(N+3n+1) source rows (root unit, split rows, at most N-1 cover rows, one loss, 3|U| disjointness/nonnegativity, one budget), and d+1 cutting-plane pol lines. Each leaf proof is a nonnegative combination of its guarded inequalities divided by a positive integer, deriving -W>=0. Each split adds the certified losing child inequalities to -W+sum W_child>=0. Shared children may appear more than once with multiplicity. Final root unit gives 0>=1. If root wins, the prior one-way source lift yields a satisfying valuation: each winning leaf follows its own winning strategy with first t separating attempts erased; each losing leaf chooses zero private bits. Hence UNSAT implies root cannot win. The implication is not equivalence; SAT alone does not prove a winning strategy. Row and line bounds do not bound total literals/bit complexity by d alone; d may be exponential. This is a composition of previously derived rules, not a novelty priority or new complexity result.

Primary literature: Koops et al. CP 2025 https://doi.org/10.4230/LIPIcs.CP.2025.21 ; https://veripb.org/ . External CakePB/VeriPB not available; candidate OPB/PBP syntax checked with parent's restricted exact BigInt parser only. No Lean/Coq, OMEGA-006 original unavailable, no actual Olivia/Corsa invocation. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. Model discovery, peak RAM, energy, dependency validation, strongest equal-assurance costs NOT MEASURED. Timings are single V8 runs and include no disk I/O, hashing or external verification. Source model cases are explicit deterministic nondestructive one-shot observations with positive integer paid costs and visible bounded adversarial erasures; tested up to 16 states, 6 labels. Distinct full scopes deduplicated; no held-out real-world workload. NEXT: actual externally verified CakePB on these exact bytes and formal source lift; stop adding local optimizations until G0 evidence advances. No merge.
Run with Node: node check_nx01_refinement_pb_bridge.js (parent scripts must be exact pinned Git blobs).
*/

function integrate(sources) {
 const assert=(b,m)=>{if(!b)throw Error(m)},sum=a=>a.reduce((s,x)=>s+x,0),clone=x=>JSON.parse(JSON.stringify(x));
 function exports(src,keys){
   const cut=src.indexOf("for(let m=0;m<256;m++)");
   assert(src.startsWith("function research(){")&&cut>0,"parent layout");
   return Function(src.slice(0,cut)+"return {"+keys+"};\n}\nreturn research();")();
 }
 const R=exports(sources[0],"producer,receive,reference");
 const P=exports(sources[1],"bind,compile,check,oracle,slice,receive,scope");
 // A negative source receipt -> source-bound guarded PB packet. No reference call.
 function translate(X,q,c,t,b,p){
   assert(p.truth===false&&p.scope===JSON.stringify([X,q,c,t,b]),"scope/truth");
   const nodes=[],wit=new Map(),seen=new Map();
   for(const [s,r] of p.nodes){
     const [B,U,e]=s,J=c.map((_,i)=>i).filter(i=>U&(1<<i));
     const D=(a,y)=>J.filter(i=>X[a][i]!==X[y][i]);
     let rec;
     if(r[0]==="lose"){
       rec=["split",r[1].map(([i,k])=>{
         const z=seen.get(k);assert(z,"child order");
         assert(z[1]===(U^(1<<i)),"child labels");
         if(z[2]===e-1){assert(z[0]===B&&e>0,"erasure");return [i,0]}
         assert(z[2]===e,"loss budget");return [i,z[0]];
       })];
     }else{
       const [kind,a,y,weights]=r,H=D(a,y);
       assert(["dead","bound"].includes(kind),"negative rule");
       rec=["leaf",a,y];
       const w=q.map(()=>0),g=c.map(()=>0);
       if(kind==="dead"){assert(H.length<=e,"dead");wit.set(nodes.length+1,{a,y,w,dead:true,alpha:1,beta:e?1:0,g})}
       else{
         assert(H.length>e&&Array.isArray(weights),"bound");
         const residual=c.slice(),used=new Set();
         for(const [z,v] of weights){
           assert(Number.isSafeInteger(v)&&v>0&&!used.has(z)&&(B&(1<<z))&&q[z]!==q[a],"weight");
           used.add(z);w[z]=v;for(const i of D(a,z))residual[i]-=v;
         }
         assert(J.every(i=>residual[i]>=0),"packing capacity");
         const beta=e?H.map(i=>c[i]).sort((x,y)=>x-y)[e]:0;
         for(const i of H)g[i]=Math.max(0,beta-c[i]);
         const alpha=Math.min(...H.map(i=>residual[i]+g[i]));
         const L=sum(w)+alpha+e*beta-sum(g),left=b-sum(c)+sum(J.map(i=>c[i]));
         assert(L>left,"strict lower bound");
         wit.set(nodes.length+1,{a,y,w,dead:false,alpha,beta,g,L});
       }
     }
     const key=s.join(",");assert(!seen.has(key),"duplicate");
     seen.set(key,s);nodes.push([B,U,e,rec]);
   }
   const packet={scope:P.scope(X,q,c,t,b),nodes};
   const f=P.bind(X,q,c,t,b,packet);assert(f,"source binding");
   packet.opb=f.opb;packet.pbp=P.compile(f,wit,c);
   return {packet,f};
 }
 function produce(X,q,c,t,b){
   const r=R.producer(X,q,c,t,b);
   return r.packet.truth?{r}:{r,...translate(X,q,c,t,b,r.packet)};
 }
 let seed=0x84de92b1;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 const stats={uniqueContracts:0,yes:0,no:0,proofNodes:0,pbSteps:0,localLeaves:0,interiorLeaves:0,mixed:0,rows:0,vars:0,opbBytes:0,pbpBytes:0,mutationsRejected:0,baselineNodes:0,baselineBytes:0,baselineSteps:0,producerMs:0,translateMs:0,bindMs:0,arithmeticMs:0,receiptMs:0,baselineMs:0,baselineCheckMs:0,referenceMs:0};
 const scopes=new Set(),modelSet=new Set();
 function test(X,q,c,t,b,mutate){
   let scope=JSON.stringify([X,q,c,t,b]);if(scopes.has(scope))return;scopes.add(scope);modelSet.add(JSON.stringify([X,q]));
   const start=Date.now(),r=R.producer(X,q,c,t,b);stats.producerMs+=Date.now()-start;
   let at=Date.now(),ref=R.reference(X,q,c,t,b);stats.referenceMs+=Date.now()-at;
   assert(ref.truth===r.packet.truth,"reference mismatch");
   at=Date.now();assert(R.receive(X,q,c,t,b,r.packet),"original receipt");stats.receiptMs+=Date.now()-at;
   stats.uniqueContracts++;
   if(r.packet.truth){stats.yes++;return}
   stats.no++;at=Date.now();let {packet,f}=translate(X,q,c,t,b,r.packet);stats.translateMs+=Date.now()-at;
   at=Date.now();let g=P.bind(X,q,c,t,b,packet);assert(g&&g.opb===packet.opb,"independent rebind");stats.bindMs+=Date.now()-at;
   at=Date.now();let proof=P.check(packet.opb,packet.pbp);assert(proof,"arithmetic");stats.arithmeticMs+=Date.now()-at;
   const d=packet.nodes.length,l=packet.nodes.filter(z=>z[3][0]==="leaf").length;
   assert(proof.steps===d+1,"one line per node + root");
   assert(f.V<=d+2*c.length*l,"variable bound");
   assert(f.rows.length<=1+(d-l)+l*(q.length+3*c.length+1),"row bound");
   stats.proofNodes+=d;stats.pbSteps+=proof.steps;stats.localLeaves+=l;stats.interiorLeaves+=l-(packet.nodes.at(-1)[3][0]==="leaf"?1:0);if(l&&d>l)stats.mixed++;
   stats.rows+=f.rows.length;stats.vars+=f.V;stats.opbBytes+=packet.opb.length;stats.pbpBytes+=packet.pbp.length;
   // Same compiler/binder, old exact-optimum-guided proof producer.
   at=Date.now();const oracle=P.oracle(X,q,c,t),s=P.slice(X,q,c,t,b,oracle,true),bf=P.bind(X,q,c,t,b,s.packet);assert(bf,"baseline bind");const bp=P.compile(bf,s.wit,c);stats.baselineMs+=Date.now()-at;
   at=Date.now();let bc=P.check(bf.opb,bp);assert(bc,"baseline check");stats.baselineCheckMs+=Date.now()-at;
   stats.baselineNodes+=s.packet.nodes.length;stats.baselineBytes+=bf.opb.length+bp.length;stats.baselineSteps+=bc.steps;
   if(mutate){
     const changes=[
       z=>z.scope+=" ",
       z=>z.opb=z.opb.replace(/>= (-?\d+) ;/,(_,k)=>">= "+(Number(k)+1)+" ;"),
       z=>z.pbp=z.pbp.replace(/conclusion UNSAT : (\d+)/,(_,k)=>"conclusion UNSAT : "+(Number(k)-1)),
       z=>{let n=z.nodes.find(v=>v[3][0]==="split"&&v[3][1].length);if(n)n[3][1].pop();else z.nodes.at(-1)[0]=0},
       z=>{let n=z.nodes.find(v=>v[3][0]==="leaf");if(n)n[3][2]=n[3][1];else z.nodes.at(-1)[2]=t+1}
     ];
     for(const change of changes){let z=clone(packet);change(z);assert(!P.receive(X,q,c,t,b,z),"mutant accepted");stats.mutationsRejected++}
   }
   return {nodes:d,leaves:l,opb:packet.opb.length,pbp:packet.pbp.length};
 }
 for(let m=0;m<256;m++){
   const X=Array.from({length:4},(_,j)=>[(m>>(2*j))&1,(m>>(2*j+1))&1]);
   for(let t=0;t<=1;t++)for(let b=0;b<=3;b++)test(X,[0,0,1,1],[1,2],t,b,b===1);
 }
 for(let k=0;k<120;k++){
   const n=3+rnd(4),N=4+rnd(5),X=Array.from({length:N},()=>Array.from({length:n},()=>rnd(3))),q=Array.from({length:N},()=>rnd(2)),c=Array.from({length:n},()=>1+rnd(4));
   for(let t=0;t<=2;t++)for(let b of new Set([0,Math.floor(sum(c)/2),sum(c)]))test(X,q,c,t,b,true);
 }
 const X=Array.from({length:16},(_,j)=>Array.from({length:4},(_,i)=>(j>>i)&1)),q=X.map(([a,b,c,d])=>(a&b)|(c&d));
 const strict=test(X,q,[1,1,1,1],0,3,true);assert(strict&&strict.leaves>0&&strict.leaves<strict.nodes,"mixed");
 test(X,q,[1,1,1,1],0,4,true);
 // Positive root: cannot translate a positive receipt into a negative proof.
 const win=produce([[0,0],[1,0]],[0,1],[1,1],0,1);assert(win.r.packet.truth&&!win.packet,"positive control");
 let rejected=false;try{translate([[0,0],[1,0]],[0,1],[1,1],0,1,win.r.packet)}catch{rejected=true}assert(rejected,"wrong polarity");stats.mutationsRejected++;
 return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",stats,uniqueModels:modelSet.size,strict,positiveControl:true};
}

const fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path");
const names=["check_nx01_oracle_free_budget_refinement.js","check_nx01_guarded_pb_composition.js"],hashes=["115b65c8119e1960fd28a729684f76375d87f0da","294d3427c443a75b6404675367dd08b1bdfa9996"];
const sources=names.map((name,i)=>{const bytes=fs.readFileSync(path.join(__dirname,name));const id=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");if(id!==hashes[i])throw Error("pinned blob mismatch: "+name);return bytes.toString("utf8")});
const start=Date.now(),result=integrate(sources);result.elapsedMs=Date.now()-start;console.log(JSON.stringify(result,null,2));
/* Actual V8 execution of integrate on connector-read pinned blobs (Node file loader not executed in this run):
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "uniqueContracts": 3130,
    "yes": 514,
    "no": 2616,
    "proofNodes": 2784,
    "pbSteps": 5400,
    "localLeaves": 2741,
    "interiorLeaves": 146,
    "mixed": 21,
    "rows": 34859,
    "vars": 17280,
    "opbBytes": 733929,
    "pbpBytes": 383488,
    "mutationsRejected": 6141,
    "baselineNodes": 2786,
    "baselineBytes": 1111235,
    "baselineSteps": 5402,
    "producerMs": 255,
    "translateMs": 297,
    "bindMs": 217,
    "arithmeticMs": 167,
    "receiptMs": 86,
    "baselineMs": 2436,
    "baselineCheckMs": 161,
    "referenceMs": 181
  },
  "uniqueModels": 377,
  "strict": {
    "nodes": 21,
    "leaves": 12,
    "opb": 1876,
    "pbp": 614
  },
  "positiveControl": true,
  "elapsedMs": 4314
}
*/
