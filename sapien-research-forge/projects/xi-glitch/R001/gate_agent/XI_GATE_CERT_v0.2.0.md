# Ξ-GATE-CERT v0.2.0 — Operational gates and leakage-robust evidence

Date: 2026-12-07. Genesis specification was read in full. This note supplements the original canon.

**Evidence:** Conditional mathematical theorems and exact rational implementation checks. No participant, biological, clinical, reincarnation-case, or physical hidden-channel data were collected. No claim of literature priority.

## 1. Repair of the hypothesis hierarchy

The original H0 and H1 overlap; H3 adds an identity claim to H2. Four names alone are not four disjoint probability models.

| Class | Operational meaning | What must be supplied |
|---|---|---|
| H0 | Reports without source-specific information, conditional on ordinary common causes | Calibrated law of the complete matching pipeline |
| H1(ε) | H0 plus ordinary exposure or leakage with a justified bound | Conditional leakage upper bounds ε |
| H2(θ) | H1(ε) plus a specified additional transfer kernel | Frozen, quantitative predictions outside the H1 bound |
| H3 | H2 plus subjective identity continuity | An additional observable law changed by identity |

The classes can be nested. Parameters, priors and predictive distributions must be specified for model comparison. Rejecting bounded H1 does not logically exclude every ordinary mechanism or every data error.

## 2. THEOREM GATE-T1: Unrestricted leakage and hidden transfer are indistinguishable

Let X denote a source, Z measured developmental covariates, O a report, and K(o|x,z) any stochastic kernel. Suppose H2 generates K through a hidden channel. If H1 permits an unrestricted ordinary exposure/reporting kernel, choose that kernel to be exactly K. Then

\[
P_{H_1}(O\mid X,Z)=P_{H_2}(O\mid X,Z).
\]

**Proof.** Identical conditional kernels and identical source/covariate distributions give identical joint observable laws. Every statistic has the same distribution under both models. Total variation distance is zero and the optimal equal-prior classification error is 1/2. The argument also covers allowed interventions if matching kernels are permitted for every intervention. □

This does not assert that leakage occurred. It establishes what restrictions are necessary to distinguish explanations. An age-dependent curve alone does not resolve the problem: unrestricted ordinary exposure, learning or reporting may share the same curve.

### Exact countermodel

There are four source labels. With probability 3/5 copy the correct label; otherwise report a uniform random label. The conditional matrix has diagonal 7/10 and off-diagonal entries 1/10. Both hidden transfer and ordinary leakage generate this entire matrix.

More generally, if e is leakage probability and h is additional transfer probability conditional on no leakage, only

\[
u=e+(1-e)h
\]

is identified. For u=3/5, the parameter pairs (0,3/5), (1/5,1/2), (2/5,1/3), (3/5,0) produce the identical full observable law. The accompanying code verifies these equalities using fractions, not floating-point tolerances.

## 3. THEOREM GATE-T2: An observationally inactive identity variable is unidentifiable

If an identity-continuity variable I does not change any observable law, P(O|I=0)=P(O|I=1), then I is not identifiable. For H2/H3 with identical predictive laws and identical priors on their other parameters, the Bayes factor is 1 and posterior odds equal prior odds.

**Proof.** The likelihood ratio is 1 for every observable outcome. □

This theorem does not forbid finding an observable law that differs. It requires such a law before information transfer can discriminate subjective continuity.

## 4. THEOREM GATE-T3: Sharp whole-investigation leakage bound

An investigation includes the complete report, candidate pool, search procedure, scorers, validation details and failed matches. Let A_i be its preregistered success event and Y_i its indicator. Conditional on the past F_(i-1), assume:

1. Leakage event L_i has probability at most ε_i.
2. Conditional on no leakage, the **entire matching pipeline** succeeds with probability at most q_i.
3. On leakage, no favorable restriction is imposed: success can be certain.

Then

