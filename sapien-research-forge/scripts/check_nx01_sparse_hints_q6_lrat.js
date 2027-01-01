/* NX-01 P3/G0, 2027-01-01. Parent 6079f2bff6e0521ac354041db934d0bb765b53ad; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. PR #27.
SYNTHETIC q=6 two-pass total may-transitions, all runs correct. No suffix column alone is injective. Distinct residual rows imply disjoint nonempty reachable sets; width 5 impossible, width 6 identity works. Bitmask DP enumerates all disjoint tuples by exact aggregation; duplicate-row SAT control.
New direct hint schedule: for pair exclusion negate clause, propagate root and the two M, choose one distinguishing suffix, for each of q outputs use one terminal exclusion and one closure clause to force not-U, then U ALO conflicts. 2q+4 hints per pair. Prefix blockers: each occupied slot eliminated by pair clause, unused slot by already-derived child prefix clause, then next ALO conflicts: w+1 hints. Exactly same derived clauses as generic scan baseline; proof tree factorial, no general proof-size collapse. LRAT positive-hint textual subset only, no RAT/deletion, no external certified checker. Independent variable numbering but shared clause-order loop; not independent full production compiler. Source binding remains a local synthetic check, not historical OMEGA-006. No new original packet link, ledger alone insufficient. No academic novelty claim, no actual Corsa/other agents. Ref: Cruz-Filipe et al., https://arxiv.org/abs/1612.02353 (2016).
Two local executions of equivalent implementations agreed on counts; this published implementation's actual run: {"status":"FINITE_PASS","q":6,"w":5,"clauses":1177,"vars":277,"steps":401,"directHints":3156,"scanHints":24302,"cnfBytes":18289,"directBytes":22507,"scanBytes":122826,"compileMs":5,"directMs":5,"scanMs":245,"verifyMs":20,"semantic5":{"count":0,"checks":2511},"semantic6":{"count":720,"checks":12096},"positive":2,"negative":5}.
Timing: coarse V8 single-run wall clock, no IO, peak RAM, energy, dependency, optimized solver comparison or general speedup. NEXT: independent verified checker only with identified executable/authorized path; otherwise investigate compact counting refutation without revisiting transport discovery. G0 OPEN, G1 LOCKED, NX-01 PARTIAL. Run node check_nx01_sparse_hints_q6_lrat.js [--export] for DIMACS/LRAT/source files.
*/
function run(){
 const q=6,B=6,I=n=>Array.from({length:n},(_,i)=>i),A=(v,m)=>{if(!v)throw Error(m)},J=JSON.stringify,now=()=>Date.now();
 const rows=I(q).map(a=>I(B).map(b=>a===b?(a+1)%q:0)),wire=r=>J({type:"finite-total-table/v1",inputA:q,inputB:B,output:q,rows:r});
 function build(s,w,independent=false){
  let o=JSON.parse(s);A(J(o)===s&&J(Object.keys(o))===J(["type","inputA","inputB","output","rows"])&&o.type==="finite-total-table/v1"&&o.inputA===q&&o.inputB===B&&o.output===q&&o.rows.length===q&&o.rows.every(r=>Array.isArray(r)&&r.length===B&&r.every(x=>Number.isInteger(x)&&x>=0&&x<q))&&[5,6].includes(w),"typed source");
  let ids=new Map(),n=0,C=[],index=new Map(),ev=[];for(let a of I(q))for(let b of I(B))for(let j of I(q))if(!ev.includes(o.rows[a][b]*q+j))ev.push(o.rows[a][b]*q+j);
  for(let v of I(q))for(let j of I(q))if(v!==j&&!ev.includes(v*q+j))ev.push(v*q+j);
  const id=(...k)=>{let key=k.join(":");if(!ids.has(key))ids.set(key,++n);return ids.get(key)},R=independent?1:id("R");
  const T=(a,i)=>independent?2+a*w+i:id("T",a,i),U=(i,b,j)=>independent?2+q*w+(i*B+b)*q+j:id("U",i,b,j),M=(a,i)=>independent?2+q*w+w*B*q+a*w+i:id("M",a,i),E=(v,j)=>independent?2+2*q*w+w*B*q+ev.indexOf(v*q+j):id("E",v,j);
  const add=(k,c)=>{C.push(c);index.set(k.join(":"),C.length)};
  for(let a of I(q))add(["A",a],I(w).map(i=>T(a,i)));
  for(let i of I(w))for(let b of I(B))add(["B",i,b],I(q).map(j=>U(i,b,j)));
  add(["R"],[R]);for(let a of I(q))for(let i of I(w))add(["M",a,i],[-R,-T(a,i),M(a,i)]);
  for(let a of I(q))for(let b of I(B))for(let i of I(w))for(let j of I(q))add(["C",a,b,i,j],[-M(a,i),-U(i,b,j),E(o.rows[a][b],j)]);
  for(let v of I(q))for(let j of I(q))if(v!==j)add(["E",v,j],[-E(v,j)]);
  return {C,n:independent?1+2*q*w+w*B*q+ev.length:n,T,U,R,M,E,h:(...k)=>index.get(k.join(":")),rows:o.rows};
 }
 const dim=e=>`p cnf ${e.n} ${e.C.length}\n`+e.C.map(c=>c.join(" ")+" 0\n").join("");
 function produce(e,w){
  let P=[],pair=new Map(),prefix=new Map(),add=(c,h)=>{P.push({c,h});return e.C.length+P.length};
  for(let a of I(q))for(let b=a+1;b<q;b++)for(let i of I(w)){
   let s=e.rows[a].findIndex((v,k)=>v!==e.rows[b][k]);A(s>=0,"distinct");let h=[e.h("R"),e.h("M",a,i),e.h("M",b,i)];
   for(let j of I(q)){let x=e.rows[a][s]!==j?a:b;h.push(e.h("E",e.rows[x][s],j),e.h("C",x,s,i,j))}
   h.push(e.h("B",i,s));pair.set(`${a}:${b}:${i}`,add([-e.T(a,i),-e.T(b,i)],h));
  }
  function visit(p){let a=p.length;if(a<w)for(let i of I(w))if(!p.includes(i))visit([...p,i]);let h=[];
   for(let i of I(w)){let b=p.indexOf(i);h.push(b>=0?pair.get(`${b}:${a}:${i}`):prefix.get([...p,i].join(":")))}
   h.push(e.h("A",a));prefix.set(p.join(":"),add(p.map((i,b)=>-e.T(b,i)),h))}
  visit([]);return P;
 }
 function scan(F,c){let t=new Set(c.map(x=>-x)),h=[];for(;;){let changed=false;for(let i=0;i<F.length;i++){let d=F[i];if(d.some(x=>t.has(x)))continue;let u=d.filter(x=>!t.has(-x));if(!u.length)return [...h,i+1];if(u.length===1){t.add(u[0]);h.push(i+1);changed=true}}A(changed,"scan failed")}}
 const lrat=(e,P)=>P.map(({c,h},i)=>[e.C.length+i+1,...c,0,...h,0].join(" ")+"\n").join("");
 function check(cnf,proof){try{
  let lines=cnf.trimEnd().split("\n"),header=lines.shift().split(" ");if(header.length!==4||header[0]!=="p"||header[1]!=="cnf")return false;
  let n=Number(header[2]),m=Number(header[3]);if(!Number.isSafeInteger(n)||n<1||lines.length!==m)return false;
  const parse=l=>{if(!/^-?\d+( -?\d+)*$/.test(l))throw Error("tokens");let a=l.split(" ").map(Number);if(a.some(x=>!Number.isSafeInteger(x)))throw Error("int");return a};
  let F=lines.map(l=>{let a=parse(l);if(a.pop()!==0||a.some(x=>!x||Math.abs(x)>n))throw Error("cnf");return a}),L=proof.trimEnd().split("\n");if(!proof.endsWith("\n"))return false;
  for(let k=0;k<L.length;k++){let a=parse(L[k]);if(a.shift()!==F.length+1||a.pop()!==0)return false;let z=a.indexOf(0);if(z<0)return false;
   let c=a.slice(0,z),h=a.slice(z+1);if(c.some(x=>Math.abs(x)>n)||new Set(c.map(Math.abs)).size!==c.length||!h.length||(!c.length&&k!==L.length-1))return false;
   let v=new Int8Array(n+1);for(let x of c)v[Math.abs(x)]=x>0?-1:1;
   for(let j=0;j<h.length;j++){let ix=h[j];if(ix<1||ix>F.length)return false;let free=0,last=0;for(let x of F[ix-1]){let val=v[Math.abs(x)]*Math.sign(x);if(val===1)return false;if(!val){free++;last=x}}
    if(j===h.length-1){if(free!==0)return false}else{if(free!==1)return false;v[Math.abs(last)]=Math.sign(last)}}
   F.push(c)}return F.at(-1).length===0
 }catch{return false}}
 function sat(e,w,groups){let bits=new Set([e.R]);for(let a of I(q)){let i=groups[a];bits.add(e.T(a,i));bits.add(e.M(a,i));for(let b of I(B)){let j=e.rows[a][b];bits.add(e.U(i,b,j));bits.add(e.E(j,j))}}for(let i of I(w))if(!groups.includes(i))for(let b of I(B))bits.add(e.U(i,b,0));return e.C.every(c=>c.some(x=>x>0?bits.has(x):!bits.has(-x)))}
 function semantic(w){let dp=new Map([[0,1]]),checks=0;for(let a of I(q)){let next=new Map();for(let [used,count] of dp)for(let s=1;s<(1<<w);s++){checks++;if(!(used&s))next.set(used|s,(next.get(used|s)||0)+count)}dp=next}return {count:[...dp.values()].reduce((a,b)=>a+b,0),checks}}
 let s=wire(rows),t=now(),e=build(s,5),cnf=dim(e);A(cnf===dim(build(s,5,true)),"canonical numbering");let compileMs=now()-t;
 t=now();let P=produce(e,5),p=lrat(e,P),directMs=now()-t;
 t=now();let F=e.C.slice(),old=P.map(({c})=>{let h=scan(F,c);F.push(c);return {c,h}}),op=lrat(e,old),scanMs=now()-t;
 t=now();A(check(cnf,p)&&check(cnf,op),"LRAT");let verifyMs=now()-t;
 let a=semantic(5),b=semantic(6);A(a.count===0&&b.count===720,"semantic");
 let ep=build(s,6);A(dim(ep)===dim(build(s,6,true))&&sat(ep,6,I(q)),"width six");
 let dup=rows.map(r=>r.slice());dup[5]=dup[4].slice();let sd=wire(dup),ed=build(sd,5);A(dim(ed)===dim(build(sd,5,true))&&sat(ed,5,[0,1,2,3,4,4]),"duplicate");
 const accept=(external,w,claimed,pr)=>dim(build(external,w,true))===claimed&&check(claimed,pr);
 let neg=[!accept(sd,5,cnf,p),!check(dim(ed),p),!check(cnf,p.split("\n").slice(0,-2).join("\n")+"\n"),!check(cnf,p.replace(/ 0 \d+ /," 0 0 ")),!accept(s,5,cnf.replace("\n2 3 4 5 6 0\n","\n3 2 4 5 6 0\n"),p)];
 A(neg.every(Boolean)&&P.length===401&&P.reduce((n,x)=>n+x.h.length,0)===3156,"counts");
 return {status:"FINITE_PASS",q,w:5,clauses:e.C.length,vars:e.n,steps:P.length,directHints:P.reduce((n,x)=>n+x.h.length,0),scanHints:old.reduce((n,x)=>n+x.h.length,0),cnfBytes:cnf.length,directBytes:p.length,scanBytes:op.length,compileMs,directMs,scanMs,verifyMs,semantic5:a,semantic6:b,positive:2,negative:neg.length,cnf,lrat:p,source:s};
}
const result=run();
if(process.argv.includes("--export")){const fs=require("node:fs");fs.writeFileSync("nx01-q6.cnf",result.cnf);fs.writeFileSync("nx01-q6.lrat",result.lrat);fs.writeFileSync("nx01-q6.source.json",result.source);}
const {cnf,lrat,...stats}=result;console.log(JSON.stringify(stats,null,2));
