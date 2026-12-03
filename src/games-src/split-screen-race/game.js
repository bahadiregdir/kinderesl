(function () {
  const DATA = window.KINDER_RACE_DATA;
  const SPRITES = window.KINDER_SPRITES;
  const AUDIO = window.KinderRaceAudio;

  const state = {
    topicId: 'farm',
    arenaId: 'tug',
    goalScore: 7,
    cardsPerSide: 4,
    promptMode: 'word-audio', // 'word-audio' | 'audio-only' | 'word-only'
    leftName: 'Red Team',
    rightName: 'Blue Team',
    leftColor: '#ef4444',
    rightColor: '#3b82f6',

    leftScore: 0,
    rightScore: 0,
    roundActive: false,
    currentTarget: null,
    lastTargetWord: null,
    leftLockedUntil: 0,
    rightLockedUntil: 0,
    confetti: [],
    leftPlayers: [],
    rightPlayers: [],
    turnIndex: 0,
  };

  const $ = (id) => document.getElementById(id);

  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $(screenId).classList.add('active');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ==========================================================
  // CONFETTI CANVAS ENGINE
  // ==========================================================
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
        x: x,
        y: y,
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

  // ==========================================================
  // LOBBY & SETTINGS INITIALIZATION (ZERO EMOJIS!)
  // ==========================================================
  function refreshTeamPreview() {
    $('lobby-left-mascot').innerHTML = SPRITES.mascotLeft;
    $('lobby-right-mascot').innerHTML = SPRITES.mascotRight;
    $('lobby-left-name').textContent = state.leftName;
    $('lobby-right-name').textContent = state.rightName;
  }

  function initMenu() {
    $('plaque-trophy-slot').innerHTML = SPRITES.trophy;
    $('victory-trophy-slot').innerHTML = SPRITES.trophy;
    $('ico-settings-slot').innerHTML = SPRITES.icons.settings;
    $('ico-play-slot').innerHTML = SPRITES.icons.play;
    $('ico-replay-slot').innerHTML = SPRITES.icons.sound;

    const topicGrid = $('topic-grid');
    topicGrid.innerHTML = '';
    Object.values(DATA.topics).forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-tile' + (t.id === state.topicId ? ' selected' : '');
      btn.innerHTML = `
        <img src="${t.iconImg}" alt="${t.title}" />
        <span class="t-title">${t.title}</span>
        <span class="t-sub">${t.subtitle}</span>
      `;
      btn.addEventListener('click', () => {
        state.topicId = t.id;
        document.querySelectorAll('.topic-tile').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        preloadTopicAudio(t.id);
        AUDIO.playSfx('tick');
      });
      topicGrid.appendChild(btn);
    });

    const arenaGrid = $('arena-grid');
    arenaGrid.innerHTML = '';
    Object.values(DATA.arenas).forEach((a) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arena-card' + (a.id === state.arenaId ? ' selected' : '');
      btn.style.backgroundImage = `url('${a.bg}')`;
      btn.innerHTML = `<span class="a-title">${a.title}</span><span class="a-desc">${a.desc}</span>`;
      btn.addEventListener('click', () => {
        state.arenaId = a.id;
        document.querySelectorAll('.arena-card').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playSfx('tick');
      });
      arenaGrid.appendChild(btn);
    });

    const presetGroup = $('preset-group');
    presetGroup.innerHTML = '';
    DATA.teamPresets.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn' + (idx === 0 ? ' selected' : '');
      btn.textContent = `${p.leftName} vs ${p.rightName}`;
      btn.addEventListener('click', () => {
        presetGroup.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.leftName = p.leftName;
        state.rightName = p.rightName;
        state.leftColor = p.leftColor;
        state.rightColor = p.rightColor;
        $('input-left-name').value = p.leftName;
        $('input-right-name').value = p.rightName;
        $('swatch-left').style.background = p.leftColor;
        $('swatch-right').style.background = p.rightColor;
        refreshTeamPreview();
        AUDIO.playSfx('tick');
      });
      presetGroup.appendChild(btn);
    });

    bindSegmentedGroup('goal-group', (val) => {
      state.goalScore = Number(val);
    });
    bindSegmentedGroup('cards-group', (val) => {
      state.cardsPerSide = Number(val);
    });
    bindSegmentedGroup('prompt-group', (val) => {
      state.promptMode = val;
    });

    $('input-left-name').addEventListener('input', (e) => {
      state.leftName = e.target.value.trim() || 'Red Team';
      refreshTeamPreview();
    });
    $('input-right-name').addEventListener('input', (e) => {
      state.rightName = e.target.value.trim() || 'Blue Team';
      refreshTeamPreview();
    });

    // Settings modal open/close
    $('btn-open-settings').addEventListener('click', () => {
      $('settings-modal').classList.add('active');
      AUDIO.playSfx('tick');
    });
    $('btn-close-settings').addEventListener('click', () => {
      $('settings-modal').classList.remove('active');
      AUDIO.playSfx('tick');
    });
    $('settings-modal').addEventListener('click', (e) => {
      if (e.target === $('settings-modal')) {
        $('settings-modal').classList.remove('active');
      }
    });

    // Class Roster Auto-Split
    const savedRoster = localStorage.getItem('kinderesl_class_roster') || '';
    if (savedRoster) {
      $('input-class-roster').value = savedRoster;
      splitRoster(savedRoster, false);
    }

    $('input-class-roster').addEventListener('input', (e) => {
      localStorage.setItem('kinderesl_class_roster', e.target.value);
      splitRoster(e.target.value, false);
    });

    $('btn-split-roster').addEventListener('click', () => {
      const raw = $('input-class-roster').value;
      localStorage.setItem('kinderesl_class_roster', raw);
      splitRoster(raw, true);
      AUDIO.playSfx('tick');
    });

    refreshTeamPreview();
    preloadTopicAudio(state.topicId);
    preloadAnnouncerAudio();
  }

  function splitRoster(rawText, doShuffle) {
    const names = rawText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length < 2) {
      state.leftPlayers = [];
      state.rightPlayers = [];
      $('roster-status').textContent = names.length === 1 ? 'Need 2+ names' : 'No roster (Free Play)';
      return;
    }
    const list = doShuffle ? shuffle(names) : names;
    const mid = Math.ceil(list.length / 2);
    state.leftPlayers = list.slice(0, mid);
    state.rightPlayers = list.slice(mid);
    $('roster-status').textContent = `${state.leftPlayers.length} vs ${state.rightPlayers.length} students ready`;
  }

  function bindSegmentedGroup(groupId, onSelect) {
    const group = $(groupId);
    group.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        onSelect(btn.dataset.val);
        AUDIO.playSfx('tick');
      });
    });
  }

  function preloadTopicAudio(topicId) {
    const topic = DATA.topics[topicId];
    if (!topic) return;
    topic.items.forEach((item) => AUDIO.preload(item.audio));
  }

  function preloadAnnouncerAudio() {
    [
      'https://cdn.kinderesl.com/games/split-screen-race/assets/welcome.m4a',
      'https://cdn.kinderesl.com/games/split-screen-race/assets/countdown.m4a',
      'https://cdn.kinderesl.com/games/split-screen-race/assets/great-job.m4a',
      'https://cdn.kinderesl.com/games/split-screen-race/assets/super-fast.m4a',
      'https://cdn.kinderesl.com/games/split-screen-race/assets/way-to-go.m4a',
      'https://cdn.kinderesl.com/games/split-screen-race/assets/team-left-wins.m4a',
      'https://cdn.kinderesl.com/games/split-screen-race/assets/team-right-wins.m4a',
    ].forEach((u) => AUDIO.preload(u));
  }

  // ==========================================================
  // AUDIO & FULLSCREEN TOGGLES
  // ==========================================================
  function syncAudioButtons() {
    const vOn = AUDIO.isVoiceOn();
    const mOn = AUDIO.isBgmOn();
    $('btn-menu-voice').innerHTML = `${vOn ? SPRITES.icons.sound : SPRITES.icons.muted}<span>${vOn ? 'Voice: ON' : 'Muted'}</span>`;
    $('btn-menu-voice').classList.toggle('is-on', vOn);
    $('btn-game-voice').innerHTML = `${vOn ? SPRITES.icons.sound : SPRITES.icons.muted}<span>${vOn ? 'Voice' : 'Muted'}</span>`;

    $('btn-menu-music').innerHTML = `${SPRITES.icons.music}<span>${mOn ? 'Music: ON' : 'Music: OFF'}</span>`;
    $('btn-menu-music').classList.toggle('is-on', mOn);
    $('btn-game-music').innerHTML = `${SPRITES.icons.music}<span>${mOn ? 'Music On' : 'Music Off'}</span>`;

    $('btn-fullscreen').innerHTML = `${SPRITES.icons.fullscreen}<span>Fullscreen</span>`;
    $('btn-game-fs').innerHTML = `${SPRITES.icons.fullscreen}<span>Fullscreen</span>`;
  }

  function toggleVoice() {
    const next = !AUDIO.isVoiceOn();
    AUDIO.setVoice(next);
    AUDIO.setSfx(next);
    syncAudioButtons();
  }

  function toggleMusic() {
    AUDIO.setBgm(!AUDIO.isBgmOn());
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
  $('btn-menu-music').addEventListener('click', toggleMusic);
  $('btn-game-music').addEventListener('click', toggleMusic);
  $('btn-fullscreen').addEventListener('click', toggleFullscreen);
  $('btn-game-fs').addEventListener('click', toggleFullscreen);

  // ==========================================================
  // START RACE & COUNTDOWN
  // ==========================================================
  function startRace() {
    state.leftScore = 0;
    state.rightScore = 0;
    state.turnIndex = 0;
    state.lastTargetWord = null;
    state.roundActive = false;

    const arena = DATA.arenas[state.arenaId];

    document.documentElement.style.setProperty('--left-color', state.leftColor);
    document.documentElement.style.setProperty('--right-color', state.rightColor);
    $('hud-left-name').textContent = state.leftName;
    $('hud-right-name').textContent = state.rightName;
    $('hud-left-mascot').innerHTML = SPRITES.mascotLeft;
    $('hud-right-mascot').innerHTML = SPRITES.mascotRight;
    document.querySelectorAll('.hud-goal').forEach((el) => {
      el.textContent = String(state.goalScore);
    });

    $('race-header').style.backgroundImage = `url('${arena.bg}')`;

    buildTrackUI();
    updateTrackProgress();
    showScreen('game-screen');
    runCountdown();
  }

  function buildTrackUI() {
    const container = $('track-lane-bg');

    if (state.arenaId === 'tug') {
      container.innerHTML = `
        <div class="tug-center-line"></div>
        <div class="tug-rope"></div>
        <div class="tug-knot" id="tug-knot">
          <div class="knot-sprite">${SPRITES.mascotLeft}</div>
          <div class="knot-flag"></div>
          <div class="knot-sprite">${SPRITES.mascotRight}</div>
        </div>
      `;
    } else {
      const leftVehicle =
        state.arenaId === 'rocket' ? SPRITES.rocketLeft : SPRITES.carLeft;
      const rightVehicle =
        state.arenaId === 'rocket' ? SPRITES.rocketRight : SPRITES.carRight;
      const finishSprite = state.arenaId === 'rocket' ? SPRITES.moon : SPRITES.finishFlag;

      container.innerHTML = `
        <div class="dual-lanes">
          <div class="lane-row">
            <div class="racer-token" id="racer-left">${leftVehicle}</div>
            <div class="finish-token">${finishSprite}</div>
          </div>
          <div class="lane-row">
            <div class="racer-token" id="racer-right">${rightVehicle}</div>
            <div class="finish-token">${finishSprite}</div>
          </div>
        </div>
      `;
    }
  }

  function updateTrackProgress() {
    $('hud-left-score').textContent = String(state.leftScore);
    $('hud-right-score').textContent = String(state.rightScore);

    if (state.arenaId === 'tug') {
      const diff = state.rightScore - state.leftScore;
      const maxDiff = Math.max(3, Math.ceil(state.goalScore * 0.75));
      const pct = Math.max(12, Math.min(88, 50 + (diff / maxDiff) * 36));
      const knot = $('tug-knot');
      if (knot) knot.style.left = `${pct}%`;
    } else {
      const leftPct = 5 + (state.leftScore / state.goalScore) * 85;
      const rightPct = 5 + (state.rightScore / state.goalScore) * 85;
      const rL = $('racer-left');
      const rR = $('racer-right');
      if (rL) rL.style.left = `${Math.min(90, leftPct)}%`;
      if (rR) rR.style.left = `${Math.min(90, rightPct)}%`;
    }
  }

  function runCountdown() {
    const overlay = $('countdown-overlay');
    const numEl = $('countdown-num');
    overlay.classList.add('active');

    const steps = ['3', '2', '1', 'GO!'];
    let idx = 0;

    AUDIO.playVoice('https://cdn.kinderesl.com/games/split-screen-race/assets/countdown.m4a');

    function showStep() {
      if (idx >= steps.length) {
        overlay.classList.remove('active');
        nextRound();
        return;
      }
      numEl.textContent = steps[idx];
      numEl.style.animation = 'none';
      void numEl.offsetWidth;
      numEl.style.animation = 'popIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)';
      if (idx < 3) AUDIO.playSfx('tick');
      else AUDIO.playSfx('go');
      idx++;
      setTimeout(showStep, 560);
    }
    showStep();
  }

  // ==========================================================
  // ROUND GENERATION & MULTI-TOUCH HANDLING
  // ==========================================================
  function nextRound() {
    const topic = DATA.topics[state.topicId];
    const pool = topic.items.filter((i) => i.word !== state.lastTargetWord);
    const target = pool[Math.floor(Math.random() * pool.length)];
    state.currentTarget = target;
    state.lastTargetWord = target.word;
    state.roundActive = true;
    state.leftLockedUntil = 0;
    state.rightLockedUntil = 0;

    const others = shuffle(topic.items.filter((i) => i.word !== target.word)).slice(
      0,
      state.cardsPerSide - 1
    );
    const leftCards = shuffle([target, ...others]);
    const rightCards = shuffle([target, ...others]);

    renderSideGrid('grid-left', 'left', leftCards);
    renderSideGrid('grid-right', 'right', rightCards);

    // Show whose turn it is from the Class Roster
    const leftBadge = $('turn-left-badge');
    const rightBadge = $('turn-right-badge');
    if (state.leftPlayers.length > 0 && state.rightPlayers.length > 0) {
      const lName = state.leftPlayers[state.turnIndex % state.leftPlayers.length];
      const rName = state.rightPlayers[state.turnIndex % state.rightPlayers.length];
      leftBadge.textContent = `Up: ${lName}`;
      rightBadge.textContent = `Up: ${rName}`;
      leftBadge.style.display = 'inline-flex';
      rightBadge.style.display = 'inline-flex';
      state.turnIndex++;
    } else {
      leftBadge.style.display = 'none';
      rightBadge.style.display = 'none';
    }

    const promptEl = $('prompt-word');
    const replayBtn = $('btn-replay-word');
    if (state.promptMode === 'audio-only') {
      promptEl.textContent = 'Listen & Tap!';
      replayBtn.style.display = 'inline-flex';
      AUDIO.playVoice(target.audio);
    } else if (state.promptMode === 'word-only') {
      promptEl.textContent = `Tap: ${target.label}`;
      replayBtn.style.display = 'none';
    } else {
      promptEl.textContent = `Tap: ${target.label}`;
      replayBtn.style.display = 'inline-flex';
      AUDIO.playVoice(target.audio);
    }
  }

  function renderSideGrid(gridId, side, cards) {
    const grid = $(gridId);
    grid.className = `cards-grid count-${state.cardsPerSide}`;
    grid.innerHTML = '';

    cards.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.word = item.word;
      btn.innerHTML = `
        <img src="${item.img}" alt="${item.label}" draggable="false" />
        ${state.promptMode === 'audio-only' ? '' : `<span class="card-label">${item.label}</span>`}
      `;

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handleCardTap(side, item.word, btn);
      });

      grid.appendChild(btn);
    });
  }

  function handleCardTap(side, word, cardEl) {
    if (!state.roundActive) return;
    const now = performance.now();

    if (side === 'left' && now < state.leftLockedUntil) return;
    if (side === 'right' && now < state.rightLockedUntil) return;

    if (word === state.currentTarget.word) {
      state.roundActive = false;
      cardEl.classList.add('correct-flash');
      AUDIO.playSfx('score');

      const rect = cardEl.getBoundingClientRect();
      spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);

      if (side === 'left') state.leftScore++;
      else state.rightScore++;

      updateTrackProgress();

      if (state.leftScore >= state.goalScore || state.rightScore >= state.goalScore) {
        setTimeout(() => showVictory(side), 650);
        return;
      }

      const praises = [
        'https://cdn.kinderesl.com/games/split-screen-race/assets/great-job.m4a',
        'https://cdn.kinderesl.com/games/split-screen-race/assets/super-fast.m4a',
        'https://cdn.kinderesl.com/games/split-screen-race/assets/way-to-go.m4a',
      ];
      if ((state.leftScore + state.rightScore) % 2 === 1) {
        setTimeout(() => {
          AUDIO.playVoice(praises[Math.floor(Math.random() * praises.length)]);
        }, 180);
      }

      setTimeout(nextRound, 950);
    } else {
      AUDIO.playSfx('wrong');
      cardEl.classList.remove('wrong-shake');
      void cardEl.offsetWidth;
      cardEl.classList.add('wrong-shake');
      if (side === 'left') state.leftLockedUntil = now + 650;
      else state.rightLockedUntil = now + 650;
    }
  }

  function showVictory(winnerSide) {
    AUDIO.playSfx('win');
    spawnConfetti(window.innerWidth * 0.3, window.innerHeight * 0.4, 70);
    spawnConfetti(window.innerWidth * 0.7, window.innerHeight * 0.4, 70);

    const winnerName = winnerSide === 'left' ? state.leftName : state.rightName;
    $('victory-title').textContent = `${winnerName} Wins!`;
    $('victory-scores').innerHTML = `
      <span style="color:${state.leftColor}">${state.leftName}: ${state.leftScore}</span>
      <span>|</span>
      <span style="color:${state.rightColor}">${state.rightName}: ${state.rightScore}</span>
    `;

    const topic = DATA.topics[state.topicId];
    $('ws-companion-text').textContent = `Continue this lesson on paper: ${topic.worksheetTitle}`;
    $('ws-companion-link').href = topic.worksheetUrl;

    if (winnerSide === 'left') {
      AUDIO.playVoice('https://cdn.kinderesl.com/games/split-screen-race/assets/team-left-wins.m4a');
    } else {
      AUDIO.playVoice('https://cdn.kinderesl.com/games/split-screen-race/assets/team-right-wins.m4a');
    }

    showScreen('victory-screen');
  }

  $('btn-start-game').addEventListener('click', startRace);
  $('btn-play-again').addEventListener('click', startRace);
  $('btn-back-menu').addEventListener('click', () => {
    state.roundActive = false;
    showScreen('menu-screen');
  });
  $('btn-game-menu').addEventListener('click', () => {
    state.roundActive = false;
    showScreen('menu-screen');
  });
  $('btn-replay-word').addEventListener('click', () => {
    if (state.currentTarget) AUDIO.playVoice(state.currentTarget.audio);
  });

  window.addEventListener('keydown', (e) => {
    if (!state.roundActive) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.currentTarget) AUDIO.playVoice(state.currentTarget.audio);
      return;
    }
    const leftKeys = ['Digit1', 'Digit2', 'Digit3', 'Digit4'];
    const rightKeys = ['Digit7', 'Digit8', 'Digit9', 'Digit0'];
    const lIdx = leftKeys.indexOf(e.code);
    if (lIdx !== -1) {
      const card = $('grid-left').children[lIdx];
      if (card) handleCardTap('left', card.dataset.word, card);
    }
    const rIdx = rightKeys.indexOf(e.code);
    if (rIdx !== -1) {
      const card = $('grid-right').children[rIdx];
      if (card) handleCardTap('right', card.dataset.word, card);
    }
  });

  initMenu();
  syncAudioButtons();
})();
