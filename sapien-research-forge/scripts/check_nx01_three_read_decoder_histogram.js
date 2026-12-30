/* NX-01 P3 | 2026-12-30 | parent 204cae00a898cc268b9aa3522cf415e171f570e6; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Scope: synthetic three-read directed path, F:X x A x Y -> {0,1} or undefined (-1). Positive labeled widths w,v; all encoder E(x), middle T(s,a), terminal decoder D(t,y) are nonempty sets. Universal correctness on defined cells, undefined unconstrained; dead rows included. No original OMEGA-006 or formal proof, G0 OPEN/G1 LOCKED, NX-01 PARTIAL.
Analytic derivation: terminal state type d is its entire Y-indexed nonempty output-set vector (K=3^m types for m=|Y|). Let h_d be counts of types, sum h_d=v. For an encoder column I subset X and input a, c_h(I,a)=sum h_d over types d whose output at every defined cell (x,a,y), x in I, is exactly its required singleton. The middle row may be any nonempty subset of compatible terminal labels, so H_h(I)=product_a (2^c_h(I,a)-1). Encoder columns must cover X. For fixed terminal decoder labels, weighted cover inclusion-exclusion gives sum_{U subset X} (-1)^(q-|U|) (sum_{I subset U} H_h(I))^w. Sum over histograms h with multinomial v!/prod h_d!. This is a bijective count (every architecture has unique decoder tuple, encoder columns and middle row choices), not lossless architecture decoding or a certificate for an arbitrary source compiler.
For fixed q,a,m, terminal tuples K^v collapse to binom(v+K-1,K-1) histograms; conditional weighted cover via subset zeta O(2^q(q+aK)) arithmetic operations per histogram plus O(2^q log(w+1)) for powers, and O(K) arithmetic for multinomial given factorials. Precomputing compatibility O(2^q a K q m), storing lists O(2^q a K); factorial table O(v), working zeta table O(2^q), histogram O(K). Bit lengths, actual peak RAM, energy, dependency, physical copy and independent discovery cost NOT MEASURED. Exponential in q,m; no general SAT superiority. At fixed m, polynomial number of histogram candidates in v, not constant or uniform polynomial in m. 
Counterexample: two 2x2x1 partial tables with the same corresponding local two-read spectra for all widths (slice-wise row permutation), same first-cut conflict graph (empty), same number of defined cells and both feasible at widths (1,1). At (2,2) counts 957 vs 925. Thus slice-wise scalar count spectra do not compose; cross-input alignment of X incidence must be retained. Both include dead states and undefined choices. 
q=10 control: full 4-bit signatures x=0..9, split across 2 middle inputs and 2 final probes, width w=9 impossible because each pair has distinct full suffix row and all continuations are nonempty, so shared state contradicts at a differing suffix. Any valid set-valued encoder admits a deterministic selector; restricted growth partitions exhaust selectors up to permutation. w=10,v=4 positive; one bit mutation x=1 to x=0 gives w=9,v=4 positive. Injecting an incompatible encoder edge breaks one query. This is a fresh synthetic width test, not historical source or LRAT replay.
Classical precursors: Bjorklund/Husfeldt, Inclusion-Exclusion Based Algorithms for Graph Colouring, ECCC TR06-044 (2006) https://eccc.weizmann.ac.il/report/2006/044/ ; Milch et al., Lifted Probabilistic Inference with Counting Formulas, AAAI 2008 https://ocs.aaai.org/Library/AAAI/2008/aaai08-168.php . Independent application, no novelty priority claim. Direct traversal census is independent of histogram/zeta routine. Timing coarse single-run JS wall clock, not optimized equal-assurance benchmark. No other agents run.
NEXT: quotient decoder types by their complete compatibility signatures across reachable incidence sets and middle inputs; prove exact multinomial merging and determine whether that quotient is minimal under allowed continuations. Preserve conditional geometry, not only scalar marginal counts. No merge.
Executed result: {"status":"FINITE_PASS","cases":324,"census":540432,"valid":"42096","profiles":1458,"bruteMs":601,"countMs":11,"partitionMs":384,"counterexample":{"A":[[[0],[0]],[[-1],[-1]]],"B":[[[-1],[0]],[[0],[-1]]],"order":[[1,1],[1,2],[2,1],[2,2]],"a":["1","13","9","957"],"b":["1","13","9","925"]},"neg":{"tested":115974,"valid":0,"first":null},"pos":{"tested":115975,"valid":1,"first":[0,1,2,3,4,5,6,7,8,9]},"relaxed":{"tested":115974,"valid":1,"first":[0,0,1,2,3,4,5,6,7,8]},"positive":{"tested":40,"bad":0},"control":{"tested":40,"bad":0},"broken":{"tested":40,"bad":1},"large":{"profiles":231,"a":"834253425381998933508801816281849448963730555192796955689773398865","b":"153172532904616992401766128468192566637531833638191546373453347665"},"totalMs":999}
*/

