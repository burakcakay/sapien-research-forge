/* NX-01 / P3-G0. Parent 7ee7fac83ca38fd8331c9f2c6387daa7a52e58eb. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. PR #27.
New boundary counterexample: an otherwise dense array can override toJSON. Raw receiver and raw PB binder bind the serialized winning model while checking an actually indistinguishable losing model. This is outside the pure mathematical domain, but passes raw shape checks. Strict JSON text interface below is a proposed replacement for the two legacy external decision endpoints, not a patch to historical files or global call-site migration.
Analytic transport lemma: restricted wire values are tuples/arrays of safe mathematical integers, booleans and strings, with explicit version/polarity and bounded lengths. Accept only exact parse/stringify fixed points and validate the complete structural schema before passing fresh private arrays to legacy kernels. On this domain JSON.parse(JSON.stringify(x))=x (integer -0 identified with 0), by structural induction; hence equal accepted wire texts imply equal decoded typed objects. No user objects, getters, proxies, custom serialization or aliases are passed to the kernels. This ensures source identity and polarity under trusted JS intrinsics; it does NOT prove legacy mathematical kernels sound. In particular a negative verdict remains conditional on the previously derived one-way PB source lift and arithmetic checker; no SAT-to-strategy inference. Not RFC8785 JCS (array-only versioned protocol, exact ECMAScript string encoding); cf. RFC8785 https://www.rfc-editor.org/rfc/rfc8785.html .
Limits: UTF-16 code-unit caps, not universal resource bounds, no cryptographic authentication, no hostile same-realm sandbox, no kernel proof, no external CakePB/VeriPB or Corsa run; original OMEGA-006 unavailable. G0 OPEN/G1 LOCKED/NX-01 PARTIAL. No priority claim, no performance promotion, no merge. NEXT migrate actual callers, enforce bounded proof checking, independently formalize source lift and run external PB checker.
*/
function make(src){
 const A=(v,m)=>{if(!v)throw Error(m)};
 function get(s,k){let i=s.indexOf("for(let m=0;m<256;m++)");A(i>0,"parent layout");return Function(s.slice(0,i)+"return {"+k+"};\n}\nreturn research();")()}
 const R=get(src[0],"receive,producer,reference"),P=get(src[1],"receive,bind,scope,oracle,slice,compile");
 const maxWire=2000000, maxModel=16000, maxNodes=100000, integer=Number.isSafeInteger, arr=(a,n)=>Array.isArray(a)&&a.length===n;
 const range=(x,a,b)=>integer(x)&&x>=a&&x<=b;
 const all=(a,f)=>Array.isArray(a)&&a.every(f); // only on private JSON.parse arrays, which are dense
 const tagM="NX01/model-wire/1",tagR="NX01/receipt-wire/1",tagP="NX01/pb-wire/1";
 function parse(s,cap){if(typeof s!=="string"||s.length>cap)throw Error("wire");let a=JSON.parse(s);if(JSON.stringify(a)!==s)throw Error("noncanonical");return a}
 function model(s){
  let a=parse(s,maxModel);if(!arr(a,6)||a[0]!==tagM)throw Error("model version");
  let [,X,q,c,t,b]=a;
  if(!Array.isArray(q)||!range(q.length,1,16)||!all(q,integer)||!Array.isArray(c)||!range(c.length,1,10)||!all(c,x=>range(x,1,1000000))||!arr(X,q.length)||!all(X,r=>arr(r,c.length)&&all(r,integer))||!range(t,0,c.length)||!range(b,0,c.reduce((s,x)=>s+x,0)))throw Error("model type");
  return [X,q,c,t,b];
 }
 const list=a=>Array.isArray(a)&&range(a.length,1,maxNodes);
 const str=s=>typeof s==="string"&&s.length<=maxModel;
 const pair=x=>arr(x,2)&&all(x,integer);
 const st=x=>arr(x,3)&&all(x,integer);
 function rule(r){if(!Array.isArray(r))return false;switch(r[0]){
  case "term":return arr(r,1);
  case "win":return arr(r,3)&&integer(r[1])&&all(r[2],str);
  case "lose":return arr(r,2)&&all(r[1],x=>arr(x,2)&&integer(x[0])&&str(x[1]));
  case "dead":return arr(r,3)&&integer(r[1])&&integer(r[2]);
  case "bound":return arr(r,4)&&integer(r[1])&&integer(r[2])&&all(r[3],pair);
  default:return false;
 }}
 function pbRule(r){return Array.isArray(r)&&(r[0]==="term"&&arr(r,1)||r[0]==="leaf"&&arr(r,3)&&integer(r[1])&&integer(r[2])||r[0]==="split"&&arr(r,2)&&all(r[1],pair))}
 function receipt(m,expected,s){
  try{let a=model(m),p=parse(s,maxWire);if(typeof expected!=="boolean"||!arr(p,4)||p[0]!==tagR||!str(p[1])||p[2]!==expected||!list(p[3])||!all(p[3],x=>arr(x,2)&&st(x[0])&&rule(x[1])))return "NO_JUDGMENT";
   return R.receive(...a,{scope:p[1],truth:p[2],nodes:p[3]})?(expected?"STRATEGY_CHECKED":"INFEASIBLE_CHECKED"):"NO_JUDGMENT";
  }catch{return "NO_JUDGMENT"}
 }
 function pb(m,s){
  try{let a=model(m),p=parse(s,maxWire);if(!arr(p,5)||p[0]!==tagP||!str(p[1])||!list(p[2])||!all(p[2],x=>arr(x,4)&&all(x.slice(0,3),integer)&&pbRule(x[3]))||typeof p[3]!=="string"||typeof p[4]!=="string")return "NO_JUDGMENT";
   return P.receive(...a,{scope:p[1],nodes:p[2],opb:p[3],pbp:p[4]})?"INFEASIBLE_CHECKED":"NO_JUDGMENT";
  }catch{return "NO_JUDGMENT"}
 }
 const mw=a=>JSON.stringify([tagM,...a]),rw=p=>JSON.stringify([tagR,p.scope,p.truth,p.nodes]),pw=p=>JSON.stringify([tagP,p.scope,p.nodes,p.opb,p.pbp]);
 return {R,P,mw,rw,pw,receipt,pb,model,tagM,tagR,tagP};
}
function run(src){
 const t0=Date.now(),A=(x,m)=>{if(!x)throw Error(m)},T=make(src),{R,P,mw,rw,pw,receipt,pb}=T,N="NO_JUDGMENT";
 const S={contracts:0,positive:0,negative:0,receiptChecked:0,pbChecked:0,wrongPolarityRejected:0,crossModelRejected:0,crossProfileRejected:0,mutationsRejected:0,modelWireUnits:0,receiptWireUnits:0,pbWireUnits:0,receiptMs:0,pbMs:0};
 const lose=[[[0],[0]],[0,1],[1],0,1],win=[[[0],[1]],[0,1],[1],0,1];
 const wrong=R.producer(...lose).packet,o=P.oracle(...lose.slice(0,4)),s=P.slice(...lose,o,true),f=P.bind(...lose,s.packet);s.packet.opb=f.opb;s.packet.pbp=P.compile(f,s.wit,lose[2]);
 const spoof=[[[0],[0]],[0,1],[1],0,1];Object.defineProperty(spoof[0],"toJSON",{value:()=>win[0]});
 wrong.scope=JSON.stringify(win);s.packet.scope=P.scope(...win);
 let rawReceipt=R.receive(...spoof,wrong),rawPB=!!P.receive(...spoof,s.packet);
 A(R.reference(...win).truth&&!R.reference(...lose).truth&&rawReceipt&&rawPB,"serialization collision");
 A(receipt(mw(win),false,rw(wrong))===N&&pb(mw(win),pw(s.packet))===N,"typed spoof");
 A(receipt(spoof,false,rw(wrong))===N&&pb(spoof,pw(s.packet))===N,"object rejection");
 for(let m=0;m<64;m++){let X=Array.from({length:3},(_,j)=>[(m>>(2*j))&1,(m>>(2*j+1))&1]);for(let qm=1;qm<7;qm++){let q=Array.from({length:3},(_,j)=>(qm>>j)&1),c=[1,2];for(let t=0;t<=2;t++)for(let b=0;b<=3;b++){
  let a=[X,q,c,t,b],w=mw(a),r=R.producer(...a).packet,truth=R.reference(...a).truth;A(truth===r.truth,"reference");S.contracts++;S[truth?"positive":"negative"]++;let wr=rw(r);S.modelWireUnits+=w.length;S.receiptWireUnits+=wr.length;
  let at=Date.now();A(receipt(w,truth,wr)===(truth?"STRATEGY_CHECKED":"INFEASIBLE_CHECKED"),"receipt");S.receiptMs+=Date.now()-at;S.receiptChecked++;
  A(receipt(w,!truth,wr)===N,"polarity");S.wrongPolarityRejected++;
  let other=mw([X,q.map(v=>1-v),c,t,b]);A(receipt(other,truth,wr)===N,"source identity");S.crossModelRejected++;
  if(!truth){let o=P.oracle(X,q,c,t),z=P.slice(...a,o,true),f=P.bind(...a,z.packet);A(f,"bind");z.packet.opb=f.opb;z.packet.pbp=P.compile(f,z.wit,c);let wp=pw(z.packet);S.pbWireUnits+=wp.length;at=Date.now();A(pb(w,wp)==="INFEASIBLE_CHECKED","pb");S.pbMs+=Date.now()-at;S.pbChecked++;A(pb(other,wp)===N,"pb source");S.crossModelRejected++;
   A(pb(w,wr)===N&&receipt(w,false,wp)===N,"profile");S.crossProfileRejected+=2;
   if(b===1){for(let v of [wp+" ",wp.replace("NX01/pb-wire/1","NX01/pb-wire/2"),JSON.stringify([...JSON.parse(wp),0]),JSON.stringify(JSON.parse(wp).map((v,i)=>i===3?v+" ":v))]){A(pb(w,v)===N,"pb mutation");S.mutationsRejected++}}
  }
  if(b===1){for(let v of [wr+" ",wr.replace("NX01/receipt-wire/1","NX01/receipt-wire/2"),JSON.stringify([...JSON.parse(wr),0]),JSON.stringify(JSON.parse(wr).map((v,i)=>i===3?[[null,null]]:v))]){A(receipt(w,truth,v)===N,"receipt mutation");S.mutationsRejected++}}
 }}}
 const w=mw(win),p=rw(R.producer(...win).packet),a=JSON.parse(w);
 const malformed=[w+" ",w.replace("[[0]","[[-0]"),w.replace("[[0]","[[0e0]"),w.replace("[[0]","[[0.0]"),w.replace("[[0]","[[0.00000000000000000000000000000000001]"),w.replace("[[0]","[[null]"),JSON.stringify([a[0],a[1],[0,null],a[3],a[4],a[5]]),JSON.stringify([a[0],a[1],a[2],[0],a[4],a[5]]),JSON.stringify([a[0],a[1],a[2],a[3],0,2]),"{}",'{"x":1,"x":2}',w.replace("model-wire/1","model-wire/2"),null,{},new String(w)," ".repeat(16001),w.replace("[[0]","[[9007199254740993]")];
 for(let bad of malformed){A(receipt(bad,true,p)===N,"malformed model");S.mutationsRejected++}
 // Exhaustive scope injectivity over distinct mathematical model tuples from small panel.
 const seen=new Set();for(let m=0;m<64;m++)for(let q=1;q<7;q++)for(let t=0;t<=2;t++)for(let b=0;b<=3;b++){let a=[Array.from({length:3},(_,j)=>[(m>>(2*j))&1,(m>>(2*j+1))&1]),Array.from({length:3},(_,j)=>(q>>j)&1),[1,2],t,b],w=mw(a);A(!seen.has(w)&&JSON.stringify(T.model(w))===JSON.stringify(a),"injectivity");seen.add(w)}
 return {status:"ANALYTIC_TRANSPORT_LEMMA_PLUS_FINITE_NOT_FORMAL",stats:S,distinctScopes:seen.size,rawCollision:{rawReceipt,rawPB,winningSource:true,typedReceiptRejected:true,typedPBRejected:true},elapsedMs:Date.now()-t0};
}

