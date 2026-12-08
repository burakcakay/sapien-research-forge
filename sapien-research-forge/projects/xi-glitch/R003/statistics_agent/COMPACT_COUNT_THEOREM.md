# R003 — Compact count sublevels, attained duality and observed-rate uniqueness

Date: 2026-12-08. Independent mathematical audit of the proposed R003 step. Evidence is conditional analytic proof plus exact symbolic examples; no physical data or scientific-priority claim.

## Assumptions and precise conclusion

There are n≥2 labelled nodes. E contains observed off-diagonal entries with known finite exposures T_e>0 and finite counts N_e≥0. Every self log gain has a finite external upper bound h_i≤H_i. Diagonals have no likelihood terms. Gains are otherwise free; latent rank is unrestricted. The positive-count support E_+={e∈E:N_e>0} is strongly connected.

For finite constants c_e, let

\[
F(\ell)=\sum_{e\in E}f_e(\ell_e),\qquad
f_e(x)=T_e e^x-N_ex+c_e.
\]

Constants include the R002 fixed-Gamma predictive normalization if desired. All likelihood terms remain present, including zero counts.

**Theorem.** Every nonempty Gaussian-null closed sublevel F≤b has a compact realization in centered Gram/potential coordinates with h=H. Hence the unrestricted-rank Gaussian null minimum is attained, its observed-log minimizer is unique, and its particular Fenchel/stress dual attains the same value. Missing rates and latent geometry need not be unique.

The statement is about **closed** sublevels. The R002 strict confidence region F<b is generally not compact. Its closure is contained in the compact closed sublevel, but an exact-threshold equality remains a certification boundary.

## 1. Equivalent maximal-diagonal representation

Write

\[
L_{ij}=\tfrac12(h_i+h_j+q_i-q_j-D_{ij}),\quad
D_{ij}=K_{ii}+K_{jj}-2K_{ij},
\]

where K is centered PSD and q is centered. For u_i=H_i−h_i≥0, replace K by K+J diag(u)J and h by H. Off-diagonal distances increase by u_i+u_j; all observed off-diagonal logs stay unchanged. Conversely, an h=H realization obeys the original bounds.

Thus optimizing off-diagonal likelihood is equivalent to optimizing over h=H, K≽0, K1=0, q⊥1. Every such K has rank at most n−1. This is a change of observationally equivalent latent representative, **not** a claim that the original geometry is physically unchanged. The argument does not cover a fixed low-rank restriction, separate incompatible gain restrictions, or observed self-channel likelihoods.

## 2. Explicit finite bounds from positive counts

Every scalar term has a finite infimum m_e:

\[
m_e=
\begin{cases}
N_e-N_e\log(N_e/T_e)+c_e,&N_e>0,\\
c_e,&N_e=0.
\end{cases}
\]

Set M=Σm_e and R=b−M. A nonempty sublevel requires R≥0. For e∈E_+, put y_e=ell_e−log(N_e/T_e). Since every f_e−m_e is nonnegative,

\[
N_e(e^{y_e}-y_e-1)\le R.
\]

Using e^y≥0 and, for y≥0, e^y≥1+y+y²/2 yields the explicit bounds

\[
a_e:=\log(N_e/T_e)-1-R/N_e\le\ell_e
\le\log(N_e/T_e)+\sqrt{2R/N_e}.
\]

Only the lower bounds are needed next. Define

\[
C=\max\{0,\max_{(i,j)\in E_+}(H_i+H_j-2a_{ij})\}.
\]

Because D_ij≥0, each positive-count edge satisfies

\[
q_j-q_i\le H_i+H_j-2L_{ij}\le C.
\]

A simple directed path has at most n−1 edges. Strong connectivity therefore bounds both signs of every potential difference:

\[
|q_i-q_j|\le(n-1)C,\qquad |q_i|\le(n-1)C
\]

after centering. Positive-edge squared distances obey D_ij≤nC. Connecting vertices along the underlying connected graph and applying the Euclidean triangle inequality gives

\[
\max_{ij}D_{ij}\le n(n-1)^2C,\qquad
\operatorname{tr}K\le n^2(n-1)^2C.
\]

The last step uses centered coordinates: each centered point is an average of its differences from the other points. The potential, Gram matrix and **all** completed log entries are consequently bounded, including missing and zero-count entries.

PSD, centering and F≤b are closed conditions. The bounded parameter set is therefore compact. F is continuous, bounded below by M, and has a finite value at every finite feasible realization. Restricting to the sublevel of any feasible point proves attainment. This rules out escape-to-infinity nonattainment under the stated assumptions; it does not eliminate equality at a chosen threshold.

## 3. Unique observed constrained MLE

