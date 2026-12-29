/*
NX-01/P3, 2026-12-29. Synthetic independent derivation, not historical OMEGA-006 or LRAT.
Parent d010c086350778f9b96356bce40cca22bf050dcb; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: q=2m >=2, hidden residue s in Z_q. First input s, second input t in Z_q,
transition modular addition, terminal bit 1[(s+t) mod q < m].
Probe b=-t is a half-interval [b,b+m) mod q. Repeated probes require independent
reset/read of the same hidden residue or nondestructive access. All q labels
available, deterministic noiseless, positive state-independent costs c_b.
No full history recovery claim; target is exact residual/phase class.
All q residual functions are distinct: two different residues have a clockwise
arc of length at most m between them (choose orientation); the boundary classes
mod m along that arc are distinct. One test with one such boundary changes exactly
once across the arc. Thus q states necessary (deterministic one-pass fixed cut),
and modular-sum state gives q sufficient. Even though terminal output is binary.
Fixed batch: adjacent states b-1,b differ on precisely labels b and b+m.
Every separating batch must hit all m disjoint label pairs. Conversely one
test per pair distinguishes all states by the short-arc argument. Therefore
optimal weighted fixed cost = sum_{b=0}^{m-1} min(c_b,c_{b+m}).
This is a two-direction certificate; each missing pair has an explicit twin.
Adaptive: first probe splits cycle into two arcs of length m. Every nonconstant
subsequent probe on a contiguous arc of length <=m has exactly one internal
boundary, and both complementary labels induce the same cut. Any internal
boundary is realizable, with cheapest cost w_b=min(c_b,c_{b+m}).
Thus exact weighted minimax DP V(a,1)=0,
V(a,l)=min_{1<=j<l}[w_{(a+j) mod m}+max(V(a,j),V(a+j,l-j))],
indices a modulo q. Root min_b w_b+max(V(b,m),V(b+m,m)), b<m.
Induction on arc length proves both directions (all admissible informative
probes enumerated; selected splits realizable). Constant probes are useless
under positive costs; repeating a label adds no information. A previously used
probe is constant on its descendants, so unused-label bookkeeping unnecessary.
With unit costs, arbitrary balanced internal cuts attain ceil(log2 q) worst-case
reads; binary leaf counting gives lower bound. Fixed batch requires q/2.
DP table O(q^2) entries, O(q^3) unit-cost arithmetic operations; fixed cost O(q)
given implicit source. This is not a measured end-to-end speedup; discovering
the half-interval family from an arbitrary input table is not costed.
Classical context: Kupferman/Lavee/Sickert, Certifying DFA Bounds for Recognition
and Separation (2021), https://arxiv.org/abs/2107.01566 ; de Bontridder et al.,
Branch-and-bound algorithms for the test cover problem (2002),
https://doi.org/10.1007/3-540-45749-6_23 . General test cover and residual
minimality are classical. Exact specialization independently derived here,
novelty priority unestablished; not a proof of P=NP or a general acquisition gap.
Related PR #27 files consulted: equivariant_observation, uniform_discernibility,
ACQUISITION and ACQUISITION-CHAIN, G0-SOURCE-BINDING; those cover other
quotient/measurement conditions. Main README/registry and 14 open PR summaries
compared, not complete code audit of every PR. No original historical packet,
translator, comprehensive evidence bundle, actual Olivia/Corsa execution.
Reproduce: node check_nx01_cyclic_half_interval.js (standard JS, no imports).
Executed exact function below in V8 on six finite q sizes, nine cost profiles
each, with exhaustive fixed subsets and independent literal adaptive DP;
upper policy decoded every hidden state. Counts below are operation/case counts,
not seconds or memory. Discovery, preprocessing time, peak/persistent RAM,
execution latency, independent verification latency, dependency/energy and
physical copy costs NOT MEASURED. No external LRAT/kernel, no G0 closure.
NEXT: test one externally supplied non-half-interval observation contract
against the arc assumption; if no source is available, do not repeat this panel.
G0 OPEN / G1 LOCKED / NX-01 PARTIAL.
Actual V8 output: {"status":"ANALYTIC_PLUS_FINITE_NOT_FORMAL","seed":20261229,"rows":[{"q":2,"residualWidth":2,"unit":{"fixed":1,"adaptive":1},"weightedProfiles":9,"strictGapProfiles":0,"maxGap":0,"coverCount":3},{"q":4,"residualWidth":4,"unit":{"fixed":2,"adaptive":2},"weightedProfiles":9,"strictGapProfiles":0,"maxGap":0,"coverCount":9},{"q":6,"residualWidth":6,"unit":{"fixed":3,"adaptive":3},"weightedProfiles":9,"strictGapProfiles":0,"maxGap":0,"coverCount":27},{"q":8,"residualWidth":8,"unit":{"fixed":4,"adaptive":3},"weightedProfiles":9,"strictGapProfiles":9,"maxGap":11,"coverCount":81},{"q":10,"residualWidth":10,"unit":{"fixed":5,"adaptive":4},"weightedProfiles":9,"strictGapProfiles":9,"maxGap":15,"coverCount":243},{"q":12,"residualWidth":12,"unit":{"fixed":6,"adaptive":4},"weightedProfiles":9,"strictGapProfiles":9,"maxGap":21,"coverCount":729}],"counts":{"truthCells":364,"pairs":161,"subsets":5460,"profiles":54,"negative":21,"oracleNodes":1314,"intervalCells":1260}}
*/
function panel(){
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const rows=[];let truthCells=0,pairs=0,subsets=0,profiles=0,negative=0,oracleNodes=0,intervalCells=0;
  let seed=20261229;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 1+(seed%19)};
  for(const q of [2,4,6,8,10,12]){
    const m=q/2,F=(1<<q)-1;
    // Typed source: first letter s, second letter t, terminal bit.
    const X=Array.from({length:q},(_,s)=>Array.from({length:q},(_,b)=>Number((s-b+q)%q<m)));
    const masks=Array.from({length:q},(_,b)=>X.reduce((z,r,s)=>z|(r[b]<<s),0));
    const signatures=P=>X.map(r=>r.map((x,b)=>(P>>b&1)?String(x):"").join(""));
    for(let s=0;s<q;s++)for(let t=0;t<q;t++){
      assert(X[s][(q-t)%q]===Number((s+t)%q<m),"source/observation");truthCells++;
    }
    assert(new Set(signatures(F)).size===q,"q residuals");
    for(let s=0;s<q;s++)for(let t=s+1;t<q;t++){assert(X[s].some((x,b)=>x!==X[t][b]),"q-1 lower bound");pairs++;}
    for(let b=0;b<m;b++){
      const a=(b+q-1)%q;
      assert(X[a].every((x,i)=>(x!==X[b][i])===(i===b||i===b+m)),"boundary pair");
      assert(new Set(signatures(F^(1<<b)^(1<<(b+m)))).size<q,"missing boundary");negative++;
    }
    const covers=[];
    for(let P=0;P<=F;P++){
      const ok=new Set(signatures(P)).size===q;
      let structural=true;for(let b=0;b<m;b++)if(!(P&((1<<b)|(1<<(b+m)))))structural=false;
      assert(ok===structural,"cover iff boundary hitting");
      if(ok)covers.push(P);subsets++;
    }
    const costs=[Array(q).fill(1),...Array.from({length:8},()=>Array.from({length:q},rnd))];
    let unit=null,strict=0,maxGap=0;
    for(const c of costs){
      const w=Array.from({length:m},(_,b)=>Math.min(c[b],c[b+m]));
      const fixed=w.reduce((a,b)=>a+b,0);
      const fixedRef=Math.min(...covers.map(P=>c.reduce((a,x,b)=>a+((P>>b&1)?x:0),0)));
      assert(fixed===fixedRef,"fixed weighted");
      // Direct classical exact adaptive version-space DP, with literal masks.
      const memo=new Map();
      function oracle(B){
        if((B&(B-1))===0)return 0;
        if(memo.has(B))return memo.get(B);
        let v=Infinity;
        for(let b=0;b<q;b++){
          const L=B&masks[b],R=B&~masks[b];
          if(L&&R)v=Math.min(v,c[b]+Math.max(oracle(L),oracle(R)));
        }
        memo.set(B,v);return v;
      }
      const ref=oracle(F);oracleNodes+=memo.size;
      // Arc-index DP. State (start,length) is sufficient after first read.
      const V=Array.from({length:q},()=>Array(m+1).fill(0));
      const A=Array.from({length:q},()=>Array(m+1).fill(0));
      for(let l=2;l<=m;l++)for(let a=0;a<q;a++){
        let z=Infinity,jj=0;
        for(let j=1;j<l;j++){
          const b=(a+j)%q, val=w[b%m]+Math.max(V[a][j],V[b][l-j]);
          if(val<z){z=val;jj=j;}
        }
        V[a][l]=z;A[a][l]=jj;intervalCells++;
      }
      let adaptive=Infinity,root=0;
      for(let b=0;b<m;b++){
        const val=w[b]+Math.max(V[b][m],V[b+m][m]);
        if(val<adaptive){adaptive=val;root=b;}
      }
      assert(adaptive===ref&&adaptive<=fixed,"adaptive weighted");
      // Check the generated upper policy literally on every possible hidden state.
      const cheap=b=>c[b%m]<=c[b%m+m]?b%m:b%m+m;
      let maxCost=0;
      for(let s=0;s<q;s++){
        let b=cheap(root),paid=c[b],a=X[s][b]?b:(b+m)%q,l=m;
        while(l>1){
          const j=A[a][l],split=(a+j)%q,t=cheap(split);paid+=c[t];
          // X[a] tells which side of the binary observation is the left arc.
          if(X[s][t]===X[a][t])l=j;else{a=split;l-=j;}
        }
        assert(a===s,"policy literal decoding");maxCost=Math.max(maxCost,paid);
      }
      assert(maxCost===adaptive,"policy cost");
      if(!profiles||c.every(x=>x===1)){
        assert(fixed===m&&adaptive===Math.ceil(Math.log2(q)),"unit optimum");
        unit={fixed,adaptive};
      }
      if(fixed>adaptive)strict++;maxGap=Math.max(maxGap,fixed-adaptive);profiles++;
    }
    rows.push({q,residualWidth:q,unit,weightedProfiles:costs.length,strictGapProfiles:strict,maxGap,coverCount:covers.length});
  }
  return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",seed:20261229,rows,counts:{truthCells,pairs,subsets,profiles,negative,oracleNodes,intervalCells}};
}
console.log(JSON.stringify(panel(),null,2));
