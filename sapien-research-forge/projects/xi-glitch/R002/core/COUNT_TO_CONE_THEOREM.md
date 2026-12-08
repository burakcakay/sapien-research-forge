# Ξ-COUNT-CONE — a certified sequential exclusion operator

Version 0.3.0, R002, 2026-12-08 (Europe/Istanbul).

Evidence: **THEOREM** for the conditional mathematics below; **VERIFIED** for executable rational checks and synthetic records. Repository review status remains `ANALYTIC_PROOF_CANDIDATE`: no proof assistant or human peer review has certified these arguments. This is a synthesis of established tools with project-specific channel constraints, without a global novelty claim.

## 1. Typed objects and units

Fix a finite catalogue of directed offdiagonal cells E. Observations are nonnegative integer counts N_e with nonnegative accumulated exposures T_e. Before each batch, choose its cell and exposure using only past observations. The conditional law is Poisson with mean C_e times that exposure, with a fixed positive rate vector C. Simultaneous observations need a conditional product law. Missing cells have N=T=0; an observed zero count has T>0 and is different from a missing cell.

Normalize units before specifying the predictive distribution. If physical rate λ has units 1/time, choose a fixed reference time τ₀; use C=λτ₀ and T=t/τ₀. Then CT, C, T and L=log C in the implementation are dimensionless. The choice of reference units must precede inference; it affects the power of a Gamma(1,1) mixing distribution. It does not create a dynamical or energetic model.

The tested channel family is

\[
L_{ij}=a_i+b_j-\frac12\|x_i-x_j\|^2,\qquad h_i=L_{ii}=a_i+b_i\le H_i.
\]

Coordinates are normalized by the kernel length scale, and the ambient dimension is unrestricted. H is an externally justified calibration constraint. It is not estimated by fitting this same geometry. A random calibration needs its own coverage event and error allocation. These intensity matrices need not be row-normalized probabilities; multinomial observations require a different likelihood.

For J=I−11ᵀ/n, the full matrix criterion is JLJ symmetric PSD. R001 proves this equivalence. The current operator permits completely missing directed entries and never fills a zero count with a pseudocount.

## 2. One common predictive distribution

Fix independent Gamma(1,1) mixing variables U_e for every catalogue cell before the inference observations. This is a statistical device, not a claim that physical rates are random. The likelihood ratio between U and candidate C, integrated over this fixed distribution, is

\[
M_t(C)=\prod_e\frac{N_e!}{(1+T_e)^{N_e+1}}
                 e^{C_eT_e}C_e^{-N_e}.
\]

For each fixed U,C, the one-step multiplier has conditional expectation

\[
e^{(C_e-U_e)\tau}\mathbb E[(U_e/C_e)^Y\mid\mathcal F_{t-1}]
=e^{(C_e-U_e)\tau}e^{\tau C_e(U_e/C_e-1)}=1.
\]

Integrating proves that M_t(C_true) is a nonnegative martingale with initial value 1 under the observation assumptions. Consequently

\[
\Pr_{C_{true}}\{\exists t:M_t(C_{true})\ge1/\alpha\}\le\alpha.
\]

The strict confidence region

\[
\mathcal R_t=\{L:F_t(L)<\log(1/\alpha)\},\qquad
F_t(L)=\sum_{e:T_e>0}\{T_e e^{L_e}-N_eL_e+c_e\},
\]

where c_e=log(N_e!)−(N_e+1)log(1+T_e), contains the true vector for all times simultaneously with probability at least 1−α. Its convexity follows from diagonal nonnegative Hessian T_e exp(L_e). The strict convention matches the rejection inequality below; a closed confidence region needs a correspondingly strict exclusion rule at equality.

An unobserved factor is exactly 1. Every observed factor remains in F, including cells whose later geometric witness coefficient is zero. Deleting such factors after looking at the data generally changes the numerator and invalidates the argument.

## 3. Model dual and the count certificate

Choose any rational matrix W satisfying

\[
W1=W^T1=0,\quad Z=\operatorname{sym}(W)\succeq0,
\quad W_{ij}=0\ \text{for unobserved offdiagonal cells}.
\]

Then every channel in the family satisfies

\[
\sum_{e\in E_{obs}}W_eL_e\ge-\sum_iZ_{ii}H_i.
\]

An infinite H_i can be used only when the corresponding dual diagonal is zero. The skew part of W is essential for some directed supports; it is not required to be zero.

For f_e(l)=T_e exp(l)−N_e l+c_e, its conjugate is

\[
f_e^*(y)=
\begin{cases}
(N_e+y)[\log((N_e+y)/T_e)-1]-c_e,&N_e+y>0,\\
-c_e,&N_e+y=0,\\
+\infty,&N_e+y<0.
\end{cases}
\]

Fenchel's inequality and the model inequality give the explicit bound

\[
\boxed{F_t(L)\ge B_t(W):=-\sum_{e\in E_{obs}}f_e^*(W_e)-\sum_iZ_{ii}H_i.}
\]

**Sequential rejection theorem.** If a verified lower bound on B_t(W) is at least a verified upper bound on log(1/α), reject the specified channel family. When the true model satisfies the Poisson law and calibration premises, the probability of even one false rejection at any time is at most α.

**Proof.** On the event that the true matrix stays inside all confidence regions, every valid witness lower bound is strictly below the threshold. Rejection therefore implies that the common true-rate martingale crossed 1/α. The crossing probability is at most α. Witnesses, their scales, and stopping times can be chosen using the same observed data: the argument is pointwise in every valid W and retains the same full likelihood and fixed numerator. □

This is a composite model test. It does not report a posterior probability for that model, identify a unique geometry, or establish a competing physical ontology. Multiple genuinely distinct observation streams or separately tuned predictive numerators require a joint construction or error allocation.

