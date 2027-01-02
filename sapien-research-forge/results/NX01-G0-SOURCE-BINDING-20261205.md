# NX-01 / G0: endpoint-cut source binding (2026-12-05)

Parent: b97c88528e0c73e82b6ed76eadcbcff35bd8ff91. Main: 9af0a9bf576cb29ac30a8d037caf255628a4bfe9. Draft PR #27. Scope: finite nonempty named source, aliasing allowed, classical reflexive-transitive relation; no free logic, equality pins or historical OMEGA-006 identity. No new research project.

## Analytic argument
For a source group t with key s_t, any feasible carrier (f,R) gives Y(i,t)=R(f(s_t),f(i)), Z(a,t)=R(f(s_t),a) and singleton X. Reflexivity supplies source units, transitivity positive pins, and the negative pin supplies the target zero. Conversely any satisfying X/Y/Z valuation admits an arbitrary selected label f(i) for every name. Set R(a,b) iff for every t, Z(a,t) implies Z(b,t). Reflexivity/transitivity are automatic, positive pins follow from X-binding and bit implications; a negative pin (i,j) uses its group t, where Y(i,t)=1, Y(j,t)=0. Every selected-label choice is valid, not only some choice. Target groups use the complementary predecessor cut not R(-,f(t)); equivalently reverse the source and complement the cut. Empty groups/empty label sets handled by quantifiers (n>=1). This is an analytic source-level equivalence already underlying the parent encoder; no novelty priority. The new artifact is an independent typed clause-multiset binder, exhaustive valuation-level audit and a concrete proof-translation counterexample, plus an uncompiled Lean theorem draft of the semantic equivalence.

The binder reconstructs typed variable names and clauses independently in a different order; compares exact variable count and canonical literal multiset including multiplicity. It permits permutations, rejects extra/missing/changed clauses. A proof must be verified against the exact ordered CNF received, not a separately reordered copy. The binder is conservative and not machine-formally proved, nor a general DIMACS parser. External LRAT soundness alone proves UNSAT of CNF, not that the original source is UNSAT. The explicit mutant changes the negative endpoint unit of a satisfiable two-name/two-label contract; the corrupted CNF has a valid two-hint RUP empty-clause proof, but the exact source binding rejects it. This is an intentional mutation, not a claimed bug in parent encoder.

## Actual execution
V8 code-mode runtime; independent transcription of parent's encoder, not invocation of old file. Exhaustive every valuation for all 256 independent two-name P/N subsets including loops/overlap, k=0..2, both endpoint orientations. All valid selected-label maps checked; forward construction from every reflexive-transitive carrier relation and name mapping. Four additional directed three-name scopes only forward enumeration k=1..3. No speed comparison or novelty claim. Raw results below (elapsed includes the panel only; wall-clock runtime not performance benchmark).

```json
{
  "status": "ANALYTIC_PLUS_FINITE_NOT_FORMAL",
  "counts": {
    "sourceContracts": 256,
    "cnfScopes": 1536,
    "truthTableValuations": 1314720,
    "acceptedValuations": 400,
    "decodedSelectedMaps": 624,
    "forwardSourceModels": 780,
    "acceptedReorderings": 1536,
    "rejectedMutations": 6112,
    "extraForwardScopes": 24
  },
  "wrongCompilerControl": {
    "originalSourceSAT": true,
    "corruptCNFRUP": true,
    "originalCNFRUP": false,
    "corruptBindingAccepted": false,
    "validCNF": "p cnf 8 12\n1 2 0\n3 4 0\n-1 -5 7 0\n-1 5 -7 0\n-2 -5 8 0\n-2 5 -8 0\n-3 -6 7 0\n-3 6 -7 0\n-4 -6 8 0\n-4 6 -8 0\n5 0\n-6 0\n",
    "corruptCNF": "p cnf 8 12\n1 2 0\n3 4 0\n-1 -5 7 0\n-1 5 -7 0\n-2 -5 8 0\n-2 5 -8 0\n-3 -6 7 0\n-3 6 -7 0\n-4 -6 8 0\n-4 6 -8 0\n5 0\n-5 0\n",
    "lrat": "13 0 11 12 0\n"
  },
  "elapsedMs": 3420
}
```

## Formal and dependency gates
Lean Std checker documented theorem: https://lean-lang.org/doc/api/Std/Tactic/BVDecide/LRAT/Checker.html ; LRAT primary publication https://doi.org/10.1007/978-3-319-63046-5_14 . External verified cake_lpr candidate pinned public commit 033aad53d1733bd4b8ca41cf6f1b5fb5d84f8de2 (https://github.com/tanyongkiam/cake_lpr/commit/033aad53d1733bd4b8ca41cf6f1b5fb5d84f8de2). Lean/lake/Coq/cadical not installed in current container; direct toolchain download failed DNS, raw cake_lpr download unavailable. No external checker run, no checked Lean proof. The Lean file proves a semantic schema if accepted; serialized clause numbering, parser and binder remain outside it. Local two-hint unit checker is not general LRAT. No dependency binary acquired or executed. Original OMEGA-006 packet/translator still unavailable; ledger only. No actual Olivia/Corsa execution. G0 OPEN, G1 LOCKED, NX-01 PARTIAL, provenance UNKNOWN. Peak RAM, energy, discovery, acquisition, independent verification, dependency validation and equal-assurance performance NOT MEASURED. NEXT: execute the pinned external checker on the exact good/mutated CNF and proof; compile Lean draft without sorry; prove typed schema-to-serialized-CNF equivalence and preserve ordered source binding; do not treat this draft as kernel-verified. No merge.
