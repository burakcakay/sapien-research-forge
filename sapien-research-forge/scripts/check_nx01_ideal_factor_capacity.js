/*
NX-01/G0: exact countermodel-portfolio capacity for finite distributive lattices, 2026-12-05.
Parent f3594acf4633fc2776f97f3900823ff58883acda; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR 27.
Different contract from signed-preorder minimum carrier: source consists ONLY of positive ground order pins on L=J(Q), the ideals of a finite nonempty poset Q. Every factor model is a monotone map f_i:L -> W_i with W_i a reflexive transitive relation of at most k_i>=1 states. A fixed portfolio must reflect order jointly: A subset B iff for ALL i R_i(f_i(A),f_i(B)). Negative pairs are separate external countermodel requests, not simultaneously imposed negative source pins. No adaptive protocol or physical copy claim.
THEOREM (analytic, not machine formal): portfolio exists iff Q admits a partition Q=disjoint union S_i (empty blocks allowed) with |J(Q restricted to S_i)|<=k_i for every i.
Proof: For p in Q put a_p=down(p), b_p=Q minus up(p). Both are ideals, a_p not subset b_p. Choose one factor i refuting this pair and assign p to S_i. If A intersect S_i and B intersect S_i differ, orient A,B so p in (A minus B) intersect S_i. Then a_p subset A and B subset b_p. Monotonicity and transitivity imply R_i(f_i(A),f_i(B)) would force R_i(f_i(a_p),f_i(b_p)), contradiction. In particular the two factor images cannot even be equivalent, by reflexivity. Restriction of global ideals to S_i realizes every induced ideal D: take its downward closure in Q; intersection with S_i is D. Hence at least |J(Q|S_i)| distinct target states required. Conversely choose W_i=J(Q|S_i) ordered by inclusion and f_i(A)=A intersect S_i. These maps preserve order and jointly reflect it because blocks cover Q. Thus lower/upper exact. Even for arbitrary portfolio, one critical pair per p suffices for full reflection (other direction given by monotonicity).
Corollary Boolean lattice on d independent generators: exact capacity iff sum_i floor(log2 k_i)>=d. Homogeneous k>=2: t_min=ceil(d/floor(log2 k)); k=1 cannot separate any nontrivial lattice. Example d=12,k=6: cardinality bound 5 insufficient (6^5>=4096), exact 6. Chain Q on d points: induced ideal count |S|+1, so exact iff sum_i(k_i-1)>=d. The two families show cardinality vs order constraints; not universal compression. A single fully signed Boolean source still requires 2^d states, not a portfolio of individually invalid signed models.
Related classical results: Trotter, A note on Dilworth's embedding theorem, Proc AMS 52 (1975) 33-39, doi:10.1090/S0002-9939-1975-0373988-0 (bounded chain factors); Habib et al., Computational aspects of the 2-dimension of partially ordered sets, doi:10.1016/j.tcs.2003.10.029. This is independent derivation/transfer with arbitrary bounded preorder factors; no priority claim; literature search nonexhaustive.
Tests: all distinct naturally labelled posets on 1..3 generators (not all labelled permutations), all maps to k<=4, target preorder enumeration n<=2,k<=3, all ordered portfolios of lengths 1..3 caps 1..4, and explicit larger Boolean projections. Least image relation is closure of all forced edges; any valid target relation contains it. No timing comparison, no physical observation acquisition, no formal checker, no actual Olivia/Corsa invocation. Discovery/precomputation/read/verification separately, peak RAM/energy/dependency auth/equal-assurance performance NOT MEASURED; aggregate finite test time only.
External checker blocker: pinned cake_lpr 033aad53d1733bd4b8ca41cf6f1b5fb5d84f8de2 assembly text retrieved via GitHub connector (2,839,456 characters); manifest lists SHA256 d20ceae0d8fe973a03a1ba8db623b2594161721ab9091305ae60cd581dcc78f7, but bytes not transferred to local compiler nor checksum independently recomputed. Direct raw and archive URL retrieval failed; Lean/Coq/cake_lpr executables absent. Historical OMEGA-006 source/translator not recovered. G0 OPEN/G1 LOCKED, NX-01 PARTIAL. Do not confuse portfolio theorem with proof kernel closure. NEXT: verified source-to-wire chain; for portfolio apply exact partition certificate to actual held-out contracts, compare against strong partition/packing reference with equal output and assurance before promotion. No merge.
Run: node this_file.js
*/
function run(){
 const start=Date.now(), A=(x,m)=>{if(!x)throw Error(m)}, seq=n=>Array.from({length:n},(_,i)=>i), sub=(a,b)=>(a&b)===a;
 const count={posets:0,profileCapacityPairs:0,maps:0,criticalMaskChecks:0,projectionCollisionChecks:0,attainableMasks:0,explicitTargetPreorders:0,explicitTargetMapChecks:0,portfolioChecks:0,constructedBooleanPairChecks:0};
 function closure(r,k){r=r.slice();for(let h=0;h<k;h++)for(let i=0;i<k;i++)if(r[i]>>h&1)r[i]|=r[h];return r}
 function posets(n){let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);let uniq=new Map;for(let s=0;s<2**edges.length;s++){let r=seq(n).map(i=>1<<i);edges.forEach(([i,j],h)=>{if(s>>h&1)r[i]|=1<<j});r=closure(r,n);uniq.set(r.join(","),r)}return [...uniq.values()]}
 function data(r){const n=r.length,full=(1<<n)-1,down=seq(n).map(p=>seq(n).reduce((a,q)=>a|((r[q]>>p&1)<<q),0)),I=seq(1<<n).filter(s=>seq(n).every(p=>!(s>>p&1)||sub(down[p],s))),ends=seq(n).map(p=>[I.indexOf(down[p]),I.indexOf(full^r[p])]),pairs=[];for(let a=0;a<I.length;a++)for(let b=0;b<I.length;b++)if(sub(I[a],I[b]))pairs.push([a,b]);let sizes=seq(1<<n).map(mask=>new Set(I.map(s=>s&mask)).size);
 // Independent induced-order ideal census, not merely projected full ideals.
 for(let m=0;m<=full;m++){let s=0;for(let x=0;x<=full;x++)if(sub(x,m)&&seq(n).every(p=>!(x>>p&1)||sub(down[p]&m,x)))s++;A(s===sizes[m],"ideal restriction surjectivity")}
 return {n,full,I,ends,pairs,sizes}}
 function maps(k,len,fn){let a=Array(len).fill(0);function go(i){if(i===len){fn(a);return}for(let j=0;j<k;j++){a[i]=j;go(i+1)}}go(0)}
 function maskOf(d,f,r){return d.ends.reduce((m,[a,b],p)=>m|((1-(r[f[a]]>>f[b]&1))<<p),0)}
 function targetPreorders(k){let e=[];for(let a=0;a<k;a++)for(let b=0;b<k;b++)if(a!==b)e.push([a,b]);let out=[];for(let x=0;x<2**e.length;x++){let r=seq(k).map(i=>1<<i);e.forEach(([a,b],i)=>{if(x>>i&1)r[a]|=1<<b});if(closure(r,k).every((v,i)=>v===r[i]))out.push(r)}return out}
 const allTargets=seq(3).map(i=>targetPreorders(i+1));count.explicitTargetPreorders=allTargets.reduce((a,x)=>a+x.length,0);
 let profiles=[];
 for(let n=1;n<=3;n++)for(const r of posets(n)){
   count.posets++;let d=data(r),available=[null];
   for(let k=1;k<=4;k++){
     count.profileCapacityPairs++;let have=new Set;
     maps(k,d.I.length,f=>{
       count.maps++;let t=seq(k).map(i=>1<<i);for(const [a,b] of d.pairs)t[f[a]]|=1<<f[b];t=closure(t,k);
       const m=maskOf(d,f,t);have.add(m);count.criticalMaskChecks++;A(d.sizes[m]<=k,"capacity");
       let label=new Map;for(let j=0;j<f.length;j++){let pr=d.I[j]&m;if(label.has(f[j]))A(label.get(f[j])===pr,"collision");else label.set(f[j],pr);count.projectionCollisionChecks++}
     });
     let expected=seq(d.full+1).filter(m=>d.sizes[m]<=k);A(have.size===expected.length&&expected.every(m=>have.has(m)),"exact attainable masks");
     count.attainableMasks+=have.size;available.push(have);
     // Explicit enumeration of all reflexive transitive target relations and all maps
     // for n<=2: independent check of least-image-closure oracle.
     if(n<=2&&k<=3){let independent=new Set;for(const t of allTargets[k-1])maps(k,d.I.length,f=>{count.explicitTargetMapChecks++;if(d.pairs.every(([a,b])=>t[f[a]]>>f[b]&1))independent.add(maskOf(d,f,t))});A(independent.size===have.size&&[...have].every(m=>independent.has(m)),"target oracle")}
   }
   // All ordered capacity lists of length 1..3, caps 1..4. Compare observed
   // cover masks with exhaustive assignments of the join-irreducibles to factors.
   for(let t=1;t<=3;t++)maps(4,t,raw=>{
     const ks=raw.map(x=>x+1);let reach=new Set([0]);for(const k of ks){let next=new Set;for(const a of reach)for(const b of available[k])next.add(a|b);reach=next}
     let feasible=false;maps(t,n,assign=>{let masks=Array(t).fill(0);assign.forEach((i,p)=>masks[i]|=1<<p);if(masks.every((m,i)=>d.sizes[m]<=ks[i]))feasible=true});A(reach.has(d.full)===feasible,"portfolio equivalence");count.portfolioChecks++;
   });
   profiles.push({n,order:r,ideals:d.I.length,attainableByCapacity:available.slice(1).map(x=>x.size)});
 }
 // Larger explicit constructive tests: projections to consecutive blocks.
 for(let n=1;n<=8;n++)for(let k=2;k<=8;k++){
   let b=Math.floor(Math.log2(k)),blocks=[];for(let i=0;i<n;i+=b)blocks.push(((1<<Math.min(b,n-i))-1)<<i);
   A(blocks.length===Math.ceil(n/b),"upper count");for(let x=0;x<1<<n;x++)for(let y=0;y<1<<n;y++){A(sub(x,y)===blocks.every(m=>sub(x&m,y&m)),"reflection");count.constructedBooleanPairChecks++}
 }
 return {count,profiles,example:{d:12,k:6,naiveCardinalityLower:Math.ceil(12/Math.log2(6)),exactFactors:Math.ceil(12/Math.floor(Math.log2(6)))},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(run(),null,2));
