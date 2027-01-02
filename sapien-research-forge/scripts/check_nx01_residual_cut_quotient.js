/*
NX-01 P3/G0 | 2026-12-10 | parent 166e6149704f3fecd71fdf113b9e813000a60a2c; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
ANALYTIC_PROOF_CANDIDATE + FINITE PASS, not formal. Single fixed two-symbol cut, deterministic layered binary partial Boolean source. Terminal -1 and missing transitions are undefined.
Residual f_s(v): suffix words -> {-1,0,1}. Backward signatures: output at terminal, ordered pair of child residual classes otherwise; undefined residual is canonical -1, including explicit dead subgraphs. Induction on remaining depth proves exact equality iff signature class agrees. Receiver binds every original node to a quotient class (or -1) and checks terminal agreement, both transition congruences, unique signatures, surjectivity, and absence of empty classes. These are sufficient and minimal for complete residual semantics within each layer; not minimum machine for a restricted query. Prefix words accepted in quotient are exactly those accepted originally with same output; quotient prefixes may share class, but one original reachable representative per class suffices. For any infeasible set of original source rows, its image at cut classes is infeasible (any class encoder lifts), with cardinality no greater. Conversely an infeasible class/suffix set lifts to actual original source rows using a fixed reachable prefix per class with no cardinality increase. Hence exact minimum infeasible row count and SAT status invariant. No lossless reconstruction of prefix identities. This is a direct application of residual automaton minimization to the prior weighted pair/triple obstruction theorem (05eaa3d5), not a new general minimization theorem. Safe merge here uses equality including undefined, not merely absence of pair conflict: rows A=(0,-), B=(-,0), C=(1,0), D=(0,1) have bipartite conflict path; merging compatible A,B by union creates triangle with C,D and false UNSAT, exact five rows.
Producer records exact synchronized pair/triple truth values (including both valid successors even if one is true), graph potentials for all roots, explicit upper witness. Receiver checks local Boolean recurrence, root queries (same deterministic iteration order), each signed-edge potential and original-source upper witness. All-root potential certificates deliberately used in both variants to isolate quotient effect; no claim against parent transversal certificate or strongest classical solver. For infinity B=6n+1 suffices since any negative simple cycle has <=n edges (parallel edges allowed; weights <=3). Empty graph allowed. Verification uses shared small helper predicates, not independent formal kernel. Independent small reference enumerates literal rows and uses unit signed double-cover BFS. Complexity expected O(sum W_s) quotient build/verification with hash signatures and fixed binary alphabet; product state bound sum (W_s^2+W_s^3) becomes sum (r_s^2+r_s^3), plus original mapping O(sum W_s), root/potential and upper witness costs. Actual witness strings and dense all-root Dijkstra have additional costs, and worst case r_s=W_s. Input read and quotient mapping cannot be ignored. Classical context: Daciuk et al. 2000 https://aclanthology.org/J00-1002/ and Bryant 1986 doi:10.1109/TC.1986.1676819. No academic priority claim.
Execution V8, Date.now single run, small synthetic panel (729 small tables + 512 source+cut-distinct random DAGs) and 8 structural stress models. Raw and quotient paths use same solver and receiver; qBytes includes quotient and map, excludes common original source, rawBytes proof only. Timings exclude literal reference and mutation except overall. Initial test aborted on erroneous expected 6 for compatibility control (actual 5), corrected before successful run; no failed-run measurements used. No peak RAM/energy/dependency audit, no external LRAT/Lean/CakePB/live Olivia/Corsa. Full historical companion package unavailable. G0 OPEN, G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL; no general speed or formal promotion. NEXT: avoid product closure by enumerating distinct suffix columns (adaptive dispatch by width/signature diversity), compare same source-bound assurance with strongest compact baseline on held-out workload; separately close G0 provenance.
Actual V8 output:
{
  "tables": 729,
  "random": 512,
  "sat": 1241,
  "unsat": 0,
  "mutations": 2987,
  "rawStates": 5882,
  "qStates": 2655,
  "rawBytes": 151485,
  "qBytes": 268143,
  "rawProduceMs": 55,
  "qBuildMs": 35,
  "qProduceMs": 38,
  "rawVerifyMs": 55,
  "qBindMs": 61,
  "qVerifyMs": 37,
  "stress": [
    {
      "family": "reachable duplicate residuals",
      "n": 4,
      "L": 5,
      "rawNodes": 15,
      "qNodes": 8,
      "rawCut": 4,
      "qCut": 3,
      "rawStates": 39,
      "qStates": 12,
      "rawBytes": 707,
      "qBytes": 401,
      "rawProduceMs": 1,
      "qBuildMs": 0,
      "qProduceMs": 0,
      "rawVerifyMs": 1,
      "qBindMs": 0,
      "qVerifyMs": 0
    },
    {
      "family": "reachable duplicate residuals",
      "n": 8,
      "L": 5,
      "rawNodes": 31,
      "qNodes": 11,
      "rawCut": 8,
      "qCut": 3,
      "rawStates": 231,
      "qStates": 12,
      "rawBytes": 3949,
      "qBytes": 465,
      "rawProduceMs": 1,
      "qBuildMs": 0,
      "qProduceMs": 0,
      "rawVerifyMs": 2,
      "qBindMs": 0,
      "qVerifyMs": 0
    },
    {
      "family": "reachable duplicate residuals",
      "n": 16,
      "L": 5,
      "rawNodes": 63,
      "qNodes": 14,
      "rawCut": 16,
      "qCut": 3,
      "rawStates": 1455,
      "qStates": 12,
      "rawBytes": 25627,
      "qBytes": 561,
      "rawProduceMs": 8,
      "qBuildMs": 0,
      "qProduceMs": 0,
      "rawVerifyMs": 9,
      "qBindMs": 0,
      "qVerifyMs": 0
    },
    {
      "family": "reachable duplicate residuals",
      "n": 32,
      "L": 5,
      "rawNodes": 127,
      "qNodes": 17,
      "rawCut": 32,
      "qCut": 3,
      "rawStates": 9543,
      "qStates": 12,
      "rawBytes": 173633,
      "qBytes": 725,
      "rawProduceMs": 89,
      "qBuildMs": 0,
      "qProduceMs": 0,
      "rawVerifyMs": 62,
      "qBindMs": 0,
      "qVerifyMs": 0
    },
    {
      "family": "reachable duplicate residuals",
      "n": 64,
      "L": 5,
      "rawNodes": 255,
      "qNodes": 20,
      "rawCut": 64,
      "qCut": 3,
      "rawStates": 67599,
      "qStates": 12,
      "rawBytes": 1282675,
      "qBytes": 1021,
      "rawProduceMs": 508,
      "qBuildMs": 1,
      "qProduceMs": 0,
      "rawVerifyMs": 551,
      "qBindMs": 0,
      "qVerifyMs": 0
    },
    {
      "family": "distinct residuals",
      "n": 4,
      "L": 5,
      "rawNodes": 31,
      "qNodes": 13,
      "rawCut": 4,
      "qCut": 4,
      "rawStates": 98,
      "qStates": 41,
      "rawBytes": 1636,
      "qBytes": 936,
      "rawProduceMs": 0,
      "qBuildMs": 0,
      "qProduceMs": 1,
      "rawVerifyMs": 0,
      "qBindMs": 0,
      "qVerifyMs": 1
    },
    {
      "family": "distinct residuals",
      "n": 8,
      "L": 5,
      "rawNodes": 63,
      "qNodes": 21,
      "rawCut": 8,
      "qCut": 8,
      "rawStates": 581,
      "qStates": 128,
      "rawBytes": 9699,
      "qBytes": 2543,
      "rawProduceMs": 3,
      "qBuildMs": 0,
      "qProduceMs": 1,
      "rawVerifyMs": 3,
      "qBindMs": 0,
      "qVerifyMs": 1
    },
    {
      "family": "distinct residuals",
      "n": 16,
      "L": 5,
      "rawNodes": 255,
      "qNodes": 49,
      "rawCut": 16,
      "qCut": 16,
      "rawStates": 6000,
      "qStates": 694,
      "rawBytes": 105415,
      "qBytes": 12707,
      "rawProduceMs": 19,
      "qBuildMs": 1,
      "qProduceMs": 11,
      "rawVerifyMs": 36,
      "qBindMs": 0,
      "qVerifyMs": 10
    }
  ],
  "compatibilityCounterexample": {
    "original": null,
    "unionMerged": 5,
    "rows": [
      [
        0,
        -1
      ],
      [
        -1,
        0
      ],
      [
        1,
        0
      ],
      [
        0,
        1
      ]
    ],
    "merged": [
      [
        0,
        0
      ],
      [
        1,
        0
      ],
      [
        0,
        1
      ]
    ]
  },
  "elapsedMs": 1933
}
*/

