# Ξ-GEO-001 independent replication and full-model audit

Date: 2026-12-07. Evidence is conditional mathematics and synthetic numerical
verification only. No human records, biological measurements, physical channel
observations, or evidence of anomalous access are present.

## Scope and reproduction

The complete genesis canon was read. Its original numerical values cannot be
reproduced exactly: no original source code, random seed, measurement model, or
raw matrix was supplied. This directory independently replicates its analytic
effect under an explicit recorded model. It does not certify the earlier run.

```
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python reproduce.py
python exact_audit.py
```

Dependencies used: Python 3.12.16, NumPy 2.3.5, SciPy 1.17.0, SymPy 1.14.0.
The main benchmark uses seed 20261207, PCG64, float64, one BLAS thread, CPU only.
Wall time for the first complete run was 1.236 seconds excluding interpreter
startup. Raw arrays are in `raw_data.npz`; per-case CSV files and `results.json`
record every outcome. Re-running overwrites the derived outputs. Numerical
roundoff and runtime may differ across platforms. Exact symbolic verification
is separate from the numerical code path.

## THEOREM B1: complete positive channel membership

Let C be any entrywise positive n by n matrix; define L_ij=log C_ij, and let
J=I−11ᵀ/n. The following conditions are equivalent:

1. There exist α,β∈Rⁿ and points x_i in some finite Euclidean space such that
   L_ij=α_i+β_j−||x_i−x_j||²/2.
2. T=JLJ is symmetric positive semidefinite.
3. K=J(L+Lᵀ)J/2 is positive semidefinite, and A=L−Lᵀ is a gradient:
   A_ij=q_i−q_j for some q.

The minimum embedding dimension is rank T. Unknown original length scale ℓ is
absorbed into x_i=z_i/ℓ. This is a theorem about the stated family, not a claim
that the physical channel is Gaussian or its actual hidden space Euclidean.

### Proof

In the model, L_ij=u_i+v_j+x_i·x_j, where
u_i=α_i−||x_i||²/2 and v_i=β_i−||x_i||²/2. Centering gives
JLJ=(JX)(JX)ᵀ, proving 1⇒2. If 2 holds, factor T=XXᵀ with Xᵀ1=0.
The matrix R=L−T satisfies JRJ=0, so R=u1ᵀ+1vᵀ. Setting
α_i=u_i+||x_i||²/2 and β_i=v_i+||x_i||²/2 produces 1.
Any realization has rank T no greater than its dimension, and the factorization
attains rank T. Finally JAJ=0 holds iff A is a gradient: if JAJ=0 and A is
antisymmetric, q=A1/n gives A=q1ᵀ−1qᵀ. Thus 2⇔3.

An explicit equivalent reconstruction uses s=diag L, q=A1/n,
α=(s+q)/2, β=(s−q)/2, and
D²_ij=s_i+s_j−L_ij−L_ji. When the gradient condition holds,
L=α1ᵀ+1βᵀ−D²/2. K PSD then certifies that D² is an EDM.

## REFUTED B2: PSD of the symmetric distance reconstruction is sufficient

For x₀=(0,0), x₁=(1,0), x₂=(0,1), let L⁰_ij=−||x_i−x_j||²/2,
and change only L₀₁ by +1/2 and L₁₀ by −1/2. This gives exactly

```
L = [[0,   0,  -1/2],
     [-1,  0,  -1  ],
     [-1/2,-1,  0  ]].
```

C=exp(L) is entrywise positive. The distance operator returns the original D²,
and its Gram spectrum is exactly {0,1/3,1}. Nevertheless
A₀₁+A₁₂+A₂₀=1, inconsistent with A_ij=q_i−q_j. No separable-gain Gaussian
model generates this C in any Euclidean dimension. `exact_audit.py` checks
all claims with rational arithmetic. The finite floating-point version is also
checked independently in the main benchmark.

The canon does not explicitly claim sufficiency of PSD for the entire directed
channel. B2 refutes that tempting *extension*, and supplies an added diagnostic.

## THEOREM B3: deterministic error bound and exact synthetic MSE

Assume observed log channels are L̃=L+E. Then

ΔK=J sym(E) J,

||ΔK||₂ ≤ ||sym(E)||₂ ≤ ||E||₂,

max_ij |ΔD²_ij| ≤ 4||E||max,

||ΔK||₂ ≤ n||E||max.

These follow by linearity, ||J||₂=1, the triangle inequality, and
||E||₂≤||E||F≤n||E||max. The bounds do not assume random errors.
They use dimensionless log ratios; calibration units must be fixed before logs.

If all E_ij are independent N(0,σ²), then for i≠j,
ΔD²_ij=E_ii+E_jj−E_ij−E_ji has variance 4σ²; diagonal errors vanish.
Thus the expected full-matrix squared RMSE is exactly

E[(1/n²)||D̃²−D²||F²]=4σ²(1−1/n).

The errors in different pairwise distances are correlated through self-channel
errors, so n(n−1)/2 distances are not independent samples. Confidence intervals
must retain that dependence. If σ²=σ₀²/m results from averaging *independent log
measurements*, the expectation scales as 1/m. This does not automatically apply
to arithmetic averaging of channel intensities or finite counts.

