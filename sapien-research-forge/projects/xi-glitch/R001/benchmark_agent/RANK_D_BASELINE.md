# Known-dimension spectral baseline

This follow-up reads the unchanged original `raw_data.npz` and evaluates all
216 saved noise realizations. It does not generate replacement favorable seeds.

For each noisy Gram matrix K̃, retain its largest d nonnegative eigenvalues
and eigenvectors, giving K̂_d. This is the standard best rank-at-most-d PSD
approximation in **Gram Frobenius norm**. It is not asserted to minimize
squared-distance RMSE. Distances are reconstructed from
D̂²_ij=K̂_ii+K̂_jj−2K̂_ij.

The true simulated dimension d is supplied to this baseline as an **oracle
prior**. The unprojected invariant operator uses no such dimension prior.
These comparisons show the benefit available from a correct low-dimensional
constraint; they do not claim novel algorithmic superiority or establish d from
data. Dimension selection, model mismatch, and physical validation remain
separate problems.

| n / d | Log-noise σ | Mean invariant D² RMSE | Mean rank-d PSD D² RMSE |
|---|---:|---:|---:|
| 8 / 3 | .002 | .00377211 | .00289329 |
| 8 / 3 | .02 | .03875613 | .03103826 |
| 8 / 3 | .2 | .36223811 | .31446690 |
| 32 / 3 | .002 | .00393594 | .00166762 |
| 32 / 3 | .02 | .03905852 | .01632963 |
| 32 / 3 | .2 | .38348954 | .17602641 |
| 128 / 8 | .002 | .00398660 | .00138332 |
| 128 / 8 | .02 | .04003136 | .01388724 |
| 128 / 8 | .2 | .39565969 | .15781428 |

Each row averages the original 24 replicates. Full per-replicate comparisons,
paired differences and their standard errors are in
`rankd_baseline_results.csv` and `rankd_baseline_results.json`. The projected
coordinates are in `rankd_baseline_coordinates.npz`. All calculations are
reproducible by running `OPENBLAS_NUM_THREADS=1 python rankd_baseline.py`.

For the n=128,d=8,σ=.02 setting, mean paired RMSE improvement is .02614412,
with replicate standard error .00026425. This uncertainty describes the saved
synthetic model, not biological variability or a confidence in hidden ontology.
