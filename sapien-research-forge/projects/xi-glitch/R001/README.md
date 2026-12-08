# Ξ-GLITCH ∞ — R001 / v0.2.0

**Ontological information and inverse geometry.** Research direction and genesis
specification: **Burak**. Derivations, implementations and independent cross-checks:
AI research collaborators. Date: 2026-12-07.

The first research round establishes conditional reconstruction and impossibility
results for gain-confounded channels. **No biological anomaly, new physical
substrate, reincarnation, or subjective-continuity claim is empirically verified.**
Scientific priority is not asserted. Several mechanisms have classical precedents.

## Start here

- [Complete current canon](XI_GLITCH_CANON_v0.2.0.md): all Genesis sections retained,
  followed by explicit R001 amendments.
- [Original supplied canon](source/XI_GLITCH_GENESIS_CANON_v0.1.0.md): unchanged.
- [Claim registry](CLAIMS.json): assumptions, evidence, counterexamples, limits,
  and separate repository review status.
- [Checkpoint](CHECKPOINT.json) and [next research target](NEXT.md).

## What was established

1. Full positive channel membership is equivalent to symmetry and PSD of
   `J log(C) J`. Distance PSD alone misses directed-cycle violations.
2. Missing diagonals yield exactly `K -> K + J diag(u) J` ambiguity. With no
   dimension/gain constraints, every cycle-consistent complete offdiagonal
   table has a Gaussian Euclidean realization in dimension at most n−2.
3. Known-dimension reconstruction works from three disjoint affine simplexes
   without self measurements, or from d+1 calibrated anchor diagonals and
   reciprocal anchor spokes. These are sufficient designs, not sharp minima.
4. Without an ambient dimension bound, calibrated anchors recover a projection
   and reduce the remaining uncertainty to a residual Gram completion.
5. Independently bounded log gain products permit a sharp maximal-diagonal
   PSD feasibility certificate, even without choosing a hidden dimension.
6. Sparse bipartite cycle contrasts form a maximal observable quotient under
   row/column gain changes. They expose measurement supports with no constraints.
7. Explicit noise bounds, an oracle rank-d PSD baseline, alternative-channel
   countermodels, and a leakage-aware sequential evidence operator are provided.

## Proof and implementation map

| Topic | Proof | Code |
|---|---|---|
| Full model, noise, alternative channel | benchmark_agent/BENCHMARK_AND_PROOFS.md | benchmark_agent/reproduce.py |
| Missing diagonals, simplex/anchor recovery, finite gain bounds | proofs_agent/IDENTIFIABILITY_PROOFS.md | proofs_agent/exact_proofs.py |
| Sparse quotient, controlled scales, anchor noise | core/THEOREMS.md | core/operators.py |
| Sparse 4,096-node reconstruction | core/THEOREMS.md | core/anchor_benchmark.py |
| Bounded gain certificate | proof note T7 | core/gain_bounds.py |
| Standard oracle-rank denoising | benchmark_agent/RANK_D_BASELINE.md | benchmark_agent/rankd_baseline.py |
| Independent core audit | benchmark_agent/ROOT_AUDIT.md | benchmark_agent/audit_root.py |
| Leakage, developmental gate, physical inference limits | gate_agent/XI_GATE_CERT_v0.2.0.md | gate_agent/gate_certificate.py |

## Reproduce

Python 3.12 was used. Dependencies are pinned in `requirements.txt`; no GPU,
network service, external dataset, secret, or participant data are needed.

```bash
python verify_archive.py
python run_all.py
python plot_results.py
```

Run in a disposable copy if retaining the exact archived output bytes matters:
the scripts overwrite derived JSON/CSV/NPZ files and runtime fields may change.
Seeds and mathematical inputs are recorded. The expected checks are the
statements/invariants in the scripts, not identical timing or zip timestamps.
`verification/RUN_SUMMARY.json` records every subprocess and exit code.

THEOREM means a supplied analytic argument under explicit assumptions.
VERIFIED means actual executable checks. Neither is a formal theorem-prover
certificate, human peer review, nor an automatic repository proof promotion.
The corresponding review field is `ANALYTIC_PROOF_CANDIDATE` or `NUMERICAL`.

## Data and figures

All arrays, seeds and failures are included. The initial independent benchmark
contains 7 clean configurations and 216 noisy matrices; the larger anchor
experiment stores only its actual sparse observations. Badly conditioned anchors,
missing-diagonal alternatives and gain drift are preserved as failure modes.
No aggregate toy-test success percentage is used as a scientific result.

[Research figure](figures/research_limits.png) contrasts ordinary noisy dimension
inflation and a global feasibility certificate that pairwise checks miss.

## Boundaries and continuation

The original numerical run cannot be exactly reproduced without its missing
seed, source and raw measurements. Independent replication does not retroactively
verify those particular numbers. `O -> estimated C` remains an experimental
inference problem. No practical intervention for changing a hypothetical access
channel has been established. See `NEXT.md` for the finite-noise, sparse-count
inference target that follows from this round.

The full original request is in `GOAL.md`. This branch is a reviewable research
checkpoint; GitHub presence is not peer review or DOI release.