function research(){
"use strict";
const ok=(x,m="invariant")=>{if(!x)throw Error(m)},ms=()=>Date.now(),size=x=>JSON.stringify(x).length;
function valid(G,k){ok(Array.isArray(G)&&G.length>=2&&G[0].length===1&&Number.isInteger(k)&&k>=0&&k<G.length);for(let s=0;s<G.length;s++){ok(Array.isArray(G[s]));for(let v of G[s])ok(s===G.length-1?[-1,0,1].includes(v):Array.isArray(v)&&v.length===2&&v.every(x=>Number.isInteger(x)&&x>=-1&&x<G[s+1].length))}}
function quotient(G){let Q=G.map(()=>[]),M=G.map(()=>[]);for(let s=G.length-1;s>=0;s--){let dict=new Map;for(let v of G[s]){let z=s===G.length-1?v:v.map(j=>j<0?-1:M[s+1][j]);let dead=s===G.length-1?z===-1:z.every(j=>j===-1);if(dead){M[s].push(-1);continue}let key=JSON.stringify(z);if(!dict.has(key)){dict.set(key,Q[s].length);Q[s].push(z)}M[s].push(dict.get(key))}}return {Q,M}}
function bind(G,k,c){try{valid(G,k);let {Q,M}=c;ok(Array.isArray(Q)&&Array.isArray(M)&&Q.length===G.length&&M.length===G.length);for(let s=G.length-1;s>=0;s--){ok(Array.isArray(Q[s])&&Array.isArray(M[s])&&M[s].length===G[s].length);let sig=new Set,seen=new Set;for(let z of Q[s]){ok(s===G.length-1?[0,1].includes(z):Array.isArray(z)&&z.length===2&&z.some(j=>j>=0)&&z.every(j=>Number.isInteger(j)&&j>=-1&&j<Q[s+1].length));let a=JSON.stringify(z);ok(!sig.has(a));sig.add(a)}for(let i=0;i<G[s].length;i++){let z=G[s][i],m=M[s][i];ok(Number.isInteger(m)&&m>=-1&&m<Q[s].length);if(s===G.length-1){ok(m<0?z===-1:Q[s][m]===z)}else{let a=z.map(j=>j<0?-1:M[s+1][j]);ok(m<0?a.every(j=>j===-1):a.every((x,j)=>x===Q[s][m][j]))}if(m>=0)seen.add(m)}ok(seen.size===Q[s].length)}return true}catch{return false}}
function prefixes(G,k,root){let P=new Map;if(root>=0)P.set(root,"");for(let s=0;s<k;s++){let Z=new Map;for(let [v,w] of P)for(let a=0;a<2;a++){let j=G[s][v][a];if(j>=0&&!Z.has(j))Z.set(j,w+a)}P=Z}return P}
const pat=a=>a.every(x=>x>=0)&&a[0]!==a[1]&&(a.length===2||a[0]===a[2]),key=t=>t.join(",");
function solve(G,k,root){let P=prefixes(G,k,root),V=[...P.keys()].sort((a,b)=>a-b),n=V.length,d=G.length-1,mem=G.map(()=>new Map),edges=[],pairs=Array.from({length:n},()=>new Set);
function f(s,t){let id=key(t),m=mem[s];if(m.has(id))return m.get(id);let b=false;if(s===d)b=pat(t.map(i=>G[s][i]));else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.every(i=>i>=0)&&f(s+1,u))b=true}m.set(id,b);return b}
function witness(t){let w="";for(let s=k;s<d;s++){let found=false;for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.every(i=>i>=0)&&f(s+1,u)){t=u;w+=a;found=true;break}}ok(found)}return w}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(f(k,[V[i],V[j]])){pairs[i].add(j);pairs[j].add(i);edges.push([i,j,1,-1])}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let h0=-1;for(let h of pairs[i])if(pairs[j].has(h)&&f(k,[V[i],V[h],V[j]])){h0=h;break}if(h0>=0)edges.push([i,j,0,h0])}
let H=Array.from({length:2*n},()=>[]);for(let e of edges){let [i,j,p]=e;for(let b=0;b<2;b++){let x=2*i+b,y=2*j+(b^p);H[x].push([y,e]);H[y].push([x,e])}}
let L=Infinity,words=[],distances=[];for(let i=0;i<n;i++){let D=Array(2*n).fill(Infinity),done=Array(2*n).fill(false),pred=[];D[2*i]=0;for(let q=0;q<2*n;q++){let u=-1;for(let v=0;v<2*n;v++)if(!done[v]&&(u<0||D[v]<D[u]))u=v;if(u<0||!Number.isFinite(D[u]))break;done[u]=true;for(let [v,e] of H[u]){let cost=e[2]?2:3;if(D[u]+cost<D[v]){D[v]=D[u]+cost;pred[v]=[u,e]}}}distances.push(D);if(D[2*i+1]<L){L=D[2*i+1];let W=[];for(let u=2*i+1;u!==2*i;){let [v,e]=pred[u],t=e[2]?[V[e[0]],V[e[1]]]:[V[e[0]],V[e[3]],V[e[1]]],w=witness(t);W.push(...t.map(j=>P.get(j)+w));u=v}words=[...new Set(W)]}}
let B=Number.isFinite(L)?L:6*n+1;L=Number.isFinite(L)?L:null;ok(L===null||words.length===L,"witness cardinality");
return {L,c:{T:mem.map(m=>[...m]),P:distances.map(D=>D.map(x=>Math.min(x,B))),words},n,states:mem.reduce((z,m)=>z+m.size,0)}}
function verify(G,k,root,original,L,c){try{let d=G.length-1;ok(c&&Array.isArray(c.T)&&c.T.length===G.length&&Array.isArray(c.P)&&Array.isArray(c.words));let V=[...prefixes(G,k,root).keys()].sort((a,b)=>a-b),n=V.length,B=L===null?6*n+1:L;ok(L===null||Number.isSafeInteger(L)&&L>=1&&L<=6*n);let T=c.T.map((a,s)=>{ok(Array.isArray(a)&&(s>=k||a.length===0));let m=new Map;for(let z of a){ok(Array.isArray(z)&&z.length===2&&typeof z[0]==="string"&&/^(0|[1-9]\d*),(0|[1-9]\d*)(,(0|[1-9]\d*))?$/.test(z[0])&&typeof z[1]==="boolean"&&!m.has(z[0]));ok(z[0].split(",").map(Number).every(i=>Number.isSafeInteger(i)&&i<G[s].length));m.set(...z)}return m});
for(let s=d;s>=k;s--)for(let [id,b] of T[s]){let t=id.split(",").map(Number);if(s===d){ok(b===pat(t.map(i=>G[s][i])));continue}let actual=false;for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.some(i=>i<0))continue;ok(T[s+1].has(key(u)));actual=actual||T[s+1].get(key(u))}ok(actual===b)}
function get(t){let id=key(t);ok(T[k].has(id));return T[k].get(id)}
let E=[],N=Array.from({length:n},()=>new Set);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(get([V[i],V[j]])){N[i].add(j);N[j].add(i);E.push([i,j,1])}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let h of N[i])if(N[j].has(h)&&get([V[i],V[h],V[j]])){E.push([i,j,0]);break}
ok(c.P.length===n);for(let i=0;i<n;i++){let p=c.P[i];ok(Array.isArray(p)&&p.length===2*n&&p.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=B)&&p[2*i]===0&&p[2*i+1]===B);for(let [u,v,a] of E)for(let b=0;b<2;b++)ok(Math.abs(p[2*u+b]-p[2*v+(b^a)])<=(a?2:3))}
if(L===null){ok(c.words.length===0);return true}ok(c.words.length===L&&new Set(c.words).size===L);
let rows=[];for(let w of c.words){ok(typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));let v=0;for(let s=0;s<d;s++){v=original[s][v][+w[s]];ok(v>=0)}let y=original[d][v];ok(y===0||y===1);rows.push([w.slice(0,k),w.slice(k),y])}
let A=new Map(rows.map(r=>[r[0],new Set]));for(let a of rows)for(let b of rows)if(a[1]===b[1]&&a[2]!==b[2])A.get(a[0]).add(b[0]);let color=new Map,bad=false;for(let u of A.keys())if(!color.has(u)){color.set(u,0);let q=[u];for(let x of q)for(let y of A.get(x)){if(!color.has(y)){color.set(y,color.get(x)^1);q.push(y)}else if(color.get(y)===color.get(x))bad=true}}return bad
}catch{return false}}
function literal(G,k){let d=G.length-1,R=[];function dfs(s,v,w){if(s===d){if(G[s][v]>=0)R.push([w.slice(0,k),w.slice(k),G[s][v]]);return}for(let a=0;a<2;a++){let j=G[s][v][a];if(j>=0)dfs(s+1,j,w+a)}}dfs(0,0,"");let n=R.length,A=Array.from({length:2*n},()=>[]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let a=R[i],b=R[j],p=a[0]===b[0]?0:a[1]===b[1]&&a[2]!==b[2]?1:-1;if(p>=0)for(let z=0;z<2;z++){let u=2*i+z,v=2*j+(z^p);A[u].push(v);A[v].push(u)}}let L=Infinity;for(let i=0;i<n;i++){let Q=[2*i],D=Array(2*n).fill(-1);D[2*i]=0;for(let u of Q)for(let v of A[u])if(D[v]<0){D[v]=D[u]+1;Q.push(v)}if(D[2*i+1]>=0)L=Math.min(L,D[2*i+1])}return Number.isFinite(L)?L:null}
function matrix(T){let k=Math.max(1,Math.ceil(Math.log2(T.length))),l=Math.max(1,Math.ceil(Math.log2(T[0].length))),G=[];for(let s=0;s<k+l;s++)G.push(Array.from({length:2**s},(_,i)=>[2*i,2*i+1]));G.push(Array.from({length:2**(k+l)},(_,i)=>T[i>>l]?.[i%(2**l)]??-1));return [G,k]}
let st={tables:0,random:0,sat:0,unsat:0,mutations:0,rawStates:0,qStates:0,rawBytes:0,qBytes:0,rawProduceMs:0,qBuildMs:0,qProduceMs:0,rawVerifyMs:0,qBindMs:0,qVerifyMs:0,stress:[]};
function test(G,k,expected,acc=true,mut=true){valid(G,k);let t=ms(),raw=solve(G,k,0),rp=ms()-t;t=ms();let q=quotient(G),qb=ms()-t;t=ms();ok(bind(G,k,q),"bind");let qv=ms()-t;t=ms();let red=solve(q.Q,k,q.M[0][0]),qp=ms()-t;ok(raw.L===expected&&red.L===expected,"literal mismatch "+JSON.stringify({G,k,expected,raw:raw.L,red:red.L}));t=ms();ok(verify(G,k,0,G,raw.L,raw.c),"raw verify");let rv=ms()-t;t=ms();ok(verify(q.Q,k,q.M[0][0],G,red.L,red.c),"red verify");let vv=ms()-t;
let row={L:expected,rawNodes:G.reduce((a,b)=>a+b.length,0),qNodes:q.Q.reduce((a,b)=>a+b.length,0),rawCut:raw.n,qCut:red.n,rawStates:raw.states,qStates:red.states,rawBytes:size(raw.c),qBytes:size({quotient:q,proof:red.c}),rawProduceMs:rp,qBuildMs:qb,qProduceMs:qp,rawVerifyMs:rv,qBindMs:qv,qVerifyMs:vv};
if(acc){st[expected===null?"sat":"unsat"]++;for(let f of Object.keys(row))if(f in st&&typeof st[f]==="number")st[f]+=row[f]}
if(mut){let c=JSON.parse(JSON.stringify(q)),s=c.M.findIndex(a=>a.some(j=>j>=0));if(s>=0){let i=c.M[s].findIndex(j=>j>=0);c.M[s][i]=-1;ok(!bind(G,k,c),"bad map");st.mutations++}let c2=JSON.parse(JSON.stringify(red.c)),s2=c2.T.findIndex(a=>a.length);if(s2>=0){c2.T[s2][0][1]=!c2.T[s2][0][1];ok(!verify(q.Q,k,q.M[0][0],G,red.L,c2),"bad DP");st.mutations++}if(red.c.P.length){let p=JSON.parse(JSON.stringify(red.c));p.P[0][0]=1;ok(!verify(q.Q,k,q.M[0][0],G,red.L,p),"bad potential");st.mutations++}if(expected!==null){let p={...red.c,words:red.c.words.slice(1)};ok(!verify(q.Q,k,q.M[0][0],G,red.L,p),"bad upper");st.mutations++}}
return row}
let start=ms();for(let z=0;z<729;z++){let v=z,T=Array.from({length:2},()=>Array.from({length:3},()=>{let x=v%3-1;v=Math.floor(v/3);return x}));let [G,k]=matrix(T);test(G,k,literal(G,k));st.tables++}
let seed=0x6b91de2f,rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)},seen=new Set;while(st.random<512){let d=3+rnd(4),W=[1,...Array.from({length:d},()=>1+rnd(6))],G=W.map((w,s)=>Array.from({length:w},()=>s===d?rnd(3)-1:[rnd(W[s+1]+1)-1,rnd(W[s+1]+1)-1])),k=rnd(d+1),id=JSON.stringify([G,k]);if(seen.has(id))continue;seen.add(id);test(G,k,literal(G,k));st.random++}
const ctrl=[[0,-1],[-1,0],[1,0],[0,1]],bad=[[0,0],[1,0],[0,1]];let [g,k]=matrix(ctrl),[h,j]=matrix(bad);ok(literal(g,k)===null&&literal(h,j)===5,"compatibility example");st.compatibilityCounterexample={original:literal(g,k),unionMerged:literal(h,j),rows:ctrl,merged:bad};
for(let n of [4,8,16,32,64]){let T=Array.from({length:n},(_,i)=>[[0,0],[1,-1],[0,1]][i%3]);let [G,k]=matrix(T);let row=test(G,k,5,false,false);st.stress.push({family:"reachable duplicate residuals",n,...row})}
for(let n of [4,8,16]){let T=Array.from({length:n},(_,i)=>Array.from({length:Math.ceil(Math.log2(n))+1},(_,j)=>j===0?i%2:(i>>(j-1))&1));let [G,k]=matrix(T);let row=test(G,k,literal(G,k),false,false);st.stress.push({family:"distinct residuals",n,...row})}
st.elapsedMs=ms()-start;return st
}
console.log(JSON.stringify(research(),null,2));
