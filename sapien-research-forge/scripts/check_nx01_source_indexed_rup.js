/* NX-01 P3/G0 2026-12-10; parent 9a973c4bc70c07f47892875bebda509632a0c90e; predecessor blob 653ab8c45a670c51d7e5a4a6debd394b46ae4ddc.
Independent source-bound ordered-RUP receiver for fixed binary layered DAGs, widths k0=1,kd=2.
Theorem candidate: canonical clause index enumerates exactly the ALO, root, edge closure, terminal rejection clauses of the bounded synthesis encoding. Each range is disjoint, complete, and has a bijective index (quotient/remainder for edge blocks); exact DIMACS variable identity is given by prefix sums. Hence an ordered RUP proof checked by querying the external-source clause oracle implies UNSAT of that source's encoding. A RUP addition is entailed because unit propagation under the negation of the addition yields contradiction. Induct on additions; final empty clause proves impossibility of a width-bounded deterministic executor (by the previous analytic equivalence). No need to materialize unused base clauses. Learned clauses are retained. O(d+E) index entries, O(log E) random edge-clause lookup plus O(k_next) for ALO (stage lookup currently builds a temporary array); cache materializes U distinct referenced base clauses, U<=C. Input graph, index and proof bytes still count; this is not a RAM or runtime bound improvement in general. Eager and lazy use the same receiver, fresh cache per claim. Explicit graph is external input; row-to-DAG equivalence is only tested on small cases, not a production proof. Bounds reject rather than claim UNSAT. Source changes can validly reuse a proof if it actually checks; all-zero labels are guaranteed SAT and must reject. The padded panel intentionally includes unreachable nodes, not a natural workload.
Prior art: Finkbeiner/Schewe Bounded Synthesis DOI 10.1007/s10009-012-0228-z; Abel/Reineke MeMin DOI 10.1109/ICCAD.2015.7372555; Cruz-Filipe et al LRAT DOI 10.1007/978-3-319-63046-5_14. No novelty claim. No external LRAT/CDCL, no formal checker, no production integration. G0 OPEN/G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL. Peak RAM/energy/dependencies/real benchmark unmeasured. NEXT: actual external proof replay and equal-assurance optimized compact baseline; canonical row-to-DAG binding without enumerating paths.
Run: node check_nx01_source_indexed_rup.js (requires unchanged sibling predecessor).
*/
function independent(src){
 const assert=(x,m)=>{if(!x)throw Error(m||"assert")}, ints=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 // Receiver's own validation and random-access clause map; no producer encoder call.
 function index(L,k){
  assert(Array.isArray(L)&&Array.isArray(k)&&L.length===k.length&&L.length>=2&&L.length<=1025&&k[0]===1&&k.at(-1)===2&&k.every(x=>ints(x,1,256))&&L[0].length===1);
  const d=k.length-1,t=[],r=[],alo=[],edge=[],end=[];let n=0,c=0,sourceEdges=0;
  for(let s=0;s<d;s++){t[s]=n;alo[s]=c;n+=2*k[s]*k[s+1];c+=2*k[s]}
  const root=c+1;
  for(let s=0;s<=d;s++){assert(Array.isArray(L[s])&&L[s].length>0&&L[s].length<=100000);r[s]=n;n+=L[s].length*k[s];assert(n<=2000000);
   for(const v of L[s]){assert(v&&typeof v==="object"&&!Array.isArray(v));
    if(s===d){assert(Object.keys(v).length===1&&(v.q===0||v.q===1))}
    else {assert(Object.keys(v).length===1&&Array.isArray(v.e)&&v.e.length>=1&&v.e.length<=2);let labels=0;for(const e of v.e){assert(Array.isArray(e)&&e.length===2&&ints(e[0],0,1)&&ints(e[1],0,L[s+1].length-1)&&!(labels&(1<<e[0])));labels|=1<<e[0];sourceEdges++}}
   }
  }
  c=root;
  for(let s=0;s<d;s++)for(let v=0;v<L[s].length;v++)for(const [a,w] of L[s][v].e){edge.push([s,v,a,w]);c+=k[s]*k[s+1];end.push(c);assert(c<=5000000)}
  const terminal=c+1; c+=L[d].length;assert(c<=5000000);
  const T=(s,i,a,j)=>t[s]+(2*i+a)*k[s+1]+j+1,R=(s,v,i)=>r[s]+v*k[s]+i+1;
  function firstGE(A,x){let lo=0,hi=A.length;while(lo<hi){let m=(lo+hi)>>>1;if(A[m]<x)lo=m+1;else hi=m}return lo}
  function clause(id){assert(ints(id,1,c));if(id<root){let s=firstGE(alo.map((x,s)=>x+2*k[s]),id),g=id-alo[s]-1;return Array.from({length:k[s+1]},(_,j)=>T(s,g>>1,g&1,j))}
   if(id===root)return [R(0,0,0)];if(id>=terminal){let v=id-terminal;return [-R(d,v,1-L[d][v].q)]}
   let e=firstGE(end,id),[s,v,a,w]=edge[e],off=id-(e?end[e-1]:root)-1,i=Math.floor(off/k[s+1]),j=off%k[s+1];return [-R(s,v,i),-T(s,i,a,j),R(s+1,w,j)]
  }
  return {n,c,clause,sourceEdges,indexEntries:edge.length*5+4*d+2}; 
 }
 // Same proof semantics for eager and lazy providers. Strict ordered RUP subset, no RAT/deletion.
 function receive(L,k,proof,mode="lazy"){
  try{
   let I=index(L,k),learned=[],used=new Set(),calls=0,peakLearned=0,cache=new Map();
   assert(typeof proof==="string"&&proof.length<=20000000&&proof.endsWith("\n"));
   let eager=mode==="eager"?Array.from({length:I.c},(_,i)=>I.clause(i+1)):null;
   function get(id){if(id>I.c)return learned[id-I.c-1];calls++;used.add(id);if(eager)return eager[id-1];if(!cache.has(id))cache.set(id,I.clause(id));return cache.get(id)}
   let empty=false;
   for(const line of proof.slice(0,-1).split("\n")){
    assert(!empty&&/^-?\d+( -?\d+)*$/.test(line));
    let z=line.split(" ").map(Number),id=z.shift();assert(z.every(Number.isSafeInteger)&&id===I.c+learned.length+1&&z.pop()===0);
    let cut=z.indexOf(0);assert(cut>=0);let C=z.slice(0,cut),H=z.slice(cut+1),V=new Map();
    for(const x of C){assert(ints(Math.abs(x),1,I.n)&&!V.has(Math.abs(x)));V.set(Math.abs(x),x<0)}
    assert(H.length>0);let conflict=false;
    for(let h=0;h<H.length;h++){assert(ints(H[h],1,id-1)&&!conflict);let A=get(H[h]);assert(Array.isArray(A));let u=0,last=0;
     for(const x of A){let b=V.get(Math.abs(x));if(b===undefined){u++;last=x}else assert(b!==(x>0))}
     if(u===0){assert(h===H.length-1);conflict=true}else{assert(u===1);V.set(Math.abs(last),last>0)}
    }
    assert(conflict);learned.push(C);peakLearned+=C.length;empty=C.length===0
   }
   assert(empty);return {ok:true,base:I.c,used:used.size,calls,indexEntries:I.indexEntries,baseStored:eager?I.c:cache.size,learned:learned.length,learnedLiterals:peakLearned};
  }catch{return {ok:false}}
 }
 // Only test harness uses reviewed predecessor; receiver above is independent.
 const begin=src.indexOf("function run(){")+"function run(){".length,stop=src.indexOf(" const kinds=");
 assert(begin>=14&&stop>begin);
 const P=new Function(src.slice(begin,stop)+"\nreturn {graph,encode,solve,rup,upper,brute,parity,rowsOf};")();
 let seed=0x7244d1aa;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 let out={tables:0,contracts:0,sat:0,unsat:0,exactClauses:0,oracleMachines:0,mutants:0,wrongSourceNaiveAccept:0,base:0,used:0,calls:0,learned:0,learnedLiterals:0,indexEntries:0,panels:[],timing:[]},cases=[],start=Date.now();
 for(const d of [3,4]){let seen=new Set();while(seen.size<(d===3?64:32)){
  let rows=[];for(let w=0;w<2**d;w++){let q=(rng()>>>12)%3;if(q)rows.push([Array.from({length:d},(_,i)=>(w>>(d-1-i))&1),q-1])}let key=JSON.stringify(rows);if(!rows.length||seen.has(key))continue;seen.add(key);out.tables++;
  let L=P.graph(rows,d);assert(JSON.stringify(P.rowsOf(L))===key);
  for(let mask=0;mask<4;mask++){let k=[1,...Array.from({length:d-1},(_,i)=>1+((mask>>(i%2))&1)),2],E=P.encode(L,k,"dag"),I=index(L,k);
   assert(E.n===I.n&&E.F.length===I.c);for(let i=0;i<I.c;i++){assert(JSON.stringify(E.F[i])===JSON.stringify(I.clause(i+1)));out.exactClauses++}
   let [truth,machines]=P.brute(rows,k),S=P.solve(E);out.oracleMachines+=machines;out.contracts++;assert(truth===S.sat);
   if(S.sat){assert(P.upper(L,k,S.T));out.sat++;continue}out.unsat++;
   assert(P.rup(E,S.proof));let a=receive(L,k,S.proof),b=receive(L,k,S.proof,"eager");assert(a.ok&&b.ok&&a.used===b.used);
   for(let f of ["base","used","calls","learned","learnedLiterals","indexEntries"])out[f]+=a[f];
   cases.push([L,k,S.proof]);
   let lines=S.proof.trimEnd().split("\n");
   assert(!receive(L,k,lines.slice(0,-1).join("\n")+"\n").ok);out.mutants++;
   let bad=lines.slice(),z=bad[0].split(" ");z[z.length-2]=String(I.c+lines.length+5);bad[0]=z.join(" ");assert(!receive(L,k,bad.join("\n")+"\n").ok);out.mutants++;
   let wrong=JSON.parse(JSON.stringify(L));for(const v of wrong.at(-1))v.q=0;
   assert(!receive(wrong,k,S.proof).ok);out.mutants++;out.wrongSourceNaiveAccept++;
   let badGraph=JSON.parse(JSON.stringify(L));badGraph[0][0].e.push(badGraph[0][0].e[0]);assert(!receive(badGraph,k,S.proof).ok);out.mutants++;
  }
 }}
 // Stress: deliberately unreachable source nodes. Producer still encodes them; verifier materializes only used base clauses.
 for(const pad of [0,32,256,1024]){let L=P.parity(3),k=[1,1,1,2];for(let s=1;s<3;s++)for(let i=0;i<pad;i++)L[s].push({e:[[0,0],[1,1]]});
  let E=P.encode(L,k,"dag"),I=index(L,k),S=P.solve(E);assert(!S.sat);let a=receive(L,k,S.proof),b=receive(L,k,S.proof,"eager");assert(a.ok&&b.ok);
  out.panels.push({pad,variables:I.n,base:I.c,used:a.used,calls:a.calls,proofBytes:S.proof.length,learned:a.learned,indexEntries:a.indexEntries});cases.push([L,k,S.proof]);
 }
 // Each replay includes index construction and full proof parsing/checking; eager and lazy both fresh per claim.
 for(let rep=0;rep<5;rep++){let times={};for(let mode of (rep%2?["lazy","eager"]:["eager","lazy"])){let t=Date.now();for(let r=0;r<3;r++)for(const [L,k,p] of cases)assert(receive(L,k,p,mode).ok);times[mode]=Date.now()-t}out.timing.push(times)}
 out.totalMs=Date.now()-start;return out;
}
const fs=require("fs"),path=require("path"),crypto=require("crypto");const src=fs.readFileSync(path.join(__dirname,"check_nx01_layered_reachability_memory.js"),"utf8");if(crypto.createHash("sha1").update("blob "+Buffer.byteLength(src)+"\0").update(src).digest("hex")!=="653ab8c45a670c51d7e5a4a6debd394b46ae4ddc")throw Error("predecessor blob mismatch");console.log(JSON.stringify(independent(src),null,2));
