# The formal analysis loop: AI reads, Agda models, Haskell tests, I decide

*Six stages, two mechanical checks and two rounds of analysis on Cardano networking code.*

AI agents can read a large Haskell codebase, follow a protocol through several modules and produce a convincing account of a suspected defect. What they cannot do is make that account true. A reading that has not been checked against the cited lines is still a draft, and a defect that no executable test reproduces is still a hypothesis.

In my work on Cardano networking, the response has been to put every finding through a fixed loop. The agents do most of the reading, drafting, modelling, implementing and reviewing. Two mechanical checks and my own judgement decide whether any of it stands: the Agda typechecker must accept a model that exhibits the defect and a fixed variant that avoids it, and a Haskell test must fail at the pinned commit and pass with the proposed fix.

The point is not that AI is trusted. It is that every stage ends in something another person can rerun: a typechecked model, a failing test, a diff at a named commit. A new upstream commit sends the work round the loop again, because a result established at one commit is not automatically a result at the next.

## The loop in six stages

Figure 1 shows the six stations. Solid arrows are the main path. The curved dashed arrows are rework: a disputed finding returns to verification, and a new pin returns to the model. The small loops on the two check stations mean the check rejected the work. Each stage is closed by something that does not depend on an agent's own assessment.

![Figure 1. The six stations of the formal analysis loop](fig1-analysis-loop.svg)

*Figure 1. The six stations of the loop. Solid arrows are the main path; dashed red arrows are rework and rejection.*

1. **Pin upstream.** A fixed commit is named, so every citation is reproducible.
2. **Read, then verify.** The AI cites file and line; I check every claimed defect against the cited lines and drop the false ones.
3. **Agda model.** The model must typecheck, show a trace of the defect, and prove that the fixed variant avoids it.
4. **Haskell test.** The test must fail at the pin for the predicted reason and pass once the proposed fix is applied.
5. **Write-up and PR.** The stage closes when the team accepts the tests and a fix, chooses another fix, or disputes the finding.
6. **Recheck.** On the new pin the protocol diff is reviewed, the tests re-run, and the model revised to match.

## Two rounds on LeiosFetch

Round 1 analysed consensus at a030e37fe. The team then moved main on by 13 commits to 89d8569de, which started round 2. Each layer runs stages 1 to 5 of the loop. Stage 6, the recheck, is the climb from one layer to the next.

![Figure 2. Two rounds on LeiosFetch](fig2-two-rounds.svg)

*Figure 2. Two rounds on LeiosFetch. Round 2, at 89d8569de, sits above round 1, at a030e37fe; the dashed links mark what changed at each stage, and the consensus team supplies main and answers with PR #2574.*

| Stage | Round 1, a030e37fe | Round 2, 89d8569de: what changed |
| --- | --- | --- |
| 1 Pin | a030e37fe | New pin 89d8569de, 13 commits later: transaction requests use a sparse bitmap, the LeiosNotify server collects one completion per step, and nextLeiosFetchJob gains an invariant-violation throw. |
| 2 Read, verify | Ten candidates read; F1, F2, F3, F5 and F10 kept, F8b found beside F5. | Only the diff read. All six findings' code paths are unchanged. The two new throw paths are unreachable: at most 17,142 references fit in an endorser block, below the bitmap's 17,152. |
| 3 Agda model | Models Acquire, Unservable, StopAtDepth, StaleQueue and decision-kernel guarantees G1 to G4, typechecked. | Comments only. No definition changed; 127 line citations re-pinned across 21 files, and the 16 touched modules typecheck again. |
| 4 Haskell test | 16 Repro tests fail at the pin (14 of 109, 2 of 81); temporary local patches make them pass. | Same 16 fail (14 of 111, 2 of 81) after one helper line was adapted to the new bitmap. Running the whole suite with the patches showed the F10 stand-in broke an existing test. |
| 5 Write-up, PR | Five write-ups with Reproduction sections; fixes exist only as local patches. | Real fixes for F1, F3, F5 and F8b on a branch, reviewed by a separate agent. A mutation check showed the F1 repro test could not show the fix, so it became an IOSimPOR property. 7 of 353 tests still fail, all F2 and F10, which wait for a team decision. |
| Consensus team | Owns main at a030e37fe; receives the write-ups and tests. | Moved main, which started round 2, and opened PR #2574 fixing F1, with the reproduction adapted into IOSimPOR properties. My review found the fix correct, and a mutation check confirmed its tests: all three properties fail with the fix removed, each only for its own call site. |

Round 2 reused the round 1 models and tests unchanged in meaning: only citations, one test helper and the fixes are new. The team appears twice in the loop: its new main started round 2, and its PR #2574 answers F1.

## Who does what, and what closes a stage

