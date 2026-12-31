---
title: "Steam boiler control: from a Circus model to a C++ program"
---

# Steam boiler control: from a Circus model to a C++ program

*How the program was made from the model, and how its behaviour is checked against it.*

An [earlier post](/posts/steam-boiler-circus-animation/) animated a **Circus** model of a steam
boiler control program. There is now a C++ program that does what the model says. Below it
controls a simulated boiler. Choose what goes wrong, and watch how the program reacts.

<iframe src="steam_boiler_control.html"
        title="The C++ control program with a simulated steam boiler"
        width="100%" height="900" style="border:0" loading="lazy"></iframe>

[Open the page on its own](steam_boiler_control.html)

About every five seconds the boiler sends one line of text: water level, steam rate, pumps and
repairs. The program answers with one line: its mode, its orders and the failures it has found.
It sees nothing else. The page shows eleven recorded runs.

## The idea: a program in the shape of the model

The model has four processes: Timer, Analyser, Controller and Reporter. A process has a state,
and in each state it accepts some events and refuses the others. The C++ program is built from
the same four parts, and each part has the same shape: a value with one function.

```cpp
// The Timer after the event, or nothing if it refuses the event
std::optional<Timer> after(Event e) const;
```

There are no threads, no clock and no hidden state in these parts. That is the main idea, because
it makes the program comparable with the model: ask `after` about every event in every state, and
you know everything that the part can do.

## A small example: the Timer

In the model, the Timer starts a cycle and then lets five seconds pass, for ever. It counts up,
from 0 to 4 (slightly shortened):

```text
Timer  = time := 4 ; TCycle
TCycle = time := (time + 1) mod 5 ;
         (if time = 0 then startcycle → Skip else Skip) ;
         clocktick → TCycle
```

The program counts down the seconds that are left:

```cpp
std::optional<Timer> after(Event e) const {
    Event expected = ticks_left == 0 ? Event::startcycle : Event::clocktick;
    if (e != expected) return std::nullopt;
    Timer next;
    next.ticks_left = ticks_left == 0 ? 5 : ticks_left - 1;
    return next;
}
```

Inside, the two are different. From outside, nobody can tell them apart. This is the freedom that
refinement gives: the program may store its data in its own way, as long as its behaviour is one
that the model allows.

## How the program was made

The C++ code is not generated from the model. It was written one part at a time, and compared
with the model along the way:

1. **Timer and Controller**, which have few states: 6 and 65 in the program.
2. **Reporter**, which collects sets of failures and repairs and puts them in order.
3. **Analyser**, which calculates the water level and finds the failed units.
4. **The four parts together.** In the model they talk through hidden events. In the program these
   exchanges happen inside one function call.
5. **A driver**, which decides what to do if a message is missing, early or unreadable. It has a
   Circus model of its own.
6. **A thin outer layer**, which reads and writes the text and asks the clock.

## How the behaviour is checked

Watch the model and the program from outside. The program behaves as the model expects if two things
hold after every sequence of events:

- **It does nothing extra.** Every event that the program can do next, the model can do too.
- **It does not get stuck.** The program refuses an event only if the model may refuse it, and it
  never works for ever without an answer.

Without the second rule, a program that does nothing would be correct. In CSP and Circus this is
called *failures-divergences refinement*.

### Compare states, not runs

A run has no end, so runs cannot all be compared. Pairs of states can. For the Timer there are only
six, if internal steps are left out:

| After | `time` in the model | `ticks_left` in the program | Both accept only |
|---|---|---|---|
| the start | 0 | 0 | `startcycle` |
| `startcycle` | 0 | 5 | `clocktick` |
| second 1 | 1 | 4 | `clocktick` |
| second 2 | 2 | 3 | `clocktick` |
| second 3 | 3 | 2 | `clocktick` |
| second 4 | 4 | 1 | `clocktick` |

After second 5 both are back in the first row. So six rows cover every run, however long. The
model checker CircusMC does this comparison. If the program could do something that the model
cannot, it would show the events that lead there.

### Use symbols for numbers

The Analyser works with levels and steam rates, so it has far too many states for a table. Its C++
functions are therefore templates. This one checks a sensor:

```cpp
template<class N, class B>
constexpr void CheckAndAdjustSensor(Sensor<N, B> &s, N reading) {
    s.failed = s.failed || reading < s.expected.lo || reading > s.expected.hi;
    s.adjusted = {choose(s.failed, s.expected.lo, reading),
                  choose(s.failed, s.expected.hi, reading)};
}
```

In the program, `N` is a whole number. In the check, `N` is a symbol, and the same code writes down
a formula instead of calculating a result. The solver Z3 then looks for a reading where this formula
breaks the rule in the model. There is none. So if the program and the model agree before a step, they
agree after it. They agree at the start, and therefore after any number of steps.

### Check the parts, then join them

Refinement survives parallel composition and hiding: if each part refines its process, the parts
together refine the whole model. So the large system never has to be compared in one piece.

### Check the checks

A check that accepts everything would be worthless. So the same checks also run on programs with
deliberate errors, and have to refuse them:

- A Timer with four seconds in a cycle breaks the first rule.
- A Controller that does not accept a failure in normal mode never does anything wrong. It only gets
  stuck, so it passes the first rule, and the second one finds it.

## What has been checked

| Part | Compared with the model by |
|---|---|
| Timer, Controller | complete graphs, in both directions |
| Reporter | complete graphs for sets of at most one unit; the order of units for all sets |
| Analyser | Z3, one operation at a time, for all inputs and all constants that the program accepts |
| The four parts together | an argument, complete graphs for six small scenarios, and tests on 200,000 random cycles |
| Driver | complete graphs for a few values, in both directions; a test with every value |
| Text and clock | tests only |

The program has also controlled thousands of simulated boilers. In each of four tests with 1,500
random boilers without a fault, it reported no failure and never stopped a boiler.

## What this does not show

- **It is not a complete proof.** It is a refinement argument with machine-checked steps. Written
  arguments join these steps, and no theorem prover has checked them.
- **The compiler and the checking tools are trusted.**
- **A correct program can follow a wrong model.** The checks say that the program does what the model
  says, not that the model is right or that a real boiler would be safe.

## Background

The problem was set by J.-R. Abrial. The model is based on Jim Woodcock's Circus specification and on
my PhD thesis (University of York, 2016), with later corrections.

CircusMC is part of my ongoing work on
[Circus model checking and refinement](/research-projects/circus-model-checker/).
