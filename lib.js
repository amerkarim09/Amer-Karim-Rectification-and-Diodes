// Amer Karim Rectification and Diodes - half wave and full wave rectification, the mean and rms output, the ripple
// without and with a smoothing capacitor, and the forward voltage a diode needs before it conducts (no DOM)
(function (root) {
  'use strict';

  var SILICON = 0.7;
  var GERMANIUM = 0.3;

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // the half wave case: one half of every cycle is thrown away
  function halfWave(opts) {
    var o = opts || {};
    var vp = positive(o.peakV, 'قيمة الذروة');
    var f = positive(o.frequencyHz, 'التردد');
    var vmean = vp / Math.PI;
    var vrms = vp / 2;
    return {
      kind: 'half',
      peakV: vp,
      inputHz: f,
      outputHz: f,
      meanV: vmean,
      rmsV: vrms,
      rippleFactor: Math.sqrt(Math.max(vrms * vrms - vmean * vmean, 0)) / vmean,
      efficiency: 0.406
    };
  }

  // the full wave case: both halves are used, so the output ripple is at twice the input frequency
  function fullWave(opts) {
    var o = opts || {};
    var vp = positive(o.peakV, 'قيمة الذروة');
    var f = positive(o.frequencyHz, 'التردد');
    var vmean = 2 * vp / Math.PI;
    var vrms = vp / Math.SQRT2;
    return {
      kind: 'full',
      peakV: vp,
      inputHz: f,
      outputHz: 2 * f,
      meanV: vmean,
      rmsV: vrms,
      rippleFactor: Math.sqrt(Math.max(vrms * vrms - vmean * vmean, 0)) / vmean,
      efficiency: 0.812
    };
  }

  // a capacitor across the load holds the output up between peaks; the ripple falls as the time constant grows
  function smoothed(opts) {
    var o = opts || {};
    var vp = positive(o.peakV, 'قيمة الذروة');
    var f = positive(o.frequencyHz, 'التردد');
    var r = positive(o.loadOhm, 'مقاومة الحمل');
    var c = positive(o.capacitanceF, 'سعة المكثف');
    var full = o.fullWave === true;
    var cycles = full ? 2 : 1;
    var vr = vp / (cycles * f * r * c);
    if (vr >= vp) throw new Error('المكثف صغير جداً على الحمل ده: التمويج أكبر من الذروة نفسها');
    var vdc = vp - vr / 2;
    return {
      fullWave: full,
      peakV: vp,
      rippleV: vr,
      dcV: vdc,
      rippleFactor: vr / vdc,
      timeConstantS: r * c,
      discharges: cycles
    };
  }

  // a diode conducts only once the forward voltage is past its knee
  function diode(opts) {
    var o = opts || {};
    var material = String(o.material === undefined ? 'silicon' : o.material).trim().toLowerCase();
    if (material !== 'silicon' && material !== 'germanium') throw new Error('نوع الدايود لازم يكون silicon أو germanium');
    var knee = material === 'silicon' ? SILICON : GERMANIUM;
    var v = num(o.voltageV, 'الجهد على الدايود');
    var conducts = v >= knee;
    return {
      material: material,
      kneeV: knee,
      voltageV: v,
      conducts: conducts,
      note: conducts ? 'الدايود موصل والجهد عبره ثابت تقريباً عند ' + knee + ' فولت' : 'الدايود مش موصل: الجهد أقل من جهد العتبة'
    };
  }

  var api = {
    SILICON: SILICON,
    GERMANIUM: GERMANIUM,
    halfWave: halfWave,
    fullWave: fullWave,
    smoothed: smoothed,
    diode: diode
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Rectifier = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);