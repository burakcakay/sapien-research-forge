/* NX-01 P3/G0 2026-12-30 (TR); parent 3fa748677c18856f01e9ce27d771d9f9850be3a7; main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9; draft PR 27.
Historical source: d010c086350778f9b96356bce40cca22bf050dcb, script blob 9a9ebeb94566eb6f089e6be977c227a97da71778, report blob eab05383fd0885e31fafbee14ff30b03aef0ca0e. These specify counts, not original ordered CNF bytes. This is a newly specified ordered reconstruction of their q=2,d=2 example, not historical canonical byte matching or OMEGA-006 reproduction.
Types: source truth table over {0,1}^2; layer-residual DAG; T total may-transition relation; R existential reachability annotation; fixed widths (1,2,2), final state equals output. For any T, semantic validity iff exists R satisfying CNF: forward choose least reachable product set, reverse induction forces every reachable pair into R, and terminal exclusions force correctness; ALO requires totality. Independent truth table oracle checks all trajectories; literal hardcoded integer rows compare against typed compiler. Counts include all assignments, not independent real models.
Negative result: first execution incorrectly hypothesized every single clause is indispensable to the projected transition semantics; assertion failed. Corrected suite explicitly records projection-redundant clauses separately from logically redundant clauses, exhaustively; omission witness is not a general minimal-CNF theorem. Individual redundancy does not imply joint redundancy. G0 OPEN/G1 LOCKED/NX-01 PARTIAL; no LRAT, formal proof, OMEGA-006 original packet, actual Olivia/Corsa, energy/RAM/time or speedup claim. Literature: Finkbeiner & Schewe (2013) DOI 10.1007/s10009-012-0228-z. No priority claim. NEXT test simultaneous omission only with separate exact projection checker, then source-bound SAT/UNSAT proof logging. No merge.
Actual execution output: {"status":"FINITE_PASS","source":"{\"alphabet\":[0,1],\"depth\":2,\"outputs\":[0,1,1,0]}","edges":[[0,0,0,0],[0,0,1,1],[1,0,0,0],[1,0,1,1],[1,1,0,1],[1,1,1,0]],"variables":21,"orderedClauses":[[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13],[-13,-1,14],[-13,-2,15],[-13,-3,16],[-13,-4,17],[-14,-5,18],[-14,-6,19],[-15,-9,18],[-15,-10,19],[-14,-7,20],[-14,-8,21],[-15,-11,20],[-15,-12,21],[-16,-5,20],[-16,-6,21],[-17,-9,20],[-17,-10,21],[-16,-7,18],[-16,-8,19],[-17,-11,18],[-17,-12,19],[-19],[-20]],"dimacs":"p cnf 21 29\n1 2 0\n3 4 0\n5 6 0\n7 8 0\n9 10 0\n11 12 0\n13 0\n-13 -1 14 0\n-13 -2 15 0\n-13 -3 16 0\n-13 -4 17 0\n-14 -5 18 0\n-14 -6 19 0\n-15 -9 18 0\n-15 -10 19 0\n-14 -7 20 0\n-14 -8 21 0\n-15 -11 20 0\n-15 -12 21 0\n-16 -5 20 0\n-16 -6 21 0\n-17 -9 20 0\n-17 -10 21 0\n-16 -7 18 0\n-16 -8 19 0\n-17 -11 18 0\n-17 -12 19 0\n-19 0\n-20 0\n","valuations":2097152,"transitionMasks":4096,"acceptedTransitions":[1689,2406],"fullModels":2,"omissionControls":29,"projectionRedundant":[12,14,17,19,21,23,24,26],"logicallyRedundant":[12,14,17,19,21,23,24,26],"badCounts":[23,23,2,2,2,2,3262,22,22,22,22,0,2,0,2,2,0,2,0,2,0,2,0,0,2,0,2,120,120],"allOmission":[23,23,2,2,2,2,3276,23,23,23,23,0,2,0,2,2,0,2,0,2,0,2,0,0,2,0,2,122,122],"bad":[{"transitionMask":1380,"reachMask":297},{"transitionMask":1425,"reachMask":291},{"transitionMask":2374,"reachMask":301},{"transitionMask":2342,"reachMask":301},{"transitionMask":2150,"reachMask":301},{"transitionMask":358,"reachMask":301},{"transitionMask":1365,"reachMask":0},{"transitionMask":1381,"reachMask":297},{"transitionMask":1382,"reachMask":297},{"transitionMask":1429,"reachMask":291},{"transitionMask":1433,"reachMask":291},null,{"transitionMask":1705,"reachMask":307},null,{"transitionMask":2662,"reachMask":301},{"transitionMask":1625,"reachMask":307},null,{"transitionMask":1382,"reachMask":301},null,{"transitionMask":2390,"reachMask":301},null,{"transitionMask":1433,"reachMask":307},null,null,{"transitionMask":2470,"reachMask":301},null,{"transitionMask":2713,"reachMask":307},{"transitionMask":1445,"reachMask":331},{"transitionMask":1365,"reachMask":171}]}
*/
function run(){
 const A=(x,m)=>{if(!x)throw Error(m)};
 const wire='{"alphabet":[0,1],"depth":2,"outputs":[0,1,1,0]}', s=JSON.parse(wire);
 const levels=[[""],["0","1"],["00","01","10","11"]], w=[1,2,2];
 const classes=levels.map((L,t)=>{const sig=p=>s.outputs.slice(parseInt(p||"0",2)*2**(2-t),(parseInt(p||"0",2)+1)*2**(2-t)).join(",");const u=[...new Set(L.map(sig))];return {u,map:new Map(L.map(p=>[p,u.indexOf(sig(p))]))}});
 const edges=[];for(let t=0;t<2;t++)for(let v=0;v<classes[t].u.length;v++){const p=levels[t].find(p=>classes[t].map.get(p)===v);for(let a=0;a<2;a++)edges.push([t,v,a,classes[t+1].map.get(p+a)])}
 A(JSON.stringify(edges)===JSON.stringify([[0,0,0,0],[0,0,1,1],[1,0,0,0],[1,0,1,1],[1,1,0,1],[1,1,1,0]]),"residual DAG");
 const ids=new Map(),reg=k=>ids.set(k,ids.size+1),T=(t,i,a,j)=>`T:${t}:${i}:${a}:${j}`,R=(t,v,i)=>`R:${t}:${v}:${i}`;
 for(let t=0;t<2;t++)for(let i=0;i<w[t];i++)for(let a=0;a<2;a++)for(let j=0;j<w[t+1];j++)reg(T(t,i,a,j));
 for(let t=0;t<3;t++)for(let v=0;v<classes[t].u.length;v++)for(let i=0;i<w[t];i++)reg(R(t,v,i));
 const id=k=>ids.get(k), F=[];
 for(let t=0;t<2;t++)for(let i=0;i<w[t];i++)for(let a=0;a<2;a++)F.push([0,1].map(j=>id(T(t,i,a,j))));
 F.push([id(R(0,0,0))]);
 for(const [t,v,a,z] of edges)for(let i=0;i<w[t];i++)for(let j=0;j<w[t+1];j++)F.push([-id(R(t,v,i)),-id(T(t,i,a,j)),id(R(t+1,z,j))]);
 for(let v=0;v<2;v++)for(let i=0;i<2;i++)if(i!==Number(classes[2].u[v]))F.push([-id(R(2,v,i))]);
 const expected=[[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13],[-13,-1,14],[-13,-2,15],[-13,-3,16],[-13,-4,17],[-14,-5,18],[-14,-6,19],[-15,-9,18],[-15,-10,19],[-14,-7,20],[-14,-8,21],[-15,-11,20],[-15,-12,21],[-16,-5,20],[-16,-6,21],[-17,-9,20],[-17,-10,21],[-16,-7,18],[-16,-8,19],[-17,-11,18],[-17,-12,19],[-19],[-20]];
 A(ids.size===21&&F.length===29&&JSON.stringify(F)===JSON.stringify(expected),"ordered CNF");
 const bit=(m,l)=>!!(m&(1<<(l-1)));
 function semantic(m){for(let k=0;k<6;k++)if(!(m&(3<<(2*k))))return false;
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let i=0;i<2;i++)if(bit(m,1+2*a+i))for(let j=0;j<2;j++)if(bit(m,5+4*i+2*b+j)&&j!==s.outputs[2*a+b])return false;return true;}
 const cs=F.map(c=>c.map(l=>[1<<(Math.abs(l)-1),l>0]));
 const accepted=new Set(),bad=Array(F.length).fill(null),badCounts=Array(F.length).fill(0), allOmission=Array(F.length).fill(0);
 let fullModels=0, valuations=0;
 for(let m=0;m<2**21;m++){valuations++;let fail=-1;for(let k=0;k<cs.length;k++){if(cs[k].some(([mask,pos])=>!!(m&mask)===pos))continue;if(fail!==-1){fail=-2;break}fail=k;}const t=m&4095;
 if(fail===-1){accepted.add(t);fullModels++}else if(fail>=0){allOmission[fail]++;if(!semantic(t)){bad[fail]??={transitionMask:t,reachMask:m>>>12};badCounts[fail]++;}}}
 for(let t=0;t<4096;t++)A(accepted.has(t)===semantic(t),"projection");
 const valid=[...accepted].sort((a,b)=>a-b); A(valid.length===2,"two relabelings");
 for(let k=0;k<F.length;k++)if(bad[k]){const m=bad[k].transitionMask|(bad[k].reachMask<<12);A(!semantic(m&4095)&&cs.every((c,j)=>j===k||c.some(([mask,pos])=>!!(m&mask)===pos))&&!cs[k].some(([mask,pos])=>!!(m&mask)===pos),"omission witness")}
 const redundant=bad.flatMap((b,i)=>b?[]:[i+1]);A(redundant.length>0,"negative control");
 return {status:"FINITE_PASS",source:wire,edges,variables:ids.size,orderedClauses:F,dimacs:`p cnf 21 29\n${F.map(c=>c.join(" ")+" 0").join("\n")}\n`,valuations,transitionMasks:4096,acceptedTransitions:valid,fullModels,omissionControls:bad.length,projectionRedundant:redundant,logicallyRedundant:allOmission.flatMap((x,i)=>x?[]:[i+1]),badCounts,allOmission,bad};
}
console.log(JSON.stringify(run(),null,2));
