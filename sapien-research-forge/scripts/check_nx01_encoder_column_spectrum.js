/* NX-01 P3 2026-12-30 | SYNTHETIC | prior 3bd3cad285cc370653ef60234739310551d89e46 | PR #27.
Source: check_nx01_terminal_width_dual_spectrum.js at prior (blob acc0d48b4abe820c96759cf9cc171340f2ece718).
Same finite binary partial F, nonempty set-valued E,T,D, all-path correctness. q=|X|, a=|A|, H(s) terminal decoder signature multiplicity.
For U subset X use an outer inclusion-exclusion on nonempty E(x). A first memory column chooses I subset U (inputs incident to it) and J subset A (rows allowed nonempty in inner IE). Define z_s(I,J)=# {a in J: I x {a} subset s}. Let K_U(Z)=sum_{I subset U,J subset A} (-1)^(|A|-|J|) product_s Z_s^z_s. Each labeled first state chooses independently, so coefficient p_U(z)=[Z^z] K_U(Z)^w counts signed column configurations. For fixed z, each terminal state independently chooses decoder and incident allowed rows, giving B(z)=sum_s H(s)2^z_s. Thus exact spectrum C_b=sum_U (-1)^(q-|U|) sum_{z:B(z)=b} p_U(z). Evaluation sum_b C_b b^v. Proof: distribute polynomial power, recover unique column choices (I,J); inner IE enforces every transition row nonempty, outer IE enforces each E(x) nonempty. Dead states retained. Cancellation exact, no omitted terms. Fixed q,a,R=number of signatures, each exponent <= wa; sparse DP arithmetic bound O(3^q 2^a R + 2^q w 2^(q+a)(wa+1)^R R), storage O((wa+1)^R) vector entries plus output and signature table. Polynomial in w for fixed q,a,R; exponent can be large, bit cost separate; v-independent construction, not a general speed claim. Counts only, no original architecture reconstruction.
Receiver: externally supplied exact source tensor, profile and width checked against receipt, then independently enumerates E,J and explicit decoders to reconstruct exact canonical coefficient map on bounded panel; not a scalable or formal checker. Fixed-v independent terminal reference also tests wide case, not full independent spectrum verification there. Synthetic q=5 three binary suffix maps are individually noninjective and jointly distinguish all five prefixes; selecting any deterministic route from nonempty total all-path sets yields a deterministic executor, so width 4 impossible. Width 5 witness and merged-row width 4 control run.
Classical precursor: lifted model counting via symmetries, Gribkoff/Van den Broeck/Suciu UAI 2014 https://proceedings.mlr.press/r12/gribkoff14a.html ; Van den Broeck et al. IJCAI 2011 https://ijcai.org/proceedings/2011/363 . No originality priority claim. V8 wall times coarse single runs; peak actual RAM, bit operations, energy, dependency and physical copy NOT MEASURED. Bounded integer mask implementation, no arbitrary input support. No OMEGA-006/LRAT/formal proof, no other agents invoked. NX-01 PARTIAL, G0 OPEN/G1 LOCKED. NEXT: independently check polynomial coefficient recurrence using compact modular/full integer certificates, compare dense/sparse power and optimized reference with equal assurance; reject bad coefficients/claim binding without relying on shared producer.
Executed output: {"checks":297,"raw":325116,"updates":58939,"producerMs":105,"referenceMs":358,"terminalChecks":204,"terminalMs":11,"receipts":99,"rejections":396,"verifyMs":24,"held":{"raw":57600,"updates":1792,"peak":225,"terms":96,"heldLiftMs":2,"heldRefMs":97},"wide":{"w":12,"priorRaw":"68685926400","kernelTerms":18,"updates":7800,"peak":455,"terms":199,"bigMs":7,"bitLength":82},"path":{"negative":1024,"validNegative":0,"positive":3125,"validPositive":120,"relaxed":1024,"validRelaxed":24,"pathQueries":15},"totalMs":662}
*/
function experiment(){
  "use strict";
  const assert=(b,m)=>{if(!b)throw Error(m)}, S=n=>Array.from({length:n},(_,i)=>i), now=()=>Date.now();
  const add=(m,k,v)=>{const n=(m.get(k)||0n)+v;if(n)m.set(k,n);else m.delete(k)};
  const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
  const digits=(i,b,n,off=0)=>S(n).map(()=>{let x=i%b+off;i=Math.floor(i/b);return x});
  const canonical=m=>[...m].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([b,c])=>[String(b),String(c)]);
  const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
  const value=(M,v)=>[...M].reduce((n,[b,c])=>n+c*b**BigInt(v),0n);
  function signatures(F){
    const q=F.length,a=F[0].length,m=F[0][0].length;let H=new Map([[(1<<(q*a))-1,1n]]);
    for(let y=0;y<m;y++){
      let N=new Map();for(const [s,h] of H)for(let b=1;b<=3;b++){
        let t=0;for(let x=0;x<q;x++)for(let j=0;j<a;j++)if(F[x][j][y]<0||b===1<<F[x][j][y])t|=1<<(x*a+j);
        add(N,s&t,h);
      }H=N;
    }return [...H].sort(([a],[b])=>a-b);
  }
  function lifted(F,w){
    const q=F.length,a=F[0].length,H=signatures(F),r=H.length,B=new Map();
    let kernelTerms=0,updates=0,peak=0,finalStates=0;
    for(let U=0;U<1<<q;U++){
      const K=new Map();
      for(let I=U;;I=(I-1)&U){
        const need=S(a).map(j=>S(q).reduce((m,x)=>m|((I>>x&1)?1<<(x*a+j):0),0));
        for(let J=0;J<1<<a;J++){
          const k=H.map(([s])=>need.reduce((n,t,j)=>n+((J>>j&1)&&(s&t)===t?1:0),0)).join(",");
          add(K,k,(a-pc(J))%2?-1n:1n);kernelTerms++;
        }if(I===0)break;
      }
      const kernel=[...K].map(([k,c])=>[k.split(",").map(Number),c]);
      let P=new Map([[S(r).map(()=>0).join(","),1n]]);
      for(let i=0;i<w;i++){
        let N=new Map();for(const [key,c] of P){const z=key.split(",").map(Number);for(const [v,d] of kernel){add(N,z.map((n,j)=>n+v[j]).join(","),c*d);updates++}}
        P=N;peak=Math.max(peak,P.size);
      }finalStates+=P.size;
      for(const [key,c] of P){const z=key.split(",").map(Number);const b=H.reduce((n,[s,h],j)=>n+h*(1n<<BigInt(z[j])),0n);add(B,b,(q-pc(U))%2?-c:c)}
    }
    return {B,kernelTerms,updates,peak,finalStates,r};
  }
  // Independent explicit E,J,d reference: no signature or lifted recurrence.
  function reference(F,w){
    const q=F.length,a=F[0].length,m=F[0][0].length,R=w*a,B=new Map(),ds=S(3**m).map(i=>digits(i,3,m,1));let raw=0;
    for(let i=0;i<((1<<w)-1)**q;i++){
      const E=digits(i,(1<<w)-1,q,1);
      const masks=ds.map(d=>S(R).reduce((k,r)=>{const s=Math.floor(r/a),j=r%a;let ok=true;for(let x=0;x<q&&ok;x++)if(E[x]>>s&1)for(let y=0;y<m;y++)if(F[x][j][y]>=0&&d[y]!==1<<F[x][j][y]){ok=false;break}return k|(ok?1<<r:0)},0));
      for(let J=0;J<1<<R;J++){let b=0n;for(const k of masks)b+=1n<<BigInt(pc(k&J));add(B,b,(R-pc(J))%2?-1n:1n);raw++}
    }return {B,raw};
  }
  // Independent fixed-v terminal enumeration plus source-cover IE, not the lifted spectrum recurrence.
  function terminal(F,w,v){
    const q=F.length,a=F[0].length,m=F[0][0].length;let total=0n;
    for(let i=0;i<3**(m*v);i++){
      const D=digits(i,3,m*v,1),g=[];
      for(let I=0;I<1<<q;I++){
        let n=1n;for(let j=0;j<a;j++){let c=0;for(let u=0;u<v;u++){let ok=true;for(let x=0;x<q&&ok;x++)if(I>>x&1)for(let y=0;y<m;y++)if(F[x][j][y]>=0&&D[u*m+y]!==1<<F[x][j][y]){ok=false;break}if(ok)c++}n*=(1n<<BigInt(c))-1n}g[I]=n;
      }
      for(let U=0;U<1<<q;U++){let b=0n;for(let I=U;;I=(I-1)&U){b+=g[I];if(!I)break}total+=((q-pc(U))%2?-1n:1n)*b**BigInt(w)}
    }return total;
  }
  function table(z,m){const a=digits(z,3,4*m,-1);return S(2).map(x=>S(2).map(j=>a.slice((2*x+j)*m,(2*x+j+1)*m)))}
  // External claim-bound bounded receiver; explicitly recomputes entire coefficient map.
  function receipt(F,w,B){return {profile:"partial-binary-all-path-v1",source:F,width:w,spectrum:canonical(B)}}
  function verify(F,w,r){
    if(r.profile!=="partial-binary-all-path-v1"||r.width!==w||JSON.stringify(r.source)!==JSON.stringify(F))return false;
    return JSON.stringify(r.spectrum)===JSON.stringify(canonical(reference(F,w).B));
  }
  let checks=0,raw=0,updates=0,producerMs=0,referenceMs=0,terminalMs=0,terminalChecks=0,receipts=0,rejections=0,verifyMs=0;
  const start=now();
  const panel=[...S(81).map(z=>[table(z,1),[1,2,3]]),...S(18).map(z=>[table(z*347,2),[1,2,3]])];
  for(const [F,widths] of panel)for(const w of widths){
    let t=now();const p=lifted(F,w);producerMs+=now()-t;t=now();const r=reference(F,w);referenceMs+=now()-t;
    assert(equal(p.B,r.B),"coefficient mismatch");checks++;raw+=r.raw;updates+=p.updates;
    if(w===2){const rec=receipt(F,w,p.B);t=now();assert(verify(F,w,rec),"receipt");verifyMs+=now()-t;receipts++;
      const bad={...rec,spectrum:rec.spectrum.length?rec.spectrum.map(([b,c],i)=>[b,i?c:String(BigInt(c)+1n)]):[["1","1"]]};
      for(const b of [bad,{...rec,width:w+1},{...rec,profile:"other"},{...rec,source:[[[7]]]}]){assert(!verify(F,w,b),"accepted mutation");rejections++}
      for(const v of [1,2]){t=now();assert(value(p.B,v)===terminal(F,w,v),"terminal mismatch");terminalMs+=now()-t;terminalChecks++}
    }
  }
  // Held-out equal-coefficient comparison, small enough to run both.
  const held=table(4937,2);let t=now(),h=lifted(held,4),heldLiftMs=now()-t;t=now();let href=reference(held,4),heldRefMs=now()-t;assert(equal(h.B,href.B),"held-out");
  // Wide first layer; independent fixed-v checks, not a claim of full independent spectrum verification.
  const Fwide=[[[0]],[[1]]];t=now();const big=lifted(Fwide,12),bigMs=now()-t;
  for(let v=1;v<=6;v++){assert(value(big.B,v)===terminal(Fwide,12,v),"wide terminal");terminalChecks++}
  assert(value(big.B,1)===0n&&value(big.B,2)>0n,"width positivity");
  // New q=5 path: three noninjective binary suffix probes; deterministic selectors necessary
  // for any total set-valued all-path architecture. Each encoder assignment is tested
  // by explicit decoder consistency; a positive witness is executed.
  const F5=[[0,0,0],[0,0,1],[0,1,0],[1,0,0],[1,1,1]];
  function encoders(F,w){let valid=0,first=null;
    for(let i=0;i<w**F.length;i++){const E=digits(i,w,F.length),D=S(w).map(()=>[-1,-1,-1]);let ok=true;
      for(let x=0;x<F.length;x++)for(let j=0;j<3;j++){if(D[E[x]][j]!==-1&&D[E[x]][j]!==F[x][j])ok=false;D[E[x]][j]=F[x][j]}
      if(ok){valid++;if(!first)first={E,D}}
    }return {tested:w**F.length,valid,first};
  }
  const neg=encoders(F5,4),pos=encoders(F5,5),relax=F5.map(x=>x.slice());relax[1]=relax[0].slice();const ctrl=encoders(relax,4);
  assert(neg.valid===0&&pos.valid===120&&ctrl.valid===24,"path");
  let pathQueries=0;for(let x=0;x<5;x++)for(let j=0;j<3;j++){assert(pos.first.D[pos.first.E[x]][j]===F5[x][j],"path traversal");pathQueries++}
  return {checks,raw,updates,producerMs,referenceMs,terminalChecks,terminalMs,receipts,rejections,verifyMs,held:{raw:href.raw,updates:h.updates,peak:h.peak,terms:h.B.size,heldLiftMs,heldRefMs},wide:{w:12,priorRaw:String((2n**12n-1n)**2n*2n**12n),kernelTerms:big.kernelTerms,updates:big.updates,peak:big.peak,terms:big.B.size,bigMs,bitLength:value(big.B,6).toString(2).length},path:{negative:neg.tested,validNegative:neg.valid,positive:pos.tested,validPositive:pos.valid,relaxed:ctrl.tested,validRelaxed:ctrl.valid,pathQueries},totalMs:now()-start};
}
console.log(JSON.stringify(experiment()));
