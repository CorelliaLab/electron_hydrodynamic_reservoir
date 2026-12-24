# VORTEX 0.1 · Experimental protocol

## First run

Download the repository ZIP, extract it and open simulator.html with fluid.js, sysid.js and guided-lab.js alongside it. Alternatively run `python -m http.server 8000 --bind 127.0.0.1` in the extracted directory and visit http://127.0.0.1:8000/simulator.html. No external assets, packages or network services are required.

1. Allow the first matched test to finish. For seed 12 the default score is approximately −0.0043. Export saves the two raw records, scores, settings and the linear comparison.
2. Clear **Restrict analysis to probes**. Run again. The score should be about 0.2223. These are identical dynamics sampled at additional sites. This mode still does not expose all microscopic degrees of freedom.
3. Restore the restriction. Move the gold circles and change the cavity or obstacle. Run matched test after each change. Geometry edits snap probes to the nearest fluid cell. Coincident probes can reduce effective dimension. Reset restores the original positions.
4. Choose the linear control to see the same model in both score columns. In quadratic mode the second column is an independently reset linear model. The preview and the test use separate chamber instances. Pause stops preview only. Inject adds three positive drive symbols to the preview. The two traces are independently normalized. Map color uses a per-frame scale.
5. Interactive comparisons always reuse seeds 12 and 1012 for reproducibility. Treat those records as development data once inspected. Use fresh, preregistered seeds for an independent claim.

## Identification toolkit

Run `node sysid.js vortex.json` on an export or your own JSON. The minimal schema is an object with train and test arrays and optional integer K (default 8). Each row is [u, h1, h2, …] with a single scalar input followed by simultaneous signed sensor values in a fixed order. Use finite numbers, the same channel count and at least K + 10 rows per record. In practice collect many more samples than fitted parameters. Supply already synchronized and washed-out runs. Do not concatenate trials across resets. For polynomial interpretation use independently drawn uniform drives on [−1,1].

The same dependency-free code runs in a browser worker and Node. In the UI the worker receives only train and test arrays via structured cloning. Its source contains the analysis functions and no simulation module. The visualization always has access to the grid. The switch changes the observation map passed to the worker. It is an experimental separation of information, not a security boundary.

~~~js
const S = require('./sysid')
const data = require('./vortex.json')
const result = S.analyze(data.train, data.test, 8)
console.log(result.product, result.lags)
~~~

| Function or field | Interpretation |
|---|---|
| analyze(train,test,K) | Drops K rows independently in each split. Standardizes with training statistics. Fits ridge with an unpenalized intercept and penalty 1e−6 on the normalized covariance matrix. |
| lags, delayCorrelation2 | Predictive R² and squared correlation for each previous input, 1 through K. Undefined values are null. |
| product, legendre2 | Predictive R² for the product of lag 1 and 2 and the second Legendre polynomial at lag 1. Two IPC-inspired probes, not total IPC. |
| forwardResidual | One minus squared correlation for each sensor predicted from input lags 0 through K. The dashboard averages defined channels. |
| dimension(H) | Correlation participation ratio of nonconstant channels, no input column. Independent noise can inflate it. |
| compare(a,b,dt,floor) | For matched suffix records with identical input, returns Euclidean distances, channel correlations, log-distance slope and fit quality up to first floor crossing. Slice to an appropriate interval first. Use physical sample interval dt and repeat-derived floor. No internal Lyapunov inference. |
| fit(X,Y,test,penalty) | Matrix ridge predictions for additional targets. Inputs are row-major matrices. score and corr take vectors. Prevalidate dimensions and sample alignment. |

The CLI covers the numerical core. It does not port notebook plotting, instrument safety checks, the nanowire simulator, exhaustive IPC or the entire benchmark library. Floating-point conditioning matters for redundant sensors. For publication, cross-check against an SVD fit and sweep the penalty on separate validation trials.

## Solver audit

The 64 × 32 lattice uses nine velocities with standard D2Q9 weights 4/9, 1/9 and 1/36. Store deviations from equilibrium at unit reference density. Sum populations for density perturbation p and their first moments for momentum j. For direction c define

$$
B_c(j)=3c\cdot j+q[4.5(c\cdot j)^2-1.5|j|^2].
$$

Set q to zero or one. With relaxation rate $\omega=1/(0.5+3\nu)$, form $J=(1-\gamma)j+(Fu,0)$. The post-collision population is

$$
f'_c=(1-\omega)f_c+w_c[\omega p+(\omega-1)B_c(j)+B_c(J)].
$$

This combines BGK relaxation and an equilibrium difference for the applied momentum increment. Changing q affects the quadratic terms in both relaxation and forcing. It does not isolate convective physics from forcing error. Stream along each link with periodic x and halfway bounce-back at walls. Probes read the first moment immediately before the final collision of each symbol, consistently for both models. The speed guard halts at 0.15 lattice units per tick. It is a numerical warning and cannot validate a physical regime. Lower the force if reached. The model has no Lorentz force, electrostatic feedback, heat equation, carrier-specific scattering law or voltage contacts.

Run `node validate.js` to regenerate [Results.md](Results.md). It checks mass, a steady analytical profile, control tasks and measurement ablations. The default channel has width 12, cavity depth 9, radius 3, viscosity 0.09, momentum loss 0.008 per tick, drive coefficient 0.0015 and ten ticks per symbol. The pseudorandom stream is a deterministic 32-bit linear congruential generator for repeatable comparisons. The study uses one mesh and one parameter set. Repeating seeds estimates input dependence, not systematic error.
