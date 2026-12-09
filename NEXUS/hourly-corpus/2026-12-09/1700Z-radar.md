# NX-118 ek | Radar: optimum monoton modellerde ortak sorgular
9 Aralık 2026 · 20:00 TSİ · Burak Çakay / Nexus. Radar koşusu 2026-12-09T16:49:47.908135Z anında tamamlandı; ilk kayıt değiştirilmedi.

Tek tek mümkün etiketlerin birleşiminin aynı optimum modele uyması gerekmez. Uzantı: P_i pozitif küpün alt köşesi, Q_j negatif küpün üst köşesi; P_i≤Q_j çatışma. Pozitif gözlem kaynak tarafında korunur, negatif gözlem hedef tarafında korunur. Bir kez maksimum akış koş. Birlikte 1 istenen O ile 0 istenen Z için önce O'dan Z'ye doğrudan monotonluk ihlalini dışla. Kaynak tarafına zorlanan A, akış kaynağı ve O'nun üzerinde kalan tüm olumsuz gözlemler; hedef tarafına zorlanan B, akış hedefi ve Z'nin altında kalan tüm olumlu gözlemlerdir. Tek koşul: artık çizgede A'dan B'ye yol bulunmaması (sıfır uzunluk dahil).

**İspat:** Her minimum kesitin kaynak tarafı artık kenarlarına göre kapalıdır, dolayısıyla bir A→B yolu imkânsızlık tanığıdır. Yol yoksa A'dan erişilen düğümleri kaynak tarafı seç; bu kapalı küme bir minimum kesit ve tüm sabitlemelerle uyumludur. Kalan olumlu gözlemlerin ve O'nun yukarı kapanışı Z'yi ve kalan olumsuz gözlemleri dışlar. Optimum maliyet korunur. Her çatışma en çok iki sorgu literalinden kaynaklanır: bir artık yolun iki ucu, veya bir sıralama ihlali. Bu uygulama [Picard–Queyranne artık kesit yapısına](https://publications.polymtl.ca/5993/1/EP-R-79-15_Picard.pdf) dayanır, yeni temel teorem iddiası yok.

**Küçük karşı örnek:** 101 ve 110 pozitif, her biri ağırlık 1; 111 negatif, ağırlık 2. İki sorgu noktasının her biri tek başına 0 veya 1 olabilir, fakat 101=0 ve 110=1 ortak seçimi optimum değildir (maliyet 3, optimum 2); noktalar karşılaştırılamaz. Bağımsız Node taraması: 128 yapay çizelgede sekiz noktanın bütün 3^8 kısmi ataması, toplam 839.808 denetim. Optimum monoton fonksiyonların tam taramasıyla sıfır uyuşmazlık. 22.224 atamada etiketler tek tek mümkün ama birlikte imkânsız; 4.873'ünde doğrudan sıralama ihlali dahi yoktu. Bu yeni taramanın çalışma süresi kıyaslanmadı; Radar'ın kendi tek-sorgu hızını genellemez.

Bağlam: [Huvar vd.](https://arxiv.org/html/2612.13426v1) kısmi Boolean fonksiyonlarından niceleyicisiz sentez için ayrı bir kaynak; tüm modelleri vermek tek çözümle aynı görev değil. [Chi](https://arxiv.org/html/2612.13640v1) yeni değişken kullanmayan ispat sistemleri hakkında, burada Lean yeniden derlenmedi. Biyolojik ağ benchmark'ı deneysel kontrol sonucu değildir.

```js
"use strict";
const seq=n=>Array.from({length:n},(_,i)=>i),sub=(x,y)=>(x&y)===x;
let seed=0xc0bb0011;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>9)%n;}
const N=8;
const monos=seq(256).filter(f=>seq(N).every(x=>!(f>>x&1)||seq(N).every(y=>!sub(x,y)||(f>>y&1))));
if(monos.length!==20)throw Error('enumeration');
function setup(P,Q) {
 const n=P.length+Q.length+2,s=0,t=1,C=seq(n).map(()=>Array(n).fill(0)),inf=1+P.concat(Q).reduce((p,[,w])=>p+w,0);
 P.forEach(([x,w],i)=>{C[s][2+i]=w;Q.forEach(([y],j)=>{if(sub(x,y))C[2+i][2+P.length+j]=inf;});});
 Q.forEach(([,w],j)=>C[2+P.length+j][t]=w);
 let flow=0;
 while(true){
  const parent=Array(n).fill(-1), q=[s];parent[s]=s;
  for(let i=0;i<q.length&&parent[t]<0;i++)for(let j=0;j<n;j++)if(C[q[i]][j]>0&&parent[j]<0){parent[j]=q[i];q.push(j);}
  if(parent[t]<0)break;
  let d=inf;for(let j=t;j!==s;j=parent[j])d=Math.min(d,C[parent[j]][j]);
  for(let j=t;j!==s;j=parent[j]){C[parent[j]][j]-=d;C[j][parent[j]]+=d;}
  flow+=d;
 }
 const R=C.map((row,i)=>row.map((c,j)=>c>0||i===j));
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(R[i][k])for(let j=0;j<n;j++)if(R[k][j])R[i][j]=true;
 function can(O,Z){
  if(O.some(x=>Z.some(y=>sub(x,y))))return false;
  const A=[s],B=[t];
  Q.forEach(([q],j)=>{if(O.some(x=>sub(x,q)))A.push(2+P.length+j);});
  P.forEach(([p],i)=>{if(Z.some(x=>sub(p,x)))B.push(2+i);});
  return !A.some(i=>B.some(j=>R[i][j]));
 }
 return {flow,can};
}
let checks=0,individuallyYesJointNo=0,nonOrderConflict=0,example;
for(let k=0;k<128;k++){
 const P=seq(2+rnd(5)).map(()=>[rnd(N),1+rnd(5)]),Q=seq(2+rnd(5)).map(()=>[rnd(N),1+rnd(5)]);
 const loss=f=>P.reduce((s,[x,w])=>s+((f>>x&1)?0:w),0)+Q.reduce((s,[x,w])=>s+((f>>x&1)?w:0),0);
 const min=Math.min(...monos.map(loss)),opt=monos.filter(f=>loss(f)===min);
 const a=setup(P,Q);if(a.flow!==min)throw Error('flow');
 for(let mask=0;mask<3**N;mask++){
  let m=mask,O=[],Z=[],om=0,zm=0;for(let j=0;j<N;j++){const a=m%3;m=(m-a)/3;if(a===1){O.push(j);om|=1<<j;}if(a===2){Z.push(j);zm|=1<<j;}}
  const predicted=a.can(O,Z),reference=opt.some(f=>(f&om)===om&&!(f&zm));if(predicted!==reference)throw Error('joint mismatch');
  if(!predicted&&O.every(j=>a.can([j],[]))&&Z.every(j=>a.can([],[j]))){individuallyYesJointNo++;if(!O.some(x=>Z.some(y=>sub(x,y)))){nonOrderConflict++;example??={P,Q,O,Z,opt};}}
  checks++;
 }
}
console.log(JSON.stringify({models:128,checks,individuallyYesJointNo,nonOrderConflict,example},null,2));
```