function experiment(){
 const S=n=>Array.from({length:n},(_,i)=>i), ok=(x,m)=>{if(!x)throw Error(m)}, pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const vals=(z,b,n)=>S(n).map(()=>{let x=1+z%b;z=Math.floor(z/b);return x});
 function count(F,w,v){
  const q=F.length,a=F[0].length,m=F[0][0].length,L=1<<q,D=3**m,types=S(D).map(d=>vals(d,3,m));
  const fits=S(L).map(I=>S(a).map(j=>S(D).filter(t=>S(q).every(x=>!(I>>x&1)||S(m).every(y=>F[x][j][y]<0||types[t][y]===(1<<F[x][j][y]))))));
  const fact=Array(v+1).fill(1n);for(let i=1;i<=v;i++)fact[i]=fact[i-1]*BigInt(i);
  let sum=0n,profiles=0;const h=Array(D).fill(0);
  function rec(i,left){
   if(i<D-1){for(let j=0;j<=left;j++){h[i]=j;rec(i+1,left-j)}return}h[i]=left;profiles++;
   const B=fits.map(row=>row.reduce((p,T)=>p*((1n<<BigInt(T.reduce((s,t)=>s+h[t],0)))-1n),1n));
   for(let j=0;j<q;j++)for(let I=0;I<L;I++)if(I>>j&1)B[I]+=B[I^(1<<j)];
   let n=0n;for(let I=0;I<L;I++)n+=((q-pc(I))%2?-1n:1n)*B[I]**BigInt(w);
   sum+=n*(fact[v]/h.reduce((p,x)=>p*fact[x],1n));
  }rec(0,v);return {sum,profiles};
 }
 function brute(F,w,v){
  const q=F.length,a=F[0].length,m=F[0][0].length,e=(1<<w)-1,t=(1<<v)-1;
  let n=0n,tries=0;
  for(let i=0;i<e**q;i++){const E=vals(i,e,q);
   for(let j=0;j<t**(w*a);j++){const T=vals(j,t,w*a);
    for(let k=0;k<3**(v*m);k++){const D=vals(k,3,v*m);tries++;
     let good=true;for(let x=0;x<q&&good;x++)for(let c=0;c<a&&good;c++)for(let y=0;y<m&&good;y++)if(F[x][c][y]>=0){
      let out=0;for(let s=0;s<w;s++)if(E[x]>>s&1)for(let u=0;u<v;u++)if(T[s*a+c]>>u&1)out|=D[u*m+y];
      if(out!==1<<F[x][c][y])good=false;
     }if(good)n++;
    }
   }
  }return {n,tries};
 }
 let cases=0,census=0,valid=0n,profiles=0,bruteMs=0,countMs=0;const start=Date.now();
 for(let z0=0;z0<81;z0++){let z=z0;const F=S(2).map(()=>S(2).map(()=>[(()=>{let x=z%3-1;z=Math.floor(z/3);return x})()]));
  for(let w=1;w<=2;w++)for(let v=1;v<=2;v++){let t=Date.now(),b=brute(F,w,v);bruteMs+=Date.now()-t;t=Date.now();let c=count(F,w,v);countMs+=Date.now()-t;ok(b.n===c.sum,"census mismatch");cases++;census+=b.tries;valid+=b.n;profiles+=c.profiles}
 }
 const A=[[[0],[0]],[[-1],[-1]]],B=[[[-1],[0]],[[0],[-1]]];
 // Each corresponding slice is exactly equal up to a row permutation, so its local count agrees at ALL widths.
 ok([0,1].every(a=>A.map(r=>r[a][0]).sort().join()===B.map(r=>r[a][0]).sort().join()),"local spectrum");
 const panel=F=>[1,2].flatMap(w=>[1,2].map(v=>String(count(F,w,v).sum)));
 const a=panel(A),b=panel(B);ok(a.join()==="1,13,9,957"&&b.join()==="1,13,9,925","noncompositionality");
 const ten=S(10).map(x=>S(2).map(a=>S(2).map(y=>(x>>(2*a+y))&1))),mut=JSON.parse(JSON.stringify(ten));mut[1][0][0]=0;
 function partition(F,max){let tested=0,valid=0,first=null,l=Array(F.length).fill(0);
  function rec(i,used){if(i===F.length){tested++;const seen=Array(used).fill(null);for(let x=0;x<F.length;x++){let r=F[x].flat().join("");if(seen[l[x]]!==null&&seen[l[x]]!==r)return;seen[l[x]]=r}valid++;if(!first)first=l.slice();return}
   for(let c=0;c<Math.min(used+1,max);c++){l[i]=c;rec(i+1,Math.max(used,c+1))}
  }rec(0,0);return {tested,valid,first};
 }
 let t=Date.now();const neg=partition(ten,9),pos=partition(ten,10),relaxed=partition(mut,9),partitionMs=Date.now()-t;
 ok(neg.tested===115974&&!neg.valid&&pos.tested===115975&&pos.valid===1&&relaxed.tested===115974&&relaxed.valid===1,"width controls");
 function traverse(F,l,inject){const w=Math.max(...l)+1,T=S(w).map(()=>[0,0]);for(let x=0;x<F.length;x++)for(let a=0;a<2;a++)T[l[x]][a]=1<<(F[x][a][0]+2*F[x][a][1]);const E=l.map(x=>1<<x);if(inject)E[0]|=1<<l[1];let tested=0,bad=0;
  for(let x=0;x<F.length;x++)for(let a=0;a<2;a++)for(let y=0;y<2;y++){let out=0;for(let s=0;s<w;s++)if(E[x]>>s&1)for(let u=0;u<4;u++)if(T[s][a]>>u&1)out|=1<<((u>>y)&1);tested++;if(out!==1<<F[x][a][y])bad++}return {tested,bad};
 }
 const positive=traverse(ten,pos.first,false),control=traverse(mut,relaxed.first,false),broken=traverse(ten,pos.first,true);ok(!positive.bad&&!control.bad&&broken.bad===1,"semantic traversal");
 const largeA=count(A,5,20),largeB=count(B,5,20);ok(largeA.profiles===231&&largeB.profiles===231,"histogram count");
 return {status:"FINITE_PASS",cases,census,valid:String(valid),profiles,bruteMs,countMs,partitionMs,counterexample:{A,B,order:[[1,1],[1,2],[2,1],[2,2]],a,b},neg,pos,relaxed,positive,control,broken,large:{profiles:largeA.profiles,a:String(largeA.sum),b:String(largeB.sum)},totalMs:Date.now()-start};
}
console.log(JSON.stringify(experiment()));