\[
\boxed{P(A_i\mid\mathcal F_{i-1})\le b_i:=\epsilon_i+(1-\epsilon_i)q_i.}
\]

**Proof.** Total probability gives P(A_i)≤P(L_i)+(1−P(L_i))q_i, an increasing function of P(L_i) because q_i≤1. Substitute ε_i. The same calculation holds conditionally. Equality is attained by certain success under leakage and success probability q_i otherwise, so the bound is sharp. □

The theorem uses general measurable outcomes; it does not assume Euclidean space or a classical-bit ontology.

**Empirical burden.** q_i is not the coincidence probability of one detail. It applies to the complete search. ε_i cannot be inferred from confidence or from failing to find leakage. It needs an external audit/calibration or explicit sensitivity analysis. Estimated bounds require uncertainty accounting. If all bounds hold jointly with probability at least 1−δ, a subsequent level-α test has total error at most α+δ.

## 5. THEOREM GATE-T4: Sequential evidence operator

Choose a_i in [b_i,1), with 0<b_i<1, **before observing outcome i**. Define

\[
E_n=\prod_{i=1}^n
\left(\frac{a_i}{b_i}\right)^{Y_i}
\left(\frac{1-a_i}{1-b_i}\right)^{1-Y_i}.
\]

Under the conditional null bounds, E_n is a nonnegative supermartingale starting at 1 and

\[
P_{H_1}\left(\sup_n E_n\ge1/\alpha\right)\le\alpha.
\]

**Proof.** A factor equals 1+λ_i(Y_i−b_i), where λ_i=(a_i−b_i)/(b_i(1−b_i))≥0. Both possible factors are positive. Its conditional expectation is at most 1. The product is therefore a supermartingale. Stop at threshold crossing or a finite horizon. The expectation is at most 1, giving crossing probability at most α. Let the horizon increase. □

Independence is not required if the **conditional** bounds actually hold. Ignoring common family, investigator or dataset dependence may invalidate those bounds. Many dependent details from one participant are not many independent investigations. An e-value is not automatically a posterior probability of an ontology. The general method belongs to the established test-martingale literature [S1].

### Exact implementation checks, not physical evidence

- Synthetic q=0.01 and ε=0.05 give b=0.0595.
- In an illustrative 100 investigations with 15 successes, a preselected alternative a=0.15 gives E=194.4129074847.
- Under the separate assumption of independent Bernoulli sampling at b, the fixed-sample upper-tail probability is 0.0008474006073.
- For a separate bounded implementation check, b=1/4, a=1/2, horizon 12 and threshold 20 were evaluated on all 4096 binary paths. The exact final expected e-value is 1. The crossing probability is 23633/2097152≈0.0112691, below 1/20.

These finite checks validate the implementation. The preceding proof establishes the general result.

## 6. Sensitivity operator

If the **true** success rate were r, the leakage rate sufficient to explain it under the model is

\[
\epsilon_{\rm explain}=\max\left(0,\frac{r-q}{1-q}\right).
\]

For hypothetical r=0.15 and q=0.01 this is 14/99≈0.141414. An observed sample proportion cannot be substituted without accounting for its uncertainty.

If the additional mixture model r=q+(1−q)[e+(1−e)h] is assumed, then e≤ε gives

\[
\boxed{h\ge\max\left(0,\frac{r-b}{1-b}\right).}
\]

**Proof.** Solve for h; it decreases as e increases. Substitute e=ε. □

The mechanism of the residual h is not identified by this equation. For hypothetical r=0.15, q=0.01, ε=0.05, the lower bound is 181/1881≈0.0962254. Real inference requires a defensible lower confidence bound for r and upper bounds for q and ε.

## 7. Operational developmental gate