## 4. Auditable numerical search

Starting with an exactly checked W₀, search only W=θW₀ with θ≥0. The function B_t(θW₀) is concave. Its domain includes the constraints N_e+θW₀,e≥0, and its derivative in the interior is

\[
B_t'(\theta)=-\sum_eW_{0,e}\log\frac{N_e+\theta W_{0,e}}{T_e}
              -\sum_iZ_{0,ii}H_i.
\]

The implemented float64 search proposes θ. It is rounded to an exact rational, clamped against the **original integer counts**, and independently checked. Search accuracy affects power, not the truth of an accepted certificate. Negative witness coefficients on zero counts force θ=0 along that ray; they are not repaired with log clipping.

Exact PSD verification uses Schur elimination. A negative pivot rejects the witness. A zero pivot requires its entire remaining row to be zero; otherwise the symmetric matrix is not PSD. Positive pivots perform exact rational Schur complements. This certifies the whole symmetric part without a floating eigenvalue tolerance, at O(n³) rational arithmetic operations; coefficient bit lengths also affect runtime.

For rational x>0, write x=2^k r with 1≤r<2, enclose r between adjacent 112-bit dyadics, and evaluate

\[
\log r=2\sum_{j=0}^{m-1}\frac{z^{2j+1}}{2j+1}+R,
\quad z=(r-1)/(r+1),\quad
0\le R\le\frac{2z^{2m+1}}{(2m+1)(1-z^2)}.
\]

The implementation uses m=44 and exact fractions. Each operation rounds outward onto a dyadic grid. For small N it takes log of the exact factorial. For N≥256 it uses Robbins' proven bound

\[
\frac1{12N+1}<\log(N!)-(N+\tfrac12)\log N+N-\tfrac12\log(2\pi)<\frac1{12N}.
\]

π itself is enclosed using the Machin identity and alternating arctangent series. Large counts therefore do not require constructing a huge factorial. The remainder interval can be too wide at an extremely close decision boundary; the safe result is then `INCONCLUSIVE`.

Acceptance uses the exact rational endpoints. Decimal displays are only displays. This is not proof-assistant verification of Python, NumPy, SciPy or the interpreter. The inference certificate does not depend on SciPy's last-digit optimizer correctness.

## 5. Main calculated example

The scripted plan was frozen before its run, after a disclosed exploratory calculation; it is not externally preregistered. Seed 2026120803 defines four synthetic streams. Each stream receives α=1/80; the union allocation is 1/20 for this demonstration. The same stream reuses a fixed full likelihood for several witnesses, three cumulative looks and the calibration control.

For the reciprocal four-cycle with path logs −1/2, closing log −6 and H=0, cumulative exposure 10,000 on each of eight observed directed cells produced 36,435 counts. A rank-two witness gave

\[
B\in[28.13417402527,\,28.13417402641],\qquad
\log(80)\approx4.38202663467388.
\]

The actual decision compares rational endpoints retained in `certified_count_results.json`; the displayed decimal interval is illustrative. Certified margin exceeds 23.7521. All four supported pairwise witnesses remain inconclusive, and the honest Garwood-box baseline also detects the violation, with a float64 box score about −0.25190. There is no claimed universal power advantage over the box baseline.

Using **the same counts** with H=3/16 gives no rejection. This agrees with an explicit collinear realization of the center under that relaxed calibration. A separate valid collinear stream is inconclusive at all three looks. Directed skew and one-way cycle examples exercise the nonsymmetric dual, while the all-zero-count control preserves the one-sided domain.

These runs verify interfaces and demonstrate structural distinctions. They do not estimate general statistical power or establish anomalous information transfer. The broader independently coded 192-design count benchmark and exact sequential counterexamples are retained in sibling directories.

## 6. Limits and next operator

The strict separating-witness search is incomplete. A three-vertex weakly infeasible sparse input in the proof branch cannot have a strict finite supported separator. No rejection therefore has two possibilities: the data remain statistically compatible, or this witness/search family cannot certify the violation. Only an independently checked finite primal realization can certify feasibility.

The model is conditional on stable separable gains, a Gaussian relation, known exposure and a suitable counting law. Human narratives or dependent semantic details are not Poisson cells by default. R001's ordinary-information controls and Ξ-GATE research constraints remain necessary. Information transfer, persistence of information, identity and subjective continuity remain separate questions.

Next: add exact zero-distance contraction/facial reduction, characterize when bounded sparse observation sets have a closed projection, and obtain a witness-driven adaptive design policy without altering the common predictive numerator. Alternative kernels and uncertain/drifting exposure need their own model families; rejecting this family alone does not select an alternative ontology.

## Primary priority audit after derivation

- Howard et al., *Time-uniform, nonparametric, nonasymptotic confidence sequences*, arXiv:1810.08240, conjugate-mixture construction and Gamma–Poisson boundaries. https://arxiv.org/pdf/1810.08240
- Howard et al., *Time-uniform Chernoff bounds via nonnegative supermartingales*, arXiv:1808.03204v7, Lemma 1 (Ville). https://arxiv.org/pdf/1808.03204v7
- Wasserman, Ramdas and Balakrishnan, *Universal Inference*, arXiv:1912.11436v4, null-likelihood upper bounds and sequential likelihood inference. https://arxiv.org/html/1912.11436v4
- Robbins, *A Remark on Stirling's Formula*, American Mathematical Monthly 62(1), 1955, pp.26–29. Primary article text: https://heuklyd.github.io/papers/pdf/Robbins-1955.pdf
- The geometric dual, sparse counterexamples and effective-resistance audit are proved in `../proofs_agent/SPARSE_INTERVAL_THEOREMS.md`; established conic duality underlies the construction.
