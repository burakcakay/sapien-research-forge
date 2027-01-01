/* NX-01 P3/G0 | 2027-01-01 | SYNTHETIC | parent 27cc4a2eb670d7eb3fca90ec27e8c2d53876c717; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
Scope: one query b, nonempty allowed subsets S_a of Q (q<=20 in this implementation), exact scaled integer costs c_a=D*(1-x_ai), 0<=c_a<=D, D positive. For fractional color column, hyperedge inequality sum_{a in E}x_ai<=|E|-1 is violated iff sum c_a<D. E conflicts iff intersection S_a empty, equivalent to a set cover by complements. Nonnegative costs imply some inclusion-minimal conflict has cost no greater than any conflicting set. 
Theorem (analytic): p[empty]=0 and 0<=p[R]<=D; p[R]<=c_a+p[R intersect S_a] for every row a, subset R. Telescoping along any cover yields p[Q]<=cover cost. If p[Q]=D no violated cut. If a cover E has cost p[Q]<D, it is minimum cost, and can be made inclusion-minimal by deleting redundant rows (only zero-cost rows can be redundant in an optimal cover). Each row has a private excluded output, hence |E|<=q. Produce optimal capped p by increasing mask, taking min(D,min_{a:R intersect S_a !=R}(c_a+p[R intersect S_a])). A minimum cover can be ordered without nonshrinking moves; every move strictly reduces mask, hence recurrence is exact. A row never needs to be selected twice. Duplicate masks may retain a cheapest representative for this oracle, but not for enumeration of all conflicts or arbitrary future reweighting. Verifier independently checks ALL raw-row inequalities, external typed source including weights and scale, and optimal witness/minimality or threshold conclusion. No assumption that other p entries are optimal is needed for soundness. For all queries/colors, independently apply this oracle and accept absence of all violated hyperedge cuts only if every query/color receipt passes. No claim of global integer colorability or stronger LP relaxation.
If d distinct masks, producer O(n+d*2^q+q^2) arithmetic/mask operations and O(2^q+d) auxiliary words; raw verifier O(n*2^q+q^2) operations, O(2^q) potential storage, source O(n). Integer bit cost depends on log D; these are word counts, not measured RAM. q groups of m rows each forbidding one unique output have m^q distinct minimal conflicts, so explicit enumeration can be exponentially large in q. The q=8,m=8 example has 8^8 conflicts by construction (not enumerated). Classical uncompressed row-by-row subset DP and exhaustive row-subset brute oracle used independently. Standard set-cover DP is classical: Nederlof ESA 2016 DOI 10.4230/LIPIcs.ESA.2016.69; context Fredman-Khachiyan J Algorithms 21 (1996) monotone dualization. No priority claim, no general acceleration. Timings coarse V8 single replay; RAM/energy/bit cost/dependency/I/O/optimized equal-assurance baseline NOT MEASURED. Source equality is external semantic binding, not authentication. No historical OMEGA-006 bytes, LRAT/VeriPB or certified formal kernel, other agents not run. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT: incremental reweighting across columns, compare against deduplicated classical set-cover DP under equal assurance; retain separate producer/checker costs. No merge.
Actual execution of this source: {"status":"FINITE_PASS","cases":9604,"scans":153664,"positive":4572,"negative":5032,"dpProbes":216580,"baseProbes":307328,"checks":307328,"censusMs":173,"large":{"q":8,"n":64,"D":10,"opt":8,"edge":[0,8,16,24,32,40,48,56],"distinct":8,"producerProbes":2040,"classicalProbes":16384,"verifyChecks":16384,"potentialEntries":256,"receiptBytes":978,"explicitMinimalEdges":16777216,"timing":{"produceMs":1,"classicalMs":1,"verifyMs":1}},"extraPositive":1,"extraNoViolation":3,"q4":4,"rejected":9}
Run node check_nx01_weighted_hypergraph_separation.js
*/
function experiment(){
 const A=(v,m)=>{if(!v)throw Error(m)}, J=JSON.stringify, now=()=>Date.now(), R=n=>Array.from({length:n},(_,i)=>i);
 const valid=s=>s&&s.type==="allowed-output-cut/v1"&&Number.isInteger(s.q)&&s.q>=1&&s.q<=20&&Number.isSafeInteger(s.D)&&s.D>0&&s.D<=Math.floor(Number.MAX_SAFE_INTEGER/2)&&Array.isArray(s.allowed)&&Array.isArray(s.cost)&&s.allowed.length===s.cost.length&&s.allowed.every(v=>Number.isInteger(v)&&v>0&&v<2**s.q)&&s.cost.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=s.D);
 const bind=s=>[s.type,s.q,s.D,s.allowed,s.cost];
 function make(q,allowed,cost,D){return {type:"allowed-output-cut/v1",q,allowed,cost,D}}
 function produce(s){
  A(valid(s),"profile");const N=2**s.q,full=N-1,p=Array(N).fill(s.D),next=Array(N).fill(-1),best=new Map();p[0]=0;
  for(let a=0;a<s.allowed.length;a++){const u=s.allowed[a],b=best.get(u);if(b===undefined||s.cost[a]<s.cost[b])best.set(u,a)}
  let probes=0;for(let r=1;r<N;r++)for(const a of best.values()){probes++;const t=r&s.allowed[a];if(t!==r&&s.cost[a]+p[t]<p[r]){p[r]=s.cost[a]+p[t];next[r]=a}}
  let edge=null;if(p[full]<s.D){edge=[];for(let r=full;r;){const a=next[r];A(a>=0,"path");edge.push(a);r&=s.allowed[a]}
   for(let i=edge.length-1;i>=0;i--){let r=full;for(let j=0;j<edge.length;j++)if(i!==j)r&=s.allowed[edge[j]];if(r===0)edge.splice(i,1)}edge.sort((a,b)=>a-b);
  }return {receipt:{source:bind(s),p,edge},probes,distinct:best.size}
 }
 function verify(s,z){
  try{A(valid(s)&&z&&J(z.source)===J(bind(s)),"source");const N=2**s.q,full=N-1,p=z.p;
   A(Array.isArray(p)&&p.length===N&&p[0]===0&&p.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=s.D),"potential");
   for(let r=0;r<N;r++)for(let a=0;a<s.allowed.length;a++)A(p[r]<=s.cost[a]+p[r&s.allowed[a]],"edge inequality");
   if(z.edge===null)return p[full]===s.D;
   const e=z.edge;A(Array.isArray(e)&&e.length>0&&e.length<=s.q&&e.every((a,i)=>Number.isInteger(a)&&a>=0&&a<s.allowed.length&&(i===0||a>e[i-1])),"edge");
   let mask=full,c=0;for(const a of e){mask&=s.allowed[a];c+=s.cost[a];A(c<s.D,"threshold")}
   A(mask===0&&c===p[full],"optimal witness");
   for(let i=0;i<e.length;i++){let m=full;for(let j=0;j<e.length;j++)if(i!==j)m&=s.allowed[e[j]];A(m!==0,"not minimal")}
   return true
  }catch{return false}
 }
 function classical(s){const N=2**s.q,full=N-1;let f=Array(N).fill(s.D);f[full]=0;let probes=0;
  for(let a=0;a<s.allowed.length;a++){const g=f.slice();for(let r=0;r<N;r++){probes++;const t=r&s.allowed[a];g[t]=Math.min(g[t],f[r]+s.cost[a])}f=g}return {opt:f[0],probes}}
 function brute(s){let opt=s.D,full=2**s.q-1,scans=0;for(let z=0;z<2**s.allowed.length;z++){scans++;let r=full,c=0;for(let a=0;a<s.allowed.length;a++)if(z>>a&1){r&=s.allowed[a];c+=s.cost[a]}if(!r)opt=Math.min(opt,c)}return {opt,scans}}
 let cases=0,scans=0,positive=0,negative=0,dpProbes=0,baseProbes=0,checks=0,t=now();
 const weights=[[1,1,1,1],[0,1,2,3],[2,0,3,1],[3,3,3,3]];
 for(let z=0;z<7**4;z++){const allowed=R(4).map(a=>1+Math.floor(z/7**a)%7);
  for(const cost of weights){const s=make(3,allowed,cost,4),p=produce(s),b=brute(s),c=classical(s);
   A(verify(s,p.receipt)&&b.opt===c.opt&&c.opt===p.receipt.p[7],"census");cases++;scans+=b.scans;dpProbes+=p.probes;baseProbes+=c.probes;checks+=8*4;if(p.receipt.edge===null)negative++;else positive++
  }}
 const censusMs=now()-t;
 const s=make(8,R(64).map(a=>255^(1<<Math.floor(a/8))),R(64).map(a=>1+(a%8!==0?1:0)),10);
 const timing={};t=now();const p=produce(s);timing.produceMs=now()-t;t=now();const base=classical(s);timing.classicalMs=now()-t;t=now();A(verify(s,p.receipt),"large verify");timing.verifyMs=now()-t;
 A(base.opt===8&&p.receipt.p[255]===8&&p.receipt.edge.length===8,"large optimum");
 const no=make(8,s.allowed,s.cost,10);no.cost=R(64).map(()=>2);const pn=produce(no);A(verify(no,pn.receipt)&&pn.receipt.edge===null&&classical(no).opt===10,"no violation");
 const eq=make(8,s.allowed,s.cost.map(()=>1),8),pe=produce(eq);A(verify(eq,pe.receipt)&&pe.receipt.edge===null&&classical(eq).opt===8,"equality");
 const uncovered=make(8,s.allowed.map((x,a)=>a<8?255:x),s.cost,10),pu=produce(uncovered);A(verify(uncovered,pu.receipt)&&pu.receipt.edge===null&&classical(uncovered).opt===10,"uncovered");
 const clone=x=>JSON.parse(J(x)), mutate=f=>{const z=clone(p.receipt);f(z);return !verify(s,z)};
 const bad=[mutate(z=>z.p[0]=1),mutate(z=>z.p[255]=9),mutate(z=>z.edge.pop()),mutate(z=>z.edge[0]=z.edge[1]),mutate(z=>z.edge=null),mutate(z=>z.source[2]=9),!verify(no,p.receipt),!verify(s,pn.receipt),!verify(uncovered,p.receipt)];A(bad.every(Boolean),"mutations");
 const q4=make(4,[14,13,11,7],[1,1,1,1],5),p4=produce(q4);A(verify(q4,p4.receipt)&&brute(q4).opt===4&&p4.receipt.edge.length===4,"q4");
 return {status:"FINITE_PASS",cases,scans,positive,negative,dpProbes,baseProbes,checks,censusMs,large:{q:8,n:64,D:10,opt:p.receipt.p[255],edge:p.receipt.edge,distinct:p.distinct,producerProbes:p.probes,classicalProbes:base.probes,verifyChecks:256*64,potentialEntries:p.receipt.p.length,receiptBytes:J(p.receipt).length,explicitMinimalEdges:8**8,timing},extraPositive:1,extraNoViolation:3,q4:4,rejected:bad.length};
}
console.log(JSON.stringify(experiment(),null,2));
