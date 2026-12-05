/*
NX-01/G0 | anchored factor allocation complexity | 2026-12-05
Parent b5dd5c8511f3cbde4ec60c95bd84a14b6c45a99b; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Status: ANALYTIC_PROOF_CANDIDATE + finite experiment; no formal or novelty promotion.
Contract: explicit nonempty family F subset 2^[d], containing every singleton and its complement. Monotone maps into arbitrary finite preorders jointly reflect all inclusion queries. Three factors, each at most k states. Not an adaptive physical experiment.
Lemma (previous checkpoint, restated): if factor i refutes singleton j <= complement j, then states with distinct projections on the coordinates it refutes must be distinct: for x containing j and y omitting j, singleton j <= x and y <= complement j imply f(x) not <= f(y) by transitivity. Conversely projection with inclusion attains the number of distinct projections. Joint reflection iff all anchors covered; assign each anchor to one factor to get disjoint blocks. Thus capacity feasibility iff partition into three blocks of projection counts <=k.
THEOREM: even for exactly three equal-capacity factors on explicit anchored families, feasibility is NP-complete. Reduce ordinary graph 3-colorability, n>=4 (pad smaller graphs). Use d=3n coordinates; n original vertices, 2n isolated dummy vertices. F comprises all d singletons, all d co-singletons, and 2-element subsets for each original edge. k=2n+2. Construction polynomial, <=6n+n(n-1)/2 states. For block S of size r>=4, c(S)=2r+2+e(S) if S proper, or 2r+e(S) if S full, where e(S) counts induced original edges. Proof: anchors produce r singleton and r co-singleton projections, plus empty and full for proper S. All distinct for r>=4. An edge with both endpoints in S produces a distinct 2-subset (not an anchor projection); other edges produce only existing patterns. For r<=3, anchor projections already realize all 2^r patterns (proper S). If r>n, baseline alone exceeds k, even for full S (d=3n). Hence three blocks must have exactly n coordinates each; c(S)<=k iff e(S)=0. A proper 3-coloring extends to balanced blocks by padding each color class to n with the 2n dummy vertices; conversely a feasible partition restricted to original vertices is a proper coloring. Membership NP: check three disjoint covering masks and count distinct projections from explicit input. No exponentially implicit source assumption. The theorem classifies allocation, not evaluating a known factor, and is not P=NP.
Constructive compiler for this family: solve original 3-coloring, pad, emit projection masks. Standard SAT coloring encoding can omit at-most-one clauses: n nonempty color clauses plus 3|E| edge-color exclusion clauses, 3n variables; select one color per nonempty set. Not implemented or benchmarked here. Counterexample K4: F has 30 states, k=10 and product capacity 1000 but three factors impossible. Pure capacity is not sufficient; anchor structure forces balanced independent blocks. This is distinct from the earlier Boolean rounding gap.
Primary classical source: Garey, Johnson, Stockmeyer, Some simplified NP-complete graph problems, TCS 1(3), 1976, doi:10.1016/0304-3975(76)90059-1. Prior anchored theorem in parent script. Nonexhaustive literature check; no academic priority claim.
Finite oracle: exhaustive all 64 labelled graphs n=4, deterministic 96 distinct graphs n=5; direct 3-color enumeration vs raw projection counts and exact cover of balanced masks. n=4 all masks, n=5 masks size n, n+1 and d. The balance restriction is justified analytically; not a fully independent arbitrary-preorder enumeration. Witness checked directly against F; all order pairs on constructed witnesses. Four malformed partitions per positive graph. Tests synthetic, not real Olivia/Corsa. Timings aggregate coarse JS clock in authorized tool runtime, not strong SAT baseline or equal-assurance speed claim. Discovery, acquisition, peak memory, energy, dependency validation and independent formal verification UNMEASURED. Historical OMEGA-006 original AST/translator unavailable; local Lean/Coq/cake_lpr unavailable; G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No automatic merge. NEXT: independent formal source-to-wire verification; exploit graph compiler only on recognized family; compare against strong graph/SAT solvers under equal assurance on held-out workloads.
Run: node this_file.js
*/
function run(){
 const t0=Date.now(), assert=(x,m)=>{if(!x)throw Error(m)}, pop=x=>{let n=0;while(x){x&=x-1;n++}return n}, sub=(a,b)=>(a&b)===a;
 const counts={graphs:0,graphSAT:0,graphUNSAT:0,profileChecks:0,rawProjectionCandidates:0,portfolioComparisons:0,sourceOrderChecks:0,mutationsRejected:0,colorAssignments:0,coverPairChecks:0};
 let directMs=0,projectionMs=0,oracleMs=0,verifyMs=0;
 function graph(n,code){let e=[],j=0;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++,j++)if(code>>j&1)e.push([a,b]);return e}
 function family(n,e){let d=3*n,full=(1<<d)-1;return [...new Set(Array.from({length:d},(_,i)=>[1<<i,full^(1<<i)]).flat().concat(e.map(([a,b])=>(1<<a)|(1<<b))))]}
 function coloring(n,e){for(let z=0;z<3**n;z++){let q=z,c=[];for(let i=0;i<n;i++){c.push(q%3);q=Math.floor(q/3)}counts.colorAssignments++;if(e.every(([a,b])=>c[a]!==c[b]))return c}return null}
 function certificate(n,F,blocks){const full=(1<<(3*n))-1,k=2*n+2;if(!Array.isArray(blocks)||blocks.length!==3)return false;let seen=0;for(let s of blocks){if(!Number.isSafeInteger(s)||s<0||s>full||(seen&s)||new Set(F.map(a=>a&s)).size>k)return false;seen|=s}return seen===full}
 function construct(n,c){let blocks=[0,0,0];c.forEach((v,i)=>blocks[v]|=1<<i);let j=n;for(let i=0;i<3;i++)while(pop(blocks[i])<n)blocks[i]|=1<<j++;assert(j===3*n,"padding");return blocks}
 function rawOracle(n,F,e,allMasks){const d=3*n,full=(1<<d)-1,k=2*n+2,good=new Set();let t=Date.now();
   for(let s=0;s<=full;s++){let r=pop(s);if(!allMasks&&r!==n&&r!==n+1&&r!==d)continue;let c=new Set(F.map(x=>x&s)).size;counts.rawProjectionCandidates++;
     let want=r===0?1:r===1?2:r===2?4:r===3?8:(r===d?2*r:2*r+2)+e.filter(([a,b])=>(s>>a&1)&&(s>>b&1)).length;
     assert(c===want,"profile identity");counts.profileChecks++;if(r>n)assert(c>k,"oversize block");if(r===n&&c<=k)good.add(s)}
   projectionMs+=Date.now()-t;t=Date.now();
   let result=null;for(const a of good){if(!(a&1))continue;let left=full^a;for(let b=left;b;b=(b-1)&left){if(pop(b)!==n)continue;counts.coverPairChecks++;if(good.has(b)&&good.has(left^b)){result=[a,b,left^b];break}}if(result)break}
   oracleMs+=Date.now()-t;return result
 }
 function check(n,code,allMasks){let e=graph(n,code),F=family(n,e),t=Date.now(),c=coloring(n,e);directMs+=Date.now()-t;let p=rawOracle(n,F,e,allMasks);assert(Boolean(p)===Boolean(c),"reduction mismatch");counts.graphs++;counts.portfolioComparisons++;
   if(c){counts.graphSAT++;t=Date.now();let b=construct(n,c);assert(certificate(n,F,b)&&certificate(n,F,p),"witness");
      for(let a of F)for(let z of F){assert(sub(a,z)===b.every(s=>sub(a&s,z&s)),"query reflection");counts.sourceOrderChecks++}
      for(let mutant of [[0,b[1],b[2]],[b[0]|b[1],b[1],b[2]],[b[0],b[1],b[2]|(1<<(3*n))],[b[0],b[1]]]){assert(!certificate(n,F,mutant),"accepted bad witness");counts.mutationsRejected++}verifyMs+=Date.now()-t
   }else counts.graphUNSAT++;
 }
 for(let g=0;g<64;g++)check(4,g,true);
 let codes=new Set([0,1023,1,3,7,15,31,63,127,255,511]);let s=1729;while(codes.size<96){s=(Math.imul(s,1664525)+1013904223)>>>0;codes.add(s>>>12&1023)}for(let g of codes)check(5,g,false);
 const e=graph(4,63),F=family(4,e);assert(F.length===30&&coloring(4,e)===null,"K4 counterexample");
 return {counts, timingsMs:{directColoring:directMs,rawProjectionProfile:projectionMs,rawExactCover:oracleMs,witnessAndMutations:verifyMs,total:Date.now()-t0},counterexample:{n:4,d:12,states:F.length,capacityPerFactor:10,productCapacity:1000,threeFactors:false}};
}
console.log(JSON.stringify(run(),null,2));
// Recorded execution: {"counts":{"graphs":160,"graphSAT":150,"graphUNSAT":10,"profileChecks":1031008,"rawProjectionCandidates":1031008,"portfolioComparisons":160,"sourceOrderChecks":151724,"mutationsRejected":600,"colorAssignments":4885,"coverPairChecks":632613},"timingsMs":{"directColoring":10,"rawProjectionProfile":6112,"rawExactCover":666,"witnessAndMutations":106,"total":6910},"counterexample":{"n":4,"d":12,"states":30,"capacityPerFactor":10,"productCapacity":1000,"threeFactors":false}}