In the table, *upstream* is the code and its team; *AI* is a coding agent such as Codex or Claude, which reads, drafts, implements and reviews; *me* is the author, who chooses, verifies, writes and decides; *typecheck* is the Agda typechecker and *cabal test* is the Haskell test suite. A joint label means the work is split as its parts suggest: "AI and me" is an agent draft that I check, and "me and the team" is a write-up the team reviews.

| Stage | Who | Closed when | LeiosFetch | Connection manager |
| --- | --- | --- | --- | --- |
| 1 Pin | upstream | A fixed commit is named, so every citation is reproducible. | ouroboros-consensus a030e37fe, then 89d8569de | ouroboros-network 2f1c154f, selected by consensus 2e44d98a; migrated from the earlier pin 96ee6e0e |
| 2 Read, verify | AI and me | Every claimed defect is checked against the cited lines, and the false ones are dropped. | Ten candidates. F1, F2, F3, F5 and F10 kept; F4 folded into F5; F6 to F8 judged not to be issues. At the new pin all kept findings still hold. | Source audit and mapping: 90 of 90 selected primitive contracts; 99 branch rows, 67 implemented, 19 contracted, 13 excluded, none missing. |
| 3 Agda model | AI and the typechecker | The model typechecks, shows a trace of the defect, and proves the fixed variant avoids it. | Models Acquire, Unservable, StopAtDepth, StaleQueue, each as built and fixed; decision-kernel guarantees G1 to G4. | Supervised model of CM, inbound and outbound governors, Server admission and handlers. Proofs CM-P-07, 08, 11, 22, 23; finite witnesses; bounded exploration with checked shrinking. |
| 4 Haskell test | AI and `cabal test` | The test fails at the pin for the predicted reason, and passes once the proposed fix is applied. | 16 failing Repro tests (14 in consensus-diffusion-test, 2 in leios-storage-test) and 5 passing controls, at both pins; every earlier test still passes. | IOSim replays of the actual CM and Server code; an IOSimPOR run exhausted 628 schedules within its declared bounds. |
| 5 Write-up, PR | me and the team | The team accepts the tests and a fix, chooses another fix, or disputes the finding. | Five write-ups, each with a Reproduction section; fixes for F1, F3 and F5 with F8b on a branch; the team's PR #2574 fixes F1. | Findings register CM-I; shutdown design with a prototype on a main-based fork. |
| 6 Recheck | AI re-run | On the new pin the protocol diff is reviewed, the tests re-run, and the model revised to match. | Done once, at 89d8569de: diff reviewed, 127 citations re-pinned, tests re-run with the same 16 failures. | Done once: three findings re-tested at 2f1c154f after the pin migration. Byte-identical code alone was not counted as re-testing. |

## Where each analysis stands

### LeiosFetch, consensus 89d8569de

Round 2, at stage 5: fixes proposed for four findings; the team's PR #2574 fixes F1.

- **F1** acquisitions emitted twice if settle is cancelled. Fixed on my branch and in PR #2574.
- **F2** honest peer disconnected for requesting an EB it was offered, after promotion. Open, needs a protocol decision.
- **F3** request sent after the stop signal. Fix proposed.
- **F5** stale queued requests sent and charged, and related **F8b** for completed transaction batches. Fix proposed; a batch for an unfocused but unpruned point is left for discussion.
- **F10**, partly confirmed: correct body disconnected after a misstated CertRB size. Open, needs a design decision.

### Connection manager, network 2f1c154f

Has been round the loop once: pin migrated, findings re-tested.

- A failed socket open leaves a reservation, so a retry gets ConnectionExists.
- An unpublished handshake result can strand a caller (CM-PUB1).
- An over-limit release misses the surviving connection's transition.
- A self-purged handler can outlive CM shutdown.
- **Proposed:** Server-owned admission workers joined at shutdown, and a handler registry swept at shutdown.

The loop is a method, not a result. The wider argument for why a mechanical check, rather than an agent's own assessment, is the acceptance criterion is in [AI and Formal Methods: Towards Evidence-Driven Software Engineering](/posts/ai-formal-software-engineering/). The Cardano work continues on the [network CSP](/research-projects/cardano-network-csp/) and [connection manager](/research-projects/cardano-connection-manager/) projects. The work is kept in the `agda-cardano-common` repository, branch `kangfeng/cardano_network_models`.

## What the checks do not establish

- No refinement theorem connects either Agda model to the Haskell code. The link is the source mapping plus the tests and replays.
- Finite witnesses and bounded searches show that something can happen, not that it always does; they establish neither fairness nor general progress.
- A test written against a proposed fix encodes that fix's choices. The LeiosFetch F10 tests are a proposal until the team picks a fix.
- A test that fails at the pin need not show the fix works: the round 1 F1 test also passed with the fix removed. Mutation checks catch this.
- AI output is a draft until a mechanical check or I confirm it.
- Review agents are given the code, not the expected conclusion.
