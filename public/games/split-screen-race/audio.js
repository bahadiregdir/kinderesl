window.KinderRaceAudio = (function () {
  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let bgmEnabled = false;
  let bgmTimer = null;
  let bgmStep = 0;
  let activeVoiceEl = null;
  const audioCache = new Map();

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function preload(url) {
    if (!url || audioCache.has(url)) return;
    const audio = new Audio(url);
    audio.preload = 'auto';
    audioCache.set(url, audio);
  }

  function playVoice(url) {
    if (!voiceEnabled || !url) return Promise.resolve();
    try {
      if (activeVoiceEl) {
        activeVoiceEl.pause();
        activeVoiceEl.currentTime = 0;
      }
      const cached = audioCache.get(url);
      const el = cached ? cached.cloneNode() : new Audio(url);
      el.volume = 1.0;
      activeVoiceEl = el;
      return el.play().catch(function () {});
    } catch (_) {
      return Promise.resolve();
    }
  }

  function playSfx(type) {
    if (!sfxEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;

    if (type === 'score') {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.18, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.25);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.26);
      });
    } else if (type === 'wrong') {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (type === 'tick') {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'go') {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } else if (type === 'win') {
      const notes = [
        { f: 523.25, t: 0, d: 0.14 },
        { f: 659.25, t: 0.14, d: 0.14 },
        { f: 783.99, t: 0.28, d: 0.14 },
        { f: 1046.5, t: 0.42, d: 0.35 },
        { f: 783.99, t: 0.78, d: 0.14 },
        { f: 1046.5, t: 0.94, d: 0.5 },
      ];
      notes.forEach(function (n) {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0.2, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      });
    }
  }

  function startBgm() {
    if (bgmTimer) return;
    const pattern = [392, 440, 493.88, 587.33, 659.25, 587.33, 493.88, 440];
    bgmTimer = window.setInterval(function () {
      if (!bgmEnabled) return;
      const c = getCtx();
      if (!c) return;
      const freq = pattern[bgmStep % pattern.length];
      bgmStep++;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    }, 340);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    preload: preload,
    playVoice: playVoice,
    playSfx: playSfx,
    setVoice: function (v) { voiceEnabled = v; },
    setSfx: function (v) { sfxEnabled = v; },
    setBgm: function (v) {
      bgmEnabled = v;
      if (v) startBgm();
      else stopBgm();
    },
    isVoiceOn: function () { return voiceEnabled; },
    isBgmOn: function () { return bgmEnabled; }
  };
})();
