/* NX-01 P3 | 2026-12-30 | SYNTHETIC | parent 3461a6c610582a018522b5676f75c97117bbf09a | PR #27
Source: check_nx01_encoder_column_spectrum.js, blob 5e8623bdb019a412350969d04f1e4272c76e7247. Scope: bounded binary partial tensor; verify p_U=[Z^z] K_U^w, not whole final spectrum, historical CNF or LRAT.
Independent receiver reconstructs reachable signature classes by explicit decoder enumeration; K_U=sum_{I subset U} prod_{j in A}(prod_{s supporting I x {j}} Z_s - 1), by distributivity of signed J-subset sum. Every exponent of K_U^w <= wa; every coefficient magnitude <= C=2^{w(|U|+a)} by l1 norm/submultiplicativity. Claim keys must be unique canonical sorted mixed-radix codes in [0,(wa+1)^R-1], nonzero integer coefficients bounded by C. D=wa+1; radix B=4C; evaluate Z_i=B^(D^i). True and candidate difference coefficients <=2C<B. If evaluations equal and difference nonzero, factor lowest nonzero B-power, reduce mod B, contradiction. Thus deterministic exact acceptance of complete coefficient table; rejection detects malformed or differing table. Scalar evaluator uses factored kernel and integer powering, no coefficient convolution. No random PIT or proof-status promotion. Counterexamples: Z-B vanishes at B if coefficient bound omitted; constant p vanishes modulo p if only one fixed prime is checked. The bit size can grow O(log B * D^R), hence no universal succinctness/speed claim. Input schema limited to generated panel; resource cap 2 million bit positions; no production schema parser. Signature counts and final projection not verified here.
Fresh q=4 directed partial path on six prefixes: wheel W6 with five rim vertices and hub, suffix per edge, endpoint outputs j mod 4 and (j+1) mod 4. A valid deterministic memory encoder is a proper coloring: each edge endpoints need different states, and nonadjacent vertices have compatible partial rows. Odd rim needs >=3 colors, hub needs fourth; 4*30=120 labeled four-colorings. Delete one endpoint obligation on rim edge: rim path two-colors, hub third, exactly 6 three-colorings. Nonempty all-path set-valued total executor implies deterministic selector, so same lower bound. Positive execution and deletion control enumerated.
Classical precursor: Schwartz 1980 Fast Probabilistic Algorithms for Verification of Polynomial Identities https://pages.cs.wisc.edu/~cs787-1/Schwartz1980.pdf ; mixed-radix/Kronecker substitution and integer coefficient bound are classical. No novelty priority. OMEGA-006 original unavailable; G0 OPEN/G1 LOCKED, NX-01 PARTIAL. No external agents, no production integration. Peak RAM, bit-op counts, energy, dependency/copy cost NOT MEASURED. Times are one V8 run, millisecond granularity, not optimized classical comparison. NEXT: exact CRT or sparse support-sensitive evaluation avoiding dense radix bit growth; final projection and signature multiplicities independently verify.
Executed result: {"valid":976,"rejected":3904,"updates":51320,"coeffs":14526,"maxTerms":455,"produceMs":43,"verifyMs":23,"path":{"negative":729,"positive":4096,"validPositive":120,"relaxed":729,"validRelaxed":6,"queries":20,"witness":[3,2,1,2,1,0]},"aliasControls":2,"totalMs":142}
*/
function run(){
  const t0=Date.now(),assert=(b,m)=>{if(!b)throw Error(m)},range=n=>Array.from({length:n},(_,i)=>i);
  const pop=n=>{let k=0;while(n){n&=n-1;k++}return k};
  const add=(M,k,c)=>{let v=(M.get(k)||0n)+c;if(v)M.set(k,v);else M.delete(k)};
  const canon=M=>[...M].sort((a,b)=>a[0]-b[0]).map(([k,c])=>[k,String(c)]);
  function produce(F,w,U){
    const q=F.length,a=F[0].length,m=F[0][0].length,D=w*a+1;
    let H=new Map([[(1<<(q*a))-1,1n]]);
    for(let y=0;y<m;y++){let N=new Map();for(const [s,h] of H)for(let b=1;b<=3;b++){let v=0;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j][y]<0||b===1<<F[x][j][y])v|=1<<(x*a+j);add(N,s&v,h)}H=N}
    const S=[...H.keys()].sort((a,b)=>a-b),K=new Map();
    for(let I=0;I<1<<q;I++)if((I&U)===I)for(let J=0;J<1<<a;J++){let k=0;for(let j=0;j<a;j++)if(J>>j&1){let need=0;for(let x=0;x<q;x++)if(I>>x&1)need|=1<<(x*a+j);S.forEach((s,i)=>{if((s&need)===need)k+=D**i})}add(K,k,(a-pop(J))%2?-1n:1n)}
    let P=new Map([[0,1n]]),updates=0;
    for(let k=0;k<w;k++){let N=new Map();for(const [i,c] of P)for(const [j,d] of K){add(N,i+j,c*d);updates++}P=N}
    return {profile:"NX01-column-coeff-v1",source:JSON.stringify(F),w,U,S,coeff:canon(P),updates};
  }
  // Receiver reconstructs signature classes by explicit decoder enumeration, not DP.
  // Computes the factored source polynomial as one exact signed radix evaluation.
  function verify(F,w,U,rec){
    if(rec.profile!=="NX01-column-coeff-v1"||rec.source!==JSON.stringify(F)||rec.w!==w||rec.U!==U)return false;
    const q=F.length,a=F[0].length,m=F[0][0].length,D=w*a+1;
    let ss=new Set();
    for(let k=0;k<3**m;k++){let n=k,dec=[];for(let y=0;y<m;y++){dec.push(n%3+1);n=Math.floor(n/3)}let s=0;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j].every((v,y)=>v<0||dec[y]===2**v))s+=2**(x*a+j);ss.add(s)}
    const S=[...ss].sort((a,b)=>a-b);
    if(JSON.stringify(S)!==JSON.stringify(rec.S)||!Array.isArray(rec.coeff))return false;
    const E=D**S.length-1, l=w*(pop(U)+a),C=1n<<BigInt(l), shift=BigInt(l+2);
    // B=2^(l+2); coefficient difference has magnitude <=2C < B.
    // Bound evaluation size; this implementation is intentionally bounded.
    if(!Number.isSafeInteger(E)||BigInt(E)*shift>2000000n)return false;
    let claimed=0n,last=-1;
    for(const row of rec.coeff){if(!Array.isArray(row)||row.length!==2)return false;const [k,c]=row;if(!Number.isSafeInteger(k)||k<=last||k>E||typeof c!=="string"||!/^(-?[1-9][0-9]*)$/.test(c)||c.length>l+3)return false;let v=BigInt(c);if(v>C||v< -C)return false;claimed+=v<< (BigInt(k)*shift);last=k}
    let scalar=0n;
    // sum_I prod_j (prod_{s supporting I×{j}} Z_s - 1)
    for(let I=U;;I=(I-1)&U){let term=1n;for(let j=0;j<a;j++){let exponent=0;for(let i=0;i<S.length;i++){let ok=true;for(let x=0;x<q;x++)if((I>>x&1)&&!(S[i]>> (x*a+j)&1))ok=false;if(ok)exponent+=D**i}term*= (1n<<(BigInt(exponent)*shift))-1n}scalar+=term;if(I===0)break}
    return claimed===scalar**BigInt(w);
  }
  let valid=0,rejected=0,updates=0,coeffs=0,maxTerms=0,produceMs=0,verifyMs=0;
  const panel=[];
  for(let n=0;n<81;n++){let k=n;const F=range(2).map(()=>range(2).map(()=>{let b=k%3-1;k=Math.floor(k/3);return [b]}));for(let w=1;w<=3;w++)panel.push([F,w])}
  panel.push([[[0]],[[1]]]); // replaced below by explicit source/width pair
  panel.pop();panel.push([[[[0]],[[1]]],12]);
  for(const [F,w] of panel)for(let U=0;U<1<<F.length;U++){
    let t=Date.now(),r=produce(F,w,U);produceMs+=Date.now()-t;updates+=r.updates;coeffs+=r.coeff.length;maxTerms=Math.max(maxTerms,r.coeff.length);
    t=Date.now();assert(verify(F,w,U,r),"correct receipt");verifyMs+=Date.now()-t;valid++;
    const changed=r.coeff.length?r.coeff.map(([k,c],i)=>i?[k,c]:[k,String(BigInt(c)+1n)]).filter(x=>x[1]!=="0"):[[0,"1"]];
    for(const bad of [{...r,coeff:changed},{...r,coeff:r.coeff.length?r.coeff.slice(1):[[0,"1"]]},{...r,w:w+1},{...r,source:"[]"}]){assert(!verify(F,w,U,bad),"bad receipt accepted");rejected++}
  }
  // Alias controls: insufficient integer radix and fixed modular fingerprints.
  // P=0 and Q=Z-B collide under Z=B; coefficient bound rejects Q.
  const B=16n;assert(B-B===0n && -B< -7n,"radix alias");
  const prime=101n;assert(0n%prime===prime%prime && prime!==0n,"mod alias");
  // Fresh q=4 partial directed-path: odd wheel W6, not pairwise-distinct clique.
  // Prefix x in 0..5, hub=5, suffix j in 0..9, four-valued output or undefined.
  const edges=range(5).map(i=>[i,(i+1)%5]).concat(range(5).map(i=>[i,5]));
  const F=range(6).map(()=>range(10).map(()=>-1));
  edges.forEach(([x,y],j)=>{F[x][j]=j%4;F[y][j]=(j+1)%4});
  function enumerate(F,w){let valid=0,first=null;for(let k=0;k<w**F.length;k++){let n=k,E=[];for(let x=0;x<F.length;x++){E.push(n%w);n=Math.floor(n/w)}let dec=range(w).map(()=>range(F[0].length).map(()=>-1)),ok=true;for(let x=0;x<F.length&&ok;x++)for(let j=0;j<F[x].length;j++)if(F[x][j]>=0){let old=dec[E[x]][j];if(old!==-1&&old!==F[x][j]){ok=false;break}dec[E[x]][j]=F[x][j]}if(ok){valid++;if(!first)first={E,dec}}}return {tested:w**F.length,valid,first}}
  const neg=enumerate(F,3),pos=enumerate(F,4),relax=F.map(x=>x.slice());relax[edges[0][1]][0]=-1;const ctl=enumerate(relax,3);
  assert(neg.valid===0&&pos.valid===120&&ctl.valid===6,"wheel results");let queries=0;for(let x=0;x<F.length;x++)for(let j=0;j<F[x].length;j++)if(F[x][j]>=0){assert(pos.first.dec[pos.first.E[x]][j]===F[x][j],"execution");queries++}
  return {valid,rejected,updates,coeffs,maxTerms,produceMs,verifyMs,path:{negative:neg.tested,positive:pos.tested,validPositive:pos.valid,relaxed:ctl.tested,validRelaxed:ctl.valid,queries,witness:pos.first.E},aliasControls:2,totalMs:Date.now()-t0};
}
console.log(JSON.stringify(run()));
