function research(){
 const start=Date.now(), assert=(x,m)=>{if(!x)throw Error(m)}, pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 let seed=0x12a0c1;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const perms=a=>a.length===0?[[]]:a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
 function group(elements,mul){
  const N=elements.length,F=(1<<N)-1,map=new Map(elements.map((x,i)=>[String(x),i])),M=elements.map(x=>elements.map(y=>map.get(String(mul(x,y)))));assert(M[0].every((x,i)=>x===i),"identity");
  const hs=[];for(let H=1;H<=F;H+=2){let ok=true;for(let i=0;i<N&&ok;i++)if(H>>i&1)for(let j=0;j<N;j++)if((H>>j&1)&&!(H>>M[i][j]&1)){ok=false;break}if(ok)hs.push(H)}
  function coset(H,g){let b=0;for(let i=0;i<N;i++)if(H>>i&1)b|=1<<M[g][i];return b}
  return {N,F,M,hs,coset};
 }
 const Gs=[["S3",group(perms([0,1,2]),(a,b)=>b.map(j=>a[j]))],["D4",group(Array.from({length:8},(_,i)=>[i%4,i>>2]),(a,b)=>[(a[0]+(a[1]?-b[0]:b[0])+4)%4,a[1]^b[1]])]];
 let stats={models:0,contracts:0,terminalChecks:0,fixedChecks:0,oracleStates:0,quotientStates:0,strictStateReduction:0,nonNormalModels:0,oracleMs:0,quotientMs:0};
 function solve(Y,Q,c,s,good){
  const n=c.length,N=Y[0].length,F=(1<<n)-1,all=(1<<N)-1,inf=c.reduce((x,y)=>x+y,0)+1,cache=new Map();
  function direct(B,U,t){
   const q0=Q[31-Math.clz32(B&-B)];let done=true;for(let x=0;x<N;x++)if((B>>x&1)&&Q[x]!==q0){done=false;break}if(done)return 0;
   const k=B+ (1<<N)*(U+(1<<n)*t);if(cache.has(k))return cache.get(k);let v=inf;
   for(let i=0;i<n;i++)if(U>>i&1){let parts=new Map();for(let x=0;x<N;x++)if(B>>x&1)parts.set(Y[i][x],(parts.get(Y[i][x])||0)|(1<<x));let u=U^(1<<i),w=0;for(let b of parts.values())w=Math.max(w,direct(b,u,t));if(t)w=Math.max(w,direct(B,u,t-1));v=Math.min(v,inf,c[i]+w)}
   cache.set(k,v);return v;
  }
  let now=Date.now(),d=direct(all,F,s),dm=Date.now()-now,states=cache.size;if(!good)return {d,states,dm};
  const mc=new Map();function quotient(P,U,t){if(good[P])return 0;const k=P+(1<<n)*(U+(1<<n)*t);if(mc.has(k))return mc.get(k);let v=inf;for(let i=0;i<n;i++)if(U>>i&1){let b=1<<i,w=quotient(P|b,U^b,t);if(t)w=Math.max(w,quotient(P,U^b,t-1));v=Math.min(v,inf,c[i]+w)}mc.set(k,v);return v}
  now=Date.now();let z=quotient(0,F,s),qm=Date.now()-now;return {d,z,states,qs:mc.size,dm,qm};
 }
 function model(G,Hs,K,c){
  const {N,F,coset}=G,n=Hs.length,L=1<<n,Y=Hs.map(H=>Array.from({length:N},(_,g)=>coset(H,g))),Q=Array.from({length:N},(_,g)=>coset(K,g)),good=Array(L).fill(false);
  stats.models++;if(Hs.some(H=>Array.from({length:N},(_,g)=>{let inv=G.M[g].indexOf(0),Z=0;for(let i=0;i<N;i++)if(H>>i&1)Z|=1<<G.M[G.M[g][i]][inv];return Z!==H}).some(Boolean)))stats.nonNormalModels++;
  for(let P=0;P<L;P++){let I=F;for(let i=0;i<n;i++)if(P>>i&1)I&=Hs[i];good[P]=(I&~K)===0;
   for(let x=0;x<N;x++){let same=true;for(let y=0;y<N;y++)if(Q[x]!==Q[y]&&Y.every((row,i)=>!(P>>i&1)||row[x]===row[y])){same=false;break}assert(same===good[P],"terminal");stats.terminalChecks++}
  }
  for(let P=0;P<L;P++){let root=Infinity,pair=Infinity;for(let x=0;x<N;x++)for(let y=x+1;y<N;y++)if(Q[x]!==Q[y]){let D=0;for(let i=0;i<n;i++)if((P>>i&1)&&Y[i][x]!==Y[i][y])D++;pair=Math.min(pair,D);if(x===0)root=Math.min(root,D)}assert(root===pair,"root distance");for(let s=0;s<=2;s++)for(let e=0;e<=1;e++){let brute=true;for(let x=0;x<N&&brute;x++)for(let y=x+1;y<N&&brute;y++)if(Q[x]!==Q[y]){let dist=0;for(let i=0;i<n;i++)if((P>>i&1)&&Y[i][x]!==Y[i][y])dist++;if(dist<=2*e+s)brute=false}assert(brute===(root>2*e+s),"mixed-distance");stats.fixedChecks++}}
  for(let s=0;s<=2;s++){let a=solve(Y,Q,c,s,good);assert(a.d===a.z,"minimax");stats.contracts++;stats.oracleStates+=a.states;stats.quotientStates+=a.qs;stats.oracleMs+=a.dm;stats.quotientMs+=a.qm;if(a.qs<a.states)stats.strictStateReduction++}
 }
 for(const [name,G] of Gs){for(let t=0;t<100;t++){let n=2+rnd(5),Hs=Array.from({length:n},()=>G.hs[rnd(G.hs.length)]),K=G.hs[rnd(G.hs.length)],c=Hs.map(()=>1+rnd(7));model(G,Hs,K,c)}}
 const S=Gs[0][1],Hs=S.hs.filter(H=>pop(H)===2),Q=Array.from({length:S.N},(_,g)=>g),Y=Hs.map(H=>Array.from({length:S.N},(_,g)=>S.coset(H,g))),good=Array.from({length:8},(_,m)=>pop(m)>=2);
 assert(Hs.length===3,"three reflections");const ex=[0,1,2].map(s=>solve(Y,Q,[1,1,1],s,good));assert(ex[0].d===2&&ex[1].d===3&&ex[2].d===4,"S3 example");
 let binaryRepresentations=0;for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++)for(let q=1;q<8;q++){const v=[a,b,c];if(v.every(x=>x!==q)&&((a^b)===q)&&((a^c)===q)&&((b^c)===q))binaryRepresentations++}assert(binaryRepresentations===0,"binary parity contradiction");
 let x=Array.from({length:64},(_,i)=>i),MY=[x.map(i=>i>>4),...[0,1,2,3].map(j=>x.map(i=>(i>>j)&1))],MQ=x.map(i=>(i>>(i>>4))&1);
 let fixed=Infinity,uniformViolations=0;for(let P=0;P<32;P++){let fibres=new Map();for(let j=0;j<64;j++){let key=MY.filter((_,i)=>P>>i&1).map(r=>r[j]).join(",");fibres.set(key,(fibres.get(key)||0)|(1<<MQ[j]))}let d=[...fibres.values()].map(v=>v!==3);if(d.every(Boolean))fixed=Math.min(fixed,pop(P));if(d.some(Boolean)&&!d.every(Boolean))uniformViolations++}
 assert(fixed===5&&uniformViolations>0,"multiplexer");
 return {status:"ANALYTIC_PLUS_FINITE_NOT_FORMAL",stats,groups:Gs.map(([name,G])=>({name,order:G.N,subgroups:G.hs.length})),countermodels:{S3:{costs:[1,1,1],optimum:[2,3,null],binaryParityRepresentations:binaryRepresentations},multiplexer:{states:64,fixed,adaptive:2,nonuniformSubsets:uniformViolations}},elapsedMs:Date.now()-start};
}
console.log(JSON.stringify(research(),null,2));
/*
NX-01 P3, 2026-12-07. Parent 819132b0e5fe1f4f4bcd5830add7dce7aff4cf4b. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27. ANALYTIC_PLUS_FINITE_NOT_FORMAL. No priority or performance claim.
Typed profile: finite nonempty G-set X with transitive action, deterministic nondestructive one-shot labelled observations f_i and query q, equivariant maps to G-sets; state-independent positive paid costs, globally bounded visible erasures. Fix x0. H_i=Stab(f_i(x0)), K=Stab(q(x0)). Sufficient iff intersection of H_i for i in P is contained in K: any state is gx0; simultaneous equality of observations for gx0,hx0 iff g^-1 h belongs to all H_i; query equality iff it belongs to K. All nonempty fibres of a successful label set are related by a group translation; remaining experiments and target transformed equivariantly, costs/remaining erasure budgets invariant. Backward induction gives the exact status-only recurrence V(P,E)=0 if sufficient, otherwise min_i c_i+max(V(P+i,E),V(P,E+i)) with failure branch allowed iff |E|<s; no unused labels gives infinity. The actual target value still needs the successful output values. More generally uniform terminal determinacy across fibres for every successful label set suffices by induction even without a group, since all nonempty success branches have same remaining cost. Without it, use actual version space. The multiplexer has 64 states (four independent data bits and 4-valued selector); fixed optimum 5 from exhaustive subsets, adaptive 2 by reading selector and indexed bit; one observation cannot compute target. S3 three order-two subgroups and identity target: any two suffice, none alone; no binary single-target linear parity representation on same three labels, since a+b=a+c=b+c=q nonzero is impossible. This is not a claim that nonbinary objects cannot be encoded in bits.

Static arbitrary-alphabet exact query recovery under <=s known erasures and <=e substitutions iff every pair differing in query has Hamming distance >s+2e. Necessity: delete up to s unequal coordinates, split remaining unequal positions between two error patterns of size <=e. Sufficiency: any common received record implies distance <=s+2e. Transitivity and equivariance reduce pair search to x0 vs other states with different query. Tests compare pair-distance predicates, not exhaustive corrupted transcripts. No adaptive silent-error or quantum guarantee. Generalized probabilistic extension proposed only: experiment instruments produce outcome plus next state, protocol budget pseudometric sup over total variation of transcript laws for identical protocol; triangle follows from TV triangle, budget monotonicity from nested feasible sets. No physical data collected.

Literature checked AFTER first test: Lenz et al. Function-Correcting Codes https://arxiv.org/abs/2102.03094 ; Ravindran and Barto, Symmetries and Model Minimization in MDPs https://dsai.iitm.ac.in/~ravi/papers/TR01-43.pdf ; operational theory distinguishability https://doi.org/10.1088/1367-2630/16/12/123029 . Underlying group actions, Hamming bounds and symmetry reduction are classical; no claim of discovery priority. Earlier paid erasure factorization is imported only if its support-profile conditions are separately verified. No actual Corsa/Olivia; no formal kernel, OMEGA-006 provenance UNKNOWN, G0 OPEN, G1 LOCKED, NX-01 PARTIAL. Finite models use small S3 and D4 cosets, seeded sampling with possible duplicates. Direct solver and quotient use distinct recurrences but share source construction. Timings are single-run solve-only, excluding full preprocessing and equal-assurance receiver. Peak RAM, energy, discovery, dependency checking, physical measurement and strongest baseline NOT MEASURED. NEXT: bind independently checked action/equivariance certificate to source observations; test nontransitive orbits with fibre-aware DP and compare equal assurance. No merge.
Actual repeat output:
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "stats": {
    "models": 200,
    "contracts": 600,
    "terminalChecks": 33808,
    "fixedChecks": 28512,
    "oracleStates": 35170,
    "quotientStates": 15441,
    "strictStateReduction": 491,
    "nonNormalModels": 171,
    "oracleMs": 151,
    "quotientMs": 18
  },
  "groups": [
    {
      "name": "S3",
      "order": 6,
      "subgroups": 6
    },
    {
      "name": "D4",
      "order": 8,
      "subgroups": 10
    }
  ],
  "countermodels": {
    "S3": {
      "costs": [
        1,
        1,
        1
      ],
      "optimum": [
        2,
        3,
        null
      ],
      "binaryParityRepresentations": 0
    },
    "multiplexer": {
      "states": 64,
      "fixed": 5,
      "adaptive": 2,
      "nonuniformSubsets": 15
    }
  },
  "elapsedMs": 312
}
*/
