# R003 final integration audit

Date: 2026-12-08. Read-only review of CANON_R003_AMENDMENTS.md, operators.py and run_all.py, supplemented by inspection of the exact-loop fixture and the existing RUN_SUMMARY. No additional benchmark was run. No R002 file or file outside statistics_agent was modified.

**Outcome:** PASS. No mathematical/statistical implementation bug found in the inspected operators or runner. The explicit-scope clarification has been added near §32 and verified as resolved before sealing.

## Verified distinctions

- The amendment claims compactness for closed model sublevels F≤b and explicitly states that strict F<b regions need not be compact.
- Observed support E and positive-count support E_+ are distinct. The diagnostic requires E_+ to be strongly connected for the sufficient count-attainment/uniqueness condition.
- Every gain upper bound must be finite for the declared sufficient regime. Missing bounds produce an inconclusive structural classification, not a false impossibility claim.
- Unique observed-log MLE is separated from unobserved-channel, coordinate, rank and ontology uniqueness. The exact two-triangle witness supports that distinction.
- Real dual attainment is justified by the specific gradient/variational/Fenchel construction; fixed-ray search, rational representation of an equality optimizer, and fixed-precision completeness are not claimed.
- Exact count fixtures are labelled constructed, with no RNG or empirical observations. A fixture's rejection is not described as power, coverage estimation or physical evidence.
- The runner defaults to an isolated reproduction directory, keeps R002 as a copied/read-only reference, disables bytecode writes in subprocesses, records each exit code, and stops on failure. The existing summary reports five successful scripts; this audit did not rerun them.
- The structural classifier diagnoses sufficient premises only. It does not test the Poisson law, the truth of calibration, latent feasibility or physical ontology.

## Scope clarification — RESOLVED

The amendment now explicitly states near §32 that §§33–36 use unrestricted ambient dimension/rank, separable gains restricted only by h≤H, off-diagonal observations and external self-log upper bounds. It explicitly excludes automatic extension to diagonal likelihoods, fixed low rank and linked gains. This matches the full theorem note and operators.py. The clarification is resolved.

The proven, implemented and amended scope now explicitly agrees. No new experiment was performed.

## Remaining limits

This is independent AI source review, not proof-assistant verification or human peer review. The Poisson/static-rate/predictable-design and valid-calibration premises remain assumptions. A sufficient graph condition failing remains inconclusive.
