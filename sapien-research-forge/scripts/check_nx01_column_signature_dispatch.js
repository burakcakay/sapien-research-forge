/* NX-01 P3/G0, parent 522c04c6c5d47434f5c9086edb85c859a799459f; 2026-12-10. ANALYTIC_PROOF_CANDIDATE + FINITE PASS. Scope: suffix DAG with every cut root available; binary partial outputs. Exact backward column signature sets modulo global complement: S_d={canon(outputs)}, S_s={canon(pre_a(v)):v in S_{s+1},a in {0,1}}. Preimage commutes with complement including undefined, hence induction proves exact coverage and representative words check positive claims. Mixed column 0/1 yields all opposite pairs cost 2, same-sign pairs cost 3 iff an opposite root exists. This is exactly the prior pair/triple relation, not a new weighted-cycle theorem. Source-bound set recurrence and independent product recurrence, common potential and actual source-row upper witness, provide comparable prototype assurance, not formal. Exponential counterfamily: n roots each read a different suffix bit, 2^(n-1) complement classes, width O(n), depth n; capped dispatch falls back to bounded arity product. Cap is sum(W^2+W^3), charged W_s+1 per candidate; bounds wasted signature-generation coordinate work but not actual time/bytes/edge extraction. Signature edge emission O(D_cut*n^2), signature generation O(sum W_s D_{s+1}), receipt O(sum W_s D_s) plus witnesses/potentials. No universal speedup; small fixed-seed balanced subset, synthetic. Common source excluded from receipt bytes; work counters are different units. Single Date.now timing, no peak RAM/energy/dependency audit. Full historical package absent; G0 OPEN/G1 LOCKED, OMEGA-006 UNKNOWN, NX-01 PARTIAL. Classical context Bryant 1986 doi:10.1109/TC.1986.1676819; Witsenhausen 1976 doi:10.1109/TIT.1976.1055607. No priority claim. NEXT: charge edge emission and verifier work in dispatch, stronger bitset/BDD comparator, independent G0 lineage. Initial upload 47f075d4 had escaped line separators outside comments; corrected in this follow-up, preserving the original execution output below.
{
  "sat": 256,
  "unsat": 256,
  "mutations": 1792,
  "comparisons": 521,
  "small": {
    "colBytes": 197778,
    "prodBytes": 766369,
    "colMs": 77,
    "prodMs": 166,
    "colVerifyMs": 88,
    "prodVerifyMs": 184
  },
  "stress": [
    {
      "family": "low column diversity",
      "n": 8,
      "expected": 5,
      "kind": "col",
      "spent": 70,
      "cap": 38720,
      "prodStates": 581,
      "signatureCount": 3,
      "colBytes": 666,
      "prodBytes": 12122,
      "colMs": 2,
      "prodMs": 3,
      "colVerifyMs": 1,
      "prodVerifyMs": 5
    },
    {
      "family": "low column diversity",
      "n": 16,
      "expected": 5,
      "kind": "col",
      "spent": 398,
      "cap": 2417920,
      "prodStates": 6000,
      "signatureCount": 5,
      "colBytes": 2533,
      "prodBytes": 116603,
      "colMs": 9,
      "prodMs": 28,
      "colVerifyMs": 4,
      "prodVerifyMs": 30
    },
    {
      "family": "low column diversity",
      "n": 32,
      "expected": 5,
      "kind": "col",
      "spent": 782,
      "cap": 19256320,
      "prodStates": 26505,
      "signatureCount": 6,
      "colBytes": 6945,
      "prodBytes": 534539,
      "colMs": 78,
      "prodMs": 139,
      "colVerifyMs": 17,
      "prodVerifyMs": 164
    },
    {
      "family": "low column diversity",
      "n": 64,
      "expected": 5,
      "kind": "col",
      "spent": 1550,
      "cap": 153702400,
      "prodStates": 112140,
      "signatureCount": 7,
      "colBytes": 21934,
      "prodBytes": 2331092,
      "colMs": 516,
      "prodMs": 829,
      "colVerifyMs": 128,
      "prodVerifyMs": 755
    },
    {
      "family": "bit selection",
      "n": 4,
      "analyticalColumns": 8,
      "expected": 5,
      "kind": "col",
      "spent": 178,
      "cap": 1088,
      "prodStates": 86,
      "signatureCount": 8,
      "colBytes": 686,
      "prodBytes": 2036,
      "colMs": 0,
      "prodMs": 0,
      "colVerifyMs": 0,
      "prodVerifyMs": 1
    },
    {
      "family": "bit selection",
      "n": 8,
      "analyticalColumns": 128,
      "expected": 5,
      "kind": "col",
      "spent": 5098,
      "cap": 9376,
      "prodStates": 458,
      "signatureCount": 128,
      "colBytes": 12831,
      "prodBytes": 9959,
      "colMs": 6,
      "prodMs": 2,
      "colVerifyMs": 7,
      "prodVerifyMs": 3
    },
    {
      "family": "bit selection",
      "n": 12,
      "analyticalColumns": 2048,
      "expected": 5,
      "kind": "prod",
      "spent": 37155,
      "cap": 37152,
      "prodStates": 1294,
      "signatureCount": null,
      "colBytes": 28764,
      "prodBytes": 28764,
      "colMs": 19,
      "prodMs": 7,
      "colVerifyMs": 10,
      "prodVerifyMs": 9
    },
    {
      "family": "bit selection",
      "n": 16,
      "analyticalColumns": 32768,
      "expected": 5,
      "kind": "prod",
      "spent": 102866,
      "cap": 102848,
      "prodStates": 2786,
      "signatureCount": null,
      "colBytes": 61226,
      "prodBytes": 61226,
      "colMs": 42,
      "prodMs": 18,
      "colVerifyMs": 18,
      "prodVerifyMs": 20
    },
    {
      "family": "bit selection",
      "n": 20,
      "analyticalColumns": 524288,
      "expected": 5,
      "kind": "prod",
      "spent": 231058,
      "cap": 231040,
      "prodStates": 5126,
      "signatureCount": null,
      "colBytes": 111256,
      "prodBytes": 111256,
      "colMs": 93,
      "prodMs": 31,
      "colVerifyMs": 38,
      "prodVerifyMs": 35
    }
  ],
  "candidates": 617,
  "elapsedMs": 7656
}
*/
function research(){
"use strict";
const ok=(v,m="invariant")=>{if(!v)throw Error(m)},key=v=>v.join(","),bytes=v=>JSON.stringify(v).length,now=()=>Date.now();
function valid(G){ok(Array.isArray(G)&&G.length>0);G.forEach((L,s)=>{ok(Array.isArray(L));L.forEach(v=>ok(s===G.length-1?[-1,0,1].includes(v):Array.isArray(v)&&v.length===2&&v.every(j=>Number.isInteger(j)&&j>=-1&&j<G[s+1].length)))})}
function norm(v){let x=v.find(y=>y!==-1);return x===1?v.map(y=>y<0?-1:1-y):v}
function pre(L,v,a){return norm(L.map(t=>t[a]<0?-1:v[t[a]]))}
function run(G,i,w){for(let s=0;s<w.length;s++){if(i<0)return -1;i=G[s][i][+w[s]]}return i<0?-1:G[w.length][i]}
function col(G,cap=Infinity){let d=G.length-1,S=G.map(()=>new Map),work=0;S[d].set(key(norm(G[d])),"");for(let s=d-1;s>=0;s--)for(let [k,w] of S[s+1]){let v=k===""?[]:k.split(",").map(Number);for(let a=0;a<2;a++){work+=G[s].length+1;if(work>cap)return {abort:true,work};let z=key(pre(G[s],v,a));if(!S[s].has(z))S[s].set(z,a+w)}}return {kind:"col",sets:S.map(m=>[...m.keys()]),words:[...S[0]],work}}
function colEdges(G,c){let n=G[0].length,E=new Map;for(let [k,w] of c.words){let v=k===""?[]:k.split(",").map(Number),A=[],B=[];v.forEach((x,i)=>{if(x===0)A.push(i);if(x===1)B.push(i)});if(!A.length||!B.length)continue;
function add(i,j,p,h){if(i>j)[i,j]=[j,i];let k=key([i,j,p]);if(!E.has(k))E.set(k,{i,j,p,h,w})}
for(let i of A)for(let j of B)add(i,j,1,-1);
for(let [X,Y] of [[A,B],[B,A]])for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++)add(X[i],X[j],0,Y[0])}
return E}
function checkCol(G,c){let d=G.length-1;ok(c.kind==="col"&&Array.isArray(c.sets)&&c.sets.length===G.length);let S=c.sets.map((L,s)=>{ok(Array.isArray(L)&&new Set(L).size===L.length);for(let k of L){ok(typeof k==="string");let v=k===""?[]:k.split(",").map(Number);ok(v.length===G[s].length&&v.every(x=>[-1,0,1].includes(x))&&key(v)===k&&key(norm(v))===k)}return new Set(L)});ok(S[d].size===1&&S[d].has(key(norm(G[d]))));for(let s=d-1;s>=0;s--){let expect=new Set;for(let k of S[s+1]){let v=k===""?[]:k.split(",").map(Number);for(let a=0;a<2;a++)expect.add(key(pre(G[s],v,a)))}ok(expect.size===S[s].size&&[...expect].every(k=>S[s].has(k)))}
ok(Array.isArray(c.words)&&c.words.length===S[0].size);let seen=new Set;for(let [k,w] of c.words){ok(S[0].has(k)&&!seen.has(k)&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));seen.add(k);ok(key(norm(G[0].map((_,i)=>run(G,i,w))))===k)}return colEdges(G,c)}
const pat=v=>v.every(x=>x>=0)&&v[0]!==v[1]&&(v.length===2||v[0]===v[2]);
function prod(G){let d=G.length-1,n=G[0].length,T=G.map(()=>new Map),E=new Map,N=Array.from({length:n},()=>new Set);
function f(s,t){let k=key(t),m=T[s];if(m.has(k))return m.get(k);let w=null;if(s===d){if(pat(t.map(i=>G[s][i])))w=""}else for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.some(j=>j<0))continue;let z=f(s+1,u);if(z!==null&&w===null)w=a+z}m.set(k,w);return w}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let w=f(0,[i,j]);if(w!==null){N[i].add(j);N[j].add(i);E.set(key([i,j,1]),{i,j,p:1,h:-1,w})}}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let h of N[i])if(N[j].has(h)){let w=f(0,[i,h,j]);if(w!==null){E.set(key([i,j,0]),{i,j,p:0,h,w});break}}
return {kind:"prod",sets:T.map(m=>[...m].map(([k,w])=>[k,w!==null])),edges:[...E],work:T.reduce((a,m)=>a+m.size,0)}}
function checkProd(G,c){let d=G.length-1,n=G[0].length;ok(c.kind==="prod"&&Array.isArray(c.sets)&&c.sets.length===G.length);let T=c.sets.map((L,s)=>{let m=new Map;for(let [k,b] of L){ok(typeof k==="string"&&/^(0|[1-9]\d*),(0|[1-9]\d*)(,(0|[1-9]\d*))?$/.test(k)&&!m.has(k)&&typeof b==="boolean"&&k.split(",").map(Number).every(i=>i<G[s].length));m.set(k,b)}return m});
for(let s=d;s>=0;s--)for(let [k,b] of T[s]){let t=k.split(",").map(Number);if(s===d)ok(b===pat(t.map(i=>G[s][i])));else{let z=false;for(let a=0;a<2;a++){let u=t.map(i=>G[s][i][a]);if(u.some(i=>i<0))continue;ok(T[s+1].has(key(u)));z=z||T[s+1].get(key(u))}ok(z===b)}}
let keys=new Set,N=Array.from({length:n},()=>new Set);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let k=key([i,j]);ok(T[0].has(k));if(T[0].get(k)){N[i].add(j);N[j].add(i);keys.add(key([i,j,1]))}}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let h of N[i])if(N[j].has(h)){let k=key([i,h,j]);ok(T[0].has(k));if(T[0].get(k)){keys.add(key([i,j,0]));break}}
let E=new Map;for(let [k,e] of c.edges){let {i,j,p,h,w}=e;ok(keys.has(k)&&!E.has(k)&&k===key([i,j,p])&&Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<j&&j<n&&(p===0||p===1)&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));ok(p===1?h===-1:Number.isInteger(h)&&h>=0&&h<n);ok(pat((p?[i,j]:[i,h,j]).map(x=>run(G,x,w))));E.set(k,e)}ok(E.size===keys.size);return E}
function adjacency(n,E){let H=Array.from({length:2*n},()=>[]);for(let e of E.values())for(let b=0;b<2;b++){let u=2*e.i+b,v=2*e.j+(b^e.p),w=e.p?2:3;H[u].push([v,w,e]);H[v].push([u,w,e])}return H}
function minimum(n,E){let H=adjacency(n,E),Dall=[],L=Infinity,cycle=[];for(let i=0;i<n;i++){let D=Array(2*n).fill(Infinity),P=[],done=new Set;D[2*i]=0;for(let z=0;z<2*n;z++){let u=-1;for(let v=0;v<2*n;v++)if(!done.has(v)&&(u<0||D[v]<D[u]))u=v;if(u<0||D[u]===Infinity)break;done.add(u);for(let [v,w,e] of H[u])if(D[u]+w<D[v]){D[v]=D[u]+w;P[v]=[u,e]}}Dall.push(D);if(D[2*i+1]<L){L=D[2*i+1];cycle=[];for(let u=2*i+1;u!==2*i;){let [v,e]=P[u];cycle.push(e);u=v}}}let B=Number.isFinite(L)?L:6*n+1,rows=new Map;for(let e of cycle)for(let i of e.p?[e.i,e.j]:[e.i,e.h,e.j])rows.set(key([i,e.w]),[i,e.w]);return {L:Number.isFinite(L)?L:null,P:Dall.map(D=>D.map(v=>Math.min(v,B))),rows:[...rows.values()]}}
function inconsistent(R){let A=new Map(R.map(([i])=>[i,new Set]));for(let [i,w,x] of R)for(let [j,v,y] of R)if(w===v&&x!==y)A.get(i).add(j);let C=new Map;for(let i of A.keys())if(!C.has(i)){C.set(i,0);let Q=[i];for(let u of Q)for(let v of A.get(u)){if(!C.has(v)){C.set(v,1-C.get(u));Q.push(v)}else if(C.get(u)===C.get(v))return true}}return false}
function checkMin(G,E,c){let n=G[0].length,d=G.length-1,{L,P,rows}=c,B=L===null?6*n+1:L;ok(L===null||Number.isInteger(L)&&L>=1&&L<=6*n);ok(Array.isArray(P)&&P.length===n);for(let i=0;i<n;i++){let p=P[i];ok(Array.isArray(p)&&p.length===2*n&&p.every(x=>Number.isInteger(x)&&x>=0&&x<=B)&&p[2*i]===0&&p[2*i+1]===B);for(let e of E.values())for(let b=0;b<2;b++)ok(Math.abs(p[2*e.i+b]-p[2*e.j+(b^e.p)])<=(e.p?2:3))}
if(L===null){ok(rows.length===0);return}ok(rows.length===L&&new Set(rows.map(r=>key(r))).size===L);let R=rows.map(([i,w])=>{ok(Number.isInteger(i)&&i>=0&&i<n&&typeof w==="string"&&w.length===d&&/^[01]*$/.test(w));let x=run(G,i,w);ok(x>=0);return [i,w,x]});ok(inconsistent(R))}
function make(T){let n=T.length,m=T[0].length,d=Math.ceil(Math.log2(m)),G=[];for(let s=0;s<d;s++)G.push(Array.from({length:n*2**s},(_,i)=>[2*i,2*i+1]));G.push(Array.from({length:n*2**d},(_,i)=>T[Math.floor(i/2**d)][i%2**d]??-1));return G}
function literal(G){let d=G.length-1,R=[];for(let i=0;i<G[0].length;i++)for(let j=0;j<2**d;j++){let w=d?j.toString(2).padStart(d,"0"):"",x=run(G,i,w);if(x>=0)R.push([i,w,x])}if(!inconsistent(R))return null;let n=R.length;for(let k=1;k<=n;k++){let found=false;function dfs(i,S){if(found)return;if(S.length===k){if(inconsistent(S))found=true;return}for(let j=i;j<=n-(k-S.length);j++)dfs(j+1,[...S,R[j]])}dfs(0,[]);if(found)return k}throw Error("oracle")}
function accept(G,c){try{valid(G);let E=c.rel.kind==="col"?checkCol(G,c.rel):checkProd(G,c.rel);checkMin(G,E,c.min);return true}catch{return false}}
function receipt(G,rel){let E=rel.kind==="col"?colEdges(G,rel):new Map(rel.edges);return {rel,min:minimum(G[0].length,E)}}
function capFor(G){return G.reduce((z,L)=>z+L.length**2+L.length**3,0)}
function dispatch(G){let c=col(G,capFor(G));return c.abort?{rel:prod(G),spent:c.work,fallback:true}:{rel:c,spent:c.work,fallback:false}}
let out={sat:0,unsat:0,mutations:0,comparisons:0,small:{colBytes:0,prodBytes:0,colMs:0,prodMs:0,colVerifyMs:0,prodVerifyMs:0},stress:[]};
function test(G,expected,small=true){valid(G);let t=now(),p=receipt(G,prod(G)),pm=now()-t;t=now();ok(accept(G,p),"prod receipt");let pv=now()-t;t=now();let dp=dispatch(G),c=receipt(G,dp.rel),cm=now()-t;t=now();ok(accept(G,c),"dispatch receipt");let cv=now()-t;
ok(p.min.L===expected&&c.min.L===expected,"min mismatch "+JSON.stringify({expected,p:p.min.L,c:c.min.L,G}));let pe=new Map(p.rel.edges),ce=c.rel.kind==="col"?colEdges(G,c.rel):new Map(c.rel.edges);ok(pe.size===ce.size&&[...pe.keys()].every(k=>ce.has(k)),"edge mismatch");out.comparisons++;
let row={expected,kind:c.rel.kind,spent:dp.spent,cap:capFor(G),prodStates:p.rel.work,signatureCount:c.rel.kind==="col"?c.rel.sets[0].length:null,colBytes:bytes(c),prodBytes:bytes(p),colMs:cm,prodMs:pm,colVerifyMs:cv,prodVerifyMs:pv};
if(small){out[expected===null?"sat":"unsat"]++;for(let k of Object.keys(out.small))out.small[k]+=row[k];let m=JSON.parse(JSON.stringify(c));if(m.rel.kind==="col"){m.rel.sets[0].pop();ok(!accept(G,m),"missing signature");out.mutations++;m=JSON.parse(JSON.stringify(c));m.rel.words[0][1]+="0";ok(!accept(G,m),"bad word");out.mutations++}else{m.rel.sets[0].pop();if(!accept(G,m))out.mutations++}if(c.min.P.length){m=JSON.parse(JSON.stringify(c));m.min.P[0][0]=1;ok(!accept(G,m),"bad potential");out.mutations++}if(expected!==null){m=JSON.parse(JSON.stringify(c));m.min.rows.pop();ok(!accept(G,m),"bad upper");out.mutations++}}
return row}
let start=now(),seen=new Set,seed=0x3debb123;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
while(out.sat<256||out.unsat<256){let T=Array.from({length:4},()=>Array.from({length:4},()=>rnd(3)-1)),k=JSON.stringify(T);if(seen.has(k))continue;seen.add(k);let G=make(T),L=literal(G);if(L===null?out.sat>=256:out.unsat>=256)continue;test(G,L)}
out.candidates=seen.size;
// Low column diversity: dense distinct residuals via binary row IDs, only log2(n)+1 column patterns.
for(let n of [8,16,32,64]){let T=Array.from({length:n},(_,i)=>Array.from({length:Math.ceil(Math.log2(n))+1},(_,j)=>j===0?i%2:(i>>(j-1))&1));let G=make(T);out.stress.push({family:"low column diversity",n,...test(G,5,false)})}
// Exponential column diversity: row i outputs suffix bit i. Every cut signature occurs up to complement.
function bits(n){let G=[];for(let s=0;s<n;s++)G.push(Array.from({length:n+2},(_,i)=>i>=n?[i,i]:i===s?[n,n+1]:[i,i]));G[0]=G[0].slice(0,n);G.push(Array.from({length:n+2},(_,i)=>i===n?0:i===n+1?1:-1));return G}
for(let n of [4,8,12,16,20]){let G=bits(n);out.stress.push({family:"bit selection",n,analyticalColumns:2**(n-1),...test(G,5,false)})}
out.elapsedMs=now()-start;return out
}
console.log(JSON.stringify(research(),null,2));
