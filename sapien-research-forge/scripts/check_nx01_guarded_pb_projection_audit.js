/*
NX-01/P3-G0 2026-12-08. Parent 613c84148403f5ff02ab7d7270721b60a1212287; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
New analytic result: exact existential projection of guarded PB relaxation, not an optimizer.
For a structurally legal selected-successor DAG, remove root unit; R(v) in postorder is 1 for terminal, exact feasibility of its private successful/erased label sets for local leaf, OR of selected children for split (empty OR=0). R is unique coordinatewise greatest feasible W projection. Proof: any satisfying W with W_v=1 forces a feasible leaf or a true selected child (terminal rows force 1); induction in postorder gives W<=R. Conversely W=R satisfies terminals and splits, each true leaf has private feasible bits and each false leaf uses zero bits (remaining budget nonnegative). Private bits disjoint between leaves. Adding root unit yields SAT iff R(root)=1, equivalently a path to a terminal or feasible leaf. Actual source truth <= R: a winning split has an affordable action with all legal outcomes winning; at a winning leaf follow anchor a, erase first t attempts separating y, then successful labels cover every opposite target (indistinguishable transcripts otherwise), including y, so at least t prior distinguishing labels were erased; disjointness and budget follow. This proves sound one-way source lift and exact relaxation semantics, not JS parser soundness. SAT is NOT source feasibility.
Unbounded gap: full cube (s,z_1,...,z_n), query s AND parity(z), unit costs, no losses. Worst-case optimum n+1: at s=1 odd parity every single coordinate flip changes target; all must be read on this path; all labels suffice. Budget 1 selected split includes s=0 terminal and one legal child per other label, yielding PB SAT. Infinite gap control X=[[0],[1],[1]], q=[0,0,1], one unit-cost label: opposite targets indistinguishable but selected singleton makes PB SAT. Local leaf gap: (a&b)|(c&d), budget 2, anchor bits 1100, feasible two-label certificate but no global strategy. These are relaxation limits, not unsound UNSAT inference.
Actual boundary defect: raw in-memory sparse q=[0,,] skips Array.every; JSON scope serializes it as [0,null]. Previous raw receipt receiver accepts a negative claim outside the declared domain, and PB binder accepts its leaf. Strict dense integer array adapter rejects before old functions; valid null-containing JSON was already invalid. Preserve pinned parent files; raw endpoints not approved for arbitrary in-memory JS arrays. Prototype adapter for JSON-like inputs, not hostile JS sandbox, not integrated into all callers. This is a type-boundary defect, not counterexample to theorem for valid inputs.
Primary context Koops et al CP 2025 https://doi.org/10.4230/LIPIcs.CP.2025.21 ; VeriPB grammar overview https://gitlab.com/MIAOresearch/software/VeriPB/blob/HEAD/proof_format_overview.md . No priority claim.
Actual independent audit: exact parent binder, separate OPB parser and Boolean SAT with safe integer interval propagation, separate set-based source game and local disjoint-set enumeration. Exhaustive 3-state 2-binary-label tables, 6 nonconstant targets, costs [1,2], loss 0..2, budget 0..3; five deterministic selected-slice policies, deduplicated, not exhaustive all slices. For each formula remove root unit, pin greatest W vector and solve, then separately refute each predicted false guard pinned true; solve actual root formula; compare actual source. Named controls separate. Finite audit not formally verified. No speed claim. V8 execution, Node loader not executed. No Lean/Coq/VeriPB/CakePB installed, DNS acquisition blocked; OMEGA-006 original and complete historical package not obtained; no actual Olivia/Corsa execution. Discovery, peak RAM, energy, dependencies and equal-assurance performance NOT MEASURED. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. NEXT integrate dense typed boundary into all external adapters without invalidating pinned provenance; external CakePB execution and formal source lift; freeze new local optimizations. No merge.
Run with Node from pinned parents: node check_nx01_guarded_pb_projection_audit.js.
Actual V8 output:
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "panel": {
    "contracts": 4608,
    "slices": 17696,
    "sourceWinningSlices": 2152,
    "pbSatSlices": 7264,
    "falsePositiveSlices": 5112,
    "guardPins": 37992,
    "falseGuardRefutations": 21440,
    "pbRows": 117808,
    "pbVariables": 68392,
    "localAssignments": 57048,
    "dpllCalls": 66712,
    "sourceStates": 15608
  },
  "total": {
    "contracts": 4608,
    "slices": 17701,
    "sourceWinningSlices": 2152,
    "pbSatSlices": 7269,
    "falsePositiveSlices": 5117,
    "guardPins": 38007,
    "falseGuardRefutations": 21445,
    "pbRows": 117896,
    "pbVariables": 68441,
    "localAssignments": 57152,
    "dpllCalls": 66727,
    "sourceStates": 15732
  },
  "gap": [
    {
      "n": 1,
      "opt": 2,
      "source": false,
      "pbSat": true,
      "guards": 3,
      "variables": 3,
      "rows": 4
    },
    {
      "n": 2,
      "opt": 3,
      "source": false,
      "pbSat": true,
      "guards": 4,
      "variables": 12,
      "rows": 19
    },
    {
      "n": 3,
      "opt": 4,
      "source": false,
      "pbSat": true,
      "guards": 5,
      "variables": 23,
      "rows": 39
    }
  ],
  "infinite": {
    "source": false,
    "pbSat": true,
    "guards": 2,
    "variables": 2,
    "rows": 3
  },
  "leafGap": {
    "source": false,
    "pbSat": true,
    "guards": 1,
    "variables": 9,
    "rows": 23
  },
  "rawBoundary": {
    "rawReceipt": true,
    "rawBinder": true,
    "strictRejectsBoth": true,
    "malformedRejected": 8,
    "denseControl": true
  },
  "elapsedMs": 2080
}
*/
function audit(src){
 const start=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((x,y)=>x+y,0),mask=a=>sum(a.map(i=>2**i)),bits=(m,n)=>seq(n).filter(i=>m&2**i);
 function get(s,k){let i=s.indexOf("for(let m=0;m<256;m++)");A(i>0,"parent layout");return Function(s.slice(0,i)+"return {"+k+"};\n}\nreturn research();")()}
 const P=get(src[0],"bind,scope,compile,check,receive"),R=get(src[1],"receive,producer");
 const S={contracts:0,slices:0,sourceWinningSlices:0,pbSatSlices:0,falsePositiveSlices:0,guardPins:0,falseGuardRefutations:0,pbRows:0,pbVariables:0,localAssignments:0,dpllCalls:0,sourceStates:0};let seen=new Set();
 // Independent set-based exact source game.
 function source(X,q,c,t,b){let memo=new Map();function w(B,J,e,k){let id=JSON.stringify([B,J,e,k]);if(memo.has(id))return memo.get(id);S.sourceStates++;let r=B.every(z=>q[z]===q[B[0]]);if(!r)for(let i of J){if(c[i]>k)continue;let K=J.filter(j=>j!==i),parts=[...new Set(B.map(z=>X[z][i]))].map(v=>B.filter(z=>X[z][i]===v));if(parts.every(C=>w(C,K,e,k-c[i]))&&(!e||w(B,K,e-1,k-c[i]))){r=true;break}}memo.set(id,r);return r}return w(seq(q.length),seq(c.length),t,b)}
 function slice(X,q,c,t,b,mode){let nodes=[],done=new Set();function go(B,J,e,k){let s=[mask(B),mask(J),e],id=s.join(",");if(done.has(id))return;let r;if(B.every(z=>q[z]===q[B[0]]))r=["term"];else if(mode===0||(mode>=3&&(B.length+J.length+e+mode)%3===0)){let a=B[mode%B.length],O=B.filter(z=>q[z]!==q[a]);r=["leaf",a,O[(mode+e)%O.length]]}else{let picks=[];for(let i of J){if(c[i]>k)continue;let K=J.filter(j=>j!==i),parts=[...new Set(B.map(z=>X[z][i]))].map(v=>[B.filter(z=>X[z][i]===v),e]);if(e)parts.push([B,e-1]);let [C,f]=parts[(mode+i+B.length+e)%parts.length];go(C,K,f,k-c[i]);picks.push([i,f===e?mask(C):0])}r=["split",picks]}done.add(id);nodes.push([...s,r])}go(seq(q.length),seq(c.length),t,b);return {scope:P.scope(X,q,c,t,b),nodes}}
 // Exact local feasibility without using PB or parent's arithmetic checker.
 function leaf(X,q,c,B,J,e,k,a,y){let D=z=>J.filter(i=>X[a][i]!==X[z][i]),O=B.filter(z=>q[z]!==q[a]),H=D(y);for(let m=0;m<3**J.length;m++){S.localAssignments++;let x=m,p=[],f=[];for(let i of J){let d=x%3;x=Math.floor(x/3);if(d===1)p.push(i);if(d===2)f.push(i)}if(sum([...p,...f].map(i=>c[i]))<=k&&O.every(z=>D(z).some(i=>p.includes(i)))&&H.filter(i=>f.includes(i)).length>=e)return true}return false}
 // Separate parser and exact Boolean branch-and-propagate SAT for the emitted OPB.
 // All arithmetic in this bounded audit is exact safe integer arithmetic.
 function parse(s){let l=s.trimEnd().split("\n"),h=l.shift().match(/^\* #variable= (\d+) #constraint= (\d+)$/);A(h&&+h[2]===l.length,"header");let V=+h[1],rows=l.map(line=>{let [a,b]=line.split(">="),z=a.trim().split(/\s+/),k=Number(b.trim().replace(/;$/,"").trim()),r=[];A(z.length%2===0&&Number.isSafeInteger(k),"row");for(let i=0;i<z.length;i+=2){let w=Number(z[i]),j=Number(z[i+1].slice(1));A(Number.isSafeInteger(w)&&w&&Number.isInteger(j)&&j>=1&&j<=V,"literal");r.push([j,w])}A(new Set(r.map(x=>x[0])).size===r.length&&Number.isSafeInteger(sum(r.map(x=>Math.abs(x[1])))+Math.abs(k)),"safe interval");return [r,k]});return {V,rows}}
 function sat(V,rows,pins=[]){let a=Array(V+1).fill(-1);for(let [i,v] of pins){if(a[i]!==-1&&a[i]!==v)return false;a[i]=v}
  function rec(a){S.dpllCalls++;let change=true;while(change){change=false;for(let [r,k] of rows){let hi=sum(r.map(([i,w])=>a[i]===-1?Math.max(0,w):a[i]*w));if(hi<k)return false;for(let [i,w] of r)if(a[i]===-1&&hi-Math.abs(w)<k){a[i]=w>0?1:0;change=true}}}
   let i=0;for(let [r,k] of rows){let lo=sum(r.map(([j,w])=>a[j]===-1?Math.min(0,w):a[j]*w));if(lo<k){i=r.find(([j])=>a[j]===-1)?.[0]||0;if(i)break;return false}}if(!i)return true;let next=a.slice();next[i]=0;if(rec(next))return true;a[i]=1;return rec(a)}return rec(a)}
 function check(X,q,c,t,b,p,truth){let id=new Map(),v=[];for(let [B,U,e,r] of p.nodes){let J=bits(U,c.length),Z=bits(B,q.length),k=b-sum(c)+sum(J.map(i=>c[i])),ok;if(r[0]==="term")ok=true;else if(r[0]==="leaf")ok=leaf(X,q,c,Z,J,e,k,r[1],r[2]);else ok=r[1].some(([i,m])=>v[id.get([m||B,U-2**i,m?e:e-1].join(","))]);id.set([B,U,e].join(","),v.length);v.push(!!ok)}
  let f=P.bind(X,q,c,t,b,p);A(f,"legal slice");let {V,rows}=parse(f.opb),d=v.length,last=rows.at(-1);A(last[1]===1&&last[0].length===1&&last[0][0][0]===d&&last[0][0][1]===1,"root");let base=rows.slice(0,-1);A(sat(V,base,v.map((x,i)=>[i+1,+x])),"max vector");S.guardPins+=d;for(let i=0;i<d;i++)if(!v[i]){A(!sat(V,base,[[i+1,1]]),"false guard feasible");S.falseGuardRefutations++}let actual=sat(V,rows);A(actual===v.at(-1)&&(!truth||actual),"source lift");S.slices++;S.pbRows+=rows.length;S.pbVariables+=V;S.sourceWinningSlices+=+truth;S.pbSatSlices+=+actual;S.falsePositiveSlices+=+(!truth&&actual);return {source:truth,pbSat:actual,guards:d,variables:V,rows:rows.length}}
 for(let m=0;m<64;m++){let X=seq(3).map(j=>[(m>>(2*j))&1,(m>>(2*j+1))&1]),c=[1,2];for(let qm=1;qm<7;qm++){let q=seq(3).map(j=>(qm>>j)&1);for(let t=0;t<=2;t++)for(let b=0;b<=3;b++){S.contracts++;let truth=source(X,q,c,t,b);for(let mode=0;mode<5;mode++){let p=slice(X,q,c,t,b,mode),k=JSON.stringify(p);if(seen.has(k))continue;seen.add(k);check(X,q,c,t,b,p,truth)}}}}
 const panel={...S},gap=[];
 for(let n=1;n<=3;n++){let X=seq(2**(n+1)).map(j=>seq(n+1).map(i=>(j>>i)&1)),q=X.map(([s,...a])=>s*(sum(a)%2)),c=seq(n+1).map(()=>1),nodes=[],picks=[];for(let i=0;i<=n;i++){let B=seq(q.length).filter(j=>X[j][i]===0),J=seq(c.length).filter(j=>j!==i),r=B.every(j=>q[j]===q[B[0]])?["term"]:["leaf",B[0],B.find(j=>q[j]!==q[B[0]])];nodes.push([mask(B),mask(J),0,r]);picks.push([i,mask(B)])}nodes.push([mask(seq(q.length)),mask(seq(c.length)),0,["split",picks]]);let opt=seq(n+2).find(b=>source(X,q,c,0,b));A(opt===n+1,"gap");gap.push({n,opt,...check(X,q,c,0,1,{scope:P.scope(X,q,c,0,1),nodes},false)})}
 let X=[[0],[1],[1]],q=[0,0,1],c=[1],p={scope:P.scope(X,q,c,0,1),nodes:[[1,0,0,["term"]],[7,1,0,["split",[[0,1]]]]]},infinite=check(X,q,c,0,1,p,source(X,q,c,0,1));A(!infinite.source&&infinite.pbSat,"infinite");
 X=seq(16).map(j=>seq(4).map(i=>(j>>i)&1));q=X.map(([a,b,c,d])=>(a&b)|(c&d));c=[1,1,1,1];p={scope:P.scope(X,q,c,0,2),nodes:[[65535,15,0,["leaf",3,0]]]};let leafGap=check(X,q,c,0,2,p,source(X,q,c,0,2));A(!leafGap.source&&leafGap.pbSat,"leaf");
 // Actual malformed raw JS interface; strict dense-array adapter for JSON-like inputs.
 const dense=(a,n)=>Array.isArray(a)&&a.length===n&&seq(n).every(i=>Object.prototype.hasOwnProperty.call(a,i)&&Number.isSafeInteger(a[i]));
 function typed(X,q,c,t,b){return Array.isArray(q)&&q.length>=1&&q.length<=16&&dense(q,q.length)&&Array.isArray(c)&&c.length>=1&&c.length<=10&&dense(c,c.length)&&c.every(i=>i>=1&&i<=1000000)&&Array.isArray(X)&&X.length===q.length&&seq(X.length).every(i=>Object.prototype.hasOwnProperty.call(X,i)&&dense(X[i],c.length))&&Number.isInteger(t)&&t>=0&&t<=c.length&&Number.isInteger(b)&&b>=0&&b<=sum(c)}
 const receive=(X,q,c,t,b,p)=>typed(X,q,c,t,b)&&R.receive(X,q,c,t,b,p),bind=(X,q,c,t,b,p)=>typed(X,q,c,t,b)?P.bind(X,q,c,t,b,p):null;
 let sq=[0,,],sx=[[0],[0]],sc=[1],sp={scope:JSON.stringify([sx,sq,sc,0,0]),truth:false,nodes:[[[3,1,0],["dead",0,1]]]},bp={scope:P.scope(sx,sq,sc,0,0),nodes:[[3,1,0,["leaf",0,1]]]};
 let rawReceipt=R.receive(sx,sq,sc,0,0,sp),rawBinder=!!P.bind(sx,sq,sc,0,0,bp);
 A(rawReceipt&&rawBinder&&!receive(sx,sq,sc,0,0,sp)&&!bind(sx,sq,sc,0,0,bp),"sparse boundary");
 let gq=[0,1],good=R.producer(sx,gq,sc,0,0).packet;A(receive(sx,gq,sc,0,0,good),"dense control");
 let bad=[[sx,sq,sc,0,0],[[[0],Array(1)],gq,sc,0,0],[Array(2),gq,sc,0,0],[sx,gq,Array(1),0,0],[sx,[0,null],sc,0,0],[sx,gq,[NaN],0,0],[sx,gq,[1],-1,0],[sx,gq,[1],0,2]];for(let a of bad)A(!typed(...a),"malformed");
 return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",panel,total:S,gap,infinite,leafGap,rawBoundary:{rawReceipt,rawBinder,strictRejectsBoth:true,malformedRejected:bad.length,denseControl:true},elapsedMs:Date.now()-start}
}
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const names=["check_nx01_guarded_pb_composition.js","check_nx01_oracle_free_budget_refinement.js"],hashes=["294d3427c443a75b6404675367dd08b1bdfa9996","115b65c8119e1960fd28a729684f76375d87f0da"];
const src=names.map((n,i)=>{const b=fs.readFileSync(path.join(__dirname,n));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==hashes[i])throw Error("pinned parent");return b.toString("utf8")});
console.log(JSON.stringify(audit(src),null,2));
