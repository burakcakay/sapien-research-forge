/* NX-01 P3 | 2026-12-30 | parent aae7ed35d50292f2ecffdf89e744939b0329c6e5; draft PR #27.
Synthetic continuation of check_nx01_three_read_decoder_histogram.js. F:X x A x Y -> {0,1} or undefined. All transitions/output sets nonempty; universal correctness on defined cells. No original OMEGA-006/LRAT/formal proof, G0 OPEN/G1 LOCKED, NX-01 PARTIAL.
Theorem: Let L=X x A, M_y(b) subset L mark obligations satisfied by output set b at coordinate y (undefined always compatible). The full decoder signature is s(d)=intersection_y M_y(d_y). Starting H_0(L)=1, update H_{y+1}(s)=sum_{u,b:u intersect M_y(b)=s} H_y(u). Induction counts exactly the decoder prefixes with each signature. Thus all decoder types are grouped WITHOUT enumerating 3^|Y| tuples. For each I subset X and a, compatibility is I x {a} subset s; conditional number of compatible labeled terminal states is c_h(I,a)=sum_{s superset I x {a}} h_s. The previous weighted cover formula is unchanged except histogram weight v!/prod h_s! * prod H_m(s)^h_s, by choosing labeled signature classes then actual decoders independently. Dead states included. Exact count, not lossless reconstruction. The signature quotient is coarsest for preserving each individual singleton compatibility query: distinct signatures have a differing bit (x,a), a separating query. Not a proof of minimality for aggregate count-only queries or arbitrary compositions. Width q-1 lower bound in the fresh partial pair-probe model follows from all-path correctness: any deterministic selector induces a partition into conflict-free blocks; complete conflict graph requires q blocks. Deleting one cell removes exactly one edge; the positive merged partition is explicitly executed. 
Arithmetic candidate bound: O(3*m*2^L) signature-map updates and O(2^L) entries, or O(3*sum_j |support H_j|) actual updates, plus mask construction O(3*m*L). BigInt masks and multiplicity bit costs separate. Worst case 2^L signatures attained by one independent probe per obligation (each requires 0), so not uniformly polynomial in L. For fixed final signature count R, histograms binom(v+R-1,R-1); still combinatorial. This does not imply total runtime speedup. Timings coarse Date.now single V8 run; peak actual RAM, bit ops, energy, dependencies, physical copy, discovery cost NOT MEASURED. 
Classical precursor: Milch et al., Lifted Probabilistic Inference with Counting Formulas, AAAI 2008 https://ocs.aaai.org/Library/AAAI/2008/aaai08-168.php ; Gribkoff et al., UAI 2014 https://proceedings.mlr.press/r12/gribkoff14a.html . No academic priority claim. Explicit decoder enumeration independently checks signature multiplicities; direct path traversal independent of count routine. Full and reduced histogram counts share weighted cover implementation. No other agents run.
NEXT: distinguish minimum singleton-compatibility quotient from minimum aggregate-count continuation representation; synthesize independent certificate checker and exact cost panel. 
Executed output: {"signatureCases":6561,"pairs":52056,"counts":1144,"fullProfiles":30888,"quotientProfiles":9430,"bruteCases":68,"census":1017756,"fullMs":964,"quotientMs":190,"bruteMs":2980,"neg":{"tested":678569,"valid":0,"first":null,"conflicts":55},"pos":{"tested":678570,"valid":1,"first":[0,1,2,3,4,5,6,7,8,9,10],"conflicts":55},"relaxed":{"tested":678569,"valid":1,"first":[0,0,1,2,3,4,5,6,7,8,9],"conflicts":54},"positive":{"tested":110,"bad":0},"control":{"tested":109,"bad":0},"broken":{"tested":110,"bad":1},"large":{"types":"3486784401","classes":16,"peak":16,"updates":813,"histogramsV20":"3247943160"},"wrongMerge":{"correct":"1","incorrect":"3"},"totalMs":9300}
*/
function experiment(){
 const assert=(b,m)=>{if(!b)throw Error(m)}, S=n=>Array.from({length:n},(_,i)=>i), start=Date.now();
 const add=(M,k,v)=>M.set(k,(M.get(k)||0n)+v);
 function signatures(F){const q=F.length,a=F[0].length,m=F[0][0].length,L=q*a;
  let M=new Map([[(1n<<BigInt(L))-1n,1n]]), peak=1,updates=0;
  for(let y=0;y<m;y++){const masks=[1,2,3].map(b=>{let u=0n;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j][y]<0||b===1<<F[x][j][y])u|=1n<<BigInt(x*a+j);return u});
   const next=new Map();for(const [u,n] of M)for(const v of masks){add(next,u&v,n);updates++}M=next;peak=Math.max(peak,M.size);
  }return {M,peak,updates};
 }
 function explicit(F){const q=F.length,a=F[0].length,m=F[0][0].length,M=new Map(),types=[];
  for(let z=0;z<3**m;z++){let t=z;const d=S(m).map(()=>{let b=t%3+1;t=Math.floor(t/3);return b});let u=0n;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(d.every((b,y)=>F[x][j][y]<0||b===1<<F[x][j][y]))u|=1n<<BigInt(x*a+j);add(M,u,1n);types.push([u,1n])}
  return {M,types};
 }
 function count(F,w,v,types){const q=F.length,a=F[0].length,L=1<<q, h=S(types.length).map(()=>0), fact=[1n];for(let i=1;i<=v;i++)fact.push(fact[i-1]*BigInt(i));let total=0n,profiles=0;
  const needed=S(L).map(I=>S(a).map(j=>S(q).reduce((p,x)=>p|(I>>x&1?1n<<BigInt(x*a+j):0n),0n)));
  function rec(i,left){if(i+1<types.length){for(let j=0;j<=left;j++){h[i]=j;rec(i+1,left-j)}return}h[i]=left;profiles++;
   let B=needed.map(row=>row.reduce((p,u)=>p*((1n<<BigInt(types.reduce((n,[s],t)=>n+((s&u)===u?h[t]:0),0)))-1n),1n));
   for(let x=0;x<q;x++)for(let I=0;I<L;I++)if(I>>x&1)B[I]+=B[I^(1<<x)];
   let value=0n;for(let I=0;I<L;I++){let parity=q;for(let j=I;j;j&=j-1)parity--;value+=(parity%2?-1n:1n)*B[I]**BigInt(w)}
   let den=1n,mul=1n;for(let t=0;t<h.length;t++){den*=fact[h[t]];mul*=types[t][1]**BigInt(h[t])}total+=value*(fact[v]/den)*mul;
  }rec(0,v);return {total,profiles};
 }
 function brute(F,w,v){const q=F.length,a=F[0].length,m=F[0][0].length, e=(1<<w)-1,t=(1<<v)-1, vals=(z,b,n)=>S(n).map(()=>{let x=z%b+1;z=Math.floor(z/b);return x});let n=0n,census=0;
  for(let i=0;i<e**q;i++){let E=vals(i,e,q);for(let j=0;j<t**(w*a);j++){let T=vals(j,t,w*a);for(let k=0;k<3**(v*m);k++){let D=vals(k,3,v*m);census++;let good=true;for(let x=0;x<q&&good;x++)for(let j=0;j<a&&good;j++)for(let y=0;y<m&&good;y++){if(F[x][j][y]<0)continue;let out=0;for(let s=0;s<w;s++)if(E[x]>>s&1)for(let u=0;u<v;u++)if(T[s*a+j]>>u&1)out|=D[u*m+y];if(out!==1<<F[x][j][y])good=false}if(good)n++}}}return {n,census};
 }
 let signatureCases=0,pairs=0,counts=0,fullProfiles=0,quotientProfiles=0,bruteCases=0,census=0,fullMs=0,quotientMs=0,bruteMs=0;
 function table(z){return S(2).map(()=>S(2).map(()=>S(2).map(()=>{let x=z%3-1;z=Math.floor(z/3);return x})))}
 for(let z=0;z<6561;z++){let F=table(z),d=signatures(F),e=explicit(F);assert(d.M.size===e.M.size&&[...e.M].every(([k,v])=>d.M.get(k)===v),"signature multiplicity");signatureCases++;
  let keys=[...d.M.keys()];for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){let k=keys[i]^keys[j];let bit=k&(-k);assert((keys[i]&bit)!==(keys[j]&bit),"singleton witness");pairs++}
  if(z%23===0){for(let w=1;w<=2;w++)for(let v=1;v<=2;v++){let t=Date.now(),b=count(F,w,v,e.types);fullMs+=Date.now()-t;t=Date.now();let c=count(F,w,v,[...d.M]);quotientMs+=Date.now()-t;assert(b.total===c.total,"quotient count");counts++;fullProfiles+=b.profiles;quotientProfiles+=c.profiles;
    if(z%391===0){t=Date.now();let r=brute(F,w,v);bruteMs+=Date.now()-t;assert(r.n===c.total,"direct traversal");bruteCases++;census+=r.census}
  }}
 }
 // Fresh partial 11-input model, one probe per pair, not a full binary code table.
 const q=11,edges=[];for(let x=0;x<q;x++)for(let y=x+1;y<q;y++)edges.push([x,y]);
 const F=S(q).map(x=>edges.map(([u,v])=>x===u?0:x===v?1:-1)), G=F.map(r=>r.slice());G[1][0]=-1;
 function partition(F,max){let tested=0,valid=0,first=null,l=S(q).map(()=>0), conflicts=[];for(let i=0;i<q;i++)for(let j=i+1;j<q;j++)if(F[i].some((b,k)=>b>=0&&F[j][k]>=0&&b!==F[j][k]))conflicts.push([i,j]);
  function rec(i,used){if(i===q){tested++;if(conflicts.some(([a,b])=>l[a]===l[b]))return;valid++;if(!first)first=l.slice();return}for(let c=0;c<Math.min(used+1,max);c++){l[i]=c;rec(i+1,Math.max(used,c+1))}}
  rec(0,0);return {tested,valid,first,conflicts:conflicts.length};
 }
 const neg=partition(F,10),pos=partition(F,11),relaxed=partition(G,10);
 assert(neg.valid===0&&pos.valid===1&&relaxed.valid===1&&neg.tested===678569&&pos.tested===678570,"width");
 function traverse(F,l,mut){const D=S(Math.max(...l)+1).map(()=>S(edges.length).map(()=>0));for(let x=0;x<q;x++)for(let y=0;y<edges.length;y++)if(F[x][y]>=0)D[l[x]][y]=F[x][y];let tested=0,bad=0;
  for(let x=0;x<q;x++)for(let y=0;y<edges.length;y++)if(F[x][y]>=0){let out=1<<D[l[x]][y];if(mut&&x===0)out|=1<<D[l[1]][y];tested++;if(out!==1<<F[x][y])bad++}return {tested,bad};
 }
 const positive=traverse(F,pos.first,false),control=traverse(G,relaxed.first,false),broken=traverse(F,pos.first,true);assert(!positive.bad&&!control.bad&&broken.bad>0,"traversal");
 // 20 probes, 4 singleton obligations, only first 4 probes constrain distinct obligations.
 const large=S(2).map(x=>S(2).map(a=>S(20).map(y=>y===2*x+a?0:-1))),d=signatures(large);assert(d.M.size===16&&[...d.M.values()].reduce((a,b)=>a+b,0n)===3n**20n,"large signature mass");
 // Wrong merge: one state, decoder 0 or {0,1}, one defined 0; only 0 is compatible.
 const small=[[[0]]], p=count(small,1,1,[...signatures(small).M]);assert(p.total===1n,"negative merge control");const wrong=count(small,1,1,[[1n,3n]]);assert(wrong.total===3n,"wrong merge");
 return {signatureCases,pairs,counts,fullProfiles,quotientProfiles,bruteCases,census,fullMs,quotientMs,bruteMs,neg,pos,relaxed,positive,control,broken,large:{types:String(3n**20n),classes:d.M.size,peak:d.peak,updates:d.updates,histogramsV20:String((()=>{let n=1n;for(let i=1n;i<=15n;i++)n=n*(20n+i)/i;return n})())},wrongMerge:{correct:String(p.total),incorrect:String(wrong.total)},totalMs:Date.now()-start};
}
console.log(JSON.stringify(experiment()));
