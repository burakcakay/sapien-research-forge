/* NX-01/P3-G0 2026-12-10. Parent e3572650c9fcaeca4423109eb1f52385933cb486; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
ANALYTIC_PROOF_CANDIDATE + FINITE. Fixed observation order, equal depth, deterministic partial binary labelled DAGs, Boolean terminal, same stage widths. Language L(A) is set of (word, label) pairs. A relation S_s between nodes with root pair, matching every A edge to B edge of same label and including successors, and equal terminal labels proves L(A) subset L(B) by induction on prefixes. Conversely inclusion implies the synchronized reachable-pair relation is a certificate: every A prefix extends to a terminal, so missing right edges cannot occur; terminal labels agree. A non-inclusion witness is a full word accepted by A but absent or differently labelled in B. Thus exact inclusion is decidable without expanding paths, O(sum_s |A_s||B_s|) pair records, at most 2 outgoing per pair, plus input validation. This bound is for closure check, not the current producer's copying full witness prefixes (extra depth factor). The pair relation need not be functional: A={00:0,10:0}, B adds 01:1. One A residual reaches two B residuals. For any same widths k, UNSAT(A,k) and L(A) subset L(B) imply UNSAT(B,k); SAT(B,k) implies SAT(A,k), by restriction of the same deterministic machine. Source-indexed RUP is checked against A, not blindly replayed against B; independent inclusion receiver binds the target. In particular clause IDs need not match. No proof minimality or speed claim. This is ordinary language inclusion/monotonicity applied to the prior bounded-synthesis contract, not priority. Classical context: Daciuk et al 2000 https://aclanthology.org/J00-1002/; Bryant 1986 doi:10.1109/TC.1986.1676819; Finkbeiner/Schewe bounded synthesis doi:10.1007/s10009-012-0228-z. 
Tests: all 80 nonempty depth-2 partial Boolean tables, ordered pair comparison to independent literal table oracle, actual archived DPLL/RUP receiver and brute machine oracle, transfer controls, structured parity up to 128. SAT and UNSAT transfer counts overlap across k; not independent workloads. No external CDCL/LRAT, Lean or CakePB; no real workload, peak RAM, energy, dependency audit or equal-assurance timing benchmark; not production Q-LANG integration. G0 OPEN/G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL. NEXT: minimize source refutation support and compare with classical reachable-product / counterexample-guided synthesis, external proof tool when available. No merge.
V8 execution raw result:
{
  "tables": 80,
  "pairs": 6400,
  "included": 544,
  "nonincluded": 5856,
  "mutants": 6944,
  "proofSources": 32,
  "satSources": 128,
  "unsatTransfers": 96,
  "satTransfers": 784,
  "naiveReplayRejected": 64,
  "invalidTransferControls": 1536,
  "structural": [
    {
      "d": 8,
      "wordsInTarget": "256",
      "sourceNodes": 17,
      "targetNodes": 17,
      "pairs": 17,
      "sourceClauses": 37,
      "targetClauses": 53,
      "proofBytes": 100,
      "certificateBytes": 132
    },
    {
      "d": 16,
      "wordsInTarget": "65536",
      "sourceNodes": 33,
      "targetNodes": 33,
      "pairs": 33,
      "sourceClauses": 69,
      "targetClauses": 101,
      "proofBytes": 196,
      "certificateBytes": 244
    },
    {
      "d": 32,
      "wordsInTarget": "4294967296",
      "sourceNodes": 65,
      "targetNodes": 65,
      "pairs": 65,
      "sourceClauses": 133,
      "targetClauses": 197,
      "proofBytes": 421,
      "certificateBytes": 468
    },
    {
      "d": 64,
      "wordsInTarget": "18446744073709551616",
      "sourceNodes": 129,
      "targetNodes": 129,
      "pairs": 129,
      "sourceClauses": 261,
      "targetClauses": 389,
      "proofBytes": 932,
      "certificateBytes": 916
    },
    {
      "d": 128,
      "wordsInTarget": "340282366920938463463374607431768211456",
      "sourceNodes": 257,
      "targetNodes": 257,
      "pairs": 257,
      "sourceClauses": 517,
      "targetClauses": 773,
      "proofBytes": 1956,
      "certificateBytes": 1812
    }
  ],
  "nonfunctionalWitness": [
    [
      0,
      0
    ],
    [
      0,
      1
    ]
  ],
  "ms": 568
}
Run locally: node check_nx01_layered_source_inclusion.js; requires the two exact sibling blobs.
*/
function run(src,idx){
 const assert=(b,m="assert")=>{if(!b)throw Error(m)};
 const P=new Function(src.slice(src.indexOf("function run(){")+15,src.indexOf(" const kinds="))+"\nreturn {graph,encode,solve,upper,brute,parity};")();
 const R=new Function(idx.slice(idx.indexOf("function independent(src){")+26,idx.indexOf(" // Only test harness"))+"\nreturn {receive};")();
 // The source type is the predecessor's deterministic binary layered DAG, nonempty, Boolean terminal.
 function validate(L){
  assert(Array.isArray(L)&&L.length>=2&&L.length<=1025&&Array.isArray(L[0])&&L[0].length===1);
  for(let s=0;s<L.length;s++){assert(Array.isArray(L[s])&&L[s].length>0);
   for(const v of L[s]){assert(v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===1);
    if(s===L.length-1)assert(v.q===0||v.q===1);
    else{assert(Array.isArray(v.e)&&v.e.length>0&&v.e.length<=2);let seen=new Set();for(const e of v.e){assert(Array.isArray(e)&&e.length===2&&(e[0]===0||e[0]===1)&&!seen.has(e[0])&&Number.isSafeInteger(e[1])&&e[1]>=0&&e[1]<L[s+1].length);seen.add(e[0]);}}
   }
  }
 }
 function step(L,s,v,a){if(v<0)return -1;return L[s][v].e.find(e=>e[0]===a)?.[1]??-1}
 function value(L,w){let v=0;for(let s=0;s<w.length;s++)v=step(L,s,v,w[s]);return v<0?-1:L.at(-1)[v].q}
 // Producer: reachable synchronized pairs; -1 on right is a missing prefix, continued to a full word.
 function produce(A,B){
  validate(A);validate(B);assert(A.length===B.length);
  let active=new Map([["0,0",[0,0,[]]]]),layers=[];
  for(let s=0;s<A.length;s++){
   layers.push([...active.values()].map(([u,v])=>[u,v]));
   if(s===A.length-1){for(const [u,v,w] of active.values())if(v<0||A[s][u].q!==B[s][v].q)return {word:w};return {layers}}
   let next=new Map();
   for(const [u,v,w] of active.values())for(const [a,j] of A[s][u].e){let k=step(B,s,v,a),key=`${j},${k}`;if(!next.has(key))next.set(key,[j,k,[...w,a]])}
   active=next;
  }
 }
 // Receiver: independently checks local closure, terminal labels and root. Extra pairs allowed, no negative right index.
 function verify(A,B,c){
  try{validate(A);validate(B);assert(A.length===B.length&&c&&Object.keys(c).length===1);
   if(Array.isArray(c.word)){assert(c.word.length===A.length-1&&c.word.every(a=>a===0||a===1));let a=value(A,c.word),b=value(B,c.word);assert(a>=0&&a!==b);return "NOT_INCLUDED"}
   assert(Array.isArray(c.layers)&&c.layers.length===A.length);let sets=[];
   for(let s=0;s<A.length;s++){let set=new Set();assert(Array.isArray(c.layers[s]));for(const p of c.layers[s]){assert(Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger)&&p[0]>=0&&p[0]<A[s].length&&p[1]>=0&&p[1]<B[s].length);let key=p.join(",");assert(!set.has(key));set.add(key)}sets.push(set)}
   assert(sets[0].has("0,0"));
   for(let s=0;s<A.length;s++)for(const [u,v] of c.layers[s]){
    if(s===A.length-1)assert(A[s][u].q===B[s][v].q);
    else for(const e of A[s][u].e){let match=B[s][v].e.filter(z=>z[0]===e[0]);assert(match.length===1&&sets[s+1].has([e[1],match[0][1]].join(",")))}
   }
   return "INCLUDED";
  }catch{return "INVALID"}
 }
 function transfer(A,B,k,proof,c){return verify(A,B,c)==="INCLUDED"&&R.receive(A,k,proof).ok}
 const clone=x=>JSON.parse(JSON.stringify(x));let graphs=[],tables=[],start=Date.now();
 for(let z=1;z<81;z++){let n=z,tab=[];for(let j=0;j<4;j++){tab.push(n%3-1);n=Math.floor(n/3)}if(tab.every(q=>q<0))continue;tables.push(tab);graphs.push(P.graph(tab.flatMap((q,j)=>q<0?[]:[[[j>>1,j&1],q]]),2))}
 const stat={tables:graphs.length,pairs:0,included:0,nonincluded:0,mutants:0,proofSources:0,satSources:0,unsatTransfers:0,satTransfers:0,naiveReplayRejected:0,invalidTransferControls:0,structural:[]};
 let incl=[];
 for(let i=0;i<graphs.length;i++){incl[i]=[];for(let j=0;j<graphs.length;j++){
   let A=graphs[i],B=graphs[j],truth=tables[i].every((q,k)=>q<0||q===tables[j][k]),c=produce(A,B),v=verify(A,B,c);stat.pairs++;assert(v===(truth?"INCLUDED":"NOT_INCLUDED"),"oracle mismatch");
   if(truth){stat.included++;incl[i].push([j,c]);let bad=clone(c);bad.layers[0]=[];assert(verify(A,B,bad)==="INVALID");stat.mutants++;bad=clone(c);bad.layers.at(-1).shift();assert(verify(A,B,bad)==="INVALID");stat.mutants++;}
   else{stat.nonincluded++;assert(verify(A,B,{word:[2,0]})==="INVALID");stat.mutants++;}
 }}
 for(const k of [[1,1,2],[1,2,2]]){
  const oracle=tables.map(tab=>P.brute(tab.flatMap((q,j)=>q<0?[]:[[[j>>1,j&1],q]]),k)[0]);
  const sol=graphs.map((A,i)=>{let S=P.solve(P.encode(A,k,"dag"));assert(S.sat===oracle[i]);if(S.sat){assert(P.upper(A,k,S.T));stat.satSources++}else{assert(R.receive(A,k,S.proof).ok);stat.proofSources++}return S});
  for(let i=0;i<graphs.length;i++)for(const [j,c] of incl[i]){
   if(!oracle[i]){assert(!oracle[j]&&transfer(graphs[i],graphs[j],k,sol[i].proof,c));stat.unsatTransfers++;
    if(!R.receive(graphs[j],k,sol[i].proof).ok)stat.naiveReplayRejected++;
   }
   if(oracle[j]){assert(oracle[i]&&P.upper(graphs[i],k,sol[j].T));stat.satTransfers++}
  }
  for(let i=0;i<graphs.length;i++)if(!oracle[i])for(let j=0;j<graphs.length;j++)if(oracle[j]){let c=produce(graphs[i],graphs[j]);assert(!transfer(graphs[i],graphs[j],k,sol[i].proof,c));stat.invalidTransferControls++}
 }
 // No single-valued simulation map when A merges after first bit and B distinguishes the prefixes
 // by an additional accepted word with a different label. A={00:0,10:0}; B adds 01:1.
 let a=P.graph([[[0,0],0],[[1,0],0]],2),b=P.graph([[[0,0],0],[[0,1],1],[[1,0],0]],2),c=produce(a,b);
 assert(verify(a,b,c)==="INCLUDED"&&c.layers[1].length===2&&c.layers[1][0][0]===c.layers[1][1][0]&&c.layers[1][0][1]!==c.layers[1][1][1]);
 stat.nonfunctionalWitness=c.layers[1];
 for(let d of [8,16,32,64,128]){
  let w=Array(d).fill(0),z=w.slice();z[0]=1;
  let A=P.graph([[w,0],[z,1]],d),B=P.parity(d),k=[1,...Array(d-1).fill(1),2],c=produce(A,B);
  let E=P.encode(A,k,"dag"),S=P.solve(E);assert(!S.sat&&transfer(A,B,k,S.proof,c));
  stat.structural.push({d,wordsInTarget:(2n**BigInt(d)).toString(),sourceNodes:A.reduce((n,l)=>n+l.length,0),targetNodes:B.reduce((n,l)=>n+l.length,0),pairs:c.layers.reduce((n,l)=>n+l.length,0),sourceClauses:E.F.length,targetClauses:P.encode(B,k,"dag").F.length,proofBytes:S.proof.length,certificateBytes:JSON.stringify(c).length});
 }
 stat.ms=Date.now()-start;return stat;
}
const fs=require("fs"),path=require("path"),crypto=require("crypto");
const files=["check_nx01_layered_reachability_memory.js","check_nx01_source_indexed_rup.js"], hashes=["653ab8c45a670c51d7e5a4a6debd394b46ae4ddc","d1ae7cedebab6ce50d58d347f51f97f29071157c"];
const sources=files.map((name,i)=>{const s=fs.readFileSync(path.join(__dirname,name),"utf8");if(crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex")!==hashes[i])throw Error("predecessor mismatch");return s});
console.log(JSON.stringify(run(...sources),null,2));
