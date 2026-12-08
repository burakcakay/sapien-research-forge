# R002 — Calibrated uncertainty from sparse counts

## Highest-value unresolved problem

Given finite count observations and independent calibration constraints, produce
a confidence set of observable channel equivalence classes and feasible latent
geometries, with a valid probability of excluding the true model. Do not begin
by choosing a visually attractive embedding or silently fixing its dimension.

The new operator should return (i) excluded model certificates, (ii) remaining
gauge/dimension ambiguity, and (iii) the next measurement that reduces the
ambiguity under a declared cost model.

## Constructive sequence

1. Specify Poisson counts with known exposures, or multinomial transitions with
   known normalization. Keep these observation models separate. Include zeros;
   do not log-clip them as if measured positive intensities.
2. Derive simultaneous count-to-intensity confidence regions, including shared
   calibrations. Reuse full-model, maximal-diagonal and sparse-cycle operators
   only where their input assumptions are actually established.
3. Build an exact small-case feasibility oracle and an independently verified
   convex relaxation for unbounded dimension. A negative certificate must be
   valid for every allowed calibration/noise realization.
4. For fixed dimension, treat rank constraints explicitly and distinguish
   certified rejection, certified feasibility and unresolved solver status.
5. Red-team against missing diagonals, drifting gains, non-Gaussian channels,
   unmeasured states, shared noise and wrong dimension priors. Preserve failures.
6. Compare with likelihood-based estimation and standard EDM completion, using
   matched information and separately labelled oracle baselines.
7. Select an independently calibratable physical sensor/channel dataset only
   after matching its actual observation law. A public source citation alone
   is not an experimental dataset. Do not repurpose human narratives as C.

## Concrete falsification targets

- A bounded-gain exact certificate must remain sound under a declared finite
  uncertainty envelope; otherwise report a counterexample.
- A sequential channel test must retain its error guarantee under every allowed
  dependence in its conditional null model.
- A rank or physical-geometry claim must survive an explicitly constructed
  observationally equivalent higher-dimensional alternative, or be qualified.
- An acquisition policy must demonstrate improved certified exclusion or reduced
  confidence-set size at matched measurement cost, not merely lower training fit.

## Resume procedure

Read the current canon, CLAIMS.json and CHECKPOINT.json; run archive verification;
then examine the last RUN_SUMMARY. Continue from verified results and record a new
round directory/version. Preserve the Genesis source and all refuted inference
claims. No background schedule is implied by this handoff.
