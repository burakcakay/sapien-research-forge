/*
Ξ-NEXUS NX-01/P3: scoped resolution bridge, 2026-12-04
Parent c898ae9ad6f2bb1663ff38a1d7a6046baec45758; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Draft PR #27. Main tree, 13 open PR summaries and 89 changed paths checked.
Read ACQUISITION-FLATS, LANGUAGE-REFUTATION, research program and consolidated
REDTEAM excerpts. Historical OMEGA-006 packet/translator and full original
evidence chain NOT recovered. No live agents, no Corsa, Lean, Coq or ACL2 run.
G0 OPEN, G1 LOCKED, NX-01 PARTIAL. No status promotion.

ANALYTIC CONSTRUCTION (classical extended resolution, scoped application).
For externally fixed finite system Ax=b over GF(2), an inconsistency witness
is a set of row indices with XOR of coefficient rows zero and XOR of RHS one.
Let L be the sum of Hamming weights of these selected rows, t their count.
Encode only the selected rows by chains of binary XOR gates with fresh
definition variables and unit row constraints. Each gate has exactly the
four truth-table clauses for z=a XOR b; a distinguished variable is fixed
to zero. No supplied arbitrary clause can become a premise. The verifier
reconstructs each selected row path from its actual external coefficient
mask and RHS, checks each gate's operands and freshness, and derives the
row's unit. It accepts only an actual empty clause reached by ordinary
binary resolution and weakening, with conservative XOR definitions.

Soundness: assume an external satisfying assignment. Extend it uniquely
to the zero constant and fresh gates in creation order. All definition
clauses and row units then hold. Resolution and weakening preserve truth,
so every derived clause holds; the empty clause is impossible. This is
an analytic soundness argument for the proof rules, NOT a machine-checked
correctness proof of the JS receiver. No Boolean success flags or unchecked
Gaussian-elimination assertions are proof premises. A malicious producer
cannot choose the external claim. Exact JSON equality is scope binding,
not authentication; metrics are untrusted informational fields.

Completeness/size of this construction: XOR the selected row outputs,
deriving unit value 1. Flatten the nested XORs by local associativity
and congruence. Adjacent swaps of two inputs follow from their four local
gate definitions; an adjacent identical pair cancels. Propagate equality
through the unchanged suffix one gate at a time. Every local entailment
involves a bounded number of variables and can be converted to a bounded
resolution/weakening derivation by branching on these variables. There
are O(L^2) adjacent swaps, O(L) cancellations, and O(L) local congruences
per rewrite. The flattened word is empty because every coefficient
occurs an even number of times; its output equals the fixed zero, yet
has unit value 1. Resolve to the empty clause. Thus O(1+t+L^3) proof
steps suffice (including extension definitions); index bit lengths and
input read costs are separate. This is a deliberately simple polynomial
translation, not an optimal proof-size result, DRAT/LRAT compatibility,
or a certified general-purpose proof assistant. The implementation has
finite bounds and may reject a valid proof over its step cap.

Transfer: affine feature nondefinability is the system with augmented
feature rows (s_i,1) and RHS target labels. Partial CRC/codeword membership
is existence of an unread-coordinate completion H_R x = observed syndrome
after the fixed affine offset is subtracted. Both use the SAME checked
proof rules. The construction certifies individual impossibility claims,
not optimal schedules, minimum witness weight, G0 translator provenance,
or the general acquisition theorem. Positive inputs are checked against
literal enumeration, not supplied with clausal refutations.

Prior literature: Philipp and Rebola-Pardo, DRAT Proofs for XOR Reasoning
(2016), https://repositum.tuwien.at/handle/20.500.12708/355 ;
Soos and Bryant, Proof Generation for CDCL Solvers Using Gauss-Jordan
Elimination (2022), https://www.cs.cmu.edu/~bryant/pubdir/pos22.pdf ;
Cruz-Filipe et al., Efficient Certified RAT Verification (2017),
https://arxiv.org/abs/1612.02353 . Polynomial XOR proof logging and
resolution are known. No priority or efficiency superiority claimed.
New program delta is a common independently checked clausal proof path
for language refutation and operational completion, without a Corsa flag.

Run: node check_nx01_resolution_bridge.js
Dependency-free V8 execution, seed 20261204. All 256 subsets of the eight
two-variable equations, 80 distinct seeded ordered systems, 24
standard-derived CRC partial-completion systems (not device traces),
five sharp affine circuit instances. Some profiles may overlap; counts
are not independent discoveries. A separate literal assignment enumerator
checks consistency, while receiver checks derivations without invoking
the producer or literal oracle. Mutations include wrong scope, bad final
clause, forward reference, illegal weakening, bad external row and
nonfresh extension, plus malicious rebinding to a satisfiable RHS.
Times are single runs, integer ms, not comparative benchmarks.
JSON byte sizes are serialized ASCII, not RAM. Compact parity witnesses
would be far smaller; no matched-assurance classical proof logger benchmark.
Discovery, peak RAM, energy, network, input acquisition, dependencies,
production integration, actual Corsa and formally verified kernel costs
NOT MEASURED. No physical USB speedup. No changes to P05/X10, no merge.
NEXT: export to a standard proof format and validate with a genuinely
independent certified checker; minimize proof cost only under equal
assurance. Historical OMEGA-006 provenance remains an independent gate.
Freeze prior 183-relation and CRC schedule regressions.
Actual execution summary:
{
  "status": "INSTANCE_RESOLUTION_PROOFS_CHECKED_NOT_KERNEL_FORMALIZED",
  "counts": {
    "models": 365,
    "negative": 247,
    "positive": 118,
    "proofs": 247,
    "crcModels": 24,
    "crcNegative": 7,
    "mutationsRejected": 1537,
    "steps": 51251,
    "gateDefs": 4212,
    "maxSteps": 18461
  },
  "seed": 20261204,
  "crc": [
    {
      "unread": [
        13,
        8,
        10,
        4,
        0,
        7
      ],
      "syndrome": 3,
      "n": 6,
      "rows": 5,
      "witness": 1,
      "steps": 2,
      "gates": 0,
      "clauses": 3,
      "swaps": 0,
      "cancels": 0,
      "witnessRows": 1,
      "bytes": 235,
      "produceMs": 0,
      "verifyMs": 0
    },
    {
      "unread": [
        13,
        6,
        12,
        10,
        11,
        2,
        15
      ],
      "syndrome": 20,
      "n": 7,
      "rows": 5,
      "witness": 4,
      "steps": 2112,
      "gates": 173,
      "clauses": 2632,
      "swaps": 20,
      "cancels": 7,
      "witnessRows": 4,
      "bytes": 37585,
      "produceMs": 37,
      "verifyMs": 4
    },
    {
      "unread": [
        3,
        11,
        6,
        15
      ],
      "syndrome": 17,
      "n": 4,
      "rows": 5,
      "witness": 2,
      "steps": 35,
      "gates": 3,
      "clauses": 45,
      "swaps": 1,
      "cancels": 2,
      "witnessRows": 2,
      "bytes": 687,
      "produceMs": 0,
      "verifyMs": 0
    },
    {
      "unread": [
        9,
        11,
        8,
        14
      ],
      "syndrome": 12,
      "n": 4,
      "rows": 5,
      "witness": 2,
      "steps": 165,
      "gates": 13,
      "clauses": 205,
      "swaps": 3,
      "cancels": 3,
      "witnessRows": 2,
      "bytes": 2670,
      "produceMs": 2,
      "verifyMs": 0
    },
    {
      "unread": [
        0,
        11,
        10,
        2,
        7
      ],
      "syndrome": 9,
      "n": 5,
      "rows": 5,
      "witness": 1,
      "steps": 2,
      "gates": 0,
      "clauses": 3,
      "swaps": 0,
      "cancels": 0,
      "witnessRows": 1,
      "bytes": 234,
      "produceMs": 0,
      "verifyMs": 0
    },
    {
      "unread": [
        10,
        15,
        14,
        4
      ],
      "syndrome": 10,
      "n": 4,
      "rows": 5,
      "witness": 2,
      "steps": 35,
      "gates": 3,
      "clauses": 45,
      "swaps": 1,
      "cancels": 2,
      "witnessRows": 2,
      "bytes": 684,
      "produceMs": 0,
      "verifyMs": 0
    },
    {
      "unread": [
        11,
        1,
        6,
        9,
        14,
        5,
        8
      ],
      "syndrome": 1,
      "n": 7,
      "rows": 5,
      "witness": 2,
      "steps": 407,
      "gates": 32,
      "clauses": 504,
      "swaps": 6,
      "cancels": 4,
      "witnessRows": 2,
      "bytes": 6656,
      "produceMs": 4,
      "verifyMs": 1
    }
  ],
  "circuits": [
    {
      "n": 3,
      "rows": 4,
      "witness": 4,
      "steps": 304,
      "gates": 23,
      "clauses": 374,
      "swaps": 4,
      "cancels": 4,
      "witnessRows": 4,
      "bytes": 4910,
      "produceMs": 3,
      "verifyMs": 1
    },
    {
      "n": 5,
      "rows": 6,
      "witness": 6,
      "steps": 1632,
      "gates": 131,
      "clauses": 2026,
      "swaps": 16,
      "cancels": 7,
      "witnessRows": 6,
      "bytes": 28475,
      "produceMs": 18,
      "verifyMs": 2
    },
    {
      "n": 7,
      "rows": 8,
      "witness": 8,
      "steps": 4631,
      "gates": 382,
      "clauses": 5778,
      "swaps": 36,
      "cancels": 10,
      "witnessRows": 8,
      "bytes": 85187,
      "produceMs": 44,
      "verifyMs": 7
    },
    {
      "n": 9,
      "rows": 10,
      "witness": 10,
      "steps": 10006,
      "gates": 841,
      "clauses": 12530,
      "swaps": 64,
      "cancels": 13,
      "witnessRows": 10,
      "bytes": 190471,
      "produceMs": 90,
      "verifyMs": 18
    },
    {
      "n": 11,
      "rows": 12,
      "witness": 12,
      "steps": 18461,
      "gates": 1572,
      "clauses": 23178,
      "swaps": 100,
      "cancels": 16,
      "witnessRows": 12,
      "bytes": 374264,
      "produceMs": 166,
      "verifyMs": 27
    }
  ],
  "scope": "GF(2) linear equations, ordinary resolution+weakening with conservative XOR definitions, externally bound input; literal small oracle"
}
*/
function research(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const scope=(n,rows)=>({profile:"GF2_LINEAR_NONDEFINABILITY_V1",n,rows,goal:"NO_SOLUTION"});
 const norm=a=>[...new Set(a)].sort((a,b)=>a-b);
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const gateClauses=(a,b,z)=>[[a,b,-z],[a,-b,z],[-a,b,z],[-a,-b,-z]].map(norm);
 const variables=(mask,n)=>Array.from({length:n},(_,i)=>i+1).filter(v=>mask>>(v-1)&1);
 function witness(s){
  let basis=new Map();
  for(let i=0;i<s.rows.length;i++){
   let [a,b]=s.rows[i],w=1n<<BigInt(i);
   while(a){let j=31-Math.clz32(a);if(!basis.has(j)){basis.set(j,[a,b,w]);break}let q=basis.get(j);a^=q[0];b^=q[1];w^=q[2]}
   if(!a&&b)return Array.from({length:s.rows.length},(_,i)=>i).filter(i=>w>>BigInt(i)&1n);
  }return null;
 }
 function literal(s){for(let a=0;a<(1<<s.n);a++){let ok=true;for(let [m,b] of s.rows){let x=m&a,v=0;while(x){x&=x-1;v^=1}if(v!==b){ok=false;break}}if(ok)return a}return null}
 function produce(s,ws){
  const zero=s.n+1,steps=[],clauses=[[-zero]],gates=new Map(),cache=new Map();
  let nv=zero;
  const add=(step,C)=>{steps.push(step);clauses.push(C);return clauses.length-1};
  function gate(a,b){
   if(a===b)return zero;if(a===zero)return b;if(b===zero)return a;
   let key=a<b?`${a},${b}`:`${b},${a}`;
   if(cache.has(key))return cache.get(key);
   const z=++nv,ids=[];
   steps.push(["g",a,b,z]);for(const C of gateClauses(a,b,z)){clauses.push(C);ids.push(clauses.length-1)}
   gates.set(z,ids);cache.set(key,z);return z;
  }
  const defs=(...xs)=>[...new Set(xs.flatMap(x=>gates.get(x)||[]))];
  function prove(C,ids){
   C=norm(C);ids=[...new Set([0,...ids])];let env=new Map();
   for(let l of C){assert(!env.has(Math.abs(l)),"tautological goal");env.set(Math.abs(l),l<0)}
   const vars=[...new Set(ids.flatMap(i=>clauses[i].map(Math.abs)))].filter(x=>!env.has(x));
   function rec(k){
    for(let i of ids)if(clauses[i].every(l=>env.has(Math.abs(l))&&env.get(Math.abs(l))!==(l>0)))return i;
    assert(k<vars.length,"invalid local entailment");
    const v=vars[k];env.set(v,false);let a=rec(k+1);env.set(v,true);let b=rec(k+1);env.delete(v);
    if(!clauses[a].includes(v))return a;if(!clauses[b].includes(-v))return b;
    const R=norm([...clauses[a].filter(x=>x!==v),...clauses[b].filter(x=>x!==-v)]);
    assert(!R.some(x=>R.includes(-x)),"tautological resolvent");
    return add(["r",a,b,v],R);
   }
   let id=rec(0);assert(clauses[id].every(x=>C.includes(x)),"bad local proof");
   return same(clauses[id],C)?id:add(["w",id,C],C);
  }
  const eq=(a,b,ids)=>a===b?[]:[prove([-a,b],ids),prove([a,-b],ids)];
  const unit=(a,b)=>b?a:-a;
  let acc=zero,ab=0,au=0,flat=zero,feq=[],seq=[],prefix=[zero];
  for(const i of ws){
   const [mask,rhs]=s.rows[i],vs=variables(mask,s.n),path=[];let q=zero;
   for(let v of vs){q=gate(q,v);path.push(q)}
   let ru=add(["a",i,path],[unit(q,rhs)]);
   let next=gate(acc,q),nb=ab^rhs;
   let nu=prove([unit(next,nb)],[au,ru,...defs(next)]);
   let oldLeft=acc;
   for(let j=0;j<vs.length;j++){
    const x=vs[j],newQ=path[j],left=gate(acc,newQ),right=gate(flat,x);
    feq=eq(left,right,[...feq,...defs(newQ,oldLeft,left,right)]);
    oldLeft=left;flat=right;seq.push(x);prefix.push(flat);
   }
   assert(oldLeft===next,"flatten left mismatch");acc=next;ab=nb;au=nu;
  }
  assert(ab===1,"not a contradiction witness");
  let u=prove([flat],[au,...feq]);
  let swaps=0,cancels=0;
  function transform(j,remove){
   let old=prefix,arr=seq.slice(),np=old.slice(0,j+1),a=old[j+2],b=old[j],e;
   if(remove){
    assert(arr[j]===arr[j+1],"not duplicate");arr.splice(j,2);cancels++;
    e=eq(a,b,defs(old[j+1],a));
   }else{
    [arr[j],arr[j+1]]=[arr[j+1],arr[j]];swaps++;
    let mid=gate(b,arr[j]);b=gate(mid,arr[j+1]);np.push(mid,b);
    e=eq(a,b,defs(old[j+1],a,mid,b));
   }
   for(let k=j+2;k<seq.length;k++){
    let nxt=gate(b,seq[k]);e=eq(old[k+1],nxt,[...e,...defs(old[k+1],nxt)]);b=nxt;np.push(b);
   }
   u=prove([b],[u,...e]);seq=arr;prefix=np;
  }
  while(seq.length){
   const j=seq.indexOf(seq[0],1);assert(j>0,"odd variable multiplicity");
   for(let k=j-1;k>=1;k--)transform(k,false);
   transform(0,true);
  }
  assert(prefix.length===1&&prefix[0]===zero,"normal form not zero");
  const end=prove([],[0,u]);
  return {scope:s,steps,end,metrics:{gates:nv-zero,clauses:clauses.length,swaps,cancels,witnessRows:ws.length}};
 }
 function verify(s,p){
  try{
   if(!s||s.profile!=="GF2_LINEAR_NONDEFINABILITY_V1"||s.goal!=="NO_SOLUTION"||!Number.isInteger(s.n)||s.n<1||s.n>20||!Array.isArray(s.rows)||s.rows.length>256||!s.rows.every(r=>Array.isArray(r)&&r.length===2&&Number.isInteger(r[0])&&r[0]>=0&&r[0]<2**s.n&&(r[1]===0||r[1]===1)))return false;
   if(!p||JSON.stringify(s)!==JSON.stringify(p.scope)||!Array.isArray(p.steps)||p.steps.length>1000000)return false;
   const z=s.n+1,db=[new Set([-z])],gateMap=new Map();let fresh=z;
   const id=i=>Number.isInteger(i)&&i>=0&&i<db.length;
   const varok=v=>Number.isInteger(v)&&v>0&&v<=fresh;
   function validGate(a,b,c){
    if(a===b)return c===z;if(a===z)return c===b;if(b===z)return c===a;
    const d=gateMap.get(c);return !!d&&((d[0]===a&&d[1]===b)||(d[0]===b&&d[1]===a));
   }
   for(const st of p.steps){
    if(!Array.isArray(st))return false;
    let [tag,a,b,c]=st;
    if(tag==="g"){
     if(st.length!==4||!varok(a)||!varok(b)||a===b||a===z||b===z||c!==fresh+1)return false;
     fresh=c;gateMap.set(c,[a,b]);
     for(let A=0;A<2;A++)for(let B=0;B<2;B++)for(let C=0;C<2;C++)if((A^B)!==C)db.push(new Set([A?-a:a,B?-b:b,C?-c:c]));
    }else if(tag==="a"){
     if(st.length!==3||!Number.isInteger(a)||a<0||a>=s.rows.length||!Array.isArray(b))return false;
     const [mask,rhs]=s.rows[a];let cur=z,k=0;
     for(let j=0;j<s.n;j++)if((mask>>>j)&1){if(!varok(b[k])||!validGate(cur,j+1,b[k]))return false;cur=b[k++]}
     if(k!==b.length)return false;db.push(new Set([rhs?cur:-cur]));
    }else if(tag==="r"){
     if(st.length!==4||!id(a)||!id(b)||!varok(c)||!db[a].has(c)||!db[b].has(-c))return false;
     const R=new Set();for(let l of db[a])if(l!==c)R.add(l);for(let l of db[b])if(l!==-c)R.add(l);
     for(let l of R)if(R.has(-l))return false;db.push(R);
    }else if(tag==="w"){
     if(st.length!==3||!id(a)||!Array.isArray(b)||!b.every(l=>Number.isInteger(l)&&l!==0&&varok(Math.abs(l))))return false;
     const R=new Set(b);if(R.size!==b.length)return false;
     for(let l of db[a])if(!R.has(l))return false;for(let l of R)if(R.has(-l))return false;db.push(R);
    }else return false;
   }
   return id(p.end)&&db[p.end].size===0;
  }catch{return false}
 }
 let counts={models:0,negative:0,positive:0,proofs:0,crcModels:0,crcNegative:0,mutationsRejected:0,steps:0,gateDefs:0,maxSteps:0},seed=20261204;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const run=(s,crc=false)=>{
  counts.models++;if(crc)counts.crcModels++;
  let w=witness(s),a=literal(s);assert((w!==null)===(a===null),"literal mismatch");
  if(!w){counts.positive++;assert(!verify(s,{scope:s,steps:[],end:0}),"empty proof accepted");return null}
  counts.negative++;if(crc)counts.crcNegative++;
  let start=Date.now(),p=produce(s,w),pm=Date.now()-start;start=Date.now();assert(verify(s,p),"proof rejected");let vm=Date.now()-start;
  counts.proofs++;counts.steps+=p.steps.length;counts.gateDefs+=p.metrics.gates;counts.maxSteps=Math.max(counts.maxSteps,p.steps.length);
  let bad=[];
  let q=clone(p);q.scope.goal="SOMETHING_ELSE";bad.push(q);
  q=clone(p);q.end=0;bad.push(q);
  q=clone(p);q.steps.push(["r",99999999,0,1]);bad.push(q);
  q=clone(p);q.steps.push(["w",0,[1]]);bad.push(q);
  q=clone(p);let ai=q.steps.findIndex(x=>x[0]==="a");q.steps[ai][1]=s.rows.length;bad.push(q);
  q=clone(p);let gi=q.steps.findIndex(x=>x[0]==="g");if(gi>=0){q.steps[gi][3]=s.n+1;bad.push(q)}
  for(q of bad){assert(!verify(s,q),"invalid proof accepted");counts.mutationsRejected++}
  const other=scope(s.n,s.rows.map(([m,b])=>[m,0]));q=clone(p);q.scope=other;assert(!verify(other,q),"false cross-scope proof");counts.mutationsRejected++;
  return {n:s.n,rows:s.rows.length,witness:w.length,steps:p.steps.length,...p.metrics,bytes:JSON.stringify(p).length,produceMs:pm,verifyMs:vm};
 };
 const pool=Array.from({length:8},(_,i)=>[i>>1,i&1]);
 for(let mask=0;mask<256;mask++)run(scope(2,pool.filter((_,i)=>mask>>i&1)));
 const seen=new Set();while(seen.size<80){
  const n=3+(rng()%4),m=3+(rng()%5),rows=Array.from({length:m},()=>[(rng()>>>8)%2**n,(rng()>>>16)&1]);
  const k=JSON.stringify([n,rows]);if(seen.has(k))continue;seen.add(k);run(scope(n,rows));
 }
 let h=[],v=1;for(let i=0;i<16;i++){h.push(v);v<<=1;if(v&32)v^=37}
 const crc=[];
 for(let t=0;t<24;t++){
  const inds=[];while(inds.length<4+(t%4)){let j=(rng()>>>12)%16;if(!inds.includes(j))inds.push(j)}
  const syndrome=(rng()>>>16)&31;
  const rows=Array.from({length:5},(_,j)=>[inds.reduce((s,i,k)=>s|(((h[i]>>j)&1)<<k),0),(syndrome>>j)&1]);
  let b=run(scope(inds.length,rows),true);if(b)crc.push({unread:inds,syndrome,...b});
 }
 const circuits=[];
 for(let n of [2,4,6,8,10]){
  const rows=[[1<<n,1],...Array.from({length:n},(_,i)=>[(1<<n)|(1<<i),0]),[(1<<(n+1))-1,0]];
  const s=scope(n+1,rows);let b=run(s);assert(b.witness===n+2,"sharp affine circuit failed");circuits.push(b);
 }
 return {status:"INSTANCE_RESOLUTION_PROOFS_CHECKED_NOT_KERNEL_FORMALIZED",counts,seed:20261204,crc,circuits,scope:"GF(2) linear equations, ordinary resolution+weakening with conservative XOR definitions, externally bound input; literal small oracle"};
}
console.log(JSON.stringify(research(),null,2));
