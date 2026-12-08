# Independent statistical audit of R002/core

Date: 2026-12-08. Auditor branch: statistics_agent. This is a source/assumption audit, not a new benchmark and not human peer review or proof-assistant certification.

## Files examined

- core/certified_poisson.py
- core/run_certified_counts.py
- core/experiment_plan.json
- benchmark_agent/poisson_intervals.py, for the fixed-look comparison's error allocation

SHA-256 values and the exact error-budget arithmetic are recorded in INDEPENDENT_CORE_STATISTICAL_AUDIT.json.

## Outcome

**PASS for the stated main-certificate statistical guarantee. No material statistical flaw found in the inspected decision rule.** The guarantee is conditional on the recorded fixed-rate Poisson likelihood, predictable/fixed exposures, the fixed Gamma(1,1) predictive numerator, and externally valid gain premises. The source does not turn INCONCLUSIVE into feasibility or physical truth.

## Checked reasoning

1. **Common numerator.** The certified bound includes every observed off-diagonal likelihood term, including entries with zero witness weight. It is therefore a bound against one fixed joint predictive density, not a product of independently selected tests. The float64 scale search only proposes an exact rational witness; the final bound is recomputed using outward rational enclosures.

2. **Data-selected witnesses.** Centering on both sides and PSD of the symmetric witness part are checked in exact rational arithmetic. Arbitrarily optimizing the scale or comparing supported pairwise witnesses does not add a statistical multiplicity penalty when the same full observed likelihood and numerator remain in use. Each valid null-family bound is pointwise bounded by the same true-vector martingale.

3. **Missing and zero cells.** A missing off-diagonal entry must have zero witness coefficient. A diagonal with nonzero weight needs a finite external upper bound. Observed zero counts are retained. The conjugate-domain condition N+W≥0 is rechecked exactly, and invalid candidates cannot reject. No log clipping or pseudocount is used.

4. **Correct certification direction.** The routine encloses a lower bound on the infimum of log(Q/P) over the model family. It rejects only when the lower endpoint is at least the upper endpoint of log(1/α). This is the right direction; a primal feasible estimate would not suffice.

5. **Strict confidence-region boundary.** Let B=log(1/α) and C_t={L:Φ_t(L)<B}. If the exact lower bound has lower endpoint b_lo and the threshold interval has upper endpoint B_hi, then b_lo≥B_hi implies every null L has Φ_t(L)≥b_lo≥B_hi≥B. Thus G∩C_t is empty. The false-exclusion event is contained in {sup_t M_t(C_true)≥1/α}, controlled by Ville's inequality at level α, including equality. The statistics note was updated to use this strict convention. A closed ≤ region also covers the truth, but at exact equality would require a stronger emptiness argument.

6. **Four-stream family budget.** Four main inference streams each use α_s=1/80. A union bound gives 4/80=1/20 across these four streams, without requiring independence between streams. Three repeated looks in one stream need no additional split for the joint anytime operator.

7. **Calibration alternatives on the same counts.** H=0 and H=3/16 define different model families. A false rejection can only concern a family containing the true parameter. Every such family-specific e-bound is dominated by the same true-vector martingale, even if several calibrations are compared on the same counts. Therefore the main operator needs no extra within-stream multiplicity split for these comparisons. Selecting a calibration that excludes the truth does not make rejection of that different family a type-I error; it also does not establish that the calibration is physically correct. Gain bounds remain external premises.

8. **Fixed-look baseline.** The Garwood function allocates its supplied error over observed cells. The runner supplies α_s/3 for each of three predetermined looks, giving a valid theoretical union bound of α_s for that baseline alone. Its quantiles and negative scores are explicitly float64 candidates, not outward-certified main rejections.

9. **Plan wording.** The plan states that it was frozen before this scripted run and followed a separately disclosed exploratory calculation. It does not mislabel that sequence as external preregistration. The family guarantee covers the four declared main inference streams under their model; it is not a claim of familywise control over every exploratory calculation ever performed during development.

## Scope conditions to preserve in integration

- The 1/20 family statement belongs to the four **main certificate** streams. If a new decision rule rejects when either the main operator OR the separate Garwood baseline rejects, an additional error-allocation argument is needed. The current source avoids this by reporting baseline results as comparison candidates.
- The conditional Poisson/static-rate/predictable-exposure law is required. Adaptive acquisition does not excuse misspecified observation laws, drift, unknown exposures or shared count dependence.
- Random external calibration needs its own simultaneous coverage guarantee. With calibration failure probability δ, a conservative combined guarantee is α+δ, unless calibration is incorporated into a joint likelihood confidence model.
- The source exposes a sound one-sided certificate. An inconclusive result, even under relaxed calibration, is not a constructive feasibility proof.
- Inspecting rational arithmetic implementation and its statistical interpretation does not certify physical ontology or subjective continuity.

No new simulations or performance benchmarks were run for this audit. No files outside statistics_agent were changed.
