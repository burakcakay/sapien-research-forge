/*
NX-01 P3/G0 2026-12-11. Parent c39709ca0a3e9307c63ebe702cc4a112dbf44244; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Status ANALYTIC_PROOF_CANDIDATE + FINITE PASS; not formal; no priority claim.
Scope: fixed-length binary suffix words from an externally supplied set of reachable cut roots (all G[0] nodes), deterministic partial layered DAG, two memory labels, binary outputs; source rows are (root,word). No full recovery, other bottlenecks, or general SAT claim.
New result: let U(w)=OR_i (1 << f_i(w)) over defined outputs. An odd edge i,j of weight 2 exists iff a common suffix yields different defined bits. An even edge of weight 3 exists iff a common suffix yields equal defined bits AND U(w)=3. Proof: U=3 guarantees some opposite-output root h, necessarily distinct from i,j; conversely any witness triple gives U=3. Thus BOTH edge types in prior check_nx01_succinct_minimum_cut_source.js are preserved exactly, not just five-row gate. For the exact minimum apply the parent weighted signed graph theorem: any negative walk supplies at most its weight in distinct rows; a shortest negative cycle in the row graph is chordless, its inequality runs have length 1 or 2 (longer gives a chord), separated by single equality links, so its row count equals compressed walk weight. Infinity means SAT. The same global mixed-language mask is shared across all pairs.
Construct reachable subsets S of source states under each common word prefix; successor is image of S under the input bit with missing transitions dropped. Terminal mask is OR of defined outputs. Bottom-up quotient of this subset DAG by residual mask behavior preserves all words by induction. Synchronize pair of source nodes with that quotient, terminal value is odd/even mask, OR over successors. Receiver checks source-bound subset closure from full initial root set, local quotient semantics, every pair recurrence and coverage, then recomputes minimum by independent Floyd-Warshall. It does not rely on producer search or on unverified absence of triple witnesses. No claim of portable minimum witness or reduced verification complexity; this receipt certifies the exact minimum via recomputation. Receiver does not require canonical minimal quotient, only correct reachable semantics. Source graph excluded from packet bytes. All source roots are assumed reachable by contract; no prefix-reachability claim.
Work: subset closure costs O(sum_s sum_{S reached}|S|) plus sorting/hash/key overhead, pair state count <= sum_s W_s^2 R_s where R_s is residual mask quotient width. Min computation O(n^3); source validation O(N). Receiver additionally linear scans of S for q membership and cubic Floyd-Warshall. Explicit subset states can be exponential even for a small mask language: n bit readers retaining distinct tags yield 2^n subsets at layer n with O(n^2) source size. Hard state/member budget returns UNKNOWN, not false; classical triple solver remains separately executed (not certified fallback). Budget does not bound elapsed time, source validation or final shortest-path computation. No end-to-end speed claim: direct comparator uses pair/triple short-circuit DP without a proof packet. Benchmarks synthetic, three fixed-order repetitions, millisecond Date.now. Physical peak RAM, energy, external dependency audit, natural workloads, strongest BDD Apply baseline NOT MEASURED. No actual Olivia/Corsa invocation, Lean/CakePB/LRAT, full historical evidence or original OMEGA-006 packet. G0 OPEN/G1 LOCKED, NX-01 PARTIAL, provenance UNKNOWN. No merge.
Classical context: Bryant 1986, Graph-Based Algorithms for Boolean Function Manipulation, doi:10.1109/TC.1986.1676819 (Apply/union and worst-case exponential diagrams); Witsenhausen 1976 doi:10.1109/TIT.1976.1055607 (zero-error side-information conflict graph). This is an application of classical subset construction and symbolic products, no academic novelty claim.
NEXT: implement source-bound alternative using incremental BDD union Apply with shared proof DAG and deterministic budget, compare both to a strong bitset/triple reference and integrate witness reconstruction + shortest-path lower certificates. Do not promote general performance or G0 status.
Actual execution (V8):
{
  "counts": {
    "tables": 19683,
    "SAT": 16419,
    "five": 3216,
    "larger": 48,
    "mutations": 118098
  },
  "stress": [
    {
      "n": 8,
      "pad": false,
      "sourceNodes": 68,
      "subsetStates": 20,
      "subsetMembers": 91,
      "quotientNodes": 11,
      "pairStates": 198,
      "tripleReferenceStates": 1158,
      "packetBytes": 3161,
      "produceMs": 1,
      "verifyMs": 1,
      "directReferenceMs": 1
    },
    {
      "n": 8,
      "pad": true,
      "sourceNodes": 70,
      "subsetStates": 22,
      "subsetMembers": 96,
      "quotientNodes": 13,
      "pairStates": 213,
      "tripleReferenceStates": 1245,
      "packetBytes": 3413,
      "produceMs": 1,
      "verifyMs": 1,
      "directReferenceMs": 2
    },
    {
      "n": 16,
      "pad": false,
      "sourceNodes": 218,
      "subsetStates": 41,
      "subsetMembers": 339,
      "quotientNodes": 15,
      "pairStates": 1327,
      "tripleReferenceStates": 16921,
      "packetBytes": 19458,
      "produceMs": 4,
      "verifyMs": 8,
      "directReferenceMs": 22
    },
    {
      "n": 16,
      "pad": true,
      "sourceNodes": 221,
      "subsetStates": 44,
      "subsetMembers": 346,
      "quotientNodes": 18,
      "pairStates": 1359,
      "tripleReferenceStates": 17290,
      "packetBytes": 19994,
      "produceMs": 4,
      "verifyMs": 9,
      "directReferenceMs": 23
    },
    {
      "n": 32,
      "pad": false,
      "sourceNodes": 720,
      "subsetStates": 82,
      "subsetMembers": 1269,
      "quotientNodes": 19,
      "pairStates": 8773,
      "tripleReferenceStates": 232224,
      "packetBytes": 129629,
      "produceMs": 26,
      "verifyMs": 56,
      "directReferenceMs": 344
    },
    {
      "n": 32,
      "pad": true,
      "sourceNodes": 724,
      "subsetStates": 86,
      "subsetMembers": 1278,
      "quotientNodes": 23,
      "pairStates": 8839,
      "tripleReferenceStates": 233694,
      "packetBytes": 130825,
      "produceMs": 27,
      "verifyMs": 55,
      "directReferenceMs": 353
    }
  ],
  "budget": [
    {
      "n": 6,
      "sourceNodes": 65,
      "distinctSubsetsAtLayerN": 64,
      "budget": 5000,
      "kind": "exact",
      "reference": 5
    },
    {
      "n": 10,
      "sourceNodes": 167,
      "distinctSubsetsAtLayerN": 1024,
      "budget": 5000,
      "kind": "UNKNOWN",
      "reference": 5
    },
    {
      "n": 14,
      "sourceNodes": 317,
      "distinctSubsetsAtLayerN": 16384,
      "budget": 5000,
      "kind": "UNKNOWN",
      "reference": 5
    }
  ],
  "mismatch": 0,
  "censusMs": 7554,
  "totalMs": 10409
}
*/
function nxMixed(){
"use strict";
const A=(x,m="assert")=>{if(!x)throw Error(m)},J=JSON.stringify,clone=x=>JSON.parse(J(x)),ms=()=>Date.now();
const profile="NX01/mixed-language-minimum/v1";
const sorted=x=>[...new Set(x.filter(v=>v>=0))].sort((a,b)=>a-b);
function valid(G){A(Array.isArray(G)&&G.length>=1&&G.length<=257);for(let s=0;s<G.length;s++){A(Array.isArray(G[s]));for(let v of G[s])A(s===G.length-1?[-1,0,1].includes(v):Array.isArray(v)&&v.length===2&&v.every(i=>Number.isSafeInteger(i)&&i>=-1&&i<G[s+1].length));}}
function move(G,s,S,b){return sorted(S.map(i=>G[s][i][b]))}
function sourceMask(G,S){return S.reduce((a,i)=>a|(G.at(-1)[i]<0?0:1<<G.at(-1)[i]),0)}
// Exact subset closure, followed by bottom-up semantic quotient into a 4-output DFA.
function union(G,limit){
 let S=G.map(()=>[]),I=G.map(()=>new Map),Q=G.map(()=>[]),work=0;
 function add(s,L){let k=L.join(",");if(I[s].has(k))return I[s].get(k);work+=1+L.length;if(work>limit)throw Error("BUDGET");let id=S[s].length;I[s].set(k,id);S[s].push({L,q:-1});return id}
 add(0,G[0].map((_,i)=>i));
 for(let s=0;s<G.length-1;s++)for(let e of S[s])for(let b=0;b<2;b++)add(s+1,move(G,s,e.L,b));
 for(let s=G.length-1;s>=0;s--){let D=new Map;for(let e of S[s]){let v=s===G.length-1?sourceMask(G,e.L):[0,1].map(b=>S[s+1][I[s+1].get(move(G,s,e.L,b).join(","))].q),k=J(v);if(!D.has(k)){D.set(k,Q[s].length);Q[s].push(v)}e.q=D.get(k)}}
 return {S,Q,work};
}
const pairkey=(i,j,q)=>[Math.min(i,j),Math.max(i,j),q].join(",");
function solve(G,limit=100000){
 valid(G);let U;try{U=union(G,limit)}catch(e){if(e.message==="BUDGET")return {kind:"UNKNOWN"};throw e}
 const {S,Q}=U,P=G.map(()=>new Map),d=G.length-1,n=G[0].length;
 let cost=U.work;
 function f(s,i,j,q){let k=pairkey(i,j,q);if(P[s].has(k))return P[s].get(k);if(++cost>limit)throw Error("BUDGET");let v=0;
 if(s===d){let a=G[s][i],b=G[s][j];if(a>=0&&b>=0)v=a!==b?1:Q[s][q]===3?2:0;}
 else for(let a=0;a<2;a++){let x=G[s][i][a],y=G[s][j][a];if(x>=0&&y>=0)v|=f(s+1,x,y,Q[s][q][a]);}
 P[s].set(k,v);return v}
 let E=[];try{for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j,f(0,i,j,S[0][0].q)])}catch(e){if(e.message==="BUDGET")return {kind:"UNKNOWN"};throw e}
 return {kind:"exact",profile,minimum:minimum(n,E),S,Q,P:P.map(m=>[...m])};
}
// Producer dense Dijkstra on parity cover. Infinity encoded as null.
function minimum(n,E){let L=Infinity,H=Array.from({length:2*n},()=>[]);
 for(let [i,j,m] of E)for(let p=0;p<2;p++)for(let [bit,w,flip] of [[1,2,1],[2,3,0]])if(m&bit){let u=2*i+p,v=2*j+(p^flip);H[u].push([v,w]);H[v].push([u,w])}
 for(let i=0;i<n;i++){let D=Array(2*n).fill(Infinity),used=Array(2*n).fill(false);D[2*i]=0;for(let k=0;k<2*n;k++){let u=-1;for(let v=0;v<2*n;v++)if(!used[v]&&(u<0||D[v]<D[u]))u=v;if(u<0||!Number.isFinite(D[u]))break;used[u]=true;for(let [v,w] of H[u])D[v]=Math.min(D[v],D[u]+w)}L=Math.min(L,D[2*i+1]);}
 return Number.isFinite(L)?L:null;
}
// Receiver: external goal and source, subset closure, quotient local semantics,
// pair recurrence, then independent Floyd-Warshall. Recomputes graph lower bound.
function verify(G,goal,R){try{
 valid(G);A(R&&R.kind==="exact"&&R.profile===profile&&R.minimum===goal);
 const {S,Q,P}=R,d=G.length-1,n=G[0].length;A([S,Q,P].every(x=>Array.isArray(x)&&x.length===G.length));
 let idx=S.map((L,s)=>{A(Array.isArray(L));let m=new Map;for(let e of L){A(e&&Array.isArray(e.L)&&e.L.every((i,k)=>Number.isSafeInteger(i)&&i>=0&&i<G[s].length&&(k===0||e.L[k-1]<i)));let k=e.L.join(",");A(!m.has(k)&&Number.isInteger(e.q)&&e.q>=0&&Array.isArray(Q[s])&&e.q<Q[s].length);m.set(k,e.q)}return m});
 A(S[0].length===1&&idx[0].has(G[0].map((_,i)=>i).join(",")));
 for(let s=0;s<=d;s++){A(Array.isArray(Q[s])&&Q[s].length>0);for(let e of S[s]){
  let v=Q[s][e.q];if(s===d){let z=0;for(let i of e.L){let x=G[s][i];if(x!==-1)z|=2**x}A(v===z);}
  else{A(Array.isArray(v)&&v.length===2);for(let b=0;b<2;b++){let L=new Set;for(let i of e.L){let x=G[s][i][b];if(x!==-1)L.add(x)}let k=[...L].sort((a,b)=>a-b).join(",");A(idx[s+1].has(k)&&idx[s+1].get(k)===v[b]);}}
 }}
 const M=P.map((L,s)=>{A(Array.isArray(L));let m=new Map;for(let e of L){A(Array.isArray(e)&&e.length===2&&typeof e[0]==="string"&&Number.isInteger(e[1])&&e[1]>=0&&e[1]<=3);let t=e[0].split(",").map(Number);A(t.length===3&&t.join(",")===e[0]&&t.every(Number.isSafeInteger)&&t[0]>=0&&t[0]<=t[1]&&t[1]<G[s].length&&t[2]>=0&&t[2]<Q[s].length&&S[s].some(z=>z.q===t[2])&&!m.has(e[0]));m.set(e[0],e[1]);}return m});
 for(let s=d;s>=0;s--)for(let [k,v] of M[s]){let [i,j,q]=k.split(",").map(Number),z=0;if(s===d){let x=G[s][i],y=G[s][j];if(x>=0&&y>=0)z=x!==y?1:Q[s][q]===3?2:0;}else for(let a=0;a<2;a++){let x=G[s][i][a],y=G[s][j][a];if(x<0||y<0)continue;let k2=[Math.min(x,y),Math.max(x,y),Q[s][q][a]].join(",");A(M[s+1].has(k2));z|=M[s+1].get(k2)}A(z===v);}
 let D=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i===j?0:Infinity));
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let k=[i,j,S[0][0].q].join(",");A(M[0].has(k));let v=M[0].get(k);for(let p=0;p<2;p++){if(v&1)D[2*i+p][2*j+(p^1)]=D[2*j+(p^1)][2*i+p]=2;if(v&2)D[2*i+p][2*j+p]=D[2*j+p][2*i+p]=3;}}
 for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++)for(let j=0;j<2*n;j++)D[i][j]=Math.min(D[i][j],D[i][k]+D[k][j]);
 let l=Infinity;for(let i=0;i<n;i++)l=Math.min(l,D[2*i][2*i+1]);A((Number.isFinite(l)?l:null)===goal);return true;
 }catch{return false}}
 // Independent classical synchronized pair/triple DP. No certificate generation.
