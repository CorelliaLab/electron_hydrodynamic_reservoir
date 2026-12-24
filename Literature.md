# Can viscous electron transport support reservoir computation?

### A focused literature review and experimental argument · December 2026

A signal enters a conductor. A later measurement contains three things we might exploit separately. Momentum left by the previous signal gives memory. Nonlinear interactions between successive motions can mix inputs. Spatial sampling determines whether a linear decoder can see that mixture. The strongest evidence for each ingredient comes from different experiments. Combining them in one working electronic device remains a hypothesis.

This is a targeted narrative review of primary experiments, models and related demonstrations. Searches covered electron hydrodynamics, graphene vortices and preturbulence, fluid and wave reservoirs, nanowire and other electronic reservoirs, and combinations of electron flow and reservoir computing. It is neither a systematic review nor a novelty or patent search. No direct experimental proof of the specific proposed architecture was identified in this selection.

## 1 · A spatial pattern is insufficient evidence of computation

[Ku et al., Nature (2020)](https://www.nature.com/articles/s41586-020-2507-2) imaged viscous flow in graphene using magnetic sensing. The spatial current profile makes an unusually good calibration target because a two-terminal resistance alone discards spatial structure. [Observation of current whirlpools in graphene at room temperature (2024)](https://pubmed.ncbi.nlm.nih.gov/38662845/) reports stationary circulation and its disappearance on changing device size. Both support asking how shape changes the accessible signals. Neither experiment by itself establishes temporal multiplication.

[Stokes flow analogous to viscous electron current in graphene (2019)](https://www.nature.com/articles/s41467-019-08916-5) illustrates why the distinction matters. A viscous boundary-value problem can support recirculation while remaining linear in its drive. For fixed geometry, let a linear discretized system obey

$$
x_{t+1}=Ax_t+Bu_t,\quad H_t=Cx_t+Du_t.
$$

After transients, a stable version exposes linear combinations of input history. For independent, centered uniform symbols, each past symbol has zero covariance with $u_{t-1}u_{t-2}$. This holds even for either participating symbol because the other has zero mean. No instantaneous linear combination of those measurements predicts the product in population. A beautiful vortex can therefore fail a simple two-symbol calculation.

[Prospects for the Detection of Electronic Preturbulence in Graphene (2018)](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.121.236602) numerically investigates geometries and includes electrostatic interactions and dissipative scattering. This motivates examining nonlinear regimes while warning against treating an arbitrary lattice force as experimentally available. It is a numerical proposal. The recent three-dimensional forced Navier–Stokes singularity result is unnecessary for this two-dimensional experiment. A projected two-dimensional equation with drag cannot inherit that construction by replacing velocity with current.

## 2 · What a fluid reservoir has already demonstrated

[Twin vortex computer in fluid flow (2021)](https://doi.org/10.1088/1367-2630/ac024d) is a particularly close computational precedent. Its simulations place useful performance near a twin-vortex regime before periodic vortex shedding. A workflow that searches only turbulent conditions could miss such a regime. The wake of a driven fluid around an obstacle and a momentum-relaxing electron gas have different boundaries and timescales. Transfer the matched-regime experiment rather than the numerical optimum.

[Solitary wave reservoir experiments](https://arxiv.org/abs/2402.03319) combine a liquid film with a nonlinear input transformation. That design demonstrates a system-level route to computation. To attribute capability specifically to the fluid, compare against the encoder alone and against a linear propagation stage with identical preprocessing. This motivates the rectified linear control in VORTEX.

[Autonomous robotic operation controlled by wave-based neuromorphic hardware (2026)](https://www.nature.com/articles/s41467-026-77661-3) uses an experimentally visible water-wave platform to connect physical dynamics to accessible output. The methodological link to black-box identification is especially relevant. A scientist may image the medium to audit the experiment while the decoder receives only sparse signals. A future robotic test should include acquisition and decoding latency in the control loop.

## 3 · Lessons from electronic substrates

[In materia reservoir computing with a fully memristive architecture based on self-organizing nanowire networks (2021)](https://www.nature.com/articles/s41563-021-01099-9) provides a physical precedent for electrical networks whose internal connectivity is inconvenient to specify. A switching junction and a viscous carrier fluid have different state variables. A junction can retain a structural change. A flow can lose momentum while the geometry remains fixed. Apply the same task and sampling protocol while independently identifying the timescale of each device.

[Physical reservoir computing with emerging electronics (2024)](https://www.nature.com/articles/s41928-024-01133-z) gives broader device context. Compare complete systems including pulse generation, bias, sensing, cooling if needed, digitization and readout. Neither high carrier speed nor passive geometry alone establishes energy efficiency. In particular a fast reservoir can be expensive to observe and useless at a robot's native sampling rate without temporal encoding.

[Love et al. (2023)](https://doi.org/10.1103/PhysRevApplied.20.044057) motivate spatial analysis of individual readouts. Mapping which channels depart from a linear history model and which carry recoverable memory offers two complementary maps. A location with a large residual may simply be a noisy location. Require repeatable improvement in held-out tasks before selecting it.

## 4 · From transport to a falsifiable experiment

For a single-carrier, approximately incompressible fluid, take a simplified balance

$$
\partial_t v + (v\cdot\nabla)v = -\nabla p/\rho_m + \nu\nabla^2v - v/\tau_m + f,\quad \nabla\cdot v=0.
$$

At constant density and charge per carrier, current is proportional to velocity. Near charge neutrality in graphene, current and momentum need not be proportional. Multiple carrier species, intrinsic conductivity and energy flow can matter. A graphene prediction needs the relevant constitutive law. The present simulator uses a weakly compressible lattice approximation and a uniform body force, without solving the electrostatics of source and drain contacts.

Three competing times are the viscous diffusion time $L^2/\nu$, momentum lifetime $\tau_m$ and symbol period T. In a straight linear no-slip channel of width W the slowest transverse mode decays at approximately $\tau_m^{-1}+\nu\pi^2/W^2$. Drive much slower and a symbol may erase its predecessor. Drive much faster and the fluid can average many symbols together. Sweep T across the observed decay range before optimizing geometry. Track $UL/\nu$ and $L/\sqrt{\nu\tau_m}$ independently. Establish a regime of momentum-conserving collisions short compared with geometry and drive times before assigning material units.

### A mechanism test

For two isolated symbols a and b measure the signed response H at the same later phase for four sign combinations. Form

$$
M=\tfrac14[H(a,b)-H(a,-b)-H(-a,b)+H(-a,-b)].
$$

All additive single-symbol contributions cancel, even if each individual contribution is nonlinear. A bilinear term proportional to ab survives. Higher terms odd in both variables can also survive. Repeat with several amplitudes, reverse symbol order and insert variable gaps. A leading bilinear response should scale with ab at weak drive and decay when the pulses no longer interact. Use repeated baselines and a linear synthetic chain to quantify instrument mixing. This proposed protocol complements a trained readout and can be performed without observing internal states.

### What would move the proposal toward hardware?

1. Reproduce the steady profile and relaxation spectrum under mesh refinement. Compare with a separate solver. Check sensitivity to compressibility, forcing rule, slip and boundary placement.
2. Replace periodic forcing with finite contacts and a calibrated electrochemical model. Derive voltages for high-impedance probes or currents for specified loads. Account for back-action. Match a measured geometry and transport data.
3. Keep channel count fixed. Select locations on validation drives only. Test new drives and new geometry perturbations. Compare against a tapped linear filter, a static nonlinear sensor with matched filtering and an instrumentation-only control.
4. Repeat with bandwidth limits, source distortion, temperature dependence and noise measured on an actual acquisition chain. Check whether Joule heating explains the effect. Price the readout and clock before committing to a wafer.

## 5 · Initial evidence and its limits

[Five paired trials](Results.md) show a small difference in delayed-product reconstruction with eight horizontal probes and a larger one when 24 additional local measurements are admitted. The mixed quadratic mean is about 0.225, compared with −0.021 for the corresponding linear control. With an illustrative uniform noise perturbation it falls to 0.187. Eight transverse samples alone average approximately zero. These observations are consistent with distributed nonlinear mixing in the discrete model. Sampling count, placement, vector component and conditioning co-vary. A mixing signal can also come from a numerical boundary or the forcing discretization. No trial measures real electrode performance.

The next decisive experiment is to find out how much of the expanded signal can be retained by eight realizable contacts selected without looking at final test data. A failure would still be informative. It would distinguish an inaccessible internal computation from a useful terminal device.
