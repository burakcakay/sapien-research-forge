/* NX-01 P3/G0, 2027-01-01; parent 3208ebe4fe6e2e3204cc4793f939f47a3f590c92; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; PR #27.
SYNTHETIC finite-total-table/v1, seven input values each side, seven output values, two total may-transition passes, all runs correct. Distinct residual rows force pairwise disjoint nonempty reachable sets. This new two-window q=7 table uses all seven outputs and no column is injective. Width six UNSAT, width seven SAT; duplicate-row width-six SAT.
CNF directly uses T and U, forbidding T(a,i) and U(i,b,j) for j != F(a,b), with both ALO groups. Independent index reconstruction binds exact ordered source CNF. Pair exclusion has Q+1 positive RUP hints. For k>=3, multiply previous (k-1)-row AMO by k-2, add k-1 pair inequalities with new row, divide by k-1 and floor RHS (2k-3)/(k-1) to 1. Sum all column AMOs and negative row ALOs gives 0 <= w-q. All CP operations replayed in BigInt with coefficient divisibility; RUP hints checked against original clauses. This is classical Cook-Coullard-Turan counting applied to this source-bound interface, not discovery priority: https://doi.org/10.1016/0166-218X(87)90039-4 . Custom local RUP/CP JSON, NOT standard LRAT/VeriPB or certified kernel. General pairwise-distinct q rows and w=q-1: w*C(q,2)+w*(q-2)+1 compound records, polynomial; reference count O(w*q^2*Q + w*q^2). Prefix baseline count is analytic for prior enumerative construction, not measured runtime or same-CNF proof replay. No historical OMEGA-006 source, only ledger seen; no actual Corsa/other agent. No full reconstruction claim, only query behavior. No RAM/energy/I/O/dependency or strong solver comparison. NEXT export source-bound standard OPB/PBP or extend exact capacity witnesses to partial rows with independently verified conflicts; external checker only with identified authorized executable. G0 OPEN, G1 LOCKED, NX-01 PARTIAL.
Actual V8 execution (wall-clock coarse): {"status":"FINITE_PASS","q":7,"w":6,"source":"{\"type\":\"finite-total-table/v1\",\"inputA\":7,\"inputB\":7,\"output\":7,\"rows\":[[0,0,2,0,0,0,0],[0,2,0,4,0,0,0],[0,0,4,0,6,0,0],[0,0,0,6,0,1,0],[0,0,0,0,1,0,3],[5,0,0,0,0,3,0],[0,0,0,0,0,0,5]]}","vars":336,"clauses":1813,"proofRecords":157,"rup":126,"cp":31,"refs":1171,"proofBytes":12058,"cnfJSONBytes":20038,"prefixBaselineRecords":2083,"semantic6":{"classes":7,"count":0,"checks":12159},"semantic7":{"classes":7,"count":5040,"checks":56896},"positive":2,"negative":9,"compileMs":1,"produceMs":1,"verifyMs":7,"semanticMs":2}
Run: node check_nx01_q7_rup_cp_capacity.js
*/
function run(){
 const q=7,B=7,Q=7,w=6,J=JSON.stringify,I=n=>Array.from({length:n},(_,i)=>i),A=(v,m)=>{if(!v)throw Error(m)},now=()=>Date.now();
 const rows=I(q).map(a=>I(B).map(b=>(b===a||b===(a+2)%B)?(a+b)%Q:0));
 const wire=r=>J({type:"finite-total-table/v1",inputA:q,inputB:B,output:Q,rows:r});
 const source=wire(rows),T=(a,i,k)=>1+a*k+i,U=(i,b,j,k)=>1+q*k+(i*B+b)*Q+j;
 function compile(s,k){
  const o=JSON.parse(s),C=[],idx=new Map(),add=(key,c)=>{C.push(c);idx.set(key,C.length)};
  for(const a of I(q))add(`A:${a}`,I(k).map(i=>T(a,i,k)));
  for(const i of I(k))for(const b of I(B))add(`B:${i}:${b}`,I(Q).map(j=>U(i,b,j,k)));
  for(const a of I(q))for(const b of I(B))for(const i of I(k))for(const j of I(Q))if(j!==o.rows[a][b])add(`C:${a}:${b}:${i}:${j}`,[-T(a,i,k),-U(i,b,j,k)]);
  return {n:q*k+k*B*Q,C,idx};
 }
 function independent(s,k){
  const o=JSON.parse(s);
  A(J(o)===s&&J(Object.keys(o))===J(["type","inputA","inputB","output","rows"])&&o.type==="finite-total-table/v1"&&o.inputA===q&&o.inputB===B&&o.output===Q&&Number.isInteger(k)&&k>=1&&k<=q&&Array.isArray(o.rows)&&o.rows.length===q&&o.rows.every(r=>Array.isArray(r)&&r.length===B&&r.every(v=>Number.isInteger(v)&&v>=0&&v<Q)),"source");
  const n=k*(q+B*Q),C=I(q+k*B).map(t=>t<q?I(k).map(i=>t*k+i+1):I(Q).map(j=>q*k+(t-q)*Q+j+1));
  for(let z=0;z<q*B*k*(Q-1);z++){
   let rank=z%(Q-1),i=Math.floor(z/(Q-1))%k,b=Math.floor(z/((Q-1)*k))%B,a=Math.floor(z/((Q-1)*k*B)),v=o.rows[a][b],j=rank>=v?rank+1:rank;
   C.push([-(1+a*k+i),-(1+q*k+(i*B+b)*Q+j)]);
  }
  return {n,C};
 }
 function produce(e){
  let P=[],pairs=new Map(),cols=[],add=s=>{P.push(s);return e.C.length+P.length};
  for(let i=0;i<w;i++)for(let a=0;a<q;a++)for(let b=a+1;b<q;b++){
   const s=rows[a].findIndex((v,j)=>v!==rows[b][j]);A(s>=0,"distinct");
   const h=I(Q).map(j=>e.idx.get(`C:${rows[a][s]!==j?a:b}:${s}:${i}:${j}`));h.push(e.idx.get(`B:${i}:${s}`));
   pairs.set(`${i}:${a}:${b}`,add({op:"rup",c:[-T(a,i,w),-T(b,i,w)],h}));
  }
  for(let i=0;i<w;i++){
   let p=pairs.get(`${i}:0:1`);
   for(let k=3;k<=q;k++){
    const refs=[[p,k-2],...I(k-1).map(a=>[pairs.get(`${i}:${a}:${k-1}`),1])];
    p=add({op:"cp",refs,div:k-1,terms:I(k).map(a=>[T(a,i,w),1]),rhs:1});
   }
   cols.push(p);
  }
  add({op:"cp",refs:[...I(q).map(a=>[a+1,1]),...cols.map(id=>[id,1])],div:1,terms:[],rhs:w-q});
  return P;
 }
 function verify(s,k,claimed,P){try{
  const e=independent(s,k);A(J(e)===J(claimed),"canonical CNF");
  const integer=x=>Number.isSafeInteger(x),clause=c=>Array.isArray(c)&&c.length>0&&c.every(x=>integer(x)&&x!==0&&Math.abs(x)<=e.n)&&new Set(c.map(Math.abs)).size===c.length;
  const pb=c=>({terms:c.map(x=>[Math.abs(x),x<0?1n:-1n]).sort((a,b)=>a[0]-b[0]),rhs:BigInt(c.filter(x=>x<0).length-1)});
  const F=e.C.map(c=>{A(clause(c),"clause");return pb(c)});
  const floor=(a,b)=>a>=0n?a/b:-((-a+b-1n)/b);
  let rup=0,cp=0,refs=0;
  for(const p of P){
   if(p.op==="rup"){
    A(clause(p.c)&&Array.isArray(p.h)&&p.h.length>0,"rup shape");let v=new Map(p.c.map(x=>[Math.abs(x),x<0?1:-1]));
    for(let z=0;z<p.h.length;z++){
     const id=p.h[z];A(integer(id)&&id>=1&&id<=e.C.length,"hint id");
     const d=e.C[id-1],free=d.filter(x=>!v.has(Math.abs(x)));
     A(!d.some(x=>v.get(Math.abs(x))===Math.sign(x)),"hint satisfied");
     A(free.length===(z===p.h.length-1?0:1),"hint nonunit");
     if(free.length)v.set(Math.abs(free[0]),Math.sign(free[0]));
    }
    F.push(pb(p.c));rup++;refs+=p.h.length;
   }else{
    A(p.op==="cp"&&Array.isArray(p.refs)&&p.refs.length&&integer(p.div)&&p.div>0&&integer(p.rhs)&&Array.isArray(p.terms),"cp shape");
    let m=new Map(),rhs=0n,d=BigInt(p.div);
    for(const [id,mul] of p.refs){
     A(integer(id)&&id>=1&&id<=F.length&&integer(mul)&&mul>0,"cp ref");const f=F[id-1],z=BigInt(mul);rhs+=z*f.rhs;
     for(const [v,c] of f.terms)m.set(v,(m.get(v)||0n)+z*c);
    }
    const terms=[...m].filter(x=>x[1]!==0n).sort((a,b)=>a[0]-b[0]).map(([v,c])=>{A(c%d===0n,"nonintegral division");return [v,c/d]});
    A(p.terms.length===terms.length&&p.terms.every(([v,c],i)=>integer(v)&&integer(c)&&v===terms[i][0]&&BigInt(c)===terms[i][1])&&BigInt(p.rhs)===floor(rhs,d),"cp conclusion");
    F.push({terms,rhs:floor(rhs,d)});cp++;refs+=p.refs.length;
   }
  }
  A(P.length>0&&F.at(-1).terms.length===0&&F.at(-1).rhs<0n,"final");
  return {ok:true,rup,cp,refs};
 }catch{return {ok:false}}}
 function semantic(r,k){
  let unique=[...new Set(r.map(x=>J(x)))],dp=new Map([[0,1]]),checks=0;
  for(const row of unique){let next=new Map();for(const [used,n] of dp)for(let s=1;s<(1<<k);s++){checks++;if(!(s&used))next.set(s|used,(next.get(s|used)||0)+n)}dp=next}
  return {classes:unique.length,count:[...dp.values()].reduce((a,b)=>a+b,0),checks};
 }
 function sat(s,k,groups){
  const r=JSON.parse(s).rows,e=independent(s,k),v=new Set();
  for(let a=0;a<q;a++){const i=groups[a];v.add(T(a,i,k));for(let b=0;b<B;b++)v.add(U(i,b,r[a][b],k))}
  for(let i=0;i<k;i++)if(!groups.includes(i))for(let b=0;b<B;b++)v.add(U(i,b,0,k));
  return e.C.every(c=>c.some(x=>x>0?v.has(x):!v.has(-x)));
 }
 let t=now(),e=compile(source,w),cnf={n:e.n,C:e.C},compileMs=now()-t;
 t=now();const P=produce(e),produceMs=now()-t;
 t=now();const checked=verify(source,w,cnf,P),verifyMs=now()-t;A(checked.ok,"proof");
 t=now();const s6=semantic(rows,6),s7=semantic(rows,7),semanticMs=now()-t;
 A(s6.count===0&&s7.count===5040&&new Set(rows.flat()).size===Q&&I(B).every(b=>new Set(rows.map(r=>r[b])).size<q),"semantic");
 const dup=rows.map(r=>r.slice());dup[q-1]=dup[q-2].slice();const ds=wire(dup);
 A(sat(source,7,I(q))&&sat(ds,6,[0,1,2,3,4,5,5]),"SAT controls");
 const mutate=f=>{const p=JSON.parse(J(P));f(p);return !verify(source,w,cnf,p).ok};
 const neg=[mutate(p=>p[0].h[0]=0),mutate(p=>p[0].c[0]=-U(0,0,0,w)),mutate(p=>p.find(x=>x.op==="cp").div++),mutate(p=>p.find(x=>x.op==="cp").rhs++),mutate(p=>p.find(x=>x.op==="cp").refs[0][1]=0),mutate(p=>p.pop()),mutate(p=>p.at(-1).rhs=0),!verify(ds,w,cnf,P).ok,!verify(ds,w,independent(ds,w),P).ok];
 A(neg.every(Boolean),"negative");
 let prefix=1,term=1;for(let k=1;k<=w;k++){term*=w-k+1;prefix+=term}
 return {status:"FINITE_PASS",q,w,source,vars:e.n,clauses:e.C.length,proofRecords:P.length,rup:checked.rup,cp:checked.cp,refs:checked.refs,proofBytes:J(P).length,cnfJSONBytes:J(cnf).length,prefixBaselineRecords:prefix+checked.rup,semantic6:s6,semantic7:s7,positive:2,negative:neg.length,compileMs,produceMs,verifyMs,semanticMs};
}
console.log(JSON.stringify(run(),null,2));
