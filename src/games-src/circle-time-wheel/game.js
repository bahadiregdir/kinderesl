(function () {
  const AUDIO = window.KinderRaceAudio;

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const FULL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const WEATHER = [
    { id: 'sun', label: 'Sunny', img: 'https://cdn.kinderesl.com/clipart-color/weather/sun.png', audio: 'https://cdn.kinderesl.com/audio/words/sun.m4a' },
    { id: 'rain', label: 'Rainy', img: 'https://cdn.kinderesl.com/clipart-color/weather/rain.png', audio: 'https://cdn.kinderesl.com/audio/words/rain.m4a' },
    { id: 'cloud', label: 'Cloudy', img: 'https://cdn.kinderesl.com/clipart-color/weather/cloud.png', audio: 'https://cdn.kinderesl.com/audio/words/cloud.m4a' },
    { id: 'wind', label: 'Windy', img: 'https://cdn.kinderesl.com/clipart-color/weather/wind.png', audio: 'https://cdn.kinderesl.com/audio/words/wind.m4a' },
    { id: 'storm', label: 'Stormy', img: 'https://cdn.kinderesl.com/clipart-color/weather/storm.png', audio: 'https://cdn.kinderesl.com/audio/words/storm.m4a' },
  ];

  const FEELINGS = [
    { id: 'happy', label: 'Happy', img: 'https://cdn.kinderesl.com/clipart-color/feelings/happy.png', audio: 'https://cdn.kinderesl.com/audio/words/happy.m4a' },
    { id: 'sad', label: 'Sad', img: 'https://cdn.kinderesl.com/clipart-color/feelings/sad.png', audio: 'https://cdn.kinderesl.com/audio/words/sad.m4a' },
    { id: 'sleepy', label: 'Sleepy', img: 'https://cdn.kinderesl.com/clipart-color/feelings/sleepy.png', audio: 'https://cdn.kinderesl.com/audio/words/sleepy.m4a' },
    { id: 'surprised', label: 'Surprised', img: 'https://cdn.kinderesl.com/clipart-color/feelings/surprised.png', audio: 'https://cdn.kinderesl.com/audio/words/surprised.m4a' },
    { id: 'calm', label: 'Calm', img: 'https://cdn.kinderesl.com/clipart-color/feelings/calm.png', audio: 'https://cdn.kinderesl.com/audio/words/calm.m4a' },
  ];

  const WHEEL_SETS = {
    tpr: [
      { label: 'Stand Up!', img: 'https://cdn.kinderesl.com/clipart-color/routines/stand.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/tpr-stand.m4a', color: '#ef4444' },
      { label: 'Clap Hands!', img: 'https://cdn.kinderesl.com/clipart-color/routines/clap.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/tpr-clap.m4a', color: '#f59e0b' },
      { label: 'Jump!', img: 'https://cdn.kinderesl.com/clipart-color/routines/jump.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/tpr-jump.m4a', color: '#10b981' },
      { label: 'Listen!', img: 'https://cdn.kinderesl.com/clipart-color/routines/listen.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/tpr-listen.m4a', color: '#3b82f6' },
      { label: 'Raise Hand!', img: 'https://cdn.kinderesl.com/clipart-color/routines/raise-hand.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/tpr-raise-hand.m4a', color: '#8b5cf6' },
      { label: 'Sit Down!', img: 'https://cdn.kinderesl.com/clipart-color/routines/sit.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/tpr-sit.m4a', color: '#ec4899' },
    ],
    farm: [
      { label: 'Cow', img: 'https://cdn.kinderesl.com/clipart-color/farm/cow.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/farm-cow.m4a', color: '#ef4444' },
      { label: 'Pig', img: 'https://cdn.kinderesl.com/clipart-color/farm/pig.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/farm-pig.m4a', color: '#ec4899' },
      { label: 'Sheep', img: 'https://cdn.kinderesl.com/clipart-color/farm/sheep.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/farm-sheep.m4a', color: '#3b82f6' },
      { label: 'Duck', img: 'https://cdn.kinderesl.com/clipart-color/farm/duck.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/farm-duck.m4a', color: '#f59e0b' },
      { label: 'Horse', img: 'https://cdn.kinderesl.com/clipart-color/farm/horse.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/farm-horse.m4a', color: '#10b981' },
      { label: 'Chicken', img: 'https://cdn.kinderesl.com/clipart-color/farm/chicken.png', audio: 'https://cdn.kinderesl.com/games/circle-time-wheel/assets/farm-chicken.m4a', color: '#8b5cf6' },
    ],
  };

  const SLICE_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  const state = {
    wheelMode: 'tpr',
    slices: WHEEL_SETS.tpr,
    angle: 0,
    omega: 0,
    lastTickIdx: -1,
    selectedDay: 0,
    selectedWeather: 'Sunny',
    selectedFeeling: 'Happy',
    confetti: [],
  };

  const $ = (id) => document.getElementById(id);

  // Confetti
  const confettiCanvas = $('confetti-canvas');
  const cCtx = confettiCanvas.getContext('2d');
  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function spawnConfetti(x, y, count) {
    const colors = ['#facc15', '#ef4444', '#3b82f6', '#10b981', '#ec4899', '#a855f7'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 10;
      state.confetti.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 4,
        size: 7 + Math.random() * 8,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1,
      });
    }
  }

  function tickConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const p = state.confetti[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vRot;
      p.alpha -= 0.014;
      if (p.alpha <= 0 || p.y > confettiCanvas.height + 30) {
        state.confetti.splice(i, 1);
        continue;
      }
      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.alpha);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      cCtx.restore();
    }
    requestAnimationFrame(tickConfetti);
  }
  requestAnimationFrame(tickConfetti);

  // Morning Board Setup
  function updateSummary() {
    $('today-summary').textContent = `${FULL_DAYS[state.selectedDay]} • ${state.selectedWeather} • ${state.selectedFeeling}`;
  }

  function initMorningBoard() {
    const daysRow = $('days-row');
    daysRow.innerHTML = '';
    const todayDow = (new Date().getDay() + 6) % 7; // Mon=0
    state.selectedDay = todayDow;

    DAYS.forEach((d, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-btn' + (idx === state.selectedDay ? ' selected' : '');
      btn.textContent = d;
      btn.addEventListener('click', () => {
        state.selectedDay = idx;
        daysRow.querySelectorAll('.day-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playSfx('tick');
        updateSummary();
      });
      daysRow.appendChild(btn);
    });

    const wRow = $('weather-row');
    wRow.innerHTML = '';
    WEATHER.forEach((w, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-pick' + (idx === 0 ? ' selected' : '');
      btn.innerHTML = `<img src="${w.img}" alt="${w.label}" /><span>${w.label}</span>`;
      btn.addEventListener('click', () => {
        state.selectedWeather = w.label;
        wRow.querySelectorAll('.mini-pick').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playVoice(w.audio);
        updateSummary();
      });
      wRow.appendChild(btn);
    });

    const fRow = $('feelings-row');
    fRow.innerHTML = '';
    FEELINGS.forEach((f, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-pick' + (idx === 0 ? ' selected' : '');
      btn.innerHTML = `<img src="${f.img}" alt="${f.label}" /><span>${f.label}</span>`;
      btn.addEventListener('click', () => {
        state.selectedFeeling = f.label;
        fRow.querySelectorAll('.mini-pick').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playVoice(f.audio);
        updateSummary();
      });
      fRow.appendChild(btn);
    });

    updateSummary();
  }

  // Wheel Slices & Physics
  function loadWheelMode(mode) {
    state.wheelMode = mode;
    if (mode === 'students') {
      const raw = localStorage.getItem('kinderesl_class_roster') || '';
      const names = raw
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const list = names.length >= 2 ? names.slice(0, 10) : ['Student 1', 'Student 2', 'Student 3', 'Student 4', 'Student 5', 'Student 6'];
      state.slices = list.map((name, idx) => ({
        label: name,
        img: 'https://cdn.kinderesl.com/clipart-color/routines/raise-hand.png',
        audio: null,
        color: SLICE_COLORS[idx % SLICE_COLORS.length],
      }));
    } else {
      state.slices = WHEEL_SETS[mode];
    }
    drawWheel();
  }

  const wheelCanvas = $('wheel-canvas');
  const wCtx = wheelCanvas.getContext('2d');

  function drawWheel() {
    const cx = wheelCanvas.width / 2;
    const cy = wheelCanvas.height / 2;
    const r = cx - 16;
    const slices = state.slices;
    const arc = (Math.PI * 2) / slices.length;

    wCtx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);
    wCtx.save();
    wCtx.translate(cx, cy);
    wCtx.rotate(state.angle);

    slices.forEach((sl, idx) => {
      const a0 = idx * arc;
      const a1 = a0 + arc;
      wCtx.beginPath();
      wCtx.moveTo(0, 0);
      wCtx.arc(0, 0, r, a0, a1);
      wCtx.closePath();
      wCtx.fillStyle = sl.color;
      wCtx.fill();
      wCtx.lineWidth = 5;
      wCtx.strokeStyle = '#ffffff';
      wCtx.stroke();

      wCtx.save();
      wCtx.rotate(a0 + arc / 2);
      wCtx.fillStyle = '#ffffff';
      wCtx.font = '900 22px Fredoka, system-ui, sans-serif';
      wCtx.textAlign = 'right';
      wCtx.fillText(sl.label, r - 24, 8);
      wCtx.restore();
    });

    // Outer Dark Ring
    wCtx.beginPath();
    wCtx.arc(0, 0, r, 0, Math.PI * 2);
    wCtx.lineWidth = 8;
    wCtx.strokeStyle = '#1e1b4b';
    wCtx.stroke();
    wCtx.restore();
  }

  let lastFrame = performance.now();
  function animateWheel(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (state.omega > 0.04) {
      state.angle += state.omega * dt;
      state.omega *= Math.pow(0.42, dt);

      const n = state.slices.length;
      const normAngle = (((-Math.PI / 2 - state.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const currentIdx = Math.floor((normAngle / (Math.PI * 2)) * n) % n;

      if (currentIdx !== state.lastTickIdx) {
        state.lastTickIdx = currentIdx;
        AUDIO.playSfx('tick');
      }

      if (state.omega <= 0.08) {
        state.omega = 0;
        const winner = state.slices[currentIdx];
        onWheelLanded(winner);
      }
      drawWheel();
    }
    requestAnimationFrame(animateWheel);
  }
  requestAnimationFrame(animateWheel);

  function onWheelLanded(winner) {
    AUDIO.playSfx('win');
    spawnConfetti(window.innerWidth * 0.65, window.innerHeight * 0.55, 50);

    $('result-img').src = winner.img;
    $('result-title').textContent = winner.label;
    if (state.wheelMode === 'tpr') {
      $('result-sub').textContent = 'Everybody do the action together!';
      if (winner.audio) AUDIO.playVoice(winner.audio);
    } else if (state.wheelMode === 'farm') {
      $('result-sub').textContent = `Say "${winner.label}" and make the animal sound!`;
      if (winner.audio) AUDIO.playVoice(winner.audio);
    } else {
      $('result-sub').textContent = `${winner.label}, come on up to the Smartboard!`;
    }
  }

  function spinWheel() {
    if (state.omega > 0.2) return;
    state.omega = 12 + Math.random() * 6;
    AUDIO.playVoice('https://cdn.kinderesl.com/games/circle-time-wheel/assets/spin-wheel.m4a');
  }

  $('btn-spin').addEventListener('click', spinWheel);
  wheelCanvas.addEventListener('click', spinWheel);

  $('wheel-modes').querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('wheel-modes').querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      loadWheelMode(btn.dataset.mode);
      AUDIO.playSfx('tick');
    });
  });

  $('btn-voice').addEventListener('click', () => {
    const next = !AUDIO.isVoiceOn();
    AUDIO.setVoice(next);
    AUDIO.setSfx(next);
    $('btn-voice').textContent = next ? 'Voice: ON' : 'Muted';
    $('btn-voice').classList.toggle('is-on', next);
  });

  $('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  AUDIO.preload('https://cdn.kinderesl.com/games/circle-time-wheel/assets/spin-wheel.m4a');
  WHEEL_SETS.tpr.forEach((s) => AUDIO.preload(s.audio));
  WHEEL_SETS.farm.forEach((s) => AUDIO.preload(s.audio));
  initMorningBoard();
  loadWheelMode('tpr');
})();
