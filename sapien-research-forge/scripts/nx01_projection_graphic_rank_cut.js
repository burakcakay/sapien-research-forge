function research(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)},range=n=>Array.from({length:n},(_,i)=>i),clock=()=>Date.now();
function rank(xs){const p=new Map();for(let x of xs){while(x){const bit=x&(-x);if(p.has(bit))x^=p.get(bit);else{p.set(bit,x);break}}}return p.size}
function edges(n){const e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e}
function countComponents(n,E,removed=0){const p=range(n);function root(i){while(p[i]!==i)i=p[i];return i}for(const [u,v] of E)if(!(removed&(1<<u))&&!(removed&(1<<v)))p[root(u)]=root(v);return new Set(range(n).filter(i=>!(removed&(1<<i))).map(root)).size}
function pop(x){let r=0;while(x){x&=x-1;r++}return r}
function cut(E,s){return E.filter(([u,v])=>((s>>u)^(s>>v))&1)}
function minCutRank(n,E){let best=n,mask=0;for(let s=1;s<(1<<(n-1));s++){const r=n-countComponents(n,cut(E,s));if(r<best){best=r;mask=s}}return {best,mask}}
function connectivity(n,E){let k=n-1;for(let s=0;s<(1<<n);s++){const t=pop(s);if(t<k&&countComponents(n,E,s)>1)k=t}return k}
function labels(n){return ["0",...range(n-1).map(i=>(1n<<BigInt(i)).toString())]}
function matrix(P,E){return E.map(([u,v])=>(BigInt(P[u])^BigInt(P[v])).toString())}
function bip(p,q){return range(p).flatMap(u=>range(q).map(v=>[u,p+v]))}
function clique(n){return edges(n)}
function twoCliques(h){return [...clique(h),...clique(h).map(([u,v])=>[u?u+h-1:0,v+h-1])]}
function fixture(p,q){const n=p+q,E=bip(p,q),P=labels(n),source={m:n-1,C:matrix(P,E),a:p-1,b:n-2};const seedL=range(p),seedR=range(p).map(i=>p+i);return {source,cert:{P,E,L:seedL,R:seedR,order:range(q-p).map(i=>2*p+i)},n,E}}
function verify(source,cert){
 try{
 const {m,C,a,b}=source,{P,E,L,R,order}=cert,n=P.length,k=a+1;
 if(![m,a,b].every(Number.isSafeInteger)||m<1||a<0||a>=m||b!==m-1||n!==m+1||!Array.isArray(C)||!Array.isArray(E)||![L,R,order].every(Array.isArray))return false;
 const valid=x=>typeof x==="string"&&/^(0|[1-9][0-9]*)$/.test(x)&&BigInt(x)<(1n<<BigInt(m));
 if(!P.every(valid)||!C.every(valid)||rank(P.slice(1).map(v=>BigInt(v)^BigInt(P[0])))!==m)return false;
 const edgeKeys=new Set(),adj=range(n).map(()=>new Set()),actual=new Set();
 for(const e of E){if(!Array.isArray(e)||e.length!==2)return false;const [u,v]=e;if(![u,v].every(Number.isSafeInteger)||u<0||v>=n||u>=v)return false;const key=u+":"+v;if(edgeKeys.has(key))return false;edgeKeys.add(key);adj[u].add(v);adj[v].add(u);actual.add((BigInt(P[u])^BigInt(P[v])).toString())}
 const declared=new Set(C.filter(v=>v!=="0"));
 if(declared.size!==actual.size||[...actual].some(v=>!declared.has(v)))return false;
 const all=[...L,...R,...order];if(all.length!==n||new Set(all).size!==n||all.some(v=>!Number.isSafeInteger(v)||v<0||v>=n)||L.length<k||R.length<k)return false;
 for(const u of L)for(const v of R)if(!adj[u].has(v))return false;
 const seen=new Set([...L,...R]);for(const v of order){let t=0;for(const u of adj[v])if(seen.has(u))t++;if(t<k)return false;seen.add(v)}
 return true;
 }catch{return false}
}
const o={graphs:0,connected:0,cuts:0,vertexDeletionPanels:0,strictLower:0,exactAtDegree:0,rankOracleChecks:0,examples:[],certificates:0,mutations:0,fixtures:[],ms:{}},start=clock();
for(let n=2;n<=6;n++){const all=edges(n);for(let mask=0;mask<2**all.length;mask++){o.graphs++;const E=all.filter((_,i)=>mask&(1<<i));if(countComponents(n,E)!==1)continue;o.connected++;const {best,mask:s}=minCutRank(n,E),k=connectivity(n,E),d=Math.min(...range(n).map(v=>E.filter(e=>e.includes(v)).length));o.cuts+=(1<<(n-1))-1;o.vertexDeletionPanels++;
 A(k<=best&&best<=d,"bounds");if(k<best){o.strictLower++;if(o.examples.length===0)o.examples.push({n,E,k,best,d})}if(best===d)o.exactAtDegree++;
 if(n<=5||mask%127===0){const P=labels(n);A(rank(matrix(P,cut(E,s)).map(BigInt))===best,"rank oracle");o.rankOracleChecks++}
}}
o.ms.exhaustive=clock()-start;
for(const h of [3,4,5,6,7]){const n=2*h-1,E=twoCliques(h),r=minCutRank(n,E).best;A(r===h-1&&connectivity(n,E)===1,"gap family");o.examples.push({family:"two cliques sharing one vertex",h,n,connectivity:1,minRankCut:r})}
const old={3:2277,4:3685,5:5541,6:7915,8:14469,12:37907};
for(const [p,q] of [[2,2],[3,3],[3,4],[3,5],[3,6],[3,8],[3,12],[3,64],[4,32],[8,128]]){
 const {source,cert,n,E}=fixture(p,q),t=clock();A(verify(source,cert),"certificate");const elapsed=clock()-t;o.certificates++;
 // Invertible triangular change of coordinates (XOR with shifted higher bit), plus translation; preserve differences.
 const transform=x=>{const y=BigInt(x);return ((y^(y>>1n))^1n).toString()};
 const P=cert.P.map(transform),alt={...cert,P},altSource={...source,C:matrix(P,E)};A(verify(altSource,alt),"transformed representation");o.certificates++;
 const dup={...source,C:[...source.C,source.C[0],"0"]};A(verify(dup,cert),"zero duplicate");o.certificates++;
 const badP=cert.P.slice();badP[1]=badP[0];
 const badE=cert.E.slice(1);
 const badL=cert.L.slice(1);
 const mutations=[[{...source,a:p},cert],[{...source,b:source.b+1},cert],[{...source,C:source.C.slice(1)},cert],[source,{...cert,P:badP}],[source,{...cert,E:badE}],[source,{...cert,L:badL}],[source,{...cert,order:[...cert.order,0]}]];
 for(const [s,c] of mutations){A(!verify(s,c),"mutation");o.mutations++}
 if(n<=16){A(minCutRank(n,E).best===p,"fixture exact");o.rankOracleChecks++}
 // A singleton of degree p supplies an independent upper witness.
 const star=E.filter(e=>e.includes(p));A(rank(matrix(cert.P,star).map(BigInt))===p,"upper witness");
 o.fixtures.push({p,q,n,edges:E.length,lower:p,upper:p,certificateBytes:JSON.stringify(cert).length,externalSourceBytes:JSON.stringify(source).length,verificationMs:elapsed,parentProofBytes:p===3?old[q]??null:null});
}
o.ms.total=clock()-start;return o;
}
console.log(JSON.stringify(research(),null,2));
/*

NX-01 P3 / graphic rank-cut dispatch, 2026-12-06.
Parent d97279dbbd721892167841b93da78ead3b695743; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Status ANALYTIC_PROOF_CANDIDATE + finite experiment, no formal promotion.
Let G be connected simple undirected graph with n>=2, represented by binary
incidence columns (possibly transformed by an invertible linear map, with
zero and duplicate columns irrelevant). m=n-1, b=m-1. The minimum feasible
left rank is tau=min over nonempty proper S of r(delta(S)). Indeed, if
r(R)<=m-1, the graph on R is disconnected; take one component S and
delta(S) is contained in L. Conversely deleting delta(S) disconnects.
Here r(H)=n-components(V,H). This follows by a spanning forest basis and
the XOR cycle dependence. This is NOT the adjacency-matrix cut-rank.
Claim: vertex connectivity kappa(G)<=tau<=minimum degree delta(G).
For a cut S, let H=(V,delta(S)). If H is connected, r(H)=n-1>=kappa.
Otherwise choose one vertex in every component of H, choosing representatives
on both sides of S. Such a choice exists: if there is a mixed component it
offers either side; all nontrivial H components are mixed; if all are
isolated the result is immediate. If there is only one mixed component
and another isolated vertex, choose opposite to that isolated vertex.
Delete all other vertices (exactly r(H)). No crossing edge remains and
both sides survive. This is a vertex separator, proving kappa<=r(H).
Upper bound: isolate a minimum degree vertex; the crossing edges form a
star and have rank delta. Thus exact for all kappa=delta graphs. For K_p,q
with 1<=p<=q, deleting fewer than p vertices leaves both parts nonempty
and connected, and isolating a q-side vertex attains rank p.
The lower bound is not sufficient in general: two h-cliques sharing only
one vertex have kappa=1 but tau=h-1; any nontrivial cut splits at least one
clique, whose crossing graph is connected on h vertices. Isolating a
nonarticulation vertex attains h-1. Unbounded additive gap.
This differs from minimum CARDINALITY rank reduction (Joret and Vetta,
https://doi.org/10.46298/dmtcs.2135). The graphic rank identity is classical;
the above bound and its use in this project are independently derived;
literature priority is not claimed.
Certificate receiver accepts a source m,C,a,b with b=m-1 and a<m,
vertex labels P in GF(2)^m with m independent differences to P[0],
and edges whose distinct nonzero XORs exactly match the external source.
This proves rank-preserving representation, including arbitrary invertible
changes of coordinates and translation. Requires exact graph edge coverage,
not just rank equality. Seed complete bipartite subgraph with both parts
at least k=a+1, plus order adding each remaining vertex with >=k earlier
neighbors: graph is k-vertex-connected by induction (after fewer than k
deletions seed survives and every surviving added vertex has a surviving
earlier neighbor). Then tau>=k>a, UNSAT. This is only a sufficient
certificate, not a general graphic-matroid recognizer or complete proof
system. For general graphs classical vertex connectivity may be computed
by vertex-split max flow; not implemented or benchmarked. This mechanism
is a structural dispatch before generic affine proof search, not a replacement
for it. It gives shorter certificates in previous K3,q cases, which are
therefore not hard against a strong classical graphic reference.
Exhaustive graph census uses independent DSU connectivity and cut scan;
minimum-cut selected GF(2) checks are sampled for n=6. Large fixtures
are mathematical constructed graphs, not production workloads. Parent
CNF+LRAT byte counts are read from prior code's recorded actual output;
comparison excludes external source bytes for both and is NOT equal
assurance (graph receiver not formal, different proof languages).
Single-run wall-clock timings, no speed ratio; energy, peak RAM, discovery,
proof dependency validation and equal-assurance SAT/flow costs not measured.
No external verified LRAT or original OMEGA-006 packet/translator acquired;
G0 OPEN, G1 LOCKED, NX-01 PARTIAL. No actual Olivia/Corsa execution.
No auto-merge. NEXT: source-bound graphic recognition or stronger non-graphic
held-out fixtures, external formal kernel; avoid further K3,q tuning.

Actual execution:
{
  "graphs": 33866,
  "connected": 27475,
  "cuts": 839023,
  "vertexDeletionPanels": 27475,
  "strictLower": 705,
  "exactAtDegree": 27385,
  "rankOracleChecks": 1012,
  "examples": [
    {
      "n": 5,
      "E": [
        [
          0,
          1
        ],
        [
          0,
          2
        ],
        [
          0,
          3
        ],
        [
          0,
          4
        ],
        [
          1,
          4
        ],
        [
          2,
          3
        ]
      ],
      "k": 1,
      "best": 2,
      "d": 2
    },
    {
      "family": "two cliques sharing one vertex",
      "h": 3,
      "n": 5,
      "connectivity": 1,
      "minRankCut": 2
    },
    {
      "family": "two cliques sharing one vertex",
      "h": 4,
      "n": 7,
      "connectivity": 1,
      "minRankCut": 3
    },
    {
      "family": "two cliques sharing one vertex",
      "h": 5,
      "n": 9,
      "connectivity": 1,
      "minRankCut": 4
    },
    {
      "family": "two cliques sharing one vertex",
      "h": 6,
      "n": 11,
      "connectivity": 1,
      "minRankCut": 5
    },
    {
      "family": "two cliques sharing one vertex",
      "h": 7,
      "n": 13,
      "connectivity": 1,
      "minRankCut": 6
    }
  ],
  "certificates": 30,
  "mutations": 70,
  "fixtures": [
    {
      "p": 2,
      "q": 2,
      "n": 4,
      "edges": 4,
      "lower": 2,
      "upper": 2,
      "certificateBytes": 84,
      "externalSourceBytes": 41,
      "verificationMs": 0,
      "parentProofBytes": null
    },
    {
      "p": 3,
      "q": 3,
      "n": 6,
      "edges": 9,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 127,
      "externalSourceBytes": 65,
      "verificationMs": 0,
      "parentProofBytes": 2277
    },
    {
      "p": 3,
      "q": 4,
      "n": 7,
      "edges": 12,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 151,
      "externalSourceBytes": 80,
      "verificationMs": 0,
      "parentProofBytes": 3685
    },
    {
      "p": 3,
      "q": 5,
      "n": 8,
      "edges": 15,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 176,
      "externalSourceBytes": 95,
      "verificationMs": 0,
      "parentProofBytes": 5541
    },
    {
      "p": 3,
      "q": 6,
      "n": 9,
      "edges": 18,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 202,
      "externalSourceBytes": 113,
      "verificationMs": 0,
      "parentProofBytes": 7915
    },
    {
      "p": 3,
      "q": 8,
      "n": 11,
      "edges": 24,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 258,
      "externalSourceBytes": 150,
      "verificationMs": 0,
      "parentProofBytes": 14469
    },
    {
      "p": 3,
      "q": 12,
      "n": 15,
      "edges": 36,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 382,
      "externalSourceBytes": 235,
      "verificationMs": 0,
      "parentProofBytes": 37907
    },
    {
      "p": 3,
      "q": 64,
      "n": 67,
      "edges": 192,
      "lower": 3,
      "upper": 3,
      "certificateBytes": 2431,
      "externalSourceBytes": 2638,
      "verificationMs": 1,
      "parentProofBytes": null
    },
    {
      "p": 4,
      "q": 32,
      "n": 36,
      "edges": 128,
      "lower": 4,
      "upper": 4,
      "certificateBytes": 1312,
      "externalSourceBytes": 1193,
      "verificationMs": 0,
      "parentProofBytes": null
    },
    {
      "p": 8,
      "q": 128,
      "n": 136,
      "edges": 1024,
      "lower": 8,
      "upper": 8,
      "certificateBytes": 11110,
      "externalSourceBytes": 25357,
      "verificationMs": 7,
      "parentProofBytes": null
    }
  ],
  "ms": {
    "exhaustive": 6664,
    "total": 7167
  }
}
*/
