"use strict";
function research(exact,upper,previous,csv){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),pop=x=>{let r=0;while(x){x&=x-1;r++}return r},INF=1000000,clock=Date.now;
const cut=previous.indexOf(" let seed=");A(cut>0,"previous dependency boundary");
const {register,compile,synth}=new Function(previous.slice(0,cut)+"return {register,compile,synth};}\nreturn run(arguments[0],arguments[1]);")(exact,upper);
function forest(N,E,T){
 const P=seq(N),find=i=>{while(P[i]!==i){P[i]=P[P[i]];i=P[i]}return i},F=[],classes=[];
 E.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);let j=0;
 for(let t=0;t<=T;t++){while(j<E.length&&E[j][0]<=t){let e=E[j++],a=find(e[1]),b=find(e[2]);if(a!==b){P[Math.max(a,b)]=Math.min(a,b);F.push(e)}}classes.push(seq(N).map(find))}
 return {F,classes};
}
function pair(X,P,T){
 const N=X.length,E=[],D=Array.from({length:N},()=>Array(N).fill(INF));let visits=0;
 function solve(a,b,witness=false){
  const memo=new Map();
  function go(k){if(k===null||k===undefined)return INF;if(memo.has(k))return memo.get(k);
   visits++;const v=P.get(k);A(v,"missing controller");if(v.i===null){memo.set(k,0);return 0}
   const x=X[a][v.i],y=X[b][v.i],s=x===y?go(v.success(x)):INF;
   const z=s===0?INF:go(v.loss),d=Math.min(s,z===INF?INF:1+z);memo.set(k,d);return d;
  }
  const d=go(P.root);
  if(!witness)return d;
  A(d<INF,"no witness");let k=P.root,mask=0,history=[];
  while(true){const v=P.get(k);if(v.i===null)break;const i=v.i,x=X[a][i],y=X[b][i];
   if(x===y&&go(v.success(x))===go(k)){history.push([i,x]);k=v.success(x)}
   else {A(go(v.loss)<INF&&go(v.loss)+1===go(k),"witness recurrence");history.push([i,"E"]);mask|=1<<i;k=v.loss}
  }
  A(pop(mask)===d,"witness weight");return {mask,history,k,d}
 }
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){let d=solve(a,b);D[a][b]=d;if(d<=T)E.push([d,a,b])}
 const F=forest(N,E,T),before=visits,witnesses=F.F.map(([d,a,b])=>[a,b,solve(a,b,true)]);
 return {...F,D,visits:before,witnessVisits:visits-before,witnesses,edges:E.length};
}
function replay(X,P,a,mask){
 let k=P.root,used=0,lost=0,h=[];
 while(true){const v=P.get(k);A(v,"unreachable node");if(v.i===null)return {k,h:JSON.stringify(h),lost,used};
  const i=v.i;A(!(used&(1<<i)),"label repeated");used|=1<<i;
  if(mask&(1<<i)){if(v.loss===null)return null;h.push([i,"E"]);k=v.loss;lost++}
  else {h.push([i,X[a][i]]);k=v.success(X[a][i]);A(k!==undefined&&k!==null,"missing success")}
 }
}
function direct(X,P,T,m,allPairs){
 const N=X.length,masks=seq(1<<m).filter(x=>pop(x)<=T),H=new Map(),L=new Map();let paths=0,attempts=0;
 function put(M,k,a,w){let b=M.get(k);if(!b){b=new Map();M.set(k,b)}b.set(a,Math.min(w,b.get(a)??INF))}
 for(let a=0;a<N;a++)for(const mask of masks){const r=replay(X,P,a,mask);if(!r)continue;paths++;attempts+=pop(r.used);put(H,r.h,a,r.lost);put(L,r.k,a,r.lost)}
 function edges(M){let E=[];for(const b of M.values()){const s=[...b].sort((a,b)=>a[1]-b[1]||a[0]-b[0]);for(let j=1;j<s.length;j++)E.push([s[j][1],s[0][0],s[j][0]])}return E}
 const F=forest(N,edges(H),T),old=forest(N,edges(L),T);
 let D=null;if(allPairs){D=Array.from({length:N},()=>Array(N).fill(INF));for(const b of H.values()){let s=[...b];for(let j=0;j<s.length;j++)for(let k=j+1;k<s.length;k++){const a=Math.min(s[j][0],s[k][0]),c=Math.max(s[j][0],s[k][0]);D[a][c]=Math.min(D[a][c],Math.max(s[j][1],s[k][1]))}}}
 return {...F,old,D,paths,attempts,transcripts:H.size,terminalNodes:L.size};
}
const S={archivedPolicies:0,syntheticPairs:0,pairDistanceChecks:0,thresholdChecks:0,queryChecks:0,forestWitnessChecks:0,strictPanels:0,mutantRejected:0};
const canonical=a=>a.map(x=>a.indexOf(x)),count=a=>new Set(a).size,eq=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
function check(X,P,T,m,small,qs,oldR=null){
 const t0=clock(),r=pair(X,P,T),t1=clock(),d=direct(X,P,T,m,small),t2=clock();
 for(let t=0;t<=T;t++){A(eq(r.classes[t],d.classes[t]),"threshold mismatch");S.thresholdChecks++;if(count(r.classes[t])>count(d.old.classes[t]))S.strictPanels++;
  for(const q of qs){const test=c=>q.every((v,i)=>v===q[c[i]]);A(test(r.classes[t])===test(d.classes[t]),"query mismatch");S.queryChecks++}
 }
 if(oldR)A(eq(d.old.classes[T],oldR.cls),"old archived quotient mismatch");
 if(small){for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++){A(Math.min(T+1,r.D[i][j])===Math.min(T+1,d.D[i][j]),"pair distance");S.pairDistanceChecks++}S.syntheticPairs+=X.length*(X.length-1)/2}
 for(const [a,b,w] of r.witnesses){let x=replay(X,P,a,w.mask),y=replay(X,P,b,w.mask);A(x&&y&&x.h===y.h&&x.lost===w.d&&y.lost===w.d,"invalid common transcript");S.forestWitnessChecks++;
  if(w.mask){let bad=w.mask&(w.mask-1);let x=replay(X,P,a,bad),y=replay(X,P,b,bad);A(!x||!y||x.h!==y.h||x.lost!==w.d-1,"nonminimal witness");S.mutantRejected++}
 }
 return {full:r.classes.map(count),terminal:d.old.classes.map(count),forestEdges:r.F.length,allFiniteEdges:r.edges,pairStates:r.visits,witnessStates:r.witnessVisits,paths:d.paths,attempts:d.attempts,transcripts:d.transcripts,terminalNodes:d.terminalNodes,pairMs:t1-t0,directMs:t2-t1,queryClass:qs.length? r.classes.map(c=>qs[0].every((v,i)=>v===qs[0][c[i]])):[]};
}
let seed=0xd1a80b31;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const synthetic=[];
for(let k=0;k<24;k++){
 const T=k%3,rep=T+1,m=rep*2,oldX=seq(4).map(x=>seq(m).map(i=>i<rep?x>>1:x&1)),old={X:oldX,q:seq(4).map(x=>(x>>1)^(x&1)),c:seq(m).map(()=>1+rnd(5)),t:T};old.d=old.c.reduce((a,b)=>a+b,0);
 const p=synth(old.X,old.q,old.c,old.t,old.d).p,z=register(old,p);A(z,"archived registration");
 const f=seq(8).map(i=>i%4),X=f.map((x,i)=>old.X[x].map((v,j)=>v*100+(k%4===0?i:k%4===1?rnd(3):k%4===2?i>>2:0))),Y={X,c:old.c,t:T},R=compile(z,Y,f);A(R,"archived compile");S.archivedPolicies++;
 const P={root:R.root,get:k=>{const v=R.program.get(k);return v.i===null?{i:null}:{i:v.i,success:a=>v.success.get(a),loss:v.loss}}};
 const qs=seq(256).map(mask=>seq(8).map(i=>(mask>>i)&1));synthetic.push({T,...check(X,P,T,m,true,qs,R)});
}
const data=csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(",").map(Number));A(data.length===178&&data.every(x=>x.length===14),"wine format");
const W=data.map(row=>row.slice(0,13).map(v=>Math.round(v*100))),species=data.map(row=>row[13]);
const thresholds=seq(13).map(i=>W.map(x=>x[i]).sort((a,b)=>a-b)[89]);
function controller(m,depth,T,adaptive){
 const root="0:0:0",cache=new Map();
 function get(k){if(cache.has(k))return cache.get(k);const [used,mode,lost]=k.split(":").map(Number),n=pop(used);
  if(n>=depth||(adaptive&&n>=2&&mode===1&&n===depth-1)){const v={i:null};cache.set(k,v);return v}
  const u=seq(m).filter(i=>!(used&(1<<i))),i=adaptive&&mode?u[u.length-1]:u[0],v=used|(1<<i);
  const step={i,success:a=>[v,adaptive?+(a>=thresholds[i]):0,lost].join(":"),loss:lost<T?[v,adaptive?1-mode:0,lost+1].join(":"):null};cache.set(k,step);return step
 }return {root,get}
}
const winePanels=[];
for(const [m,depth,T,adaptive] of [[4,3,2,true],[8,5,2,true],[13,13,2,false]]){
 const X=W.map(r=>r.slice(0,m)),qs=[species,seq(178),...seq(13).map(i=>W.map(x=>+(x[i]>=thresholds[i])))],runs=[];
 for(let r=0;r<3;r++)runs.push(check(X,controller(m,depth,T,adaptive),T,m,false,qs));
 const med=k=>runs.map(x=>x[k]).sort((a,b)=>a-b)[1];
 winePanels.push({m,depth,T,adaptive,...runs[0],pairMsRuns:runs.map(x=>x.pairMs),directMsRuns:runs.map(x=>x.directMs),pairMedianMs:med("pairMs"),directMedianMs:med("directMs")});
}
const totals={synthetic:synthetic.length,syntheticFull:synthetic.map(x=>[x.T,x.full,x.terminal]),...S};
return {totals,winePanels};
}
if(typeof module!=="undefined")module.exports=research;
if(typeof require!=="undefined"&&require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");function get(p,sha){const b=fs.readFileSync(p);if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==sha)throw Error("blob mismatch "+p);return b.toString("utf8")}const names=["check_nx01_exact_optimum_receipt.js","check_nx01_upper_macro_policy.js","check_nx01_reachable_policy_quotient.js"],hashes=["5af5402c552db9f9699bcdc9e574fb6f98556d06","87daed9cab1e2a85f7ce87d57c0b552fa3075c28","a8bb5b3b535574c17776a0b37ce627282d226b7e"];if(!process.argv[2])throw Error("supply pinned scikit-learn wine_data.csv");console.log(JSON.stringify(research(...names.map((n,i)=>get(path.join(__dirname,n),hashes[i])),get(process.argv[2],"6c7fe81952aa6129023730ced4581b42ecd085af")),null,2))}
/*
NX-01/P3-G0, 2026-12-09. Parent e02d8fdb2c9e477349172d5013f2c3231f902d31; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27. ANALYTIC_PROOF_CANDIDATE + FINITE, not FORMAL.
Fixed deterministic finite one-shot observation controller P, static explicit finite rows Y, visible adversarial erasure, cap T. Controller may merge histories; it sees only observations and erasures. Full transcript is the ordered sequence of paid label and exact observed symbol or erasure. It may be retained by a separate decoder, but the action controller is unchanged. The controller graph must be legal and finite acyclic (one paid label per edge, no repeated label along any path); all legal observations supported. For each pair x,y and node v, let d_v be minimum additional erasures needed for identical terminal transcripts starting at v, infinity if impossible. At terminal d_v=0. Otherwise with action i, success contributes d_success iff raw observations equal, and legal erasure contributes 1+d_loss. Take the minimum of available contributions. Induction on remaining depth proves both directions: an identical next transcript symbol requires equal raw readings or simultaneous erasure; deterministic controller follows identical successor and suffix, and concatenating any minimizing valid suffix realizes the value. Loss edges are those already allowed by the cap-T graph, so budgets below T restrict the legal traces without changing controller decisions. No claim for separately reoptimized controllers or arbitrary destructive observations. From root, edges with d<=t define exact confusability graph G_t. A full-transcript-only decoder for target q exists iff q is constant on connected components: shared transcript forces equality, and each transcript's compatible rows are in one component, allowing a unique output. This is not Shannon coding capacity (all rows are admissible, not an optimized codebook). Fixed node-only decoder may be strictly weaker: equal full histories imply equal nodes, not conversely. Example: old binary a read once, new readings 0,1,100,101 map to old 0,0,1,1; t=0, terminal node distinguishes two classes, retained readings distinguish four. Arbitrarily many refined readings per old branch give arbitrary gap without additional paid observations but not without memory/decoder cost. New result: a minimum spanning forest of the finite weighted graph preserves ALL threshold components simultaneously (Kruskal induction: rejected edges have a path of no heavier edges). It uses exactly N-r_T edges; any equality-constraint forest/graph inducing the same final components needs at least N-r_T edges. Query survives all budgets t below first cross-query edge weight, or all tested t if none. A forest edge's common-transcript witness proves that equality is necessary; absence/completeness additionally requires checking all pair recurrences or independently exhaustive transcript grouping. Forest alone is NOT a standalone two-sided proof. No optimal-cost or universal recovery claim. Worst-case pair algorithm O(N^2 V + N^2 log N) time for V controller nodes, ignoring map/label cost, O(N^2+V) working storage plus retained graph; forest itself O(N). Direct cached transcript reference enumerates admissible erasure-label subsets and groups full transcripts; each group uses a star, then Kruskal, same preprocessing/threshold reuse rights. Both methods use the same controller transition semantics, not independent proof kernels. Witness replay included in pair timing; direct timing includes old terminal quotient, thus not equal assurance as a speed benchmark. Timings 3 repetitions per full data panel, millisecond resolution, no general performance claim. Synthetic panels run actual archived register/compile/synth from pinned dependencies, compare old terminal quotient, exact pair distances and threshold partitions, all binary targets of 8 rows. Wine full 178 rows and 13 chemical features (scaled by 100); public data from scikit-learn 1.8.0 wine_data.csv Git blob 6c7fe81952aa6129023730ced4581b42ecd085af; DOI https://doi.org/10.24432/C5PC7J CC BY 4.0. Three deliberately specified controllers, threshold selection and cost/erasure models synthetic; not a statistical classifier or source-policy synthesis benchmark. Reference: Shannon 1956 https://doi.org/10.1109/TIT.1956.1056798 (confusability graph). No academic priority claim. G0 OPEN/G1 LOCKED, OMEGA-006 provenance UNKNOWN (original packet not obtained), NX-01 PARTIAL. Lean/CakePB unavailable; no Olivia/Corsa execution. Memory peak, energy, discovery, dependency security, actual decoder storage/latency and end-to-end equal-assurance performance NOT MEASURED. NEXT: decide transcript-memory budget explicitly and construct/query a source-bound two-sided threshold certificate without exhaustive history enumeration; compare actual decoder storage and full execution against classical cached transcript baseline. No merge.
Actual V8 result:
{
  "totals": {
    "synthetic": 24,
    "syntheticFull": [
      [
        0,
        [
          8
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          8,
          8
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          8,
          8,
          8
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          4
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          8,
          8
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          8,
          8,
          7
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          8
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          4,
          4
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          8,
          8,
          8
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          8
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          8,
          8
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          4,
          4,
          4
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          8
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          8,
          8
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          8,
          8,
          8
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          4
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          8,
          8
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          8,
          6,
          6
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          8
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          4,
          4
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          8,
          8,
          8
        ],
        [
          4,
          4,
          4
        ]
      ],
      [
        0,
        [
          8
        ],
        [
          4
        ]
      ],
      [
        1,
        [
          8,
          8
        ],
        [
          4,
          4
        ]
      ],
      [
        2,
        [
          4,
          4,
          4
        ],
        [
          4,
          4,
          4
        ]
      ]
    ],
    "archivedPolicies": 24,
    "syntheticPairs": 672,
    "pairDistanceChecks": 672,
    "thresholdChecks": 75,
    "queryChecks": 12693,
    "forestWitnessChecks": 555,
    "strictPanels": 63,
    "mutantRejected": 528
  },
  "winePanels": [
    {
      "m": 4,
      "depth": 3,
      "T": 2,
      "adaptive": true,
      "full": [
        177,
        84,
        9
      ],
      "terminal": [
        6,
        1,
        1
      ],
      "forestEdges": 169,
      "allFiniteEdges": 617,
      "pairStates": 47895,
      "witnessStates": 706,
      "paths": 1958,
      "attempts": 5019,
      "transcripts": 774,
      "terminalNodes": 13,
      "pairMs": 21,
      "directMs": 6,
      "queryClass": [
        false,
        false,
        false
      ],
      "pairMsRuns": [
        21,
        20,
        20
      ],
      "directMsRuns": [
        6,
        5,
        6
      ],
      "pairMedianMs": 20,
      "directMedianMs": 6
    },
    {
      "m": 8,
      "depth": 5,
      "T": 2,
      "adaptive": true,
      "full": [
        178,
        178,
        171
      ],
      "terminal": [
        10,
        1,
        1
      ],
      "forestEdges": 7,
      "allFiniteEdges": 7,
      "pairStates": 48587,
      "witnessStates": 52,
      "paths": 6586,
      "attempts": 29174,
      "transcripts": 2327,
      "terminalNodes": 29,
      "pairMs": 20,
      "directMs": 26,
      "queryClass": [
        true,
        true,
        false
      ],
      "pairMsRuns": [
        20,
        20,
        20
      ],
      "directMsRuns": [
        26,
        27,
        24
      ],
      "pairMedianMs": 20,
      "directMedianMs": 26
    },
    {
      "m": 13,
      "depth": 13,
      "T": 2,
      "adaptive": false,
      "full": [
        178,
        178,
        178
      ],
      "terminal": [
        1,
        1,
        1
      ],
      "forestEdges": 0,
      "allFiniteEdges": 0,
      "pairStates": 47877,
      "witnessStates": 0,
      "paths": 16376,
      "attempts": 212888,
      "transcripts": 16376,
      "terminalNodes": 3,
      "pairMs": 19,
      "directMs": 158,
      "queryClass": [
        true,
        true,
        true
      ],
      "pairMsRuns": [
        19,
        19,
        18
      ],
      "directMsRuns": [
        158,
        151,
        152
      ],
      "pairMedianMs": 19,
      "directMedianMs": 152
    }
  ]
}
*/
