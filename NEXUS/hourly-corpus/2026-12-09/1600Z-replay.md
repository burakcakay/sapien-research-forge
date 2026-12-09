# NX-117 yeniden oynatma eki | Audit 012
Burak Çakay / Nexus · 9 Aralık 2026

Bu ek [19:00 NX-117 raporu](https://github.com/burakcakay/sapien-research-forge/blob/85e078f0f02b0bd38e8a0d2cdcec0a1301d32eec/NEXUS/hourly-corpus/2026-12-09/1600Z.md) ve [Audit 012 bulgusu](https://github.com/burakcakay/sapien-research-forge/pull/27#issuecomment-7558349641) içindir. İlk rapor değiştirilmedi. Aşağıdaki özgün sentetik betikler, 34 eşli tekrardaki sayısal süre kayıtları, kaynak tohumları ve Node sürümü yayımlanıyor; kişisel veri veya makine tanımlayıcısı yok. Yeni süre koşusu çalıştırılmadı. İlk ölçüm İlmek'in; bağımsız tekrar henüz teyit edilmedi.

## Komut ve maliyet muhasebesi
Aşağıdaki beş dosyayı adlarıyla `NX-PREP-117/` içine çıkar. Yanına `NX-115/` klasörü aç ve [sabit kaynak klasöründen](https://github.com/burakcakay/sapien-research-forge/tree/49d2dc128a6b5453548e1273bb235bfc2f8a7cdf/sapien-research-forge/scripts) `check_nx01_exact_optimum_receipt.js` ile `check_nx01_upper_macro_policy.js` dosyalarını oraya al; betikler Git bloblarını kontrol eder. Node v24.22.3 ile `node NX-PREP-117/preflight.js` ve `node NX-PREP-117/matched.js` çalıştır. Kayıtlı süre JSON’unun üzerine yazma; yeni sonuç dosyasına yönlendir.

Her iki yol aynı semantik hedefler arası önbelleği alır. Kayıt alanları `produce` (grup yolunda grup keşfi dahil üretim ve serileştirme), `reader` (ayrıştırma ve kesin tanık doğrulama), `total` (ikisinin toplamı), hepsi milisaniye. `pairs` iç sırası [tam,grup], koşma sırası dönüşümlü. Dört ısınma, 17 çift/panel. Doğruluk için eski tam çözücü ayrı, zamanlamasız kontrolde; toplam durum sayısı grup keşfi durumlarını içermez, süre grup keşfini içerir. Disk/ağ I/O, süreç açılışı, RAM ve enerji ölçülmedi. Dokuz yapılı ve 12 rastgele dört-durum kaynağı sentetiktir. Aynı tohumlar kaynak kodunda, Node sürümü JSON'da.

Özgün `matched.json` SHA-256: ea1c32fbebc7751f82dfe6640f4e7b9d2aec1ab0dda0d2d536791090d6328ccc. Aşağıdaki blokları kaydederken dosya sonu LF karakterini koru.

## cached_reference.js

```js
"use strict";
// Produces the original receipt engine's reference interface. Source scope lives in this closure.
exports.factory=function(X,c,mode){
 const N=X.length,A=(1<<N)-1,F=(1<<c.length)-1,inf=1+c.reduce((a,b)=>a+b,0);
 const ids=m=>{const a=[];while(m){let b=m&-m;a.push(31-Math.clz32(b));m^=b;}return a;};
 const fibers=new Map(), shared=new Map(), stats={n:0,hits:0};
 return {stats,reference(q,s){
  const local=new Map(),sig=new Map(),term=new Map();
  function signature(B){
   if(!sig.has(B)){
    const labels=new Map(), pattern=[];
    for(const j of ids(B)){if(!labels.has(q[j]))labels.set(q[j],labels.size);pattern.push(labels.get(q[j]));}
    sig.set(B,pattern.join(','));
   }
   return sig.get(B);
  }
  function terminal(B){if(!term.has(B)){const a=ids(B);term.set(B,a.every(j=>q[j]===q[a[0]]));}return term.get(B);}
  function children(B,U,t,i){
   const k=B+':'+i; if(!fibers.has(k)){const m=new Map();for(const j of ids(B)) m.set(X[j][i],(m.get(X[j][i])||0)|(1<<j));fibers.set(k,[...m.values()]);}
   const v=U^(1<<i),out=fibers.get(k).map(b=>[b,v,t,b]);if(t)out.push([B,v,t-1,0]);return out;
  }
  function V(B,U,t){
   const k=B+':'+U+':'+t;if(local.has(k))return local.get(k);
   const termB=terminal(B);
   if(termB){local.set(k,0);return 0;}
   const sk=mode==='semantic'?k+':'+signature(B):null;
   if(sk!==null&&shared.has(sk)){const z=shared.get(sk);stats.hits++;local.set(k,z);return z;}
   stats.n++;let z=inf;
   for(const i of ids(U)){let w=0;for(const [b,u,r] of children(B,U,t,i))w=Math.max(w,V(b,u,r));z=Math.min(z,inf,c[i]+w);}
   if(sk!==null) shared.set(sk,z);local.set(k,z);return z;
  }
  const v=V(A,F,s);return {value:v===inf?null:v,V,children,terminal,A,F,inf,memo:local};
 }};
};
```

## preflight.js

```js
"use strict";
const fs=require('node:fs'), crypto=require('node:crypto'),{performance}=require('node:perf_hooks');
const file=fs.readFileSync(__dirname+'/../NX-115/check_nx01_exact_optimum_receipt.js');
if(crypto.createHash('sha1').update('blob '+file.length+'\0').update(file).digest('hex')!=='5af5402c552db9f9699bcdc9e574fb6f98556d06')throw Error('pin');
const src=file.toString(), K=new Function(src.slice(0,src.indexOf('// Specialized baseline:'))+'return {reference,produce,verify};} return research();')();
const {factory}=require('./cached_reference.js');
let seed=0x8ff249cf;
function rng(l){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%l;}
const seq=n=>Array.from({length:n},(_,i)=>i);
function partitions(n){const out=[]; function walk(q,m){if(q.length===n){out.push(q);return;}for(let i=0;i<=m+1;i++)walk([...q,i],Math.max(m,i));}walk([],-1);return out;}
const fixtures=seq(16).map(i=>{let n=3+i%4;return {X:seq(4).map(()=>seq(n).map(()=>rng(3))),c:seq(n).map(()=>1+rng(9)),t:i%3};});
const measures={};let agreements=0;
for(const mode of ['stock','fibers','semantic']){
 let expansion=0,hits=0;const begin=performance.now();
 for(const {X,c,t} of fixtures){
  const f=factory(X,c,mode);
  for(const q of partitions(4)){
   const r=mode==='stock'?K.reference(X,q,c,t):f.reference(q,t),p=K.produce(X,q,c,t,r);
   if(!K.verify(X,q,c,t,r.value,p))throw Error('receipt rejected');
   if(mode!=='stock'){
    const o=K.reference(X,q,c,t),orig=K.produce(X,q,c,t,o);
    if(JSON.stringify(orig)!==JSON.stringify(p))throw Error('receipt disagreement');
    agreements++;
   }
  }
  expansion+=f.stats.n;hits+=f.stats.hits;
 }
 measures[mode]={expansion,hits,elapsed_with_crosscheck:performance.now()-begin};
}
console.log(JSON.stringify({seed:'0x8ff249cf',fixtures:fixtures.length,targets_per_mode:fixtures.length*15,agreements,measures},null,2));
```

## matched.js

```js
"use strict";
const fs=require('node:fs'), crypto=require('node:crypto'),{performance}=require('node:perf_hooks');
const a=__dirname+'/../NX-115/';
function pin(name,sha){
 const b=fs.readFileSync(a+name);if(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('pin');return b.toString();
}
const exact=pin('check_nx01_exact_optimum_receipt.js','5af5402c552db9f9699bcdc9e574fb6f98556d06');
const upper=pin('check_nx01_upper_macro_policy.js','87daed9cab1e2a85f7ce87d57c0b552fa3075c28');
const K=new Function(exact.slice(0,exact.indexOf('// Specialized baseline:'))+'return {reference,produce,verify,scope};}return research();')();
const U=new Function(upper.slice(0,upper.indexOf(' const S={thresholdCases:'))+'return {synth,verify,scope};}return run(arguments[0]);')(exact);
const {factory}=require('./cached_reference.js');
const J=JSON.stringify,ok=(v,m)=>{if(!v)throw Error(m)},seq=n=>Array.from({length:n},(_,i)=>i);
function joint(X,G){const seen=new Map();return X.map(row=>{const k=J(G.map(i=>row[i])); if(!seen.has(k))seen.set(k,seen.size);return seen.get(k);});}
function discover(X,c,t){
 let L=seq(c.length), G=[], proof=null, attempts=0;
 for(const i of L.slice().sort((i,j)=>c[j]-c[i]||i-j)){
  const V=L.filter(j=>j!==i),H=[...G,i];if(V.length<=t)continue;
  const Y=X.map(r=>V.map(j=>r[j])),w=V.map(j=>c[j]),q=joint(X,H),d=Math.min(...H.map(j=>c[j]));
  attempts++;
  const r=U.synth(Y,q,w,t,d);
  if(r.p){L=V;G=H;proof=r.p;}
 }
 return {L,G,proof,attempts};
}
function encode(X,c,t,qs,group){
 const search=group?discover(X,c,t):{L:seq(c.length),G:[],proof:null,attempts:0};
 const {L,G,proof,attempts}=search, Y=X.map(r=>L.map(i=>r[i])),w=L.map(i=>c[i]), a=factory(Y,w,'semantic');
 const targets=qs.map(q=>{const r=a.reference(q,t),p=K.produce(Y,q,w,t,r);return [q,r.value,p.proofs];});
 return {wire:J(group&&G.length?['G',X,c,t,L,G,proof.nodes,targets]:['F',X,c,t,targets]),attempts,removed:G.length,expansions:a.stats.n,hits:a.stats.hits};
}
function decode(X,c,t,qs,wire){
 const z=JSON.parse(wire);ok(J(z[1])===J(X)&&J(z[2])===J(c)&&z[3]===t,'header');
 let Y=X,w=c,targets=z[4];
 if(z[0]==='G'){
  const [L,G,nodes,TT]=z.slice(4), all=L.concat(G);
  ok(z.length===8&&L.length>t&&G.length&&all.length===c.length&&new Set(all).size===c.length&&all.every(i=>Number.isInteger(i)&&i>=0&&i<c.length),'partition');
  Y=X.map(r=>L.map(i=>r[i]));w=L.map(i=>c[i]);const q=joint(X,G),d=Math.min(...G.map(i=>c[i]));
  ok(U.verify(Y,q,w,t,d,{scope:U.scope(Y,q,w,t,d),nodes}),'macro');targets=TT;
 }else ok(z[0]==='F'&&z.length===5,'tag');
 ok(targets.length===qs.length,'count');return targets.map(([q,v,proofs],i)=>{ok(J(q)===J(qs[i])&&K.verify(Y,q,w,t,v,{scope:K.scope(Y,q,w,t),value:v,proofs}),'target');return v;});
}
function partitions(n){const out=[]; function walk(q,m){if(q.length===n){out.push(q);return;}for(let i=0;i<=m+1;i++)walk([...q,i],Math.max(m,i));}walk([],-1);return out;}
let seed=0xa0d12947;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
const patterned=seq(9).map(i=>{const t=i%3, r=t+1;return {
 X:seq(4).map(j=>[...seq(r).map(()=>j&1),...seq(r).map(()=>j>>1),i%2?j:(j&1)^(j>>1),i%2?(j&1):(j&1)&(j>>1)]),
 c:[...seq(2*r).map(j=>1+j%2),7+i,9+i], t};});
const random=seq(12).map(i=>{let n=3+i%4;return {X:seq(4).map(()=>seq(n).map(()=>rng(5))),c:seq(n).map(()=>1+rng(9)),t:i%3};});
for(const m of [...patterned,...random])m.qs=partitions(m.X.length);
function trial(panel,group, check){
 const start=performance.now();const got=panel.map(({X,c,t,qs})=>encode(X,c,t,qs,group));const mid=performance.now();
 const values=panel.map(({X,c,t,qs},i)=>decode(X,c,t,qs,got[i].wire));const end=performance.now();
 if(check)panel.forEach(({X,c,t,qs},i)=>qs.forEach((q,j)=>ok(K.reference(X,q,c,t).value===values[i][j],'stock value')));
 const count=k=>got.reduce((s,x)=>s+x[k],0);
 return {produce:mid-start,reader:end-mid,total:end-start,bytes:got.reduce((s,g)=>s+Buffer.byteLength(g.wire),0),hits:count('hits'),states:count('expansions'),attempts:count('attempts'),removed:count('removed'),sourcesWithRemoval:got.filter(g=>g.removed>0).length};
}
const med=a=>a.slice().sort((a,b)=>a-b)[a.length>>1];
const results=[patterned,random].map(p=>{
 const F=trial(p,false,true),G=trial(p,true,true);
 for(let i=0;i<4;i++){trial(p,false,false);trial(p,true,false);}
 let pairs=[];for(let i=0;i<17;i++){let f,g;if(i%2){g=trial(p,true,false);f=trial(p,false,false);}else{f=trial(p,false,false);g=trial(p,true,false);}pairs.push([f,g]);}
 return {sources:p.length,targets:p.length*15,F,G,pairs, medians:['produce','reader','total'].map(k=>[med(pairs.map(x=>x[0][k])),med(pairs.map(x=>x[1][k]))]), wins:pairs.filter(([f,g])=>g.total<f.total).length};
});
console.log(J({node:process.version,seed:'0xa0d12947',results}));
```

## preflight.json

```json
{
  "seed": "0x8ff249cf",
  "fixtures": 16,
  "targets_per_mode": 240,
  "agreements": 480,
  "measures": {
    "stock": {
      "expansion": 0,
      "hits": 0,
      "elapsed_with_crosscheck": 96.94203999999999
    },
    "fibers": {
      "expansion": 11077,
      "hits": 0,
      "elapsed_with_crosscheck": 97.30179500000003
    },
    "semantic": {
      "expansion": 3112,
      "hits": 6470,
      "elapsed_with_crosscheck": 90.79968399999996
    }
  }
}
```

## matched.json

```json
{"node":"v24.22.3","seed":"0xa0d12947","results":[{"sources":9,"targets":135,"F":{"produce":92.25601900000001,"reader":21.267471,"total":113.52349000000001,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},"G":{"produce":30.94448,"reader":10.096521999999993,"total":41.04100199999999,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9},"pairs":[[{"produce":31.101785000000064,"reader":7.667855000000031,"total":38.769640000000095,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":22.277244999999994,"reader":8.513164000000074,"total":30.790409000000068,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":30.726922999999942,"reader":8.801463000000012,"total":39.528385999999955,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":21.240212999999926,"reader":8.462208000000032,"total":29.70242099999996,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":32.507478000000106,"reader":7.274854999999889,"total":39.782332999999994,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":18.278909,"reader":7.7064229999999725,"total":25.98533199999997,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":35.63241700000003,"reader":9.597469000000046,"total":45.22988600000008,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":20.13897200000008,"reader":11.61837300000002,"total":31.7573450000001,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":32.48721800000021,"reader":8.795874999999796,"total":41.28309300000001,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":24.114434999999958,"reader":19.01556699999992,"total":43.13000199999988,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":57.347684999999956,"reader":10.073386999999911,"total":67.42107199999987,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":48.90955900000017,"reader":9.338209000000006,"total":58.24776800000018,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":34.3876479999999,"reader":7.610258000000158,"total":41.99790600000006,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":22.683773999999858,"reader":9.075700000000097,"total":31.759473999999955,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":35.478477999999996,"reader":9.819428000000016,"total":45.29790600000001,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":24.129578000000038,"reader":7.539086999999881,"total":31.66866499999992,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":41.38541400000008,"reader":9.660105999999814,"total":51.0455199999999,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":20.033597999999984,"reader":9.021223000000191,"total":29.054821000000175,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":30.01493800000003,"reader":7.10249500000009,"total":37.11743300000012,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":18.012755000000197,"reader":11.755552999999964,"total":29.76830800000016,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":31.596669999999904,"reader":14.554366000000073,"total":46.151035999999976,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":24.104715999999826,"reader":7.600010000000111,"total":31.704725999999937,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":30.025079000000005,"reader":8.261275999999953,"total":38.28635499999996,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":20.335481000000073,"reader":8.117546999999831,"total":28.453027999999904,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":33.95565499999998,"reader":9.019694999999956,"total":42.975349999999935,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":22.14392500000008,"reader":8.300447000000077,"total":30.444372000000158,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":34.98190999999997,"reader":9.790460000000166,"total":44.77237000000014,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":22.36272400000007,"reader":7.427685999999994,"total":29.790410000000065,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":35.38652500000012,"reader":8.330633999999918,"total":43.71715900000004,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":18.86939600000005,"reader":10.6243750000001,"total":29.49377100000015,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":28.893055000000004,"reader":7.827624000000014,"total":36.72067900000002,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":19.007360000000062,"reader":7.395579999999882,"total":26.402939999999944,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}],[{"produce":28.97090000000003,"reader":9.992620999999872,"total":38.9635209999999,"bytes":147488,"hits":12505,"states":4765,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":20.532122999999956,"reader":8.305822000000262,"total":28.837945000000218,"bytes":145634,"hits":5829,"states":2100,"attempts":54,"removed":18,"sourcesWithRemoval":9}]],"medians":[[32.507478000000106,21.240212999999926],[8.801463000000012,8.462208000000032],[41.99790600000006,29.790410000000065]],"wins":16},{"sources":12,"targets":180,"F":{"produce":10.707433000000037,"reader":7.181799999999839,"total":17.889232999999876,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},"G":{"produce":16.536247999999887,"reader":10.925912000000153,"total":27.46216000000004,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4},"pairs":[[{"produce":15.414130000000114,"reader":5.744720000000143,"total":21.158850000000257,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":11.969450000000052,"reader":6.970848999999816,"total":18.940298999999868,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":11.953328000000056,"reader":5.480739999999969,"total":17.434068000000025,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":13.019423000000188,"reader":6.220968000000084,"total":19.240391000000272,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":11.060246000000006,"reader":4.609220999999707,"total":15.669466999999713,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":13.209203999999772,"reader":4.846712000000025,"total":18.055915999999797,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":16.16573100000005,"reader":6.201434999999947,"total":22.367165999999997,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.791567000000214,"reader":4.80246199999965,"total":17.594028999999864,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":13.059578999999758,"reader":5.011765000000196,"total":18.071343999999954,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":14.012344000000212,"reader":4.749840999999833,"total":18.762185000000045,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":11.03067800000008,"reader":4.293144000000211,"total":15.323822000000291,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.086182999999892,"reader":6.279377000000295,"total":18.365560000000187,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":12.638502999999673,"reader":6.756028000000242,"total":19.394530999999915,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.312932999999703,"reader":6.083166000000347,"total":18.39609900000005,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":10.946653999999853,"reader":7.025914000000284,"total":17.972568000000138,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":11.980029999999715,"reader":5.480741000000307,"total":17.460771000000022,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":15.522510000000239,"reader":5.698006999999961,"total":21.2205170000002,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":15.142358000000058,"reader":5.181739000000107,"total":20.324097000000165,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":14.309270000000197,"reader":7.690994000000046,"total":22.000264000000243,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":16.000726000000213,"reader":5.240535999999793,"total":21.241262000000006,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":18.835602999999992,"reader":5.089453000000049,"total":23.92505600000004,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.737494999999853,"reader":5.787732000000233,"total":18.525227000000086,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":11.388262000000395,"reader":5.589885999999751,"total":16.978148000000147,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.248489999999947,"reader":6.915903999999955,"total":19.164393999999902,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":11.450001000000157,"reader":4.428978999999799,"total":15.878979999999956,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":11.75854500000014,"reader":5.31034899999986,"total":17.068894,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":12.312310000000252,"reader":4.573370000000068,"total":16.88568000000032,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":11.715221999999812,"reader":6.086271000000124,"total":17.801492999999937,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":13.282776999999896,"reader":5.855589000000236,"total":19.138366000000133,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":11.67810899999995,"reader":5.481157000000167,"total":17.159266000000116,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":12.016230000000178,"reader":4.724087000000054,"total":16.740317000000232,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.317567000000054,"reader":4.559413999999833,"total":16.876980999999887,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}],[{"produce":11.14860200000021,"reader":6.040596999999707,"total":17.189198999999917,"bytes":94187,"hits":2894,"states":1703,"attempts":0,"removed":0,"sourcesWithRemoval":0},{"produce":12.185077999999976,"reader":4.699284999999691,"total":16.884362999999666,"bytes":94230,"hits":2692,"states":1625,"attempts":50,"removed":10,"sourcesWithRemoval":4}]],"medians":[[12.312310000000252,12.312932999999703],[5.589885999999751,5.480741000000307],[17.972568000000138,18.365560000000187]],"wins":9}]}
```
