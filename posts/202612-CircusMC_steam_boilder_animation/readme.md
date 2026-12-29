---
title: "Steam boiler control: an animated Circus model"
---

# Steam boiler control: an animated Circus model

*One run of a steam boiler control program specified in Circus, animated over 14 cycles and all five modes.*

![Still from the animation at the start of cycle 8. Pumps 1, 2 and 4 pour into the boiler and pump 3 has failed. The true water level is 39, the last sensor reading was 34 and the expected range is 27 to 51. Beside the boiler are the Timer, Analyser, Controller and Reporter processes.](steam-boiler-cycle-8.png)

This animation plays one run of a steam boiler control program, specified in
**Circus**, a language that combines Z and CSP. It covers 14 cycles and all five modes:
initialisation, normal, degraded, rescue and emergency stop.

<iframe src="steam_boiler_story.html"
        title="Animated run of the steam boiler model"
        width="100%" height="900" style="border:0" loading="lazy"></iframe>

[Open the animation on its own page](steam_boiler_story.html)

## What you see

- **The boiler**: water level, steam, pumps and valve.
- **Four processes**: Timer, Analyser, Controller and Reporter, with the events between them.
- **A timeline** of the whole run. Add `#cycle-8` to the animation's address to link to a cycle.

## Where the run comes from

The boiler's behaviour, including its faults, is scripted. The control program's steps were
recorded from the model with the model checker CircusMC: 1064 steps, 162 of them hidden
events between processes. In all 14 cycles, the outputs agree with a separate
implementation of the same rules in Python.

This is one run, not a proof about all runs.

## Background

The problem was set by J.-R. Abrial. The model is based on Jim Woodcock's Circus
specification and on my PhD thesis (University of York, 2016), with later corrections.

CircusMC is part of my ongoing work on
[Circus model checking and refinement](/research-projects/circus-model-checker/).
