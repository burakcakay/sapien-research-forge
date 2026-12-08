# R002: Sequential count-to-log-channel confidence geometry

Date: 2026-12-08. Scope: finite Poisson observations, adaptive measurement, optional stopping, calibrated Gaussian-model exclusion. No human or other real-world measurements are used. R001 NEXT and checkpoint were read. First action was a count-selection counterexample; primary literature was checked after derivation.

## S0. Observation law and types

Let E be a fixed finite catalogue of possible directed channel entries. At round t choose edge e_t and exposure τ_t≥0 measurably from the past F_(t−1), then observe

\[
Y_t\mid\mathcal F_{t-1}\sim{\rm Poisson}(\tau_t C_{e_t}),\qquad C_e>0.
\]

Each rate is fixed throughout the experiment. Define N_e(t)=sum of counts on e and T_e(t)=sum of its exposures. Multiple simultaneous counts require the stated conditional product law or a justified sequential conditional likelihood. Arbitrary correlation, gain drift, unknown exposure errors, censoring or overdispersion do not satisfy this model automatically.

Rates and exposures are normalized to declared reference units. Physically, C has inverse-exposure units, T has exposure units, and CT is dimensionless. The Gamma rate parameter b below has exposure units. Changing units requires changing b consistently.

An exposure selected after seeing the current batch count is not predictable. In particular, treating a stopped count as conditionally Poisson given an outcome-dependent final exposure is generally wrong. A continuous-time process-likelihood extension can handle predictable at-risk processes, but is not implemented in the discrete code here. Multinomial transitions are a separate observation model.

## S1. REFUTED: Reusing fixed confidence intervals is sequentially valid

At true Poisson rate 1, reuse a fixed equal-tail 95% Garwood interval after every unit exposure. A deterministic exact recursion gives

\[
P(\text{some interval excludes 1 by exposure 10})
=0.107697708963649\ldots>0.05.
\]

The script does not estimate this from simulation. For each integer t it certifies the accepted count set by rational enclosures of Poisson tails. Every surviving count path has probability exp(−t) times a rational coefficient. It sums those coefficients exactly and encloses exp(t) by a positive Taylor series plus a rigorous geometric remainder.

There is also a selection counterexample at a single time. At exposure 1 the fixed 95% interval excludes rate 1 exactly when the count is at least 4, with probability

\[
p=1-\frac83e^{-1}=0.0189881568761538\ldots.
\]

Choosing any failed interval after observing 100 independent channels yields

\[
1-(1-p)^{100}=1-\left(\frac83e^{-1}\right)^{100}
=0.852963540453048\ldots.
\]

These are counterexamples to an inference rule, not measures of scientific progress. Longer floating recursions in the initial checkpoint suggest crossings of 0.284906 by exposure 100 and 0.456243 by exposure 1000; the exposure-10 result is the exact rational certificate.

For zero counts, a finite pseudocount-based log estimate is not a lower confidence bound. At rate 10^−9 and exposure 1, zero occurs with probability exp(−10^−9)≈0.999999999. Replacing its rate by 1/2 invents log-rate −0.6931 instead of the true −20.7233.

## S2. THEOREM: Joint Gamma–Poisson mixture martingale

Fix positive shape a_e and rate b_e before inference counts. Use the independent mixing law π(dU)=product Gamma(a_e,b_e)(dU_e). This is a statistical mixing distribution, not an assertion that the physical rates are random.

For a candidate vector C and a fixed alternative U, define

\[
R_t(U;C)=\prod_e e^{(C_e-U_e)T_e(t)}
\left(\frac{U_e}{C_e}\right)^{N_e(t)}.
\]

Under the true rate vector C, this is a nonnegative martingale with initial value 1, even when the edge and exposure choices are adaptive.

**Proof.** Only the selected edge changes in a round. Conditional on its prechosen τ and edge,

\[
\mathbb E_C\left[
e^{(C_e-U_e)\tau}(U_e/C_e)^{Y_t}\mid\mathcal F_{t-1}
\right]
=e^{(C_e-U_e)\tau}e^{\tau C_e(U_e/C_e-1)}=1.
\]

Integrating nonnegative martingales against a fixed probability measure preserves conditional expectations by Tonelli's theorem. Gamma integration gives

