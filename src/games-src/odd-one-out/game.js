(function () {
  const DATA = window.KINDER_CDN_DATA;
  const AUDIO = window.KinderGameAudio;

  const TEAM_DEFS = [
    { name: 'Red Team', color: '#ef4444' },
    { name: 'Blue Team', color: '#3b82f6' },
    { name: 'Green Team', color: '#10b981' },
    { name: 'Purple Team', color: '#8b5cf6' },
  ];

  const CATEGORY_PAIRS = [
    {
      id: 'winter-summer',
      title: 'Winter vs Summer',
      sub: 'Snowman, Mitten vs Watermelon, Beach Ball',
      mainTheme: 'winter',
      oddTheme: 'summer',
      icon: 'https://cdn.kinderesl.com/clipart-color/winter/snowman.png',
      wsTitle: 'Penny Packs for a Snowy Day: Winter Odd One Out',
      wsUrl: '/worksheets/winter-odd-one-out-visual-discrimination',
    },
    {
      id: 'farm-transport',
      title: 'Farm vs Vehicles',
      sub: 'Cow, Pig, Duck vs Train, Bus, Car',
      mainTheme: 'farm',
      oddTheme: 'transport',
      icon: 'https://cdn.kinderesl.com/clipart-color/farm/cow.png',
      wsTitle: 'Farm Animals Match & Cut-and-Paste',
      wsUrl: '/worksheets/farm-animals-esl-vocabulary-and-tracing',
    },
    {
      id: 'food-clothes',
      title: 'Food vs Clothes',
      sub: 'Apple, Grapes, Bun vs Hat, Shirt, Socks',
      mainTheme: 'food',
      oddTheme: 'clothes',
      icon: 'https://cdn.kinderesl.com/clipart-color/food/apple.png',
      wsTitle: 'Odd One Out: Food & Snacks',
      wsUrl: '/worksheets/odd-one-out-food-and-snacks-worksheet',
    },
    {
      id: 'animals-classroom',
      title: 'Animals vs School',
      sub: 'Cat, Dog, Bee vs Book, Pencil, Chair',
      mainTheme: 'animals',
      oddTheme: 'classroom',
      icon: 'https://cdn.kinderesl.com/clipart-color/animals/cat.png',
      wsTitle: 'Classroom Objects ESL Flashcards',
      wsUrl: '/worksheets/classroom-objects-esl-flashcards',
    },
    {
      id: 'weather-shapes',
      title: 'Weather vs Shapes',
      sub: 'Sun, Rain, Cloud vs Circle, Square, Triangle',
      mainTheme: 'weather',
      oddTheme: 'shapes',
      icon: 'https://cdn.kinderesl.com/clipart-color/weather/sun.png',
      wsTitle: 'Preschool Weather Chart and Cards',
      wsUrl: '/worksheets/preschool-weather-chart-and-cards',
    },
    {
      id: 'mega-mix',
      title: 'Mega Theme Mix',
      sub: 'Random categories every round!',
      mainTheme: null,
      oddTheme: null,
      icon: 'https://cdn.kinderesl.com/clipart-color/spring/rainbow.png',
      wsTitle: 'Penny Packs for a Snowy Day: Winter Odd One Out',
      wsUrl: '/worksheets/winter-odd-one-out-visual-discrimination',
    },
  ];

  const state = {
    pairId: 'winter-summer',
    teamCount: 2,
    totalRounds: 8,
    roundNum: 0,
    teams: [],
    activeTeamIdx: 0,
    roundSolved: false,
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
    const grid = $('pair-grid');
    grid.innerHTML = '';
    CATEGORY_PAIRS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pair-tile' + (p.id === state.pairId ? ' selected' : '');
      btn.innerHTML = `<img src="${p.icon}" alt="${p.title}" /><span class="t-title">${p.title}</span><span class="t-sub">${p.sub}</span>`;
      btn.addEventListener('click', () => {
        state.pairId = p.id;
        grid.querySelectorAll('.pair-tile').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        AUDIO.playSfx('tick');
      });
      grid.appendChild(btn);
    });

    bindSeg('team-count-group', (v) => { state.teamCount = Number(v); });
    bindSeg('rounds-group', (v) => { state.totalRounds = Number(v); });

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
    state.roundNum = 0;
    state.activeTeamIdx = 0;
    showScreen('game-screen');
    loadRound();
  }

  function loadRound() {
    state.roundSolved = false;
    $('feedback-bar').classList.remove('active');
    renderTeams();

    const pair = CATEGORY_PAIRS.find((p) => p.id === state.pairId);
    const themeKeys = Object.keys(DATA.themes).filter((k) => DATA.themes[k].items.length >= 4);
    let mainKey = pair.mainTheme;
    let oddKey = pair.oddTheme;
    if (!mainKey) {
      const picked = shuffle(themeKeys);
      mainKey = picked[0];
      oddKey = picked[1];
    }

    const mainTheme = DATA.themes[mainKey];
    const oddTheme = DATA.themes[oddKey];
    const mainItems = shuffle(mainTheme.items).slice(0, 3);
    const oddItem = shuffle(oddTheme.items)[0];
    const cards = shuffle([...mainItems, oddItem]);

    const cur = state.teams[state.activeTeamIdx];
    const who = cur.players.length > 0 ? `${cur.name} (${cur.players[cur.playerIdx % cur.players.length]})` : cur.name;
    $('prompt-ribbon').textContent = `Round ${state.roundNum + 1}/${state.totalRounds} • ${who}: Tap the Odd One Out!`;

    const arena = $('cards-arena');
    arena.innerHTML = '';
    cards.forEach((item) => {
      AUDIO.preload(item.audio);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'odd-card';
      btn.innerHTML = `<img src="${item.img}" alt="${item.label}" draggable="false" /><span class="card-word">${item.label}</span>`;
      btn.addEventListener('click', () => {
        AUDIO.playWord(item.audio);
        if (state.roundSolved) return;

        if (item.id === oddItem.id) {
          state.roundSolved = true;
          btn.classList.add('is-correct');
          AUDIO.playSfx('score');
          cur.score += 10;
          renderTeams();
          const r = btn.getBoundingClientRect();
          spawnConfetti(r.left + r.width / 2, r.top + r.height / 2, 45);
          $('feedback-text').textContent = `Yes! ${oddItem.label} is from ${oddTheme.title}, not ${mainTheme.title}!`;
          $('feedback-bar').classList.add('active');
        } else {
          AUDIO.playSfx('wrong');
          btn.classList.remove('is-wrong');
          void btn.offsetWidth;
          btn.classList.add('is-wrong');
        }
      });
      arena.appendChild(btn);
    });
  }

  $('btn-next-round').addEventListener('click', () => {
    const cur = state.teams[state.activeTeamIdx];
    if (cur.players.length > 0) cur.playerIdx = (cur.playerIdx + 1) % cur.players.length;
    state.activeTeamIdx = (state.activeTeamIdx + 1) % state.teams.length;
    state.roundNum++;
    if (state.roundNum >= state.totalRounds) {
      showVictory();
    } else {
      loadRound();
    }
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
    const pair = CATEGORY_PAIRS.find((p) => p.id === state.pairId);
    $('ws-companion-text').textContent = `Continue on paper: ${pair.wsTitle}`;
    $('ws-companion-link').href = pair.wsUrl;
    showScreen('victory-screen');
  }

  $('btn-start-game').addEventListener('click', startGame);
  $('btn-play-again').addEventListener('click', startGame);
  $('btn-back-menu').addEventListener('click', () => showScreen('menu-screen'));
  $('btn-game-menu').addEventListener('click', () => showScreen('menu-screen'));

  initMenu();
})();
