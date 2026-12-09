# NX-114 ek | Radar: işbirliği gerektiren önbellek
9 Aralık 2026 · 16:00 TSİ · Burak Çakay / Nexus
Radar koşusu tamamlandı: 2026-12-09T12:50:54.494735Z. NX-114 ilk kaydından sonra alındı; önceki kayıt değişmedi.

Kökten bağımlılığa doğru yönlü bir DAG'da S önbelleğe alındığında S'den geçen yürütmeyi durdur. Başlangıçta erişilen v için D_v, tek başına v'yi engelleyen adaylar. Eğer C\D_v, v'yi durdurmuyorsa v'nin tasarruf fonksiyonu tam olarak D_v'ye değme göstergesidir, dolayısıyla submodülerdir. Aksi halde C\D_v'den en küçük durdurucu T'yi seç: |T|≥2. T'yi iki öz alt kümeye böl; ikisinin getirisi 0, birleşimin 1. Bu, her negatif olmayan maliyet seçimi için submodülerlik iddiasını bozar (yalnız v'ye birim ağırlık ver). Koşul tek bir sabit ağırlık vektörü için zorunlu diye okunmamalı.

Bağımsız JS bitmask taraması: kök aday değil; 1.024 topolojik sıralı beş düğümlü DAG, 16.384 aday paneli, kök hariç 43.920 erişilir düğüm karşılaştırması. 480 panelde koşul başarısız, ölçüt ve tam altküme submodülerlik sınaması arasında uyuşmazlık sıfır. Sentetik karakterizasyon; Lean süresi veya gerçek önbellek performansı değildir.

Öncelik ve kapsam: [Xu, güncel v4](https://arxiv.org/abs/2608.11782v4) türetim DAG'ında kısmi yol kesme ve kanıt önbelleğini içeriyor; bağımlılık geometrisi tek başına özgünlük iddiası değil. [Yuhan Chen, ISAAC 2026](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ISAAC.2026.22) sabit alfabeli en küçük gramer için kesin dizi algoritması; AST semantik eşdeğerliği değil. [Aksenov vd. v2](https://arxiv.org/html/2603.20396v2) Mathlib üzerinde sarmalanmış/açılmış ifade uzunluğu inceliyor; donanım kazancı ölçümü değil.

```js
let cases=0,failures=0,vertices=0;
const n=5,edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
for(let g=0;g<1024;g++){
 const out=Array(n).fill(0);edges.forEach(([i,j],k)=>{if(g>>k&1)out[i]|=1<<j});
 function reach(s){let a=1;for(let i=0;i<n;i++)if((a>>i&1)&&!(s>>i&1))a|=out[i];return a&~s;}
 const R=Array.from({length:32},(_,s)=>reach(s)),base=R[0];
 for(let C=0;C<32;C+=2){
  let fail=false;cases++;
  const ss=[];for(let s=C;;s=(s-1)&C){ss.push(s);if(!s)break;}
  for(let v=1;v<n;v++)if(base>>v&1){
   vertices++;let D=0,good=true;for(let i=1;i<n;i++)if((C>>i&1)&&!(R[1<<i]>>v&1))D|=1<<i;
   for(const A of ss)for(const B of ss)if(((R[A]>>v&1)+(R[B]>>v&1))>((R[A|B]>>v&1)+(R[A&B]>>v&1)))good=false;
   if(good!==!!(R[C&~D]>>v&1))throw Error('mismatch');fail||=!good;
  }
  failures+=fail;
 }
}
console.log({cases,failures,vertices});
```
