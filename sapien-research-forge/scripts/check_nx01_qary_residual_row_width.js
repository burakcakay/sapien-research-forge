/* NX-01 P3 | 2026-12-30 | parent e848bab2d50cdfa1f840f4aa11a37f38e49a78d0; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Synthetic held-out two-step ternary-input binary-output contract; not historical OMEGA-006, not LRAT. Parent codec blob d76a75498a174ec0fbc392354ea8f96ca8081200. 
Analytic: for finite X,Y,Z, total nonempty set-valued A:X->P+(S), B:S x Y->P+(Z), require union_{s in A(x)} B(s,y)={F(x,y)} for every x,y. If two x share a state, their full residual rows must coincide (nonempty B). Therefore distinct residual rows require disjoint nonempty state sets, so min |S| equals number of distinct rows. Upper bound: one state per row, singleton transitions. At exact width all rows map to singleton, all state-output rows fixed; |S|! labeled architectures. This is a query-sufficient quotient, not full original architecture reconstruction. The distinct-row bound is classical in deterministic one-way communication (ECCC TR03-083, https://eccc.weizmann.ac.il/report/2003/083/); compare Bryant 1986 DOI 10.1109/TC.1986.1676819. No priority claim. Universal total nondeterministic contract extends the same elementary argument. Equality F(a,b)=[a=b] for ternary a,b has three distinct rows but every one suffix separates at most two classes; two suffixes suffice. Width 2 exhaustive count 3^3*3^6. For any 3x3 Boolean F with one distinct row, width2 count=2*3^3+(3^3-2)=79 (one live state, arbitrary dead output rows; or two live states with both covered). With two distinct rows count=2; three count=0. All 512 functions checked against full semantic census. Positive width3 equality and extra-edge negative. 
Independent execution: {"tested":19683,"ambiguous":18715,"classes":[0,8,168,336],"realizations":[0,632,336,0],"countChecks":512,"synth":512,"pairs":1176,"wordChecks":4608,"censusMs":36,"synthMs":5,"equality":{"width2":0,"width3Positive":true,"addedEdgeRejected":true,"oneSuffixMax":2,"twoSuffixes":3}}
Date.now single-run durations only; no equal-assurance speed comparison, RAM/energy/physical copying/dependency costs not measured. No formal proof, actual Corsa/Olivia, historical source binding, or G0 promotion. NX-01 PARTIAL, G0 OPEN/G1 LOCKED. NEXT: extend parent weighted profile codec to variable residual partitions and benchmark exact arithmetic only if no duplicate; retain historical G0 gate.
*/
function run(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const range=n=>Array.from({length:n},(_,i)=>i);
 const digits=(x,b,n)=>range(n).map(()=>{const v=x%b;x=Math.floor(x/b);return v+1});
 const outputs=(A,B,w,a,b)=>{let z=0;for(let s=0;s<w;s++)if(A[a]&(1<<s))z|=B[s*3+b];return z};
 function signature(A,B,w){let f=0;for(let a=0;a<3;a++)for(let b=0;b<3;b++){let z=outputs(A,B,w,a,b);if(z!==1&&z!==2)return -1;if(z===2)f|=1<<(3*a+b)}return f}
 const row=(f,a)=>(f>>(3*a))&7, distinct=f=>new Set(range(3).map(a=>row(f,a))).size;
 const hist=Array(512).fill(0);let tested=0,ambiguous=0;
 let t=Date.now();
 for(let i=0;i<27;i++){const A=digits(i,3,3);for(let j=0;j<729;j++){const B=digits(j,3,6),f=signature(A,B,2);tested++;if(f<0)ambiguous++;else hist[f]++}}
 const censusMs=Date.now()-t;
 let classes=[0,0,0,0],realizations=[0,0,0,0],countChecks=0;
 for(let f=0;f<512;f++){let k=distinct(f);classes[k]++;realizations[k]+=hist[f];assert(hist[f]===[0,79,2,0][k],"count "+f);countChecks++}
 const eq=273;assert(hist[eq]===0&&distinct(eq)===3,"equality width two");
 // For each truth table synthesize its minimum-width deterministic quotient, then evaluate all nine inputs.
 t=Date.now();let synth=0,pairs=0,wordChecks=0;
 for(let f=0;f<512;f++){let R=[...new Set(range(3).map(a=>row(f,a)))],w=R.length,A=range(3).map(a=>1<<R.indexOf(row(f,a))),B=R.flatMap(r=>range(3).map(b=>1<<((r>>b)&1)));
  for(let a=0;a<3;a++)for(let b=0;b<3;b++){assert(outputs(A,B,w,a,b)===(1<<((f>>(3*a+b))&1)),"word");wordChecks++}
  for(let i=0;i<w;i++)for(let j=i+1;j<w;j++){let b=range(3).find(b=>((R[i]^R[j])>>b)&1);assert(b!==undefined,"separator");pairs++}
  synth++;
 }
 const synthMs=Date.now()-t;
 const A=[1,2,4],B=range(9).map(i=>Math.floor(i/3)===i%3?2:1);
 assert(signature(A,B,3)===eq,"positive equality");
 assert(signature([3,2,4],B,3)===-1,"extra edge negative");
 assert(range(3).every(b=>new Set(range(3).map(a=>(eq>>(3*a+b))&1)).size===2),"no one suffix separates all");
 assert(new Set(range(3).map(a=>row(eq,a)&3)).size===3,"two suffixes separate");
 return {tested,ambiguous,classes,realizations,countChecks,synth,pairs,wordChecks,censusMs,synthMs,equality:{width2:hist[eq],width3Positive:true,addedEdgeRejected:true,oneSuffixMax:2,twoSuffixes:3}};
}
console.log(JSON.stringify(run(),null,2));