If a valid error bound η on ||ΔK||₂ is available, an observed eigenvalue >η
certifies at least one corresponding positive true eigenvalue by Weyl's bound.
Tiny positive empirical eigenvalues must not be counted as physical dimensions.
The benchmark evaluates η from the known simulated E as an oracle validation;
real observations need a separately justified noise estimate or bound.

## VERIFIED benchmark results

| n | True d | Recovered d | Maximum squared-distance error |
|---:|---:|---:|---:|
| 8 | 3 | 3 | 8.88e−16 |
| 32 | 1 | 1 | 2.00e−15 |
| 32 | 3 | 3 | 1.76e−15 |
| 128 | 3 | 3 | 2.22e−15 |
| 128 | 8 | 8 | 1.72e−15 |
| 256 | 3 | 3 | 2.22e−15 |
| 256 | 16 | 16 | 2.22e−15 |

Unknown source and receiver gains have independent uniform log amplitudes in
[−4,4]. They are not supplied to the invariant operator. A baseline that ignores
these gains gives squared-distance RMSE between 3.98 and 5.19 on these examples.
This is a diagnostic baseline, not a claim to have outperformed the literature.

The 216 noisy matrices cover n/d=(8/3),(32/3),(128/8), log-noise σ=0.002,0.02,0.2,
and 24 independent replicates per setting. All outputs and raw log-errors are
saved. Every run satisfied the deterministic norm bounds. This verifies the
implementation, not a general theorem by experiment. The formulas above prove
the general bounds. For n=128,d=8,σ=0.02, mean squared RMSE was 0.00160403
(replicate standard error 0.00002044), versus predicted 0.00158750. Counting
positive eigenvalues at a numerical tolerance gives a mean apparent rank 67.5,
illustrating why uncorrected rank in noisy data is not a dimension estimate.

A symmetric pair-gain perturbation in a null direction yields minimum Gram
eigenvalue −0.5, detected by the PSD test. An antisymmetric perturbation leaves
the Gram matrix unchanged but yields reciprocity residual 0.75, detected only
by the cycle test.

## VERIFIED / known mathematical mechanism: an alternative channel passes

For the same 8 distinct points in R³, generate
L_ij=α_i+β_j−||x_i−x_j||, a Laplace radial channel.
The full Gaussian diagnostic passes, with minimum Gaussian dimension 7.
The constructed Gaussian embedding reproduces the observed squared-distance
operator within 2.66e−15. Thus a Gaussian reconstruction alone does not identify
the original channel law, physical dimension, or ontology.

This example fits a known general mechanism from Schoenberg's work: fractional
powers of Hilbert-space distances admit Hilbert-space embeddings. For a finite
sample, the necessary embedding dimension is at most n−1. Here the transformed
Euclidean distance is sqrt(2||x_i−x_j||). This is not claimed as an original
discovery. See I. J. Schoenberg (1938), *Metric Spaces and Positive Definite
Functions*, Transactions AMS 44, 522–536, especially Theorem 1 and Corollary 1.
DOI: https://doi.org/10.1090/S0002-9947-1938-1501980-0
Publisher PDF: https://www.ams.org/tran/1938-044-03/S0002-9947-1938-1501980-0/S0002-9947-1938-1501980-0.pdf
An academic-hosted original-paper copy was also consulted:
https://www.math.ucdavis.edu/~saito/data/high-dimensions/schoenberg.pdf

The contribution of this round is the explicit channel-model audit and reusable
benchmark in this research program. Scientific priority of the exact combined
criterion has not been exhaustively investigated.

## Sparse reciprocity and failure of naive completion

For a reciprocally observed undirected graph with m edges, n vertices, c
connected components, the incidence matrix has rank n−c. The antisymmetric
edge observations have m−n+c independent cycle constraints. A forest has none:
every edge assignment can be represented as q_i−q_j. Therefore a reciprocity
cycle test cannot falsify any observed assignment on a forest.

The benchmark has a connected 32-vertex path: 31 edges, zero cycle constraints.
Adding independent antisymmetric edge perturbations leaves fitted cycle
residual at numerical zero (1.85e−14). A complete graph has 465 independent
cycle constraints; the same perturbation construction gives residual 8.40.
These are structural statements; the residual magnitude is just one simulation.

With known self channels, observed edge distances are still recovered exactly.
This does not fill in the missing distances. A shortest-path completion baseline
gives squared-distance RMSE 127.5 on the path despite exact observed edges. The
complete-data baseline has only roundoff error. In disconnected graphs the CSV
explicitly reports its finite-pair fraction rather than concealing missing
comparisons. Stronger sparse recovery requires independent dimension/rigidity
assumptions; this benchmark makes no unproved global recovery claim.

## Boundaries and next experiment

This establishes mathematical membership, algorithmic reproduction, exact
counterexamples, and noise behavior for stated channel families. It does not
establish a physical access channel, distinguish anomalous from ordinary
information transfer, prove carrier-independent storage, or imply subjective
continuity. The most informative immediate extension is a calibrated
perturbation of the channel law or multiple measured control settings that
cannot all be absorbed into gains and a new Euclidean embedding.
