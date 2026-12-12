# Amer Karim - Rectification and Diodes

An Arabic study tool for the electronics part of the Thanawiya Amma physics course: what a rectifier does to an alternating supply, what a smoothing capacitor changes, and when a diode starts to conduct.

**Live page:** https://amerkarim09.github.io/Amer-Karim-Rectification-and-Diodes/

## What it does

Pick the peak voltage and the frequency of the alternating supply, then choose half wave or full wave. The page gives:

- the ripple frequency, the mean (dc) output and the rms output
- the ripple factor and the maximum efficiency of that arrangement
- the ripple left after a smoothing capacitor of a chosen size across a chosen load, with the approximate dc level and the time constant
- whether a silicon or germanium diode conducts at a given forward voltage, and the threshold it needs

## The physics

For a sine of peak value Vp the rectified output has these values.

| | half wave | full wave |
|---|---|---|
| mean output | Vp / pi | 2 Vp / pi |
| rms output | Vp / 2 | Vp / sqrt(2) |
| ripple frequency | f | 2f |
| ripple factor | 1.21 | 0.48 |
| maximum efficiency | 40.6 % | 81.2 % |

With a capacitor C across a load R the output falls between peaks by about

    Vr = Vp / (f R C)        half wave
    Vr = Vp / (2 f R C)      full wave

and the dc level sits about Vr / 2 below the peak. A silicon diode needs about 0.7 V across it before it conducts, a germanium one about 0.3 V.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking.

The physics lives in `lib.js` and runs in the browser and in Node from the same file.

```bash
npm test
```

## Tests

Ten tests in `test/rectifier.test.js` using the built-in `node:test` runner: the mean and rms of both arrangements, the doubling of the ripple frequency, the ripple factor of each, the capacitor formula for both cases, the direction the ripple moves when the capacitor or the load changes, the refusal of a capacitor too small for its load, the two diode thresholds, the input checks, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.