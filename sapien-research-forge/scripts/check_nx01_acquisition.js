// Standalone Node/V8; exact integer arithmetic for bounded synthetic inputs.
function run(){
const parity=x=>{let z=0;while(x){z^=1;x&=x-1}return z};
let seed=20261203;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
function model(n,ds,sensors,weights){return {n,ds,sensors,weights}}
function setup(m){
 const N=1<<m.n,B=Array.from({length:N},(_,i)=>1n<<BigInt(i)),ALL=(1n<<BigInt(N))-1n;
 const extend=(L,h)=>{let R=L;for(let x=0;x<N;x++)if(L&B[x])R|=B[x^h];return R};
 const span=xs=>xs.reduce(extend,1n),D=span(m.ds),H=span(m.sensors.map(x=>x[0]));
 const orth=L=>{let R=0n;for(let x=0;x<N;x++){let ok=true;for(let h=1;h<N;h++)if((L&B[h])&&parity(h&x)){ok=false;break}if(ok)R|=B[x]}return R};
 const U=orth(D),M=new Map(),mass=A=>{if(!M.has(A)){let v=0;for(let x=0;x<N;x++)if(A&B[x])v+=m.weights[x];M.set(A,v)}return M.get(A)};
 const masks=Array.from({length:N},(_,h)=>{let a=0n;for(let x=0;x<N;x++)if(parity(x&h))a|=B[x];return a});
 const feasible=(H&D)===D;const total=mass(ALL);
 return {N,B,ALL,extend,span,D,H,orth,U,mass,masks,feasible,total}
}
function producer(m){
 const a=setup(m),{N,B,D,H,extend,orth,mass,feasible}=a;
 if(!feasible){const Z=orth(H)&~a.U;return {scope:JSON.stringify(m),kind:"impossible",twin:B.findIndex(b=>!!(Z&b))}}
 const rows=new Map(),mem=new Map();
 function visit(L){if(rows.has(L))return rows.get(L)[0];if((L&D)===D){rows.set(L,[0,-1]);return 0}
 const J=L&D;if(!mem.has(J))mem.set(J,mass(orth(J)));let best=Infinity,idx=-1;
 for(let i=0;i<m.sensors.length;i++){let [h,c]=m.sensors[i];if(L&B[h])continue;let v=c*mem.get(J)+visit(extend(L,h));if(v<best){best=v;idx=i}}
 if(!Number.isSafeInteger(best))throw Error("bad value");rows.set(L,[best,idx]);return best}
 const value=visit(1n);return {scope:JSON.stringify(m),kind:"exact",value,rows:[...rows].map(([L,v])=>[L.toString(),...v])}
}
function verify(m,p){
 try{
 if(p.scope!==JSON.stringify(m))return false;const a=setup(m),{D,H,B,N,orth,mass,extend,feasible}=a;
 // Reject unsupported priors: full support and constant mass on U-cosets.
 if(m.weights.length!==N||m.weights.some(w=>!Number.isSafeInteger(w)||w<=0))return false;
 for(let x=0;x<N;x++)for(let u=0;u<N;u++)if((a.U&B[u])&&m.weights[x]!==m.weights[x^u])return false;
 if(p.kind==="impossible")return !feasible&&Number.isInteger(p.twin)&&p.twin>=0&&p.twin<N&&!!(orth(H)&B[p.twin])&&!(a.U&B[p.twin]);
 if(!feasible||p.kind!=="exact"||!Array.isArray(p.rows))return false;
 const table=new Map();for(const row of p.rows){if(!Array.isArray(row)||row.length!==3||typeof row[0]!=="string"||!Number.isSafeInteger(row[1])||!Number.isInteger(row[2]))return false;let L=BigInt(row[0]);if(table.has(L))return false;table.set(L,[row[1],row[2]])}
 const seen=new Set(),cache=new Map();
 function check(L){if(seen.has(L))return true;const v=table.get(L);if(!v)return false;seen.add(L);if((L&D)===D)return v[0]===0&&v[1]===-1;
 const J=L&D;if(!cache.has(J))cache.set(J,mass(orth(J)));let best=Infinity,chosen=Infinity;
 for(let i=0;i<m.sensors.length;i++){const [h,c]=m.sensors[i];if(L&B[h])continue;const L2=extend(L,h);if(!check(L2))return false;const val=c*cache.get(J)+table.get(L2)[0];best=Math.min(best,val);if(v[1]===i)chosen=val}
 return Number.isSafeInteger(best)&&v[0]===best&&chosen===best}
 return check(1n)&&seen.size===table.size&&p.value===table.get(1n)[0]
 }catch{return false}
}
function literal(m){
 const a=setup(m),memo=new Map();
 function visit(A){if(!(A&a.U)||!(A&~a.U))return 0;if(memo.has(A))return memo.get(A);let v=Infinity;
 for(const [h,c] of m.sensors){let b=A&a.masks[h],z=A&~a.masks[h];if(!b||!z)continue;v=Math.min(v,c*a.mass(A)+visit(b)+visit(z))}
 memo.set(A,v);return v}
 return {value:visit(a.ALL),states:memo.size}
}
function orderCost(m,order){
 const a=setup(m);let total=0;
 for(let x=0;x<a.N;x++){let A=a.ALL,c=0;for(let i of order){if(!(A&a.U)||!(A&~a.U))break;let [h,w]=m.sensors[i];c+=w;A&=parity(x&h)?a.masks[h]:~a.masks[h]}
 if((A&a.U)&&(A&~a.U))return Infinity;total+=c*m.weights[x]}
 return total
}
function selectedOrder(m,p){let a=setup(m),t=new Map(p.rows.map(([L,v,i])=>[BigInt(L),i])),L=1n,o=[];while(t.get(L)!==-1){let i=t.get(L);o.push(i);L=a.extend(L,m.sensors[i][0])}return o}
function cosetWeights(n,ds,uniform){let q=1<<n,dict=new Map();return Array.from({length:q},(_,x)=>{let k=ds.map(h=>parity(h&x)).join("");if(!dict.has(k))dict.set(k,uniform?1:1+rnd(9));return dict.get(k)})}
const cnt={contracts:0,feasible:0,infeasible:0,verified:0,orders:0,mutations_rejected:0,quotient_states:0,literal_nonterminal_states:0,nonuniform_coset_contracts:0};
function test(m,mutate=false){let p=producer(m),r=literal(m);cnt.contracts++;if(!verify(m,p))throw Error("reject good");cnt.verified++;
 if(p.kind==="impossible"){cnt.infeasible++;if(r.value!==Infinity)throw Error("bad impossible");return}
 cnt.feasible++;cnt.quotient_states+=p.rows.length;cnt.literal_nonterminal_states+=r.states;
 if(p.value!==r.value)throw Error("cost mismatch");if(orderCost(m,selectedOrder(m,p))!==p.value)throw Error("order mismatch");cnt.orders++;
 if(mutate&&p.rows.length>1){let mutations=[{...p,value:p.value+1},{...p,rows:p.rows.slice(1)},{...p,scope:p.scope+" "},{...p,rows:p.rows.map(([L,v,i])=>L==="1"?[L,v,-1]:[L,v,i])}];for(const z of mutations){if(verify(m,z))throw Error("bad accept");cnt.mutations_rejected++}}
}
const a3=setup(model(3,[],[],Array(8).fill(1))),subs=new Map([["1",[]]]),todo=[1n];for(let j=0;j<todo.length;j++)for(let h=1;h<8;h++){let L=a3.extend(todo[j],h),key=L.toString();if(!subs.has(key)){subs.set(key,[...subs.get(todo[j].toString()),h]);todo.push(L)}}
for(const ds of subs.values())for(let mask=0;mask<128;mask++){let sensors=[];for(let h=1;h<8;h++)if(mask&(1<<(h-1)))sensors.push([h,1+rnd(7)]);for(const uniform of [true,false]){if(!uniform)cnt.nonuniform_coset_contracts++;test(model(3,ds,sensors,cosetWeights(3,ds,uniform)),mask%13===0)}}
for(let i=0;i<100;i++){const n=4,ds=Array.from({length:1+rnd(3)},()=>1+rnd(15)),ss=Array.from({length:5+rnd(6)},()=>[1+rnd(15),1+rnd(9)]);test(model(n,ds,ss,cosetWeights(n,ds,i%2===0)),true)}
// Outside-prior counterexample: exact classification still requires all relevant worlds.
let w=Array(8).fill(1);w[1]+=100;w[6]+=100;let bad=model(3,[1,2],[[1,10],[2,10],[4,1]],w);
let adapt=literal(bad).value,orders=[];for(const a of [0,1,2])for(const b of [0,1,2])if(a!==b){let c=3-a-b;orders.push(orderCost(bad,[a,b,c]))}
let fixed=Math.min(...orders);if(adapt>=fixed||verify(bad,producer(bad)))throw Error("outside prior control");
let trap=model(3,[1,2],[[1,5],[4,1],[6,1]],Array(8).fill(1)),trapOpt=producer(trap).value,trapGreedy=orderCost(trap,[0,1,2]);if(trapOpt!==36||trapGreedy!==48)throw Error("trap");
const bench=[];const med=x=>[...x].sort((a,b)=>a-b)[Math.floor(x.length/2)];
for(const n of [4,5,6]){
 let ds=[1,2,4].filter(h=>h<(1<<n)),ss=Array.from({length:n},(_,i)=>[1<<i,1+rnd(8)]);for(let i=0;i<n+2;i++)ss.push([1+rnd((1<<n)-1),1+rnd(8)]);let m=model(n,ds,ss,cosetWeights(n,ds,false)),p=producer(m),r=literal(m);if(!verify(m,p)||p.value!==r.value)throw Error("bench");
 let prod=[],ver=[],ref=[];for(let j=0;j<5;j++){let t=Date.now(),q=producer(m);prod.push(Date.now()-t);t=Date.now();if(!verify(m,q))throw Error("bench verify");ver.push(Date.now()-t);t=Date.now();if(literal(m).value!==p.value)throw Error("bench literal");ref.push(Date.now()-t)}
 bench.push({n,sensors:ss.length,quotient_rows:p.rows.length,literal_nonterminal_states:r.states,certificate_bytes_ascii:JSON.stringify(p).length,source_bytes_ascii:JSON.stringify(m).length,producer_ms:prod,verify_ms:ver,literal_ms:ref,median_ms:[med(prod),med(ver),med(ref)],value:p.value,total_weight:m.weights.reduce((a,b)=>a+b,0)})
}
return {status:"FINITE_PASS_NOT_FORMAL",seed:20261203,counts:cnt,subspaces_n3:subs.size,counterexample:{adaptive_numerator:adapt,best_fixed_numerator:fixed,total_weight:208,rejected_unsupported_prior:true},greedy_trap:{opt_numerator:trapOpt,greedy_numerator:trapGreedy,total_weight:8},bench}
}
console.log(JSON.stringify(run(),null,2));