if(typeof module!=="undefined"){module.exports={make,run};if(require.main===module){
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const names=["check_nx01_oracle_free_budget_refinement.js","check_nx01_guarded_pb_composition.js"],hashes=["115b65c8119e1960fd28a729684f76375d87f0da","294d3427c443a75b6404675367dd08b1bdfa9996"];
const src=names.map((n,i)=>{let b=fs.readFileSync(path.join(__dirname,n));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==hashes[i])throw Error("pinned parent");return b.toString("utf8")});console.log(JSON.stringify(run(src),null,2));}}

/* Actual V8 run, Node loader not run. Time single panel, not benchmark; discovery, peak RAM, energy, dependency verification and equal-assurance performance NOT MEASURED. UTF-16 units not bytes.
{
  "status": "ANALYTIC_TRANSPORT_LEMMA_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "contracts": 4608,
    "positive": 504,
    "negative": 4104,
    "receiptChecked": 4608,
    "pbChecked": 4104,
    "wrongPolarityRejected": 4608,
    "crossModelRejected": 8712,
    "crossProfileRejected": 8208,
    "mutationsRejected": 8849,
    "modelWireUnits": 271872,
    "receiptWireUnits": 483432,
    "pbWireUnits": 1948848,
    "receiptMs": 155,
    "pbMs": 718
  },
  "distinctScopes": 4608,
  "rawCollision": {
    "rawReceipt": true,
    "rawPB": true,
    "winningSource": true,
    "typedReceiptRejected": true,
    "typedPBRejected": true
  },
  "elapsedMs": 2791
}
*/
