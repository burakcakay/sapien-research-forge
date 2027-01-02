/*
Ξ-NEXUS NX-01/P3: native XLRUP source binding and minimum acquisition premises, 2026-12-04.
Parent f4afd2b649de4f88ab9def0a4a967ed91deedc58; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27.
Main tree, 13 open PR summaries, 91 changed paths, previous LRAT and RESOLUTION
scripts, proof policy, research-program and REDTEAM excerpts, OMEGA-006 ledger
read. Historical original OMEGA-006 packet/translator, full companion bundle
and live workspaces not recovered. G0 OPEN, G1 LOCKED, NX-01 PARTIAL.

Native proof bridge (classical XOR addition; independent scoped specialization).
Let A x=b be a finite binary system. Introduce one fresh anchor z fixed to 1
by a CNF unit. For every source row a_i*x=b_i use native XOR of the support
variables and z (if b_i=0) or not z (if b_i=1), equal to 1.
For every original assignment there is exactly one anchor extension with
z=1; it satisfies the XNF iff the source holds. This includes empty rows,
duplicate equations and both RHS values. No auxiliary gate graph.
Given t distinct selected rows with sum a=0, sum b=1, register these t
original XORs. Their sum is z=0 if t odd, 0=1 if t even. In the even case,
derive z=1 as an XOR directly from the anchor unit, then include it in the
sum. In both cases the claimed sum is the single literal not z=1. Convert
that exact XOR to the unit not z via i cx, then RUP with z yields empty.
Thus t+3+(t even) proof lines, one XOR sum, and total textual size
O((L+t) log(n+t+2)) for the proof with L selected nonzero coefficients.
Input XNF cost includes ALL source rows. This is a native parity proof,
not an improvement in pure LRAT proof complexity, and does not use fresh
arbitrary axioms. Gaussian elimination supplies t<=rank(A)+1 for an
inconsistent system. Not a minimum witness algorithm.
Any XOR-only combination proof of a contradiction has an ancestry
coefficient vector w with w^T A=0 and w^T b=1. At least the minimum
support of such w distinct original equations must occur in its ancestry;
conversely the direct proof above attains that minimum source-row count.
This lower bound is on distinct source premises, not general LRAT lines
or RAM. The known minimum syndrome witness problem need not be cheap.

Cross-domain acquisition lemma: let base Hx=0 be known, and observe
coordinate pins x_i=y_i on T. A contradiction exists iff there is
d in Row(H), supp(d) subset T, dot(d,y)=1. In any XOR combination of
base rows and pin equations that yields contradiction, the XOR of the
base rows equals the indicator of the odd-used pins. The target RHS
is 1, so it is such a d. Conversely choose base rows summing to d and
include precisely its support pins. Hence the exact minimum number of
distinct observed pins in a linear refutation is min wt(d) over these
dual words. This counts indispensable observations for a GIVEN negative
transcript, not the expected or worst-case acquisition policy, nor the
minimum total source rows or general proof size. It does not imply
reconstruction of x. The old Hamming weight bound concerns minimum
dual support without transcript RHS constraints, which can be strictly
smaller than this target-specific minimum. Static nondestructive exact
linear scope only; no general destructive ÖOG claim.
Proof receiver is an independent strict parser for the emitted subset:
normalize signed XORs with sets, bind every XNF source row to external
A,b (not trust producer), check original-row occurrences, exact sum,
strict XOR-to-unit and two-unit RUP. It is NOT machine-formally verified
or the actual cake_xlrup executable. Source-to-XNF proof is analytic.
The raw standard format is from:
https://github.com/meelgroup/frat-xor/blob/18cd6bc17af10a9891c10a846ce966166f9fe0dc/format.md
format blob 986a21aa92b62f844ef1fce852193142c41b2b1f;
checker assembly blob 3252c4272846160634d761ca8907dcf286a725d0;
https://github.com/meelgroup/frat-xor/tree/18cd6bc17af10a9891c10a846ce966166f9fe0dc/cake_xlrup
CAV 2024 Formally Certified Approximate Model Counting; Gocht/Nordstrom
https://arxiv.org/abs/2209.12185. Native XOR proof systems already exist,
no priority or general algorithmic superiority claim. Local DNS download
failed and no installed cake_xlrup/cake_lpr/Lean. No external checker run.
No source from private archives published. No actual Corsa, Olivia,
formal theorem, G0 closure or P05/X10 changes. No auto-merge.
Finite results below are actual V8 output; repeated prior affine panels
are explicit regression, not new discovery. ASCII bytes not peak RAM.
No comparative timing claim from integer-ms clock; actual checker,
peak RAM, energy, network, acquisition, discovery, dependency authentication,
file I/O and production integration NOT MEASURED.
NEXT: run a pinned cake_xlrup on native XNF+proof and negative controls;
prove external source binding separately. Freeze regressions; G0 historical
lineage stays UNKNOWN. Do not expand synthetic optimizer variants.
Actual execution summary:
{
  "status": "XLRUP_TEXT_SUBSET_PASS_NOT_CERTIFIED_KERNEL",
  "counts": {
    "distinctScopes": 596,
    "negative": 384,
    "positive": 212,
    "accepted": 384,
    "proofLines": 2052,
    "assignmentChecks": 33608,
    "mutationRejections": 2688,
    "acquisitionContracts": 1728,
    "acquisitionNegative": 723,
    "minPinChecks": 1728,
    "acquisitionProofs": 723
  },
  "panels": [
    {
      "label": "prior LRAT affine regression",
      "n": 5,
      "rows": 6,
      "witnessRows": 6,
      "xnfBytes": 79,
      "proofBytes": 154,
      "proofLines": 10,
      "exportMs": 0,
      "verifyMs": 0,
      "exportSamplesMs": [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "verifySamplesMs": [
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ]
    },
    {
      "label": "prior LRAT affine regression",
      "n": 7,
      "rows": 8,
      "witnessRows": 8,
      "xnfBytes": 103,
      "proofBytes": 192,
      "proofLines": 12,
      "exportMs": 0,
      "verifyMs": 0,
      "exportSamplesMs": [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "verifySamplesMs": [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ]
    },
    {
      "label": "prior LRAT affine regression",
      "n": 9,
      "rows": 10,
      "witnessRows": 10,
      "xnfBytes": 140,
      "proofBytes": 245,
      "proofLines": 14,
      "exportMs": 0,
      "verifyMs": 0,
      "exportSamplesMs": [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "verifySamplesMs": [
        0,
        1,
        0,
        0,
        0,
        0,
        0
      ]
    },
    {
      "label": "prior LRAT affine regression",
      "n": 11,
      "rows": 12,
      "witnessRows": 12,
      "xnfBytes": 180,
      "proofBytes": 301,
      "proofLines": 16,
      "exportMs": 0,
      "verifyMs": 0,
      "exportSamplesMs": [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      "verifySamplesMs": [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ]
    }
  ],
  "seed": 20261204,
  "clock": "Date.now integer milliseconds; zeros below resolution",
  "notes": "Same ordered affine regression rows as prior LRAT run; not equal-assurance speed measurement. Acquisition cases enumerate ordered H rows, not distinct mathematical row spaces. No actual cake_xlrup invocation."
}
*/
function research(){
 const req=(b,m)=>{if(!b)throw Error(m)};
 const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const vars=(m,n)=>Array.from({length:n},(_,i)=>i+1).filter(i=>(m>>>(i-1))&1);
 const scope=(n,rows)=>({n,rows});
 function valid(s){return Number.isInteger(s.n)&&s.n>=1&&s.n<=20&&Array.isArray(s.rows)&&s.rows.length<=256&&s.rows.every(r=>Array.isArray(r)&&r.length===2&&Number.isInteger(r[0])&&r[0]>=0&&r[0]<2**s.n&&[0,1].includes(r[1]))}
 function gauss(s){let B=new Map();for(let i=0;i<s.rows.length;i++){let [a,b]=s.rows[i],w=1n<<BigInt(i);while(a){let j=31-Math.clz32(a);if(!B.has(j)){B.set(j,[a,b,w]);break}let [c,d,v]=B.get(j);a^=c;b^=d;w^=v}if(!a&&b)return s.rows.map((_,j)=>j).filter(j=>(w>>BigInt(j))&1n)}return null}
 function literal(s){for(let x=0;x<2**s.n;x++)if(s.rows.every(([m,b])=>pc(m&x)%2===b))return x;return null}
 function exportProof(s,w){
  req(valid(s)&&w&&w.length>0&&new Set(w).size===w.length&&w.every(i=>Number.isInteger(i)&&i>=0&&i<s.rows.length),"scope/witness");
  const z=s.n+1,rows=s.rows.map(([m,b])=>[...vars(m,s.n),b?-z:z]),lines=rows.map(r=>"x "+r.join(" ")+" 0");
  let xnf=`p cnf ${z} ${rows.length+1}\n${z} 0\n${lines.join("\n")}${lines.length?"\n":""}`;
  let proof=w.map((i,j)=>`o x ${j+1} ${rows[i].join(" ")} 0`),ids=w.map((_,i)=>i+1),next=w.length+1;
  if(w.length%2===0){proof.push(`i x ${next} ${z} 0 1 0`);ids.push(next++)}
  proof.push(`x ${next} ${-z} 0 ${ids.join(" ")} 0`);
  proof.push(`i cx 2 ${-z} 0 ${next} 0`);
  proof.push("3 0 1 2 0");
  return {xnf,proof:proof.join("\n")+"\n"};
 }
 // Independent strict text parser for this subset, with source binding and set-based parity normalization.
 function receive(s,p){
  try{
   req(valid(s)&&p&&typeof p.xnf==="string"&&typeof p.proof==="string","type");
   const toks=l=>l.trim().split(/\s+/),integer=t=>{req(/^-?[0-9]+$/.test(t),"integer");let v=Number(t);req(Number.isSafeInteger(v),"safe");return v};
   const eq=(a,b)=>a[1]===b[1]&&a[0].size===b[0].size&&[...a[0]].every(x=>b[0].has(x));
   const z=s.n+1;
   function norm(l){let a=new Set(),b=1;for(let x of l){req(x!==0&&Math.abs(x)<=z,"literal");if(x<0)b^=1;let v=Math.abs(x);if(a.has(v))a.delete(v);else a.add(v)}return [a,b]}
   const rowExpected=(m,b)=>{let a=new Set([z]);for(let j=1;j<=s.n;j++)if(Math.floor(m/2**(j-1))%2)a.add(j);return [a,b^1]};
   const read0=(a)=>{const k=a.indexOf("0");req(k>=0,"terminator");let v=a.splice(0,k+1);v.pop();return v.map(integer)};
   const file=p.xnf.trim().split(/\r?\n/),h=toks(file.shift());req(h.length===4&&h[0]==="p"&&h[1]==="cnf"&&integer(h[2])===z&&integer(h[3])===s.rows.length+1&&file.length===s.rows.length+1,"header");
   let unit=toks(file.shift());req(unit.length===2&&integer(unit[0])===z&&unit[1]==="0","anchor");
   const originals=file.map((line,i)=>{let a=toks(line);req(a.shift()==="x","xor");let l=read0(a);req(a.length===0&&eq(norm(l),rowExpected(...s.rows[i])),"source row");return norm(l)});
   const db=new Map(),used=new Set();let clause=null,done=false,stage=0,steps=0,origins=0;
   const put=(id,x)=>{req(id>0&&!db.has(id),"id");db.set(id,x)};
   const sum=ids=>{req(ids.length>0,"hints");let a=new Set(),b=0;for(let id of ids){req(db.has(id),"missing id");let [v,r]=db.get(id);b^=r;for(let x of v){if(a.has(x))a.delete(x);else a.add(x)}}return [a,b]};
   for(let l of p.proof.trim().split(/\r?\n/)){
    req(!done,"trailing");let a=toks(l),tag=a.shift();steps++;
    if(tag==="o"){req(stage===0&&a.shift()==="x","origin");let id=integer(a.shift()),v=norm(read0(a));req(!a.length,"origin suffix");let idx=originals.findIndex((q,i)=>!used.has(i)&&eq(q,v));req(idx>=0,"unbound origin");used.add(idx);put(id,v);origins++}
    else if(tag==="i"&&a[0]==="x"){req(stage===0,"anchor stage");a.shift();let id=integer(a.shift()),v=norm(read0(a)),hs=read0(a);req(!a.length&&hs.length===1&&hs[0]===1&&eq(v,[new Set([z]),1]),"unit-to-xor");put(id,v);stage=1}
    else if(tag==="x"){req(stage<=1,"sum stage");let id=integer(a.shift()),v=norm(read0(a)),hs=read0(a);req(!a.length&&eq(v,sum(hs))&&eq(v,[new Set([z]),0]),"bad sum");put(id,v);stage=2}
    else if(tag==="i"&&a[0]==="cx"){req(stage===2,"clause stage");a.shift();let id=integer(a.shift()),c=read0(a),hs=read0(a);req(!a.length&&id===2&&c.length===1&&c[0]===-z&&eq(norm(c),sum(hs)),"strict xor-to-clause");clause=c[0];stage=3}
    else{req(stage===3&&integer(tag)===3,"RUP id");let c=read0(a),hs=read0(a);req(!a.length&&!c.length&&hs.length===2&&hs[0]===1&&hs[1]===2&&clause===-z,"empty RUP");done=true}
   }
   req(done&&origins>0,"missing refutation");return {steps,origins};
  }catch{return null}
 }
 const counts={distinctScopes:0,negative:0,positive:0,accepted:0,proofLines:0,assignmentChecks:0,mutationRejections:0,acquisitionContracts:0,acquisitionNegative:0,minPinChecks:0,acquisitionProofs:0};
 const seen=new Set(),panels=[];
 function semantic(s,p){const z=s.n+1;let ls=p.xnf.trim().split("\n").slice(2).map(l=>l.split(" ").slice(1,-1).map(Number));for(let x=0;x<2**s.n;x++)for(let anchor of [0,1]){let value=anchor===1&&ls.every(r=>r.reduce((a,l)=>a^(Math.abs(l)===z?anchor:((x>>>(Math.abs(l)-1))&1))^Number(l<0),0)===1);let expected=anchor===1&&s.rows.every(([m,b])=>pc(m&x)%2===b);req(value===expected,"semantic encoding");counts.assignmentChecks++}}
 function test(s,label,keep=false){
  let key=JSON.stringify(s);if(seen.has(key))return;seen.add(key);counts.distinctScopes++;
  let w=gauss(s),sat=literal(s);req((w===null)===(sat!==null),"gauss/literal mismatch");
  if(!w){counts.positive++;return}counts.negative++;
  let t=Date.now(),p=exportProof(s,w),exportMs=Date.now()-t;t=Date.now();let v=receive(s,p),verifyMs=Date.now()-t;req(v,"native receipt rejected");counts.accepted++;counts.proofLines+=v.steps;semantic(s,p);
  let lines=p.proof.trim().split("\n"),sumIdx=lines.findIndex(l=>l.startsWith("x ")),bad=lines.slice();let z=s.n+1;bad[sumIdx]=bad[sumIdx].replace(` -${z} `,` ${z} `);
  let wrongOrigin=lines.slice();wrongOrigin[0]=`o x 1 ${z} ${z} 0`;
  let dup=lines.slice();dup[sumIdx]=dup[sumIdx].replace(/ 0$/," 1 0");
  let weak=lines.slice();weak[weak.length-2]=weak[weak.length-2].replace(` -${z} 0`,` -${z} 1 0`);
  let satScope=scope(s.n,s.rows.map(([m])=>[m,0]));
  for(let [sc,pp] of [[s,{...p,proof:bad.join("\n")+"\n"}],[s,{...p,proof:wrongOrigin.join("\n")+"\n"}],[s,{...p,proof:dup.join("\n")+"\n"}],[s,{...p,proof:weak.join("\n")+"\n"}],[s,{...p,proof:lines.slice(0,-1).join("\n")+"\n"}],[satScope,p],[s,{...p,xnf:p.xnf.replace(`\n${z} 0\n`,`\n-${z} 0\n`)}]]){req(!receive(sc,pp),"mutation accepted");counts.mutationRejections++}
  if(keep){let et=[],vt=[];for(let i=0;i<7;i++){let a=Date.now();let q=exportProof(s,w);et.push(Date.now()-a);a=Date.now();req(receive(s,q),"repeat");vt.push(Date.now()-a)}panels.push({label,n:s.n,rows:s.rows.length,witnessRows:w.length,xnfBytes:p.xnf.length,proofBytes:p.proof.length,proofLines:v.steps,exportMs,verifyMs,exportSamplesMs:et,verifySamplesMs:vt})}
 }
 for(let n of [1,2]){let universe=Array.from({length:2**(n+1)},(_,i)=>[i>>1,i&1]);for(let b=0;b<2**universe.length;b++)test(scope(n,universe.filter((_,i)=>(b>>i)&1)),"exhaustive")}
 let seed=20261204;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let i=0;i<160;i++){let n=3+i%6,x=(rng()>>>9)%2**n,rows=Array.from({length:n+2},()=>{let m=(rng()>>>8)%2**n;return [m,pc(m&x)%2]});test(scope(n,rows),"planted");let b=rows.map(r=>r.slice());b.push([rows[0][0],rows[0][1]^1]);test(scope(n,b),"negative planted")}
 for(let n of [4,6,8,10]){let rows=[[1<<n,1],...Array.from({length:n},(_,i)=>[(1<<n)|(1<<i),0]),[(1<<(n+1))-1,0]];test(scope(n+1,rows.reverse()),"prior LRAT affine regression",true)}
 test(scope(1,[[0,1]]),"constant contradiction",true);
 // Acquisition: Hx=0 and observed pins. Minimum number of pin premises in any linear contradiction
 // is the minimum weight of a dual word supported on the observed set with odd observed parity.
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let p=0;p<27;p++){
  let pins=[],T=0,y=0,k=p;for(let i=0;i<3;i++){let v=k%3;k=Math.floor(k/3);if(v){pins.push([1<<i,v-1]);T|=1<<i;if(v===2)y|=1<<i}}
  let base=[[a,0],[b,0]],s=scope(3,base.concat(pins)),sat=literal(s),best=Infinity,bestW=null;
  for(let m=1;m<4;m++){let d=(m&1?a:0)^(m&2?b:0);if((d&T)!==d||!(pc(d&y)%2))continue;let cost=pc(d);if(cost<best){best=cost;bestW=[...(m&1?[0]:[]),...(m&2?[1]:[]),...pins.map(([v],i)=>d&v?i+2:-1).filter(i=>i>=0)]}}
  let oracle=Infinity;for(let j=0;j<2**pins.length;j++){if(literal(scope(3,base.concat(pins.filter((_,i)=>j>>i&1))))===null)oracle=Math.min(oracle,pc(j))}
  req(best===oracle&&(sat===null)===(best!==Infinity),"pin minimum mismatch");counts.acquisitionContracts++;counts.minPinChecks++;
  if(bestW){counts.acquisitionNegative++;let q=exportProof(s,bestW);req(receive(s,q),"acquisition proof");counts.acquisitionProofs++}
 }
 return {status:"XLRUP_TEXT_SUBSET_PASS_NOT_CERTIFIED_KERNEL",counts,panels,seed:20261204,clock:"Date.now integer milliseconds; zeros below resolution",notes:"Same ordered affine regression rows as prior LRAT run; not equal-assurance speed measurement. Acquisition cases enumerate ordered H rows, not distinct mathematical row spaces. No actual cake_xlrup invocation."};
}
console.log(JSON.stringify(research(),null,2));
