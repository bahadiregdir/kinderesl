(function () {
  const DATA = window.KINDER_RACE_DATA;
  const AUDIO = window.KinderRaceAudio;

  const TEAM_DEFS = [
    { name: 'Red Team', color: '#ef4444' },
    { name: 'Blue Team', color: '#3b82f6' },
    { name: 'Green Team', color: '#10b981' },
    { name: 'Purple Team', color: '#8b5cf6' },
  ];

  const state = {
    topicId: 'farm',
    revealMode: 'flashlight', // 'flashlight' | 'tiles'
    beamRadius: 105,
    teamCount: 2,
    teams: [],
    queue: [],
    currentIdx: 0,
    revealed: false,
    beamX: 300,
    beamY: 220,
    confetti: [],
  };

  const $ = (id) => document.getElementById(id);

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $(id).classList.add('active');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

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

  // Flashlight Darkness Canvas
  const darkCanvas = $('darkness-canvas');
  const dCtx = darkCanvas.getContext('2d');

  function drawFlashlightMask() {
    const frame = $('reveal-frame');
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    if (!w || !h) return;
    if (darkCanvas.width !== w || darkCanvas.height !== h) {
      darkCanvas.width = w;
      darkCanvas.height = h;
    }

    dCtx.clearRect(0, 0, w, h);
    dCtx.fillStyle = 'rgba(15, 23, 42, 0.97)';
    dCtx.fillRect(0, 0, w, h);

    dCtx.save();
    dCtx.globalCompositeOperation = 'destination-out';
    const grad = dCtx.createRadialGradient(
      state.beamX,
      state.beamY,
      state.beamRadius * 0.35,
      state.beamX,
      state.beamY,
      state.beamRadius
    );
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.75, 'rgba(0,0,0,0.85)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = grad;
    dCtx.beginPath();
    dCtx.arc(state.beamX, state.beamY, state.beamRadius, 0, Math.PI * 2);
    dCtx.fill();
    dCtx.restore();
  }

  function moveBeam(e) {
    if (state.revealMode !== 'flashlight' || state.revealed) return;
    const rect = darkCanvas.getBoundingClientRect();
    state.beamX = e.clientX - rect.left;
    state.beamY = e.clientY - rect.top;
    drawFlashlightMask();
  }

  darkCanvas.addEventListener('pointerdown', moveBeam);
  darkCanvas.addEventListener('pointermove', (e) => {
    if (e.buttons > 0 || e.pointerType === 'mouse') moveBeam(e);
  });

  // Menu Init
  function initMenu() {
    const topicGrid = $('topic-grid');
    topicGrid.innerHTML = '';
    Object.values(DATA.topics).forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-tile' + (t.id === state.topicId ? ' selected' : '');
      btn.innerHTML = `<img src="${t.iconImg}" alt="${t.title}" /><span class="t-title">${t.title}</span><span class="t-sub">${t.subtitle}</span>`;
      btn.addEventListener('click', () => {
        state.topicId = t.id;
        document.querySelectorAll('.topic-tile').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playSfx('tick');
      });
      topicGrid.appendChild(btn);
    });

    bindSeg('mode-group', (v) => { state.revealMode = v; });
    bindSeg('beam-group', (v) => { state.beamRadius = Number(v); });
    bindSeg('team-count-group', (v) => { state.teamCount = Number(v); });

    const saved = localStorage.getItem('kinderesl_class_roster') || '';
    if (saved) $('input-class-roster').value = saved;
    $('input-class-roster').addEventListener('input', (e) => {
      localStorage.setItem('kinderesl_class_roster', e.target.value);
    });

    AUDIO.preload('https://cdn.kinderesl.com/games/magic-spotlight/assets/guess-what.m4a');
    AUDIO.preload('https://cdn.kinderesl.com/games/magic-spotlight/assets/reveal-it.m4a');
  }

  function bindSeg(groupId, onSelect) {
    const grp = $(groupId);
    grp.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        grp.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        onSelect(btn.dataset.val);
        AUDIO.playSfx('tick');
      });
    });
  }

  function syncAudioButtons() {
    const vOn = AUDIO.isVoiceOn();
    $('btn-menu-voice').textContent = vOn ? 'Voice: ON' : 'Voice: OFF';
    $('btn-menu-voice').classList.toggle('is-on', vOn);
    $('btn-game-voice').textContent = vOn ? 'Voice' : 'Muted';
    $('btn-game-voice').classList.toggle('is-on', vOn);
  }

  function toggleVoice() {
    const next = !AUDIO.isVoiceOn();
    AUDIO.setVoice(next);
    AUDIO.setSfx(next);
    syncAudioButtons();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  $('btn-menu-voice').addEventListener('click', toggleVoice);
  $('btn-game-voice').addEventListener('click', toggleVoice);
  $('btn-fullscreen').addEventListener('click', toggleFullscreen);
  $('btn-game-fs').addEventListener('click', toggleFullscreen);

  function startGame() {
    state.teams = [];
    for (let i = 0; i < state.teamCount; i++) {
      state.teams.push({ name: TEAM_DEFS[i].name, color: TEAM_DEFS[i].color, score: 0 });
    }
    const topic = DATA.topics[state.topicId];
    topic.items.forEach((i) => AUDIO.preload(i.audio));
    state.queue = shuffle(topic.items);
    state.currentIdx = 0;

    renderTeamsBar();
    showScreen('game-screen');
    loadCurrentPicture();
  }

  function renderTeamsBar() {
    const bar = $('teams-bar');
    bar.innerHTML = '';
    state.teams.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'team-score-btn';
      btn.innerHTML = `
        <div class="team-meta">
          <span class="t-name">${t.name}</span>
          <span class="t-hint">Tap to give +10 pts</span>
        </div>
        <span class="team-pts" style="background:${t.color}">${t.score}</span>
      `;
      btn.addEventListener('click', () => {
        t.score += 10;
        AUDIO.playSfx('score');
        spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.25, 30);
        renderTeamsBar();
      });
      bar.appendChild(btn);
    });
  }

  function loadCurrentPicture() {
    const item = state.queue[state.currentIdx % state.queue.length];
    state.revealed = false;
    const frame = $('reveal-frame');
    frame.classList.remove('is-revealed');
    $('secret-img').src = item.img;
    $('secret-word-banner').textContent = item.label;

    if (state.revealMode === 'flashlight') {
      darkCanvas.style.display = 'block';
      $('tiles-overlay').style.display = 'none';
      state.beamX = frame.clientWidth * 0.5;
      state.beamY = frame.clientHeight * 0.5;
      requestAnimationFrame(drawFlashlightMask);
    } else {
      darkCanvas.style.display = 'none';
      const tilesEl = $('tiles-overlay');
      tilesEl.style.display = 'grid';
      tilesEl.innerHTML = '';
      for (let i = 1; i <= 9; i++) {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'cover-tile';
        tile.textContent = String(i);
        tile.addEventListener('click', () => {
          tile.classList.add('peeled');
          AUDIO.playSfx('tick');
        });
        tilesEl.appendChild(tile);
      }
    }

    AUDIO.playVoice('https://cdn.kinderesl.com/games/magic-spotlight/assets/guess-what.m4a');
  }

  $('btn-hear-clue').addEventListener('click', () => {
    const item = state.queue[state.currentIdx % state.queue.length];
    AUDIO.playVoice(item.audio);
  });

  $('btn-reveal-all').addEventListener('click', () => {
    if (state.revealed) return;
    state.revealed = true;
    $('reveal-frame').classList.add('is-revealed');
    AUDIO.playSfx('win');
    spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 55);
    const item = state.queue[state.currentIdx % state.queue.length];
    AUDIO.playVoice('https://cdn.kinderesl.com/games/magic-spotlight/assets/reveal-it.m4a');
    setTimeout(() => AUDIO.playVoice(item.audio), 1100);
  });

  $('btn-next-pic').addEventListener('click', () => {
    state.currentIdx++;
    loadCurrentPicture();
  });

  $('btn-start-game').addEventListener('click', startGame);
  $('btn-game-menu').addEventListener('click', () => showScreen('menu-screen'));

  initMenu();
  syncAudioButtons();
})();
