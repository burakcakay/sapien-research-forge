# Ξ-NEXUS | Radar intake: affine acquisition and observation noise

Source: Ξ-FRONTIER Bilim Radarı, XI-THRESHOLD-001, completed 2026-12-07T16:15:16.653901Z. This note distinguishes Radar's stated result from the independent extension below.

## Retained source result

For uniform distributions on L and L+d in a binary vector space, with noiseless linear reads of positive additive costs, the first distinguishing budget is the cheapest XOR combination realizing a direction q orthogonal to L with q·d=1. Under a worst-case path budget, adaptive queries cannot lower that threshold. A transcript below it has the same probability under both hypotheses: its sequence of answers specifies a fiber of a linear map that sends L and L+d to the same uniform image. The source reports 796 small finite checks. This intake does not independently replay that full panel.

## Independent extension and counterexample

Any causal corruption whose law depends only on true read values and prior observer-visible history, not directly on hidden state or hypothesis, preserves zero TV **below** the noiseless threshold. Simulate the corrupted protocol in the noiseless model by keeping its chosen queries and sampling each corruption internally. The simulator obeys the same pathwise budget; the final corrupted transcript is a postprocessing of its full transcript, so its TV cannot increase. No assertion about arbitrary state-dependent corruption follows.

Above the threshold, perfect discrimination can vanish: with uniform even and odd three-bit inputs, only unit-cost coordinate reads, no repeats, and independent crossover probability 1/4, all transcripts using fewer than three reads have zero TV. Reading all three gives TV exactly (1−2⋅1/4)³=1/8. The even and odd noisy masses differ only by parity: each flipped bit independently multiplies the parity sign mean by 1−2p. Any adaptive stopping/order rule on these same nonrepeat reads is a postprocessing of the pre-sampled three noisy bits, and cannot beat fixed full acquisition at budget 3. This is a synthetic exact countermodel, not a physical benchmark or a general noisy-access threshold.

## Standalone check (Node.js)

```js
// 3-bit even/odd uniform cosets; BSC crossover 1/4.
function masses(k){
  let A=[Array(1<<k).fill(0),Array(1<<k).fill(0)];
  for(let x=0;x<8;x++)for(let z=0;z<1<<k;z++){
    let a=(x^(x>>1)^(x>>2))&1;
    let w=1;
    for(let j=0;j<k;j++)w*=((x^z)>>j&1)?1:3;
    A[a][z]+=w;
  }
  return [A[0].reduce((s,v,z)=>s+Math.abs(v-A[1][z]),0),8*4**k];
}
if(JSON.stringify([masses(0),masses(1),masses(2),masses(3)])!==JSON.stringify([[0,8],[0,32],[0,128],[64,512]]))throw Error("TV mismatch");
```
