const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const R = require('../lib.js');

test('half wave: the mean of a sine over a half cycle is Vp over pi', () => {
  const h = R.halfWave({ peakV: 10, frequencyHz: 50 });
  assert.ok(Math.abs(h.meanV - 3.183099) < 1e-5, 'mean ' + h.meanV);
  assert.ok(Math.abs(h.rmsV - 5) < 1e-9, 'rms ' + h.rmsV);
});

test('half wave keeps the input frequency and ripples at 1.21', () => {
  const h = R.halfWave({ peakV: 12, frequencyHz: 60 });
  assert.strictEqual(h.outputHz, 60);
  assert.ok(Math.abs(h.rippleFactor - 1.2114) < 1e-3, 'ripple ' + h.rippleFactor);
});

test('full wave doubles the output frequency and the mean', () => {
  const f = R.fullWave({ peakV: 10, frequencyHz: 50 });
  assert.strictEqual(f.outputHz, 100);
  assert.ok(Math.abs(f.meanV - 6.366197) < 1e-5, 'mean ' + f.meanV);
  assert.ok(Math.abs(f.rmsV - 7.071068) < 1e-5, 'rms ' + f.rmsV);
});

test('full wave ripple factor is 0.482 against 1.211 for half wave', () => {
  const f = R.fullWave({ peakV: 10, frequencyHz: 50 });
  assert.ok(Math.abs(f.rippleFactor - 0.4834) < 1e-3, 'ripple ' + f.rippleFactor);
  assert.ok(f.rippleFactor < R.halfWave({ peakV: 10, frequencyHz: 50 }).rippleFactor);
});

test('a smoothing capacitor gives Vr = Vp / (f R C) for half wave and half that for full wave', () => {
  const h = R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 1000, capacitanceF: 100e-6 });
  assert.ok(Math.abs(h.rippleV - 2) < 1e-9, 'half ripple ' + h.rippleV);
  assert.ok(Math.abs(h.dcV - 9) < 1e-9, 'half dc ' + h.dcV);
  const f = R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 1000, capacitanceF: 100e-6, fullWave: true });
  assert.ok(Math.abs(f.rippleV - 1) < 1e-9, 'full ripple ' + f.rippleV);
  assert.ok(Math.abs(f.dcV - 9.5) < 1e-9, 'full dc ' + f.dcV);
});

test('a bigger capacitor or a lighter load smooths the output more', () => {
  const base = R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 1000, capacitanceF: 100e-6 });
  const bigger = R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 1000, capacitanceF: 200e-6 });
  const lighter = R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 2000, capacitanceF: 100e-6 });
  assert.ok(bigger.rippleV < base.rippleV && lighter.rippleV < base.rippleV);
  assert.ok(bigger.dcV > base.dcV && lighter.dcV > base.dcV);
});

test('a capacitor too small for the load is refused instead of returning a negative dc output', () => {
  assert.throws(() => R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 10, capacitanceF: 1e-6 }), /التمويج|صغير/);
});

test('a silicon diode needs 0.7 V and a germanium one 0.3 V before it conducts', () => {
  assert.strictEqual(R.diode({ voltageV: 0.5 }).conducts, false);
  assert.strictEqual(R.diode({ voltageV: 0.7 }).conducts, true);
  assert.strictEqual(R.diode({ voltageV: 0.4, material: 'germanium' }).conducts, true);
  assert.strictEqual(R.diode({ voltageV: 0.2, material: 'germanium' }).conducts, false);
  assert.throws(() => R.diode({ voltageV: 1, material: 'copper' }), /silicon/);
});

test('bad inputs are refused with an Arabic message', () => {
  assert.throws(() => R.halfWave({ peakV: 0, frequencyHz: 50 }), /أكبر من صفر/);
  assert.throws(() => R.fullWave({ peakV: 10, frequencyHz: -50 }), /أكبر من صفر/);
  assert.throws(() => R.smoothed({ peakV: 10, frequencyHz: 50, loadOhm: 0, capacitanceF: 1e-4 }), /أكبر من صفر/);
  assert.throws(() => R.halfWave({ peakV: 'abc', frequencyHz: 50 }), /رقم/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(require('node:path').join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Rectifier.halfWave, 'function');
  const h = ctx.Rectifier.halfWave({ peakV: 10, frequencyHz: 50 });
  assert.ok(Math.abs(h.meanV - 3.183099) < 1e-5);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Rectifier\.(halfWave|fullWave|smoothed|diode)/.test(html), 'the page must call the library');
});