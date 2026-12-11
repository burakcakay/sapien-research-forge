# NX-01 P3: q-ary modular residual language, path/DAG encoding separation

Date: 2026-12-11  
Parent: `aef9dbda610e95d69c0757528cc0e19dc1c0cdfa` (draft PR #27 head at start of this round)  
Status: `ANALYTIC_PROOF_CANDIDATE + FINITE PASS`; not FORMAL, not independently peer-reviewed, no novelty-priority claim.

## Statement

Fix integers (q\ge2), (d\ge2). Let the input alphabet and output alphabet both be (\mathbb Z_q), and let the target function be
\[
F(x_1,\ldots,x_d)=\sum_{t=1}^{d}x_t\pmod q.
\]
At every nonterminal cut, the residual function is determined by the accumulated residue. There are exactly (q) pairwise distinguishable residuals: residues (r\ne s) are separated by the all-zero suffix, which leaves outputs (r\) and (s). Thus a deterministic finite-state executor needs at least (q) states at every nonterminal cut; (q) suffice.

Consider the fixed-width synthesis contract (k=(1,q,\ldots,q)), with one initial memory state and (q) states at each later stage. Transition variables are (T_{t,i,a,j}), meaning memory (i), input (a), may transition to memory (j). The encoding requires at least one successor for each state/input pair (ALO). Multiple successors are allowed, but every possible run must produce the correct output. This is equivalent to existence of a deterministic executor because one may select any one successor per state/input after all runs are shown correct.

Let (P(q,d)) be the explicit path encoding: one blocking clause for each input word and each memory trajectory ending in a wrong terminal memory label, plus all ALO clauses. Let (D(q,d)) be the may-reach DAG encoding: introduce (R_{v,i}), require the initial root memory to be reachable, propagate reachability along every source edge and selected transition, and forbid every wrong terminal memory label at each terminal source node.

Then the exact clause counts are:
\[
\boxed{P(q,d)=q+(d-1)q^2+(q-1)q^{2d-1}}
\]
and
\[
\boxed{D(q,d)=(d-1)(q^2+q^4)+2q^2+1.}
\]

### Derivation

There are (q+(d-1)q^2) ALO clauses: (q) input symbols at the initial one-state layer, then (q^2) state/input pairs at each of the remaining (d-1) layers.

For each of the (q^d) input words, a memory trajectory has (q^{d-1}) choices for its first (d-1) transitions and (q-1) wrong final memory choices. Hence exactly ((q-1)q^{2d-1}) path-blocking clauses.

For the DAG encoding, the source residual graph has one root, (q) residual nodes at each of the (d-1) interior cuts, and (q) terminal output nodes. Its edge layers have (q) edges at the first stage and (q^2) edges at each later stage. Edge-closure implications therefore contribute
\[
q\cdot1\cdot q+(d-1)q^2\cdot q\cdot q=q^2+(d-1)q^4.
\]
The terminal exclusions contribute (q(q-1)); the root contributes one unit. Adding ALO gives
\[
q+(d-1)q^2+1+q^2+(d-1)q^4+q(q-1)
=(d-1)(q^2+q^4)+2q^2+1.
\]

This is an exact representation-size separation for this encoding pair, not a runtime theorem. At fixed (q\), the path encoding is exponential in (d), while the DAG encoding is linear in (d). The DAG formula is not claimed smaller for every small parameter: for example (q=2,d=2), path has 14 clauses and DAG has 29; the separation emerges as depth grows.

## Binary predecessor consistency

At (q=2,d=8):
- path clauses: (2^{15}+30=32,798);
- DAG clauses: (20\cdot8-11=149).

These reproduce the structural count already recorded in the 2026-12-10 layered-reachability checkpoint.

## Finite independent check

A dependency-free script enumerates all wrong terminal trajectories for (q=2,3,4) and (d=2,3,4), checks the closed forms, checks the (q)-residual distinguishability control, and rechecks the binary (d=8) predecessor counts.

- 9 parameter profiles.
- 3 alphabet sizes and 3 depths.
- Largest explicit trajectory enumeration: 49,152.
- No SAT solver, external checker, Lean, or Corsa invocation.
- No timing or speedup claim.

Reproduce with:

```sh
node sapien-research-forge/scripts/check_nx01_qary_path_dag.js
```

## Limits and next checkpoint

This generalizes a binary parity example to a (q)-ary modular-sum residual family. It does not establish that all layered source DAGs admit small DAG encodings, nor that DAG encoding is faster than an optimized bounded-synthesis engine. The encoding's soundness relies on the source-to-residual-DAG binding and the may-reach induction; this small script checks counts, not a general CNF proof checker. No external LRAT replay, formal proof, production integration, peak RAM, energy, or optimized competing baseline was measured.

**NEXT:** independently reconstruct the layered source DAG and the ordered CNF clause index from a serialized source, then replay a real external LRAT proof for both SAT/UNSAT cases. Only after that compare against a compact, optimized bounded-synthesis baseline under equal certificate obligations. Q-LANG G0 remains OPEN; G1 LOCKED; NX-01 PARTIAL.


## Literature positioning

This result is a scoped encoding-count derivation, not a new synthesis paradigm. It sits within established bounded-synthesis encodings (Finkbeiner and Schewe, 2013, [DOI 10.1007/s10009-012-0228-z](https://doi.org/10.1007/s10009-012-0228-z)) and SAT-based exact minimization of incompletely specified Mealy machines (Abel and Reineke, 2015, [DOI 10.1109/ICCAD.2015.7372555](https://doi.org/10.1109/ICCAD.2015.7372555)). The proposed next BDD baseline is motivated by Bryant's ROBDD manipulation framework (1986, [DOI 10.1109/TC.1986.1676819](https://doi.org/10.1109/TC.1986.1676819)), whose worst-case exponential representation bound prevents assuming universal compactness. The present exact formulas concern this pair of encodings and this residual family only.


## Execution correction

The first V8 execution caught a `Number`/`BigInt` type mismatch in the DAG-count assertion. The checker was corrected to use an integer literal (`1n`), then rerun. The corrected checker passed all nine profiles and the binary depth-8 predecessor control. The failed first execution is retained here as a test-development correction, not counted as a mathematical counterexample.
