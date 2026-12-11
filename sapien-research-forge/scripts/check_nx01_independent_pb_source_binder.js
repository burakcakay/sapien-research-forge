/* NX-01/P3-G0 independent PB source binder and premise-order transport. 2026-12-08.
Parent 39dcae3eb78a776d16d9a69ba39b9f9d548dc5ca; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Delta: prior PB endpoint reconstructs exact ordered OPB via original binder. This independent typed receiver uses an independently written set/partition traversal and multiset comparison, not the original binder, then checks the EXACT received ordered OPB with the pinned bounded arithmetic checker. This permits premise permutation only with a valid proof for the received order. It does not interpret SAT as strategy. The checker itself remains a local restricted PB checker, not external CakePB. Source-slice rule is as in parent, not a new discovery priority claim.
Analytic proof: for each valid source state a terminal W=1 is necessary; a nonterminal split contains exactly one legal outcome for each affordable action, so winning implies at least one selected child winning. For each leaf, follow a winning strategy at the anchor, erasing the first t target-separating attempts: successful labels separate all opposite targets; the selected target requires t erased labels, and cost/disjointness follow from one-shot paid semantics. Set inactive private bits zero. Thus any winning strategy induces a satisfying valuation of the canonical row multiset. Independent binder reconstructs all these rows with fixed variable layout and exact multiplicity, checks reachability and topological child references. Permutation preserves conjunction, not proof IDs. For a permutation pi of input rows, map each input reference i to pi(i), retaining derived references and scalar operands. By induction each arithmetic derived row is unchanged; so valid refutation stays valid. Verify against actual received order, not reordered canonical copy. An unremapped proof can still be valid, so no unconditional rejection claim.
Scope: same explicit finite deterministic nondestructive one-shot observations, positive integer paid costs and visible adversarial losses; bounded canonical JSON text only. No cryptographic authentication or hostile same-realm JS assurance. Independent binder is a prototype, old callers not migrated; exact row token syntax only, not general OPB parser. Binder cost proportional to explicit graph and local source-row/partition enumeration plus row text storage; arithmetic separately metered by pinned checker. No formal checker installed, github.com DNS failed in container. Original OMEGA-006 and full historical package unavailable, no Olivia/Corsa execution. Main unchanged; G0 OPEN/G1 LOCKED/NX-01 PARTIAL. No merge. No general acceleration or priority claim. Primary context https://doi.org/10.1016/j.cosrev.2010.09.009 and https://veripb.org/ (2026 documentation and external verified backend). NEXT external CakePB and formal source lift, migrate production call sites only after review.
Actual execution: V8 with pinned fetched sources. Positive cases use existing constructive lift, negatives use prior producer as fixture, not as independent binder. Costs single panel not benchmark. Peak RAM, energy, discovery, dependency security and equal-assurance end-to-end performance NOT MEASURED.
*/
function bindIndependent(m,w) {
 try {
  const need=x=>{if(!x)throw Error("invalid")}, int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b, tuple=(x,n)=>Array.isArray(x)&&x.length===n;
  const parse=(s,max)=>{need(typeof s==="string"&&s.length<=max);let a=JSON.parse(s);need(JSON.stringify(a)===s);return a};
  const model=parse(m,16000),p=parse(w,2000000);need(tuple(model,6)&&model[0]==="NX01/model-wire/1"&&tuple(p,5)&&p[0]==="NX01/pb-wire/1");
  const [,X,q,c,t,b]=model,N=q?.length,n=c?.length;
  need(Array.isArray(q)&&int(N,1,16)&&q.every(Number.isSafeInteger)&&Array.isArray(c)&&int(n,1,10)&&c.every(x=>int(x,1,1000000))&&tuple(X,N)&&X.every(r=>tuple(r,n)&&r.every(Number.isSafeInteger)));
  const C=c.reduce((a,x)=>a+x,0);need(int(t,0,n)&&int(b,0,C));
  need(p[1]===JSON.stringify(["NX01/guarded-pb/v1",X,q,c,t,b])&&Array.isArray(p[2])&&int(p[2].length,1,2048)&&typeof p[3]==="string"&&typeof p[4]==="string");
  const nodes=p[2],all=(n)=>Array.from({length:n},(_,i)=>i),decode=(mask,n)=>all(n).filter(i=>Math.floor(mask/2**i)%2),mask=a=>a.reduce((s,i)=>s+2**i,0),key=(B,U,e)=>JSON.stringify([B,U,e]);
  const F=2**n-1,A=2**N-1,M=new Map(),edges=[],expected=new Map();let V=nodes.length;
  function add(terms,rhs){let co=new Map();for(let [i,x] of terms)co.set(i,(co.get(i)||0n)+BigInt(x));let row=[...co].filter(x=>x[1]!==0n).sort((a,b)=>a[0]-b[0]);need(row.length>0);let s=row.map(([i,x])=>`${x>0n?"+":""}${x} x${i}`).join(" ")+` >= ${rhs} ;`;expected.set(s,(expected.get(s)||0)+1)}
  for(let k=0;k<nodes.length;k++){
   let x=nodes[k],v=k+1;need(tuple(x,4));let [B,U,e,r]=x;need(int(B,1,A)&&int(U,0,F)&&int(e,0,t)&&Array.isArray(r)&&!M.has(key(B,U,e)));
   let J=decode(U,n),Z=decode(B,N),left=b-C+J.reduce((s,i)=>s+c[i],0),terminal=Z.every(i=>q[i]===q[Z[0]]);need(left>=0);let kids=[];
   if(terminal){need(tuple(r,1)&&r[0]==="term");add([[v,1]],1)}
   else if(r[0]==="split"){
    need(tuple(r,2)&&Array.isArray(r[1]));let affordable=J.filter(i=>c[i]<=left);
    need(r[1].length===affordable.length);
    const chosen=new Map();
    for(let a of r[1]){need(tuple(a,2)&&affordable.includes(a[0])&&!chosen.has(a[0])&&int(a[1],0,A));chosen.set(a[0],a[1])}
    for(let i of affordable){let B2=chosen.get(i),U2=U-2**i,e2=e;if(B2===0){need(e>0);B2=B;e2--}else{need(Z.some(j=>mask(Z.filter(h=>X[h][i]===X[j][i]))===B2))}
     let child=M.get(key(B2,U2,e2));need(child!==undefined);kids.push(child)}
    add([[v,-1],...kids.map(i=>[i,1])],0)
   }else{
    need(tuple(r,3)&&r[0]==="leaf"&&Z.includes(r[1])&&Z.includes(r[2])&&q[r[1]]!==q[r[2]]);
    const [,a,y]=r,P=new Map(),E=new Map();
    for(let i of J){P.set(i,++V);E.set(i,++V)}
    for(let z of Z.filter(z=>q[z]!==q[a]))add([[v,-1],...J.filter(i=>X[a][i]!==X[z][i]).map(i=>[P.get(i),1])],0);
    if(e)add([[v,-e],...J.filter(i=>X[a][i]!==X[y][i]).map(i=>[E.get(i),1])],0);
    for(let i of J){add([[P.get(i),-1],[E.get(i),-1]],-1);add([[P.get(i),1]],0);add([[E.get(i),1]],0)}
    if(J.length)add(J.flatMap(i=>[[P.get(i),-c[i]],[E.get(i),-c[i]]]),-left)
   }
   M.set(key(B,U,e),v);edges.push(kids)
  }
  const root=M.get(key(A,F,t));need(root===nodes.length);
  const seen=new Set([root]),todo=[root];while(todo.length){for(let x of edges[todo.pop()-1])if(!seen.has(x)){seen.add(x);todo.push(x)}}need(seen.size===nodes.length);
  add([[root,1]],1);
  const rows=p[3].trimEnd().split("\n"),h=rows.shift();need(h===`* #variable= ${V} #constraint= ${rows.length}`);
  for(let row of rows){let count=expected.get(row);need(count>0);if(count===1)expected.delete(row);else expected.set(row,count-1)}
  need(expected.size===0);
  return {opb:p[3],pbp:p[4],rows:rows.length,variables:V}
 }catch{return null}
}
function reversePremises(opb,pbp){
 let rows=opb.trimEnd().split("\n"),header=rows.shift(),m=rows.length,ls=pbp.trimEnd().split("\n");
 // Identify row references by the stack grammar, not by the numeric token alone.
 for(let j=2;j<ls.length-3;j++){
  const ts=ls[j].slice(4,-2).split(" "),st=[],refs=new Set();
  const mark=i=>{if(i!==null)refs.add(i)};
  for(let i=0;i<ts.length;i++){if(/^\d+$/.test(ts[i])){st.push(i);continue}
   let b=st.pop(),a=st.pop();mark(a);if(ts[i]==="+")mark(b);st.push(null)}
  mark(st[0]);for(let i of refs){let id=Number(ts[i]);if(id<=m)ts[i]=String(m+1-id)}
  ls[j]="pol "+ts.join(" ")+" ;"
 }
 return [header+"\n"+rows.reverse().join("\n")+"\n",ls.join("\n")+"\n"]
}
function run(src){
 const A=(x,m)=>{if(!x)throw Error(m)}, T=Function("module",src[0]+"\nreturn make;")(undefined)(src.slice(1,3)),bounded=Function("module",src[3]+"\nreturn checkBounded;")(undefined),L=Function("module",src[4]+"\nreturn makeLift;")(undefined)(src.slice(0,3));
 const recv=(m,w)=>{let p=bindIndependent(m,w);return p&&bounded(p.opb,p.pbp)?"INFEASIBLE_CHECKED":"NO_JUDGMENT"};
 let S={contracts:0,positive:0,negative:0,negativeAccepted:0,positiveBound:0,positiveAssignments:0,rows:0,permutedAccepted:0,legacyPermutationRejected:0,unremappedRejected:0,unremappedAccepted:0,mutations:0,bindMs:0,arithmeticMs:0},begin=Date.now();
 const pack=(p)=>T.pw(p),N="NO_JUDGMENT";
 for(let k=0;k<64;k++)for(let qm=1;qm<7;qm++)for(let t=0;t<=2;t++)for(let b=0;b<=5;b++){
  const a=[Array.from({length:3},(_,i)=>[(k>>(2*i))&1,(k>>(2*i+1))&1]),Array.from({length:3},(_,i)=>(qm>>i)&1),[2,3],t,b],m=T.mw(a),truth=T.R.reference(...a).truth,o=T.P.oracle(...a.slice(0,4));S.contracts++;S[truth?"positive":"negative"]++;
  let z=T.P.slice(...a,o,true,truth),f=T.P.bind(...a,z.packet);A(f,"fixture");z.packet.opb=f.opb;z.packet.pbp=truth?"":T.P.compile(f,z.wit,a[2]);let w=pack(z.packet),s=Date.now(),ind=bindIndependent(m,w);S.bindMs+=Date.now()-s;A(ind,"independent binder rejects old legal "+w);S.rows+=ind.rows;
  if(truth){S.positiveBound++;let r=L.lift(m,T.rw(T.R.producer(...a).packet),z.packet);A(r&&r.opb===ind.opb,"source witness");S.positiveAssignments++;A(recv(m,w)===N,"positive no proof");continue}
  s=Date.now();A(bounded(ind.opb,ind.pbp),"arith");S.arithmeticMs+=Date.now()-s;S.negativeAccepted++;
  let [opb,pbp]=reversePremises(ind.opb,ind.pbp),p={...z.packet,opb,pbp};
  A(recv(m,pack(p))==="INFEASIBLE_CHECKED","permutation proof "+JSON.stringify(p));S.permutedAccepted++;
  if(opb!==ind.opb){A(T.pb(m,pack(p))===N,"old binder");S.legacyPermutationRejected++}
  let no=recv(m,pack({...p,pbp:ind.pbp}));S[no===N?"unremappedRejected":"unremappedAccepted"]++;
  // Alter an actual premise, remove a premise and change external goal.
  let mut=ind.opb.replace(/>= (-?\d+) ;/,(_,n)=>`>= ${Number(n)+1} ;`);
  for(let bad of [pack({...z.packet,opb:mut}),pack({...z.packet,opb:ind.opb.replace(/\n[^\n]+\n$/,"\n")}),pack({...z.packet,nodes:z.packet.nodes.map((v,i)=>i===z.packet.nodes.length-1?[0,...v.slice(1)]:v)})]){A(recv(m,bad)===N,"mutation");S.mutations++}
  A(recv(T.mw([a[0],a[1].map(x=>1-x),...a.slice(2)]),w)===N,"scope");S.mutations++
 }
 return {status:"ANALYTIC_SOURCE_BINDING_PLUS_FINITE_NOT_FORMAL",stats:S,elapsedMs:Date.now()-begin}
}
if(typeof module!=="undefined"){module.exports={bindIndependent,reversePremises,run};if(require.main===module){const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),names=["check_nx01_typed_wire_boundary.js","check_nx01_oracle_free_budget_refinement.js","check_nx01_guarded_pb_composition.js","check_nx01_bounded_pb_liveness.js","check_nx01_strategy_source_lift.js"],hashes=["2069447e7d3e20f69415e7f9187ab361129cbe69","115b65c8119e1960fd28a729684f76375d87f0da","294d3427c443a75b6404675367dd08b1bdfa9996","8a07015d44de07b2d452d499e36ee7b3d0b4cb76","d0f472a88c51ef754b7b18617616fd1f1ee21cfb"];const src=names.map((n,i)=>{let b=fs.readFileSync(path.join(__dirname,n));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==hashes[i])throw Error("pinned dependency");return b.toString("utf8")});console.log(JSON.stringify(run(src),null,2));}}
/* Actual V8 output (Node loader not run):
{
  "status": "ANALYTIC_SOURCE_BINDING_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "contracts": 6912,
    "positive": 672,
    "negative": 6240,
    "negativeAccepted": 6240,
    "positiveBound": 672,
    "positiveAssignments": 672,
    "rows": 67792,
    "permutedAccepted": 6240,
    "legacyPermutationRejected": 6240,
    "unremappedRejected": 5520,
    "unremappedAccepted": 720,
    "mutations": 24960,
    "bindMs": 379,
    "arithmeticMs": 489
  },
  "elapsedMs": 5083
}
*/