\[
\boxed{
M_t(C)=\prod_e
\frac{b_e^{a_e}\Gamma(a_e+N_e)}
{\Gamma(a_e)(b_e+T_e)^{a_e+N_e}}
e^{C_eT_e}C_e^{-N_e}.
}
\]

Thus M_t(C) is one **joint** martingale, not a collection of marginal tests combined without justification. The product form follows from the factorized mixing law and the actual conditional likelihood. It does not justify multiplying arbitrary dependent e-processes. □

If a_e or b_e are chosen from independent discovery data, condition on that discovery filtration and start the inference counts at zero. Retuning a mixing distribution using the same inference counts is not covered. Alternatively, a properly normalized predictive numerator can be chosen sequentially from past data; the simple Gamma sufficient-statistic formula need not then apply.

### Exact finite normalization check

The program enumerates 35,937 count paths for a three-round, two-edge policy that chooses the edge using the larger Gamma posterior mean and chooses exposure 1 or 2 using the parity of the preceding count. For counts at most 32 per round,

\[
\mathbb E_C[M_3(C)1_{\rm enumerated}]
=0.9999975553468978\ldots.
\]

This expectation is an exact rational number: multiplying each likelihood by the ratio cancels the candidate-rate factors. The omitted e-expectation is at most

\[
2\cdot3(2/3)^{33}=0.00000927128009039389\ldots.
\]

To prove the tail bound, couple each potential edge-round increment to exposure 2. Under the Gamma(1,1) mixture its count has geometric tail (2/3)^33. A union bound over two edges and three rounds applies even with the adaptive policy. The resulting exact interval contains 1. This checks an implementation with both adaptive edge selection and adaptive exposure; S2 is the general proof.

## S3. THEOREM: A simultaneous confidence set convex in log channels

Write L_e=log C_e and

\[
c_e=a_e\log b_e+\log\Gamma(a_e+N_e)-\log\Gamma(a_e)
-(a_e+N_e)\log(b_e+T_e).
\]

Then

\[
\Phi_t(L):=\log M_t(e^L)
=\sum_e[T_e e^{L_e}-N_eL_e+c_e].
\]

For any α in (0,1), the confidence sequence

\[
\boxed{\mathcal C_t=\{L:\Phi_t(L)<\log(1/\alpha)\}}
\]

contains the entire true log-rate vector at all times with probability at least 1−α. This strict convention matches the root certificate: a verified lower endpoint at least the threshold's verified upper endpoint proves emptiness of G∩C_t, including an exact equality case. Ville's inequality controls the event M_t≥1/α, so equality is covered. A closed region with ≤ also has coverage, but an equality lower bound alone would not prove that closed region empty.

**Proof.** At the true vector, Φ is log of S2's nonnegative martingale. Stop it at the first crossing of 1/α and a finite horizon; its expectation is at most 1. The crossing probability is therefore at most α. Increase the horizon. Each summand has second derivative T_e exp(L_e)≥0, proving convexity. □

There is no Bonferroni penalty in this joint region. This is not a universal power dominance claim: a high-dimensional mixture can pay substantial prediction regret, and focused fresh validation can be more efficient. The sets need not be nested; intersecting all past sets produces nested convex confidence sets with the same simultaneous guarantee.

An unobserved edge has N_e=T_e=0 and its whole term is exactly zero. Its log rate remains unconstrained by the likelihood. A zero-count observed edge has Φ_e=T_e exp(L_e)+c_e and allows L_e→−∞. No pseudocount or clipping is allowed.

### Marginal intervals

For one edge, solve log M_e(C_e)≤log(1/δ_e). If N=0 and T>0 the interval is

\[
0<C\le\frac{\log(1/\delta)+a\log(1+T/b)}{T}.
\]

The log lower endpoint is −∞. If T=0 the interval is all positive rates. With N>0 the endpoints are the two roots of a convex scalar function. Simultaneous marginal intervals need allocated δ_e with sum δ_e≤α; using δ_e=α separately and selecting later repeats S1's error.

## S4. Gaussian/gain intersection and composite evidence

Let G be the log-channel null specified by the R001 symmetry/PSD condition, any independently valid gain bounds, and any other declared restrictions. With unrestricted dimension and affine gain bounds,

\[
J\,{\rm skew}(L)\,J=0,\qquad
J\,{\rm sym}(L)\,J\succeq0,\qquad L_{ii}\le H_i
\]

