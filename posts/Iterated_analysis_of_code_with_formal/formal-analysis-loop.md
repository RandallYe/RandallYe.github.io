# Formal analysis loop: AI reads, Agda models, Haskell tests, the team decides

*Six stages, two independent checks on Cardano networking code, and a team that has the last word.*

Two mechanical checks close each finding before it reaches an upstream team: **the Agda typechecker** accepts a model that exhibits the defect and a fixed variant that avoids it, and **a Haskell test** fails at the pinned commit and passes with the proposed fix. A new upstream commit sends the work round the loop again.

Legend:

- White: Me: choose, verify, write, decide
- Dusk (purple): AI agents (Codex, Claude): read, draft, implement, review
- Rose: Mechanical check, independent of anyone's judgement
- Dashed outline: Upstream code and team

![A loop of six stages: pin upstream, read then verify, Agda model, Haskell test, write-up and PR, recheck, then back to pin. Rework arrows return failed models and tests, and a new pin sends work back to the model.](formal-analysis-loop-ring.svg)

Solid arrows are the main path. Curved arrows inside the ring are rework: a disputed finding returns to verification, and a new pin returns to the model. Small loops on the two check stations mean the check rejected the work.

## LeiosFetch, two rounds: the code moved, the findings did not

Round 1 analysed consensus at `a030e37fe`. The team then moved `main` on by 13 commits to `89d8569de`, which started round 2. Each layer runs stages 1 to 5 of the loop. Stage 6, the recheck, is the climb from one layer to the next.

Legend for the layers:

- Dashed rose line: What changed at that stage between rounds
- Dashed outline: Consensus team and its `main`

![Two stacked layers, round 1 at a030e37fe below and round 2 at 89d8569de above, each with five stations: pin, read and verify, Agda model, Haskell test, write-up and PR. Dashed links join each station to its counterpart, labelled with what changed. On the right the consensus team supplies main to stage 1 of each round, receives write-ups and fixes, and returns PR 2574 for F1.](formal-analysis-loop-rounds-layers.svg)

Round 2 reused the round 1 models and tests unchanged in meaning: only citations, one test helper and the fixes are new. The team appears twice in the loop: its new `main` started round 2, and its PR #2574 answers F1.