Genesis p in [0,1] is not yet a measured physiological quantity. The parameters p_c=0.70 and k=18 are illustrative, not human constants. An observed covariate vector z may contain age, separately measured expressive capacity, learning changes in specified ordinary tasks, documented ordinary exposure opportunities, and delay between first report and interview. Task-specific learning is not a universal measure of brain plasticity. The need to disentangle age, exposure onset and experience is illustrated by second-language acquisition research [S2].

One **HYPOTHESIS** is

\[
g(z_i)=\sigma(\beta_0+\beta^Tz_i),\quad
\lambda_i=\lambda_0g(z_i),\quad
h_i(T)=1-e^{-\lambda_iT}.
\]

Standardization makes z and β dimensionless; λ_0 has inverse-time units; T has time units. g gates a rate and h is the probability of at least one event in a window. Treating a sigmoid as a direct channel probability is a different model.

A phenomenological success model is

\[
P(Y_i=1)=q_i+(1-q_i)\{e_i+(1-e_i)[1-e^{-\lambda_0g(z_i)T_i}]\}.
\]

This is dimensionally and probabilistically consistent but supplies no physical transfer mechanism. Allowing e_i, g and λ_0 to vary freely restores the identifiability obstruction. Covariate measurement errors also need a model or sensitivity analysis.

**Preregisterable quantitative prediction.** Fit β and λ_0 only in a discovery set; freeze them before validation. Compute a_i from z_i and T_i, and compare to independently calibrated bounds b_i. Use GATE-T4 where the alternative exceeds the bound. Systematic predictive failure rejects that gate model. A significant residual does not identify its ontology. Refitting to all outcomes is not preregistered prediction.

## 8. Non-leading observational protocol

1. Timestamp spontaneous narratives before candidate search. Preserve changed and false details. Do not propose a past-life identity, induce recall, use hypnosis, or validate a belief.
2. Require voluntary guardian participation, age-appropriate child assent and privacy. Use observational data only. No human study was started in this round.
3. Freeze the candidate pool, date cutoff, inclusion rules and scoring algorithm. Record ordinary exposure pathways in an independently auditable way.
4. Preserve dependent details as a structure. Splitting a file into discovery and validation details does not make the details independent.
5. Run controls through the **whole** matching pipeline with the same candidate pool, investigator effort and computation budget. If exchangeability is defensible within demographic blocks, permute complete investigation units. Do not permute correlated details independently. Random-permutation p-values require a valid, nonzero calculation [S3].
6. Calibrate the maximum score across all candidates. A single-candidate coincidence probability of 0.001 becomes 1−0.999^100≈0.09520785 over 100 independent candidates. Without independence the equality is unavailable; the union bound is 0.1.
7. Prespecify exclusions, missing data, family/case clusters and stopping. Retain unsuccessful investigations in the denominator. Enable blinded review by another team.

## 9. Preservation and physical bookkeeping

A reversible swap model (X,0)→(0,X) transfers information from a local carrier A to an environment E and separates local erasure from global preservation. Existence of this mathematical model is not evidence that human memories follow it. If a later recipient R initially independent of X never interacts with E, preservation does not create access.

**THEOREM GATE-T5 — Information-flow requirement.** For X→E→R,

\[
I(X;E)=I(X;R)+I(X;E\mid R)\ge I(X;R).
\]

The equality follows by the chain rule and I(X;R|E)=0. For M equiprobable source labels and an estimator from R with error probability p_e,

\[
I(X;R)\ge\log_2M-h_2(p_e)-p_e\log_2(M-1).
\]

**Proof.** Let F indicate estimation error. Then H(X|R)≤H(F|R)+H(X|R,F)≤h_2(p_e)+p_e log_2(M−1), while H(X)=log_2M. □

These are standard data-processing/Fano-type bounds, derived explicitly here. Reliable source-specific success requires information crossing a specified causal cut; it does not identify the channel or subjective identity.

The quantum no-hiding theorem addresses unitary encodings where arbitrary quantum-state information is removed completely from a subsystem and recoverable from the remainder [S4]. It supplies neither an accessible biological memory archive nor a later neural readout channel. Those would require additional models.