The observed log-image P_H(E) is convex: it is an affine image of a PSD cone and a potential subspace. The Hessian of F in **all observed** logs is diag(T_e exp(ell_e)), which is positive definite even on zero-count entries. Strict convexity and attained minimization give a unique observed-log minimizer ell*. It is the unique conditional constrained MLE of the observed rates because the predictive constants do not depend on ell.

This does not identify unmeasured channel entries, K, q, dimension or ontology. Additional nonconvex rank restrictions would also invalidate this simple convex uniqueness argument.

## 4. Constructive exact dual attainment

Write P_H(E)=v+A(q,K), where v_ij=(H_i+H_j)/2 and

\[
A(q,K)_{ij}=\tfrac12(q_i-q_j)-\tfrac12D_{ij}(K).
\]

Let g=∇F(ell*), so g_e=T_e exp(ell*_e)−N_e and N_e+g_e>0 for every observed entry.

The convex variational inequality g·(ell−ell*)≥0 holds for every ell in P_H(E). Applying it to zero and twice the cone component yields

\[
g\cdot A(q^*,K^*)=0,\qquad
g\cdot A(q,K)\ge0\quad\text{for all }q,K\succeq0.
\]

Free potentials force out(g)=in(g). Embed g as W_ij on observed off-diagonals, put zero on missing off-diagonals, and set W_ii=−Σ_jg_ij. Then W1=Wᵀ1=0. The Gram inequality gives inner(W,K)≥0 for every centered PSD K, hence sym(W)≽0. This is exactly the root's supported stress-dual domain.

For f_e above, Fenchel equality at g_e=f'_e(ell*_e) gives

\[
F(\ell^*)=-\sum_e f_e^*(g_e)+g\cdot\ell^*.
\]

The cone complementarity identity removes g·(ell*−v), while balance gives g·v=−Σ_iW_iiH_i. Therefore

\[
\boxed{F(\ell^*)=-\sum_e f_e^*(W_e)-\sum_iW_{ii}H_i=B(W).}
\]

The real dual optimum is attained. This proof uses the special affine-cone model and differentiable count likelihood; it is not an invocation of an unverified generic SDP Slater condition.

If F(ell*) is strictly above the test threshold, the strict conjugate-domain slack and a positive directed-cycle stress permit a nearby rational dual with a strict gap. The companion proof branch develops this existence argument. It does **not** establish completeness of a fixed collection of scalar witness rays, fixed search budget or fixed arithmetic precision. Exact-threshold equality may require an irrational optimal witness and has no such strict-margin guarantee.

## 5. Exact counterexamples and nonuniqueness checks

The accompanying script executes the following constructions with SymPy rational matrices and exact principal-minor checks.

**Observed connectivity is insufficient when positive-count connectivity fails.** For n=2, H=0, observe both directions with T=1, but take N_01=1,N_10=0. Let D_01=m and q=(m/2,−m/2). Then L_01=0,L_10=−m. The reduced objective is 1+exp(−m)>1, tending to 1 without attaining it. All gain bounds are finite; the observed graph is strongly connected, but E_+ is not.

**One missing finite gain bound is enough for nonattainment despite E_+ being strongly connected.** For n=3, put N=T=1 on the bidirectional path 0↔1↔2 and N=0,T=1 on endpoints 0↔2. Choose x=(0,s,2s), h=(0,s²,0), q=0. Positive-count logs stay 0 and endpoint logs are −2s². The reduced objective 4+2exp(−2s²) tends to its unattained infimum 4. Only the middle gain bound is unbounded.

**Unique observed MLE, two noncongruent geometries.** Let H_i=1, and observe the directed three-cycle with N=T=1. Its unique observed MLE has all three logs 0. Both (i) q=0 with squared distances (2,2,2), and (ii) q=(1/2,0,−1/2) with cycle squared distances (5/2,5/2,1), realize that same MLE. Both centered Grams are PSD of rank 2; reverse channels differ.

**Nonzero attained dual.** For n=2, H=0, N=2,T=1 in both directions, the optimum observed logs are 0. The gradient is −1 on each observed entry, giving W=[[1,−1],[-1,1]]. Exact Fenchel evaluation gives equal primal and dual values 2−4log2 with strictly positive conjugate-domain slack 1.

**Strict-sublevel caveat.** With n=2,H=0,N=T=1 both directions, use q=0 and squared distance t≥0. The reduced objective is F(t)=2exp(−t/2)+t, increasing for t>0. At threshold b=F(1), t_m=1−1/m lies in F<b but converges to the excluded boundary t=1. Thus the strict confidence intersection need not be compact.

Reproduce with: python compactness_counterexamples.py

Outputs: compactness_audit_results.json. These are mechanical checks of specified constructions; the general conclusions rest on the proofs above. No R002 files were modified.