are convex constraints. Thus G∩C_t is a convex feasibility problem in log-channel entries. Fixed-rank constraints are additional nonconvex constraints and are not silently imposed.

Define the composite process

\[
\mathcal E_t=\exp\{\inf_{L\in G}\Phi_t(L)\}
=\frac{Q_t(Y)}{\sup_{L\in G}P_L(Y)}.
\]

Under any true L* in G, E_t≤M_t(exp L*) pointwise. Consequently

\[
P_{L^*}(\exists t:\mathcal E_t\ge1/\alpha)\le\alpha.
\]

The composite process itself need not be a martingale. Its pointwise domination by the **same** valid martingale supplies the guarantee. Failure to reject does not establish a physical model.

**Numerical certification direction matters.** Rejection requires a verified **lower** bound on inf_G Φ above log(1/α). A feasible primal point gives an upper bound on that infimum and cannot certify rejection. An approximate solver status alone is not a negative certificate. Root's R002/core work supplies rationally enclosed dual lower bounds.

If calibration bounds have joint coverage at least 1−δ, the total exclusion error is at most α+δ by a union bound. Statistical independence is unnecessary for this addition, but the calibration bound itself must remain valid under its selection and reuse. Shared calibration variables should preferably remain explicit nuisance parameters in the joint region.

## S5. Postselection of a PSD witness

For v perpendicular to the all-ones vector, every Gaussian log channel obeys

\[
v^TLv=\sum_{ij}v_iv_jL_{ij}\ge0.
\]

A witness v may be selected after observing data **without an extra selection correction** if it defines a necessary relaxation H_v containing the original null G and the test uses the same full observed likelihood and globally fixed numerator Q_t:

\[
Q_t/\sup_{L\in H_v}P_L\le Q_t/P_{L^*}.
\]

This inequality holds pointwise for every chosen v, so selecting the strongest such relaxation still uses one dominating martingale. The statement does not cover selecting a new subset of edges, discarding other observed likelihood terms, or fitting a new numerator to the same data. Those change the dominating process and need a different justification.

### Connection to the root Fenchel certificate

For an observed scalar entry let f_e(ℓ)=T_e exp(ℓ)−N_eℓ+c_e. Its convex conjugate is

\[
f_e^*(W_e)=a_e'[\log(a_e'/T_e)-1]-c_e,
\qquad a_e'=N_e+W_e\ge0,
\]

with the continuous a'=0 limit and infinity outside the conjugate domain. For T=0,N=0, f is identically zero and its conjugate is finite only at W=0.

Fenchel's inequality gives Σ f_e(L_e)≥Σ W_eL_e−Σ f_e*(W_e). Suppose a valid PSD/linear witness implies Σ_observed W_eL_e + Σ_missing Z_ii L_ii≥0, with Z_ii≥0 and calibrated L_ii≤H_i. Then

\[
\boxed{\inf_G\Phi\ge-\sum_{\rm observed}f_e^*(W_e)-\sum_{\rm missing}Z_{ii}H_i.}
\]

This is the scalar statistical component of the root's matrix certificate. Domain checks, the witness identity, and outward bounds on every logarithm are required. All observed likelihood terms remain in the sum, including terms whose W_e equals zero. Omitting their generally negative −f_e*(0) contributions can produce invalid rejection.

## S6. Optional fresh-validation witness test

An efficient alternative is to use discovery counts only to choose v, edge support, exposure allocation and a positive alternative rate vector A. Then collect fresh validation counts under the same stationary conditional Poisson law. Conditional on discovery, define a necessary half-space

\[
H_w=\{L:\sum_e w_eL_e+c\ge0\}.
\]

The split likelihood ratio

\[
\mathcal E^{\rm split}
=\frac{P_A(Y_{\rm val})}{\sup_{L\in H_w}P_L(Y_{\rm val})}
\]

has expectation at most 1 under the model. Its sequential version is bounded by the validation likelihood-ratio martingale and is valid at stopping. The numerator and support must be fixed before validation, or be replaced by a properly predictable full numerator. Discovery observations cannot be counted again as validation.

### Scalar KKT solve

Ignoring rate-independent likelihood constants, maximize

\[
\ell(L)=\sum_e[N_eL_e-T_e e^{L_e}]
\]

over H_w. When the unconstrained maximum violates H_w, the regular interior solution has

\[
C_e(\eta)=(N_e+\eta w_e)/T_e,\quad\eta\ge0,
\]

