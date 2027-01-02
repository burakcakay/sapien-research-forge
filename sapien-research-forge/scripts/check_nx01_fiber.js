"use strict";
function run(){
  "use strict";
  let seed=20261203;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  function assert(x,msg){if(!x)throw Error(msg)}
  function insert(b,v){for(let i=30;i>=0;i--)if((v>>>i)&1){if(b[i])v^=b[i];else{b[i]=v;return 1}}return 0}
  function basis(vs){const b=Array(31).fill(0);for(const v of vs)insert(b,v);return b}
  function reduce(v,b){for(let i=30;i>=0;i--)if(((v>>>i)&1)&&b[i])v^=b[i];return v}
  function rank(vs){return basis(vs).filter(Boolean).length}
  function span(vs){const s=new Set([0]);for(const v of vs)for(const x of [...s])s.add(x^v);return s}
  function context(H,W){const b=basis(W);return H.map(([v,c],id)=>({v,c,id,g:reduce(v,b)}))}
  function order(a,b){return a.c-b.c||Number(a.g!==0)-Number(b.g!==0)||a.id-b.id}
  function expression(x,rows){const bs=Array(31).fill(0),ws=Array(31).fill(0n);for(const {v:vv,id} of rows){let v=vv,w=1n<<BigInt(id);for(let i=30;i>=0;i--)if((v>>>i)&1){if(bs[i]){v^=bs[i];w^=ws[i]}else{bs[i]=v;ws[i]=w;break}}}let w=0n;for(let i=30;i>=0;i--)if((x>>>i)&1){if(!bs[i])return null;x^=bs[i];w^=ws[i]}const ids=[];for(const {id} of rows)if((w>>BigInt(id))&1n)ids.push(id);return ids}
  function compress(H,W){const rows=context(H,W).sort(order),kept=[],zero=[],groups=new Map(),drop=[];for(const r of rows){const f=groups.get(r.g)||[];const w=expression(r.v,r.g===0?zero:zero.concat(f));if(w!==null){drop.push([r.id,w]);continue}kept.push(r.id);if(r.g===0)zero.push(r);else{f.push(r);groups.set(r.g,f)}}return {kept,drop}}
  function independentLower(H,W){const rows=context(H,W);let total=0;const weights=[...new Set(rows.map(r=>r.c))].sort((a,b)=>a-b),gs=[...new Set(rows.map(r=>r.g))];for(const t of weights){const z=rows.filter(r=>r.g===0&&r.c<=t).map(r=>r.v),zprev=rows.filter(r=>r.g===0&&r.c<t).map(r=>r.v);total+=rank(z)-rank(zprev);for(const g of gs)if(g!==0){const f=rows.filter(r=>r.g===g&&r.c<=t).map(r=>r.v),fp=rows.filter(r=>r.g===g&&r.c<t).map(r=>r.v);total+=rank(z.concat(f))-rank(z.concat(fp))}}return total}
  function verify(H,W,P){if(!P||!Array.isArray(P.kept)||!Array.isArray(P.drop))return false;const rows=context(H,W),K=new Set(P.kept);if(K.size!==P.kept.length||[...K].some(i=>!Number.isInteger(i)||i<0||i>=H.length))return false;const seen=new Set(K);for(const item of P.drop){if(!Array.isArray(item)||item.length!==2)return false;const [i,ws]=item;if(!Number.isInteger(i)||i<0||i>=H.length||seen.has(i)||!Array.isArray(ws)||new Set(ws).size!==ws.length)return false;seen.add(i);let x=0;for(const j of ws){if(!K.has(j)||rows[j].c>rows[i].c||(rows[j].g!==0&&rows[j].g!==rows[i].g))return false;x^=rows[j].v}if(x!==rows[i].v)return false}return seen.size===H.length&&K.size===independentLower(H,W)}
  function spaces(gs){const arr=[new Set([0])],seen=new Set(["0"]);for(let i=0;i<arr.length;i++)for(const g of gs)if(!arr[i].has(g)){const s=new Set([...arr[i],...[...arr[i]].map(x=>x^g)]);const key=[...s].sort((a,b)=>a-b).join(",");if(!seen.has(key)){seen.add(key);arr.push(s)}}return arr}
  function cost(rows,Q,p){const b=Array(31).fill(0);let c=0,r=0;for(const e of rows)if(Q.has(e.g)&&insert(b,e.v)){c+=e.c;r++}return r===p+Math.log2(Q.size)?c:null}
  const counts={models:0,profile_checks:0,minimum_subset_checks:0,cap_checks:0,original_subset_evaluations:0,mutation_rejections:0,removed:0,columns:0};
  for(let t=0;t<240;t++){
    const n=3+(t%2),p=1+(t%2),W=Array.from({length:p},(_,i)=>(1<<i)^(1<<(n-1)));const m=5+(t%5),H=Array.from({length:m},()=>[rnd(1<<n),1+rnd(5)]);
    // use high bits of PRNG in model generation too; mix deterministic different input patterns
    for(let i=0;i<m;i++){H[i][0]=(seed>>>((i*3)%24))&((1<<n)-1);rnd(17)}
    const rows=context(H,W),P=compress(H,W);assert(verify(H,W,P),"certificate");const K=new Set(P.kept),weights=[...new Set(rows.map(r=>r.c))],qs=spaces(rows.map(r=>r.g));
    const obligations=[];for(const Q of qs)for(const w of weights){const ids=rows.filter(r=>Q.has(r.g)&&r.c<=w).map(r=>r.id),ref=span(ids.map(i=>H[i][0]));const got=span(ids.filter(i=>K.has(i)).map(i=>H[i][0]));assert(ref.size===got.size,"profile");obligations.push([ids,ref.size]);counts.profile_checks++}
    // independent exact subset oracle for minimum retained cardinality and capped target cost
    let min=m+1;const opt=Array(n+1).fill(Infinity);for(let mask=0;mask<(1<<m);mask++){let ids=[];for(let i=0;i<m;i++)if((mask>>i)&1)ids.push(i);const A=new Set(ids);counts.original_subset_evaluations++;if(ids.length<min&&obligations.every(([js,r])=>span(js.filter(j=>A.has(j)).map(j=>H[j][0])).size===r))min=ids.length;const s=span(ids.map(i=>H[i][0]));if(W.every(w=>s.has(w))){const c=ids.reduce((a,i)=>a+H[i][1],0);for(let cap=ids.length;cap<=n;cap++)opt[cap]=Math.min(opt[cap],c)}}
    assert(min===K.size,"minimum subset");counts.minimum_subset_checks++;
    for(let k=0;k<=n-p;k++){let best=Infinity;for(const Q of qs)if(Math.log2(Q.size)<=k){const x=cost(rows.filter(r=>K.has(r.id)).sort(order),Q,p);if(x!==null)best=Math.min(best,x)}assert(best===opt[p+k],"cap optimum");counts.cap_checks++}
    if(P.kept.length){const bad={kept:P.kept.slice(1),drop:P.drop};assert(!verify(H,W,bad),"missing");counts.mutation_rejections++}
    if(P.drop.length){const bad=JSON.parse(JSON.stringify(P));bad.drop[0][1].push(m+1);assert(!verify(H,W,bad),"invalid reference");counts.mutation_rejections++;const b2=JSON.parse(JSON.stringify(P));b2.drop.pop();assert(!verify(H,W,b2),"missing coverage");counts.mutation_rejections++}
    counts.models++;counts.columns+=m;counts.removed+=P.drop.length;
  }
  function index(rows){const M=new Map();for(const r of rows){if(!M.has(r.g))M.set(r.g,[]);M.get(r.g).push(r)}return M}
  function query(M,Q,p){return cost([...Q].flatMap(g=>M.get(g)||[]).sort(order),Q,p)}
  function median(xs){return xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length/2)]}
  const panels=[];
  for(const [p,q,per,cheapZero] of [[5,4,48,true],[8,5,32,true],[6,4,32,false],[6,4,1,false]]){
    const W=Array.from({length:p},(_,i)=>1<<i),H=[];if(cheapZero)for(const w of W)H.push([w,1]);
    for(let g=1;g<(1<<q);g++)for(let i=0;i<per;i++){rnd(17);H.push([(g<<p)|((seed>>>12)&((1<<p)-1)),2+((seed>>>21)%31)])}
    const rows=context(H,W),P=compress(H,W);assert(verify(H,W,P),"benchmark verify");const keep=new Set(P.kept),dedup=new Map();for(const r of rows){const prev=dedup.get(r.v);if(!prev||r.c<prev.c)dedup.set(r.v,r)}
    const all=index(rows),D=index([...dedup.values()]),R=index(rows.filter(r=>keep.has(r.id))),qs=[new Set([0])];for(let a=1;a<(1<<q);a++)qs.push(new Set([0,a]));for(let a=1;a<(1<<q);a++)for(let b=a+1;b<(1<<q);b++)if(b<(a^b))qs.push(new Set([0,a,b,a^b]));
    const oracle=qs.map(Q=>query(all,Q,p));assert(qs.every((Q,i)=>query(D,Q,p)===oracle[i]&&query(R,Q,p)===oracle[i]),"bench exact");
    function measure(f,reps=5){const times=[];for(let k=0;k<reps;k++){const a=Date.now();f();times.push(Date.now()-a)}return {median_ms:median(times),samples_ms:times}}
    const repeats=5;const times={producer:measure(()=>compress(H,W)),verify:measure(()=>verify(H,W,P)),raw_index:measure(()=>{index(context(H,W))}),dedup_index:measure(()=>{const d=new Map();for(const r of context(H,W)){const prev=d.get(r.v);if(!prev||r.c<prev.c)d.set(r.v,r)}index([...d.values()])}),compressed_index:measure(()=>index(context(H,W).filter(r=>keep.has(r.id))))};
    for(const [key,M] of [["raw_queries",all],["dedup_queries",D],["compressed_queries",R]])times[key]=measure(()=>{for(let k=0;k<repeats;k++)for(const Q of qs)query(M,Q,p)});
    panels.push({p,q,per,cheapZero,columns:H.length,dedup:dedup.size,kept:keep.size,queries:qs.length,repeats,times,original_ascii_bytes:JSON.stringify(H).length,retained_ascii_bytes:JSON.stringify(P.kept.map(i=>H[i])).length,certificate_ascii_bytes:JSON.stringify(P).length})
  }
  // Scope controls: preserving all Q-rank profiles is stricter than preserving just capped optima.
  // Global basis can erase the only size-1 representation of the target.
  const H=[[1,10],[2,1],[3,1]],W=[1],P=compress(H,W);
  assert(P.kept.includes(0),"global greedy counterexample");
  // Change target space: the removed operator 3 was redundant with cheaper 1 and 2 for W=span(1),
  // but directly necessary for a cardinality-one target 3.
  const H2=[[1,1],[2,1],[3,2]],P2=compress(H2,[1]);
  assert(!P2.kept.includes(2)&&!P2.kept.some(i=>H2[i][0]===3),"scope counterexample");
  return {seed_initial:20261203,counts,panels,scope_controls:2,status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_EXPERIMENT",unmeasured:["peak RAM","energy","network","input acquisition","development","actual Corsa","dependency authentication"],clock:"Date.now integer ms; query batch = repeats times all listed Q; below-resolution medians not speed ratios"}
}
console.log(JSON.stringify(run(),null,2));
