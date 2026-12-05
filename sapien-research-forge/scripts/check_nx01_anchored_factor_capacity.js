/*
NX-01/G0 | anchored set-family factor capacity and completion gap | 2026-12-05
Parent 444d3146c804358e2afb7f3c7229d72cc5c2b22a; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Status: independent analytic derivation and finite experiment; no machine-formal proof, no priority claim.
Contract: nonempty F subset 2^[d], d>=2, with {i} and [d] minus {i} in F for every i. Source is F ordered by inclusion, positive pins only. A factor is a monotone map f:F->W into a reflexive transitive target relation, with |W|<=k. Portfolio jointly reflects every inclusion query. This is not an adaptive physical observation protocol.
THEOREM: define c(S)=|{A intersect S:A in F}|. Exact minimum factor size to refute all anchor pairs indexed by S is c(S); a factor with exactly these refutations also exists. Therefore a portfolio with budgets k_i exists iff [d] can be partitioned into disjoint S_i (empty allowed) with c(S_i)<=k_i.
Proof: For i in S the factor refutes R(f({i}),f([d] minus {i})). If A intersect S differs from B intersect S, orient them so i in A minus B for some i in S. Monotonicity gives R(f({i}),f(A)) and R(f(B),f([d] minus {i})); transitivity prohibits R(f(A),f(B)), hence f(A)!=f(B) by reflexivity. Distinct projections require distinct states. Conversely projection onto S with inclusion as target relation attains c(S) and refutes precisely the selected anchors (for i outside S, empty subset S). Joint coverage of anchors is necessary and sufficient by same sandwich argument. Assign each anchor to one refuting factor, removing overlap never increases c(S). This extends the previous ideal-lattice mechanism to anchored families without lattice closure; the general J(Q) theorem uses principal ideal/complement of principal filter anchors, and is not replaced.
STANDARD EXAMPLE: F consists of singleton and co-singleton subsets (d>=3), order S_d. For r=|S|, c=1 if r=0, 2 if r=1, 4 if r=2, 2d if r=d, 2r+2 otherwise. Count distinct projections: selected singletons and their complements plus empty/full if there are unselected indices; duplicates at r<=2. For r=d all 2d distinct. Thus exact homogeneous portfolio size ceil(d/max{r:c(r)<=k}) for k>=2; heterogeneous iff sum of individual maxima >=d, because capacity only depends on r and is monotone. For k=2d one factor suffices while Boolean completion B_d requires ceil(d/floor(log2(2d))) factors with same capacity; unbounded ratio. This compares two different query domains, not compression of all Boolean states or physical speed.
RED TEAM: F={011,101,110}, no anchors, three-element antichain. Two 2-state equality-target factors encode distinct binary codes and reflect every order. No partition of 3 original coordinates between two factors has projection counts <=2: some block contains >=2 coordinates and hence 3 patterns. Thus anchor precondition cannot be silently removed. Arbitrary monotone representation can synthesize new features beyond given coordinates.
Literature: Fishburn & Trotter, Large dimension and critical pairs, Order 10 (1993) 317-328, https://trotter.math.gatech.edu/papers/87.pdf ; Bergman, https://math.berkeley.edu/~gbergman/papers/poset_dim.pdf ; Baym & West, https://baymlab.hms.harvard.edu/pdfs/smsn.pdf ; Trotter bounded chain factors doi:10.1090/S0002-9939-1975-0373988-0. Classical standard examples and critical pairs; nonexhaustive novelty check. Arbitrary bounded preorder targets, not bounded chains.
Independent finite oracle enumerates every partition of the source states; for each partition computes least reflexive transitive quotient containing forced edges. Any other target relation with same map contains this least relation; it can only lose refutations. Correct oracle minimizes over masks containing requested mask, NOT exactly equal: the first experimental attempt erroneously required exact masks and failed, because least closure can refute extra anchors even when a larger relation with same map realizes exactly the requested mask. The corrected comparison and extra-case count preserve this negative lesson. Explicit projection proves exact-mask attainability analytically. No reliance on factor theorem in quotient oracle. Timings compare small minimum-profile computations with exhaustive oracle, not strong classical optimized end-to-end performance; Date.now coarse. No peak memory, energy, acquisition, dependency or independent verification cost measurement. No Olivia/Corsa execution. Historical OMEGA-006 original AST/translator unavailable, verified external Lean/Coq/cake_lpr executable unavailable, raw GitHub DNS failed in local environment. G0 OPEN/G1 LOCKED; NX-01 PARTIAL. No automatic merge. NEXT: independent formal source-to-wire chain; use anchored-family recognition only under checked precondition; do not treat lattice completion as cost-neutral.
Run: node this_file.js
*/
function run(){
 const start=Date.now(), A=(c,m)=>{if(!c)throw Error(m)}, sub=(a,b)=>(a&b)===a, seq=n=>Array.from({length:n},(_,i)=>i), pop=m=>m.toString(2).replace(/0/g,"").length;
 const count={anchoredFamilies:0,projectionProfiles:0,projectionPairChecks:0,oracleFamilies:0,quotientPartitions:0,atLeastMaskMinima:0,portfolioChecks:0,standardFormulaChecks:0,anchorlessPartitions:0,leastClosureExtraCases:0};
 let timings={oracleMs:0,projectionMs:0}, oracleRows=[];
 function standard(d){let full=(1<<d)-1;return [...new Set(seq(d).flatMap(i=>[1<<i,full^(1<<i)]))].sort((a,b)=>a-b)}
 function profile(F,d){let full=(1<<d)-1;for(let i=0;i<d;i++)A(F.includes(1<<i)&&F.includes(full^(1<<i)),"missing anchor");return seq(1<<d).map(m=>new Set(F.map(x=>x&m)).size)}
 function partitions(n,cb){let f=Array(n).fill(0);function go(i,k){if(i===n){cb(f,k);return}for(let j=0;j<=k;j++){f[i]=j;go(i+1,Math.max(k,j+1))}}go(1,1)}
 function oracle(F,d){
   const edges=[], ia=seq(d).map(i=>F.indexOf(1<<i)), ib=seq(d).map(i=>F.indexOf(((1<<d)-1)^(1<<i)));
   F.forEach((x,i)=>F.forEach((y,j)=>{if(sub(x,y))edges.push([i,j])}));
   let mins=Array(1<<d).fill(Infinity), total=0;
   partitions(F.length,(f,k)=>{let rows=seq(k).map(i=>1<<i);for(const [i,j] of edges)rows[f[i]]|=1<<f[j];for(let h=0;h<k;h++)for(let i=0;i<k;i++)if(rows[i]>>h&1)rows[i]|=rows[h];
     let m=0;for(let i=0;i<d;i++)if(!(rows[f[ia[i]]]>>f[ib[i]]&1))m|=1<<i;
     mins[m]=Math.min(mins[m],k);total++;
   });
   const atLeast=mins.map((_,m)=>Math.min(...mins.filter((v,t)=>sub(m,t))));
   return {mins,atLeast,total};
 }
 function partitionFeasible(cost,d,ks){function go(i,left){if(i===ks.length)return left===0;for(let m=left;;m=(m-1)&left){if(cost[m]<=ks[i]&&go(i+1,left^m))return true;if(m===0)break}return false}return go(0,(1<<d)-1)}
 function coverFeasible(mins,d,ks){let reach=new Set([0]);for(const k of ks){let next=new Set;for(const a of reach)mins.forEach((v,b)=>{if(v<=k)next.add(a|b)});reach=next}return reach.has((1<<d)-1)}
 const small=[];
 for(let d of [3,4]){
   const full=(1<<d)-1, base=standard(d), optional=seq(1<<d).filter(x=>!base.includes(x));
   for(let z=0;z<1<<optional.length;z++){
      const F=base.concat(optional.filter((_,i)=>z>>i&1)).sort((a,b)=>a-b), p=profile(F,d);count.anchoredFamilies++;
      for(let m=0;m<=full;m++){
        count.projectionProfiles++;
        for(const x of F)for(const y of F){
          const projected=sub(x&m,y&m);
          A(projected===((x&(~y)&m)===0),"projected order");
          if(!projected){const bit=(x&~y&m)&-(x&~y&m);A(sub(bit,x)&&sub(y,full^bit)&&!sub(bit&m,(full^bit)&m),"anchor sandwich")}
          count.projectionPairChecks++;
        }
      }
      if(d===3||z===0)small.push({d,F});
   }
 }
 small.push({d:4,F:standard(4).concat([0,15]).sort((a,b)=>a-b)},{d:5,F:standard(5)});
 for(const {d,F} of small){
    let t=Date.now(), o=oracle(F,d);timings.oracleMs+=Date.now()-t;
    t=Date.now();let p=profile(F,d);timings.projectionMs+=Date.now()-t;
    count.oracleFamilies++;count.quotientPartitions+=o.total;
    for(let m=0;m<p.length;m++){A(o.atLeast[m]===p[m],"minimum mismatch "+JSON.stringify({d,F,m,observed:o.atLeast[m],expected:p[m]}));count.atLeastMaskMinima++;if(o.mins[m]!==p[m])count.leastClosureExtraCases++}
    for(let k=1;k<=Math.min(8,F.length);k++)for(let l=1;l<=Math.min(8,F.length);l++)for(const ks of [[k],[k,l],[k,l,2]]){
       A(partitionFeasible(p,d,ks)===coverFeasible(o.mins,d,ks),"portfolio mismatch");count.portfolioChecks++;
    }
    oracleRows.push({d,states:F.length,partitions:o.total,minimaByMask:p});
 }
 function closed(d,r){if(r===0)return 1;if(r===1)return 2;if(r===2)return 4;if(r===d)return 2*d;return 2*r+2}
 for(let d=3;d<=12;d++){
   const F=standard(d),p=profile(F,d);
   p.forEach((v,m)=>{A(v===closed(d,pop(m)),"standard formula");count.standardFormulaChecks++})
 }
 const anti=[3,5,6],codes=[0,1,2];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)A(sub(anti[i],anti[j])===seq(2).every(b=>((codes[i]>>b)&1)===((codes[j]>>b)&1)),"antichain embedding");
 for(let m=0;m<8;m++){let a=new Set(anti.map(x=>x&m)).size,b=new Set(anti.map(x=>x&(7^m))).size;A(a>2||b>2,"anchorless partition unexpectedly works");count.anchorlessPartitions++}
 let rejected=false;try{profile(anti,3)}catch(e){rejected=true}A(rejected,"anchor precondition not checked");
 return {count,timings,oracleRows,example:{dimension:32,capacity:64,standardFactors:1,booleanFactors:Math.ceil(32/Math.floor(Math.log2(64))),standardStates:64,booleanStates:2**32},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(run(),null,2));
