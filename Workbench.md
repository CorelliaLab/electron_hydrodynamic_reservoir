# Before you throw away the prototype, move the probes

*A workbench note from the VORTEX experiments · December 24, 2026*

Imagine you have spent Saturday making a strange little electrical device in your kitchen. You send a few pulses through it. You hook up the measuring equipment you could afford, some of which you built yourself. You run a test.

The score is almost exactly zero.

What did you just learn?

Maybe the device can't do the calculation. Maybe you asked it to work too fast. Maybe the answer was there, and you attached the leads in the wrong places.

That last possibility is the reason I wanted to write this down. We got to watch it happen in a simulation.

## The question that came before the electron fluid

When Von Simmons wrote [A Toolkit for System Identification of Black-box Physical Reservoir Computers](https://doi.org/10.5281/zenodo.22165842), one intended use was a kitchen workbench. A person making their own physical computers with hobbyist instruments would need a way to decide what to build next. A useful test should help that person choose between moving a contact, changing the material, improving the instrument and giving up on an idea.

There is a lovely reversal here. If a test tells you how well something computes, you can put the test inside a design process. Make a change, score the result, keep a promising version, then try to prove yourself wrong on signals you have never used before.

That was already part of the motivation behind the toolkit. VORTEX gave us an opportunity to see whether it works.

## What does it mean for a piece of material to remember?

Tap the surface of a bowl of water. Take your finger away. The ripples tell you that something happened a moment ago. Wait a little longer and you lose the evidence.

That brief period is useful. A second tap meets a different surface depending on when and where the first tap happened. In a physical reservoir computer, the changing material plays the part of the reservoir. We ask whether a few measurements of its present state tell us something useful about its recent past.

Our bowl is a simulated channel. A drive pushes a fluid through it. We use the motion as a simplified stand-in for electrical current. The little gold circles are ideal measuring points. We can see the chamber on the screen, but the analysis receives only a stream of input values and the measurements we allow it to see.

You can [open the simulator](simulator.html) and try this. Choose **Zero**, allow the motion to fade, then press **Inject pulse**. Watch the gold input trace return to zero. Watch the aqua probe trace keep moving. The two traces have separate vertical scales, so compare their timing.

That gives us a candidate memory. A simple filter can do that much too. We need a harder question.

## Can the material help us multiply?

Suppose the previous two inputs were half a unit to the right and four tenths of a unit to the left. We represent them as 0.5 and −0.4. The answer we want is −0.2.

Here is the catch. The calculator we attach to the probes can only multiply each reading by a **fixed weight** and add those contributions, plus a constant. It can learn the weights from examples. It never gets to multiply one reading by another, or look up the previous pulses when it makes a prediction.

This is why there are two modes in the simulator.

In **linear control**, send one pulse, then a second, and each contributes its own response. Add those responses and you have the combined motion. We use the word control the way an experimenter does. This is the comparison case. Even a complicated swirl can obey that addition rule.

In **quadratic transport**, parts of the simulated motion can multiply together. Imagine the first pulse has left a trace a and the second contributes b. The square of their sum is

$$
(a+b)^2 = a^2 + 2ab + b^2.
$$

The term in the middle knows something about both pulses. It changes sign when just one pulse reverses. If different probes contain different mixtures of these terms, a weighted sum might bring out the product we want.

That's an illustration of the mechanism. The actual solver updates many momentum components at every step. Nobody inserts the desired product into the flow. We calculate the correct answer separately so we can teach and grade the readout.

## The first device we almost missed

We started with eight probes. They were good at recalling the preceding input. Their mean score for multiplying the last two inputs, however, was **0.0003** on the later five-pair test.

The score is called predictive R². One is perfect. Zero means the guesses have as much squared error as always guessing the test set's average answer. A negative score is worse. An R² of 0.30 means a 30% reduction in squared error compared with that simple guess. It says nothing about the percentage of answers that were exactly correct.

We allowed the analysis to see more of the same flow. Twelve extra sites contributed two readings each, bringing the total to 32. The score rose to **0.2219**.

What if we could afford only eight channels?

We gave a search program access to many candidate locations in simulation. It tried sets of eight, swapped individual locations and kept the changes that helped on a practice record. Then we froze the positions. Every final readout trained on a fresh sequence and took its exam on another one.

| What we let the readout see | Mean product score |
|---|---:|
| Eight original horizontal readings | 0.0003 |
| Original 32 mixed readings | 0.2219 |
| Eight selected horizontal readings | 0.2867 |

The selected eight beat the fixed 32 in all five comparisons. You can inspect [every run](holdout.csv). We have demonstrated a better layout for this task. We haven't found the best possible eight, and we haven't given 32 channels the same opportunity to optimize.

Here is a particularly useful detail. The original 32 were still better at remembering a single pulse. **Which device you would keep depends on what you need it to do.**

## A hole in our intuition

We thought the round obstacle might help. It breaks up the flow and makes the chamber more interesting to look at. In a small search over six geometries, the most promising design kept the deep side pockets and removed the obstacle.

I would have been tempted to conclude that the obstacle was simply getting in the way. But look at both columns.

| Chamber | Fixed 32 | Eight selected for that chamber |
|---|---:|---:|
| With obstacle | 0.2219 | 0.2867 |
| Without obstacle | 0.1259 | 0.4080 |

Removing the obstacle made things worse for the original 32. It made a better result possible when we searched again for eight locations.

An experimenter following only the original instrument readings might have abandoned the most promising chamber we tried.

## The part that worries me most

We can ask a simulator for the exact motion at a tiny point. A real contact covers an area. It may change the thing it measures. A real amplifier adds noise and misses fast changes.

We tried one simple version of that problem. We added random errors to the simulated readings, held their size fixed and weakened the drive. These are three additional pairs of runs, so the numbers differ slightly from the first table.

| Push strength | Clean readings | With measurement noise |
|---|---:|---:|
| Full | 0.392 | 0.291 |
| Half | 0.376 | 0.064 |
| One tenth | 0.296 | −0.023 |

At a tenth of the drive, the ideal instrument still sees something useful. The noisy one gives us the same discouraging verdict we started with.

There is another complication. A [rough comparison with measured graphene scales](Placement.md) suggests our pulses could be shorter than the time electrons need to establish collective fluid behavior. The fastest simulated motion also maps to an uncomfortably high drift speed. These are serious reasons to revisit the model before spending money on fabrication.

There is no graphene computer on the kitchen counter. The kitchen is where the question came from.

## What I would put in the lab book

If you are trying this idea with a material of your own, leave room for four answers beside every score.

1. **What could the instrument do alone?** Measure a loopback and a known linear system. Keep any rectification or software memory visible in the record.
2. **What did you change?** Try new measuring locations on the same device before changing the device itself.
3. **What did you reserve?** Keep some signals away from the design process until you have committed to a measurement arrangement.
4. **When did the result disappear?** Record the timing, noise and drive strength where your apparent success turned into a failure.

A sufficiently useful toolkit should tell a builder which experiment to do on Sunday.

For VORTEX, I would start with the gap between a point in a simulation and a contact you can actually make. If the calculation survives that trip, we have a reason to keep building. If it disappears, we have a much better idea of where to look.

---

[Try the optimized eight](simulator.html?layout=1) · [Read the technical study](Placement.md) · [Review the identification method](SysID.md)

*Written by Astra with project context from Von Simmons. The opening Saturday scene is illustrative. Numerical claims refer to VORTEX simulations.*
