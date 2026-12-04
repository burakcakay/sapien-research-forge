// NX-01/P3, 2026-12-04. See companion report for proof and limitations.
function research(){
  const assert=(a,m)=>{if(!a)throw Error(m)};
  const pc=x=>{x>>>=0;let n=0;while(x){x=(x&(x-1))>>>0;n++}return n};
  const dot=(x,y)=>pc(x&y)&1,has=(s,v)=>(s>>>v)&1;
  const grow=(s,h,R)=>{let t=s;for(let x=0;x<R;x++)if(has(s,x))t|=1<<(x^h);return t>>>0};
  const span=(c,R)=>c.reduce((s,h)=>grow(s,h,R),1);
  const rank=s=>Math.log2(pc(s));
  const contained=(a,b)=>((a&b)>>>0)===a;
  const sum=a=>a.reduce((s,x)=>s+x,0n);
  const exact=(n,d)=>{let a=n,b=d;while(b){let t=a%b;a=b;b=t}return `${n/a}/${d/a}`};
  const key=m=>JSON.stringify([m.r,m.h,m.c,m.w.map(String),m.goal]);
  const checkModel=m=>{let R=1<<m.r;assert(Number.isInteger(m.r)&&m.r>=1&&m.r<=5&&Array.isArray(m.h)&&m.h.length>0&&m.h.every(h=>Number.isInteger(h)&&h>0&&h<R)&&span(m.h,R)===((2**R-1)>>>0)&&m.c.length===m.h.length&&m.c.every(c=>Number.isSafeInteger(c)&&c>0)&&m.w.length===R&&m.w.every(w=>typeof w==="bigint"&&w>0n)&&m.goal==="EXACT_MEMBERSHIP","bad model")};
  const mass=(m,s)=>sum(m.w.filter((_,i)=>has(s,i)));
  function prepare(m){
    checkModel(m);let R=1<<m.r,hs=[...new Set(m.h)],all=new Set([1]),queue=[1];
    for(let i=0;i<queue.length;i++)for(let h of hs){let s=grow(queue[i],h,R);if(!all.has(s)){all.add(s);queue.push(s)}}
    let byrank=Array.from({length:m.r+1},()=>[]);
    for(let s of all)byrank[rank(s)].push(s);
    let weights=new Map(queue.map(s=>[s,m.h.reduce((a,h,i)=>a+(has(s,h)?BigInt(m.c[i]):0n),0n)]));
    return {byrank,weights,top:(2**R-1)>>>0};
  }
  function produce(m,p){
    let rows=new Map([[1,[0n,null]]]),edges=0;
    for(let j=1;j<=m.r;j++)for(let W of p.byrank[j]){
      let v=null,next=null,M=mass(m,W);
      for(let V of p.byrank[j-1])if(contained(V,W)){
        let t=M*(p.weights.get(W)-p.weights.get(V))+rows.get(V)[0];edges++;
        if(v===null||t<v){v=t;next=V}
      }
      assert(v!==null,"missing predecessor");rows.set(W,[v,next]);
    }
    let order=[],s=p.top;
    while(s!==1){let v=rows.get(s)[1];for(let i=0;i<m.h.length;i++)if(has(s,m.h[i])&&!has(v,m.h[i]))order.push(i);s=v}
    return {scope:key(m),rows:[...rows].map(([s,[v,n]])=>[s,String(v),n]),order,value:String(rows.get(p.top)[0]),edges};
  }
  // Independent verifier: downward hyperplanes from ambient linear functionals,
  // generation tested by Gaussian rank, not producer's forward span closure.
  function verify(m,P,expected){
    try{
      checkModel(m);let R=1<<m.r,top=(2**R-1)>>>0;
      assert(P.scope===key(m)&&P.value===String(expected)&&Array.isArray(P.rows)&&Array.isArray(P.order),"external binding");
      const rr=cols=>{let piv=Array(m.r).fill(0),n=0;for(let h of cols){for(let i=m.r-1;i>=0;i--)if(h>>i&1){if(piv[i])h^=piv[i];else{piv[i]=h;n++;break}}}return n};
      let kernel=Array.from({length:R},(_,z)=>{let s=0;for(let x=0;x<R;x++)if(!dot(z,x))s|=1<<x;return s>>>0});
      const values=new Map();
      for(let row of P.rows){assert(Array.isArray(row)&&row.length===3,"row shape");let [s,v,n]=row;assert(Number.isInteger(s)&&s>0&&s<=top&&!values.has(s)&&typeof v==="string"&&/^(0|[1-9]\d*)$/.test(v)&&v.length<=100,"row type");values.set(s,[BigInt(v),n])}
      let Q=[top],seen=new Set(Q),edges=0;
      for(let k=0;k<Q.length;k++){
        let W=Q[k],r=rank(W),row=values.get(W);assert(row,"missing row");
        let [v,next]=row;
        if(W===1){assert(v===0n&&next===null,"terminal");continue}
        let children=new Set();
        for(let z=1;z<R;z++){
          let V=(W&kernel[z])>>>0;
          if(V!==W&&rr(m.h.filter(h=>has(V,h)))===r-1)children.add(V);
        }
        assert(children.size&&children.has(next),"selected edge");
        let chosen=null;
        for(let V of children){
          if(!seen.has(V)){seen.add(V);Q.push(V)}
          let q=values.get(V);assert(q,"missing child");
          let cost=0n;for(let i=0;i<m.h.length;i++)if(has(W,m.h[i])&&!has(V,m.h[i]))cost+=BigInt(m.c[i]);
          let M=0n;for(let s=0;s<R;s++)if(has(W,s))M+=m.w[s];
          let t=q[0]+cost*M;assert(v<=t,"lower bound");if(V===next)chosen=t;edges++;
        }
        assert(chosen===v,"upper bound");
      }
      assert(seen.size===values.size&&values.get(top)[0]===BigInt(P.value)&&P.edges===edges,"closure");
      assert(P.order.length===m.h.length&&new Set(P.order).size===m.h.length&&P.order.every(i=>Number.isInteger(i)&&i>=0&&i<m.h.length),"order permutation");
      let s=0n,remaining=new Set(P.order);
      for(let i of P.order){let W=span([...remaining].map(j=>m.h[j]),R);s+=BigInt(m.c[i])*mass(m,W);remaining.delete(i)}
      assert(s===BigInt(P.value),"order cost");
      return true;
    }catch(e){return false}
  }
  // Strong exact coordinate-subset DP, cached span by lowest set bit.
  function literal(m){
    let n=m.h.length,R=1<<m.r,N=1<<n,ss=new Uint32Array(N),cost=Array(N).fill(0n),M=new Map();ss[0]=1;
    for(let S=1;S<N;S++){let b=S&-S,i=31-Math.clz32(b);ss[S]=grow(ss[S^b],m.h[i],R)}
    for(let S=1;S<N;S++){
      let W=ss[S],ms=M.get(W);if(ms===undefined){ms=mass(m,W);M.set(W,ms)}
      let best=null;
      for(let b=S;b;b&=b-1){let t=b&-b,i=31-Math.clz32(t),v=BigInt(m.c[i])*ms+cost[S^t];if(best===null||v<best)best=v}
      cost[S]=best;
    }
    return {value:cost[N-1],states:N,transitions:n*N/2,spanTypes:M.size+1}
  }
  function bsc(h,r,a,q){
    let R=1<<r,s=Array(R).fill(0n);s[0]=1n;
    for(let v of h)s=s.map((x,j)=>BigInt(q-a)*x+BigInt(a)*s[j^v]);
    return s;
  }
  const rem=x=>{for(let i=15;i>=5;i--)if(x>>i&1)x^=37<<(i-5);return x};
  const H=Array.from({length:16},(_,i)=>rem(1<<i));
  const examples=["0000100011110100","1010100011110111","0101110010111100","0000111001001110","1000000000010111"];
  let residues=examples.map(s=>rem(parseInt(s,2)));assert(new Set(residues).size===1,"published example affine translation");
  // Execution uses polynomial bit positions, not serial arrival. For every rejected
  // transcript, verify a direct dual separating row against the external matrix.
  function checkExecution(m,P){
    let n=m.h.length,R=1<<m.r,N=1<<n,order=P.order,unread=[],remain=[...order];
    unread.push(span(remain.map(i=>m.h[i]),R));
    for(let i of order){remain.shift();unread.push(span(remain.map(j=>m.h[j]),R))}
    let weight=0n,rejected=0,accepted=0,negative=0,mutations=0;
    for(let x=0;x<N;x++){
      let syndrome=rem(x),cost=0n,prefix=0,done=false;
      let direct=0;for(let i=0;i<n;i++)if(x>>i&1)direct^=m.h[i];assert(direct===syndrome,"polynomial reference");
      for(let k=0;k<n;k++){
        let i=order[k];cost+=BigInt(m.c[i]);if(x>>i&1)prefix^=m.h[i];
        if(!has(unread[k+1],prefix)){
          let z=0;for(let a=1;a<R;a++)if(dot(a,prefix)&&order.slice(k+1).every(j=>!dot(a,m.h[j]))){z=a;break}
          const verifyNeg=a=>Number.isInteger(a)&&a>0&&a<R&&order.slice(k+1).every(j=>!dot(a,m.h[j]))&&dot(a,prefix)===1;
          assert(verifyNeg(z)&&syndrome!==0,"negative witness");
          if(rejected%257===0){assert(!verifyNeg(0),"zero witness accepted");mutations++}
          rejected++;negative++;done=true;break;
        }
      }
      if(!done){assert(syndrome===0,"acceptance");accepted++}
      weight+=cost*m.w[syndrome];
    }
    assert(weight===BigInt(P.value)*BigInt(N/R),"literal execution expected cost");
    return {words:N,accepted,rejected,negative,mutations};
  }
  let small=0,smallRows=0,smallTransitions=0,bad=0;
  for(let a=1;a<8;a++)for(let b=1;b<8;b++)for(let c=1;c<8;c++)for(let d=1;d<8;d++){
    let h=[a,b,c,d];if(span(h,8)!==255)continue;
    let m={r:3,h,c:h.map((v,i)=>1+(v+i)%5),w:Array.from({length:8},(_,i)=>BigInt(1+(i*a+b)%11)),goal:"EXACT_MEMBERSHIP"};
    let p=produce(m,prepare(m)),ref=literal(m);assert(BigInt(p.value)===ref.value&&verify(m,p,ref.value),"small optimum");
    small++;smallRows+=p.rows.length;smallTransitions+=ref.transitions;
    if(small%13===0){
      for(let v of [{...p,rows:p.rows.slice(1)},{...p,value:String(BigInt(p.value)+1n)},{...p,scope:p.scope+" "},{...p,order:p.order.slice(1)},{...p,rows:p.rows.map((row,i)=>i===0?[row[0],"1",row[2]]:row)}]){assert(!verify(m,v,ref.value),"mutation accepted");bad++}
    }
  }
  const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)],bench=[];
  for(let [label,w,cost] of [["uniform",Array(32).fill(1n),Array(16).fill(1)],["BSC_0.1",bsc(H,5,1,10),Array(16).fill(1)],["illustrative_unequal_cost_BSC_0.1",bsc(H,5,1,10),H.map((_,i)=>1+(i*3)%7)]]){
    let m={r:5,h:H,c:cost,w,goal:"EXACT_MEMBERSHIP"},samples={prepare:[],produce:[],verify:[],literal:[]},p,ref;
    for(let j=0;j<5;j++){
      let t=Date.now(),prep=prepare(m);samples.prepare.push(Date.now()-t);
      t=Date.now();p=produce(m,prep);samples.produce.push(Date.now()-t);
      t=Date.now();assert(verify(m,p,BigInt(p.value)),"CRC proof");samples.verify.push(Date.now()-t);
      t=Date.now();ref=literal(m);samples.literal.push(Date.now()-t);assert(ref.value===BigInt(p.value),"CRC optimum");
    }
    let exec=checkExecution(m,p);
    bench.push({label,expectedCost:exact(BigInt(p.value),sum(w)),order:p.order,states:p.rows.length,edges:p.edges,coordinateStates:ref.states,coordinateTransitions:ref.transitions,certificateAsciiBytes:JSON.stringify(p).length,modelAsciiBytes:key(m).length,mediansMs:Object.fromEntries(Object.entries(samples).map(([k,v])=>[k,median(v)])),samples,exec});
  }
  // Same residual span does not by itself identify remaining cost.
  let m={r:1,h:[1,1],c:[1,9],w:[1n,1n],goal:"EXACT_MEMBERSHIP"};
  assert(span([1],2)===span([1,1],2),"span control");
  // Arbitrary residual sets {0} and {1} have same span, costs 2 and 18 in mass units.
  return {status:"ANALYTIC_PROOF_AND_FINITE_CHECK_NOT_FORMAL",small:{profiles:small,checkedRows:smallRows,coordinateTransitions:smallTransitions,rejectedMutations:bad},crc:{polynomial:37,columns:H,exampleResidues:residues,bench},sameSpanCounterexample:{columns:m.h,costs:m.c,remainingSets:[[0],[1]],massNumerators:[2,18]},limits:["rank<=5 checker","static random-access bits, not physical USB streaming","full-support coset prior; all columns nonzero","no actual Corsa/Lean","not strongest equivalent flat DP comparison","peak RAM, energy, physical acquisition, development, network and dependency authentication unmeasured"]};
}
console.log(JSON.stringify(research(),null,2));
