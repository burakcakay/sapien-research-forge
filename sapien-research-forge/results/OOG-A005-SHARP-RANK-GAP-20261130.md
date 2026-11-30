# OOG A005 / A009-P04 — sharp two-intervention coherent rank gap

Intake: 2026-11-30. Result ID: OOG-A005-SHARP-RANK-GAP-20261130.
Source: OOG_A005_2026-11-30.md, dated 2026-11-30, 10,161 bytes, SHA-256 77a2ec2c4b2393a7ecebc491393c12274e833337feac9d48a724954fbd38fcf1 (recomputed in this intake).
Status: ANALYTIC_PROOF_CANDIDATE; exact finite reference-code replay completed. No formal proof, referee review, novelty certification, or proof-status promotion.

## Model
A finite n-state system with exactly two distinct deterministic total state transformations and a noiseless binary observation. Behavioral equivalence means equal terminal observations under every finite action word, including the empty word. Let nu be the number of classes. All k>=1 copies start in the same unknown microstate; the initial observation is free. Each step adaptively chooses a copy and an action, then observes that copy. Copies may be interleaved, but there is no reset, fresh sampling, preparation, or external randomness. All branches terminate in finite time; no fixed word-length budget. Identification concerns initial behavioral classes rather than arbitrary microstate labels.

R1 is the rational rank of the pooled record-indicator rows of all one-copy tests. Ck is the maximum rank of record-indicator rows of a single admissible k-copy adaptive protocol, equal to its number of reachable terminal leaves. k0 is the least positive k with Ck=nu.

## New upper bound and extremal equality
For n>=4 and k>=1, the source derives
- Ck >= sum_j min(m_j,k+1), where m_j is the number of behavioral classes in initial observation fiber j.
- max_system (R1-Ck) = max(0,n-k-2).
- max_system k0 = n-2.

Argument: On each unresolved leaf, choose two distinct behavioral classes and a finite separating word. Execute that word on a previously unused copy on that branch. This increases the number of leaves in a nontrivial fiber by at least one per round, until the fiber is resolved; different branches can use different words. At most one unused copy per branch is needed per round. When both observation fibers are nonempty, the lower bound is at least min(nu,k+2); constant observation gives nu=1. Since R1<=nu<=n, the gap cannot exceed max(0,n-k-2).

Sharpness: use the previously archived two-generator test-star (PR #22), with q=n-2 candidate states and two absorbing states L,H; only H has observation 1. One action cycles the candidates, the other maps exactly one candidate to H and all others to L. The initial observation and the candidate indicators isolated by cycle/test words span all n coordinates. On the all-negative branch, each consumed copy eliminates at most one candidate, so there are at most k additional singleton positive leaves besides H and the remaining negative leaf, capped by n. Thus R1=n, Ck=min(n,k+2), k0=n-2. The witness itself is not a new claim; the all-system upper bound and resulting exact extrema are the delta.

## Reference replay
The Python block embedded in the source was extracted unchanged and executed in a temporary directory under Python 3.13.5, standard library only. Exit code 0. Reported output:
```
4 4 [3, 4]
5 5 [3, 4, 5]
6 6 [3, 4, 5, 6]
worlds 1053
```
The rows report n, pooled rank and C1..C_(n-2). The verifier uses exact rational row elimination and exhaustive finite configuration search with closure over transitions that do not yet split a leaf. The 1,053-world census consists of three labeled states, nonconstant binary readouts modulo complement and unordered pairs of distinct total transformations; all satisfy R1=C1=nu. These are reference-code replay results, not an independently authored verifier or a universal computer proof. The general proof argument above was read and summarized, not checked by a proof assistant.

## Boundary and next question
A009-P04 asks for the least mixed-word synergy chi under a uniform microstate prior, among systems requiring at least k copies. The new rank bounds do not determine delta(n,k). The source proposes delta(5,3) as the next exact census, restricted to five behavioral classes and initial fiber sizes 1+4; the 2+3 split would already be resolved with two copies by the fiber bound. Candidate chi values can be ordered by the integer product of s_i^s_i for cell sizes of the joint refinement of the two single-letter observational partitions. No new minimum is claimed.

## Archive comparison and governance
Compared main tree (9af0a9bf576cb29ac30a8d037caf255628a4bfe9), all eleven open PR titles/bodies and changed filenames (#7, #8, #14, #18–#25), and relevant #20/#22 patches. #22 already contains the star construction; #20 concerns binary testing versus affine recovery, not this universal rank bound. The source's earlier handoff integrity claim was not freshly rechecked. Only a derived mathematical abstract and aggregate replay output are included; original private notes, links, raw files and chats are not published. No P05 certificate or X10 referee evidence identified in inspected recent sources; both unchanged. No auto-merge. Literature priority remains open. External folder coverage is incomplete.
