"use strict";
// NX-01 P3: q-ary modular residual-language path-vs-DAG encoding theorem.
// Dependency-free finite checker. No SAT solver and no timing claim.
function assert(x,m){if(!x)throw Error(m||"assert");}
function pow(a,n){return BigInt(a)**BigInt(n);}
function formulas(q,d){
  const alo=BigInt(q)+BigInt(d-1)*BigInt(q*q);
  const wrong=BigInt(q-1)*pow(q,2*d-1);
  const path=alo+wrong;
  const nodes=[1,...Array(d-1).fill(q),q];
  const edges=[q,...Array(d-1).fill(q*q)];
  let edgeClauses=0;
  for(let s=0;s<d;s++) edgeClauses+=edges[s]*nodes[s]*nodes[s+1];
  const dag=alo+1n+BigInt(edgeClauses)+BigInt(q*(q-1));
  const closed=BigInt(d-1)*(BigInt(q*q)+BigInt(q**4))+BigInt(2*q*q)+1n;
  assert(dag===closed,"DAG closed form");
  return {alo,wrong,path,dag,nodes:nodes.reduce((a,b)=>a+b,0),edges:edges.reduce((a,b)=>a+b,0)};
}
function enumerate(q,d){
  const wordCount=q**d, prefixCount=q**(d-1);
  let wrong=0n,total=0n;
  for(let w=0;w<wordCount;w++){
    let z=w,sum=0;
    for(let s=0;s<d;s++){sum+=z%q;z=Math.floor(z/q);}
    const target=sum%q;
    for(let p=0;p<prefixCount;p++){
      // The d-th memory choice is any of q terminal states.
      for(let last=0;last<q;last++){total++;if(last!==target)wrong++;}
    }
  }
  return {wrong,total};
}
function run(){
  const rows=[];
  for(const q of [2,3,4])for(const d of [2,3,4]){
    const f=formulas(q,d),e=enumerate(q,d);
    assert(e.wrong===f.wrong,"enumerated wrong trajectories");
    assert(f.path===f.alo+e.wrong,"path clause count");
    // Residuals r != s are distinguished by the all-zero suffix:
    // outputs remain r and s modulo q.
    for(let r=0;r<q;r++)for(let s=0;s<q;s++)if(r!==s)
      assert((r+0)%q!==(s+0)%q,"residual distinguishability");
    rows.push({q,d,alo:f.alo.toString(),wrongTrajectories:e.wrong.toString(),
      pathClauses:f.path.toString(),dagClauses:f.dag.toString(),
      sourceNodes:f.nodes,sourceEdges:f.edges});
  }
  const binaryD8=formulas(2,8);
  assert(binaryD8.path===32798n&&binaryD8.dag===149n,"binary predecessor control");
  return {status:"FINITE_PASS",scope:"q-ary modular-sum residual family; q=2..4,d=2..4",
    binaryD8:{pathClauses:binaryD8.path.toString(),dagClauses:binaryD8.dag.toString()},
    cases:rows};
}
console.log(JSON.stringify(run(),null,2));
