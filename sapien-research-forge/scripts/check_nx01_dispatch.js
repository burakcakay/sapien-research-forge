function run(){
 const ok=(v,s)=>{if(!v)throw Error(s||"check")};
 let seed=20261202;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const lit=(l,x)=>Boolean((x>>(Math.abs(l)-1))&1)===(l>0);
 const bad=(A,x)=>{let b=0;for(let i=0;i<A.length;i++)if(!A[i].some(l=>lit(l,x)))b|=1<<i;return b};
 function make(p,m,g){let A=[],seen=new Set;while(A.length<m){let i=1+rnd(p+1),j=1+rnd(p+1);if(i===j&&i===1)continue;let a=i*(rnd(2)?1:-1),b=j*(rnd(2)?1:-1);if(a===-b)continue;let c=[...new Set([a,b])].sort((x,y)=>x-y),k=c.join(",");if(seen.has(k))continue;seen.add(k);A.push(c)}
 return {g,p,m,A,M:(1<<m)-1,W:[0,1].map(s=>Array.from({length:1<<p},(_,x)=>bad(A,(x<<1)|s)))}}
 function profile(W){let seen=new Map;W.forEach((b,x)=>{if(!seen.has(b))seen.set(b,x)});let z=[...seen].sort((a,b)=>pc(a[0])-pc(b[0])||a[0]-b[0]),P=[];for(let [b,x] of z)if(!P.some(a=>(a.b&b)===a.b))P.push({b,x});return P}
 function verify(B,s,cert){if(!cert||cert.g!==B.g||cert.s!==s||JSON.stringify(cert.A)!==JSON.stringify(B.A)||cert.p!==B.p||!Array.isArray(cert.P)||!cert.P.length)return false;
 let P=cert.P;for(let i=0;i<P.length;i++){let {b,x}=P[i];if(!Number.isInteger(x)||x<0||x>=1<<B.p||!Number.isInteger(b)||b<0||b>B.M||bad(B.A,(x<<1)|s)!==b)return false;
 for(let j=0;j<P.length;j++)if(i!==j&&(b&P[j].b)===P[j].b)return false}
 for(let x=0;x<1<<B.p;x++){let b=bad(B.A,(x<<1)|s);if(!P.some(a=>(a.b&b)===a.b))return false}return true}
 const packet=(B,s,P)=>({g:B.g,s,A:B.A,p:B.p,P});
 function dense(P,m){let N=1<<m,M=N-1,d=new Uint8Array(N);d.fill(m+1);for(let a of P)d[M^a.b]=0;
 for(let bit=1;bit<N;bit*=2)for(let i=0;i<N;i++)if(!(i&bit)){let a=d[i],b=d[i|bit];d[i]=Math.min(a,b);d[i|bit]=Math.min(a+1,b)}return d}
 function verifyDense(P,m,d){let N=1<<m,M=N-1;if(d.length!==N)return false;let sat=new Uint8Array(N);for(let a of P)sat[M^a.b]=1;
 for(let bit=1;bit<N;bit*=2)for(let e=0;e<N;e++)if(!(e&bit))sat[e]|=sat[e|bit];
 for(let e=0;e<N;e++){let v=0;if(!sat[e]){v=m+1;for(let z=e;z;z&=z-1)v=Math.min(v,1+d[e^(z&-z)])}if(d[e]!==v)return false}return true}
 const solve=(W,E)=>{let r=Infinity,w=0;for(let x=0;x<W.length;x++){let v=pc(W[x]&E);if(v<r){r=v;w=x;if(!r)break}}return {r,w,E}};
 const scanP=(P,E)=>{let r=Infinity;for(let a of P){r=Math.min(r,pc(a.b&E));if(!r)break}return r};
 const result={seed:20261202,small_profiles:0,all_activation_checks:0,indispensability_checks:0,mutations_rejected:0,table_mutations_rejected:0,unit_pair_counts:[],bench:[]};
 for(let g=0;g<24;g++){let B=make(3,8,g);for(let s=0;s<2;s++){let P=profile(B.W[s]),c=packet(B,s,P),d=dense(P,B.m);ok(verify(B,s,c),"profile");ok(verifyDense(P,B.m,d),"table");result.small_profiles++;
 for(let E=0;E<=B.M;E++){let truth=Infinity;for(let x=0;x<1<<B.p;x++){let v=0;for(let j=0;j<B.m;j++)if((E&(1<<j))&&!B.A[j].some(l=>lit(l,(x<<1)|s)))v++;truth=Math.min(truth,v)}
 ok(d[E]===truth&&scanP(P,E)===truth,"activation");result.all_activation_checks++}
 for(let i=0;i<P.length;i++){let E=B.M^P[i].b,Q=P.filter((_,j)=>i!==j);ok(scanP(P,E)===0&&scanP(Q,E)>0,"indispensable");ok(!verify(B,s,packet(B,s,Q)),"missing");result.indispensability_checks++;result.mutations_rejected++}
 for(let q of [{...c,s:s^1},{...c,g:g+1},{...c,p:B.p+1},{...c,P:[...P,P[0]]},{...c,P:[{...P[0],x:1<<B.p},...P.slice(1)]},{...c,A:B.A.slice(1)}]){ok(!verify(B,s,q),"mutation");result.mutations_rejected++}
 let corrupt=d.slice(),i=rnd(d.length);corrupt[i]^=1;ok(!verifyDense(P,B.m,corrupt),"table mutation");result.table_mutations_rejected++
 }}
 for(let t=1;t<=9;t++){let W=Array.from({length:1<<t},(_,x)=>{let b=0;for(let i=0;i<t;i++)b|=1<<(2*i+((x>>i)&1));return b});let P=profile(W);ok(P.length===1<<t,"pairs");result.unit_pair_counts.push([t,P.length])}
 // Previous portfolio mechanism, matched against strengthened exact baselines on NEW fixtures.
 function buildRow(B,s,E){let W=B.W[s],anchors=[...new Set([0,B.M,B.M&0x55555555])].map(e=>solve(W,e));let o={B,s,E,W,anchors};rebuild(o);return o}
 function rebuild(o){let m=o.B.m;o.P=Array.from({length:m},()=>[]);o.Q=Array.from({length:m},()=>[]);o.lo=[];o.hi=[];o.anchors.forEach((a,k)=>{let v=o.W[a.w];o.lo.push(a.r-pc(a.E&~o.E));o.hi.push(pc(v&o.E));for(let j=0;j<m;j++){if(a.E&(1<<j))o.P[j].push(k);if(v&(1<<j))o.Q[j].push(k)}});bounds(o)}
 function bounds(o){o.l=Math.max(0,...o.lo);o.u=Math.min(pc(o.E),...o.hi)}
 function toggle(o,j){let bit=1<<j,delta=o.E&bit?-1:1;o.E^=bit;for(let k of o.P[j])o.lo[k]+=delta;for(let k of o.Q[j])o.hi[k]+=delta;bounds(o)}
 function refresh(o){let a=solve(o.W,o.E);ok(pc(o.W[a.w]&o.E)===a.r&&o.W.every(v=>pc(v&o.E)>=a.r),"refresh");o.anchors=o.anchors.filter(z=>z.E!==a.E);o.anchors.push(a);if(o.anchors.length>4)o.anchors.shift();rebuild(o)}
 for(let p of [5,8])for(let mode of ["locality","diffuse"]){
 let t=Date.now(),bs=Array.from({length:24},(_,g)=>make(p,12,g)),mask_ms=Date.now()-t,edits=Array.from({length:6000},()=>[mode==="locality"?rnd(4):rnd(24),mode==="locality"?rnd(4):rnd(12)]);
 function replay(kind){let pre=Date.now(),rows=[],verify_ms=0,profile_count=0,table_count=0,cache_misses=0,repairs=0,scan_budget=0,buy_budget=0;let states=bs.map(B=>B.M),L=[0,0],U=[0,0],tot=[0,0];
 for(let B of bs){let a=[];for(let s=0;s<2;s++){let W=B.W[s],o={B,s,W,cache:new Map,spent:0};
 if(kind==="portfolio"){o=buildRow(B,s,B.M);L[s]+=o.l;U[s]+=o.u}
 else {if(kind!=="raw"){o.prof=profile(W);profile_count+=o.prof.length;let v=Date.now();ok(verify(B,s,packet(B,s,o.prof)),"bench profile");verify_ms+=Date.now()-v}
 if(kind==="table"){o.d=dense(o.prof,B.m);table_count++;let v=Date.now();ok(verifyDense(o.prof,B.m,o.d),"bench table");verify_ms+=Date.now()-v}
 o.val=kind==="raw"?solve(W,B.M).r:kind==="table"?o.d[B.M]:scanP(o.prof,B.M);o.cache.set(B.M,o.val);tot[s]+=o.val}
 a.push(o)}rows.push(a)}
 let pre_ms=Date.now()-pre,started=Date.now(),outputs=[];
 for(let [g,j] of edits){states[g]^=1<<j;let E=states[g];for(let s=0;s<2;s++){let o=rows[g][s];if(kind==="portfolio"){let l=o.l,u=o.u;toggle(o,j);L[s]+=o.l-l;U[s]+=o.u-u;continue}
 let v;if(o.d)v=o.d[E];else if(o.cache.has(E))v=o.cache.get(E);else{cache_misses++;if(kind==="raw")v=solve(o.W,E).r;else{let rent=o.prof.length,N=1<<o.B.m,B=(o.B.m+1)*N+o.prof.length; // declared abstract charge, includes conservative verify proxy
 if(kind==="dispatch"&&o.spent+rent>=B){o.d=dense(o.prof,o.B.m);table_count++;buy_budget+=B;let z=Date.now();ok(verifyDense(o.prof,o.B.m,o.d),"dispatch table");verify_ms+=Date.now()-z;o.cache.clear();v=o.d[E]}
 else{v=scanP(o.prof,E);o.spent+=rent;scan_budget+=rent}}if(!o.d)o.cache.set(E,v)}tot[s]+=v-o.val;o.val=v}
 if(kind==="portfolio"){let l=Math.min(...L),u=Math.min(...U);while(l<u){let s=L[0]<=L[1]?0:1,gap=-1,k=-1;for(let i=0;i<rows.length;i++){let o=rows[i][s];if(o.u-o.l>gap){gap=o.u-o.l;k=i}}ok(gap>0,"gap");let o=rows[k][s],ol=o.l,ou=o.u;refresh(o);repairs++;L[s]+=o.l-ol;U[s]+=o.u-ou;l=Math.min(...L);u=Math.min(...U)}ok(l===u,"bound");outputs.push(l)}else outputs.push(Math.min(...tot))}
 let stream_ms=Date.now()-started;let bytes=0;for(let a of rows)for(let o of a){if(kind==="portfolio")bytes+=JSON.stringify({E:o.E,anchors:o.anchors,P:o.P,Q:o.Q,lo:o.lo,hi:o.hi}).length;else{bytes+=JSON.stringify([...o.cache]).length;if(o.prof)bytes+=JSON.stringify(o.prof).length;if(o.d)bytes+=o.d.byteLength}}
 return {pre_ms,stream_ms,total_ms:pre_ms+stream_ms,verify_ms,profile_count,table_count,cache_misses,repairs,scan_budget,buy_budget,state_bytes:bytes,outputs}}
 let runs={raw:[],antichain:[],table:[],dispatch:[],portfolio:[]},kinds=Object.keys(runs);
 for(let k=0;k<3;k++){for(let kind of (k%2?kinds.slice().reverse():kinds))runs[kind].push(replay(kind))}
 let stats={};let ref=runs.raw[0].outputs;const med=a=>a.sort((x,y)=>x-y)[1];
 for(let kind of kinds){let a=runs[kind];for(let z of a)ok(z.outputs.every((v,i)=>v===ref[i]),"stream");let q={...a[0]};delete q.outputs;for(let key of ["pre_ms","stream_ms","total_ms","verify_ms"])q[key]=med(a.map(z=>z[key]));q.total_samples_ms=a.map(z=>z.total_ms);stats[kind]=q}
 result.bench.push({p,mode,blocks:24,events:6000,replays:3,mask_ms,shared_masks_bytes:JSON.stringify(bs.map(b=>b.W)).length,stats});
 }
 return result
}
console.log(JSON.stringify(run(),null,2));
