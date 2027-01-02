function research(){
"use strict";
// NX01 P3: source-bound projection capacity and RUP transport.
// Parent 7de99403874999f772c32e9800ffcfb8721935b3; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
// Run: node nx01_projection_refutation.js. No external packages.
// For c(B)>k, choose the first row of each distinct B-projection. Fix B
// to one side. Every such row differs from all earlier rows on B, so
// equality auxiliaries are forced false, representative variables true,
// and the unary sequential counter unit-refutes k+1 representatives.
// Thus every obstruction clause is RUP in the previous compact encoding.
// Each ordinary resolution step is RUP too; an obstruction-resolution
// refutation transports line for line, not necessarily hint for hint.
// For minimal B, every coordinate in any ordering strictly refines the
// prefix partition, since redundancy survives refinement. Before the
// last coordinate the count is >=|B| and <=k: |B|<=k. Tight on k+1 prefix
// rows. For k=0 and nonempty F the empty obstruction suffices.
// The semantic receiver below checks source leaves independently of the
// compiler. The second receiver checks a strict positive-hint LRAT subset.
// No external/formal checker, no academic priority. References:
// Sinz CP 2005 DOI 10.1007/11564751_73;
// Cruz-Filipe et al CADE 2017 DOI 10.1007/978-3-319-63046-5_14.
// Scope: explicit coordinate partition; full preorder factor claim only
// for anchored F per prior theorem. G0 OPEN/G1 LOCKED/NX-01 PARTIAL.
const now=()=>Date.now(),check=(b,m)=>{if(!b)throw Error(m)};
const seq=n=>Array.from({length:n},(_,i)=>i),cap=(F,B)=>new Set(F.map(a=>a&B)).size;
const bits=(d,B)=>seq(d).filter(j=>B&(1<<j));
function canon(F,d,k){
 check(Number.isInteger(d)&&d>=1&&d<=16&&Number.isInteger(k)&&k>=0&&Array.isArray(F)&&F.every(a=>Number.isInteger(a)&&a>=0&&a<2**d),"bad source");
 return [...new Set(F)].sort((a,b)=>a-b);
}
function anchor(d){return seq(d).flatMap(j=>[1<<j,((1<<d)-1)^(1<<j)])}
function encode(F,d,k){
 F=canon(F,d,k);let n=d,C=[];const fresh=()=>++n,add=(...c)=>C.push(c);
 if(k>=F.length)return {n,C};if(!k)return {n,C:[[]]};
 for(const side of [1,-1]){
  const E=new Map(),r=[];
  for(let i=0;i<F.length;i++){
   const prev=new Set();
   for(let j=0;j<i;j++){
    const D=F[i]^F[j];
    if(!E.has(D)){const e=fresh(),xs=bits(d,D).map(j=>side*(j+1));E.set(D,e);for(const x of xs)add(-e,-x);add(e,...xs)}
    prev.add(E.get(D));
   }
   const ri=fresh();r.push(ri);add(ri,...[...prev].sort((a,b)=>a-b));
  }
  let old=[];
  for(const x of r){
   const cur=seq(Math.min(k,old.length+1)).map(fresh);add(-x,cur[0]);
   old.forEach((y,j)=>{add(-y,cur[j]);if(j+1<cur.length)add(-x,-y,cur[j+1]);else add(-x,-y)});old=cur;
  }
 }
 return {n,C};
}
function hints(C,c,n){
 const a=new Int8Array(n+1),h=[];for(const l of c)a[Math.abs(l)]=l>0?-1:1;
 for(;;){
  let progress=false;
  for(let i=0;i<C.length;i++){
   let u=0,num=0,sat=false;
   for(const l of C[i]){const v=a[Math.abs(l)]*Math.sign(l);if(v===1){sat=true;break}if(v===0){u=l;num++}}
   if(sat||num>1)continue;h.push(i+1);if(num===0)return h;
   a[Math.abs(u)]=Math.sign(u);progress=true;
  }
  if(!progress)return null;
 }
}
function minimize(F,B,k,d){for(const j of bits(d,B)){const b=B^(1<<j);if(cap(F,b)>k)B=b}return B}
function build(F,d,k){
 F=canon(F,d,k);const all=(1<<d)-1,lines=[];let nodes=0;
 function visit(P,N){
  nodes++;
  if(cap(F,P)>k||cap(F,N)>k){
   const pos=cap(F,P)>k,B=minimize(F,pos?P:N,k,d),c=bits(d,B).map(j=>(pos?-1:1)*(j+1));
   lines.push({c,leaf:true});return {id:lines.length-1};
  }
  if((P|N)===all)return {sat:P};
  const b=(all^(P|N))&-(all^(P|N)),pivot=1+Math.log2(b);
  const l=visit(P|b,N);if("sat"in l)return l;if(!lines[l.id].c.includes(-pivot))return l;
  const r=visit(P,N|b);if("sat"in r)return r;if(!lines[r.id].c.includes(pivot))return r;
  const c=[...new Set([...lines[l.id].c.filter(x=>x!==-pivot),...lines[r.id].c.filter(x=>x!==pivot)])].sort((a,b)=>a-b);
  lines.push({c,l:l.id,r:r.id,pivot});return {id:lines.length-1};
 }
 const v=visit(0,0);if("sat"in v)return {sat:v.sat,nodes};
 const needed=new Set();function mark(i){if(needed.has(i))return;needed.add(i);const q=lines[i];if(!q.leaf){mark(q.l);mark(q.r)}}mark(v.id);
 const ids=new Map(),proof=[];
 for(let i=0;i<lines.length;i++)if(needed.has(i)){const q=lines[i];ids.set(i,proof.length);proof.push(q.leaf?q:{c:q.c,l:ids.get(q.l),r:ids.get(q.r),pivot:q.pivot})}
 return {proof,nodes};
}
// Independent semantic receiver: no call to encode, cap, hints or build.
function receive(F,d,k,p){
 try{
  if(!Number.isInteger(d)||d<1||d>16||!Number.isInteger(k)||k<0||!Array.isArray(F)||F.some(a=>!Number.isInteger(a)||a<0||a>=2**d))return false;
  const rows=F.map(a=>a.toString(2).padStart(d,"0").split("").reverse());
  const count=js=>new Set(rows.map(a=>js.map(j=>a[j]).join(""))).size;
  if("sat"in p){if(!Number.isInteger(p.sat)||p.sat<0||p.sat>=2**d||"proof"in p)return false;const yes=[],no=[];for(let j=0;j<d;j++)((Math.floor(p.sat/2**j)%2)?yes:no).push(j);return count(yes)<=k&&count(no)<=k}
  if(!Array.isArray(p.proof)||!p.proof.length)return false;
  for(let i=0;i<p.proof.length;i++){
   const q=p.proof[i],c=q.c;
   if(!Array.isArray(c)||c.some(x=>!Number.isInteger(x)||!x||Math.abs(x)>d)||new Set(c.map(Math.abs)).size!==c.length)return false;
   if(q.leaf===true){
    if(!(c.every(x=>x>0)||c.every(x=>x<0))||count(c.map(x=>Math.abs(x)-1))<=k)return false;
   }else{
    if(!Number.isInteger(q.l)||!Number.isInteger(q.r)||q.l<0||q.r<0||q.l>=i||q.r>=i||!Number.isInteger(q.pivot)||q.pivot<1||q.pivot>d)return false;
    const a=p.proof[q.l].c,b=p.proof[q.r].c,v=q.pivot;
    if(!a.includes(-v)||!b.includes(v))return false;
    const z=new Set([...a.filter(x=>x!==-v),...b.filter(x=>x!==v)]);
    if(z.size!==c.length||c.some(x=>!z.has(x)))return false;
   }
  }
  return p.proof.at(-1).c.length===0;
 }catch{return false}
}
function transport(C,n,p){
 return p.proof.map((q,i)=>{
  const h=q.leaf?hints(C,q.c,n):[C.length+q.l+1,C.length+q.r+1];check(h!==null,"leaf not RUP");
  return [C.length+i+1,...q.c,0,...h,0].join(" ");
 }).join("\n")+"\n";
}
function verify(C,n,raw){
 try{
  if(typeof raw!=="string"||!raw.endsWith("\n"))return false;
  const db=new Map(C.map((c,i)=>[i+1,c]));let last=null,idx=C.length;
  for(const line of raw.slice(0,-1).split("\n")){
   if(!/^-?[0-9]+(?: -?[0-9]+)*$/.test(line))return false;
   const xs=line.split(" ").map(Number);if(xs.some(x=>!Number.isSafeInteger(x)))return false;
   const id=xs.shift(),j=xs.indexOf(0);if(id!==++idx||j<0||xs.at(-1)!==0)return false;
   const c=xs.slice(0,j),h=xs.slice(j+1,-1);
   if(!h.length||c.some(x=>!x||Math.abs(x)>n)||new Set(c.map(Math.abs)).size!==c.length)return false;
   const asn=new Set(c.map(x=>-x));let contradiction=false;
   for(let i=0;i<h.length;i++){
    const old=db.get(h[i]);if(!old||old.some(x=>asn.has(x)))return false;
    const open=old.filter(x=>!asn.has(-x));
    if(open.length===0){if(i!==h.length-1)return false;contradiction=true}
    else if(open.length===1){if(i===h.length-1)return false;asn.add(open[0])}
    else return false;
   }
   if(!contradiction)return false;db.set(id,c);last=c;
  }
  return last!==null&&last.length===0;
 }catch{return false}
}
const o={source_contracts:0,sat:0,unsat:0,source_rejections:0,lrat_rejections:0,leaf_lines:0,resolution_lines:0,hints:0,proof_bytes:0,obstructions:0,minimal_obstructions:0,tight_examples:0,overflow_rup:0,large:[],ms:{encode:0,discover:0,source_check:0,transport:0,lrat_check:0,raw_oracle:0}};
const t0=now();function measure(k,f){const t=now(),x=f();o.ms[k]+=now()-t;return x}
function test(F,d,k,large=false){
 F=canon(F,d,k);const all=(1<<d)-1;
 const expected=measure("raw_oracle",()=>seq(1<<d).some(s=>cap(F,s)<=k&&cap(F,all^s)<=k));
 const {n,C}=measure("encode",()=>encode(F,d,k)),p=measure("discover",()=>build(F,d,k));
 check(expected===("sat"in p),"wrong decision");check(measure("source_check",()=>receive(F,d,k,p)),"source reject");o.source_contracts++;
 if(expected){o.sat++;check(!receive(F,d,k,{sat:1<<d}),"bad witness");o.source_rejections++}
 else{
  o.unsat++;const raw=measure("transport",()=>transport(C,n,p));check(measure("lrat_check",()=>verify(C,n,raw)),"LRAT reject");
  for(const q of p.proof){if(q.leaf)o.leaf_lines++;else o.resolution_lines++}
  o.proof_bytes+=raw.length;o.hints+=raw.trim().split("\n").reduce((s,l)=>s+l.split(" 0 ")[1].split(" ").length-1,0);
  const bad=JSON.parse(JSON.stringify(p));bad.proof[0].c=[d+1];check(!receive(F,d,k,bad),"bad source leaf");o.source_rejections++;
  check(!receive([],d,k,p),"unbound source");o.source_rejections++;
  check(!receive(F,d,F.length,p),"unbound capacity");o.source_rejections++;
  const badraw=raw.replace(/ 0\n/," 999999999 0\n");check(!verify(C,n,badraw),"bad hint");o.lrat_rejections++;
  if(large)o.large.push({d,M:F.length,k,n,clauses:C.length,nodes:p.nodes,lines:p.proof.length,bytes:raw.length});
 }
}
for(let d=1;d<=3;d++)for(let family=0;family<2**(2**d);family++){
 const F=seq(2**d).filter(a=>family&(1<<a));
 for(let k=0;k<=F.length;k++){
  if(d<=2||family%7===0)test(F,d,k);
  if(!F.length||k>=F.length)continue;
  for(let B=0;B<2**d;B++)if(cap(F,B)>k){
   o.obstructions++;
   if(bits(d,B).every(j=>cap(F,B^(1<<j))<=k)){check(bits(d,B).length<=k,"minimal width");o.minimal_obstructions++}
  }
 }
}
let seed=0x20261206;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
const seen=new Set();
while(seen.size<64){
 const d=4+(rnd()>>>16)%3,F=canon([...anchor(d),...seq(1+(rnd()>>>16)%8).map(()=> (rnd()>>>16)%(1<<d))],d,0),k=1+(rnd()>>>16)%F.length;
 const id=[d,k,...F].join(",");if(seen.has(id))continue;seen.add(id);test(F,d,k);
}
for(let k=1;k<=10;k++){
 const F=seq(k+1).map(i=>(1<<i)-1);check(cap(F,(1<<k)-1)===k+1,"tight count");check(seq(k).every(j=>cap(F,((1<<k)-1)^(1<<j))===k),"tight minimal");o.tight_examples++;
}
for(let d=3;d<=5;d++){
 const F=canon(anchor(d),d,0),k=d+1,{n,C}=encode(F,d,k);
 for(let B=0;B<2**d;B++)if(cap(F,B)>k)for(const sign of [-1,1]){
  const c=bits(d,B).map(j=>sign*(j+1));check(hints(C,c,n)!==null,"overflow not RUP");o.overflow_rup++;
 }
}
for(const d of [8,10,12])test(anchor(d),d,d+1,true);
const same=encode(anchor(16),16,18);o.prior_shape={n:same.n,clauses:same.C.length,literals:same.C.reduce((x,c)=>x+c.length,0)};
check(o.prior_shape.n===1408&&o.prior_shape.clauses===6102&&o.prior_shape.literals===17304,"prior shape mismatch");
o.total_ms=now()-t0;return o;
}
console.log(JSON.stringify(research(),null,2));
/*
Evidence record | 2026-12-06 | parent 7de99403874999f772c32e9800ffcfb8721935b3 | main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9 | PR 27.
Main comparison, 13 open PR titles, relevant #21/#22/#24/#26 bodies, P1/P2,
previous projection-count source/results, native proof script, research
program and REDTEAM excerpts inspected. Original OMEGA-006 packet/translator,
full companion archive and live workspaces not obtained.
Analytic proof and test scope in source above. The receiver tests semantic
leaves via string projections, independently of the compiler; positive
receipts are partitions checked directly. Separate textual LRAT receiver
checks only positive ordered RUP hints, not RAT or deletion. Neither
receiver formally verified. The JS compiler reproduces the previous Python
algorithm, checked only against aggregate shape at d=16, not byte equality
of complete CNF. No external proof checker or Z3 model extraction this round;
no live Corsa/Olivia. Synthetic cases only. Earlier exploratory runs not
added to final counts. The obstruction counts are (F,k,B) tuples. Mutation
counts are calls, not distinct adversaries. No general speedup: d=12
already yields >1.5 MB proof. Worst-case DFS and proof size exponential.
Date.now millisecond wall-clock totals from one actual run of the function:
{
  "source_contracts": 308,
  "sat": 155,
  "unsat": 153,
  "source_rejections": 614,
  "lrat_rejections": 153,
  "leaf_lines": 1814,
  "resolution_lines": 1661,
  "hints": 412074,
  "proof_bytes": 1942993,
  "obstructions": 5125,
  "minimal_obstructions": 1955,
  "tight_examples": 10,
  "overflow_rup": 44,
  "large": [
    {
      "d": 8,
      "M": 16,
      "k": 9,
      "n": 370,
      "clauses": 1038,
      "nodes": 139,
      "lines": 139,
      "bytes": 47922
    },
    {
      "d": 10,
      "M": 20,
      "k": 11,
      "n": 562,
      "clauses": 1798,
      "nodes": 503,
      "lines": 503,
      "bytes": 274848
    },
    {
      "d": 12,
      "M": 24,
      "k": 13,
      "n": 794,
      "clauses": 2854,
      "nodes": 1847,
      "lines": 1847,
      "bytes": 1501330
    }
  ],
  "ms": {
    "encode": 26,
    "discover": 31,
    "source_check": 21,
    "transport": 752,
    "lrat_check": 293,
    "raw_oracle": 10
  },
  "prior_shape": {
    "n": 1408,
    "clauses": 6102,
    "literals": 17304
  },
  "total_ms": 1179
}
Peak RAM, energy, discovery reasoning, dependency validation, external
formal verification and genuine held-out performance unmeasured. No
academic priority. NEXT obtain/execute verified LRAT checker and bind
prior Python CNF serialization and variable IDs; compare source proof
against solver-native proof on held-out workloads, extract Z3 models.
No merge, no G0 promotion. NX-01 PARTIAL, G0 OPEN/G1 LOCKED.
*/
