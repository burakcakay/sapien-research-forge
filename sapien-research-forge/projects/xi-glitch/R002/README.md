# Ξ-GLITCH R002 · v0.3.0

**A reusable operator from finite counts to certified channel-family exclusion.**

R002 extends the immutable R001 canon with sparse calibration bounds, exact geometric counterexamples, and an anytime-valid count likelihood. Its main deliverable is **Ξ-COUNT-CONE**, which combines a joint Gamma–Poisson confidence region with a supported conic dual witness and rational arithmetic verification.

Research date: **2026-12-08**, Europe/Istanbul. All generated observations are **synthetic**. Mathematical proofs are conditional and marked `THEOREM`; executable checks are `VERIFIED`; unsupported inference rules are `REFUTED`; ontological access claims remain `HYPOTHESIS`. Repository review status is separate: no proof assistant, human peer review, physical discovery or global priority claim is asserted.

## Principal results

For the four-node reciprocal cycle with path log intensities −1/2 and closing log intensity −6, independent observation half-width η≥0 and external self-log upper bound δ≥0 have the exact feasibility threshold

\[
\boxed{\text{model exists}\iff20\eta+16\delta\ge3.}
\]

A supported rank-two PSD witness proves impossibility below this line, while an explicit collinear construction proves sufficiency on and above it. Every supported rank-one PSD test fails to exclude the nominal inconsistent data. The witness extends to weighted paths via effective resistance.

The complete linear dual class is centered W with PSD symmetric part. Its skew component can use one-way measurements that a symmetric witness cannot use. Sparse feasibility is not always closed: a three-node exact impossible input is a limit of possible observed inputs. Thus a missing strict certificate is not a certificate of feasibility.

For predictable Poisson acquisition and a fixed full-data Gamma mixture, Ξ-COUNT-CONE verifies a lower bound on the joint log likelihood ratio over the whole model class. The bound can reject at any stopping time with false-rejection probability at most α, conditional on correct observation and calibration assumptions. It keeps zero counts and missing cells distinct and retains all observed likelihood terms, including cells with zero witness weight.

![Exact feasibility frontier and synthetic certified decisions](figures/R002_frontier_and_certificates.png)

## Main computed certificate

Seed **2026120803**, four streams, α=1/80 each, total main-family allocation 1/20. With 10,000 exposure units on each of eight observed directed cycle cells, 36,435 synthetic counts give a rationally enclosed log bound

\[
B\in[28.13417402527,28.13417402641] > \log(80)\approx4.38203.
\]

The rank-two witness rejects the specified H=0 model. The four pairwise witnesses remain inconclusive. The honest simultaneous Garwood-box comparator also detects the violation; no universal power superiority is claimed. On the **same counts**, H=3/16 remains inconclusive, agreeing with the explicit compatible center under relaxed calibration. A separate valid channel is inconclusive at all three looks.

The 192-design independent count baseline, exact optional-stopping/selection counterexamples, independent arithmetic review and statistical review are included. The reported exact false-exclusion probability 0.107697708963649… by exposure 10 refutes repeated naive use of a fixed 95% interval; it is not a success percentage for the project.

## Read and run

Read `XI_GLITCH_CANON_v0.3.0.md` for the complete inherited canon plus R002 amendments. For a shorter entry, start with `CANON_R002_AMENDMENTS.md`, then `core/COUNT_TO_CONE_THEOREM.md` and `CLAIMS.json`.

From this R002 directory:

```bash
python verify_archive.py
python run_all.py --output-dir /tmp/xi-glitch-r002-reproduction
```

Choose an output path that does not already exist. The reproduction runner copies the archive and runs the seven substantive computation/audit scripts plus the plot builder there. The sealed source archive remains unchanged. Dependencies and the actual verified environment are recorded in `requirements.txt` and `verification/RUN_SUMMARY.json`. To prepare a deliberately new checkpoint, `run_all.py --in-place` overwrites generated records; regenerate the manifest afterward.

Minimal programmatic use:

```python
from fractions import Fraction
from core.certified_poisson import certify, path_stress

# N and T are square integer matrices; diagonal counts/exposures are zero.
# T=0 denotes an unobserved offdiagonal cell. A zero count with T>0 is observed.
# Supply every observed cell in the same declared experiment.
result = certify(N, T, path_stress(4), gain_upper=[0, 0, 0, 0], alpha=Fraction(1, 80))
print(result["status"])  # REJECT_MODEL_FAMILY or INCONCLUSIVE
```

The exact certificate API accepts integer counts in int64 range, rational exposures and gain bounds, and rational witnesses. The sample path stress needs reciprocal cycle support; use a compatible witness for another support. `None` is an unbounded gain upper limit and is permitted only where the witness diagonal is zero. Numerical candidate search never determines acceptance by itself.

## Archive map

| Path | Role |
|---|---|
| `core/certified_poisson.py` | Exact dual validation, rational log enclosures, Fenchel bound and scalar search |
| `core/experiment_plan.json` | Frozen scripted-run design; explicitly not external preregistration |
| `core/certified_count_raw.npz` | Integer counts, exposures, generating logs and support masks |
| `core/certified_count_results.json` | Rational certificates and every planned look |
| `proofs_agent/SPARSE_INTERVAL_THEOREMS.md` | I1–I8 proofs and exact counterexamples |
| `proofs_agent/ROOT_OPERATOR_AUDIT.md` | Independent arithmetic/implementation review and corrected large-count bug |
| `statistics_agent/STATISTICS_R002.md` | Martingale proof, selection pitfalls and missing-term logic |
| `statistics_agent/INDEPENDENT_CORE_STATISTICAL_AUDIT.md` | Independent error-budget and decision audit |
| `benchmark_agent/FINITE_COUNT_BENCHMARK.md` | 192 designs, full raw schema, honest box baseline and limits |
| `CLAIMS.json`, `OPERATORS_AST.json` | Versioned claims and descriptive typed operator expressions |
| `CHECKPOINT.json`, `NEXT.md`, `FAILURES.json` | Continuation state and preserved negative branches |
| `MANIFEST.json`, `SHA256SUMS` | Byte-level archival verification |

## Scope that governs interpretation

The false-rejection bound assumes stable rates, correct conditional Poisson sampling, predictable exposure choices, a fixed predictive mixture in declared units and true external gain bounds. Random calibration requires its own coverage accounting. The joint process permits data-selected witnesses; it does not permit silently dropping inconvenient observations or tuning a new numerator on those same counts. The main-family α ledger does not include OR-combining baseline rejections or every exploratory development calculation.

Rejection concerns the specified separable-gain Gaussian channel family. Nonrejection does not establish feasibility or truth. Neither outcome establishes ordinary-information exclusion, anomalous transfer, carrier-independent persistence, identity or subjective continuity. Human narratives are not automatically Poisson observations. No human or biological experiments were performed.

R001 remains separately sealed. Its earlier publication block is a historical record superseded by the actual public draft PR #28 and the remote-byte verification receipts saved here. The complete project draft is at https://github.com/burakcakay/sapien-research-forge/pull/28 . Publishing a draft does not promote mathematical or physical claims to validated discoveries.
