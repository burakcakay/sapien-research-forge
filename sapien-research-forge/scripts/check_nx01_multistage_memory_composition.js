/*
NX-01 P3/G0, 2026-12-10. Parent faab5293bb0528270e240fc5fc79ff43d2974c7b; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: nonempty explicit finite partial function rows (a,b,c,q), three fixed reads, no erasures, deterministic zero-error, read-only model/code, only memory state between reads. No extra observation, side channel, adaptive schedule or cost change. Output is q, not full identity unless q specifies it.

Analytic proof candidate (independent derivation, no priority): for a fixed first encoder E:A->[k], group rows by (E(a),b,c). Contradictory q in a group makes E impossible. Otherwise form graph H_E on reachable (E(a),b) with edge iff a shared c yields differing q. A second-state transition and decoder exist with <=l states iff H_E is l-colorable: necessity by identical decoder input, sufficiency by proper coloring and well-defined raw decoder. Enumerating canonical E therefore exactly decides joint width (k,l), not a polynomial-time general algorithm. A raw execution certificate independently verifies every row without reconstructing H_E. On complete Cartesian support, residual function equality at each cut is an equivalence/right congruence; unequal residuals differ on a common suffix, and equal residuals remain equal after any next symbol, so independently minimal cut widths compose. On partial support this fails.

Unbounded obstruction family: take any simple graph G with at least one edge, use a distinct prefix a for each oriented edge incidence, common anchor h, and b=vertex, c=edge, q=0/1 for its endpoints. For each incidence add two rows sharing a fresh b tag and c tag, one for a with q=0 and one for h with q=1. Cut 1 conflict graph is exactly a star, cut 2 on full prefixes is a matching, so both independent widths equal 2. Any first encoder with <=2 states must put all incidences opposite h. Then second-state transitions on vertex symbols are a proper coloring of G (edge endpoints share c and have differing q). Conversely any proper coloring realizes the second width chi(G), using two existing colors on private anchor tags. A three-state first encoder splits incidences by endpoint output and reserves a third state for h; two second states then suffice. Thus exact Pareto frontier is (2,chi(G)) and (3,2) (coincident/dominated points removed when chi=2). For K_n n>=3, independently predicted widths (2,2) are impossible; constrained second width n, arbitrary gap, whereas uniform width 3 suffices (2 bits). This is not an unbounded gap in uniform width; no P=NP claim. NP-completeness of fixed first width 2 / second width 3 by graph 3-colorability and polynomial table witnesses. Proof uses source tags and graph lower bound; no external LRAT checker or formal proof.

Literature: Paull/Unger 1959 DOI 10.1109/TEC.1959.5222697 (bibliography/abstract only); McCluskey 1962 DOI 10.1002/j.1538-7305.1962.tb00491.x; Kam et al. Berkeley ERL-96-17 (1996), compatible sets/closed covers. Classical incomplete FSM minimization; exact scoped family is independently derived, not a priority claim.
Tests: all 6560 nonempty partial 2x2x2 binary target tables, four budgets vs independent complete encoder/transition enumeration, all 256 complete tables additionally verify residual composition. All 1094 nonempty-edge labeled simple graphs n=2..5 via obstruction family, independent raw chi, raw upper witnesses and explicit lower binding; five clique panels. The raw lower binder only verifies sufficient anchor/edge claims, not general graph completeness. Actual finite synthetic runs only. No held-out real-world benchmark, no equal-assurance speed claim. Timing single V8 run. No external Lean/CakePB, no Olivia/Corsa execution; prior signed-coloring LRAT source read but not integrated. OMEGA-006 original provenance UNKNOWN, G0 OPEN/G1 LOCKED, NX-01 PARTIAL. Energy, peak RAM, discovery cost, dependency audit, production integration, general benchmark NOT MEASURED. NEXT: source-bound LRAT on H_E for fixed E, and joint SAT proof with shared transition variables; no independent cut certificates presented as global optimality. No merge.
*/
function research(){
  "use strict";
  const assert=(x,m)=>{if(!x)throw Error(m)}, range=n=>Array.from({length:n},(_,i)=>i), key=(...x)=>JSON.stringify(x);
  const counts={cubeScopes:0,budgetComparisons:0,directMachines:0,graphSearchNodes:0,sourceGraphs:0,upperWitnesses:0,lowerWitnesses:0,mutantsRejected:0,fullCubes:0};
  function verify(rows,e,t,d,k,l){ // independent raw execution; no graph construction
    if(!Number.isInteger(k)||!Number.isInteger(l)||k<1||l<1)return false;
    for(const [a,b,c,q] of rows){const s=e.get(a);if(!Number.isInteger(s)||s<0||s>=k)return false;
      const r=t.get(key(s,b));if(!Number.isInteger(r)||r<0||r>=l||d.get(key(r,c))!==q)return false;}
    return true;
  }
  function quotient(rows,e){
    const v=[],index=new Map(),buckets=new Map();
    for(const [a,b,c,q] of rows){const p=key(e.get(a),b);if(!index.has(p)){index.set(p,v.length);v.push(p);}
      if(!buckets.has(c))buckets.set(c,new Map());const m=buckets.get(c),i=index.get(p);
      if(m.has(i)&&m.get(i)!==q)return null;m.set(i,q);}
    const adj=v.map(()=>new Set());
    for(const m of buckets.values()){const entries=[...m];for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){const [u,x]=entries[i],[w,y]=entries[j];if(x!==y){adj[u].add(w);adj[w].add(u);}}}
    return {v,adj};
  }
  function color(adj,l){
    const z=adj.map(()=>-1),order=range(adj.length).sort((i,j)=>adj[j].size-adj[i].size);
    function rec(i,used){counts.graphSearchNodes++;if(i===order.length)return true;const u=order[i];
      for(let c=0;c<Math.min(l,used+1);c++){if([...adj[u]].some(v=>z[v]===c))continue;z[u]=c;if(rec(i+1,Math.max(used,c+1)))return true;z[u]=-1;}return false;}
    return rec(0,0)?z:null;
  }
  function makeWitness(rows,e,t){
    const d=new Map();for(const [a,b,c,q] of rows){const p=key(t.get(key(e.get(a),b)),c);if(d.has(p)&&d.get(p)!==q)return null;d.set(p,q);}return {e,t,d};
  }
  function graphSolve(rows,k,l){
    const A=[...new Set(rows.map(x=>x[0]))],e=new Map();
    function visit(i,used){if(i===A.length){const g=quotient(rows,e);if(!g)return null;const z=color(g.adj,l);if(!z)return null;
        const t=new Map(g.v.map((v,j)=>[v,z[j]])),w=makeWitness(rows,new Map(e),t);assert(w&&verify(rows,w.e,w.t,w.d,k,l),"graph witness");return w;}
      for(let c=0;c<Math.min(k,used+1);c++){e.set(A[i],c);const w=visit(i+1,Math.max(used,c+1));if(w)return w;}return null;}
    return visit(0,0);
  }
  // Independent brute-force oracle: enumerate complete encoder/transition tables, then check raw output consistency.
  function direct(rows,k,l){
    for(let aCode=0;aCode<k*k;aCode++){const a=[aCode%k,Math.floor(aCode/k)];
      for(let tCode=0;tCode<l**(2*k);tCode++){counts.directMachines++;let code=tCode;const t=[];for(let i=0;i<2*k;i++){t.push(code%l);code=Math.floor(code/l);}
        const d=new Map();let ok=true;for(const [x,b,c,q] of rows){const p=t[2*a[x]+b]*2+c;if(d.has(p)&&d.get(p)!==q){ok=false;break;}d.set(p,q);}if(ok)return true;}}
    return false;
  }
  const hist={};let t0=Date.now();
  for(let mask=1;mask<3**8;mask++){let z=mask,rows=[];for(let j=0;j<8;j++){const v=z%3;z=Math.floor(z/3);if(v)rows.push([j>>2,(j>>1)&1,j&1,v-1]);}
    counts.cubeScopes++;if(rows.length===8)counts.fullCubes++;
    let bits="";for(const [k,l] of [[1,1],[1,2],[2,1],[2,2]]){const w=graphSolve(rows,k,l),r=direct(rows,k,l);assert(!!w===r,"cube mismatch");counts.budgetComparisons++;bits+=r?"1":"0";}hist[bits]=(hist[bits]||0)+1;
    // On complete Cartesian supports local residual counts compose exactly.
    if(rows.length===8){const u=new Set(range(2).map(a=>key(...rows.filter(x=>x[0]===a).map(x=>x[3])))).size;
      const v=new Set(range(4).map(p=>key(...rows.filter(x=>2*x[0]+x[1]===p).map(x=>x[3])))).size;
      assert(graphSolve(rows,u,v),"rectangle composition");}
  }
  const cubeMs=Date.now()-t0;
  // Arbitrary graph obstruction: h is a common opposite-color anchor, unique tags per incidence.
  function family(n,edges){const rows=[],inc=[];for(let i=0;i<edges.length;i++)for(let q=0;q<2;q++){const a=2*i+q+1,b=edges[i][q],tag=n+2*i+q,c=edges.length+2*i+q;inc.push({a,b,q,tag,c});rows.push([a,b,i,q],[a,tag,c,0],[0,tag,c,1]);}return {rows,inc};}
  // Verify a source-derived lower certificate for k=2 without trusting the constructed graph.
  function lower(rows,n,edges){
    const bySuffix=new Map(),byC=new Map(),A=new Set();
    for(const [a,b,c,q] of rows){A.add(a);const s=key(b,c);if(!bySuffix.has(s))bySuffix.set(s,[]);bySuffix.get(s).push([a,q]);if(!byC.has(c))byC.set(c,[]);byC.get(c).push([a,b,q]);}
    const opposite=new Set();for(const g of bySuffix.values())for(const [a,q] of g)for(const [b,r] of g)if(q!==r){if(a===0&&b!==0)opposite.add(b);if(b===0&&a!==0)opposite.add(a);}
    if(opposite.size!==A.size-1)return false;
    for(let i=0;i<edges.length;i++){const [u,v]=edges[i],g=byC.get(i)||[];
      if(!g.some(([a,b,q])=>a!==0&&opposite.has(a)&&b===u&&q===0)||!g.some(([a,b,q])=>a!==0&&opposite.has(a)&&b===v&&q===1))return false;}
    return true;
  }
  function upper(rows,inc,labels,k,l){const e=new Map([[0,k-1]]),t=new Map();for(const x of inc)e.set(x.a,k===2?0:x.q);
    for(const x of inc){t.set(key(e.get(x.a),x.b),k===2?labels[x.b]:x.q);t.set(key(e.get(x.a),x.tag),0);t.set(key(k-1,x.tag),1);}
    const w=makeWitness(rows,e,t);assert(w&&verify(rows,e,t,w.d,k,l),"family upper");counts.upperWitnesses++;
    const bad=new Map(w.d),p=key(t.get(key(e.get(rows[0][0]),rows[0][1])),rows[0][2]);bad.set(p,1-bad.get(p));assert(!verify(rows,e,t,bad,k,l),"bad decoder");counts.mutantsRejected++;}
  // Independent raw enumeration of graph label assignments, not the DSATUR-like routine.
  function rawChi(n,edges){for(let l=1;l<=n;l++){for(let code=0;code<l**n;code++){let z=code,a=[];for(let i=0;i<n;i++){a.push(z%l);z=Math.floor(z/l);}if(edges.every(([u,v])=>a[u]!==a[v]))return {l,a};}}throw Error("chi");}
  t0=Date.now();const familyHist={};
  for(let n=2;n<=5;n++){const pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
    for(let m=1;m<2**pairs.length;m++){const edges=pairs.filter((_,i)=>m&(1<<i)),{rows,inc}=family(n,edges),g=rawChi(n,edges);counts.sourceGraphs++;
      assert(lower(rows,n,edges),"source lower");counts.lowerWitnesses++;
      // Verify the separate cut-2 graph consists of disjoint edges.
      const identity=new Map(rows.map(x=>[x[0],x[0]])),p=quotient(rows,identity);assert(p&&p.adj.every(a=>a.size===1),"matching");
      const forced=new Map(rows.map(x=>[x[0],x[0]===0?1:0])),f=quotient(rows,forced);assert(f,"forced quotient");
      assert(!!color(f.adj,g.l)&&!color(f.adj,g.l-1),"exact forced width");
      upper(rows,inc,g.a,2,g.l);upper(rows,inc,g.a,3,2);
      const broken=rows.slice(0,2);assert(!lower(broken,n,edges),"lower missing support");counts.mutantsRejected++;
      familyHist[g.l]=(familyHist[g.l]||0)+1;
    }}
  const familyMs=Date.now()-t0,panels=[];
  for(const n of [3,8,16,32,64]){const edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);const {rows,inc}=family(n,edges);assert(lower(rows,n,edges),"clique lower");counts.lowerWitnesses++;upper(rows,inc,range(n),2,n);upper(rows,inc,range(n),3,2);
    panels.push({n,rows:rows.length,localWidths:[2,2],exactPareto:[[2,n],[3,2]],bitsAtFirstWidth2:[1,Math.ceil(Math.log2(n))],minUniformBits:2,serializedRowsBytes:JSON.stringify(rows).length});}
  return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_NOT_FORMAL",counts,cubeHist:hist,familyHist,cubeMs,familyMs,panels};
}
console.log(JSON.stringify(research(),null,2));
/* Recorded V8 execution:
{
  "status": "ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_NOT_FORMAL",
  "counts": {
    "cubeScopes": 6560,
    "budgetComparisons": 26240,
    "directMachines": 189856,
    "graphSearchNodes": 86196,
    "sourceGraphs": 1094,
    "upperWitnesses": 2198,
    "lowerWitnesses": 1099,
    "mutantsRejected": 3292,
    "fullCubes": 256
  },
  "cubeHist": {
    "1111": 960,
    "0101": 1440,
    "0001": 2984,
    "0000": 1176
  },
  "familyHist": {
    "2": 422,
    "3": 605,
    "4": 66,
    "5": 1
  },
  "cubeMs": 934,
  "familyMs": 482,
  "panels": [
    {
      "n": 3,
      "rows": 18,
      "localWidths": [
        2,
        2
      ],
      "exactPareto": [
        [
          2,
          3
        ],
        [
          3,
          2
        ]
      ],
      "bitsAtFirstWidth2": [
        1,
        2
      ],
      "minUniformBits": 2,
      "serializedRowsBytes": 181
    },
    {
      "n": 8,
      "rows": 168,
      "localWidths": [
        2,
        2
      ],
      "exactPareto": [
        [
          2,
          8
        ],
        [
          3,
          2
        ]
      ],
      "bitsAtFirstWidth2": [
        1,
        3
      ],
      "minUniformBits": 2,
      "serializedRowsBytes": 2031
    },
    {
      "n": 16,
      "rows": 720,
      "localWidths": [
        2,
        2
      ],
      "exactPareto": [
        [
          2,
          16
        ],
        [
          3,
          2
        ]
      ],
      "bitsAtFirstWidth2": [
        1,
        4
      ],
      "minUniformBits": 2,
      "serializedRowsBytes": 10047
    },
    {
      "n": 32,
      "rows": 2976,
      "localWidths": [
        2,
        2
      ],
      "exactPareto": [
        [
          2,
          32
        ],
        [
          3,
          2
        ]
      ],
      "bitsAtFirstWidth2": [
        1,
        5
      ],
      "minUniformBits": 2,
      "serializedRowsBytes": 44783
    },
    {
      "n": 64,
      "rows": 12096,
      "localWidths": [
        2,
        2
      ],
      "exactPareto": [
        [
          2,
          64
        ],
        [
          3,
          2
        ]
      ],
      "bitsAtFirstWidth2": [
        1,
        6
      ],
      "minUniformBits": 2,
      "serializedRowsBytes": 202657
    }
  ]
}
*/