// Recorded V8 execution: {"count":{"posets":10,"profileCapacityPairs":40,"maps":90462,"criticalMaskChecks":90462,"projectionCollisionChecks":683044,"attainableMasks":153,"explicitTargetPreorders":34,"explicitTargetMapChecks":3508,"portfolioChecks":840,"constructedBooleanPairChecks":611660},"profiles":[{"n":1,"order":[1],"ideals":2,"attainableByCapacity":[1,2,2,2]},{"n":2,"order":[1,2],"ideals":4,"attainableByCapacity":[1,3,3,4]},{"n":2,"order":[3,2],"ideals":3,"attainableByCapacity":[1,3,4,4]},{"n":3,"order":[1,2,4],"ideals":8,"attainableByCapacity":[1,4,4,7]},{"n":3,"order":[3,2,4],"ideals":6,"attainableByCapacity":[1,4,5,7]},{"n":3,"order":[5,2,4],"ideals":6,"attainableByCapacity":[1,4,5,7]},{"n":3,"order":[7,2,4],"ideals":5,"attainableByCapacity":[1,4,6,7]},{"n":3,"order":[1,6,4],"ideals":6,"attainableByCapacity":[1,4,5,7]},{"n":3,"order":[7,6,4],"ideals":4,"attainableByCapacity":[1,4,7,8]},{"n":3,"order":[5,6,4],"ideals":5,"attainableByCapacity":[1,4,6,7]}],"example":{"d":12,"k":6,"naiveCardinalityLower":5,"exactFactors":6},"elapsedMs":934}