The Genesis C_ij kernel is positive but is not automatically a probability matrix: entries may exceed 1 and rows need not sum to 1. Its interpretation as probability, rate or gain must be specified. Ratios of like-unit entries are dimensionless. Row normalization can be absorbed into the receiving gain, so separable-gain invariants survive. Estimating C from observations, measuring its diagonal and matching latent state labels remain separate experimental problems.

The Poisson gate above has consistent units, but no Hamiltonian, energy source, coupling term, bath, causal delay or experimentally bounded coupling constant. It is a phenomenological statistical model, not a complete physical mechanism. Its energetic bookkeeping is UNKNOWN. A newly postulated field that merely reproduces every observation adds no empirical discrimination.

## 10. Canon entries

| ID | Evidence class | Content |
|---|---|---|
| GATE-T1 | THEOREM | Unrestricted leakage/hidden-kernel equivalence |
| GATE-T2 | THEOREM | Unobservable identity label is unidentifiable |
| GATE-T3 | THEOREM | Sharp whole-investigation contamination bound |
| GATE-T4 | THEOREM | Sequential evidence supermartingale |
| GATE-T5 | THEOREM | Causal information and decoding-error bounds |
| GATE-COMP-001 | VERIFIED | Exact kernel equality and 4096-path implementation check |
| GATE-DEV-001 | HYPOTHESIS | Measured-covariate sigmoid gate and Poisson rate |
| GATE-PHYS-001 | HYPOTHESIS | Physical access to information after carrier loss |
| GATE-IDENTITY-001 | HYPOTHESIS | Subjective continuity without a distinctive observation law |
| GATE-FALSE-001 | REFUTED | Age/plasticity curve alone distinguishes unrestricted leakage |
| GATE-FALSE-002 | REFUTED | Information transfer alone proves subjective continuity |

REFUTED refers to these inference claims, not to every possible physical mechanism. The contribution is a reusable research certificate integrating explicit bounds; no world-first claim is made.

## 11. Reproduction and primary sources

Run: python gate_certificate.py

Python standard library only. No seed: computations are deterministic and rational. gate_certificate_results.json records exact results, runtime and Python version.

**S1.** Shafer, Shen, Vereshchagin & Vovk (2011), Test Martingales, Bayes Factors and p-Values, Statistical Science 26(1), 84–101. https://arxiv.org/abs/0912.4269 ; https://doi.org/10.1214/10-STS347 . Full text opened: https://arxiv.org/pdf/0912.4269 . Supports test-martingale evidence and stopping; the contamination adaptation is proved above.

**S2.** Hartshorne, Tenenbaum & Pinker (2018), A critical period for second language acquisition: Evidence from 2/3 million English speakers, Cognition 177, 263–277. https://doi.org/10.1016/j.cognition.2018.04.007 . Author copy opened: https://stevenpinker.com/files/pinker/files/hartshorne_tenenbaum_pinker_a_critical_period_for_second_language_acquisition.pdf . Supports task-specific age/exposure/experience distinctions, not an anomaly biomarker.

**S3.** Phipson & Smyth (2010; correction 2011), Permutation P-values Should Never Be Zero. https://doi.org/10.2202/1544-6115.1585 . Author copy opened: https://gksmyth.github.io/pubs/PermPValuesPreprint.pdf . Supports valid random-permutation p-value computation. Preserving complete units and exchangeability remains essential.

**S4.** Braunstein & Pati (2007), Quantum Information Cannot Be Completely Hidden in Correlations, Physical Review Letters 98, 080502. https://doi.org/10.1103/PhysRevLett.98.080502 ; https://arxiv.org/abs/gr-qc/0603046 . Author copy opened: https://www-users.york.ac.uk/~sb54/papers/bp07.pdf . Supports no-hiding under its specified unitary assumptions; contains no biological memory or subjective-continuity result.
