function run(){
 const check=(x,msg="check")=>{if(!x)throw Error(msg)};
 let seed=20261202;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const lit=(l,x)=>!!((x>>(Math.abs(l)-1))&1)===(l>0);
 const bad=(A,x)=>A.reduce((m,c,i)=>m|((!c.some(l=>lit(l,x)))?1<<i:0),0);
 function make(p,m,g){const A=[],seen=new Set;while(A.length<m){let i=1+rand(p+1),j=1+rand(p+1);if(i===j&&i===1)continue;let a=i*(rand(2)?1:-1),b=j*(rand(2)?1:-1);if(a===-b)continue;let c=[...new Set([a,b])].sort((x,y)=>x-y),k=c.join(",");if(seen.has(k))continue;seen.add(k);A.push(c)}return {g,A,p,M:(1<<m)-1,W:[0,1].map(s=>Array.from({length:1<<p},(_,x)=>bad(A,(x<<1)|s)))}}
 function exact(B,s,E){let r=Infinity,w=0;B.W[s].forEach((v,x)=>{let c=pc(v&E);if(c<r){r=c;w=x}});return {g:B.g,s,E,r,w}}
 function verify(B,s,E,a){if(!a||a.g!==B.g||a.s!==s||a.E!==E||!Number.isInteger(E)||E<0||E>B.M||!Number.isInteger(a.w)||a.w<0||a.w>=1<<B.p||!Number.isInteger(a.r)||a.r<0||pc(B.W[s][a.w]&E)!==a.r)return false;for(const v of B.W[s])if(pc(v&E)<a.r)return false;return true}
 function scalar(anchors,W,E){let l=0,u=pc(E);for(const a of anchors){l=Math.max(l,a.r-pc(a.E&~E));u=Math.min(u,pc(W[a.w]&E))}return [l,u]}
 function row(B,s,E,anchors){let o={B,s,E,anchors:[],l:0,u:0};for(const a of anchors){check(verify(B,s,a.E,a),"anchor");o.anchors.push(a)}rebuild(o);return o}
 function rebuild(o){let m=o.B.A.length;o.P=Array.from({length:m},()=>[]);o.Q=Array.from({length:m},()=>[]);o.lo=[];o.hi=[];o.anchors.forEach((a,k)=>{let v=o.B.W[o.s][a.w];o.lo.push(a.r-pc(a.E&~o.E));o.hi.push(pc(v&o.E));for(let j=0;j<m;j++){if(a.E&(1<<j))o.P[j].push(k);if(v&(1<<j))o.Q[j].push(k)}});bounds(o)}
 function bounds(o){o.l=Math.max(0,...o.lo);o.u=Math.min(pc(o.E),...o.hi)}
 function toggle(o,j){let b=1<<j,d=o.E&b?-1:1;o.E^=b;for(let k of o.P[j])o.lo[k]+=d;for(let k of o.Q[j])o.hi[k]+=d;bounds(o);return o.P[j].length+o.Q[j].length}
 function add(o,a){check(verify(o.B,o.s,o.E,a),"refresh");o.anchors=o.anchors.filter(b=>b.E!==a.E);o.anchors.push(a);if(o.anchors.length>4)o.anchors.shift();rebuild(o)}
 const anchors=(B,s)=>[...new Set([0,B.M,B.M&0x55555555])].map(E=>exact(B,s,E));
 const result={seed:20261202,local_states:0,anchor_mutations_rejected:0,global_oracle_cases:0,global_assignment_checks:0,scalar_extension_cases:0,strict_anchor_gain:0,bench:[]};
 // Independent enumeration of monotone unit-Lipschitz scalar functions on 3-bit subsets.
 const f=new Array(8).fill(0),fs=[];function gen(i){if(i===8){fs.push(f.slice());return}for(let v=0;v<=pc(i);v++){let ok=true;for(let j=0;j<3;j++)if(i&(1<<j)){let d=v-f[i^(1<<j)];if(d<0||d>1)ok=false}if(ok){f[i]=v;gen(i+1)}}}gen(1);
 for(const F of fs)for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let E=0;E<8;E++){let compatible=fs.filter(g=>g[a]===F[a]&&g[b]===F[b]);let L=Math.max(0,F[a]-pc(a&~E),F[b]-pc(b&~E)),U=Math.min(pc(E),F[a]+pc(E&~a),F[b]+pc(E&~b));check(L===Math.min(...compatible.map(g=>g[E]))&&U===Math.max(...compatible.map(g=>g[E])),"extension");result.scalar_extension_cases++}result.scalar_functions=fs.length;
 // Local exact receiver, index under Gray-code edits, independent literal oracle.
 for(let g=0;g<5;g++){let B=make(3,8,g);for(let s=0;s<2;s++){let A=anchors(B,s),o=row(B,s,0,A);for(const a of A){for(const z of [{...a,r:a.r+1},{...a,w:1<<B.p},{...a,s:s^1},{...a,g:g+1},{...a,E:a.E^1}]){check(!verify(B,s,a.E,z));result.anchor_mutations_rejected++}}
 for(let k=0;k<=B.M;k++){let E=k^(k>>1);if(k){let z=E^o.E;toggle(o,31-Math.clz32(z))}let r=Infinity;for(let x=0;x<1<<B.p;x++){let cost=0;for(let j=0;j<B.A.length;j++)if(E&(1<<j))cost+=+(!B.A[j].some(l=>lit(l,(x<<1)|s)));r=Math.min(r,cost)}let [l,u]=scalar(A,B.W[s],E);check(o.E===E&&l===o.l&&u===o.u&&l<=r&&r<=u,"local");result.local_states++;result.strict_anchor_gain+=+(l>Math.max(0,A[0].r-pc(A[0].E&~E)))}
 }}
 // Shared separator counterexample to sum of independently minimized local costs.
 check(Math.min(1,0)+Math.min(0,1)===0&&Math.min(1+0,0+1)===1);result.incompatible_local_minima={naive:0,conditioned:1};
 const small=Array.from({length:3},(_,g)=>make(2,8,g));let E=small.map(b=>b.M);
 for(let k=0;k<512;k++){let g=rand(3),j=rand(8);E[g]^=1<<j;let truth=Infinity;for(let x=0;x<128;x++){let v=0;for(let i=0;i<3;i++){let local=((x>>(1+2*i))&3)*2+(x&1);for(let c=0;c<8;c++)if(E[i]&(1<<c))v+=+(!small[i].A[c].some(l=>lit(l,local)))}truth=Math.min(truth,v);result.global_assignment_checks++}let sums=[0,0],lo=[0,0],hi=[0,0];for(let i=0;i<3;i++)for(let s=0;s<2;s++){sums[s]+=exact(small[i],s,E[i]).r;let [l,u]=scalar(anchors(small[i],s),small[i].W[s],E[i]);lo[s]+=l;hi[s]+=u}check(Math.min(...sums)===truth&&Math.min(...lo)<=truth&&truth<=Math.min(...hi),"global");result.global_oracle_cases++}
 // Streaming exact: same declared blocks, same precomputed violation masks, same initial anchors.
 // Strong exact baseline stores all encountered local optimum values; second baseline has no lookup cache.
 for(const p of [5,8])for(const mode of ["locality","diffuse"]){
 let start=Date.now(),bs=Array.from({length:24},(_,g)=>make(p,12,g));let mask_ms=Date.now()-start;start=Date.now();let as=bs.map(B=>[0,1].map(s=>anchors(B,s)));let anchor_produce_ms=Date.now()-start;
 let edits=[];for(let k=0;k<6000;k++)edits.push([mode==="locality"?rand(4):rand(bs.length),mode==="locality"?rand(4):rand(12)]);
 let replay=(kind)=>{let t=Date.now(),states=bs.map(B=>B.M),rr=bs.map((B,g)=>[0,1].map(s=>kind==="indexed"?row(B,s,B.M,as[g][s]):new Map(as[g][s].map(a=>[a.E,a.r])))),sums=[0,0],los=[0,0],his=[0,0],vals=bs.map((B,g)=>[0,1].map(s=>exact(B,s,B.M).r));let post=0,refresh=0,verified=0,exactcalls=0,outputs=[],pre_ms=Date.now()-t,proof_us_coarse=0;for(let g=0;g<bs.length;g++)for(let s=0;s<2;s++){sums[s]+=vals[g][s];if(kind==="indexed"){los[s]+=rr[g][s].l;his[s]+=rr[g][s].u}}
 t=Date.now();
 for(let [g,j] of edits){states[g]^=1<<j;for(let s=0;s<2;s++){if(kind==="indexed"){let o=rr[g][s],l=o.l,u=o.u;post+=toggle(o,j);los[s]+=o.l-l;his[s]+=o.u-u}else{let c=rr[g][s],e=states[g],v;if(kind==="cache"&&c.has(e))v=c.get(e);else{v=exact(bs[g],s,e).r;exactcalls++;if(kind==="cache")c.set(e,v)}sums[s]+=v-vals[g][s];vals[g][s]=v}}
 if(kind==="indexed"){let l=Math.min(...los),u=Math.min(...his);while(l<u){let s=los[0]<=los[1]?0:1,which=-1,gap=0;for(let i=0;i<bs.length;i++){let o=rr[i][s];if(o.u-o.l>gap){gap=o.u-o.l;which=i}}check(which>=0,"gap");let o=rr[which][s],oldl=o.l,oldu=o.u,a=exact(o.B,s,o.E);exactcalls++;let pt=Date.now();add(o,a);proof_us_coarse+=(Date.now()-pt)*1000;verified++;refresh++;los[s]+=o.l-oldl;his[s]+=o.u-oldu;l=Math.min(...los);u=Math.min(...his)}check(l===u,"bound order");outputs.push(l)}else outputs.push(Math.min(...sums))}
 let ms=Date.now()-t;let storage=kind==="indexed"?rr.map(a=>a.map(o=>({anchors:o.anchors,lo:o.lo,hi:o.hi,P:o.P,Q:o.Q,E:o.E}))):rr.map(a=>a.map(o=>Array.from(o.entries())));return {outputs,pre_ms,ms,exactcalls,refresh,verified,post,refresh_verify_reindex_us_coarse:proof_us_coarse,serialized_state_bytes:JSON.stringify(storage).length}};
 let runs={cache:[],scan:[],indexed:[]};for(let k=0;k<5;k++){for(let kind of (k%2?["indexed","scan","cache"]:["cache","scan","indexed"]))runs[kind].push(replay(kind))}
 for(let k=0;k<5;k++){let a=runs.cache[k].outputs;check(a.every((v,i)=>v===runs.scan[k].outputs[i]&&v===runs.indexed[k].outputs[i]),"stream equality")}
 const med=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];let stats={};for(let kind of Object.keys(runs)){let a=runs[kind];stats[kind]={median_ms:med(a.map(x=>x.ms)),median_pre_ms:med(a.map(x=>x.pre_ms)),exactcalls:a[0].exactcalls,refresh:a[0].refresh,verified:a[0].verified,post:a[0].post,serialized_state_bytes:a[0].serialized_state_bytes,refresh_verify_reindex_us_coarse_median:med(a.map(x=>x.refresh_verify_reindex_us_coarse)),all_ms:a.map(x=>x.ms)}}result.bench.push({p,mode,blocks:24,clauses:288,variables:1+24*p,events:edits.length,replays:5,mask_ms,anchor_produce_ms,shared_masks_json_bytes:JSON.stringify(bs.map(b=>b.W)).length,stats})}
 return result
}
console.log(JSON.stringify(run(),null,2));
