/* NX-01 P3/G0 | 2027-01-01 | parent a8079c64def26b5f283ae147feb591760a20d58f; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
SYNTHETIC, distinct mixed alphabet profile A=[5], B=[2], output=[3], five distinct residual rows. Previous terminal binding blob 4e12f6a5cef58caa08b851fe5cb8f7c86d8e0dd5. Independent translation validation: bind external source wire, schema, requested width, first-occurrence terminal value table, edges, and exact ordered DIMACS. A checksum or self-consistent regenerated CNF alone does not prove the source-target relation. For any total may-transition implementation, each first-input reachable subset is nonempty. Distinct residual rows disagree on some suffix; a shared hidden state would produce a nonempty common output on that suffix, impossible for two different required labels. Hence all five subsets are pairwise disjoint, width >=5. Identity first transition and row lookup attain width 5. For the CNF, nonempty transition rows and root plus forward implications force all actual reachable states into R; terminal exclusions imply every run returns required value. Conversely actual reachable sets satisfy R constraints if all runs are correct. Thus exact projection onto T for validated source. Ordered arithmetic verifier independent of producer registry; tests compare bytes not only satisfiability. A structurally self-consistent forged CNF has explicit satisfying assignment at width 5 yet fails source semantics; 30 such controls. Width 4 tuple scan enumerates all nonempty first-reach sets, not all second transitions; disjointness is necessary by the analytic argument. Width 5 controls explicit assignments. This does not verify historical OMEGA-006, LRAT, G0, full compiler or authenticated source origin. No external checker/agent. No novelty priority. Literature: Pnueli, Siegel, Shtrichman, Translation Validation for Synchronous Languages, ICALP 1998 https://cs.nyu.edu/home/people/in_memoriam/pnueli/transval-icalp98.html ; Fazekas et al., Certifying Incremental SAT Solving, LPAR 2024 https://doi.org/10.29007/pdcc . Costs coarse V8 wall ms; RAM, energy, dependency, optimized comparator, proof generation/read cost unmeasured. NEXT: independent RUP/UNSAT receipt for mixed alphabet width 4, only if source/proof exact bytes available; no historical equivalence claim.
Actual local V8 result: {"status":"FINITE_PASS","sources":30,"positiveReceipts":60,"orderedClauseChecks":10710,"localMutationsRejected":360,"crossSourceForgeriesRejected":1740,"weakLocalFalseAccepts":120,"forgedSatWitnesses":30,"positiveWords":300,"positiveAssignmentClauseChecks":5910,"width4Tuples":759375,"width4Disjoint":0,"width5PositiveWitnesses":30,"buildMs":13,"verifyMs":895,"lowerMs":160}
*/
console.log(JSON.stringify((function run(){
 const A=(x,m)=>{if(!x)throw Error(m)}, I=n=>Array.from({length:n},(_,i)=>i), J=JSON.stringify, clone=x=>JSON.parse(J(x)), eq=(a,b)=>J(a)===J(b), now=()=>Date.now();
 const base=[[0,0],[0,1],[1,0],[1,2],[2,1]], perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 const src=rows=>J({type:"finite-total-table/v1",inputA:5,inputB:2,output:3,rows});
 function graph(wire){const rows=JSON.parse(wire).rows, labels=[...new Set(rows.flat())];return {labels,edges:rows.map(r=>r.map(x=>labels.indexOf(x)))}}
 // Producer uses symbolic variable registry.
 function emit(g,w){const ids=new Map(), C=[], id=(...k)=>{let s=k.join(":");if(!ids.has(s))ids.set(s,ids.size+1);return ids.get(s)};
 const T=(a,i)=>id("T",a,i), U=(i,b,j)=>id("U",i,b,j), R=()=>id("root"), M=(a,i)=>id("M",a,i), E=(v,j)=>id("E",v,j);
 for(let a=0;a<5;a++)C.push(I(w).map(i=>T(a,i)));
 for(let i=0;i<w;i++)for(let b=0;b<2;b++)C.push(I(3).map(j=>U(i,b,j)));
 C.push([R()]);for(let a=0;a<5;a++)for(let i=0;i<w;i++)M(a,i);
 for(let v=0;v<g.labels.length;v++)for(let j=0;j<3;j++)E(v,j);
 for(let a=0;a<5;a++)for(let i=0;i<w;i++)C.push([-R(),-T(a,i),M(a,i)]);
 for(let a=0;a<5;a++)for(let b=0;b<2;b++)for(let i=0;i<w;i++)for(let j=0;j<3;j++)C.push([-M(a,i),-U(i,b,j),E(g.edges[a][b],j)]);
 for(let v=0;v<g.labels.length;v++)for(let j=0;j<3;j++)if(j!==g.labels[v])C.push([-E(v,j)]);
 return {vars:ids.size,C};
 }
 const dim=o=>"p cnf "+o.vars+" "+o.C.length+"\n"+o.C.map(c=>c.join(" ")+" 0\n").join("");
 function make(wire,w){let g=graph(wire);return {schema:"NX01-mixed-table-receipt/v1",wire,w,g,cnf:dim(emit(g,w))}}
 // Independent verifier: derive canonical indices by scanning external source words,
 // NOT by trusting the producer graph or its hash. Fixed profile deliberately rejects extensions.
 function expected(wire,w){let s=JSON.parse(wire);
 if(!eq(Object.keys(s),["type","inputA","inputB","output","rows"])||s.type!=="finite-total-table/v1"||s.inputA!==5||s.inputB!==2||s.output!==3||J(s)!==wire||!Array.isArray(s.rows)||s.rows.length!==5||!s.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(x=>Number.isInteger(x)&&x>=0&&x<3))||new Set(s.rows.map(J)).size!==5||![4,5].includes(w))throw Error("profile");
 let labels=[], edges=[];for(let a=0;a<5;a++){let row=[];for(let b=0;b<2;b++){let x=s.rows[a][b],v=labels.indexOf(x);if(v<0){v=labels.length;labels.push(x)}row.push(v)}edges.push(row)}
 A(labels.length===3,"output alphabet coverage");
 const T=(a,i)=>1+a*w+i,U=(i,b,j)=>1+5*w+6*i+3*b+j,R=11*w+1,M=(a,i)=>R+1+a*w+i,E=(v,j)=>R+1+5*w+3*v+j;
 let C=[];for(let a=0;a<5;a++)C.push(I(w).map(i=>T(a,i)));
 for(let i=0;i<w;i++)for(let b=0;b<2;b++)C.push(I(3).map(j=>U(i,b,j)));
 C.push([R]);for(let a=0;a<5;a++)for(let i=0;i<w;i++)C.push([-R,-T(a,i),M(a,i)]);
 for(let a=0;a<5;a++)for(let b=0;b<2;b++)for(let i=0;i<w;i++)for(let j=0;j<3;j++)C.push([-M(a,i),-U(i,b,j),E(edges[a][b],j)]);
 for(let v=0;v<3;v++)for(let j=0;j<3;j++)if(j!==labels[v])C.push([-E(v,j)]);
 return {g:{labels,edges},cnf:dim({vars:16*w+10,C}),C,T,U,R,M,E,rows:s.rows};
 }
 function verify(wire,w,r){try{if(!eq(Object.keys(r),["schema","wire","w","g","cnf"])||r.schema!=="NX01-mixed-table-receipt/v1"||r.wire!==wire||r.w!==w)return false;let e=expected(wire,w);return eq(r.g,e.g)&&r.cnf===e.cnf}catch{return false}}
 function weak(wire,w,r){try{return r.wire===wire&&r.w===w&&r.cnf===dim(emit(r.g,w))}catch{return false}}
 let t=now(), sources=[];for(const p of perms)for(let shift=0;shift<5;shift++)sources.push(src(I(5).map(a=>base[(a+shift)%5].map(x=>p[x]))));
 A(new Set(sources).size===30,"unique sources");
 let receipts=sources.flatMap(s=>[4,5].map(w=>make(s,w))),buildMs=now()-t;
 let positives=0,mutations=0,weakFalseAccept=0,cross=0,clauseChecks=0,wordChecks=0,assignmentClauseChecks=0,forgedPositive=0;
 t=now();for(const r of receipts){let w=r.w,s=r.wire,e=expected(s,w);A(verify(s,w,r),"positive receipt");positives++;clauseChecks+=e.C.length;
 // Regenerate self-consistent CNF after changing a label or transition.
 let m=clone(r);[m.g.labels[0],m.g.labels[1]]=[m.g.labels[1],m.g.labels[0]];m.cnf=dim(emit(m.g,w));
 A(weak(s,w,m)&&!verify(s,w,m),"label forgery");weakFalseAccept++;mutations++;
 // At width five, construct a genuine satisfying assignment to the forged CNF,
 // while at least one source word gives the wrong result.
 if(w===5){let bits=new Set([e.R]);for(let a=0;a<5;a++){bits.add(e.T(a,a));bits.add(e.M(a,a));for(let b=0;b<2;b++){let v=m.g.edges[a][b],j=m.g.labels[v];bits.add(e.U(a,b,j));bits.add(e.E(v,j))}}
 let f=emit(m.g,w);A(f.C.every(c=>c.some(l=>l>0?bits.has(l):!bits.has(-l))),"forged SAT witness");
 A(e.rows.some((row,a)=>row.some((x,b)=>x!==m.g.labels[m.g.edges[a][b]])),"source counterexample");forgedPositive++;}
 m=clone(r);m.g.edges[0][0]=(m.g.edges[0][0]+1)%3;m.cnf=dim(emit(m.g,w));A(weak(s,w,m)&&!verify(s,w,m),"edge forgery");weakFalseAccept++;mutations++;
 m=clone(r);let lines=m.cnf.trimEnd().split("\n");[lines[1],lines[2]]=[lines[2],lines[1]];m.cnf=lines.join("\n")+"\n";A(!verify(s,w,m),"clause order");mutations++;
 m=clone(r);m.w=9-w;A(!verify(s,w,m),"width swap");mutations++;
 m=clone(r);m.schema="wrong";A(!verify(s,w,m),"schema swap");mutations++;
 m=clone(r);m.g.labels.push(0);m.cnf=dim(emit(m.g,w));A(!verify(s,w,m),"unused node");mutations++;
 for(const other of sources){if(other===s)continue;let f=make(other,w);f.wire=s;A(weak(s,w,f)&&!verify(s,w,f),"cross-source self-consistent forgery");cross++;}
 if(w===5){let bits=new Set([e.R]);for(let a=0;a<5;a++){bits.add(e.T(a,a));bits.add(e.M(a,a));for(let b=0;b<2;b++){let x=e.rows[a][b],v=e.g.edges[a][b];A(e.g.labels[v]===x,"word oracle");wordChecks++;bits.add(e.U(a,b,x));bits.add(e.E(v,x))}}
 A(e.C.every(c=>c.some(l=>l>0?bits.has(l):!bits.has(-l))),"positive assignment");assignmentClauseChecks+=e.C.length;}
 }
 const verifyMs=now()-t;
 // Width-four lower bound: each of five first symbols must reach a nonempty subset.
 // A shared state for distinct residual rows is impossible (some suffix disagrees).
 // Enumerate all 15^5 tuples, without pruning; count pairwise disjoint tuples.
 t=now();let tuples=0,disjoint=0;
 for(let a=1;a<16;a++)for(let b=1;b<16;b++)for(let c=1;c<16;c++)for(let d=1;d<16;d++)for(let e=1;e<16;e++){
 tuples++;let masks=[a,b,c,d,e],union=0,ok=true;for(const x of masks){if(union&x){ok=false;break}union|=x}if(ok)disjoint++;
 }
 A(tuples===759375&&disjoint===0,"width lower bound");
 const lowerMs=now()-t;A(positives===60&&cross===1740&&mutations===360&&weakFalseAccept===120&&forgedPositive===30,"expected counts");
 return {status:"FINITE_PASS",sources:sources.length,positiveReceipts:positives,orderedClauseChecks:clauseChecks,localMutationsRejected:mutations,crossSourceForgeriesRejected:cross,weakLocalFalseAccepts:weakFalseAccept,forgedSatWitnesses:forgedPositive,positiveWords:wordChecks,positiveAssignmentClauseChecks:assignmentClauseChecks,width4Tuples:tuples,width4Disjoint:disjoint,width5PositiveWitnesses:30,buildMs,verifyMs,lowerMs};
})(),null,2));
