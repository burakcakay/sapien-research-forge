/*
NX-01/P3: public AES MixColumns identification and equal-scope verification panel.
2026-12-05. Parent 92814c155114a3f708a292a965fa9f61909f611f; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Primary data: NIST AES_Core_All.pdf, pp.1-2, first ECB-AES128 encryption block, rounds 1-9:
https://csrc.nist.gov/CSRC/media/Projects/Cryptographic-Standards-and-Guidelines/documents/examples/AES_Core_All.pdf
Specification: FIPS 197-upd1 sec.5.1.3, https://doi.org/10.6028/NIST.FIPS.197-upd1 .
Reference for table-based GF(2) multiplication: Albrecht/Bard/Hart 2010 https://doi.org/10.1145/1644001.1644010 .
Theory (classical linear algebra, independent derivation, no academic priority claim):
For observations (x_i,y_i) of a declared affine F:GF(2)^n -> GF(2)^k, let
r=rank span{(x_i,1)}. If consistent, exactly 2^{k(n+1-r)} affine maps agree.
Proof: a compatible map is a linear extension from the observed span to the
whole lifted space. Complete a basis; each of n+1-r remaining basis vectors
has 2^k independently selectable images. Thus r=n+1 iff unique. Analogously
linear maps use r=rank span{x_i}, dimension n. Checking a known linear map on
the paired span is exact for ALL supplied pairs, not just an input basis:
dependent input rows must also have consistent output combinations.
Even full affine rank cannot certify an arbitrary nonlinear implementation;
change one unsampled input. Source-free fitting also cannot detect every
corruption in general (independent input vectors can carry arbitrary outputs).
This is an identification/verification distinction, not a cryptanalysis result.
Tests use public known-answer data only; 1152 output-bit mutations are synthetic.
Repeated panels are identical data, not additional real samples.
All methods read/validate paired values already parsed as uint32; basis uses
BigInt lifted elimination and optimized direct reference uses four xtime operations.
Table baseline uses 4*256 uint32 entries (4096 payload bytes), precompute included
in cold path. Time is V8 Date.now amortized over loops, not calibrated hardware
benchmark; zero means below resolution. No peak RAM, energy, source parsing,
discovery, dependency authentication, actual production workload or formal check.
G0 OPEN/G1 LOCKED; NX-01 PARTIAL. Original OMEGA-006 packet/translator and full
proof bundle unavailable; no actual Olivia/Corsa, Lean/Coq/CakeML execution.
Main and 13 open PRs compared, latest batch binding code and file list read.
No new project, merge, or claim of speedup over native AES hardware.
NEXT: independently formalized kernel + original provenance; no synthetic optimizer churn.
Actual execution evidence:
{
  "status": "FINITE_PASS_NOT_FORMAL",
  "publicPairs": 36,
  "prefixRanks": [
    [
      4,
      4
    ],
    [
      8,
      8
    ],
    [
      12,
      12
    ],
    [
      16,
      16
    ],
    [
      20,
      20
    ],
    [
      24,
      24
    ],
    [
      28,
      28
    ],
    [
      31,
      31
    ],
    [
      32,
      33
    ]
  ],
  "linearRank": 32,
  "affineRank": 33,
  "linearChosen": [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    21,
    22,
    23,
    24,
    25,
    26,
    27,
    28,
    29,
    30,
    34
  ],
  "affineChosen": [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    21,
    22,
    23,
    24,
    25,
    26,
    27,
    28,
    29,
    30,
    34,
    35
  ],
  "globalLinearBasisChecks": 32,
  "globalAffineBasisChecks": 33,
  "knownRejected": 1152,
  "fitRejected": 1024,
  "fitAcceptedCorrupt": 128,
  "annihilatorHex": "8abc0001",
  "nonlinearCounterexampleInput": 0,
  "panels": [
    {
      "rows": 36,
      "distinct": 36,
      "loops": 300,
      "medianMs": [
        0.056666666666666664,
        0.20333333333333334,
        0.023333333333333334,
        1.5766666666666667
      ],
      "samples": [
        [
          0.05333333333333334,
          0.19666666666666666,
          0.02666666666666667,
          1.48
        ],
        [
          0.056666666666666664,
          0.19666666666666666,
          0.023333333333333334,
          1.5533333333333332
        ],
        [
          0.06,
          0.25,
          0.023333333333333334,
          1.6266666666666667
        ],
        [
          0.06333333333333334,
          0.20333333333333334,
          0.03333333333333333,
          1.7433333333333334
        ],
        [
          0.05333333333333334,
          0.20333333333333334,
          0.023333333333333334,
          1.5766666666666667
        ]
      ]
    },
    {
      "rows": 4608,
      "distinct": 36,
      "loops": 15,
      "medianMs": [
        8.4,
        31.466666666666665,
        3.8666666666666667,
        5.866666666666666
      ],
      "samples": [
        [
          8.133333333333333,
          30.4,
          4.066666666666666,
          6.066666666666666
        ],
        [
          7.4,
          31.066666666666666,
          3.4,
          5.066666666666666
        ],
        [
          9.533333333333333,
          31.466666666666665,
          3.466666666666667,
          6.266666666666667
        ],
        [
          8.4,
          32.46666666666667,
          3.8666666666666667,
          5.133333333333334
        ],
        [
          8.466666666666667,
          34,
          3.933333333333333,
          5.866666666666666
        ]
      ]
    }
  ],
  "tableBytes": 4096
}
*/
'use strict';
function experiment(){
 const pairs=`09287F47 6F746ABF 2C4A6204 DA08E3EE 529F16C2 978615CA E01AAE54 BA1A2659
89B5884A C0565303 2E389B21 604D123C 0F31E929 319A3558 AEC95893 39F04D87
54FE6141 B3B0EAB9 68D310AF D60D641E 9151ABE1 E5541CFD 014A713E DA7E3134
912C7676 3AF956DE C0F2CE2E A93E98DA 4D25CB1E ECF71646 7658C73B 49BCC9E9
3A06981E 1BA543CF BAA99F12 4FEFE363 F89B35EC 4E40724E 025B00C7 34D7D81B
712E6C5C 23D3BDFA E8310DDD 3FD6DF21 A0C56369 6FB884E4 4840BFBE E1D32F0A
BD6D1268 F356657D DC66BAD4 F1E3F416 AC394C73 1F8DE8C7 6711B210 253DDB33
98B55410 09A9C5FF 1114EA18 7F3CFD3A AB05B572 C8EB2B92 EC04E2FD 7D21EC34
8333F0AF FF15A6ED C191B409 770E815E 1741A118 91C99168 8C36386F 23AD82AA`.split("\n").flatMap(l=>{const a=l.split(" ").map(x=>parseInt(x,16));return a.slice(0,4).map((x,i)=>[x,a[i+4]])});
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const xt=x=>((x<<1)^((x&128)?0x11b:0))&255;
 const mix=x=>{const a=[x>>>24,(x>>>16)&255,(x>>>8)&255,x&255],t=a[0]^a[1]^a[2]^a[3];return a.reduce((o,v,i)=>((o<<8)|(v^t^xt(v^a[(i+1)%4])))>>>0,0)};
 function mul(a,b){let p=0;for(let i=0;i<8;i++){if(b&1)p^=a;a=xt(a);b>>=1}return p}
 function matrix(x){const a=[x>>>24,(x>>>16)&255,(x>>>8)&255,x&255];return a.reduce((o,_,i)=>((o<<8)|(mul(2,a[i])^mul(3,a[(i+1)%4])^a[(i+2)%4]^a[(i+3)%4]))>>>0,0)}
 function fit(rows,affine){
  const d=affine?33:32,B=Array(d).fill(null),chosen=[];
  for(let j=0;j<rows.length;j++){
   let [x,y]=rows[j],v=BigInt(x)|(affine?(1n<<32n):0n),z=y>>>0;
   for(let i=d-1;i>=0;i--)if(v&(1n<<BigInt(i))){if(B[i]){v^=B[i][0];z=(z^B[i][1])>>>0}else{B[i]=[v,z];chosen.push(j);break}}
   if(!v&&z)return {ok:false};
  }
  return {ok:true,d,B,chosen,rank:chosen.length};
 }
 const evalFit=(f,x,affine)=>{let v=BigInt(x)|(affine?(1n<<32n):0n),z=0;for(let i=f.d-1;i>=0;i--)if(v&(1n<<BigInt(i))){if(!f.B[i])return null;v^=f.B[i][0];z=(z^f.B[i][1])>>>0}return z};
 function verify(rows){const f=fit(rows,false);return f.ok&&f.B.every(p=>!p||mix(Number(p[0]))===p[1])}
 const direct=rows=>rows.every(([x,y])=>mix(x)===y);
 const makeTable=()=>Array.from({length:4},(_,i)=>Uint32Array.from({length:256},(_,j)=>mix((j<<(8*i))>>>0)));
 const table=makeTable(),lookup=(x,T)=>(T[0][x&255]^T[1][(x>>>8)&255]^T[2][(x>>>16)&255]^T[3][x>>>24])>>>0;
 const tabVerify=(rows,T)=>rows.every(([x,y])=>lookup(x,T)===y);
 assert(new Set(pairs.map(p=>p[0])).size===pairs.length,"duplicate");
 assert(pairs.every(([x,y])=>matrix(x)===y&&mix(x)===y&&lookup(x,table)===y),"NIST");
 const L=fit(pairs,false),F=fit(pairs,true);assert(L.ok&&F.ok&&verify(pairs),"fit");
 const prefixRanks=Array.from({length:9},(_,i)=>[fit(pairs.slice(0,4*(i+1)),false).rank,fit(pairs.slice(0,4*(i+1)),true).rank]);
 let globalLinear=0,globalAffine=0;
 for(let i=0;i<32;i++){let x=(2**i)>>>0;if(L.rank===32){assert(evalFit(L,x,false)===matrix(x),"linear basis");globalLinear++}if(F.rank===33){assert(evalFit(F,x,true)===matrix(x),"affine basis");globalAffine++}}
 if(F.rank===33){assert(evalFit(F,0,true)===0,"affine offset");globalAffine++}
 let knownRejected=0,fitRejected=0,agree=0;
 for(let j=0;j<pairs.length;j++)for(let i=0;i<32;i++){
  const q=pairs.map(p=>p.slice());q[j][1]=(q[j][1]^(2**i))>>>0;
  const a=direct(q),b=verify(q),c=tabVerify(q,table);assert(!a&&a===b&&b===c,"mutation");
  knownRejected++;if(!fit(q,false).ok)fitRejected++;else agree++;
 }
 // Remove an essential direction: find annihilator of the first 16 inputs.
 const sub=fit(pairs.slice(0,16),false),missing=sub.B.findIndex(p=>!p);assert(missing>=0,"missing");
 let w=1n<<BigInt(missing);const parity=v=>{let p=0;while(v){p^=1;v&=v-1n}return p};
 for(let i=0;i<32;i++)if(sub.B[i]&&parity(sub.B[i][0]&w))w^=1n<<BigInt(i);
 const alternative=x=>(mix(x)^parity(BigInt(x)&w))>>>0;
 assert(pairs.slice(0,16).every(([x,y])=>alternative(x)===y),"annihilator");
 assert(alternative((2**missing)>>>0)!==mix((2**missing)>>>0),"different map");
 // Even full affine rank is not a proof of arbitrary implementation linearity.
 let untested=0;while(pairs.some(([x])=>x===untested))untested++;
 const nonlinear=x=>(mix(x)^(x===untested?1:0))>>>0;
 assert(pairs.every(([x,y])=>nonlinear(x)===y)&&nonlinear(untested)!==mix(untested),"nonlinear");
 const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
 const panels=[];
 for(const copies of [1,128]){
  const rows=Array.from({length:copies},()=>pairs).flat(), loops=copies===1?300:15, samples=[];
  for(let rep=0;rep<5;rep++){
   const methods=[()=>direct(rows),()=>verify(rows),()=>tabVerify(rows,table),()=>tabVerify(rows,makeTable())],times=[];
   for(let j=0;j<4;j++){const i=(j+rep)%4,t=Date.now();for(let l=0;l<loops;l++)assert(methods[i](),"benchmark");times[i]=(Date.now()-t)/loops}
   samples.push(times);
  }
  panels.push({rows:rows.length,distinct:36,loops,medianMs:[0,1,2,3].map(i=>median(samples.map(t=>t[i]))),samples});
 }
 return {status:"FINITE_PASS_NOT_FORMAL",publicPairs:pairs.length,prefixRanks,linearRank:L.rank,affineRank:F.rank,linearChosen:L.chosen,affineChosen:F.chosen,globalLinearBasisChecks:globalLinear,globalAffineBasisChecks:globalAffine,knownRejected,fitRejected,fitAcceptedCorrupt:agree,annihilatorHex:w.toString(16),nonlinearCounterexampleInput:untested,panels,tableBytes:4096};
}
console.log(JSON.stringify(experiment(),null,2));
