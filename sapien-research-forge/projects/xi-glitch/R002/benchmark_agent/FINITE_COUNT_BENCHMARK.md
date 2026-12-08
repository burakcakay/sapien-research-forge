# R002 finite-count observation engine

Date: 2026-12-08. Scope: fixed-design synthetic count measurements of positive
channel intensities. This directory does not use human observations or provide
evidence for an anomalous physical channel.

## 1. Observation model and typed interface

For each predeclared observed cell e=(i,j),

\[
N_e\sim\operatorname{Poisson}(t_e C_e),\qquad t_e>0,\quad C_e>0.
\]

Exposure t is known. Rates and exposures use compatible fixed units, so tC is
a dimensionless expected count. Log channels are log(C/C_ref) in fixed rate
units; code sets C_ref=1. Positive C is an intensity, not necessarily a
probability. The mask, exposure design, and error allocation must be chosen
independently of the count outcomes. The synthetic random design is generated
before counts, and the coverage argument conditions on that design.

`poisson_intervals.py` exposes:

```
garwood_rate_interval(counts, exposure, error) -> lower_rate, upper_rate
poisson_log_box(counts, exposure, observed, alpha) -> PoissonLogBox
intersect_self_calibration(box, lower_self, upper_self) -> lower_log, upper_log
linear_box_range(coefficient, lower, upper) -> infimum, supremum
```

`PoissonLogBox` contains lower/upper rates and logs, mask, zero count, observed
cell count, per-cell error, and family error. Unobserved count −1 is a storage
sentinel and is never passed to the count interval calculation. An observed
zero is an actual datum and is not replaced.

## 2. THEOREM: simultaneous finite-count confidence box

For observed count N=k, exposure t, and a fixed cell error δ∈(0,1), let

\[
\underline C(k)=
\begin{cases}
0,&k=0,\\
\frac{1}{2t}\chi^2_{2k}(\delta/2),&k>0,
\end{cases}
\quad
\overline C(k)=\frac{1}{2t}\chi^2_{2(k+1)}(1-\delta/2).
\]

Here χ²_ν(p) means the p quantile, not a random draw. Inverting the lower and
upper Poisson tests gives marginal coverage at least 1−δ for every mean.
Discreteness generally makes the interval conservative, so coverage need not
equal 1−δ.

For a fixed family of cells with allocations δ_e satisfying Σδ_e≤α, the event

\[
\mathcal E=\{\underline C_e\le C_e\le\overline C_e\text{ for every observed }e\}
\]

has probability at least 1−α by the union bound. **This step needs no
independence across cells.** It only needs the stated marginal Poisson models
and valid fixed allocations. The benchmark generator uses independent draws;
that stronger assumption is unnecessary for this coverage result.

Monotonicity of log gives a simultaneous log box. If k=0, the lower log endpoint
is −∞; the upper endpoint is finite because
\(\overline C(0)=-\log(\delta/2)/t\). An unobserved cell has log range
(−∞,+∞). No pseudocount, zero deletion, or log clipping is justified or used.

### Why adaptive witness search does not require extra testing penalties

On the single event E, the true matrix belongs to the entire confidence box.
Every correctly checked separating inequality is then valid simultaneously.
One may therefore select a cycle, PSD direction, or solver witness after seeing
the data and verify it against the *whole box*. No additional multiplicity
factor for witness selection is required. This does not authorize changing the
measurement design, stopping rule, or interval allocation after observing the
counts. The current engine supplies no optional-stopping confidence sequence.

The 192 predeclared datasets each receive α_dataset=0.05/192. Within each,
δ_cell=α_dataset/m for m observed cells. Thus a second union bound controls the
whole synthetic suite at 0.05, including all budgets. Different calibrations
and witnesses reuse the same box and do not create independent data tests.

## 3. Calibration is an additional premise

