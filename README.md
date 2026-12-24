# VORTEX · Electron hydrodynamic reservoir

Can a linear readout recover a product of two past drives from signed current measurements alone? Compare a viscous channel with and without quadratic momentum transport, then measure what sparse probes miss.

This is a dimensionless computational experiment. Probes sample simulated momentum. No graphene calibration, fabricated device, or claim of quantum advantage is implied.

## Reading and running

* [Black-box identification monograph](SysID.md) revisits Von Simmons' [2026 paper and toolkit](https://github.com/vs65497/PRC_SysID_Toolkit), including a source and code audit.
* [Electron fluids and physical computation](Literature.md) reviews the evidence and proposes a device experiment.
* Open [index.html](index.html) locally after downloading the repository, or serve this directory with Python's simple HTTP server. All calculations run locally. No package installation is needed.
* [Toolkit and experiment protocol](Protocol.md) covers recorded data, numerical controls and limitations. Run `node validate.js` to reproduce the [results](Results.md).

The original notebooks and manuscript remain unchanged. The new analysis is a research prototype and has not undergone independent peer review.

## Probe placement study

[Eight-probe search, geometry comparison and physical limits](Placement.md) includes the frozen layouts, reproduction steps and drive sensitivity. In the simulator select **Optimized eight** or **Open chamber**, then **Load and test**. Use the same noise setting for comparisons. The matched test uses the model dropdown for its first run and a linear baseline for its second.
