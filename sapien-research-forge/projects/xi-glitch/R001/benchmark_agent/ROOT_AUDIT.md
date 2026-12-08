# Independent audit of the R1 core

**Outcome:** no mathematical or algorithmic defect found in the valid-input
cases audited. The certificate applies to the source hashes recorded in
`ROOT_AUDIT.json`; later edits need a fresh audit. The original independent
benchmark files were left unchanged.

## Cycle basis

The row/column observation support is correctly treated as a bipartite graph.
Every observation edge is oriented from its row vertex to its column vertex.
The incidence row has +1 at the row and −1 at the column, so the nuisance
potential is (α,−β) and B(α,−β)=α_i+β_j.

For a chord u→v, the signed sum of incidence rows along the spanning-tree path
u→v equals the incidence row of that chord. `cycle_basis` therefore produces
one invariant with coefficient +1 on the chord and minus the path signs.
Its product with B vanishes. Each row has its own unique chord column and no
other chord columns, proving independence. The number of rows is
m−(n_rows+n_cols)+c, the dimension of ker Bᵀ, including isolated vertices in c.
Consequently Qy=Qy′ iff y−y′ lies in im B: Q is a maximal invariant for the
additive row/column-gain action on the specified support.

The final core implementation uses integer Q and integer B. This independent
audit checks annihilation with integer multiplication. It exhausts all 594 supports
of the 1×1, 2×2, 2×3, and 3×3 bipartite graphs, including empty, disconnected,
and isolated-vertex supports. Every integer annihilation and rank identity held.
Exhaustion of these finite families validates implementation on them; the
argument above supplies the general proof.

## Sparse least squares

On every nonempty enumerated support, the LSQR residual agrees with an
independently computed dense least-squares projection to at most 1.32e−14.
The maximum normal-equation residual was 3.60e−14. Stop codes were normal
termination (0, 1, or 2). These checks support the implementation, but large
ill-conditioned supports still require checking convergence and an appropriate
noise/conditioning model.

## Full model and two coupling scales

A fresh 17-point, 4D model was generated as actual positive C=exp(L), then
passed through log and the core diagnostic. It recovered rank 4 and squared
distances within 3.56e−15. This test does not bypass the positive-channel step.

For stable gains and known distinct λ₁,λ₂, subtraction gives

L(λ₂)−L(λ₁)=−(λ₂−λ₁)D²/2.

The implementation correctly accepts a vector of off-diagonal observations
and reconstructs those observed distances within 3.56e−15. It does not recover
unobserved distances or establish that a controllable physical λ exists.

## Drifting-gain counterexample: necessary scope

Set u_i>0 and define D′²_ij=D²_ij+u_i+u_j for i≠j, D′²_ii=0. Then

K′=K+J diag(u)J.

Thus D′² is genuinely Euclidean, and K′ has rank n−1 for strictly positive u.
With gain drift +(λ/2)(u_i+u_j), its off-diagonal log channels exactly equal
those of the original geometry at every λ. The independent 17-point audit
checks this identity within 8.89e−16 and confirms an alternative dimension 16.

This counterexample requires unobserved diagonal entries and unrestricted
dimension. It does not establish nonidentifiability for every fixed, known
embedding dimension. Observed self channels reveal the proposed drift.
An unknown physical dimension is the applicable premise of the current model.

## Nonstandard calibrated anchors

An independent 33-point, 3D model uses four translated and skewed anchors,
not a canonical simplex. The audit passes only their known self channels,
anchor-to-anchor observations, and reciprocal anchor spokes to the root
function. It checks reconstructed pairwise distances and every self log channel
against the withheld generating values. Exact numerical outcomes and anchor
conditioning are recorded in `ROOT_AUDIT.json`. This checks the supplied
maximum-dimension premise; it does not prove that premise from observations.

## Final API validation and remaining interpretation limits

- Fractional edge indices, nonfinite log observations, and nonpositive coupling
  scales are now rejected. The independent audit checks these corrected cases.
- LSQR tolerance and its convergence status remain caller responsibilities.
- Full-matrix tolerance is absolute numerical tolerance, not statistical
  significance. It does not compensate for calibration error or measurement
  noise by itself.

These are input-validation and interpretation limits, not counterexamples to
the stated valid-input mathematics. Source files were not modified by the audit.
