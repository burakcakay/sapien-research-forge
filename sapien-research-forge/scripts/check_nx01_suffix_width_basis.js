/* NX-01 P3 | 2026-12-30 | parent 313073acf4f3d9b41ce3fb528faa228129a5d2a0; draft PR #27.
Prior script blob 81984dbcbc26943b04f6dca57c3b95b51d4c9479. Main base 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. All-live, total nonempty set-valued transitions, universal correctness, fixed residual graph, finite width alphabet W and fixed horizon. States are positive labeled residual multiplicity profiles whose sum is in W. A_t(c,r) counts symbols taking residual c to r. n=A_t^T p. T_t(w)[p,h]=1_{sum h=w} multinomial(w;h) product M(n_r,h_r), with M the no-zero-row/column incidence matrix count. No dead rows in this contract. Terminal vector 1 means no more free layers, fixed output behavior.
THEOREM (analytic proof candidate): Let V_d=span{1} over Q, V_t=span{T_t(w)v:w in W,v in V_{t+1}}. By backward induction V_t is exactly the span of actual suffix schedule count vectors. Thus p,p' have identical counts on EVERY admitted suffix schedule iff (e_p-e_p') annihilates a basis of V_t. Retain actual schedule words for independent separating witnesses; verify basis vectors against counts and span closure for each generator. Minimal number of linearly independent scalar measurements for arbitrary rational signed profile mixtures is dim V_t (rank-nullity), not necessarily minimal number of queries to distinguish just individual profiles. At most N=|S| basis vectors per layer. At most d |W| N matrix-vector candidates and O(d |W| N^3) dense rational arithmetic operations given matrices, including elimination (bit cost separate); matrix construction and storage separate. Explicit profile domain can grow combinatorially, arbitrary/unbounded widths not covered. This is count-query sufficiency, not lossless transition recovery. A finite certificate does not close Q-LANG G0.
Experiment: maps with 2 distinct binary residual rows, W={2,3,4}; two-stage all pairs + selected three-stage graphs; independent direct incidence matrix row-mask enumeration for matrix entries, exhaustive admitted schedule count comparison, and value mutation. Synthetic 8 residuals, 3 binary suffix probes (bit projections), seven-state deterministic selector census and positive control. Not original OMEGA-006 or LRAT. Independent application of classical weighted automata linear-span method (Tzeng 1992 https://doi.org/10.1137/0221017). No priority claim, formal proof, other agent invocation or general speedup. RAM, bit cost, energy, dependency, physical copying, discovery and phase-separated runtime NOT MEASURED.
Actual isolated JS execution: {"status":"FINITE_PASS","states":[[1,1],[1,2],[2,1],[1,3],[2,2],[3,1]],"graphs":156,"blockChecks":24,"matrixEntries":1296,"pairChecks":2340,"eq":120,"neq":2220,"probes":2046,"referenceWords":1620,"certChecks":156,"mutRejected":156,"maxDim":6,"proper":156,"example":{"graph":[[[1,0],[0,0]],[[1,0],[0,0]]],"profiles":[[1,2],[2,1]],"widths":[3,2],"counts":["1452","516"],"dimensions":[6,3,1]},"selectors":5764801,"valid":0,"positive":24,"bad":1,"totalMs":9026}
AUDIT CORRECTION: Original isolated run positive output compared the same expression twice; that was not an independent execution control. The negative selector census and suffix basis results are unchanged. Replaced the positive control with explicit first/second relation traversal vs arithmetic bit oracle; separately executed corrected control: {"positive":24,"bad":1}. Full suite not rerun after this localized correction. Prior commit a13fdecb3f445fdf70bc1ced9dfa5fd0ba089877 preserves original evidence. The verifier shares the exact elimination routine with construction, so independent matrix census is not a fully independent proof kernel.
NEXT: characterize count equivalence for unbounded widths without explicitly enumerating profile domain; compare independent classical weighted-automaton baseline. NX-01 PARTIAL, G0 OPEN/G1 LOCKED. No merge.
*/
console.log(JSON.stringify((function experiment(){
 const assert=(b,m)=>{if(!b)throw Error(m)}, now=()=>Date.now(), start=now();
 const W=[2,3,4], S=W.flatMap(w=>Array.from({length:w-1},(_,i)=>[i+1,w-i-1]));
 const B=(n,k)=>{let z=1n;for(let j=1;j<=k;j++)z=z*BigInt(n-j+1)/BigInt(j);return z};
 const M=(n,m)=>{let z=0n;for(let j=0;j<=m;j++)z+=(j%2?-1n:1n)*B(m,j)*((1n<<BigInt(m-j))-1n)**BigInt(n);return z};
 const bruteM=(n,m)=>{let count=0n,b=(1<<m)-1;for(let i=0;i<b**n;i++){let x=i,u=0;for(let j=0;j<n;j++){u|=1+x%b;x=Math.floor(x/b)}if(u===b)count++}return count};
 let blockChecks=0; for(let n=1;n<=8;n++)for(let m=1;m<=3;m++) {assert(M(n,m)===bruteM(n,m),"block census");blockChecks++}
 const maps=[];for(let x=0;x<16;x++){let a=[x&1,x>>1&1],b=[x>>2&1,x>>3&1];if(a.join()!=b.join())maps.push([a,b])}
 const build=(g,w,mm)=>S.map(p=>{let n=[0,0];for(let c=0;c<2;c++)for(let a of g[c])n[a]+=p[c];return S.map(h=>h[0]+h[1]===w?B(w,h[0])*mm(n[0],h[0])*mm(n[1],h[1]):0n)});
 const matrices=maps.map(g=>W.map(w=>build(g,w,M)));
 const refMatrices=maps.map(g=>W.map(w=>build(g,w,bruteM)));
 // independent block census only for widths <=4, max block multiplicity <=3.
 assert(JSON.stringify(matrices,(_,v)=>typeof v==="bigint"?String(v):v)===JSON.stringify(refMatrices,(_,v)=>typeof v==="bigint"?String(v):v),"independent matrix equality");
 const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0n), mul=(T,v)=>T.map(r=>dot(r,v));
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){let r=a%b;a=b;b=r}return a};
 const normalize=v=>{let g=v.reduce(gcd,0n);return g?v.map(x=>x/g):v};
 function add(ech,v){let a=normalize(v.slice());for(let {p,row} of ech){if(a[p]){let x=a[p],y=row[p];a=normalize(a.map((z,j)=>y*z-x*row[j]))}}let p=a.findIndex(z=>z!==0n);if(p<0)return false;ech.push({p,row:a});return true}
 const one=S.map(()=>1n);
 function basis(gs){let next=[{word:[],v:one}], probes=0, dimensions=[1], certificates=[next];for(let t=gs.length-1;t>=0;t--){let e=[],cur=[];for(let a=0;a<W.length;a++)for(let q of next){let v=mul(matrices[gs[t]][a],q.v);probes++;if(add(e,v))cur.push({word:[a,...q.word],v})}next=cur;dimensions.unshift(cur.length);certificates.unshift(cur)}return {next,probes,dimensions,certificates}}
 function value(gs,word,ms){let v=one;for(let i=gs.length-1;i>=0;i--)v=mul(ms[gs[i]][word[i]],v);return v}
 function verify(gs,cert){if(cert.length!==gs.length+1)return false;for(let t=gs.length;t>=0;t--){let e=[];for(let q of cert[t]){if(q.word.length!==gs.length-t||q.word.some(a=>!Number.isInteger(a)||a<0||a>=W.length))return false;let v=value(gs.slice(t),q.word,refMatrices);if(v.some((x,j)=>x!==q.v[j])||!add(e,v))return false}if(t===gs.length){if(!cert[t].length||add(e,one))return false}else for(let a=0;a<W.length;a++)for(let q of cert[t+1])if(add(e,mul(refMatrices[gs[t]][a],q.v)))return false}return true}
 const words=d=>d===0?[[]]:words(d-1).flatMap(w=>W.map((_,i)=>[i,...w]));
 const graphs=maps.flatMap((_,i)=>maps.map((_,j)=>[i,j])); for(let i=0;i<maps.length;i++)graphs.push([i,(i+1)%maps.length,(i+3)%maps.length]);
 let pairChecks=0,eq=0,neq=0,probes=0,referenceWords=0,certChecks=0,mutRejected=0,maxDim=0,proper=0,example=null;
 for(let gs of graphs){let b=basis(gs);assert(verify(gs,b.certificates),"certificate");certChecks++;probes+=b.probes;maxDim=Math.max(maxDim,...b.dimensions);let ws=words(gs.length),vs=ws.map(w=>value(gs,w,refMatrices));referenceWords+=ws.length;if(b.next.length<ws.length)proper++;
 let copy=b.certificates.map(l=>l.map(q=>({word:q.word.slice(),v:q.v.slice()})));copy[0][0].v[0]+=1n;assert(!verify(gs,copy),"tampered value");mutRejected++;
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){let same=vs.every(v=>v[i]===v[j]),w=b.next.find(q=>q.v[i]!==q.v[j]);assert(same===!w,"equivalence");pairChecks++;if(same)eq++;else{neq++;let z=value(gs,w.word,refMatrices);assert(z[i]!==z[j],"witness");if(!example&&S[i].slice().sort().join()===S[j].slice().sort().join())example={graph:gs.map(g=>maps[g]),profiles:[S[i],S[j]],widths:w.word.map(a=>W[a]),counts:[String(z[i]),String(z[j])],dimensions:b.dimensions}}}
 }
 // Separate synthetic 8 residuals, seven labels, all nonempty relation rows.
 // Universal correctness implies every deterministic selector correct.
 let selectors=0,valid=0;for(let i=0;i<7**8;i++){let x=i,seen=0,good=true;for(let r=0;r<8;r++){let s=1<<(x%7);x=Math.floor(x/7);if(seen&s){good=false;break}seen|=s}selectors++;if(good)valid++}assert(valid===0,"width7");
 const {positive,bad}=(function width8Control(){
 const expect=Array.from({length:8},(_,x)=>Array.from({length:3},(_,y)=>Math.floor(x/2**y)%2));
 const first=Array.from({length:8},(_,i)=>[i]), second=Array.from({length:8},(_,s)=>Array.from({length:3},(_,y)=>[(s>>y)&1]));
 const run=(a,x,y)=>[...new Set(a[x].flatMap(s=>second[s][y]))].sort().join(",");
 const mut=first.map(r=>r.slice());mut[0].push(1);
 let positive=0,bad=0;for(let x=0;x<8;x++)for(let y=0;y<3;y++){if(run(first,x,y)!==String(expect[x][y]))throw Error("positive transition execution");positive++;if(run(mut,x,y)!==String(expect[x][y]))bad++}
 if(bad!==1)throw Error("wrong mutation count");return {positive,bad}
})();
 return {status:"FINITE_PASS",states:S,graphs:graphs.length,blockChecks,matrixEntries:maps.length*W.length*S.length**2,pairChecks,eq,neq,probes,referenceWords,certChecks,mutRejected,maxDim,proper,example,selectors,valid,positive,bad,totalMs:now()-start}
})(),null,2));
