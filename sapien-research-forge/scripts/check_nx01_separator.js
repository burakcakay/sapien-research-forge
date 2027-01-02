"use strict";
console.log(JSON.stringify((function run(){
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  let seed=20261203;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const pivot=x=>31-Math.clz32(x);
  function insert(b,x){while(x){let i=pivot(x);if(b[i])x^=b[i];else{b[i]=x;return true}}return false}
  function basis(cols,n){let b=Array(n).fill(0);for(let x of cols)insert(b,x);return b}
  const rank=b=>b.filter(Boolean).length;
  function has(b,x){while(x){let i=pivot(x);if(!b[i])return false;x^=b[i]}return true}
  function targetBasis(S,n){let b=Array(n).fill(0);return S.filter(x=>insert(b,x))}
  function pack(S,n){let x=0n;for(let j=S.length-1;j>=0;j--)x=(x<<BigInt(n))|BigInt(S[j]);return x}
  function prepare(H,S,c,n){
    assert(n>=1&&n<=30&&S.length<=8&&H.length===c.length&&c.every(x=>Number.isSafeInteger(x)&&x>0),"profile");
    assert(H.concat(S).every(x=>Number.isInteger(x)&&x>=0&&x<2**n),"vectors");
    assert(targetBasis(S,n).length===S.length,"target basis required");
    const p=S.length,q=2**p,m=H.length,goal=pack(S,n),N=BigInt(n),mask=(1n<<N)-1n;
    let pre=[basis([],n)],suf=Array(m+1);suf[m]=basis([],n);
    for(let i=0;i<m;i++){let b=pre[i].slice();insert(b,H[i]);pre.push(b)}
    for(let i=m-1;i>=0;i--){let b=suf[i+1].slice();insert(b,H[i]);suf[i]=b}
    const contains=(b,s)=>{for(let j=0;j<p;j++){if(!has(b,Number(s&mask)))return false;s>>=N}return s===0n};
    const moves=H.map(h=>Array.from({length:q},(_,a)=>pack(S.map((_,j)=>((a>>j)&1)?h:0),n)));
    const width=pre.map((b,i)=>rank(b)+rank(suf[i])-rank(pre[m]));
    return {H,S,c,n,p,q,m,goal,pre,suf,contains,moves,width,possible:contains(suf[0],goal)};
  }
  function produce(P){
    if(!P.possible)return null;
    let L=[new Map([[0n,0]])],tried=0,valid=0;
    for(let i=0;i<P.m;i++){
      const next=new Map();
      for(let [x,cost] of L[i])for(let a=0;a<P.q;a++){
        tried++;let y=x^P.moves[i][a];
        if(!P.contains(P.suf[i+1],P.goal^y))continue;
        valid++;let z=cost+(a?P.c[i]:0);
        if(z<(next.get(y)??Infinity))next.set(y,z)
      }
      L.push(next)
    }
    let flow=Array(P.m).fill(0),x=P.goal;
    for(let i=P.m-1;i>=0;i--){
      let ok=false;
      for(let a=0;a<P.q;a++){let z=x^P.moves[i][a];if(L[i].has(z)&&L[i].get(z)+(a?P.c[i]:0)===L[i+1].get(x)){flow[i]=a;x=z;ok=true;break}}
      assert(ok,"backtracking")
    }
    return {L,flow,cost:L[P.m].get(P.goal),tried,valid};
  }
  function checkFlow(P,flow,cost){
    if(!Array.isArray(flow)||flow.length!==P.m)return false;
    let y=0n,v=0;
    for(let i=0;i<P.m;i++){let a=flow[i];if(!Number.isInteger(a)||a<0||a>=P.q)return false;y^=P.moves[i][a];if(a)v+=P.c[i]}
    return y===P.goal&&v===cost;
  }
  function verify(H,S,c,n,C){
    const P=prepare(H,S,c,n);
    if(C===null)return !P.possible;
    if(!P.possible||!Array.isArray(C.L)||C.L.length!==P.m+1||!checkFlow(P,C.flow,C.cost))return false;
    if(C.L[0].size!==1||C.L[0].get(0n)!==0||C.L[P.m].get(P.goal)!==C.cost)return false;
    for(let i=0;i<=P.m;i++){
      const layer=C.L[i];
      if(!(layer instanceof Map)||BigInt(layer.size)!==(1n<<BigInt(P.p*P.width[i])))return false;
      for(const [y,v] of layer){
        if(typeof y!=="bigint"||y<0n||!Number.isSafeInteger(v)||v<0||!P.contains(P.pre[i],y)||!P.contains(P.suf[i],P.goal^y))return false;
        if(i){let best=Infinity;for(let a=0;a<P.q;a++){let x=y^P.moves[i-1][a];if(C.L[i-1].has(x))best=Math.min(best,C.L[i-1].get(x)+(a?P.c[i-1]:0))}if(best!==v)return false}
      }
    }
    return true;
  }
  function literalSpan(H){let a=new Set([0]);for(let h of H)for(let x of [...a])a.add(x^h);return a}
  function brute(H,S,c){let best=Infinity;for(let a=0;a<2**H.length;a++){let w=0,cols=[];for(let i=0;i<H.length;i++)if((a>>i)&1){w+=c[i];cols.push(H[i])}if(w>=best)continue;let s=literalSpan(cols);if(S.every(x=>s.has(x)))best=w}return best}
  const targetSets=[[],...Array.from({length:7},(_,i)=>[i+1])];
  let spaces=new Set();
  for(let i=1;i<8;i++)for(let j=i+1;j<8;j++){let key=[i,j,i^j].sort((a,b)=>a-b).join(",");if(!spaces.has(key)){spaces.add(key);targetSets.push([i,j])}}
  targetSets.push([1,2,4]);assert(targetSets.length===16,"subspaces");
  let counts={exhaustive:0,feasible:0,infeasible:0,literalLayerChecks:0,negativeControls:0,dependentTargetChecks:0,random:0,thetaSmall:0,basisRotations:0};
  function trial(H,S,c,n,which){
    let P=prepare(H,S,c,n),C=produce(P),v=brute(H,S,c);
    assert((C?C.cost:Infinity)===v,"subset optimum");
    assert(verify(H,S,c,n,C),"certificate");
    counts[which]++;
    if(!C){counts.infeasible++;return}
    counts.feasible++;
    if(which==="exhaustive"){
      for(let i=0;i<=H.length;i++){let A=literalSpan(H.slice(0,i)),B=literalSpan(H.slice(i)),num=1;for(let s of S)num*=[...A].filter(x=>B.has(x^s)).length;assert(num===C.L[i].size,"literal layer");counts.literalLayerChecks++}
      let dependent=S.length?[...S,S[0],S.reduce((a,b)=>a^b,0)]:[0];
      assert(brute(H,dependent,c)===v,"dependent target");counts.dependentTargetChecks++;
    }
    if(H.length){
      let j=Math.floor(H.length/2),M=C.L[j],first=M.keys().next().value,old=M.get(first);
      M.delete(first);assert(!verify(H,S,c,n,C),"missing state accepted");counts.negativeControls++;M.set(first,old);
      let i=H.length,tail=C.L[i],cost=tail.get(P.goal);tail.set(P.goal,cost+1);
      assert(!verify(H,S,c,n,C),"changed value accepted");counts.negativeControls++;tail.set(P.goal,cost);
      if(P.p>0){let f=C.flow[0];C.flow[0]=f^1;if(P.H[0]!==0||((f===0)!==(C.flow[0]===0))){assert(!verify(H,S,c,n,C),"wrong witness accepted");counts.negativeControls++}C.flow[0]=f}
    }
  }
  for(let x=0;x<512;x++){let H=[x&7,(x>>3)&7,(x>>6)&7],c=[1+(x%5),1+((x>>2)%5),1+((x>>4)%5)];for(let S of targetSets)trial(H,S,c,3,"exhaustive")}
  for(let i=0;i<120;i++){let H=Array.from({length:8},()=>rnd(32)),c=H.map(()=>1+rnd(9)),S=targetBasis(Array.from({length:1+rnd(4)},()=>rnd(32)),5);trial(H,S,c,5,"random")}
  function theta(k,p){
    let n=k+2,H=[],c=[],T=Array(p).fill(0);
    for(let i=0;i<k;i++)H.push(1|(1<<(i+2)),2|(1<<(i+2)));
    for(let h of H){c.push(1+rnd(9));let a=rnd(2**p);for(let j=0;j<p;j++)if((a>>j)&1)T[j]^=h}
    return {H,S:targetBasis(T,n),c,n,k}
  }
  function directTheta(D){
    const {S,c,k}=D,q=2**S.length,lab=v=>S.reduce((a,s,j)=>a|(((s>>v)&1)<<j),0);
    let layers=[Array(q).fill(Infinity)];layers[0][0]=0;
    for(let i=0;i<k;i++){
      let next=Array(q).fill(Infinity),b=lab(i+2);
      for(let x=0;x<q;x++)for(let a=0;a<q;a++)next[x^a]=Math.min(next[x^a],layers[i][x]+(a?c[2*i]:0)+((a^b)?c[2*i+1]:0));
      layers.push(next)
    }
    let x=lab(0),cost=layers[k][x],flow=Array(2*k);
    for(let i=k-1;i>=0;i--){let b=lab(i+2),ok=false;for(let a=0;a<q;a++){let w=(a?c[2*i]:0)+((a^b)?c[2*i+1]:0);if(layers[i][x^a]+w===layers[i+1][x]){flow[2*i]=a;flow[2*i+1]=a^b;x^=a;ok=true;break}}assert(ok,"theta backtracking")}
    return {cost,flow}
  }
  for(let i=0;i<60;i++){let D=theta(3+rnd(3),1+rnd(3));trial(D.H,D.S,D.c,D.n,"thetaSmall");let P=prepare(D.H,D.S,D.c,D.n),R=directTheta(D);assert(checkFlow(P,R.flow,R.cost)&&R.cost===brute(D.H,D.S,D.c),"theta direct")}
  // All invertible basis changes for theta with 3 and 4 paths.
  for(let g of [2,3]){
    let q=2**g;
    for(let a=0;a<q**g;a++){let rows=Array.from({length:g},(_,i)=>(a>>(g*i))&(q-1));if(rank(basis(rows,g))!==g)continue;
      let all=[...rows,rows.reduce((x,y)=>x^y,0)],seen=1;
      for(let prev=-1;prev!==seen;){prev=seen;for(let r of all)if(r&seen)seen|=r}
      assert(seen===q-1,"basis split theta");counts.basisRotations++
    }
  }
  function wire(C){return JSON.stringify({layers:C.L.map(M=>[...M].map(([x,v])=>[x.toString(),v])),flow:C.flow,cost:C.cost})}
  const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  const bench=[];
  for(let k of [8,16,24]){
    let D;do{D=theta(k,3)}while(D.S.length!==3);
    let P=prepare(D.H,D.S,D.c,D.n),C=produce(P),R=directTheta(D);
    assert(verify(D.H,D.S,D.c,D.n,C)&&checkFlow(P,R.flow,R.cost)&&R.cost===C.cost,"benchmark exact");
    assert(Math.max(...P.width)===2&&Math.max(...C.L.map(x=>x.size))===64,"theta width");
    let t={prepare:[],produce:[],verify:[],direct:[]},batch=10;
    for(let rep=0;rep<5;rep++){
      for(const [name,fn] of Object.entries({prepare:()=>prepare(D.H,D.S,D.c,D.n),produce:()=>produce(P),verify:()=>{if(!verify(D.H,D.S,D.c,D.n,C))throw Error("verify")},direct:()=>directTheta(D)})){
        let start=Date.now();for(let i=0;i<batch;i++)fn();t[name].push(Date.now()-start)
      }
    }
    bench.push({k,n:D.n,edges:D.H.length,p:P.p,cycleRank:k-1,cycleAssignments:(1n<<BigInt(P.p*(k-1))).toString(),maxWidth:Math.max(...P.width),maxStates:Math.max(...C.L.map(x=>x.size)),totalStates:C.L.reduce((a,b)=>a+b.size,0),triedTransitions:C.tried,validTransitions:C.valid,certificateBytes:wire(C).length,optimum:C.cost,batch,replays:5,medianBatchMs:Object.fromEntries(Object.entries(t).map(([k,v])=>[k,median(v)])),rawBatchMs:t});
  }
  return {status:"PASS",initialSeed:20261203,counts,bench,clock:"Date.now integer milliseconds; 0 is below resolution",scope:"positive integer installation cost; independent target columns; n<=30,p<=8; finite synthetic tests; not Corsa/formal",unmeasured:["peak RAM","energy","network","input acquisition","development","authentication","typed verification","arbitrary ordering optimization"]};
})(),null,2));
