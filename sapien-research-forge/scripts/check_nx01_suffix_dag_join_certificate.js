/* NX-01 P3/G0 2026-12-29; parent a9ca75077dfba407f8bc4c19b71ad12f789ca203; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR #27.
Synthetic partial deterministic binary suffix DAG, fixed cut, unrestricted later decoder; NOT a uniform width result.
Theorem: any disjoint family of singleton, edge, or odd-cycle vertex sets with all cross-set conflicts gives lower bound sum(1,2,3). A conflict witness is a common defined suffix with differing outputs. If a k-color assignment is verified against the original DAG (all roots of each color define compatible partial functions) and this lower bound is k, width=k. Proof: cross-set colors are disjoint; singleton needs 1, edge 2, odd cycle >=3; compatible partial functions can be united as one decoder per color. No condition on missing cross edges outside the witness sets. On complement components, find an odd cycle via BFS, an edge or a singleton; use greedy DSATUR upper. Return UNKNOWN if bounds differ. This is classical graph theory applied to a source-bound certificate, not a novelty claim.
The DAG uses edge-specific binary labels followed by shared unconstrained padding. Interned nodes are level-consistent by construction; receiver is scoped to these well-formed generated DAGs, not an arbitrary untrusted graph parser. Upper validation uses recursive merging of residual root tuples, lower validation evaluates explicit suffix witnesses against external source. Product pair memoization constructs the conflict graph without enumerating all words; with N DAG nodes and n roots, O(N^2+n^2) pair states for binary transitions (excluding copying strings of length d). Lower verification O(d*e_w+n^2) with explicit witnesses, upper tuple traversal may be exponential; no universal speedup. Classical exact DSATUR reference uses same graph and greedy upper, plus greedy clique lower, with symmetry breaking; no SAT solver or independent proof logger, not equal-assurance benchmark. Prior edge-critical and two-read scripts overlap classical coloring; new panel is compressed suffix DAG, join certificates, source mutation, held-out random graphs and Mycielski negative. No actual Corsa/Olivia, formal proof or original OMEGA-006. Discovery, acquisition, RAM, energy, physical copying, dependency costs unmeasured; Date.now aggregate stages only, not benchmark. Witsenhausen DOI 10.1109/TIT.1976.1055607; Brelaz DOI 10.1145/359094.359101. G0 OPEN/G1 LOCKED, NX-01 PARTIAL.
NEXT: avoid full conflict graph using lazy source-backed cross-palette certificates; compare exact SAT with proof logging, and use a stronger lower bound for Mycielski-type obstructions. No merge.
Actual execution output: {"stats":{"models":135,"exactCertificates":81,"unknown":54,"edgeComparisons":4241,"baselineNodes":291,"lowerWitnesses":648,"upperTupleNodes":3167,"mutationRejects":616,"graphMs":20,"certificateMs":4,"verifyMs":4,"baselineMs":5},"panels":[{"name":"join 0+5","n":5,"edges":5,"pad":0,"depth":5,"dagNodes":39,"productNodes":48,"L":3,"U":3,"optimum":3,"exactNodes":5,"witnesses":5,"receiptChars":151},{"name":"join 3+7","n":10,"edges":31,"pad":8,"depth":15,"dagNodes":145,"productNodes":398,"L":6,"U":6,"optimum":6,"exactNodes":10,"witnesses":31,"receiptChars":903},{"name":"join 4+9","n":13,"edges":51,"pad":16,"depth":24,"dagNodes":233,"productNodes":830,"L":7,"U":7,"optimum":7,"exactNodes":13,"witnesses":51,"receiptChars":1917},{"name":"join 2+5+7","n":14,"edges":72,"pad":20,"depth":28,"dagNodes":262,"productNodes":969,"L":8,"U":8,"optimum":8,"exactNodes":34,"witnesses":72,"receiptChars":2961},{"name":"join 1+5+5+5","n":16,"edges":105,"pad":24,"depth":33,"dagNodes":327,"productNodes":1271,"L":10,"U":10,"optimum":10,"exactNodes":83,"witnesses":105,"receiptChars":4827},{"name":"join 7+11","n":18,"edges":109,"pad":20,"depth":29,"dagNodes":340,"productNodes":1761,"L":10,"U":10,"optimum":10,"exactNodes":18,"witnesses":109,"receiptChars":4579},{"name":"Mycielski C5","n":11,"edges":20,"pad":10,"depth":18,"dagNodes":169,"productNodes":426,"L":3,"U":4,"optimum":4,"exactNodes":32,"witnesses":5,"receiptChars":228}],"seed":"0x2fce9123"}
*/
function run(){
"use strict";
const A=(x,m)=>{if(!x)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i);
const key=(u,v)=>Math.min(u,v)+":"+Math.max(u,v);
const stats={models:0,exactCertificates:0,unknown:0,edgeComparisons:0,baselineNodes:0,lowerWitnesses:0,upperTupleNodes:0,mutationRejects:0,graphMs:0,certificateMs:0,verifyMs:0,baselineMs:0};
let seed=0x2fce9123;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
function pairs(n){return seq(n).flatMap(u=>seq(n).slice(u+1).map(v=>[u,v]));}
function source(n,E,pad){
 const d=Math.ceil(Math.log2(n*n+n)),depth=d+pad,nodes=[null,null],cache=new Map();
 function node(a,b){if(a<0&&b<0)return -1;const k=a+":"+b;if(cache.has(k))return cache.get(k);const i=nodes.length;nodes.push([a,b]);cache.set(k,i);return i;}
 const tails=[0,1];for(let i=0;i<pad;i++)for(let y=0;y<2;y++)tails[y]=node(tails[y],tails[y]);
 const rows=seq(n).map(u=>[[n*n+u,0]]);
 for(const [u,v] of E){rows[u].push([u*n+v,0]);rows[v].push([u*n+v,1]);}
 function trie(r,j){if(!r.length)return -1;if(j===0){A(r.length===1,"duplicate source key");return tails[r[0][1]];}return node(trie(r.filter(x=>!(x[0]&(1<<(j-1)))),j-1),trie(r.filter(x=>x[0]&(1<<(j-1))),j-1));}
 return {roots:rows.map(r=>trie(r,d)),nodes,depth,d,pad};
}
function evaluate(s,u,w){if(typeof w!=="string"||w.length!==s.depth||/[^01]/.test(w))return -1;let a=s.roots[u];for(const b of w){if(a<2)return -1;a=s.nodes[a][+b];}return a===0||a===1?a:-1;}
function extract(s){const memo=new Map(),adj=s.roots.map(()=>new Set()),witness=new Map();
 function diff(a,b){if(a<0||b<0||a===b)return null;if(a<2&&b<2)return "";const k=a+":"+b;if(memo.has(k))return memo.get(k);let ans=null;for(let t=0;t<2;t++){let z=diff(s.nodes[a][t],s.nodes[b][t]);if(z!==null){ans=t+z;break;}}memo.set(k,ans);return ans;}
 for(const [u,v] of pairs(adj.length)){stats.edgeComparisons++;const w=diff(s.roots[u],s.roots[v]);if(w!==null){adj[u].add(v);adj[v].add(u);witness.set(key(u,v),w);}}
 return {adj,witness,productNodes:memo.size};
}
function next(adj,c){let best=-1,ss=-1,dd=-1;for(let v=0;v<c.length;v++)if(c[v]<0){const s=new Set([...adj[v]].map(u=>c[u]).filter(x=>x>=0)).size;if(s>ss||s===ss&&adj[v].size>dd){best=v;ss=s;dd=adj[v].size;}}return best;}
function greedy(adj){const c=adj.map(()=>-1);for(let i=0;i<c.length;i++){const v=next(adj,c),b=new Set([...adj[v]].map(u=>c[u]));let z=0;while(b.has(z))z++;c[v]=z;}return c;}
const width=c=>Math.max(...c)+1;
function exact(adj,c){let nodes=0,clique=[];for(const v of seq(adj.length).sort((a,b)=>adj[b].size-adj[a].size))if(clique.every(u=>adj[u].has(v)))clique.push(v);
 for(let k=clique.length;k<width(c);k++){const x=adj.map(()=>-1);function rec(used){nodes++;const v=next(adj,x);if(v<0)return true;const b=new Set([...adj[v]].map(u=>x[u]));for(let z=0;z<Math.min(k,used+1);z++)if(!b.has(z)){x[v]=z;if(rec(Math.max(used,z+1)))return true;x[v]=-1;}return false;}if(rec(0))return {k,nodes};}
 return {k:width(c),nodes};
}
function components(adj){const seen=new Set(),out=[];for(const v of seq(adj.length))if(!seen.has(v)){const C=[v];seen.add(v);for(let i=0;i<C.length;i++)for(const u of seq(adj.length))if(!seen.has(u)&&!adj[C[i]].has(u)){seen.add(u);C.push(u);}out.push(C);}return out;}
function atom(adj,C){let edge=null;const color=new Map(),parent=new Map();for(const root of C)if(!color.has(root)){const queue=[root];color.set(root,0);parent.set(root,-1);
 for(let i=0;i<queue.length;i++){const u=queue[i];for(const v of C)if(adj[u].has(v)){edge=[u,v];if(!color.has(v)){color.set(v,1-color.get(u));parent.set(v,u);queue.push(v);}else if(color.get(v)===color.get(u)){
 const path=z=>{let p=[];while(z!==-1){p.push(z);z=parent.get(z);}return p;};const a=path(u),b=path(v);let j=0;while(!b.includes(a[j]))j++;return a.slice(0,j+1).concat(b.slice(0,b.indexOf(a[j])).reverse());}}}}
 return edge??[C[0]];
}
function required(groups){const out=new Set();for(let i=0;i<groups.length;i++){const g=groups[i];if(g.length===2)out.add(key(g[0],g[1]));else if(g.length>2)for(let j=0;j<g.length;j++)out.add(key(g[j],g[(j+1)%g.length]));for(let j=0;j<i;j++)for(const u of g)for(const v of groups[j])out.add(key(u,v));}return out;}
const weight=g=>g.length===1?1:g.length===2?2:3;
function produce(m,c){const groups=components(m.adj).map(C=>atom(m.adj,C)),L=groups.reduce((a,g)=>a+weight(g),0),U=width(c);return {L,U,groups,colors:c,witnesses:[...required(groups)].map(k=>[k,m.witness.get(k)])};}
function verify(s,p,k){const n=s.roots.length,seen=new Set();if(!Number.isInteger(k)||k<1||p.L!==k||p.U!==k||!Array.isArray(p.groups)||!Array.isArray(p.colors)||p.colors.length!==n||p.colors.some(x=>!Number.isInteger(x)||x<0||x>=k))return false;
 let L=0;for(const g of p.groups){if(!Array.isArray(g)||!g.length||(g.length>2&&g.length%2===0))return false;for(const u of g){if(!Number.isInteger(u)||u<0||u>=n||seen.has(u))return false;seen.add(u);}L+=weight(g);}
 if(L!==k||!Array.isArray(p.witnesses))return false;const req=required(p.groups);
 for(const [e,w] of p.witnesses){if(!req.delete(e))return false;const [u,v]=e.split(":").map(Number),a=evaluate(s,u,w),b=evaluate(s,v,w);if(a<0||b<0||a===b)return false;}
 if(req.size)return false;
 // Independent upper check: merge the residual DAGs of a color into a partial function.
 const memo=new Map();function compatible(ids){ids=[...new Set(ids.filter(x=>x>=0))].sort((a,b)=>a-b);if(ids.length<=1)return true;const id=ids.join(",");if(memo.has(id))return memo.get(id);stats.upperTupleNodes++;let ok;if(ids[0]<2)ok=false;else ok=compatible(ids.map(x=>s.nodes[x][0]))&&compatible(ids.map(x=>s.nodes[x][1]));memo.set(id,ok);return ok;}
 return seq(k).every(z=>compatible(s.roots.filter((_,u)=>p.colors[u]===z)));
}
const panels=[];
function trial(name,n,E,pad,mutate){const s=source(n,E,pad);let t=Date.now(),m=extract(s);stats.graphMs+=Date.now()-t;const known=new Set(E.map(([u,v])=>key(u,v)));A(m.witness.size===known.size&&[...m.witness.keys()].every(k=>known.has(k)),"edge extraction");
 t=Date.now();const c=greedy(m.adj),p=produce(m,c);stats.certificateMs+=Date.now()-t;t=Date.now();const x=exact(m.adj,c);stats.baselineMs+=Date.now()-t;stats.baselineNodes+=x.nodes;stats.models++;A(p.L<=x.k&&x.k<=p.U,"bound");
 if(p.L===p.U){t=Date.now();A(verify(s,p,x.k),"source certificate");stats.verifyMs+=Date.now()-t;stats.exactCertificates++;stats.lowerWitnesses+=p.witnesses.length;
 A(!verify(s,p,x.k+1),"external claim");stats.mutationRejects++;
 if(p.witnesses.length){A(!verify(s,{...p,witnesses:p.witnesses.slice(1)},x.k),"missing edge");stats.mutationRejects++;const [edge]=p.witnesses[0];const [u,v]=edge.split(":").map(Number),bad=c.slice();bad[v]=bad[u];A(!verify(s,{...p,colors:bad},x.k),"bad upper");stats.mutationRejects++;
 if(mutate)for(const [e] of p.witnesses){const changed=source(n,E.filter(([u,v])=>key(u,v)!==e),pad);A(!verify(changed,p,x.k),"source edge deletion");stats.mutationRejects++;}}
 }else{A(!verify(s,p,x.k),"unknown rejected");stats.unknown++;}
 if(name)panels.push({name,n,edges:E.length,pad,depth:s.depth,dagNodes:s.nodes.length,productNodes:m.productNodes,L:p.L,U:p.U,optimum:x.k,exactNodes:x.nodes,witnesses:p.witnesses.length,receiptChars:JSON.stringify(p).length});
}
function join(sizes,t,pad){const n=t+sizes.reduce((a,b)=>a+b,0);let group=seq(t),local=seq(t).map(()=>0),offset=t;for(let i=0;i<sizes.length;i++)for(let j=0;j<sizes[i];j++){group[offset]=t+i;local[offset++]=j;}const E=pairs(n).filter(([u,v])=>group[u]!==group[v]||(group[u]>=t&&(local[v]-local[u]===1||local[v]-local[u]===sizes[group[u]-t]-1)));return {n,E,pad};}
for(const [sizes,t,pad] of [[[5],0,0],[[7],3,8],[[9],4,16],[[5,7],2,20],[[5,5,5],1,24],[[11],7,20]]){const a=join(sizes,t,pad);trial("join "+t+"+"+sizes.join("+"),a.n,a.E,pad,true);}
for(let i=0;i<128;i++){const n=6+i%5,E=pairs(n).filter(()=>rnd()%100<20+(i%5)*15);trial(null,n,E,i%4,false);}
const E=[];for(let i=0;i<5;i++){const j=(i+1)%5;E.push([Math.min(i,j),Math.max(i,j)],[i,j+5],[j,i+5],[i+5,10]);}
trial("Mycielski C5",11,E.map(([u,v])=>[Math.min(u,v),Math.max(u,v)]),10,false);
A(panels.at(-1).optimum===4&&panels.at(-1).L===3,"negative control");
return {stats,panels,seed:"0x2fce9123"};
}
console.log(JSON.stringify(run(),null,2));