Self log intensities h_i=log C_ii equal α_i+β_i under the Gaussian model. We
compare no self bounds with external deterministic bounds of half-width
1, 0.1, and 0. Bounds are generated to contain the actual self log intensities;
their centers differ from truth by 0.37·width·sin(i). This deliberately labels
the calibration assumption rather than estimating it from the same counts.

If external calibration were statistical with failure probability β, the
combined count-plus-calibration guarantee would be at least 1−α−β, unless a
different joint construction were proved. Calibration failure must never be
silently classified as a geometric discovery.

## 4. Honest certificate baselines

### Reciprocal cycles

The separable-gain Gaussian family requires

\[
(L_{ij}-L_{ji})+(L_{jk}-L_{kj})+(L_{ki}-L_{ik})=0.
\]

For every observed reciprocal triangle, interval arithmetic bounds the entire
linear expression. An interval excluding zero rejects the family on event E.
The script checks every observed reciprocal triangle. It does not claim that
triangles exhaust all cycle constraints on an arbitrary sparse graph.

### PSD directions

The family also requires qᵀLq≥0 for every real q with 1ᵀq=0. Candidate
directions come from the smallest eigenvectors of symmetric centered finite
point estimates on the full set and observed 3-cliques. A candidate is rounded
to an integer q with last entry set to minus the sum of all preceding entries,
so centering is exact in integer arithmetic. For a coefficient matrix qqᵀ,
the code computes the worst-case upper value over the *entire log box*:

\[
U(q)=\sum_{q_iq_j>0}q_iq_j\,\overline L_{ij}
     +\sum_{q_iq_j<0}q_iq_j\,\underline L_{ij}.
\]

U(q)<0 is a separating witness. Zero coefficients are ignored exactly, so
0·∞ never appears. Missing entries or zeros may force U(q)=+∞, correctly
preventing that witness from rejecting. The reported normalized value divides
by qᵀq>0. Failure to find a witness is **INCONCLUSIVE**, not acceptance or a
proof of feasible geometry. The baseline is incomplete and is suitable for
comparison with a stronger SDP dual certificate search.

Endpoints and bounds are computed in float64, with a negative margin threshold
1e−10. These are robust-margin numerical witnesses for exact theoretical
inequalities, not formally outward-rounded real-arithmetic certificates.
The raw integer vectors and confidence endpoints are saved for rechecking.

## 5. Constructive benchmark design

There are 192 predeclared count matrices:

- n=8,d=3 and n=24,d=4.
- Valid separable Gaussian channels; symmetric non-Euclidean perturbations;
  antisymmetric directed-cycle perturbations.
- Complete, all-diagonals-missing, sparse reciprocal, and reciprocal-tree
  observation supports.
- Exposure multipliers 1, 30, 300, 3000, with fixed per-cell relative exposures
  between 0.5 and 1.5.
- Two independent repetitions per case, seed 2026120802, PCG64.

The symmetric control subtracts 1.5 vvᵀ from the generating log channel, where
v is unit length and orthogonal to both the constant vector and the coordinate
columns. Its centered symmetric Gram matrix has eigenvalue exactly −1.5 in
that direction. The directed control adds +.45 on the 0→1→2→0 cycle and −.45
on reversed edges. Its symmetric geometry is unchanged, but directed log-cycle
circulation is 2.7. All resulting channel intensities remain positive.

All sampled counts, exposure matrices, masks, generating log channels and rates,
confidence endpoints, calibration bounds, and witness outcomes are archived.
No progress percentage is inferred from these finite examples. Their role is
to expose statistical and structural failure modes of the general operator.

## 6. Representative saved outcomes

