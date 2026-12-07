window.KinderGameAudio = (function () {
  var ctx = null;
  var soundOn = true;
  var activeAudio = null;
  var cache = new Map();

  function getCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function preload(url) {
    if (!url || cache.has(url)) return;
    var a = new Audio(url);
    a.preload = 'auto';
    cache.set(url, a);
  }

  function playWord(url) {
    if (!soundOn || !url) return Promise.resolve();
    try {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      }
      var c = cache.get(url);
      var el = c ? c.cloneNode() : new Audio(url);
      el.volume = 1.0;
      activeAudio = el;
      return el.play().catch(function () {});
    } catch (_) {
      return Promise.resolve();
    }
  }

  function playSfx(type) {
    if (!soundOn) return;
    var c = getCtx();
    if (!c) return;
    var now = c.currentTime;

    if (type === 'score') {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, now + i * 0.055);
        g.gain.setValueAtTime(0.18, now + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.25);
        o.connect(g);
        g.connect(c.destination);
        o.start(now + i * 0.055);
        o.stop(now + i * 0.055 + 0.26);
      });
    } else if (type === 'wrong') {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(190, now);
      o.frequency.exponentialRampToValueAtTime(115, now + 0.18);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.21);
    } else if (type === 'tick') {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(680, now);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.09);
    } else if (type === 'pop') {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(380, now);
      o.frequency.exponentialRampToValueAtTime(920, now + 0.09);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.12);
    } else if (type === 'win') {
      [
        { f: 523.25, t: 0, d: 0.14 },
        { f: 659.25, t: 0.14, d: 0.14 },
        { f: 783.99, t: 0.28, d: 0.14 },
        { f: 1046.5, t: 0.42, d: 0.35 },
        { f: 783.99, t: 0.78, d: 0.14 },
        { f: 1046.5, t: 0.94, d: 0.5 },
      ].forEach(function (n) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(n.f, now + n.t);
        g.gain.setValueAtTime(0.2, now + n.t);
        g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        o.connect(g);
        g.connect(c.destination);
        o.start(now + n.t);
        o.stop(now + n.t + n.d + 0.02);
      });
    }
  }

  return {
    preload: preload,
    playWord: playWord,
    playSfx: playSfx,
    setSound: function (v) { soundOn = v; },
    isSoundOn: function () { return soundOn; }
  };
})();
