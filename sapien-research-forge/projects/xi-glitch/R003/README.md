# Ξ-GLITCH R003 · v0.4.0

**Strong connectivity supplies a verifiable boundary between compact inference and possible parameter escape.**

R003 resolves a sufficient-case version of the open closedness problem in R002. It adds general conditional theorems, an exact graph operator, explicit parameter bounds and matching primal/dual optimization certificates. All numeric inputs are constructed fixtures. No RNG, human data or physical-anomaly observations are used.

Read the complete inherited canon in `XI_GLITCH_CANON_v0.4.0.md`, or the shorter `CANON_R003_AMENDMENTS.md`. R001 and R002 remain separately sealed. Claims are `THEOREM`, `VERIFIED` or `REFUTED` as specified; repository review remains `ANALYTIC_PROOF_CANDIDATE` for proofs, with no proof assistant, human peer review or global novelty assertion.

## What is now proved

For the same unrestricted-dimension Gaussian channel family, all gain upper bounds H finite, and coincident labelled coordinates allowed:

| Observable structural condition | Guaranteed conclusion |
|---|---|
| Observed directed support is strongly connected | Its realizable log-channel image is closed and convex |
| A strongly connected subset has finite lower log bounds | Gauge-fixed Gram matrices and gain potentials lie in an explicitly bounded compact set |
| A finite compact convex log region misses that model image | A supported rational strict dual separator exists |
| Positive-count support is strongly connected | The joint Poisson objective attains its minimum, and the observed log-channel optimum is unique |
| The attained finite optimum is used | Its score gradient constructs a dual witness with exactly the same objective value |

Strong connectivity means a directed path exists from every node to every other. It is a sufficient condition, not a necessary classification of all supports. `operators.certification_regime` checks only these structural conditions; it does not verify the sampling law, calibration truth or model feasibility.

The important extra distinction is that the **observed** graph and the **positive-count** graph can differ. A zero count is observed data but does not provide the same lower-log coercivity as a positive count. One missing finite gain bound can also restore a nonattained optimum; exact counterexamples are preserved.

## A small exact graph solver

For lower log bounds alone, define c_ij=H_i+H_j−2l_ij. A model exists exactly when this weighted directed graph has no negative cycle. Bellman–Ford then returns a potential q and an explicit rank-zero model with all coordinates coincident. A negative cycle returns a supported matrix certificate instead.

On strongly connected supports, shortest paths also give exact rational bounds on potentials, observed squared distances, log intensities, coordinate radii and Gram trace. These are constructive bounds, not a compactness argument without computable constants. The reference implementation uses Bellman–Ford for feasibility and Floyd–Warshall for all-pairs bounds: polynomial arithmetic operation counts, with rational bit length affecting actual cost.

```python
from operators import lower_bound_geometry, certification_regime

edges = [(0, 1), (1, 2), (2, 0)]
answer = lower_bound_geometry(3, edges, [0, 0, 0],
                              {(0, 1): -1, (1, 2): -1, (2, 0): -1})
assert answer['feasible']
print(answer['rank0_potential'])
print(answer['centered_gram_trace_upper'])
```

This solves only lower constraints. Upper log bounds and full count objectives retain genuine geometry. Existence of a rational certificate does not make R002's fixed-ray scalar search a complete search algorithm.

## Matching exact primal and dual

A one-way three-cycle with N=10, T=1 on each edge and H=0 has unique observed optimum L*=0. The exact matrix W=9(I−P), where P follows that cycle, attains the same value:

\[
F^*=B(W)=3[1+\log(10!)-11\log2]
=25.43938076074835\ldots.
\]

The unchanged R002 rational arithmetic encloses this value with width below 2×10⁻³² and certifies a margin above log20 greater than 22.4436. No floating optimizer or simulated success rate is used to claim optimality: the global nonnegative gap and primal-dual equality are proved symbolically.

With every count zero on the same observed graph, the infimum is −3log2 and is not attained by any finite positive-rate primal model. The dual optimum still exists at W=0. Model closedness, primal attainment and dual attainment are therefore distinct claims.

## A unique fitted channel can retain distinct geometries

![Exact distinct latent geometries with the same unique observed fitted channel](figures/R003_same_channel_different_geometry.png)

For H=(1,1,1), N=T=1 on the observed cycle, the unique observed log fit is (0,0,0). One latent triangle has squared lengths (2,2,2), another (5/2,5/2,1); both exactly realize that observed fit, with different hidden gain potentials and reverse channels. The two Gram matrices and complete log-channel matrices are recorded in the symbolic audit.

## Verification and reproduction

The package reads the sealed sibling `R002/core/certified_poisson.py` for one fixed-witness audit. The portable v0.4.0 bundle therefore includes both **R002 and R003**. R001's full computation archive remains in the repository; its text canon is inherited in v0.4.0.

From R003:

```bash
python verify_archive.py
python run_all.py --output-root /tmp/xi-glitch-r003-reproduction
```

Choose a new output root. The runner copies R003 and its R002 reference into that root, leaves the sealed source snapshots unchanged, and runs five computation/diagnostic/plot scripts. The verified Python/dependency environment is the R002 `verification/RUN_SUMMARY.json`; R003 timing and logs are retained separately. `--in-place` is only for intentionally preparing a new checkpoint.

| File | Content |
|---|---|
| `proofs_agent/STRONG_CONNECTIVITY_CLOSURE.md` | C1–C5: lower-only feasibility, compactness bounds, closedness, strict real/rational separators |
| `proofs_agent/closure_certificate_checks.py` | Reusable exact graph operator and executed constructions |
| `statistics_agent/COMPACT_COUNT_THEOREM.md` | Closed count sublevels, attained and unique observed fit, gradient dual |
| `statistics_agent/compactness_audit_results.json` | Exact failures, two geometries, strict-sublevel boundary and dual identity |
| `benchmark_agent/EXACT_LOOP_OPTIMUM.md` | Global proof for the constructed three-cycle optimum |
| `operators.py` | Sufficient-regime diagnostic and lower-only operator entry point |
| `CLAIMS.json`, `OPERATORS_AST.json` | Versioned evidence and descriptive operator contracts |
| `CHECKPOINT.json`, `NEXT.md`, `FAILURES.json` | Continuation state and preserved failures |

## Scientific limits

The uniqueness theorem concerns the observed conditional maximum-likelihood fit within the stated family. It does not identify the true physical channel if that family or the observation law is wrong. It does not identify missing entries, latent geometry, ontology, information persistence, identity or experience.

Closed sublevels F≤b are compact under the theorem. Strict regions F<b are generally not compact. Rational strict certificates exist with appropriate margins, but no universal denominator bound, polynomial-time general certificate search or completeness of the current fixed-precision implementation is claimed. Rank restrictions or mandatory distinct coordinates change the proved convex family.

Primary-source consistency uses classical difference constraints, compactness, convex separation, PSD duality and the R002 likelihood framework. The graph-specific construction is proved here; global mathematical priority has not been established. The public draft remains https://github.com/burakcakay/sapien-research-forge/pull/28 .
