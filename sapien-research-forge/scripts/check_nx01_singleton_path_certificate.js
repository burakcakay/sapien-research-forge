/* NX-01 P3 2026-12-29 | parent 9ab72b2a63a96e9997220da5ff182bd32bafc743
Independent analytic derivation; finite test, not formal proof or priority.
For a static explicit binary observation matrix X with positive fixed integer costs (safe exact JS arithmetic), deterministic noiseless non-destructive tests and binary target y: if y[x]!=y[z] and rows differ in exactly column j, every correct decision path for x must query j, because otherwise z has the identical transcript. Distinct such columns give additive lower bound sum c[j] on the x path. Max over x is valid. Equal rows with opposite targets imply infeasibility. Any independently checked pure-leaf decision tree gives a matching upper bound when its worst path cost equals this lower bound. On equality, no Bellman search is needed. Otherwise fallback is mandatory; strict gap control preserved. Receiver uses external well-typed model and literal row checks, not compiled bit masks; prototype assumes well-typed finite acyclic receipts, not hardened untrusted wire parser.
Lower discovery O(n^2 k), lower verification O(k*s) for s unique test witnesses; tree verification O(n*d) row traversals, d max tree depth, plus node checks. Greedy construction includes candidate scan and bit counts; no constant-cost arbitrary-width bit assumption. Sparse address family from PR24 mathematical description and previous script, not frozen original pilot. For address width d, positive state at address 0 and x=1 has d negative extra states differing in individual address bits and one negative at same address differing in data bit 0. All d+1 costs mandatory on its path. Query all address bits then addressed data bit gives matching upper bound for uniform address costs and equal data costs. d=5,6 extended synthetic; baseline capped at 15000 visited states, so no exact speed ratio there. Baseline sorted bitset Bellman with partial branch pruning, no certificate shortcut; no optimized SAT or domain-specific address baseline. 256 fixed-seed generated small profiles, not claimed distinct or held-out empirical inputs. Two executions in V8; Date.now single replay per profile in each, not reliable sub-ms or general speedup; certificate time includes compilation, generation, receiver; reference time excludes common compilation. No peak RAM, energy, formal proof, physical cost, full dependency or standalone serialized receipt benchmark. Literature: Cicalese et al 2014 https://proceedings.mlr.press/v32/cicalese14.html (general costed DFEP and pair-cover lower bounds); singleton argument is elementary, no priority claim. G0 OPEN/G1 LOCKED, NX-01 PARTIAL; historical OMEGA-006 package not obtained. NEXT: disjoint separator-support packing with weighted witnesses, compare stronger equal-assurance bound portfolio on held-out non-address profiles. No automatic merge.
Executed V8 output:
{
  "profiles": [
    {
      "profile": "address d=2 unit",
      "n": 10,
      "k": 6,
      "lower": 3,
      "upper": 3,
      "cert": 3,
      "certMs": 1,
      "lowerChecks": 198,
      "upperChecks": 42,
      "treeNodes": 7,
      "ref": {
        "v": 3,
        "states": 40,
        "splits": 240,
        "prunes": 67,
        "ms": 0
      }
    },
    {
      "profile": "address d=2 weighted",
      "n": 10,
      "k": 6,
      "lower": 11,
      "upper": 11,
      "cert": 11,
      "certMs": 0,
      "lowerChecks": 198,
      "upperChecks": 42,
      "treeNodes": 7,
      "ref": {
        "v": 11,
        "states": 39,
        "splits": 234,
        "prunes": 56,
        "ms": 0
      }
    },
    {
      "profile": "address d=3 unit",
      "n": 19,
      "k": 11,
      "lower": 4,
      "upper": 4,
      "cert": 4,
      "certMs": 0,
      "lowerChecks": 908,
      "upperChecks": 165,
      "treeNodes": 15,
      "ref": {
        "v": 4,
        "states": 462,
        "splits": 5082,
        "prunes": 1891,
        "ms": 3
      }
    },
    {
      "profile": "address d=3 weighted",
      "n": 19,
      "k": 11,
      "lower": 16,
      "upper": 16,
      "cert": 16,
      "certMs": 1,
      "lowerChecks": 908,
      "upperChecks": 165,
      "treeNodes": 15,
      "ref": {
        "v": 16,
        "states": 462,
        "splits": 5082,
        "prunes": 1529,
        "ms": 3
      }
    },
    {
      "profile": "address d=4 unit",
      "n": 36,
      "k": 20,
      "lower": 5,
      "upper": 5,
      "cert": 5,
      "certMs": 1,
      "lowerChecks": 3870,
      "upperChecks": 620,
      "treeNodes": 31,
      "ref": {
        "v": 5,
        "states": 69302,
        "splits": 1386040,
        "prunes": 696569,
        "ms": 1244
      }
    },
    {
      "profile": "address d=4 weighted",
      "n": 36,
      "k": 20,
      "lower": 21,
      "upper": 21,
      "cert": 21,
      "certMs": 0,
      "lowerChecks": 3870,
      "upperChecks": 620,
      "treeNodes": 31,
      "ref": {
        "v": 21,
        "states": 69302,
        "splits": 1386040,
        "prunes": 619792,
        "ms": 1192
      }
    },
    {
      "profile": "address d=5 unit",
      "n": 69,
      "k": 37,
      "lower": 6,
      "upper": 6,
      "cert": 6,
      "certMs": 1,
      "lowerChecks": 16196,
      "upperChecks": 2331,
      "treeNodes": 63,
      "ref": {
        "v": "CAP",
        "states": 15001,
        "splits": 555000,
        "prunes": 110625,
        "ms": 226
      }
    },
    {
      "profile": "address d=5 weighted",
      "n": 69,
      "k": 37,
      "lower": 26,
      "upper": 26,
      "cert": 26,
      "certMs": 2,
      "lowerChecks": 16196,
      "upperChecks": 2331,
      "treeNodes": 63,
      "ref": {
        "v": "CAP",
        "states": 15001,
        "splits": 555000,
        "prunes": 91325,
        "ms": 224
      }
    },
    {
      "profile": "address d=6 unit",
      "n": 134,
      "k": 70,
      "lower": 7,
      "upper": 7,
      "cert": 7,
      "certMs": 7,
      "lowerChecks": 67718,
      "upperChecks": 8890,
      "treeNodes": 127,
      "ref": {
        "v": "CAP",
        "states": 15001,
        "splits": 1050000,
        "prunes": 110614,
        "ms": 466
      }
    },
    {
      "profile": "address d=6 weighted",
      "n": 134,
      "k": 70,
      "lower": 31,
      "upper": 31,
      "cert": 31,
      "certMs": 7,
      "lowerChecks": 67718,
      "upperChecks": 8890,
      "treeNodes": 127,
      "ref": {
        "v": "CAP",
        "states": 15001,
        "splits": 1050000,
        "prunes": 91316,
        "ms": 426
      }
    }
  ],
  "accepted": 85,
  "fallback": 181,
  "infeasible": 44,
  "strictGap": 172,
  "mutations": 101,
  "gap": {
    "M": {
      "X": [
        [
          1,
          0,
          0,
          1,
          0
        ],
        [
          1,
          1,
          1,
          0,
          0
        ],
        [
          1,
          1,
          0,
          0,
          1
        ],
        [
          0,
          0,
          1,
          1,
          1
        ],
        [
          0,
          1,
          0,
          1,
          1
        ],
        [
          1,
          1,
          1,
          1,
          0
        ]
      ],
      "y": [
        0,
        0,
        1,
        1,
        1,
        0
      ],
      "c": [
        5,
        1,
        4,
        2,
        3
      ]
    },
    "lower": 0,
    "exact": 3,
    "upper": 3
  },
  "random": 256
}
*/
function run(){
 const A=(x,m)=>{if(!x)throw Error(m)},pc=x=>{let n=0;while(x){x&=x-1n;n++}return n},bit=i=>1n<<BigInt(i);
 let seed=2026122921>>>0;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n}
 function compile(M){const n=M.y.length,k=M.c.length,F=bit(n)-1n,P=M.y.reduce((a,v,i)=>v?a|bit(i):a,0n),N=F^P,T=M.X[0].map((_,j)=>M.X.reduce((a,row,i)=>row[j]?a|bit(i):a,0n));return {n,k,F,P,N,T,mixed:B=>!!(B&P)&&!!(B&N)}}
 function lower(M){let checks=0,best={x:0,pairs:[],v:0};for(let x=0;x<M.y.length;x++){let unique=new Map();for(let y=0;y<M.y.length;y++){if(M.y[x]===M.y[y])continue;let j0=-1;for(let j=0;j<M.c.length;j++){checks++;if(M.X[x][j]!==M.X[y][j]){if(j0!==-1){j0=-2;break}j0=j}}if(j0===-1)return {infeasible:[x,y],checks};if(j0>=0)unique.set(j0,y)}let v=0;for(const j of unique.keys())v+=M.c[j];if(v>best.v)best={x,pairs:[...unique],v}}return {...best,checks}}
 function upper(M,C){let nodes=0,checks=0;const {mixed,T,F}=C;function rec(B){if(!mixed(B))return {leaf:!!(B&C.P),v:0};let best=null;for(let j=0;j<T.length;j++){checks++;const r=B&T[j],l=B^r;if(!l||!r)continue;const score=Math.max(mixed(l)?pc(l):0,mixed(r)?pc(r):0);if(!best||score<best.score||score===best.score&&M.c[j]<M.c[best.j])best={j,l,r,score}}if(!best)return null;nodes++;let l=rec(best.l),r=rec(best.r);return l&&r?{j:best.j,l,r,v:M.c[best.j]+Math.max(l.v,r.v)}:null}return {tree:rec(F),nodes,checks}}
 function verify(M,L,U){let n=M.y.length,k=M.c.length;if(L.infeasible){let [x,y]=L.infeasible;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<n&&y>=0&&y<n&&M.y[x]!==M.y[y]&&M.X[x].every((v,j)=>v===M.X[y][j])?Infinity:null}if(!Number.isInteger(L.x)||L.x<0||L.x>=n)return null;let seen=new Set(),v=0;for(const [j,y] of L.pairs){if(!Number.isInteger(j)||j<0||j>=k||seen.has(j)||!Number.isInteger(y)||y<0||y>=n||M.y[L.x]===M.y[y])return null;for(let t=0;t<k;t++)if((M.X[L.x][t]!==M.X[y][t])!==(t===j))return null;seen.add(j);v+=M.c[j]}if(v!==L.v)return null;function check(t,B){if(!t||!B.length)return null;if("leaf"in t)return B.every(i=>!!M.y[i]===t.leaf)&&t.v===0?0:null;if(!Number.isInteger(t.j)||t.j<0||t.j>=k)return null;let l=B.filter(i=>!M.X[i][t.j]),r=B.filter(i=>M.X[i][t.j]);if(!l.length||!r.length)return null;let a=check(t.l,l),b=check(t.r,r);if(a===null||b===null)return null;let w=M.c[t.j]+Math.max(a,b);return t.v===w?w:null}return check(U,Array.from({length:n},(_,i)=>i))===v?v:null}
 function exact(M,C,bb=false,cap=1e6){let memo=new Map(),states=0,splits=0,prunes=0;const {mixed,T,F}=C;
 function rec(B){if(!mixed(B))return 0;if(memo.has(B))return memo.get(B);if(++states>cap)throw Error("cap");let best=Infinity;let L=[];for(let j=0;j<T.length;j++){splits++;let r=B&T[j],l=B^r;if(l&&r)L.push({j,l,r,score:Math.max(mixed(l)?pc(l):0,mixed(r)?pc(r):0)})}if(bb)L.sort((a,b)=>a.score-b.score||M.c[a.j]-M.c[b.j]);for(const {j,l,r} of L){let c=M.c[j];if(bb&&c>=best){prunes++;continue}let a=rec(l);if(bb&&c+a>=best){prunes++;continue}best=Math.min(best,c+Math.max(a,rec(r)))}memo.set(B,best);return best}let t=Date.now();try{return {v:rec(F),states,splits,prunes,ms:Date.now()-t}}catch(e){if(e.message!=="cap")throw e;return {v:"CAP",states,splits,prunes,ms:Date.now()-t}}}
 function addr(d,weighted){let X=[],y=[];let D=2**d;function row(a,x,Y){X.push(Array.from({length:d+D},(_,j)=>j<d?(a>>j)&1:Number(!!(x&bit(j-d)))));y.push(Y)}for(let a=0;a<D;a++){row(a,0n,0);row(a,bit(a),1)}for(let j=0;j<d;j++)row(1<<j,1n,0);return {X,y,c:Array.from({length:d+D},(_,j)=>weighted&&j<d?5:1)}}
 let accepted=0,fallback=0,infeasible=0,strictGap=0,mutations=0,profiles=[],gap=null;
 function test(M,profile=null,cap=1e6){let t=Date.now(),C=compile(M),L=lower(M),U=L.infeasible?{tree:null,nodes:0,checks:0}:upper(M,C),v=verify(M,L,U.tree),certMs=Date.now()-t;let ref=exact(M,C,true,cap);if(v!==null){A(ref.v==="CAP"||v===ref.v,"certificate");accepted++;if(v===Infinity)infeasible++;else{let bad={...L,v:L.v+1};A(verify(M,bad,U.tree)===null,"bad lower");mutations++;if(U.tree&&"j"in U.tree){A(verify(M,L,{...U.tree,v:U.tree.v+1})===null,"bad upper");mutations++}if(L.pairs.length){let bad={...L,pairs:[...L.pairs,L.pairs[0]],v:L.v+M.c[L.pairs[0][0]]};A(verify(M,bad,U.tree)===null,"duplicate");mutations++}}}else{fallback++;A(ref.v!=="CAP","unresolved fallback");if(!L.infeasible){A(L.v<=ref.v,"lower invalid");if(U.tree)A(ref.v<=U.tree.v,"upper invalid");if(L.v<ref.v){strictGap++;if(!gap&&Number.isFinite(ref.v))gap={M,lower:L.v,exact:ref.v,upper:U.tree?.v}}}}
 if(profile)profiles.push({profile,n:C.n,k:C.k,lower:L.infeasible?"INF":L.v,upper:U.tree?.v??"INF",cert:v===Infinity?"INF":v,certMs,lowerChecks:L.checks,upperChecks:U.checks,treeNodes:U.nodes,ref:{...ref,v:ref.v===Infinity?"INF":ref.v}});return {v,ref}}
 for(let d=2;d<=6;d++)for(const w of [false,true]){let r=test(addr(d,w),`address d=${d} ${w?"weighted":"unit"}`,d<=4?1000000:15000);A(r.v===(w?5*d+1:d+1),"address witness")}
 for(let z=0;z<256;z++){let n=6,k=5,M={X:Array.from({length:n},()=>Array.from({length:k},()=>rnd(2))),y:Array.from({length:n},()=>rnd(2)),c:Array.from({length:k},()=>1+rnd(5))};let r=test(M);let plain=exact(M,compile(M));A(plain.v===r.ref.v,"baseline mismatch")}
 A(gap!==null,"need gap control");return {profiles,accepted,fallback,infeasible,strictGap,mutations,gap,random:256}
}
console.log(JSON.stringify(run(),null,2));
