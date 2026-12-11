/* NX-01/G0 independent endpoint-cut compiler binding and finite proof-boundary audit; parent b97c88528e0c73e82b6ed76eadcbcff35bd8ff91. Run: node this_file.js. The prior indexed layout is transcribed, not imported. See adjacent report. */
function run(){
 const start=Date.now(), A=(b,m)=>{if(!b)throw Error(m)};
 const seq=n=>Array.from({length:n},(_,i)=>i);
 // Parent encoder's indexed clause layout, independently transcribed.
 function emit(n,k,P,N,s){
  const keys=[...new Set(N.map(e=>e[s]))],g=keys.length,F=[];
  const x=(i,a)=>1+i*k+a,y=(i,t)=>1+n*k+i*g+t,z=(a,t)=>1+n*k+n*g+a*g+t;
  for(let i=0;i<n;i++)F.push(seq(k).map(a=>x(i,a)));
  for(let i=0;i<n;i++)for(let a=0;a<k;a++)for(let t=0;t<g;t++)F.push([-x(i,a),-y(i,t),z(a,t)],[-x(i,a),y(i,t),-z(a,t)]);
  for(const [i,j] of P)for(let t=0;t<g;t++)F.push([-y(i,t),y(j,t)]);
  for(let t=0;t<g;t++)F.push([s===0?y(keys[t],t):-y(keys[t],t)]);
  for(const [i,j] of N){const t=keys.indexOf(s===0?i:j);F.push([s===0?-y(j,t):y(i,t)]);}
  return {V:n*k+g*(n+k),F,keys,x,y,z};
 }
 // Independent typed obligation reconstruction. No arithmetic variable offsets
 // from emitter; exact multiset validation, not merely satisfiability.
 function bind(n,k,P,N,s,p){
  if(!Number.isInteger(n)||n<1||n>64||!Number.isInteger(k)||k<0||k>8||![0,1].includes(s)||!Array.isArray(P)||!Array.isArray(N)||!p||!Array.isArray(p.F))return false;
  for(const list of [P,N])for(const e of list)if(!Array.isArray(e)||e.length!==2||!e.every(v=>Number.isInteger(v)&&v>=0&&v<n)||!(0 in e)||!(1 in e))return false;
  const keys=[];for(const e of N)if(!keys.includes(e[s]))keys.push(e[s]);
  const names=new Map(), reg=(t,i,j)=>names.set(`${t}:${i}:${j}`,names.size+1), id=(t,i,j)=>names.get(`${t}:${i}:${j}`);
  for(const i of seq(n))for(const a of seq(k))reg("X",i,a);
  for(const i of seq(n))for(const t of keys)reg("Y",i,t);
  for(const a of seq(k))for(const t of keys)reg("Z",a,t);
  if(p.V!==names.size)return false;
  const tally=new Map(), canon=c=>c.slice().sort((a,b)=>a-b).join(","), add=(c,d)=>{const q=canon(c);tally.set(q,(tally.get(q)||0)+d);};
  // Deliberately emit obligations in a different order.
  for(const [i,j] of N){const t=s===0?i:j;add([s===0?-id("Y",j,t):id("Y",i,t)],1);}
  for(const t of keys){add([s===0?id("Y",t,t):-id("Y",t,t)],1);
    for(const [i,j] of P)add([-id("Y",i,t),id("Y",j,t)],1);
    for(const a of seq(k))for(const i of seq(n)){
      const x=id("X",i,a),y=id("Y",i,t),z=id("Z",a,t);
      add([-x,y,-z],1);add([-x,-y,z],1);
    }}
  for(const i of seq(n))add(seq(k).map(a=>id("X",i,a)),1);
  for(const c of p.F){if(!Array.isArray(c))return false;for(const l of c)if(!Number.isInteger(l)||l===0||Math.abs(l)>p.V)return false;add(c,-1);}
  return [...tally.values()].every(v=>v===0);
 }
 function validSource(f,R,P,N){return P.every(([i,j])=>R(f[i],f[j]))&&N.every(([i,j])=>!R(f[i],f[j]));}
 const sat=(F,b)=>F.every(c=>c.some(l=>l>0?b(l):!b(-l)));
 function eachMap(n,k,visit,f=[]){if(f.length===n){visit(f);return;}for(let a=0;a<k;a++)eachMap(n,k,visit,[...f,a]);}
 function eachPreorder(k,visit){const E=[];for(let i=0;i<k;i++)for(let j=0;j<k;j++)if(i!==j)E.push([i,j]);
  for(let m=0;m<2**E.length;m++){const edges=new Set(E.filter((_,i)=>m>>i&1).map(e=>e.join(",")));const R=(a,b)=>a===b||edges.has(`${a},${b}`);let ok=true;for(let a=0;a<k;a++)for(let b=0;b<k;b++)for(let c=0;c<k;c++)if(R(a,b)&&R(b,c)&&!R(a,c))ok=false;if(ok)visit(R);}}
 function direct(n,k,P,N,s,E,b){const g=E.keys.length;
  for(let i=0;i<n;i++){if(!seq(k).some(a=>b(E.x(i,a))))return false;for(let a=0;a<k;a++)if(b(E.x(i,a)))for(let t=0;t<g;t++)if(b(E.y(i,t))!==b(E.z(a,t)))return false;}
  for(const [i,j] of P)for(let t=0;t<g;t++)if(b(E.y(i,t))&&!b(E.y(j,t)))return false;
  for(const [i,j] of N){const t=E.keys.indexOf(s===0?i:j);if(!b(E.y(i,t))||b(E.y(j,t)))return false;}return true;
 }
 const C={sourceContracts:0,cnfScopes:0,truthTableValuations:0,acceptedValuations:0,decodedSelectedMaps:0,forwardSourceModels:0,acceptedReorderings:0,rejectedMutations:0,extraForwardScopes:0};
 function forward(n,k,P,N,s,E){
  let found=0;eachPreorder(k,R=>eachMap(n,k,f=>{if(!validSource(f,R,P,N))return;
   const bits=new Set(),cut=(a,t)=>s===0?R(f[E.keys[t]],a):!R(a,f[E.keys[t]]);
   for(let i=0;i<n;i++){bits.add(E.x(i,f[i]));for(let t=0;t<E.keys.length;t++)if(cut(f[i],t))bits.add(E.y(i,t));}
   for(let a=0;a<k;a++)for(let t=0;t<E.keys.length;t++)if(cut(a,t))bits.add(E.z(a,t));
   A(sat(E.F,l=>bits.has(l)),"forward");C.forwardSourceModels++;found++;
  }));return found;
 }
 const E2=seq(4).map(q=>[q>>1,q&1]);
 for(let pm=0;pm<16;pm++)for(let nm=0;nm<16;nm++){
  const P=E2.filter((_,i)=>pm>>i&1),N=E2.filter((_,i)=>nm>>i&1);C.sourceContracts++;
  for(let k=0;k<=2;k++)for(const s of [0,1]){
   const E=emit(2,k,P,N,s);C.cnfScopes++;A(bind(2,k,P,N,s,E),"bind exact");
   A(bind(2,k,P,N,s,{V:E.V,F:E.F.slice().reverse().map(c=>c.slice().reverse())}),"reorder");C.acceptedReorderings++;
   const mutations=[{V:E.V+1,F:E.F},{V:E.V,F:E.F.slice(1)},{V:E.V,F:[...E.F,[]]}];
   const j=E.F.findIndex(c=>c.length);if(j>=0)mutations.push({V:E.V,F:E.F.map((c,i)=>i===j?[-c[0],...c.slice(1)]:c)});
   for(const M of mutations){A(!bind(2,k,P,N,s,M),"mutation accepted");C.rejectedMutations++;}
   let accepted=0;for(let v=0;v<2**E.V;v++){const b=l=>!!(v>>(l-1)&1),ok=sat(E.F,b);C.truthTableValuations++;
    A(ok===direct(2,k,P,N,s,E,b),"valuation semantics");
    if(!ok)continue;accepted++;C.acceptedValuations++;
    const R=(a,d)=>seq(E.keys.length).every(t=>!b(E.z(a,t))||b(E.z(d,t)));
    let maps=0;eachMap(2,k,f=>{if(!f.every((a,i)=>b(E.x(i,a))))return;A(validSource(f,R,P,N),"decode every choice");maps++;C.decodedSelectedMaps++;});A(maps>0,"no selected map");
   }
   A((accepted>0)===(forward(2,k,P,N,s,E)>0),"existence equivalence");
  }
 }
 // Held-out 3-name directed scopes: enumerate all actual 3-label preorders/maps, not full CNF valuations.
 const controls=[{P:[[0,1],[1,2]],N:[[0,2]]},{P:[[0,1],[1,2]],N:[[1,0],[2,1]]},{P:[],N:[[0,1],[1,2],[2,0]]},{P:[[0,1]],N:[[1,0],[2,0]]}];
 for(const {P,N} of controls)for(let k=1;k<=3;k++)for(const s of [0,1]){const E=emit(3,k,P,N,s);A(bind(3,k,P,N,s,E),"control binding");forward(3,k,P,N,s,E);C.extraForwardScopes++;}
 // A valid RUP proof for the WRONG CNF: change a negative target unit
 // into the negation of the positive source unit. Source itself has a model.
 const P=[],N=[[0,1]],E=emit(2,2,P,N,0),bad=E.F.map(c=>c.slice());
 bad[bad.length-1]=[-E.y(0,0)];
 const hints=[bad.length-1,bad.length]; // IDs of final positive and negative units, one-based.
 function rupEmpty(F,hints){const a=new Map();for(const id of hints){const c=F[id-1];if(!c)return false;let unknown=[],satisfied=false;for(const l of c){const v=a.get(Math.abs(l));if(v===undefined)unknown.push(l);else if(v===(l>0))satisfied=true;}if(satisfied||unknown.length>1)return false;if(!unknown.length)return id===hints[hints.length-1];const l=unknown[0];a.set(Math.abs(l),l>0);}return false;}
 const originalSat=forward(2,2,P,N,0,E)>0;
 A(originalSat&&rupEmpty(bad,hints)&&!rupEmpty(E.F,hints)&&!bind(2,2,P,N,0,{V:E.V,F:bad}),"wrong compiler proof control");
 const dimacs=F=>`p cnf ${E.V} ${F.length}\n`+F.map(c=>c.join(" ")+" 0").join("\n")+"\n";
 return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",counts:C,wrongCompilerControl:{originalSourceSAT:originalSat,corruptCNFRUP:true,originalCNFRUP:false,corruptBindingAccepted:false,validCNF:dimacs(E.F),corruptCNF:dimacs(bad),lrat:`${bad.length+1} 0 ${hints.join(" ")} 0\n`},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(run(),null,2));
