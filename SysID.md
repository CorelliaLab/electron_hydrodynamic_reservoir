# What can a pair of terminals tell us about a computer?

### A revised monograph on black-box identification of physical reservoirs

Based on Von Simmons, [A Toolkit for System Identification of Black-box Physical Reservoir Computers](https://doi.org/10.5281/zenodo.22165842), manuscript dated August 29, 2026. This independent AI-assisted technical review and reimplementation neither replaces the deposited version nor implies external peer review. Source references below use the manuscript's numbering where helpful. The review concentrates on identification and inference. It does not certify every supplementary derivation.

## 1 · A narrower claim with a stronger experiment

An engineer receives an object with accessible terminals. The useful question is whether its responses make a specified function of past inputs easy to recover. State which input distribution, clock, sensor precision, preprocessing and readout are allowed. A resistor can pass an identity task. A delay line can recall yesterday's input. A memoryless square-law detector can square today's signal. None alone solves the product of two independent past inputs using only a linear instantaneous readout. This makes that product a useful first discriminant.

Write the unknown system as

$$
x_{t+1}=F(x_t,u_t),\qquad H_t=G(x_t,u_t)+\epsilon_t,\qquad \hat y_t=b+w^T H_t.
$$

Fix the sample phase relative to the drive. Here a row includes the current symbol and the probes sampled during that symbol. The readout gets only its simultaneous probes. An appended delay bank gives the instrument memory and must be scored as a separate system. A nonlinear sensor can itself perform computation.

Suppose an unobserved second state follows $z_{t+1}=z_t$, entirely decoupled from the measured circuit. Its initial condition survives forever. Removing that state leaves every possible output unchanged. Even infinitely many ideal input-output records cannot decide which implementation was delivered. This constructive counterexample sets the boundary of identification. We can demonstrate accessible performance and detect violations of reproducibility. A finite pass cannot certify global internal state uniqueness. Conversely, a failed probe configuration does not rule out a useful substrate.

## 2 · What the primary sources actually support

### Is disorder important? Is chaos necessary?

There are three different hypotheses. Irregular connectivity can diversify responses. A trajectory can be sensitive to initial conditions. An ensemble can have particularly useful operating points near a transition. They require different measurements. A random matrix sampled once remains fixed throughout a trial. It can define a strictly contracting dynamical system. A deterministic circuit can have chaotic trajectories.

[Maass, Natschläger and Markram (2002), particularly Fig. 2 and its discussion](https://people.engr.tamu.edu/rgutier/web_courses/cpsc636_s10/maas2002liquidStateMachines.pdf) use heterogeneous spiking microcircuits and explicitly describe a useful regime without chaotic amplification. Their separation and approximation arguments concern a family of filters and readouts. The word stable in the title concerns computation without waiting for stable attractors. It does not require a positive driven Lyapunov exponent.

[Legenstein and Maass (2007)](https://igi-web.tugraz.at/people/maass/PDF/166.pdf) do find that proximity to a transition predicts good parameter settings in their tested circuit family. That is a substantive reason to retain sweeps across dynamical regimes. It is insufficient to rank every realization or infer a universal optimum. [Grigoryeva and Ortega (2018)](https://www.sciencedirect.com/science/article/pii/S089360801830251X) establish approximation results for classes of echo state networks and fading-memory filters. A single finite found object with eight outputs and a linear readout has at most nine independent affine features including bias. It cannot span an unrestricted target family.

**Replacement for the opening claim.** A disordered or deliberately structured substrate may convert temporal inputs into diverse, reproducible responses. A trained readout exploits the transformations present in those responses. We assess useful separation, forgetting and repeatability under the intended drive and compare performance across regimes.

### Carroll, Goldmann and the convergence experiment

The manuscript's [16] is N. Carroll and K. Conboy on pandemic work practices. The intended source appears to be [T. L. Carroll (2020), Fig. 1 and surrounding discussion](https://arxiv.org/pdf/2012.01409). The recollection about local instability is well founded. Carroll examines a maximum exponent and local one-step expansion and gives cases where approaching instability hurts computation. Finite-time expansion can coexist with long-run contraction. Calling each expansion a transient loss of the global echo state property overstates the inference.

[Goldmann et al. (2020), Eqs. 17–19](https://arxiv.org/pdf/2006.06322) are closer to the replica protocol. They drive two numerical systems from distinct initial conditions and have access to state histories, using distances over delay intervals. Measuring projected terminal signals adds an observability assumption. The notebook's ±0.05 threshold and a universal interpretation of a near-zero slope do not follow from these papers.

For matched suffixes calculate $d_t=\|H^A_t-H^B_t\|_2$. Fit log distance against physical time only over a prespecified interval above the repeat noise floor and below saturation. Report time units, interval, sample count, slope, residual shape and goodness of fit. Use several prefixes and multiple common suffixes including zero where appropriate. A flat trace could reflect a hidden mode, saturation or instrument noise. A negative slope supports decay in the observed directions over that window. The function compare deliberately returns no chaos label. A true tangent-space test in a known simulator would propagate and repeatedly renormalize small perturbations under the same drive. That experiment remains distinct.

### Love et al. and the direction of prediction

[Love et al., Physical Review Applied 20, 044057 (2023), Eqs. 2–4 and Fig. 1](https://backoffice.biblio.ugent.be/download/01HDZW0WCGCAT9TQJDP1AB78TT/01HDZW2NM4NVWX20CPRDFHY9G0) use a linear history model for each sensor. The manuscript retained the complement of squared correlation but exchanged predictors and targets.

| Question | Regressors | Target |
|---|---|---|
| Forward linear predictability | Current and earlier inputs | One sensor now |
| Linear memory at lag k | All current sensors | One earlier input |
| Nonlinear temporal capacity | All current sensors | A specified nonlinear history function |

For the first row fit $\hat H_{t,i}=c_i+\sum_{j=0}^K a_{ij}u_{t-j}$. Report $1-\operatorname{corr}^2(H_i,\hat H_i)$ on independent data, leaving constant cases undefined. A short history, drift, unmodelled inputs and noise inflate this residual. Sweep K to a plateau and estimate repeatability before interpreting it. A linear leak with coefficient 0.7 still has omitted history beyond eight symbols. This is why the synthetic check uses 32.

## 3 · Counterexamples that should travel with the toolkit

1. **Spectral radius.** A two-by-two matrix with all entries 0.9 has eigenvalues 1.8 and 0. Bounding individual entries fails. For a standard update with a 1-Lipschitz activation, induced spectral norm below one is sufficient for contraction. A large norm alone is inconclusive. An upper triangular matrix with diagonal zero and upper entry 2 has norm 2 and square zero. In a feedforward two-stage update it forgets initial conditions within two steps.
2. **Invisible separation.** Two responses (1,0) and (−1,0) have equal norms but vector distance 2. A common scalar magnitude erases the change. For a scalar wire the same reduction gives absolute value and creates harmonics. Preserve signs through readout and take a norm only after subtraction for distance.
3. **Spurious nonlinearity.** For independent centered inputs and $x_t=0.7x_{t-1}+0.3u_t$, the population squared correlation at lag k is $(1-0.7^2)0.7^{2k}$. At lag ten its complement exceeds 0.999 despite exact linearity. Squaring the state creates cross-products through the cross terms of the square. The [reproducible run](Results.md) separates these cases.
4. **Redundancy.** A sensor and its negative provide one linear direction. The upstream Python code already uses absolute cosine similarity. My initial criticism of the implementation on this point was wrong. Even perfect pairwise diversity cannot prove statistical independence. Two sensors and their sum live in a plane. Center channels, remove constants, standardize if units warrant it, then report the correlation participation ratio $(\mathrm{tr}\,C)^2/\mathrm{tr}(C^2)$. Tiny independent noise can inflate this measure. Check repeated trials and retain raw amplitudes.
5. **Metric ambiguity.** Predictions twice the target have squared correlation one and predictive R² zero for centered targets. Use explicit names. Predictive R² equals one minus test squared error divided by test centered sum of squares. Keep negative values. A score below zero loses to the test mean.

## 4 · An identification procedure

**Define the experiment.** Specify source impedance, grounding, bandwidth, sampling phase, admissible input range from device information, and stop conditions. A distortion sweep cannot establish electrical safety. Record zero input, a direct loopback and a known linear network. Use signed samples and preserve channel units. Check harmonics against the source and acquisition chain, including clipping and aliasing. A Lissajous ellipse can arise from linear phase lag.

**Separate reproducibility from memory.** First repeat the same prefix and suffix to measure sensor variation. Then vary the prefix and keep the suffix identical. Compare distributions of vector distances against repeated identical histories. Report a time to rejoin the repeat envelope at the chosen tolerance. Use driven and quiet suffixes. Echo-state uniqueness concerns the state selected by input history. Fading memory concerns continuity with diminishing sensitivity to distant differences. Tests at finitely many histories are probes of those properties.

**Measure useful separation.** Delay one pulse and align comparisons after both pulses have ended. Compare the response with a sham pair of identical trials. Repeat across locations, amplitudes and delays. Report peak excess distance and its decay. Persistent separation forever after a single old change would conflict with forgetting. Early separation alone can be direct feedthrough.

**Train without leakage.** Draw bounded independent uniform symbols on [−1,1] for polynomial probes. Use separate records, with washout and valid lag histories in each. Fit centering, scale, sensor selection and model choices without the final record. If tuning, use a third validation record or nested blocked splits. Include the raw input, a tapped linear filter, a static nonlinearity and a known nonlinear dynamic control where appropriate. Compare against the best control with matching allowed information.

**Score transformations.** [Dambre et al. (2012)](https://www.nature.com/articles/srep00514) use orthogonal functions of input history. Independence and the input law matter. Products of normalized Legendre terms are orthonormal for independent uniform inputs. Correlated natural inputs need a different basis or empirical orthogonalization fitted on training data. The two quadratic targets here are selected probes. The implementation does not estimate the full infinite sum or interpret missing linear recall as nonlinear memory. In particular a finite ridge fit, test error, noise and truncated lag set need not meet the ideal capacity equality. Do not sum a large collection of zero-clipped estimates without a null correction.

**Decide and disclose.** Report performance at a stated resolution and task horizon with noise, power and timing if measured. Repeat across independent drives, devices and days. Reserve final blind records after geometry selection. A good score licenses a claim about a particular system with its transducers. To attribute it to a physical mechanism, intervene on that mechanism and use matched controls.

## 5 · Notebook and code review

Static inspection of the public [upstream project](https://github.com/vs65497/PRC_SysID_Toolkit) covers the four numbered analysis notebooks and the readout, orthogonality and Ag₂S modules. I did not execute the original notebook suite. The following identifiers let a reader find the relevant cells.

| Location | Finding and disposition |
|---|---|
| 01 and 02, scalar fingerprints | Retain magnitude plots as labeled diagnostics. Plot signed channels alongside them. Never infer intrinsic harmonic generation from rectified traces. |
| 02, separation variable d | Absolute difference of two norms disagrees with the vector formula in §2.4. Use compare on a matched suffix. |
| 03, d_cle and regime | Same projection issue, log of epsilon-padded distances over a full trace and fixed numerical cutoffs. Use observed decay above a measured floor, report units and remove regime labels. |
| 03, U_pred and Z_targets | Training and scoring reuse H0. Early zero-padded targets lack history. Use separate valid windows and report signed test scores. |
| 03, NL_k | Reverse the identification direction as above. Report one forward residual per channel. |
| analysis/readout.py | The Python score uses residual sums of squares, while §3.4 writes squared correlation. Preserve both with distinct names. |
| analysis/orthogonality.py | Absolute cosine already handles polarity. Centering and joint dimension address offsets and multivariate redundancy. |
| 04, benchmark workflow | Preserve the separate task stage. Require a matched baseline and reserve final test inputs after parameter selection. No claim that all original benchmarks were ported. |
| dut/ag2s_nwn.py | A single clipped nonnegative mirrored length and the dV_junc branches cannot represent two independent fronts. The constant above-threshold branch sets deterministic dl to zero. Exclude this model as ground truth. |

The last issue merits its own materials study. Define oriented voltage and two bounded interface positions with a shared remaining gap. Test sustained positive and negative bias, reversal, subthreshold retention and saturation. Whether growth is symmetric or electrode-specific requires electrochemical evidence. No kinetic coefficients or fixes to the original Ag₂S repository are asserted here.

## 6 · The decision the experiment can support

A successful identification report describes which functions can be reconstructed from which terminals over which timescales. That is already a valuable design tool. If wider instrumentation succeeds on precisely the trajectories that sparse probes fail to decode, the next controlled variable is observability. If both fail, test timing, excitation and physical models before rejecting the substrate. The [experiment protocol](Protocol.md) separates implemented measurements from proposed work.
