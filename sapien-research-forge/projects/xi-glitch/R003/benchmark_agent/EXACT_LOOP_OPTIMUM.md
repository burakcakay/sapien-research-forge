# R003: exact directed-loop optimum and a nonattainment boundary

**Evidence:** conditional mathematical proof plus independent symbolic and
rational-enclosure verification. The counts below are constructed integer
fixtures: no RNG, Poisson draw, human measurement, or empirical experiment.
No global novelty claim is made.

## Model and exact observed set

Observe only the directed cycle E={(0,1),(1,2),(2,0)}. Every exposure is T=1;
external self-log upper bounds are H_i=0. Use the existing separable Gaussian
model with coincident positions permitted and the fixed joint Gamma(1,1)
predictive mixture.

Writing h_i=α_i+β_i, the cycle sum satisfies

\[
s=L_{01}+L_{12}+L_{20}
 =\sum_i h_i-\tfrac12\sum_{(i,j)\in E}\|x_i-x_j\|^2\le0.
\]

Conversely, every finite triple with s≤0 is feasible: choose all x_i=0,
set every h_i=s/3, and solve q_i−q_j=2(L_ij−s/3) around the cycle. The right
side sums to zero, so a solution exists; subtract its mean to fix the gain
gauge. Then α_i=(h_i+q_i)/2 and β_i=(h_i−q_i)/2 reconstruct all three logs.
Thus the observed-log family is **exactly the closed half-space s≤0**.

## THEOREM: unique positive-count optimum and attained dual

Take N_ij=10 on every observed edge. Let

\[
c=\log(10!)-11\log2,
\qquad F(L)=\sum_{e\in E}e^{L_e}-10s+3c.
\]

Jensen gives Σe^{L_e}≥3e^{s/3}. On s≤0, the derivative of
3e^{s/3}−10s is e^{s/3}−10<0; therefore its minimum is at s=0.
Equality in Jensen then requires every L_e=0. Hence

\[
\boxed{L^*=(0,0,0),\qquad
F^*=3\,[1+\log(10!)-11\log2].}
\]

A second global gap identity independently exposes optimality:

\[
F(L)-F^*=\sum_e(e^{L_e}-1-L_e)-9s\ge0.
\]

All terms vanish only at L=0. A realizing latent point has all x_i=0,
h_i=0 and centered q=0. The observed gradient is (−9,−9,−9), with scalar
half-space KKT multiplier 9.

Let P be the cycle permutation and choose the fixed rational witness

\[
W=9(I-P)=\begin{pmatrix}9&-9&0\\0&9&-9\\-9&0&9\end{pmatrix}.
\]

It is centered on both sides, supported on the observed cycle and diagonals,
and sym(W)=(27/2)J has spectrum {0,27/2,27/2}. On every observed cell,
the Fenchel mass N+W is exactly 1, matching T exp(L*)=1. The gain-bound cost
is zero. The exact dual expression therefore equals the primal expression;
there is no optimization gap or candidate-search error.

The unchanged R002 rational operator verifies

\[
F^*=25.439380760748350674908467979633384\ldots > \log20,
\]

with rational enclosure width 1.91×10⁻³² and certified threshold margin
22.44364848719436. This is a fixed-fixture certificate, not an estimated
power or empirical false-rejection rate. No floating optimizer is used.

## COUNTEREXAMPLE: observed strong connectivity does not imply attainment

On the **same observed cycle and exposures**, set all three counts to zero.
Then

\[
F_0(L)=\sum_e e^{L_e}-3\log2,
\qquad \inf F_0=-3\log2.
\]

Every finite log vector has Σe^{L_e}>0, so the infimum is not attained.
An explicit feasible sequence keeps all h_i=0 and q=0 while choosing centered
equilateral coordinates x_i(k)=k(e_i−1/3·1). Every cycle squared distance is
2k², so L_e=−k² and

\[
F_0(L(k))+3\log2=3e^{-k^2}\longrightarrow0.
\]

The model image is closed and the observed graph remains strongly connected,
but the positive-count support has no edges and the objective sublevels are
not compact. The zero witness W=0 attains the dual value −3log2 even though
no finite primal optimizer exists. The former positive-count witness correctly
fails its conjugate-domain check because N+W=−9 on observed edges.

This illustrates a failure when positive-count control is absent. It does not
prove that a particular positive-count condition is necessary for attainment
in every other design, or prove the general strong-connectivity theorem.

## Reproduce

From this directory:

```bash
PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1 python exact_loop_optimizer.py
```

The script checks the symbolic half-space realization, exact matrix centering
and spectrum, KKT equations, symbolic primal-dual equality, rational Fenchel
bound, threshold comparison, and exact feasible nonattainment sequence.
Results, rational endpoints, coordinates, source hashes, and reference-operator
hashes are in `exact_loop_optimizer_results.json`. It writes only that sibling
JSON file and imports the sealed R002 operator without creating bytecode there.
