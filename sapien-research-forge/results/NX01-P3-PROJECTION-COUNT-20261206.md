# NX01 P3 compact projection-count CNF | 2026-12-06

Parent: 34b70f671bdfe50f11f2bea401e2c408fd35fbc5; main: 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR 27.
Executed source: scripts/nx01_projection_count.py; Git blob a59e4ef74e241f5c1b0ca0348ba57f8568734985; SHA256 772a554c61f6c4fb15452284cc1714bb10f449de04bcfefe85d5e7de13aaae25.

Analytic proof in source: first occurrence of every projected row class must be selected by the representative clause, and selecting exactly these occurrences satisfies it. For each XOR difference D, equality is equivalent to selecting none of D on the side. Unary counter enforces the number of representatives <= k. Therefore fixed partition extends to CNF iff both projection counts <= k. For anchored sources prior theorem lifts this to monotone factor portfolios; no such claim for arbitrary non-anchored sources. Explicit input only. NP-hard search remains. Classical reference Sinz (2005), https://doi.org/10.1007/11564751_73; no novelty priority.

Recorded final run: 324 fixed assignments and 48 unpinned distinct small contracts vs raw projection oracle, 3 large pinned SAT and 2 large unpinned SAT checks. General total 377: SAT 164, UNSAT 213, UNKNOWN 0. Plus 2 specialized reference SAT calls. All synthetic. Z3 C API 4.13.3.0 via installed libz3.so.4, no external checker, no independent SAT model extraction for unpinned calls. No external proof or machine-formal result. No new mutation panel. The raw count oracle is independent of the CNF encoding, not independent proof checking. No real Corsa/Olivia invocation. No user hardware.

Raw recorded stdout (timings from one run; solve_s includes SMT parsing and solver check, excludes string construction and context setup):
```json
{
  "version": "4.13.3.0",
  "pinned": 324,
  "unpinned": 48,
  "sat": 164,
  "unsat": 213,
  "unknown": 0,
  "solve_s": 1.670095178999901,
  "encode_s": 0.16288930200019536,
  "large": [
    {"d":16,"M":32,"k":18,"vars":1408,"clauses":6102,"literals":17304,"explicit_obstructions":11440,"pinned_sat_s":0.015805033000020785},
    {"d":32,"M":64,"k":34,"vars":5376,"clauses":40374,"literals":117576,"explicit_obstructions":565722720,"pinned_sat_s":0.09872508800000901},
    {"d":64,"M":128,"k":66,"vars":20992,"clauses":291702,"literals":861864,"explicit_obstructions":1777090076065542336,"pinned_sat_s":0.7983637389999956}
  ],
  "unfixed_anchor_comparison":[
    {"d":16,"general_status":1,"general_s":0.02115896899999825,"special_s":0.0017246869999780756,"special_clauses":400},
    {"d":32,"general_status":1,"general_s":0.2554787789999864,"special_s":0.010039347000002863,"special_clauses":1568}
  ],
  "total_s":2.5386015480000026
}
```
Obstruction count is analytic, not enumerated at large d; explicit encoding would use twice that many clauses. Compact CNF is polynomial in explicit source dimensions, not necessarily a speedup; same Z3 backend structure-aware exact reference faster in both unpinned anchor cases. No strong general SAT/CP or lazy incremental comparison. Peak RAM, energy, discovery, external proof checking, dependency verification, equal-assurance full pipeline unmeasured. Original OMEGA-006 packet/translator still missing; ledger located, not sufficient. NX-01 PARTIAL; G0 OPEN/G1 LOCKED. NEXT: independently source-bound CNF and external LRAT validation, model extraction/checking and held-out real inputs, compare incremental backend with equal assurance. No merge.
