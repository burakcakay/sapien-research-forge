# R002 finite-count benchmark

Read [FINITE_COUNT_BENCHMARK.md](FINITE_COUNT_BENCHMARK.md) for the mathematical
confidence guarantee, exact API and raw-file schema, design, representative
results, limits, and primary-source audit.

Reproduce the saved synthetic benchmark from this directory:

```bash
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python count_benchmark.py
python audit_intervals.py
```

`count_raw_data.npz` contains all 192 predeclared count matrices, masks, known
exposures, true channels, log confidence endpoints, and external calibration
bounds. `count_results.json` and `.csv` preserve every outcome. Seed: 2026120802.

## Scientific and multiplicity limits

- Counts are synthetic marginal Poisson observations with fixed design and
  known exposures. No physical or human data are present.
- The total error budget .05 is allocated across every one of the 192 datasets
  and its observed cells. The union-bound guarantee needs no cross-cell or
  cross-dataset independence. Optional stopping is not covered.
- Observed zero counts retain log lower bound −infinity. Missing observations
  remain unconstrained. There are no pseudocounts or clipped logarithms.
- Self-gain calibration bounds are external premises, not estimates derived
  from the same counts. Random calibration requires its own error allocation.
- Box witnesses are incomplete: **INCONCLUSIVE is not acceptance**. Triangle
  checks do not exhaust all cycles on arbitrary sparse graphs; rank-one PSD
  directions do not exhaust higher-rank separation certificates.
- The interval coverage theorem is exact under its assumptions; SciPy endpoints
  and numerical margins use float64 and are not formally outward-rounded.
- Naive negative MDS eigenvalues and inflated numerical ranks do not establish
  model violations or physical dimensions.

`R001_PUBLIC_SYNC_RECEIPT.json` separately records the authorized publication of
the earlier R001 snapshot and its lossless split transport. That publication
does not include this R002 research directory.