| Case (first replicate) | Observed result | Honest interpretation |
|---|---|---|
| n8 valid, complete, exposure 1 | 26 zeros among 64 cells | Naive log-MDS undefined; confidence analysis remains defined and inconclusive. |
| n8 valid, complete, exposure 30 | Naive λ_min=−0.32347 | Negative point-estimate eigenvalue is not rejection; the box test is inconclusive. |
| n24 valid, complete, exposure 3000 | Naive λ_min=−0.11925, apparent positive rank 14 | Even many counts do not make numerical rank equal true d=4; no certified rejection. |
| n8 symmetric violation, complete, exposure 3000 | Worst-case normalized qᵀLq upper=−0.93639 | Gaussian Euclidean family rejected by a saved separating witness. |
| n8 symmetric violation, no diagonals, exposure 3000, unbounded self gains | No geometric witness | Inconclusive with absent calibration. |
| Same count matrix, self-log half-width 1 | Worst-case upper=+0.12120 | Still inconclusive. |
| Same count matrix, self-log half-width .1 | Worst-case upper=−0.90789 | Conditional rejection becomes possible with sufficiently precise external calibration. |
| n8 directed violation, no diagonals, exposure 300 | Cycle interval [0.91409,4.57113] | Zero excluded; directed gain model rejected without self-channel data. |
| n8 directed violation, reciprocal tree, exposure 3000 | No triangles; no cycle witness | More counts cannot create missing cycle information. |

Every other outcome is in `count_results.json` and `count_results.csv`; these
rows are explanatory examples, not a selected success estimate.

## 7. Exact-vs-numerical distinctions

`audit_intervals.py` checks 54 count/exposure/error combinations directly using
Poisson tails at the computed endpoints. Maximum upper-tail identity error was
5.90e−17. It also sums the exact discrete sampling law at 14 fixed means/error
levels, adding the explicitly computed omitted Poisson tail as an upper bound.
All computed miscoverage upper bounds were below their requested errors.
These are numerical implementation audits, not replacements for the coverage
proof. Zero-count and missing-cell semantics are separately checked.

The first complete benchmark required 7.81 seconds of CPU work (Python 3.12.16,
NumPy 2.3.5, SciPy 1.17.0, one BLAS thread). No GPU or real physical measurements
were used. Expected counts reported by the simulator must not be described as
millions of physical observations performed.

## 8. File contract and rerun

```
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python count_benchmark.py
python audit_intervals.py
```

`count_raw_data.npz` uses keys:

- `n{n}_{model}_true_logC`, `n{n}_{model}_true_C`.
- `{run_id}_counts`, `{run_id}_exposure`, `{run_id}_mask`.
- `{run_id}_lower_log`, `{run_id}_upper_log`.
- `n{n}_{model}_halfwidth_{width}_self_lower` / `_self_upper`.

Example run ID: `n8_symmetric_violation_offdiagonal_b3000_r0`.
All 192 exact run IDs appear in `count_results.json`.
Infinity is stored natively in NPZ and as explicit strings in valid JSON.
The original R001 files have not been modified.

## 9. Source and priority audit

The first action was constructive computation; the exact interval mechanism
was then checked against primary sources. Garwood intervals are established
statistics, not a novelty claim of this project. The project contribution here
is the zero-preserving log-box interface, its integration with gain/geometry
certificates, and the complete failure-mode benchmark.

1. F. Garwood (1936), *Fiducial Limits for the Poisson Distribution*, Biometrika
   28(3–4), 437–442. DOI https://doi.org/10.1093/biomet/28.3-4.437.
   Publisher record: https://academic.oup.com/biomet/article-abstract/28/3-4/437/220104.
   Original-paper academic copy consulted:
   https://jhanley.biostat.mcgill.ca/bios601/Intensity-Rate/Garwood1936.pdf.
   The original paper explicitly discusses conservative discrete coverage and
   defines the zero-count lower endpoint as zero.
2. SciPy 1.17.0 official `scipy.stats.chi2` documentation, for ppf/isf APIs:
   https://docs.scipy.org/doc/scipy-1.17.0/reference/generated/scipy.stats.chi2.html.
   `isf` is used instead of subtracting a tiny tail probability from one.

The `scipy.stats.poisson.interval` API is a sampling-distribution interval for
a supplied mean, not the Garwood confidence interval for an unknown mean. It is
not used here.
