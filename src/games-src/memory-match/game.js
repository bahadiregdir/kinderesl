(function () {
  const DATA = window.KINDER_CDN_DATA;
  const AUDIO = window.KinderGameAudio;

  const TEAM_DEFS = [
    { name: 'Red Team', color: '#ef4444' },
    { name: 'Blue Team', color: '#3b82f6' },
    { name: 'Green Team', color: '#10b981' },
    { name: 'Purple Team', color: '#8b5cf6' },
  ];

  const TOPIC_IDS = ['farm', 'animals', 'food', 'weather', 'classroom', 'feelings', 'helpers', 'transport', 'winter'];

  const state = {
    topicId: 'farm',
    matchMode: 'pic-pic', // 'pic-pic' | 'pic-word'
    boardSize: 12,
    teamCount: 2,
    teams: [],
    activeTeamIdx: 0,
    cards: [],
    flipped: [],
    locked: false,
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
    TOPIC_IDS.forEach((id) => {
      const t = DATA.themes[id];
      if (!t || t.items.length === 0) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-tile' + (id === state.topicId ? ' selected' : '');
      btn.innerHTML = `<img src="${t.items[0].img}" alt="${t.title}" /><span class="t-title">${t.title}</span>`;
      btn.addEventListener('click', () => {
        state.topicId = id;
        grid.querySelectorAll('.topic-tile').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playSfx('tick');
      });
      grid.appendChild(btn);
    });

    bindSeg('match-mode-group', (v) => { state.matchMode = v; });
    bindSeg('size-group', (v) => { state.boardSize = Number(v); });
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
    const cur = state.teams[state.activeTeamIdx];
    const who = cur.players.length > 0 ? `${cur.name} (${cur.players[cur.playerIdx % cur.players.length]})` : cur.name;
    $('turn-banner').textContent = `${who}'s Turn — Flip 2 Cards!`;
  }

  function startGame() {
    buildTeams();
    state.activeTeamIdx = 0;
    state.flipped = [];
    state.locked = false;

    const theme = DATA.themes[state.topicId];
    const pairCount = state.boardSize / 2;
    const chosen = shuffle(theme.items).slice(0, pairCount);
    const deck = [];
    chosen.forEach((item, idx) => {
      AUDIO.preload(item.audio);
      deck.push({ uid: `${item.id}-a-${idx}`, pairId: item.id, kind: 'pic', item, matched: false, flipped: false });
      deck.push({ uid: `${item.id}-b-${idx}`, pairId: item.id, kind: state.matchMode === 'pic-word' ? 'word' : 'pic', item, matched: false, flipped: false });
    });
    state.cards = shuffle(deck);

    renderTeams();
    renderBoard();
    showScreen('game-screen');
  }

  function renderBoard() {
    const grid = $('mem-grid');
    grid.className = `mem-grid size-${state.boardSize}`;
    grid.innerHTML = '';

    state.cards.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mem-card' + (card.flipped ? ' is-flipped' : '') + (card.matched ? ' is-matched' : '');
      btn.id = `card-${card.uid}`;

      const frontContent =
        card.kind === 'word'
          ? `<span class="word-only">${card.item.label}</span>`
          : `<img src="${card.item.img}" alt="${card.item.label}" draggable="false" /><span class="sub-word">${card.item.label}</span>`;

      btn.innerHTML = `
        <div class="card-face card-back">${idx + 1}</div>
        <div class="card-face card-front">${frontContent}</div>
      `;

      btn.addEventListener('click', () => onFlipCard(card, btn));
      grid.appendChild(btn);
    });
  }

  function onFlipCard(card, el) {
    if (state.locked || card.flipped || card.matched) return;
    card.flipped = true;
    el.classList.add('is-flipped');
    AUDIO.playSfx('pop');
    AUDIO.playWord(card.item.audio);
    state.flipped.push(card);

    if (state.flipped.length === 2) {
      state.locked = true;
      const [c1, c2] = state.flipped;
      if (c1.pairId === c2.pairId) {
        c1.matched = true;
        c2.matched = true;
        $(`card-${c1.uid}`).classList.add('is-matched');
        $(`card-${c2.uid}`).classList.add('is-matched');
        state.teams[state.activeTeamIdx].score += 10;
        AUDIO.playSfx('score');
        const r = el.getBoundingClientRect();
        spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 35);
        state.flipped = [];
        state.locked = false;
        renderTeams();

        if (state.cards.every((c) => c.matched)) {
          setTimeout(showVictory, 650);
        }
      } else {
        setTimeout(() => {
          c1.flipped = false;
          c2.flipped = false;
          $(`card-${c1.uid}`).classList.remove('is-flipped');
          $(`card-${c2.uid}`).classList.remove('is-flipped');
          state.flipped = [];
          state.locked = false;

          const cur = state.teams[state.activeTeamIdx];
          if (cur.players.length > 0) cur.playerIdx = (cur.playerIdx + 1) % cur.players.length;
          state.activeTeamIdx = (state.activeTeamIdx + 1) % state.teams.length;
          renderTeams();
        }, 950);
      }
    }
  }

  function showVictory() {
    AUDIO.playSfx('win');
    spawnConfetti(window.innerWidth * 0.35, window.innerHeight * 0.4, 65);
    spawnConfetti(window.innerWidth * 0.65, window.innerHeight * 0.4, 65);
    const sorted = state.teams.slice().sort((a, b) => b.score - a.score);
    const top = sorted[0].score;
    const winners = sorted.filter((t) => t.score === top);
    $('victory-title').textContent = winners.length > 1 ? `It's a Tie!` : `${winners[0].name} Wins!`;
    $('victory-scores').textContent = state.teams.map((t) => `${t.name}: ${t.score} pts`).join('  •  ');
    const theme = DATA.themes[state.topicId];
    $('ws-companion-text').textContent = `Continue on paper: ${theme.wsTitle}`;
    $('ws-companion-link').href = theme.wsUrl;
    showScreen('victory-screen');
  }

  $('btn-start-game').addEventListener('click', startGame);
  $('btn-play-again').addEventListener('click', startGame);
  $('btn-back-menu').addEventListener('click', () => showScreen('menu-screen'));
  $('btn-game-menu').addEventListener('click', () => showScreen('menu-screen'));

  initMenu();
})();
