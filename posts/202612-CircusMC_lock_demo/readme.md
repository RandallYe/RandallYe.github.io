---
title: "CircusMC: four tools, one question: what can happen next?"
---

# CircusMC: four tools, one question: what can happen next?

*Small locks, explored with CircusMC's animator, model checker, graph export and refinement checker.*

![Four small drawings. In the first state graph, one path is marked. In the second, every circle is filled. In the third, every circle and arrow is drawn. The fourth shows the small graph of a specification beside the larger graph of a lock.](four-tools.svg)

Two programs share a printer and must never both be inside.
**[Open the interactive page](circusmc-three-locks.html)** to try it.

- **Look, then take**: broken, both programs get inside.
- **Take, then look**: stuck, each waits for the other.
- **Look and take in one step**: holds, in all 33 configurations.

A last part compares four more locks with a specification, and shows what a traces
check misses.

The page runs its own small copy of the step rules. Its results match CircusMC's recorded
output for these models.

CircusMC is part of my work on
[Circus model checking and refinement](/research-projects/circus-model-checker/).
