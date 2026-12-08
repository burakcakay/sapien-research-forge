# Observable quotient and calibration operators — R001

These are analytic results conditional on the stated model. Finite exact and
floating checks audit implementations. They are not formal proof-assistant
certificates, physical discoveries, or priority claims.

## Q1. Full directed model criterion

For entrywise positive, complete dimensionless transfer intensities C, define
L=log C entrywise and J=I−11ᵀ/n. There exist positive separable gains and finite
Euclidean coordinates with L_ij=α_i+β_j−||x_i−x_j||²/2 if and only if JLJ is
symmetric PSD. The minimum normalized embedding dimension is rank(JLJ).
The proof, explicit reconstruction, and exact counterexample to PSD alone are
in ../benchmark_agent/BENCHMARK_AND_PROOFS.md, B1–B2.

## Q2. Complete observable quotient for any sparse directed support

Let E be a set of distinct observed pairs (i,j), viewed as edges of a bipartite
graph with receiver vertices and source vertices. Use oriented incidence B,
whose e=(i,j) row is +1 at receiver i and −1 at source j. Row/column log-gain
changes have the form Bv, with v=(δα,−δβ).

Let Q contain one signed fundamental-cycle row for every chord outside a
spanning forest. Then QB=0, and

    QL = QL′  iff  L′−L belongs to image(B).

Thus QL is a maximal invariant under separable positive gains on this support.
An equivalent, orthogonal representative is P_E L with P_E=I−BB⁺. In the
Gaussian model, P_E L=−P_E D²/2. This is a measured relation before choosing an
ambient geometry. It does not say that any quotient identifies geometry.

Proof: rank(B)=v−c, where v counts all vertices and c includes isolated
components. A forest edge basis has v−c edges. Each remaining edge creates one
cycle; its Q row has a unique chord entry +1, so these m−v+c rows are independent.
They annihilate B and exhaust ker(Bᵀ). Therefore ker Q=image B, proving both
directions. The statement is exact over the real numbers; integer Q is used to
audit QB=0 without roundoff.

Consequences:

- A forest has zero gain-free scalar constraints; every edge assignment can
  be absorbed into gains for any proposed geometry on that support.
- A new edge closing a cycle adds one independent gain-free scalar. A bridge
  linking two components adds none. This is a measurement-design rule, not a
  universal guarantee of information about a particular physical model.
- n receiver and n source vertices give m−2n+c invariants. Do not confuse this
  graph with the n-vertex graph of reciprocal pairs, whose antisymmetric cycle
  count is m−n+c. They remove different nuisance parameters.

Implementation: operators.cycle_basis uses a sparse integer cycle matrix;
operators.gain_residual evaluates the orthogonal quotient with sparse LSQR.
Path construction costs O(mv) in the worst case (simple traversal per chord),
with storage O(m+v+nnz(Q)); it is not claimed to be asymptotically optimal.
Exact rank checks exhausted 594 small supports; independent dense least squares
audited LSQR. The proof, not that finite enumeration, establishes generality.

## Q3. Two controlled coupling scales remove fixed gains

Assume L_ij(λ)=α_i+β_j−λD²_ij/2 for known positive λ, with the SAME gains and
geometry across conditions. For λ1≠λ2,

    D²_ij = −2[L_ij(λ2)−L_ij(λ1)]/(λ2−λ1).

Proof: subtraction cancels the gain terms. This applies to observed edges
without diagonals. A third scale has the held-out affine-log prediction

    L(λ3)=L(λ1)+(λ3−λ1)/(λ2−λ1) [L(λ2)−L(λ1)].

This prediction tests affine log-scale behavior. It does not prove gain
stability. Let u_i≥0 and add orthogonal components to realize
D′²_ij=D²_ij+u_i+u_j offdiagonally. Replacing gains at each scale by
α′_i(λ)=α_i+λu_i/2 and β′_i(λ)=β_i+λu_i/2 preserves every offdiagonal
observation at every λ. All scale-linearity tests pass. Thus an independent
gain-stability constraint or further calibration is essential. This
counterexample allows higher dimension; it does not prove every fixed-d model
unidentifiable. No intervention controlling a hypothetical human access channel
has been established here.

## Q4. Exact-anchor noise propagation

Use the calibrated anchor construction T5 in
../proofs_agent/IDENTIFIABILITY_PROOFS.md. Assume anchor positions/Gram and
diagonal calibrations are exact; each forward and reverse spoke log measurement
has absolute error ≤ε. Let A be the d×d anchor difference matrix.

Each q_ij error is ≤2ε. Each component of the recovered dual coordinate
b_i=(diag(AAᵀ)−q_i,1:d+q_i,0)/2 therefore has error ≤2ε. Consequently

    ||xhat_i−x_i||₂ ≤ 2 sqrt(d) ε / σ_min(A).

Proof: apply ||A⁻¹||₂ to the dual-coordinate error. The same statement holds for
the projected coordinates of T6 with no ambient dimension bound. Unknown
anchor errors require an additional perturbation bound; this theorem does not
silently ignore them. Shared-anchor errors correlate different reconstructed
points and held-out edges.

The benchmark varies σ_min(A) from 1 to .001 to expose conditioning. It stores
all spoke errors. The measured positions are synthetic ground truth and are
not presented as a recovered physical space.

## Q5. Finite upper gain products make unrestricted geometry falsifiable

With complete offdiagonal logs, let H_i be an independently justified finite
upper bound for h_i=log(a_i b_i). For measured exact diagonals insert H_i=h_i.
Construct Lmax with observed offdiagonals and diagonal H. A realization in
some finite Euclidean dimension satisfying all these product bounds exists
if and only if J Lmax J is symmetric PSD.

Proof: for any feasible diagonal h≤H, the full criterion gives J L(h) J PSD.
Adding J diag(H−h) J preserves PSD and does not alter skew. Conversely the
maximal-diagonal model itself is permitted and the full criterion constructs
its realization. This argument does not hold with a fixed low-rank constraint
or separate incompatible bounds on receiver/source gains.

An equivalent anchored version completes the residual Gram matrix of T6 with
maximal diagonal H_i−h_i,min. Pairwise Cauchy inequalities are necessary but
not sufficient: the 3×3 matrix with diagonal 1 and every offdiagonal −3/4
has eigenvalues −1/2,7/4,7/4, even though every 2×2 principal minor is positive.
Increasing the common diagonal allowance to 3/2 makes it PSD. This is an exact
global rejection certificate under the bounds, without choosing hidden d.
The independent full proof and rational witness are T7 in the proof note.

Implementation: gain_bounds.bounded_gain_certificate returns a centered
negative quadratic-form witness on rejection. If it constructs a realization,
its dimension need not be the minimum over all allowed diagonal completions.
Floating tolerance is numerical; empirical bounds and measurement noise need
separate calibrated uncertainty before this can reject a physical model.
