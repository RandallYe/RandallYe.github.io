# Three years, two journals, one paper: the revision history of QANAD

*From a "comprehensive verification framework" to a precisely scoped model-driven tool.*

In February 2024 we submitted a paper about turning UML activity diagrams into probabilistic models. It was rejected by the Journal of Systems and Software (JSS) twice, recast for Software and Systems Modeling (SoSyM), and accepted on 12 November 2026 after three revisions. The technical core survived. Almost everything around it — the claims, the title, the tool name, the length, and the level of formal detail — changed.

This is the revision-by-revision story.

## The timeline at a glance

| Stage | Submitted | Decision | Outcome | Length |
|---|---|---|---|---|
| JSS special issue | 29 Feb 2024 | 25 Apr 2024 | Rejected | 43 pp |
| JSS standard | 13 Dec 2024 | 3 Mar 2025 | Rejected | 41 pp |
| SoSyM original | 30 Jun 2025 | 21 Sep 2025 | Major revision | — |
| SoSyM revision 1 | 31 Jan 2026 | 20 Apr 2026 | Major revision | 58 pp |
| SoSyM revision 2 | 15 Jul 2026 | 16 Sep 2026 | Minor revision | 62 pp |
| SoSyM revision 3 | 24 Oct 2026 | 12 Nov 2026 | Accepted | 59 pp |

<!-- timeline-notes: one entry per Stage in the table above, in any order. Each entry has a
"Section:" link to the post section it summarises, a one-paragraph summary, and a "Key changes"
list; ==text== marks the single most important change. The table stays the only copy of the dates. -->

### JSS special issue

