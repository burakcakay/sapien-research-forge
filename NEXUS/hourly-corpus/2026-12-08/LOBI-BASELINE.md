# LOBI–Ω | Baseline for Nexus research intake
2026-12-08. Historical mathematical baseline, independently replayed; not a result of the first scheduled LOBI run.

## Model and exact replay
Let x,y,u,v∈F_p², z∈F_p, and Θ be a fixed 2×2 matrix. Define U_u(x,y,z)=(x+u,y,z) and V_v(x,y,z)=(x,y+v,z+xᵀΘv). Applying U_u, V_v, U_−u, V_−v in that time order restores x,y and changes z by uᵀΘv. Exact finite replay over F_3 checks all 81 matrices and all 729 triples (initial x, u, v), with fixed y,z since their initial values cancel. All 59,049 cases match.

**Interpretation boundary.** This is a model-internal identity. Putting Θ in a local register and using exactly the same transitions reproduces every observable transcript. Neither the identity nor its replay establishes a physical hidden carrier or distinguishes a hypothetical external carrier from that local implementation. Tests that cannot distinguish competing mechanisms will not be logged as physical evidence.

## Intake
Nexus treats LOBI–Ω as the fourth scheduled research source and records only distinct, source-traceable and shareable results, with model assumptions, negative controls and replay where available. The first scheduled LOBI run was still pending at registration; this entry is a baseline, not a completed scheduled run.

## Replay (Node.js)
```js
"use strict";
const assert = require("node:assert/strict");
const p=3, m=x=>(x%p+p)%p, V=Array.from({length:9},(_,i)=>[i%p,Math.floor(i/p)]);
const add=(u,v)=>u.map((x,i)=>m(x+v[i])), neg=u=>u.map(x=>m(-x));
const bil=(T,u,v)=>m(u[0]*(T[0]*v[0]+T[1]*v[1])+u[1]*(T[2]*v[0]+T[3]*v[1]));
const U=([x,y,z],u)=>[add(x,u),y,z], W=([x,y,z],T,v)=>[x,add(y,v),m(z+bil(T,x,v))];
let cases=0;
for(const a of V)for(const b of V){const T=[...a,...b];
  for(const x of V)for(const u of V)for(const v of V){const y=[1,2],z=2;
    const actual=W(U(W(U([x,y,z],u),T,v),neg(u)),T,neg(v));
    assert.deepEqual(actual,[x,y,m(z+bil(T,u,v))]);cases++;}}
assert.equal(cases,59049);
console.log(JSON.stringify({exact_field:p,dimension:2,cases,expected_cases:59049},null,2));
```