// Recorded execution: {"count":{"anchoredFamilies":260,"projectionProfiles":4128,"projectionPairChecks":599600,"oracleFamilies":7,"quotientPartitions":242187,"atLeastMaskMinima":96,"portfolioChecks":1170,"standardFormulaChecks":8184,"anchorlessPartitions":8,"leastClosureExtraCases":9},"timings":{"oracleMs":1997,"projectionMs":0},"oracleRows":[{"d":3,"states":6,"partitions":203,"minimaByMask":[1,2,2,4,2,4,4,6]},{"d":3,"states":7,"partitions":877,"minimaByMask":[1,2,2,4,2,4,4,7]},{"d":3,"states":7,"partitions":877,"minimaByMask":[1,2,2,4,2,4,4,7]},{"d":3,"states":8,"partitions":4140,"minimaByMask":[1,2,2,4,2,4,4,8]},{"d":4,"states":8,"partitions":4140,"minimaByMask":[1,2,2,4,2,4,4,8,2,4,4,8,4,8,8,8]},{"d":4,"states":10,"partitions":115975,"minimaByMask":[1,2,2,4,2,4,4,8,2,4,4,8,4,8,8,10]},{"d":5,"states":10,"partitions":115975,"minimaByMask":[1,2,2,4,2,4,4,8,2,4,4,8,4,8,8,10,2,4,4,8,4,8,8,10,4,8,8,10,8,10,10,10]}],"example":{"dimension":32,"capacity":64,"standardFactors":1,"booleanFactors":6,"standardStates":64,"booleanStates":4294967296},"elapsedMs":2144}