Section: [2024: the ambitious first draft](#2024-the-ambitious-first-draft)

The first submission went to a JSS special issue and promised a lot: a UML profile, a semantics in DTMCs, MDPs and CTMCs, transformation rules to PRISM, the Eclipse-based tool QASCAD and an evaluation. The reviews pushed back on all the places where that ambition outran the evidence.

Key changes requested:

- Shorten the paper.
- ==Make the semantics checkable==: they were informal, with an intermediate Markov-model layer that made the transformation hard to follow and hard to check.
- Distinguish the transformation from prior work, and situate it in the BPMN and statechart literature.
- Open the tool: it had no licence or public link.

### JSS standard

Section: [December 2024: cut, simplify, reframe](#december-2024-cut-simplify-reframe)

The JSS resubmission was a serious edit, not a cosmetic one. The title changed, QASCAD became QANAD, and the paper dropped from 43 pages to 41.

Key changes:

- ==Semantics defined directly in PRISM==, removing the intermediate Markov-model layer: one transformation, not two.
- The PRISM background and Sections 5 and 6 shortened; five node semantics moved to an appendix.
- BPMN and statechart related work, a GitHub link and a licence, and complexity and timing data added.
- The first research question became "is the transformation algorithm and its implementation correct?"

### SoSyM original

Section: [June 2025: a modelling audience](#june-2025-a-modelling-audience)

SoSyM was a better fit for a model-driven engineering paper. The rewrite was mostly framing: it made the paper legible to a modelling audience and softened claims that the JSS reviews had found too strong. In hindsight, not enough.

Key changes:

- "Novel contributions" became "contributions"; "model transformation" became "model-to-text transformation".
- A plain-language explanation of when a DTMC, MDP or CTMC is the right target.
- The abstract became more precise about synthesis: ==semi-automated synthesis==.
- A new background subsection on parametric Markovian models (Section 2.2.1).

### SoSyM revision 1

Section: [January 2026: from prose to rules](#january-2026-from-prose-to-rules)

A major rewrite in response to 76 numbered comments, with a title that put the tool and the modelling framework first. The most important change was tonal: the paper stopped claiming that everything was automated and started saying which parts were automated, which were manual, and why.

Key changes:

- ==Formal transformation rules== in Section 5.2 replaced prose; the template-level PRISM code moved to an appendix.
- The work positioned within hidden formal methods.
- Synthesis stated as semi-automated: an engineer selects a Pareto solution and adapts the diagram.
- A high-level workflow section (Figure 1), with multiple-token semantics, call behaviour actions and object flows listed as limitations or future work.

### SoSyM revision 2

Section: [July 2026: soundness, and a limitation we had missed](#july-2026-soundness-and-a-limitation-we-had-missed)

The paper grew to 62 pages. It also became more honest: it gained a soundness argument, and the same round exposed a real scope problem.

Key changes:

- Section 5.4: an informal soundness argument that the transformation preserves the token-based semantics; not a mechanised proof.
- ==A new well-formedness condition rules out dynamically re-created concurrency==, which statically allocated PRISM modules cannot represent; the limitation is acknowledged in the conclusion.
- A scalability discussion with pessimistic upper bounds on the state spaces.
- A heuristic for CTMC modelling: choose `mean_duration` at least 100 times smaller than the largest action rate.

### SoSyM revision 3

Section: [October 2026: the revision that mostly deleted](#october-2026-the-revision-that-mostly-deleted)

The editor's feedback highlighted the need to reconcile the OMG semantics, the denotational transformation rules and the operational implementation. The fix was to delete the algorithms; the manuscript came down to 59 pages and was accepted.

Key changes:

- ==Algorithms 1–3, their line-by-line explanations, the complexity analysis and Algorithm 4 removed==.
- A concise implementation overview now points back to the formal rules in Section 5.2.
- The well-formedness conditions consistently described as "a complete set of these conditions that our transformation rules and implementation rely on".
- The soundness section weakened from a proof-like claim to an intuition: the paper does not claim conformance to the OMG standard.

<!-- /timeline-notes -->

Dates come from our submission records; page counts come from the submitted PDFs and are not directly comparable across the two publishers' formats.

## 2024: the ambitious first draft

The first submission went to a JSS special issue on software reliability and dependability engineering. It promised a lot: a UML profile for probability, time, and quality annotations; a semantics for activity diagrams in DTMCs, MDPs, and CTMCs; transformation rules to PRISM; algorithms; an Eclipse-based tool called QASCAD; and an evaluation on a hospital multi-robot delivery case plus six examples from the literature. The abstract described the framework as "comprehensive" and the prior work as "in-comprehensive, informal, or not fully open."

The reviews pushed back on all the places where that ambition outran the evidence. The paper was too long. The semantics were presented informally, with an intermediate Markov-model layer that made the transformation hard to follow and hard to check. The transformation itself was not clearly novel compared with existing activity-diagram-to-PRISM work. Related work on BPMN and statecharts was missing. The tool had no licence or public link. "Comprehensive" was doing more work than the content could support.

The rejection came on 25 April 2024. The guest editor encouraged a resubmission to JSS with a response to the original reviewers, which is how the paper ended up in the standard track that December.

**Why the paper had to change.** The rejection was not a request for more features. It was a request to make the existing claims credible: shorten the paper, make the semantics checkable, distinguish the transformation from prior work, situate it in the related literature, and open the tool. The guest editor's invitation to resubmit gave us a second chance to do that at JSS rather than start over elsewhere.

## December 2024: cut, simplify, reframe

The JSS resubmission was a serious edit, not a cosmetic one. The title became "Quantitative Analysis from Activity Diagrams using Parametric Probabilistic Model Checking and Synthesis," and QASCAD became QANAD. More importantly, we removed a layer of the semantics. Instead of defining activity diagrams in an abstract Markov model and then encoding that model in PRISM, we defined the semantics directly in PRISM. One transformation, not two.

That change cascaded. The memoryless-property definition went. The separate "semantics in Markov models" subsection went. Runtime-verification material was removed from the figures. The PRISM background shrank from more than two pages to under one and a half, and two background figures disappeared. Section 5 went from 13 pages to 8; Section 6 from 7 to 5.5. Five node semantics moved to an appendix. The manuscript dropped from 43 pages to 41, with the body at 38 plus a 3-page appendix.

We also did the less glamorous repair work: added BPMN and statechart related work, added the GitHub link and a licence, reported complexity and timing data, and changed the first research question from "does the approach generate valid PRISM models?" to "is the transformation algorithm and its implementation correct?" That last change sounds small. It was not. It turned a yes/no demo question into a claim that could actually be evaluated.

**Why we cut instead of added.** The special-issue reviews had shown that the intermediate Markov-model layer was the main obstacle to rigour: it doubled the semantic story without adding checkable content. Removing it let us shorten the paper and sharpen the transformation claim at the same time. The same logic drove the related-work, licence, and research-question changes: each was a credibility gap, not a missing feature.

JSS declined the paper on 3 March 2025.

## June 2025: a modelling audience

SoSyM was a better fit for a model-driven engineering paper, and the submission was recast accordingly. The paper sits between three communities — software engineering, formal methods, and model-driven engineering — and each venue reads it differently. The Springer format was the visible change. The substantive ones were about audience and claims. "Novel contributions" became "contributions." "Model transformation" became "model-to-text transformation." "Prism" became "PRISM." We added a plain-language explanation of when a DTMC, MDP, or CTMC is the right target: probabilities and rewards without time point to DTMC or MDP depending on whether interleaving is uniform or nondeterministic; properties involving time point to CTMC.

The abstract also became more precise about synthesis: "fully automated model transformation with automated verification using (parametric) probabilistic model checking and semi-automated synthesis." That was an improvement. But the introduction still claimed a "rigorous and verifiable mapping" between activity-diagram semantics and PRISM constructs, and the abstract still called the model transformation "fully automated" while promising automated verification. Those two claims were about to be tested.

**Why SoSyM, and why this rewrite.** JSS had now rejected the paper twice. SoSyM was a better venue for a contribution about modelling languages, transformations, and tooling. The rewrite was mostly framing: we did not add a new technique, but we made the paper legible to a modelling audience and softened claims that the JSS reviews had already found too strong. In hindsight, we did not soften them enough.

## January 2026: from prose to rules

The first SoSyM revision was a major rewrite. The response letter addressed 76 numbered comments from three reviewers. The title changed to "QANAD: A Model-Driven Framework for Quantitative Analysis and Synthesis of Activity Diagrams via Probabilistic Model Checking," putting the tool and the modelling framework first. The paper went to 58 pages. Section 5.2 now contained formal transformation rules, with the template-level PRISM code moved to an appendix. This was the reviewers' central demand: stop describing the transformation in prose and show the rules.

We also positioned the work within hidden formal methods, citing work on the hidden models of model checking and secret ninja formal methods. That framing did real work: it explained why the contribution was not "yet another activity-diagram translator," but a way to hide the formal model from the engineer while keeping the analysis sound.

The revision also drew a much clearer boundary around the contribution:

- The controlled natural language only specifies atomic propositions; the rest of a property follows the PRISM Property Specification language.
- The custom profile is lightweight by design, and the paper now says why MARTE was not the right fit.
- Input parameters are read-only during analysis.
- Synthesis is semi-automated: EvoChecker explores the design space, but an engineer selects a Pareto solution and adapts the diagram.
- The set of well-formedness conditions was acknowledged as incomplete at this stage, a Join/Merge confusion was fixed, and multiple-token semantics, call behaviour actions, and object flows were listed as limitations or future work.

The paper also gained a high-level workflow section and analysis times for the Markovian models. But the most important change was tonal: it stopped claiming that everything was automated and started saying which parts were automated, which were manual, and why.

![Workflow diagram of the QANAD framework. Activity diagrams, whose activities and properties carry stereotypes for probability, reliability, duration, parameters, rewards and properties, go through 1. EVL validation; invalid diagrams return for 7. modification. Valid activity diagrams undergo 2. ETL transformation into PRISM models and 3. EGL transformation into PRISM code, while 4. reference resolution produces PRISM properties. Analysis offers 5.1 PMC for qualitative and quantitative results, 5.2 pMC for algebraic expressions and 5.3 synthesis for optimal designs. 6. Update of unspecified parameters feeds the optimal designs back into the activity diagrams, and a final check either ends the process or returns to modification. A legend marks the UML metamodel and profiles in blue and the PRISM metamodel in green.](detailed_framework.svg)

*Figure 1. The detailed QANAD framework: EVL validation, ETL and EGL transformation to PRISM models and code, reference resolution for PRISM properties, and analysis by PMC, pMC and synthesis, with feedback for modification and for updating unspecified parameters.*

**Why this was the turning point.** The reviewers were no longer asking for a better demo; they were asking for a defensible scientific claim. Formal rules, a clear automation boundary, and an explicit list of what the framework does not handle were the minimum price of admission. The 76 comments were not noise — they mapped almost one-to-one onto weaknesses that had been present since the first submission.

## July 2026: soundness, and a limitation we had missed

The second revision added Section 5.4, an informal soundness argument: a walk through the rules arguing that the transformation preserves the token-based semantics of the activity diagram. It is not a mechanised proof, and the paper does not pretend otherwise. But it gives the reader a reason to believe the rules, not just a list of rules.

The same round exposed a real scope problem. PRISM modules for concurrent flows are statically allocated. If a fork's outgoing flows loop back and re-create concurrency dynamically, the generated model cannot represent that. We added a well-formedness condition to rule out this pattern and acknowledged the limitation in the conclusion. The earlier claim that dynamic concurrency was fully supported was simply wrong, and the reviewer was right to catch it.

Two other changes are worth recording because they are the kind of detail that makes a framework usable:

- A scalability discussion with pessimistic upper bounds: 3,024 states for the PAL model against 126 reachable, and 96,768 for the DC model against 266 reachable, with the gap explained by module synchronisation.
- A concrete heuristic for CTMC modelling: choose `mean_duration` at least 100 times smaller than the largest action rate so control-node transitions stay near-immediate.

The paper grew to 62 pages. It also became more honest.

**Why the paper grew again.** Soundness and scalability are not decorations; they are the two questions a sceptical reader asks about a transformation-based approach. The concurrency limitation was the most valuable finding of the whole review process: it forced us to replace a false claim with a precise precondition.

## October 2026: the revision that mostly deleted

Both reviewers recommended a minor revision. The editor's feedback highlighted the need to reconcile three things: the official OMG semantics, the denotational transformation rules, and the operational implementation. The paper had algorithms that explained the implementation line by line, and those algorithms did not map cleanly onto the rules.

The fix was to delete them. Algorithms 1–3, their line-by-line explanations, the complexity analysis in Section 6.1, and Appendix C's Algorithm 4 were removed. A concise implementation overview now points back to the formal rules in Section 5.2. Removing the operational layer removed the mismatch.

Two smaller corrections mattered:

- By the third round we were claiming a complete set of well-formedness conditions, but the paper still called them an "incomplete subset." A reviewer caught the inconsistency. The paper now says "a complete set of these conditions that our transformation rules and implementation rely on."
- The soundness section was weakened from a proof-like claim to an intuition. We cannot prove conformance to the OMG standard, and the paper now says so.

The manuscript came down to 59 pages. It was accepted on 12 November 2026.

**Why deletion was the right fix.** The need to reconcile the three semantics was not a request for another algorithm; it was a request for one coherent story. The algorithms were an operational narrative that duplicated, and occasionally contradicted, the denotational rules. Removing them left a single semantics, a set of rules, and an implementation that points back to those rules.

## Three sections that were genuinely new

The revision story is mostly about cutting and reframing, but three additions were structural rather than cosmetic:

**Parametric Markovian models background.** The first submission had no dedicated background on parametric Markov models. The SoSyM recast added a subsection on parametric Markovian models (Section 2.2.1), defining polynomials and rational functions over parameters and explaining parametric model checking. As probabilities, rewards, and timing became symbols rather than numbers, that section became what makes the design-space analysis and the synthesis story possible; without it, "parametric" is just a word in the title.

**Formal transformation rules.** The early versions described the translation through templates and prose. The first SoSyM revision replaced that with a formal rule system in Section 5.2, moving the template-level PRISM code to an appendix. This was the reviewers' central demand and the change that made the transformation auditable rather than merely demonstrable.

**BPMN in related work.** The first submission did not seriously position activity diagrams against BPMN. The JSS resubmission added a BPMN discussion in related work (Section 8.4), alongside statecharts, explaining how activity diagrams relate to BPMN and why a dedicated AD-to-PRISM translation is still needed.

The net effect was a paper that added precision without losing the engineering story.

## Acknowledgements

None of this was a solitary exercise. We are grateful to all the reviewers and editors at JSS and SoSyM who gave their time to this paper, including the anonymous reviewers whose reports were often longer and more careful than our own drafts.

We owe a particular debt to the reviewers who changed the shape of the paper:

- The JSS special-issue reviewers, who told us plainly that the paper was too long, the semantics too informal, and the contribution not yet distinct enough. Their reports produced the first real rewrite.
- A SoSyM reviewer who kept pressing for formal transformation rules and then on the dynamic-concurrency case the framework could not represent. That pressure turned a broad claim into a precise precondition.
- A reviewer who pushed on the controlled natural language, the well-formedness conditions, the automation claims, the `mean_duration` guidance, and the scalability evidence. The framework is more usable because of those comments.
- A reviewer who asked for the state-space caveat and later caught the contradiction between the response letter's "complete set" and the paper's "incomplete subset".
- The editor, whose feedback highlighted the need to reconcile the OMG semantics, the denotational rules, and the operational implementation. That led us to delete the algorithms, and the paper is clearer for it.

We also thank the guest editor of the JSS special issue for encouraging the resubmission after the first rejection.

Reviewers are usually anonymous, and we cannot name them here. But their fingerprints are on every section of the final paper.

I would like to thank my co-authors, Fang and Simon, for their work on the paper through every round of revision.

## What actually changed over three years

Four shifts stand out.

**From breadth to scope.** The first version claimed a comprehensive framework. The final version claims a model-driven framework with explicit assumptions, a defined input language, and known limitations. The second is a stronger scientific object.

**From "fully automated" to a division of labour.** Model transformation, probabilistic model checking, and parametric model checking are automated. Synthesis is semi-automated. The engineer still chooses among trade-offs. Saying this clearly did not weaken the paper; it made the evaluation credible.

**From a verifiable mapping to a soundness argument.** The JSS version asserted a rigorous mapping. The SoSyM revision replaced assertion with rules. The second SoSyM revision added an argument that the rules preserve the token semantics. The third admitted the argument is not a proof of OMG conformance. Each step gave up a little rhetorical force and gained a lot of trust.

**From addition to subtraction.** The first SoSyM revision added formal rules and grew to 58 pages in Springer format. The second added soundness and scalability analysis and grew to 62. The third removed the algorithms and complexity analysis and came down to 59. The final revision was mostly deletion, and it was the one that got the paper accepted.

## What we would tell the earlier version of ourselves

1. **A reviewer asking for a proof is usually asking you to state what you can and cannot prove.** The soundness discussion only became useful once it stopped overclaiming.
2. **"Fully automated" is a contract.** If a human chooses a Pareto solution or adapts a diagram, say so. Reviewers will find the manual step anyway.
3. **Formal rules are a communication device, not just a review requirement.** The rules made the paper easier to explain, evaluate, and implement.
4. **The last revision is often the one where you delete things.** The algorithms were not wrong, but they created a third semantics that had to be reconciled with the other two. Removing them was the cleanest fix.
5. **Venue fit is part of the argument.** The SoSyM version foregrounded the modelling language, the transformation, and the tool; the JSS version foregrounded verification. The technical core was the same, but the frame changed what counted as a contribution.

The paper that emerged is narrower than the one we first submitted. It is also the one we can defend.