where

\[
\sum_e w_e\log[(N_e+\eta w_e)/T_e]+c=0.
\]

The left side is increasing, with derivative Σ w_e²/(N_e+ηw_e). This reduces the necessary-half-space fit to a scalar root.

For **any** η≥0 with N_e+ηw_e≥0, a valid dual upper bound on the null log likelihood is

\[
U(\eta)=\sum_e\{(N_e+\eta w_e)\log[(N_e+\eta w_e)/T_e]
-(N_e+\eta w_e)\}+\eta c.
\]

Hence log P_A−U(η) is a lower bound on the log e-value. The implementation here reports floating fits as numerical results; root's outward-rational mechanism should be used for a definitive rejection certificate.

### Missing and zero-count terms

For missing entries with valid individual bounds [l_e,u_e], the largest missing contribution is Σ_{w>0}w_eu_e+Σ_{w<0}w_el_e. Use this as c to form a conservative necessary observed half-space. If it is +∞, this witness cannot reject. In particular, an unbounded missing off-diagonal term can absorb a putative violation.

A zero validation count with negative coefficient w_e permits L_e→−∞, which can satisfy the half-space at the saturated-likelihood limit. The test then cannot reject from that half-space; clipping the zero would manufacture evidence. The code returns this boundary status explicitly.

## S7. Reusable adaptive acquisition

Guarantee and power are separate. S2–S4 permit any edge/exposure choice based only on past data. A useful discovery policy can maximize a declared uncertainty or predicted certificate-gain score per exposure cost, then validate promising witnesses. It must retain all previously observed likelihood factors. The implementation records a 240-round adaptive trace using posterior variance for edge choice and cumulative-count parity for exposure. This is an execution trace, not a claim of optimal acquisition or improved exclusion cost.

The exact normalization test is more informative for correctness than a Monte Carlo false-positive percentage. Whether a particular acquisition policy improves certified exclusion at matched cost remains a separate benchmark obligation.

## S8. Files and evidence levels

- poisson_certificates.py: joint log-mixture, convex derivatives, zero-aware marginal roots, missing-term projection, scalar holdout fit and dual bound.
- exact_selection_counterexamples.py: exact optional-stopping and edge-selection counterexamples; adaptive joint-mixture normalization with exact omitted-mass bound.
- exact_selection_results.json: rational certificates.
- verify_statistics.py and statistics_verification.json: numerical API edge cases and source-relative verification.
- adaptive_trace.npz: actual simulated count/exposure/selection trace, seed 2026120802.
- first_counterexample.json: initial computation before literature lookup.

Theorems S2–S6 are conditional analytic results, not proof-assistant checked. Exact-rational outputs are VERIFIED implementation certificates. Numeric roots and optimizer results are explicitly numerical. No result is real-world EMPIRICAL evidence.

## S9. Primary literature and priority

The statistical mechanisms are established. The project-specific work is their explicit connection to Gaussian log-channel feasibility, gain calibration, sparse missing entries, and executable negative certificates. No global priority is claimed.

1. Howard, Ramdas, McAuliffe & Sekhon, Time-uniform Chernoff bounds via nonnegative supermartingales, Probability Surveys 17 (2020), 257–317. DOI https://doi.org/10.1214/18-PS321 . Opened version: https://arxiv.org/pdf/1808.03204v7 . Lemma 1 gives Ville's bound; §4.6 relates likelihood ratios to martingales.
2. Howard et al., Time-uniform, nonparametric, nonasymptotic confidence sequences, Annals of Statistics 49(2) (2021), 1055–1080. DOI https://doi.org/10.1214/20-AOS1991 . Opened current PDF https://arxiv.org/pdf/1810.08240 (v10, dated November 2026); §3.2 and Appendix A.3 discuss conjugate mixtures, including Gamma–Poisson. Our two-sided exact parametric likelihood mixture is derived above rather than equated to that paper's one-sided sub-Poisson boundary.
3. Wasserman, Ramdas & Balakrishnan, Universal Inference, PNAS 117(29) (2020), 16880–16890. DOI https://doi.org/10.1073/pnas.1922664117 . Opened version https://arxiv.org/pdf/1912.11436v4 . §§2,6,8 cover split/integrated likelihood confidence sets, upper bounds on null maximum likelihood, and sequential extension. This directly supports the established statistical lineage of S4–S6.
