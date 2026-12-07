(function () {
  const DATA = window.KINDER_CDN_DATA;
  const AUDIO = window.KinderGameAudio;

  const TEAM_DEFS = [
    { name: 'Red Team', color: '#ef4444' },
    { name: 'Blue Team', color: '#3b82f6' },
    { name: 'Green Team', color: '#10b981' },
    { name: 'Purple Team', color: '#8b5cf6' },
  ];

  const SCENES = [
    { id: 'all', title: 'Mega Classroom Mix', icon: 'https://cdn.kinderesl.com/clipart-color/spring/rainbow.png' },
    { id: 'farm', title: 'Farm & Animals', icon: 'https://cdn.kinderesl.com/clipart-color/farm/cow.png', themes: ['farm', 'animals'] },
    { id: 'food', title: 'Food & Kitchen', icon: 'https://cdn.kinderesl.com/clipart-color/food/apple.png', themes: ['food', 'classroom'] },
    { id: 'weather', title: 'Weather & Winter', icon: 'https://cdn.kinderesl.com/clipart-color/winter/snowman.png', themes: ['weather', 'winter'] },
  ];

  const state = {
    sceneId: 'all',
    promptMode: 'word-audio',
    boardCount: 15,
    teamCount: 2,
    teams: [],
    activeTeamIdx: 0,
    boardItems: [],
    targetsQueue: [],
    targetIdx: 0,
    foundCount: 0,
    confetti: [],
  };

  const $ = (id) => document.getElementById(id);
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $(id).classList.add('active');
  }
  function shuffle(arr) {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  }

  // Confetti
  const cCanvas = $('confetti-canvas');
  const cCtx = cCanvas.getContext('2d');
  function resizeConfetti() { cCanvas.width = window.innerWidth; cCanvas.height = window.innerHeight; }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();
  function spawnConfetti(x, y, count) {
    const colors = ['#facc15', '#ef4444', '#3b82f6', '#10b981', '#ec4899', '#a855f7'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 10;
      state.confetti.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 4, size: 7 + Math.random() * 8, color: colors[i % colors.length], rot: Math.random() * 3, vRot: (Math.random() - 0.5) * 0.25, alpha: 1 });
    }
  }
  function tickConfetti() {
    cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const p = state.confetti[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.rot += p.vRot; p.alpha -= 0.014;
      if (p.alpha <= 0 || p.y > cCanvas.height + 30) { state.confetti.splice(i, 1); continue; }
      cCtx.save(); cCtx.globalAlpha = Math.max(0, p.alpha); cCtx.translate(p.x, p.y); cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color; cCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65); cCtx.restore();
    }
    requestAnimationFrame(tickConfetti);
  }
  requestAnimationFrame(tickConfetti);

  function buildTeams() {
    const raw = $('input-class-roster').value || '';
    localStorage.setItem('kinderesl_class_roster', raw);
    const names = raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    state.teams = [];
    for (let i = 0; i < state.teamCount; i++) {
      state.teams.push({ name: TEAM_DEFS[i].name, color: TEAM_DEFS[i].color, score: 0, players: [], playerIdx: 0 });
    }
    names.forEach((n, idx) => state.teams[idx % state.teamCount].players.push(n));
  }

  function initMenu() {
    const grid = $('topic-grid');
    grid.innerHTML = '';
    SCENES.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-tile' + (sc.id === state.sceneId ? ' selected' : '');
      btn.innerHTML = `<img src="${sc.icon}" alt="${sc.title}" /><span class="t-title">${sc.title}</span>`;
      btn.addEventListener('click', () => {
        state.sceneId = sc.id;
        grid.querySelectorAll('.topic-tile').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playSfx('tick');
      });
      grid.appendChild(btn);
    });

    bindSeg('prompt-mode-group', (v) => { state.promptMode = v; });
    bindSeg('count-group', (v) => { state.boardCount = Number(v); });
    bindSeg('team-count-group', (v) => { state.teamCount = Number(v); });

    const saved = localStorage.getItem('kinderesl_class_roster') || '';
    if (saved) $('input-class-roster').value = saved;
    $('input-class-roster').addEventListener('input', (e) => {
      localStorage.setItem('kinderesl_class_roster', e.target.value);
    });
  }

  function bindSeg(id, cb) {
    const g = $(id);
    g.querySelectorAll('.seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        g.querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('selected'));
        b.classList.add('selected');
        cb(b.dataset.val);
        AUDIO.playSfx('tick');
      });
    });
  }

  function toggleSound() {
    const next = !AUDIO.isSoundOn();
    AUDIO.setSound(next);
    $('btn-menu-sound').textContent = next ? 'Sound: ON' : 'Sound: OFF';
    $('btn-menu-sound').classList.toggle('is-on', next);
    $('btn-game-sound').textContent = next ? 'Sound' : 'Muted';
    $('btn-game-sound').classList.toggle('is-on', next);
  }
  function toggleFs() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  }
  $('btn-menu-sound').addEventListener('click', toggleSound);
  $('btn-game-sound').addEventListener('click', toggleSound);
  $('btn-fullscreen').addEventListener('click', toggleFs);
  $('btn-game-fs').addEventListener('click', toggleFs);

  function renderTeams() {
    const bar = $('teams-bar');
    bar.innerHTML = '';
    state.teams.forEach((t, idx) => {
      const card = document.createElement('div');
      card.className = 'team-score-card' + (idx === state.activeTeamIdx ? ' active-turn' : '');
      const who = t.players.length > 0 ? `Up: ${t.players[t.playerIdx % t.players.length]}` : 'Class Team';
      card.innerHTML = `<div class="team-meta"><span class="t-name">${t.name}</span><span class="t-player">${who}</span></div><span class="team-pts" style="background:${t.color}">${t.score}</span>`;
      bar.appendChild(card);
    });
  }

  function startGame() {
    buildTeams();
    state.activeTeamIdx = 0;
    state.foundCount = 0;
    state.targetIdx = 0;

    const scene = SCENES.find((s) => s.id === state.sceneId);
    let pool = DATA.allItems;
    if (scene.themes) {
      pool = DATA.allItems.filter((i) => scene.themes.includes(i.theme));
    }
    if (pool.length < state.boardCount) pool = DATA.allItems;

    state.boardItems = shuffle(pool).slice(0, state.boardCount);
    state.targetsQueue = shuffle(state.boardItems).slice(0, Math.min(10, state.boardItems.length));

    state.boardItems.forEach((i) => AUDIO.preload(i.audio));

    renderTeams();
    renderBoard();
    showScreen('game-screen');
    announceTarget();
  }

  function renderBoard() {
    const board = $('spy-board');
    board.className = `spy-board count-${state.boardCount}`;
    board.innerHTML = '';

    state.boardItems.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spy-item';
      btn.id = `spy-${item.id}`;
      const rot = Math.round((Math.random() - 0.5) * 20);
      btn.innerHTML = `<img src="${item.img}" alt="${item.label}" style="transform:rotate(${rot}deg);" draggable="false" />`;
      btn.addEventListener('click', () => onTapItem(item, btn));
      board.appendChild(btn);
    });
  }

  function announceTarget() {
    const target = state.targetsQueue[state.targetIdx];
    const cur = state.teams[state.activeTeamIdx];
    const who = cur.players.length > 0 ? `${cur.name} (${cur.players[cur.playerIdx % cur.players.length]})` : cur.name;

    if (state.promptMode === 'audio-only') {
      $('spy-prompt-text').textContent = `${who}: Listen & Find! (${state.targetIdx + 1}/${state.targetsQueue.length})`;
    } else {
      $('spy-prompt-text').textContent = `${who} — I Spy: ${target.label}! (${state.targetIdx + 1}/${state.targetsQueue.length})`;
    }
    AUDIO.playWord(target.audio);
  }

  function onTapItem(item, el) {
    const target = state.targetsQueue[state.targetIdx];
    if (!target) return;

    if (item.id === target.id) {
      el.classList.add('is-found');
      AUDIO.playSfx('score');
      state.teams[state.activeTeamIdx].score += 10;
      const r = el.getBoundingClientRect();
      spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 40);

      const cur = state.teams[state.activeTeamIdx];
      if (cur.players.length > 0) cur.playerIdx = (cur.playerIdx + 1) % cur.players.length;
      state.activeTeamIdx = (state.activeTeamIdx + 1) % state.teams.length;
      renderTeams();

      state.targetIdx++;
      if (state.targetIdx >= state.targetsQueue.length) {
        setTimeout(showVictory, 650);
      } else {
        setTimeout(announceTarget, 650);
      }
    } else {
      AUDIO.playSfx('wrong');
      el.classList.remove('is-wrong');
      void el.offsetWidth;
      el.classList.add('is-wrong');
    }
  }

  $('btn-hear-target').addEventListener('click', () => {
    const target = state.targetsQueue[state.targetIdx];
    if (target) AUDIO.playWord(target.audio);
  });

  function showVictory() {
    AUDIO.playSfx('win');
    spawnConfetti(window.innerWidth * 0.35, window.innerHeight * 0.4, 65);
    spawnConfetti(window.innerWidth * 0.65, window.innerHeight * 0.4, 65);
    const sorted = state.teams.slice().sort((a, b) => b.score - a.score);
    const top = sorted[0].score;
    const winners = sorted.filter((t) => t.score === top);
    $('victory-title').textContent = winners.length > 1 ? `It's a Tie!` : `${winners[0].name} Wins!`;
    $('victory-scores').textContent = state.teams.map((t) => `${t.name}: ${t.score} pts`).join('  •  ');
    showScreen('victory-screen');
  }

  $('btn-start-game').addEventListener('click', startGame);
  $('btn-play-again').addEventListener('click', startGame);
  $('btn-back-menu').addEventListener('click', () => showScreen('menu-screen'));
  $('btn-game-menu').addEventListener('click', () => showScreen('menu-screen'));

  initMenu();
})();
