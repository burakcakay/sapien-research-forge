"use strict";
// Standalone Node-compatible synthetic certificate experiment.
function run(){
  const check=(b,msg)=>{if(!b)throw Error(msg)};
  const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
  const parity=x=>pop(x)&1;
  const ids=(mask,n)=>Array.from({length:n},(_,i)=>i).filter(i=>mask&(1<<i));
  const profiles=["atom","affine","boolean"];
  function scope(M,p,yes){return JSON.stringify([M.m,M.s,M.r,p,yes])}
  function packet(M,p,yes,w){return {scope:scope(M,p,yes),w}}
  function valid(M,p,yes,P){
    if(!profiles.includes(p)||typeof yes!=="boolean"||!P||P.scope!==scope(M,p,yes))return false;
    const {m,s,r}=M,w=P.w,n=s.length;
    if(yes){
      if(p==="atom")return Number.isInteger(w)&&w>=0&&w<m&&s.every((x,i)=>((x>>w)&1)===r[i]);
      if(p==="affine")return Number.isInteger(w)&&w>=0&&w<(1<<(m+1))&&s.every((x,i)=>parity(w&(x|(1<<m)))===r[i]);
      if(!Array.isArray(w)||!w.every(x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<(1<<m)&&(x[1]===0||x[1]===1)))return false;
      const d=new Map(w);return d.size===w.length&&d.size===new Set(s).size&&s.every((x,i)=>d.get(x)===r[i]);
    }
    if(!Array.isArray(w)||!w.length||new Set(w).size!==w.length||!w.every(i=>Number.isInteger(i)&&i>=0&&i<n))return false;
    if(p==="atom")return Array.from({length:m},(_,j)=>j).every(j=>w.some(i=>((s[i]>>j)&1)!==r[i]));
    if(p==="affine"){let a=0,b=0;for(const i of w){a^=s[i]|(1<<m);b^=r[i]}return a===0&&b===1}
    return w.length===2&&s[w[0]]===s[w[1]]&&r[w[0]]!==r[w[1]];
  }
  function atom(M){
    const {m,s,r}=M,F=(1<<m)-1;
    const masks=s.map((x,i)=>x^(r[i]?F:0));let union=0;for(const x of masks)union|=x;
    if(union!==F){let j=0;while(union&(1<<j))j++;return [true,j]}
    const dp=Array(1<<m).fill(null);dp[0]=[];
    for(let i=0;i<s.length;i++){const old=dp.slice();for(let u=0;u<=F;u++)if(old[u]!==null){
      const v=u|masks[i],a=old[u].concat(i);if(dp[v]===null||a.length<dp[v].length)dp[v]=a;
    }}
    return [false,dp[F]];
  }
  function affine(M){
    const {m,s,r}=M,B=Array(m+1).fill(null);
    for(let i=0;i<s.length;i++){
      let a=s[i]|(1<<m),b=r[i],u=1n<<BigInt(i);
      while(a){const p=31-Math.clz32(a);
        if(B[p]===null){B[p]=[a,b,u];break}
        a^=B[p][0];b^=B[p][1];u^=B[p][2];
      }
      if(!a&&b){const w=[];for(let j=0;j<s.length;j++)if(u&(1n<<BigInt(j)))w.push(j);return [false,w]}
    }
    let w=0;for(let p=0;p<=m;p++)if(B[p]!==null&&parity(B[p][0]&w)!==B[p][1])w|=1<<p;
    return [true,w];
  }
  function boolean(M){
    const d=new Map(),v=new Map();for(let i=0;i<M.s.length;i++){
      const x=M.s[i],y=M.r[i];if(d.has(x)&&d.get(x)!==y)return [false,[v.get(x),i]];
      if(!d.has(x)){d.set(x,y);v.set(x,i)}
    }return [true,[...d]];
  }
  const producers={atom,affine,boolean};
  // Independent literal reference: enumerate all members of each expression class
  // and record the worlds they satisfy. No cover DP, elimination or fiber hashing.
  function literal(M,p){
    const {m,s,r}=M,n=s.length,full=(1<<n)-1;
    const N=p==="atom"?m:p==="affine"?(1<<(m+1)):(1<<(1<<m));
    const seen=new Set();
    for(let k=0;k<N;k++){
      let a=0;
      for(let i=0;i<n;i++){
        let y;
        if(p==="atom")y=(s[i]>>k)&1;
        else if(p==="boolean")y=(k>>s[i])&1;
        else {y=(k>>m)&1;for(let j=0;j<m;j++)if((k>>j)&1)y^=(s[i]>>j)&1}
        if(y===r[i])a|=1<<i;
      }
      if(a===full)return [true,0];
      seen.add(a);
    }
    let best=n+1;for(let u=1;u<=full;u++)if(pop(u)<best&&[...seen].every(a=>(a&u)!==u))best=pop(u);
    return [false,best];
  }
  const counts={models:0,profile_checks:0,atom_exact_minima:0,affine_negative:0,boolean_negative:0,twin_implications:0,atom_false_boolean_true:0,affine_false_boolean_true:0,mutations_rejected:0};
  for(let m=1;m<=3;m++)for(let n=1;n<=4;n++){
    const max=1<<(m*n);
    for(let b=0;b<max;b++){
      const s=Array.from({length:n},(_,i)=>(b>>(i*m))&((1<<m)-1));
      for(let t=0;t<(1<<n);t++){
        const M={m,s,r:Array.from({length:n},(_,i)=>(t>>i)&1)};counts.models++;
        const result={};
        for(const p of profiles){
          const [yes,w]=producers[p](M),P=packet(M,p,yes,w),[ref,k]=literal(M,p);
          check(yes===ref&&valid(M,p,yes,P),"literal mismatch "+JSON.stringify([M,p,yes,w,ref,k]));
          counts.profile_checks++;result[p]=yes;
          if(!yes&&p==="atom"){check(w.length===k,"cover optimum");counts.atom_exact_minima++}
          if(!yes&&p==="affine"){check(w.length>=k&&w.length%2===0&&w.length<=2*Math.floor((m+2)/2),"affine bound");counts.affine_negative++}
          if(!yes&&p==="boolean"){check(k===2&&w.length===2,"twin optimum");counts.boolean_negative++}
          if(b===0&&t<2){
            const changed={...M,r:M.r.map((x,i)=>i===0?1-x:x)};
            for(const ok of [valid(changed,p,yes,P),valid(M,p,!yes,P),valid(M,profiles[(profiles.indexOf(p)+1)%3],yes,P),valid(M,p,yes,{...P,w:yes?null:[]})]){
              check(!ok,"mutation accepted");counts.mutations_rejected++;
            }
          }
        }
        check(!result.atom||result.affine,"atom subset");
        check(!result.affine||result.boolean,"affine subset");
        if(!result.boolean){check(!result.atom&&!result.affine,"q4 twin");counts.twin_implications++}
        if(!result.atom&&result.boolean)counts.atom_false_boolean_true++;
        if(!result.affine&&result.boolean)counts.affine_false_boolean_true++;
      }
    }
  }
  // Sharp atom families have one positive all-ones anchor, each negative
  // row rejects exactly one atom, all feature signatures distinct.
  const sharpAtom=[],sharpAffine=[];
  for(let m=2;m<=12;m++){
    const M={m,s:[...Array.from({length:m},(_,j)=>1<<j),(1<<m)-1],r:[...Array(m).fill(0),1]};
    const [y,w]=atom(M);check(!y&&w.length===m&&boolean(M)[0]&&valid(M,"atom",false,packet(M,"atom",false,w)),"atom sharp");
    sharpAtom.push({m,n:m+1,min_rows:w.length});
    const d=2*Math.floor(m/2),a={m,s:[0,...Array.from({length:d},(_,j)=>1<<j),(1<<d)-1],r:[1,...Array(d+1).fill(0)]};
    const [ay,aw]=affine(a);check(!ay&&aw.length===d+2&&boolean(a)[0]&&valid(a,"affine",false,packet(a,"affine",false,aw)),"affine sharp");
    for(let i=0;i<a.s.length;i++){const reduced={m,s:a.s.filter((_,j)=>j!==i),r:a.r.filter((_,j)=>j!==i)};check(affine(reduced)[0],"proper subset inconsistent")}
    sharpAffine.push({m,n:d+2,min_rows:aw.length,proper_subset_checks:d+2});
  }
  // A fresh small non-definability scope countermodel: a singleton world with
  // one matching atom is satisfiable when the opposing-twin assumptions vanish.
  const unguarded={m:1,s:[1],r:[1]};check(atom(unguarded)[0],"unguarded countermodel");
  // Time both stages, including bound scope encoding/reading for each packet.
  // Repeated deterministic synthetic panel; not held-out neural or hardware tasks.
  let seed=20261203>>>0;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
  const benches=[];
  for(const m of [6,10]){
    const panel=Array.from({length:24},()=>({m,s:Array.from({length:48},()=>rnd()&((1<<m)-1)),r:Array.from({length:48},()=>rnd()&1)}));
    for(const p of profiles){
      const prod=[],ver=[];let stored=0,scopeBytes=0;let negative=0;
      for(let rep=0;rep<5;rep++){
        const a=Date.now(),ps=panel.map(M=>{const [yes,w]=producers[p](M);return [yes,packet(M,p,yes,w)]}),b=Date.now();
        for(let i=0;i<panel.length;i++)check(valid(panel[i],p,ps[i][0],ps[i][1]),"bench checker");
        const c=Date.now();prod.push(b-a);ver.push(c-b);
        if(rep===0){stored=ps.reduce((k,x)=>k+JSON.stringify(x).length,0);scopeBytes=ps.reduce((k,x)=>k+x[1].scope.length,0);negative=ps.filter(x=>!x[0]).length}
      }
      const med=x=>x.slice().sort((a,b)=>a-b)[2];
      benches.push({m,n:48,models:24,profile:p,negative,producer_ms:med(prod),verify_ms:med(ver),producer_samples:prod,verify_samples:ver,packet_ascii_bytes:stored,scope_string_ascii_bytes:scopeBytes});
    }
  }
  return {status:"ANALYTIC_PROOF_CANDIDATE_PLUS_FINITE_EXPERIMENT",counts,sharpAtom,sharpAffine,unguarded,benches,seed:20261203,limitations:"V8 integer-ms timer; synthetic bounded profiles m<=12, benchmark m<=10. Atom producer exact DP exponential in m; affine certificate not necessarily minimum outside sharp family. No Corsa invocation by this script, no formal checking, no general speed comparison. Peak RAM, energy, network, dependency authentication and development time unmeasured."};
}
console.log(JSON.stringify(run(), null, 2));
