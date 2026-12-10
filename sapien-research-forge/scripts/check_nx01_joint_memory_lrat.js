/*
NX-01 P3/G0, 2026-12-10. Parent 5cf8f23fd4b27c4c7a0624fef1156045c807f791; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft #27.
Analytic proof candidate: for explicit nonempty partial Boolean-output three-read table (a,b,c,q), fixed read order, positive budgets k,l, no erasures, deterministic zero-error, define nonempty membership sets E_a subset [k], T_ib subset [l], and binary D_jc. Impose (E_ai AND T_ibj) => (D_jc=q) for ALL source rows and ALL i,j. Every deterministic machine gives singleton sets. Conversely choose least member of each nonempty block, retain D; every row holds under these choices. Thus at-most-one clauses are redundant. Vars Ak+kBl+lC; clauses A+kB+Rkl, saving A*binom(k,2)+kB*binom(l,2) compared with pairwise onehot, where A,B,C alphabet sizes and R row count. Exact joint feasibility, not independent cuts; UNSAT lower bound only for stated pair. Generalization to more reads via all path implications may be exponential; no P=NP claim. Full recovery only if q encodes identity. This is a scoped independent derivation, not priority: Abel/Reineke MeMin ICCAD 2015 https://embedded.cs.uni-saarland.de/MeMin.php; Cruz-Filipe et al LRAT 2017 doi:10.1007/978-3-319-63046-5_14.
Prototype fixed binary alphabets, k,l in {1,2}, source-bound deterministic DIMACS reconstruction and positive-hint LRAT subset (RUP only); receiver adapted from archive check_nx01_omega006_coloring_lrat.js, not production integration. SAT checked by raw row execution, UNSAT checked by separate wire parser. 256 complete tables and 256 unique partial tables, repeat parent universe not new dataset. Same DPLL algorithm and checker assurance for both variants, not optimized CDCL baseline. Timing coarse single V8 run; no formal verifier, no live agents, original OMEGA-006 provenance UNKNOWN; G0 OPEN/G1 LOCKED; NX-01 PARTIAL. Energy, peak RAM, dependency audit, held-out data, external LRAT replay NOT MEASURED. First larger trial timed out without output; no results attributed to it. NEXT: multi-stage reachability-membership encoding with linear depth instead of explicit path expansion, then independent proof replay. No merge.
*/
function experiment(){
const assert=(x)=>{if(!x)throw Error("check failed")},R=n=>Array.from({length:n},(_,i)=>i);
function encode(rows,k,l,amo){
 const F=[],A=R(2).map(a=>R(k).map(i=>1+a*k+i)),T=R(2*k).map(b=>R(l).map(j=>1+2*k+b*l+j)),D=R(2*l).map(x=>1+2*k+2*k*l+x);
 for(const g of [...A,...T]){F.push(g);if(amo)for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)F.push([-g[i],-g[j]])}
 for(const [a,b,c,q] of rows)for(let i=0;i<k;i++)for(let j=0;j<l;j++)F.push([-A[a][i],-T[2*i+b][j],q?D[2*j+c]:-D[2*j+c]]);
 return {F,A,T,D,n:2*k+2*k*l+2*l};
}
const wire=(f,n)=>`p cnf ${n} ${f.length}\n`+f.map(c=>c.concat(0).join(" ")).join("\n")+"\n";
function expected(rows,k,l,amo){
 let s=[],p=2*k,t=2*k*l;
 for(const [count,w,start] of [[2,k,1],[2*k,l,p+1]])for(let g=0;g<count;g++){let x=start+g*w;s.push(R(w).map(i=>x+i).concat(0).join(" "));if(amo)for(let i=x;i<x+w;i++)for(let j=i+1;j<x+w;j++)s.push(`${-i} ${-j} 0`)}
 for(let h=0;h<rows.length;h++){const [a,b,c,q]=rows[h];for(let i=0;i<k;i++)for(let j=0;j<l;j++)s.push(`${-(1+a*k+i)} ${-(1+p+(2*i+b)*l+j)} ${(q?1:-1)*(1+p+t+2*j+c)} 0`)}
 return `p cnf ${p+t+2*l} ${s.length}\n${s.join("\n")}\n`;
}
function solve(rows,k,l,amo){
 let {F,A,T,D,n}=encode(rows,k,l,amo),cnf=wire(F,n),lines=[],nodes=0;
 function up(p){let v=new Int8Array(n+1),h=[];for(const x of p)v[Math.abs(x)]=Math.sign(x);let ch=true;
 while(ch){ch=false;for(let i=0;i<F.length;i++){let o=0,last=0,sat=false;for(const x of F[i]){let z=v[Math.abs(x)]*Math.sign(x);if(z===1){sat=true;break}if(!z){o++;last=x}}if(sat)continue;
 if(!o){h.push(i+1);return {v,h,bad:true}}if(o===1){v[Math.abs(last)]=Math.sign(last);h.push(i+1);ch=true}}}return {v,h,bad:false}}
 function add(p,h){let c=p.map(x=>-x);F.push(c);lines.push([F.length,...c,0,...h,0].join(" "))}
 function go(p){nodes++;let {v,h,bad}=up(p);if(bad){add(p,h);return null}let x=0;for(const c of F){if(c.some(z=>v[Math.abs(z)]*Math.sign(z)===1))continue;let a=c.find(z=>!v[Math.abs(z)]);if(a!==undefined){x=Math.abs(a);break}}if(!x)return v;
 let a=go([...p,x]);if(a)return a;a=go([...p,-x]);if(a)return a;let u=up(p);assert(u.bad);add(p,u.h);return null}
 let v=go([]);return v?{sat:true,cnf,E:A.map(g=>g.findIndex(x=>v[x]===1)),T:T.map(g=>g.findIndex(x=>v[x]===1)),D:D.map(x=>v[x]===1?1:0),nodes}:{sat:false,cnf,proof:lines.join("\n")+"\n",lines:lines.length,nodes};
}
function upper(rows,k,l,p){return p.sat&&p.E.length===2&&p.T.length===2*k&&p.D.length===2*l&&p.E.every(x=>Number.isInteger(x)&&x>=0&&x<k)&&p.T.every(x=>Number.isInteger(x)&&x>=0&&x<l)&&p.D.every(x=>x===0||x===1)&&rows.every(([a,b,c,q])=>p.D[2*p.T[2*p.E[a]+b]+c]===q)}
function lower(rows,k,l,amo,p){
 if(p.sat||p.cnf!==expected(rows,k,l,amo)||typeof p.proof!=="string"||!p.proof.endsWith("\n"))return false;
 const L=p.cnf.trimEnd().split("\n"),n=+L.shift().split(" ")[2],D=new Map(),parse=s=>/^-?\d+( -?\d+)*$/.test(s)?s.split(" ").map(Number):null;
 for(let i=0;i<L.length;i++){let c=parse(L[i]);if(!c||c.pop()!==0)return false;D.set(i+1,c)}let empty=false;
 for(const s of p.proof.slice(0,-1).split("\n")){let z=parse(s);if(empty||!z||z.length<4||!z.every(Number.isSafeInteger)||z.shift()!==D.size+1||z.pop()!==0)return false;let i=z.indexOf(0);if(i<0)return false;
 const c=z.slice(0,i),h=z.slice(i+1);if(!h.length||new Set(c).size!==c.length||c.some(x=>!x||Math.abs(x)>n||c.includes(-x)))return false;
 const v=new Map(c.map(x=>[Math.abs(x),x<0]));let bad=false;
 for(let i=0;i<h.length;i++){let b=D.get(h[i]);if(!b||bad)return false;let o=[];for(const x of b){let w=v.get(Math.abs(x));if(w===undefined)o.push(x);else if(w===(x>0))return false}if(!o.length){if(i!==h.length-1)return false;bad=true}else if(o.length===1)v.set(Math.abs(o[0]),o[0]>0);else return false}
 if(!bad)return false;D.set(D.size+1,c);empty=!c.length;
 }return empty;
}
function oracle(rows,k,l){for(let a=0;a<k*k;a++){let E=[a%k,Math.floor(a/k)];for(let t=0;t<l**(2*k);t++){let z=t,T=R(2*k).map(()=>{let x=z%l;z=Math.floor(z/l);return x}),D=new Map(),ok=true;for(const [a,b,c,q] of rows){let p=2*T[2*E[a]+b]+c;if(D.has(p)&&D.get(p)!==q){ok=false;break}D.set(p,q)}if(ok)return true}}return false}
const S=()=>({clauses:0,cnfBytes:0,proofBytes:0,proofLines:0,nodes:0,solveMs:0,checkMs:0}),stats={tables:0,contracts:0,sat:0,unsat:0,proofChecks:0,upperChecks:0,mutants:0,relaxed:S(),onehot:S()},begin=Date.now();
let masks=new Set();for(let j=0;j<256;j++){let m=0;for(let i=0;i<8;i++)m+=(1+((j>>i)&1))*3**i;masks.add(m)}for(let j=1;masks.size<512;j++)masks.add(1+(j*7919)%6560);
for(const m of masks){let z=m,rows=[];for(let j=0;j<8;j++){let x=z%3;z=Math.floor(z/3);if(x)rows.push([j>>2,(j>>1)&1,j&1,x-1])}stats.tables++;
 for(const [k,l] of [[1,1],[1,2],[2,1],[2,2]]){let ans=oracle(rows,k,l);stats.contracts++;stats[ans?"sat":"unsat"]++;
 for(const amo of [false,true]){let s=amo?stats.onehot:stats.relaxed,t=Date.now(),p=solve(rows,k,l,amo);s.solveMs+=Date.now()-t;assert(p.sat===ans);t=Date.now();assert(ans?upper(rows,k,l,p):lower(rows,k,l,amo,p));s.checkMs+=Date.now()-t;s.clauses+=+p.cnf.split("\n")[0].split(" ")[3];s.cnfBytes+=p.cnf.length;s.nodes+=p.nodes;s.proofBytes+=p.proof?.length||0;s.proofLines+=p.lines||0;
 if(ans){stats.upperChecks++;let D=p.D.slice(),[a,b,c,q]=rows[0];D[2*p.T[2*p.E[a]+b]+c]=1-q;assert(!upper(rows,k,l,{...p,D}));stats.mutants++}else{stats.proofChecks++;let h=p.proof.trimEnd().split("\n"),r=rows.map(x=>x.slice());r[0][3]^=1;assert(!lower(r,k,l,amo,p));assert(!lower(rows,k,l,amo,{...p,proof:h.slice(0,-1).join("\n")+"\n"}));let a=h[0].split(" ");a[a.length-2]="999999999";h[0]=a.join(" ");assert(!lower(rows,k,l,amo,{...p,proof:h.join("\n")+"\n"}));stats.mutants+=3}
 }
 }}
return {stats,totalMs:Date.now()-begin};
}
console.log(JSON.stringify(experiment(),null,2));
/* Recorded V8 execution:
{
  "stats": {
    "tables": 512,
    "contracts": 2048,
    "sat": 499,
    "unsat": 1549,
    "proofChecks": 3098,
    "upperChecks": 998,
    "mutants": 10292,
    "relaxed": {
      "clauses": 40669,
      "cnfBytes": 419882,
      "proofBytes": 253896,
      "proofLines": 8763,
      "nodes": 11474,
      "solveMs": 293,
      "checkMs": 112
    },
    "onehot": {
      "clauses": 45789,
      "cnfBytes": 462381,
      "proofBytes": 274163,
      "proofLines": 8763,
      "nodes": 11331,
      "solveMs": 309,
      "checkMs": 115
    }
  },
  "totalMs": 1250
}
*/
