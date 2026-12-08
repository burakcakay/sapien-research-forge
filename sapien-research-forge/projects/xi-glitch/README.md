# Ξ-GLITCH research archive

## Current checkpoint: R003 / v0.4.0

[R003](R003/README.md) adds the complete [v0.4.0 canon](R003/XI_GLITCH_CANON_v0.4.0.md),
strong-connectivity conditions for closed observed-channel families, explicit
compactness bounds, rational strict-separator existence, and attained/unique
observed count fits with an exact gradient dual. A lower-only feasibility
operator returns a negative cycle or a rank-zero model. A unique observed fit
is explicitly shown to permit distinct hidden geometries.

The sealed R003 snapshot has 35 payload files and five successful exact
computation/diagnostic/plot scripts. All inputs are constructed fixtures;
no empirical physical findings or global novelty claim is made. The portable
`exports/XI_GLITCH_R003_v0.4.0_bundle.zip` includes both R002 and R003, because
the new optimum audit reads the unchanged R002 rational verifier.

```bash
python sapien-research-forge/projects/xi-glitch/R003/verify_archive.py
python sapien-research-forge/projects/xi-glitch/R003/run_all.py --output-root /tmp/xi-glitch-r003-reproduction
```

See [CURRENT_CHECKPOINT.json](CURRENT_CHECKPOINT.json) for manifest hashes and
the next unresolved full-dual search target. The draft PR remains
https://github.com/burakcakay/sapien-research-forge/pull/28 .

## Preserved checkpoint: R002 / v0.3.0

The previous research package is [R002](R002/README.md), with the complete
[v0.3.0 canon](R002/XI_GLITCH_CANON_v0.3.0.md). It adds an exact sparse
calibration/uncertainty frontier, weak-infeasibility counterexamples and a
certified sequential Poisson count-to-geometry exclusion operator.

The R002 snapshot has 62 hashed payload files and eight successfully executed
computation/audit/plot scripts. Its observations are synthetic. The independent
arithmetic and statistical reviews, assumptions, corrected implementation bug
and preserved failures are in the package. See
[CURRENT_CHECKPOINT.json](CURRENT_CHECKPOINT.json) for the sealed manifest hash
and continuation target. A downloadable review snapshot is provided under
`exports/`; it is not a scientific release or a claim of empirical discovery.

Verify R002 before reproducing it in an isolated directory:

```bash
python sapien-research-forge/projects/xi-glitch/R002/verify_archive.py
python sapien-research-forge/projects/xi-glitch/R002/run_all.py --output-dir /tmp/xi-glitch-r002-reproduction
```

The public review draft is https://github.com/burakcakay/sapien-research-forge/pull/28 .
Neither this snapshot nor its draft publication authorizes automatic merging
or promotes conditional proofs to physical findings.

## Preserved checkpoint: R001 / v0.2.0

The R001 research snapshot contains the v0.2.0 canon, conditional mathematical
results, source code, synthetic raw data, negative controls, and verification
records. Its scientific limits and evidence levels are documented in
[R001/README.md](R001/README.md) and the
[canon](R001/XI_GLITCH_CANON_v0.2.0.md).

## Restore the complete R001 payload and verify it

One 13,424,771-byte raw-data file is distributed as two **lossless binary parts**
because the publishing connector has a 16 MiB request limit and base64 encoding
of that file exceeds it. No observations were discarded or rounded. All other
R001 files retain their original bytes, including its manifest and hash list.

From the repository root, run this single command using Python 3:

```bash
python sapien-research-forge/projects/xi-glitch/restore_large_files.py --verify-archive
```

The command verifies each part, reconstructs
`R001/benchmark_agent/raw_data.npz` into a temporary file, verifies its original
SHA256, and atomically installs it. It then runs the unchanged R001 archive
verifier against every original payload hash. An existing file with different
bytes is never overwritten. An existing matching file is simply verified.

The split is a transport representation. The Git transport tree differs from
the original local tree; after restoration the R001 research payload matches
the original manifest byte for byte. Original local commit:
`c4ccb5c202385c30e62f587c4b593bfb342d6e38`.
Original local tree: `d13865c669c1bc88f21a3c53941858daae3aacfc`.
The exact part sizes and hashes are in
[TRANSPORT_MANIFEST.json](transport/TRANSPORT_MANIFEST.json).

The archived R001 checkpoint records the historical approval block from before
publication. It is intentionally preserved as part of the immutable research
record. Publication and subsequent research status are maintained outside R001.

## Reproduce the synthetic work

First run the restoration-and-verification command above. Then follow
[R001/README.md](R001/README.md) for dependencies and experiment reruns. Some
experiment scripts overwrite generated outputs; verify the archived hashes
before rerunning them.

The research does not establish a physical anomalous channel, reincarnation,
carrier-independent memory storage, or subjective identity continuity.
