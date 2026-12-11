/* NX-01 P3/G0 2026-12-11. Parent 02e89c064df1db96fc784ad7ef68aaeea825d011; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Status ANALYTIC_PROOF_CANDIDATE + FINITE PASS; not formal; no priority claim.
Scope: fixed binary suffix length <=256, deterministic partial layered DAG, two memory labels, binary defined outputs. Goal only EXACT-FIVE vs NO-FIVE (NOT SAT vs UNSAT). Source validated; external expected profile and goal, and proof checked against supplied source. This is a new partial-source gate following parent total-residual five and column-signature dispatch. G0 OPEN/G1 LOCKED; OMEGA-006 provenance UNKNOWN; NX-01 PARTIAL.
Proof: any <=4 defined rows produce either one mixed column (one bipartite conflict biclique), or at most two single conflict edges. Thus no odd cycle. Five contradictory rows must use exactly two mixed columns with sizes 3 and 2; the three-row column has two equal outputs i,j and opposite h, and the other column conflicts i,j (otherwise the graph is bipartite). Conversely these five rows force a triangle and two labels cannot realize it. Write D(i,j) for existence of a common defined conflicting suffix; E(i,j) for existence of a common defined agreeing suffix; T(i,j,h) for existence of a common defined suffix where i,j agree and h disagrees. Then exact-five iff some i<j and h satisfy D(i,j) and T(i,j,h); D(i,h), D(j,h), E(i,j) are implied by T. This gives exact gating: first compute 2-bit pair mask D/E by local OR recurrence over synchronized transitions; only D and E pairs and their common conflict neighbors need triple queries. No word enumeration in gate. All-negative receipts contain complete pair roots and closed local recurrence tables; eligible triple roots must be false, checked by separate receiver. Positive receipts contain only five actual rows checked by exhaustive two-color assignments. No-five is not a SAT certificate and cannot substitute for parent minimum fallback. Pair states <= sum_s W_s^2, triple states <= sum_s W_s^3, graph storage O(n^2), root traversal O(sum_{ij in D intersect E} min(deg i,deg j)); receiver scans deg i instead of smaller degree. Work bounds exclude serialization/hash implementation costs and explicit test graph construction. In worst case all triple candidates survive; adding an all-zero column to an edge-only complete conflict graph makes all pair masks D/E while still no five. This negative control is actually executed. Dense edge-only no-five has minimum six (triangle of distinct edge columns); odd-cycle-only n has minimum 2n. Classical context: Witsenhausen doi:10.1109/TIT.1976.1055607 and Chiba-Nishizeki triangle listing doi:10.1137/0214017. No novelty claim. Baseline same implementation, same proof obligation and pair masks, with E filter disabled; not strongest external baseline. Scope and source cost excluded equally from serialized ASCII packet sizes. All tables synthetic; explicit graph construction is outside gate timing; no general benchmark, dependency audit, physical peak RAM or energy. V8 execution, Date.now coarse, medians 3/5 per method with fixed order. Node CLI not separately invoked. Held-out panel label-stratified distinct tables, not random population estimate. Other agents not invoked. No historical proof package obtained. No merge or status promotion. NEXT: certify mixed-column existence by shared suffix language union (with hard budget) or pair-level exact mixedness to avoid all-zero padding counterexample; compare full end-to-end minimum and strong classical reference with equal assurance before promotion.
Executed raw result from THIS exact archived function:
{
  "status": "ANALYTIC_PROOF_CANDIDATE + FINITE PASS",
  "census": {
    "models": 19683,
    "SAT": 16419,
    "five": 3216,
    "UNSAT-no-five": 48
  },
  "heldOut": {
    "models": 384,
    "SAT": 128,
    "five": 128,
    "UNSAT-no-five": 128
  },
  "mutations": 83669,
  "stress": [
    {
      "n": 8,
      "kind": "dense-edge-only",
      "depth": 5,
      "nodes": 68,
      "expected": "no-five",
      "baseline": {
        "pairStates": 198,
        "tripleStates": 963,
        "tripleQueries": 168,
        "filtered": 0,
        "neighborVisits": 196,
        "bytes": 14510,
        "genMedianMs": 3,
        "verifyMedianMs": 6,
        "reps": 5
      },
      "filtered": {
        "pairStates": 198,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 28,
        "neighborVisits": 0,
        "bytes": 2208,
        "genMedianMs": 1,
        "verifyMedianMs": 1,
        "reps": 5
      }
    },
    {
      "n": 16,
      "kind": "dense-edge-only",
      "depth": 7,
      "nodes": 218,
      "expected": "no-five",
      "baseline": {
        "pairStates": 1327,
        "tripleStates": 15387,
        "tripleQueries": 1680,
        "filtered": 0,
        "neighborVisits": 1800,
        "bytes": 231787,
        "genMedianMs": 43,
        "verifyMedianMs": 95,
        "reps": 5
      },
      "filtered": {
        "pairStates": 1327,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 120,
        "neighborVisits": 0,
        "bytes": 15235,
        "genMedianMs": 3,
        "verifyMedianMs": 7,
        "reps": 5
      }
    },
    {
      "n": 32,
      "kind": "dense-edge-only",
      "depth": 9,
      "nodes": 720,
      "expected": "no-five",
      "baseline": {
        "pairStates": 8773,
        "tripleStates": 217929,
        "tripleQueries": 14880,
        "filtered": 0,
        "neighborVisits": 15376,
        "bytes": 3410834,
        "genMedianMs": 756,
        "verifyMedianMs": 1428,
        "reps": 3
      },
      "filtered": {
        "pairStates": 8773,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 496,
        "neighborVisits": 0,
        "bytes": 107017,
        "genMedianMs": 20,
        "verifyMedianMs": 45,
        "reps": 3
      }
    },
    {
      "n": 9,
      "kind": "odd-cycle",
      "depth": 4,
      "nodes": 31,
      "expected": "no-five",
      "baseline": {
        "pairStates": 89,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 0,
        "neighborVisits": 18,
        "bytes": 1001,
        "genMedianMs": 0,
        "verifyMedianMs": 0,
        "reps": 5
      },
      "filtered": {
        "pairStates": 89,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 9,
        "neighborVisits": 0,
        "bytes": 1000,
        "genMedianMs": 0,
        "verifyMedianMs": 0,
        "reps": 5
      }
    },
    {
      "n": 33,
      "kind": "odd-cycle",
      "depth": 6,
      "nodes": 107,
      "expected": "no-five",
      "baseline": {
        "pairStates": 1247,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 0,
        "neighborVisits": 66,
        "bytes": 14223,
        "genMedianMs": 2,
        "verifyMedianMs": 5,
        "reps": 5
      },
      "filtered": {
        "pairStates": 1247,
        "tripleStates": 0,
        "tripleQueries": 0,
        "filtered": 33,
        "neighborVisits": 0,
        "bytes": 14222,
        "genMedianMs": 2,
        "verifyMedianMs": 6,
        "reps": 5
      }
    },
    {
      "n": 16,
      "kind": "late-five",
      "depth": 7,
      "nodes": 218,
      "expected": "five",
      "baseline": {
        "pairStates": 1331,
        "tripleStates": 15037,
        "tripleQueries": 1652,
        "filtered": 0,
        "neighborVisits": 1770,
        "bytes": 132,
        "genMedianMs": 38,
        "verifyMedianMs": 0,
        "reps": 5
      },
      "filtered": {
        "pairStates": 1331,
        "tripleStates": 246,
        "tripleQueries": 14,
        "filtered": 117,
        "neighborVisits": 15,
        "bytes": 132,
        "genMedianMs": 3,
        "verifyMedianMs": 0,
        "reps": 5
      }
    },
    {
      "n": 16,
      "kind": "equal-but-no-mixed",
      "depth": 7,
      "nodes": 221,
      "expected": "no-five",
      "baseline": {
        "pairStates": 1359,
        "tripleStates": 15756,
        "tripleQueries": 1680,
        "filtered": 0,
        "neighborVisits": 1800,
        "bytes": 238188,
        "genMedianMs": 44,
        "verifyMedianMs": 93,
        "reps": 5
      },
      "filtered": {
        "pairStates": 1359,
        "tripleStates": 15756,
        "tripleQueries": 1680,
        "filtered": 0,
        "neighborVisits": 1800,
        "bytes": 238187,
        "genMedianMs": 44,
        "verifyMedianMs": 94,
        "reps": 5
      }
    }
  ],
  "pairStates": 164587,
  "tripleStates": 13721,
  "baselineTripleStates": 19939,
  "sourceMismatches": 0,
  "censusMs": 9190,
  "heldOutCandidates": 16092,
  "totalMs": 49101
}
*/
function nxPartialFive(){
"use strict";
const ok=(x,msg="invariant")=>{if(!x)throw Error(msg)},J=JSON.stringify,clone=x=>JSON.parse(J(x)),ms=()=>Date.now(),size=x=>J(x).length,key=t=>t.join(",");
const PROFILE="NX01/partial-five/v1";
function valid(G){ok(Array.isArray(G)&&G.length>=1&&G.length<=257);for(let s=0;s<G.length;s++){ok(Array.isArray(G[s]));for(const x of G[s])ok(s===G.length-1?[-1,0,1].includes(x):Array.isArray(x)&&x.length===2&&x.every(y=>Number.isSafeInteger(y)&&y>=-1&&y<G[s+1].length));}}
function read(G,i,w){for(let s=0;s<w.length;s++){if(i<0)return -1;i=G[s][i][Number(w[s])]}return i<0?-1:G[w.length][i]}
function norm(t){return t[0]<=t[1]?t:[t[1],t[0],...t.slice(2)]}
function next(G,s,t,a){const v=t.map(i=>G[s][i][a]);return v.some(i=>i<0)?null:norm(v)}
function leaf(G,s,t){const v=t.map(i=>G[s][i]);if(v.some(x=>x<0))return 0;if(v.length===2)return v[0]===v[1]?2:1;return v[0]===v[1]&&v[0]!==v[2]?1:0}
function produce(G,filter=true){
 valid(G);const d=G.length-1,n=G[0].length,P=G.map(()=>new Map),T=G.map(()=>new Map),A=Array.from({length:n},()=>new Set),c={pairStates:0,tripleStates:0,tripleQueries:0,filtered:0,neighborVisits:0};
 function f(s,t){const M=t.length===2?P:T,k=key(t);if(M[s].has(k))return M[s].get(k);let r=0;if(s===d)r=leaf(G,s,t);else for(let a=0;a<2;a++){let u=next(G,s,t,a);if(u)r|=f(s+1,u);if(t.length===3&&r)break}M[s].set(k,r);c[t.length===2?"pairStates":"tripleStates"]++;return r}
 function witness(t,bit){let w="";for(let s=0;s<d;s++){let found=false;for(let a=0;a<2;a++){let u=next(G,s,t,a);if(u&&(f(s+1,u)&bit)){t=u;w+=a;found=true;break}}ok(found,"witness descent")}return w}
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(f(0,[i,j])&1){A[i].add(j);A[j].add(i)}
 for(let i=0;i<n;i++)for(const j of A[i])if(i<j){if(filter&&!(P[0].get(key([i,j]))&2)){c.filtered++;continue}
  let [S,B]=A[i].size<=A[j].size?[A[i],A[j]]:[A[j],A[i]];
  for(const h of S){c.neighborVisits++;if(!B.has(h))continue;c.tripleQueries++;if(f(0,[i,j,h])){
   let w=witness([i,j,h],1),v=witness([i,j],1);ok(w!==v);
   return {packet:{profile:PROFILE,kind:"five",rows:[[i,w],[j,w],[h,w],[i,v],[j,v]]},c};
  }}
 }
 return {packet:{profile:PROFILE,kind:"no-five",filter,pair:P.map(m=>[...m]),triple:T.map(m=>[...m])},c}
}
// Receiver re-derives transitions and local truth tables separately; no producer search.
function verify(G,goal,r){
 try{valid(G);ok(r&&r.profile===PROFILE&&r.kind===goal);const d=G.length-1,n=G[0].length;
 if(goal==="five"){ok(Array.isArray(r.rows)&&r.rows.length===5);const seen=new Set,cols=new Map;
  for(const row of r.rows){ok(Array.isArray(row)&&row.length===2);const [i,w]=row;ok(Number.isSafeInteger(i)&&i>=0&&i<n&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w)&&!seen.has(J(row)));seen.add(J(row));const x=read(G,i,w);ok(x===0||x===1);if(!cols.has(w))cols.set(w,[]);cols.get(w).push([i,x]);}
  const ids=[...new Set(r.rows.map(x=>x[0]))];let possible=false;for(let m=0;m<2**ids.length;m++){let good=true;for(const L of cols.values())for(const [i,x] of L)for(const [j,y] of L)if(x!==y&&((m>>ids.indexOf(i))&1)===((m>>ids.indexOf(j))&1))good=false;if(good)possible=true;}ok(!possible);return true;
 }
 ok(goal==="no-five"&&typeof r.filter==="boolean");
 function parse(L,k){ok(Array.isArray(L)&&L.length===G.length);return L.map((rows,s)=>{ok(Array.isArray(rows));let m=new Map;for(const e of rows){ok(Array.isArray(e)&&e.length===2);const [id,v]=e;ok(typeof id==="string"&&typeof v==="number"&&Number.isInteger(v)&&v>=0&&v<=(k===2?3:1)&&!m.has(id));const a=id.split(",").map(Number);ok(a.length===k&&a.every(i=>Number.isSafeInteger(i)&&i>=0&&i<G[s].length)&&a[0]<=a[1]&&a.join(",")===id);m.set(id,v)}return m})}
 const P=parse(r.pair,2),T=parse(r.triple,3);
 for(const [M,k] of [[P,2],[T,3]])for(let s=d;s>=0;s--)for(const [id,v] of M[s]){
  const a=id.split(",").map(Number);let expected=0;
  if(s===d){const x=a.map(i=>G[s][i]);if(x.every(i=>i!==-1)){if(k===2)expected=x[0]!==x[1]?1:2;else expected=Number(x[0]===x[1]&&x[2]!==x[0]);}}
  else for(let b=0;b<2;b++){const z=a.map(i=>G[s][i][b]);if(z.includes(-1))continue;if(z[0]>z[1])[z[0],z[1]]=[z[1],z[0]];const id2=z.join(",");ok(M[s+1].has(id2));expected|=M[s+1].get(id2)}
  ok(expected===v,"local recurrence");
 }
 const A=Array.from({length:n},()=>new Set);
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const k=i+","+j;ok(P[0].has(k));if(P[0].get(k)&1){A[i].add(j);A[j].add(i)}}
 for(let i=0;i<n;i++)for(const j of A[i])if(i<j&&(!r.filter||(P[0].get(i+","+j)&2)))for(const h of A[i])if(A[j].has(h))ok(T[0].get([i,j,h].join(","))===0,"missing negative triple");
 return true;
 }catch{return false}
}
// Literal oracle: independent feasibility coloring of selected rows; enumerate size-five subsets.
function oracle(T){
 const R=[];for(let i=0;i<T.length;i++)for(let j=0;j<T[i].length;j++)if(T[i][j]>=0)R.push([i,j,T[i][j]]);
 function bad(rows){let A=Array.from({length:T.length},()=>new Set);for(const [i,w,x] of rows)for(const [j,v,y] of rows)if(w===v&&x!==y){A[i].add(j);A[j].add(i)}let color=Array(T.length).fill(-1);for(let i=0;i<T.length;i++)if(color[i]===-1){color[i]=0;let q=[i];for(const u of q)for(const v of A[u])if(color[v]===-1){color[v]=1-color[u];q.push(v)}else if(color[v]===color[u])return true;}return false}
 if(!bad(R))return "SAT";
 let found=false;function dfs(i,L){if(found)return;if(L.length===5){found=bad(L);return}for(let j=i;j<=R.length-(5-L.length);j++)dfs(j+1,[...L,R[j]])}
 dfs(0,[]);return found?"five":"UNSAT-no-five";
}
// Create compact layered source by exact residual interning, with missing padded words.
function graph(T){const n=T.length,m=T[0].length,d=Math.ceil(Math.log2(m)),G=Array.from({length:d+1},()=>[]),C=G.map(()=>new Map);
 function build(s,r,lo){if(s===d){let x=T[r][lo]??-1;if(x<0)return -1;if(!C[s].has(x)){C[s].set(x,G[s].length);G[s].push(x)}return C[s].get(x)}
  let t=[build(s+1,r,lo),build(s+1,r,lo+2**(d-s-1))];if(t.every(x=>x<0)&&s>0)return -1;const k=key(t);if(s===0){G[s].push(t);return G[s].length-1}if(!C[s].has(k)){C[s].set(k,G[s].length);G[s].push(t)}return C[s].get(k)}
 if(d===0){G[0]=T.map(r=>r[0]);return G}for(let i=0;i<n;i++)build(0,i,0);return G
}
const out={status:"ANALYTIC_PROOF_CANDIDATE + FINITE PASS",census:{models:0,SAT:0,five:0,"UNSAT-no-five":0},heldOut:{models:0,SAT:0,five:0,"UNSAT-no-five":0},mutations:0,stress:[],pairStates:0,tripleStates:0,baselineTripleStates:0,sourceMismatches:0};
function reject(G,g,p){ok(!verify(G,g,p),"mutant accepted");out.mutations++}
function test(T,section){const G=graph(T),want=oracle(T),q=produce(G),b=produce(G,false),g=want==="five"?"five":"no-five";ok(q.packet.kind===g&&b.packet.kind===g&&verify(G,g,q.packet)&&verify(G,g,b.packet),"oracle discrepancy");
 const s=out[section];s.models++;s[want]++;out.pairStates+=q.c.pairStates;out.tripleStates+=q.c.tripleStates;out.baselineTripleStates+=b.c.tripleStates;
 reject(G,g==="five"?"no-five":"five",q.packet);let p=clone(q.packet);p.profile="other";reject(G,g,p);
 p=clone(q.packet);if(g==="five"){p.rows[4]=p.rows[0];reject(G,g,p);p=clone(q.packet);p.rows.pop();reject(G,g,p);const H=clone(G);H[H.length-1]=H[H.length-1].map(()=>0);reject(H,g,q.packet);}
 else{if(p.pair[0].length){p.pair[0].pop();reject(G,g,p);p=clone(q.packet);p.pair[0][0][1]^=1;reject(G,g,p)}if(p.triple[0].length){p=clone(q.packet);p.triple[0].pop();reject(G,g,p)}}
}
let start=ms();
for(let z=0;z<3**9;z++){let v=z,T=Array.from({length:3},()=>Array.from({length:3},()=>{const x=v%3-1;v=Math.floor(v/3);return x}));test(T,"census")}
out.censusMs=ms()-start;
// Distinct held-out 4x4 tables, balanced among SAT, exact five, and non-five UNSAT.
let seed=19088743;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const seen=new Set,quota=128;let candidates=0;
while(Object.keys(out.heldOut).filter(k=>k!=="models").some(k=>out.heldOut[k]<quota)&&candidates<100000){candidates++;let T=Array.from({length:4},()=>Array.from({length:4},()=>rand()%3-1));let k=J(T);if(seen.has(k))continue;seen.add(k);let g=oracle(T);if(out.heldOut[g]>=quota)continue;test(T,"heldOut")}
ok(out.heldOut.models===3*quota,"held-out quota");out.heldOutCandidates=candidates;
function family(n,kind){let cols=[];function col(entries){let c=Array(n).fill(-1);for(let [i,x] of entries)c[i]=x;cols.push(c)}
 if(kind==="dense-edge-only"){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)col([[i,0],[j,1]])}
 if(kind==="odd-cycle"){for(let i=0;i<n;i++)col([[i,0],[(i+1)%n,1]])}
 if(kind==="late-five"){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)col([[i,0],[j,1]]);col([[n-3,0],[n-2,0],[n-1,1]])}
 if(kind==="equal-but-no-mixed"){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)col([[i,0],[j,1]]);col(Array.from({length:n},(_,i)=>[i,0]))}
 return Array.from({length:n},(_,i)=>cols.map(c=>c[i]));
}
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
for(const [n,k] of [[8,"dense-edge-only"],[16,"dense-edge-only"],[32,"dense-edge-only"],[9,"odd-cycle"],[33,"odd-cycle"],[16,"late-five"],[16,"equal-but-no-mixed"]]){
 const G=graph(family(n,k)),want=k==="late-five"?"five":"no-five";let data={n,kind:k,depth:G.length-1,nodes:G.reduce((a,L)=>a+L.length,0),expected:want},reps=n===32?3:5;
 for(const filter of [false,true]){let gen=[],ver=[],last;
 for(let i=0;i<reps;i++){let t=ms(),r=produce(G,filter);gen.push(ms()-t);t=ms();ok(r.packet.kind===want&&verify(G,want,r.packet));ver.push(ms()-t);last=r}
 data[filter?"filtered":"baseline"]={...last.c,bytes:size(last.packet),genMedianMs:median(gen),verifyMedianMs:median(ver),reps};
 }out.stress.push(data)
}
out.totalMs=ms()-start;return out;
}
console.log(JSON.stringify(nxPartialFive(),null,2));
