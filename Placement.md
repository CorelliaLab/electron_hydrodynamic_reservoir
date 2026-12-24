# Eight probes and a two-pulse computation

## What the switch does

The linear control keeps geometry, viscosity, drag, pulse timing and sensing fixed. If pulse A alone gives a signed response a, and B alone gives b, both together give a+b when starting at rest. Flow can spread, circulate and decay. A linear readout can use that memory to recall a previous signal.

The quadratic model also retains products of momentum components in the lattice equilibrium and force update. Squaring a combined signal gives a² + 2ab + b². The cross term illustrates how one signal can change the response to another. Nobody explicitly multiplies previous inputs for the readout. The product of the two preceding symbols is used only as a training and evaluation target. Quadratic describes terms in a single update. Repeated updates can generate far richer behavior. Both are simulations. Control here means the baseline in a controlled experiment.

## Frozen-layout test

We optimized eight single-component measurements for delayed-product prediction. Each signed sample is the local x momentum in a simulated cell. An electrode would instead be a finite electrical contact with a transfer function and possible back-action.

| Geometry and sensors | Clean R² | Noisy R² |
|---|---:|---:|
| Original chamber, original eight | 0.0003 | 0.0003 |
| Original chamber, original 32 | 0.2219 | 0.1800 |
| Original chamber, optimized eight | 0.2867 | 0.2217 |
| Obstacle removed, original 32 | 0.1259 | 0.0757 |
| Obstacle removed, reoptimized eight | 0.4080 | 0.3134 |
| Obstacle removed, noise-aware eight | 0.3830 | 0.3299 |

Means of five paired test records from [holdout.csv](holdout.csv). Each optimized clean layout improved on the 32-channel reference in its own chamber for all five seeds. The corresponding linear controls for the two clean optimized eights averaged −0.0140 and −0.0072. Negative held-out R² means a loss to the test-mean predictor. No diagnostic channels are given to the selected eight. The search itself had access to a large bank of candidate measurements.

The comparison is against a fixed reference. A similarly optimized set of 32 might outperform either layout. The original chamber's mixed sensors retained better one-step recall, around 0.997 versus 0.968 for the optimized eight. This is task specialization. Notice that removing the obstacle degraded the original 32-channel score even as the newly optimized eight improved. Geometry and sensing should be evaluated together. The experiment does not isolate a causal benefit from removing an obstacle at fixed probe positions.

## Reproduce

Run from the repository root with Python 3.11+, NumPy 2 and Node 20+.

~~~sh
python search.py
node holdout.js
node drive.js
~~~

The saved [designs](designs.json) allow skipping search. Run the two Node scripts against those frozen coordinates to reproduce the tables. Each cell index is 64y+x measured from the upper left. The browser presets use the stored locations with the original demo seeds 12 and 1012. **Load and test** restores default physics, switches to eight channels, preserves the noise toggle and runs the selected layout. The noise-aware preset specifies how locations were chosen. Tick the noise checkbox separately to perturb the observations.

1. [sample.js](sample.js) records every upper-half fluid cell to avoid mirror duplicates. The reference includes the original eight plus 24 fixed samples. After 80 washout symbols, each record has 1,024 observations. The first eight are excluded from scoring to align histories.
2. [search.py](search.py) uses seed 303 for readout fitting and 404 for layout validation. It caches train and validation second moments for fast scoring with the same standardized ridge objective as the toolkit. A greedy search from an empty set and nine single-cell starts adds probes then swaps individual locations for up to six passes. Sites must be at least three cells apart. This is a heuristic, with no global optimality claim.
3. Six (cavity depth, obstacle radius) pairs were tried. The best validation pair was (9,0). A separate search on this geometry uses independent uniform additive sensor noise bounded by 0.0001 lattice units in fitting and validation. The imposed noise level is illustrative.
4. [holdout.js](holdout.js) refits the actual SysID readout independently for each frozen layout using seeds 5001–5005. Evaluation seeds are 6001–6005. Noise seeds are 7001–7005 and 8001–8005. Evaluation is paired across models. Five records quantify input sensitivity on one discretization. They provide no independent evidence of material behavior.
5. [drive.js](drive.js) uses an additional three record pairs with seeds 15001–15003 and 16001–16003. It fixes the clean-selected open layout and sensor-noise amplitude while varying the force coefficient. Full records are in [drive.csv](drive.csv).

## Why the hardware question remains open

| Drive relative to default | Mean peak lattice speed | Clean R² | Noisy R² |
|---|---:|---:|---:|
| 1 | 0.07381 | 0.3924 | 0.2912 |
| 0.5 | 0.03694 | 0.3756 | 0.0636 |
| 0.1 | 0.00739 | 0.2959 | −0.0232 |
| 0.025 | 0.00185 | 0.0878 | −0.0208 |

The clean score hides the cost of extracting weak products. In the weak-drive limit, a leading quadratic response falls fourfold when drive halves. Noise and conditioning can dominate even when a noiseless decoder still works. These rows use fresh seeds, so the first row differs from the five-pair study.

### A dimensional consistency check

[Palm et al., Science (2024)](https://ethz.ch/content/dam/ethz/special-interest/phys/solid-state-physics/spin-dam/documents/publications/Publications2024/2024_palm_science.pdf) report room-temperature graphene current imaging. They discuss order-of-magnitude electron–electron and momentum-relaxing paths of 0.2 and 1 µm and use a 0.28 µm vorticity diffusion length in a comparison. These are approximate scales, not a jointly fitted parameter set for our geometry.

Try matching only that diffusion length. The model gives sqrt(0.09/0.008) ≈ 3.35 cells, suggesting 84 nm per cell and a roughly 1 µm channel. With a [representative Fermi velocity](https://iopscience.iop.org/article/10.1088/1361-648X/ad46bc) of 10⁶ m/s, the two collision times would be about 0.2 ps and 1 ps. Matching momentum loss of 0.008 per tick to 1 ps gives about 8 fs per tick, or 80 fs per symbol. This is shorter than the estimated local equilibration time. A peak lattice speed of 0.074 would then correspond to about 770,000 m/s, a large fraction of the Fermi velocity. The near-wall probes also sample very fine spatial structure. These estimates expose a conflict with treating this run as a locally equilibrated, low-drift electron fluid.

Before fabrication, re-discretize for a drive slow relative to local equilibration, low drift and measured scattering lengths. Benchmark a finite-contact electrochemical model against an actual channel. Test the signed response against contact loading, heating, detector bandwidth and measured noise. If a compatible regime cannot preserve the product term, stop the hardware path or investigate a different substrate. No electrical layout or fabrication release is justified by these runs.
