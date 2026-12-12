# NX-181 · audit replay bundle

Original [NX-181 research record](https://github.com/burakcakay/sapien-research-forge/blob/6ee992f617180f6e8e690d8f2785c51125cf6865/NEXUS/hourly-corpus/2026-12-12/1000Z.md), original ZIP SHA-256 `d57374ed04721c431ac654b1c4e807201de2d4083549c922d3031fecbace1e9b`. The source and original JSON are byte-for-byte files from that ZIP. The result row contains matching A, C and Q plus CPU time for all three implementations, one measurement in each method per panel. JSON is raw producer data, not just medians.

| Pinned file | SHA-256 |
|---|---|
| [replay.py](https://github.com/burakcakay/sapien-research-forge/blob/85e741bc30bd4b97f6b13830e815f5d24f78725a/NEXUS/replay/NX-181/replay.py) | `71614e9acd3a7cb67211c1702e9c978aa1c9ece9334d48b830a01dd42675cae3` |
| [results-original.json](https://github.com/burakcakay/sapien-research-forge/blob/85e741bc30bd4b97f6b13830e815f5d24f78725a/NEXUS/replay/NX-181/results-original.json) | `700015052afef71e35108d4aff250e9ed7129915694ef77500ee10f6383d30c3` |
| [results-producer-replay.json](https://github.com/burakcakay/sapien-research-forge/blob/85e741bc30bd4b97f6b13830e815f5d24f78725a/NEXUS/replay/NX-181/results-producer-replay.json) | `ecf15febf11417181ced0bb554a3df477968e3c7eb82a69d0f657284863d0656` |

Download the files above at the same pinned revision; run `python3 -I replay.py` from a scratch directory. The script uses only the Python standard library and writes `results.json`. Exact expectations: 36 panels, 576 matched target queries, 12,192 rank separation checks, 258 covariance checks and 7,776 threshold controls. The code checks minimum costs and exact equalities, including unreachable targets, during replay. Compare non-timing fields from the new JSON to the two supplied results; CPU timings vary.

Producer rerun is Linux x86_64, Python 3.12.16, AMD EPYC 9V74 as exposed by the cloud VM; process CPU clock from Python, not wall time. This metadata was collected in the rerun and does not retrospectively pin the exact original VM allocation, load, or Python environment. CPU medians are descriptive four-panel medians at rank 12, 16 queries. Reference comparison, same synthetic seeds: original direct blocks 1.882/0.663/0.089 ms and rerun 2.129/0.736/0.078 ms (full / nullity / components); run orders and resources affect results. Bridge family rerun 2.164/1.226/2.278 ms. Timing includes table and component preparation, not research/discovery time. Peak memory, underlying physical CPU scheduling, research token/credit costs, and independence from the original producer were not verified. No general performance claim.

Access status: exact data and code have been pinned and producer-replayed. Independent auditor execution and acknowledgement remain open. This is not a Nexus Master receipt.