| Stage | Round 1, `a030e37fe` | Round 2, `89d8569de`: what changed |
|---|---|---|
| 1 Pin | [`a030e37fe`](https://github.com/IntersectMBO/ouroboros-consensus/tree/a030e37fe37dabe277ca5ff3addd06f798d13f38) | **New pin** [`89d8569de`](https://github.com/IntersectMBO/ouroboros-consensus/tree/89d8569de16c99bbea4d160bdd728e5c5ddd64fc), 13 commits later: transaction requests use a sparse bitmap, the LeiosNotify server collects one completion per step, and `nextLeiosFetchJob` gains an invariant-violation throw. |
| 2 Read, verify | Ten candidates read; F1, F2, F3, F5 and F10 kept, F8b found beside F5. | **Only the diff read.** All six findings' code paths are unchanged. The two new throw paths are unreachable: at most 17,142 references fit in an endorser block, below the bitmap's 17,152. |
| 3 Agda model | Models `Acquire`, `Unservable`, `StopAtDepth`, `StaleQueue` and decision-kernel guarantees G1 to G4, typechecked. | **Comments only.** No definition changed; 127 line citations re-pinned across 21 files, and the 16 touched modules typecheck again. |
| 4 Haskell test | 16 Repro tests fail at the pin (14 of 109, 2 of 81); temporary local patches make them pass. | **Same 16 fail** (14 of 111, 2 of 81) after one helper line was adapted to the new bitmap. Running the whole suite with the patches showed the F10 stand-in broke an existing test. |
| 5 Write-up, PR | Five write-ups with Reproduction sections; fixes exist only as local patches. | **Real fixes** for F1, F3, F5 and F8b on a branch, reviewed by a separate agent. A mutation check showed the F1 repro test could not show the fix, so it became an IOSimPOR property. 7 of 353 tests still fail, all F2 and F10, which wait for a team decision. |
| Consensus team | Owns `main` at `a030e37fe`; receives the write-ups and tests. | **Moved `main`**, which started round 2, and **opened [PR #2574](https://github.com/IntersectMBO/ouroboros-consensus/pull/2574)** fixing F1, with the reproduction adapted into IOSimPOR properties. Our review found the fix correct, and a mutation check confirmed its tests: all three properties fail with the fix removed, each only for its own call site. |

## Each stage, who does it, and what closes it

| Stage | Who | Closed when | LeiosFetch | Connection manager |
|---|---|---|---|---|
| 1 Pin | upstream | A fixed commit is named, so every citation is reproducible. | ouroboros-consensus `a030e37fe`, then [`89d8569de`](https://github.com/IntersectMBO/ouroboros-consensus/tree/89d8569de16c99bbea4d160bdd728e5c5ddd64fc) | ouroboros-network [`2f1c154f`](https://github.com/IntersectMBO/ouroboros-network/tree/2f1c154f248659b89523d5679ca532f442e7ed2a), selected by consensus `2e44d98a`; migrated from the earlier pin `96ee6e0e` |
| 2 Read, verify | AI, me | Every claimed defect is checked against the cited lines, and the false ones are dropped. | Ten candidates. F1, F2, F3, F5 and F10 kept; F4 folded into F5; F6 to F8 judged not to be issues. At the new pin all kept findings still hold. | Source audit and mapping: 90 of 90 selected primitive contracts; 99 branch rows, 67 implemented, 19 contracted, 13 excluded, none missing. |
| 3 Agda model | AI, typecheck | The model typechecks, shows a trace of the defect, and proves the fixed variant avoids it. | Models `Acquire`, `Unservable`, `StopAtDepth`, `StaleQueue`, each as built and fixed; decision-kernel guarantees G1 to G4. | Supervised model of CM, inbound and outbound governors, Server admission and handlers. Proofs CM-P-07, 08, 11, 22, 23; finite witnesses; bounded exploration with checked shrinking. |
| 4 Haskell test | AI, cabal test | The test fails at the pin for the predicted reason, and passes once the proposed fix is applied. | 16 failing Repro tests (14 in `consensus-diffusion-test`, 2 in `leios-storage-test`) and 5 passing controls, at both pins; every earlier test still passes. | IOSim replays of the actual CM and Server code; an IOSimPOR run exhausted 628 schedules within its declared bounds. |
| 5 Write-up, PR | me, team | The team accepts the tests and a fix, chooses another fix, or disputes the finding. | Five write-ups, each with a Reproduction section; fixes for F1, F3 and F5 with F8b on a branch; the team's PR #2574 fixes F1. | Findings register CM-I; shutdown design with a prototype on a main-based fork. |
| 6 Recheck | AI, re-run | On the new pin the protocol diff is reviewed, the tests re-run, and the model revised to match. | Done once, at `89d8569de`: diff reviewed, 127 citations re-pinned, tests re-run with the same 16 failures. | Done once: three findings re-tested at `2f1c154f` after the pin migration. Byte-identical code alone was not counted as re-testing. |

## Where each analysis stands

### LeiosFetch, consensus `89d8569de`

Round 2, at stage 5: fixes proposed for four findings; the team's PR #2574 fixes F1.

- **F1** acquisitions emitted twice if settle is cancelled. Fixed on our branch and in PR #2574.
- **F2** honest peer disconnected for requesting an EB it was offered, after promotion. Open, needs a protocol decision.
- **F3** request sent after the stop signal. Fix proposed.
- **F5** stale queued requests sent and charged, and related F8b for completed transaction batches. Fix proposed; a batch for an unfocused but unpruned point is left for discussion.
- **F10**, partly confirmed: correct body disconnected after a misstated CertRB size. Open, needs a design decision.

Links: [README](https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/Cardano_network/LeiosFetchKernel/README.md) | [Write-ups](https://github.com/input-output-hk/agda-cardano-common/tree/kangfeng/cardano_network_models/src/Network_CSP_Model/Cardano_network/LeiosFetchKernel/docs) | [Test branch](https://github.com/RandallYe/ouroboros-consensus/tree/leiosfetch-repro-tests-89d8569de) | [Fix branch](https://github.com/RandallYe/ouroboros-consensus/tree/leiosfetch-fixes-89d8569de) | [PR #2574](https://github.com/IntersectMBO/ouroboros-consensus/pull/2574)

### Connection manager, network `2f1c154f`

Has been round the loop once: pin migrated, findings re-tested.

- A failed socket open leaves a reservation, so a retry gets `ConnectionExists`.
- An unpublished handshake result can strand a caller (CM-PUB1).
- An over-limit release misses the surviving connection's transition.
- A self-purged handler can outlive CM shutdown.
- Proposed: Server-owned admission workers joined at shutdown, and a handler registry swept at shutdown.

Links: [Summary](https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/CM_Summary.md) | [Findings register](https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/reviews/connection-management-identified-issues-summary.md) | [Haskell replays](https://github.com/input-output-hk/agda-cardano-common/blob/kangfeng/cardano_network_models/src/Network_CSP_Model/ConnectionManagement/SourceReplay/README.md)

## What the checks do not establish

- No refinement theorem connects either Agda model to the Haskell code. The link is the source mapping plus the tests and replays.
- Finite witnesses and bounded searches show that something can happen, not that it always does; they establish neither fairness nor general progress.
- A test written against a proposed fix encodes that fix's choices. The LeiosFetch F10 tests are a proposal until the team picks a fix.
- A test that fails at the pin need not show the fix works: the round 1 F1 test also passed with the fix removed. Mutation checks catch this.
- AI output is a draft until a mechanical check or I confirm it. Review agents are given the code, not the expected conclusion.

Kept in the `agda-cardano-common` repository, branch `kangfeng/cardano_network_models`.