function triple(G){let M=G.map(()=>new Map),d=G.length-1,n=G[0].length,roots=0;
 function f(s,t){let k=t.join(",");if(M[s].has(k))return M[s].get(k);let z=false;
 if(s===d){let x=t.map(i=>G[s][i]);z=x.every(y=>y>=0)&&(x.length===2?x[0]!==x[1]:x[0]===x[1]&&x[0]!==x[2]);}
 else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.every(i=>i>=0)&&f(s+1,u)){z=true;break}}
 M[s].set(k,z);return z}
 let E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let v=f(0,[i,j])?1:0;for(let h=0;h<n;h++)if(h!==i&&h!==j){roots++;if(f(0,[i,j,h])){v|=2;break}}E.push([i,j,v])}return {minimum:minimum(n,E),states:M.reduce((a,m)=>a+m.size,0),roots,E}}
 // Literal subset oracle, independent of signed-weight reduction.
function oracle(T){let R=[];for(let i=0;i<T.length;i++)for(let j=0;j<T[i].length;j++)if(T[i][j]>=0)R.push([i,j,T[i][j]]);
 function bad(L){for(let m=0;m<2**T.length;m++){let good=true;for(let a=0;a<L.length&&good;a++)for(let b=a+1;b<L.length;b++)if(L[a][1]===L[b][1]&&L[a][2]!==L[b][2]&&((m>>L[a][0])&1)===((m>>L[b][0])&1)){good=false;break}if(good)return false}return true}
 if(!bad(R))return null;for(let k=5;k<=R.length;k++){let L=[];function dfs(i){if(L.length===k)return bad(L);for(let j=i;j<=R.length-k+L.length;j++){L.push(R[j]);if(dfs(j+1))return true;L.pop()}return false}if(dfs(0))return k}throw Error("oracle");
}
function graph(T){let d=Math.ceil(Math.log2(T[0].length)),G=Array.from({length:d+1},()=>[]),C=G.map(()=>new Map);
 function f(s,r,l){let v=s===d?(T[r][l]??-1):[f(s+1,r,l),f(s+1,r,l+2**(d-s-1))];if(s>0&&(s===d?v<0:v.every(x=>x<0)))return -1;let k=J(v);if(s===0||!C[s].has(k)){let i=G[s].length;G[s].push(v);if(s>0)C[s].set(k,i);return i}return C[s].get(k)}
 for(let i=0;i<T.length;i++)f(0,i,0);return G}
 function family(n,pad){let C=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let c=Array(n).fill(-1);c[i]=0;c[j]=1;C.push(c)}if(pad)C.push(Array(n).fill(0));return Array.from({length:n},(_,i)=>C.map(c=>c[i]))}
 // n bit readers retain distinct tags after reading their bit. Full reachable subsets
 // at layer n encode all n bits even though the output mask has a small quotient.
 function bitread(n){let G=Array.from({length:n+2},()=>[]),ids=G.map(()=>new Map);
 function f(s,i,v){if(s===n+1){return v}let k=[i,v].join(",");if(ids[s].has(k))return ids[s].get(k);let x=G[s].length;ids[s].set(k,x);G[s].push(null);G[s][x]=[0,1].map(b=>f(s+1,i,s===i?b:v));return x}
 G[n+1]=[0,1];for(let i=0;i<n;i++)f(0,i,0);return G}
 let out={counts:{tables:0,SAT:0,five:0,larger:0,mutations:0},stress:[],budget:[],mismatch:0};let start=ms();
 function reject(G,g,p){A(!verify(G,g,p),"mutant accepted");out.counts.mutations++}
 for(let z=0;z<3**9;z++){let x=z,T=Array.from({length:3},()=>Array.from({length:3},()=>{let v=x%3-1;x=Math.floor(x/3);return v}));let G=graph(T),g=oracle(T),r=solve(G),b=triple(G);A(r.minimum===g&&b.minimum===g&&verify(G,g,r),"census discrepancy");out.counts.tables++;out.counts[g===null?"SAT":g===5?"five":"larger"]++;
 let p=clone(r);p.profile="wrong";reject(G,g,p);reject(G,g===null?5:null,r);p=clone(r);p.S[0][0].L.pop();reject(G,g,p);p=clone(r);p.P[0].pop();reject(G,g,p);p=clone(r);p.P[0][0][1]^=1;reject(G,g,p);p=clone(r);let e=p.S.at(-1)[0];p.Q.at(-1)[e.q]^=1;reject(G,g,p);
 }
 out.censusMs=ms()-start;
 const med=x=>x.sort((a,b)=>a-b)[Math.floor(x.length/2)];
 for(let n of [8,16,32])for(let pad of [false,true]){let G=graph(family(n,pad)),t=[],v=[],b=[],R,B;for(let k=0;k<3;k++){let a=ms();R=solve(G,500000);t.push(ms()-a);a=ms();A(R.minimum===6&&verify(G,6,R));v.push(ms()-a);a=ms();B=triple(G);b.push(ms()-a);A(B.minimum===6)}
 out.stress.push({n,pad,sourceNodes:G.reduce((a,L)=>a+L.length,0),subsetStates:R.S.reduce((a,L)=>a+L.length,0),subsetMembers:R.S.flat().reduce((a,e)=>a+e.L.length,0),quotientNodes:R.Q.reduce((a,L)=>a+L.length,0),pairStates:R.P.reduce((a,L)=>a+L.length,0),tripleReferenceStates:B.states,packetBytes:J(R).length,produceMs:med(t),verifyMs:med(v),directReferenceMs:med(b)})}
 for(let n of [6,10,14]){let G=bitread(n),r=solve(G,5000);let b=triple(G);A(b.minimum===5);if(r.kind==="exact")A(verify(G,5,r));else A(!verify(G,5,r));out.budget.push({n,sourceNodes:G.reduce((a,L)=>a+L.length,0),distinctSubsetsAtLayerN:2**n,budget:5000,kind:r.kind,reference:b.minimum});}
 out.totalMs=ms()-start;return out;
}
console.log(JSON.stringify(nxMixed(),null,2));
