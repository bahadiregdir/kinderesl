(function () {
  const DATA = window.KINDER_CDN_DATA;
  const AUDIO = window.KinderGameAudio;

  const TEAM_DEFS = [
    { name: 'Red Team', color: '#ef4444' },
    { name: 'Blue Team', color: '#3b82f6' },
    { name: 'Green Team', color: '#10b981' },
    { name: 'Purple Team', color: '#8b5cf6' },
  ];

  const PACKS = [
    {
      id: 'all',
      title: 'All CVC Words',
      sub: 'Cat, Dog, Sun, Pig, Bus, Cup',
      icon: 'https://cdn.kinderesl.com/clipart-color/animals/cat.png',
      filter: () => true,
    },
    {
      id: 'short-a',
      title: 'Short A & E',
      sub: 'Cat, Bat, Hat, Bag, Bed, Pen',
      icon: 'https://cdn.kinderesl.com/clipart-color/clothes/hat.png',
      filter: (w) => w.id[1] === 'a' || w.id[1] === 'e',
    },
    {
      id: 'short-i',
      title: 'Short I Words',
      sub: 'Pig, Bin, Bib, Lid, Wig',
      icon: 'https://cdn.kinderesl.com/clipart-color/farm/pig.png',
      filter: (w) => w.id[1] === 'i',
    },
    {
      id: 'short-ou',
      title: 'Short O & U',
      sub: 'Dog, Box, Pot, Sun, Bus, Cup',
      icon: 'https://cdn.kinderesl.com/clipart-color/weather/sun.png',
      filter: (w) => w.id[1] === 'o' || w.id[1] === 'u',
    },
  ];

  const ALL_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

  const state = {
    packId: 'all',
    teamCount: 2,
    totalRounds: 8,
    roundNum: 0,
    teams: [],
    activeTeamIdx: 0,
    queue: [],
    currentWord: null,
    slots: ['', '', ''],
    bankTiles: [], // { char, used }
    solved: false,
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
    const grid = $('pack-grid');
    grid.innerHTML = '';
    PACKS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pack-tile' + (p.id === state.packId ? ' selected' : '');
      btn.innerHTML = `<img src="${p.icon}" alt="${p.title}" /><span class="t-title">${p.title}</span><span class="t-sub">${p.sub}</span>`;
      btn.addEventListener('click', () => {
        state.packId = p.id;
        grid.querySelectorAll('.pack-tile').forEach((b) => b.classList.remove('selected'));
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
    const pack = PACKS.find((p) => p.id === state.packId);
    const matching = DATA.cvcItems.filter(pack.filter);
    state.queue = shuffle(matching.length >= 4 ? matching : DATA.cvcItems);
    state.roundNum = 0;
    state.activeTeamIdx = 0;
    showScreen('game-screen');
    loadWord();
  }

  function loadWord() {
    const item = state.queue[state.roundNum % state.queue.length];
    state.currentWord = item;
    state.slots = ['', '', ''];
    state.solved = false;

    const targetChars = item.id.split('');
    const distractors = shuffle(ALL_LETTERS.filter((l) => !targetChars.includes(l))).slice(0, 3);
    state.bankTiles = shuffle([...targetChars, ...distractors]).map((ch) => ({ char: ch, used: false }));

    AUDIO.preload(item.audio);
    $('cvc-img').src = item.img;
    $('btn-next-word').style.display = 'none';
    $('btn-clear-boxes').style.display = 'inline-flex';

    renderTeams();
    const cur = state.teams[state.activeTeamIdx];
    const who = cur.players.length > 0 ? `${cur.name} (${cur.players[cur.playerIdx % cur.players.length]})` : cur.name;
    $('turn-pill').textContent = `Word ${state.roundNum + 1}/${state.totalRounds} • ${who}`;

    renderBoxes();
    renderBank();
    AUDIO.playWord(item.audio);
  }

  function renderBoxes(markWrong) {
    const row = $('elkonin-row');
    row.innerHTML = '';
    state.slots.forEach((ch, idx) => {
      const box = document.createElement('button');
      box.type = 'button';
      const roleClass = idx === 1 ? 'is-vowel' : 'is-consonant';
      box.className = `sound-box ${roleClass}` + (state.solved ? ' is-solved' : '') + (markWrong ? ' is-wrong' : '');
      box.textContent = ch;
      box.addEventListener('click', () => {
        if (state.solved || !ch) return;
        const tile = state.bankTiles.find((t) => t.used && t.char === ch);
        if (tile) tile.used = false;
        state.slots[idx] = '';
        AUDIO.playSfx('tick');
        renderBoxes();
        renderBank();
      });
      row.appendChild(box);
    });
  }

  function renderBank() {
    const bank = $('letter-bank');
    bank.innerHTML = '';
    state.bankTiles.forEach((tile) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'letter-tile' + (tile.used ? ' used' : '');
      btn.textContent = tile.char;
      btn.addEventListener('click', () => {
        if (state.solved || tile.used) return;
        const emptyIdx = state.slots.indexOf('');
        if (emptyIdx === -1) return;
        tile.used = true;
        state.slots[emptyIdx] = tile.char;
        AUDIO.playSfx('pop');
        renderBoxes();
        renderBank();
        checkWordComplete();
      });
      bank.appendChild(btn);
    });
  }

  function checkWordComplete() {
    if (state.slots.includes('')) return;
    const spelled = state.slots.join('');
    if (spelled === state.currentWord.id) {
      state.solved = true;
      AUDIO.playSfx('score');
      AUDIO.playWord(state.currentWord.audio);
      state.teams[state.activeTeamIdx].score += 10;
      renderTeams();
      renderBoxes();
      $('btn-next-word').style.display = 'inline-flex';
      $('btn-clear-boxes').style.display = 'none';
      spawnConfetti(window.innerWidth * 0.65, window.innerHeight * 0.45, 50);
    } else {
      AUDIO.playSfx('wrong');
      renderBoxes(true);
      setTimeout(() => {
        state.slots = ['', '', ''];
        state.bankTiles.forEach((t) => { t.used = false; });
        renderBoxes();
        renderBank();
      }, 650);
    }
  }

  $('btn-clear-boxes').addEventListener('click', () => {
    if (state.solved) return;
    state.slots = ['', '', ''];
    state.bankTiles.forEach((t) => { t.used = false; });
    AUDIO.playSfx('tick');
    renderBoxes();
    renderBank();
  });

  $('btn-hear-word').addEventListener('click', () => {
    if (state.currentWord) AUDIO.playWord(state.currentWord.audio);
  });
  $('cvc-img').addEventListener('click', () => {
    if (state.currentWord) AUDIO.playWord(state.currentWord.audio);
  });

  $('btn-next-word').addEventListener('click', () => {
    const cur = state.teams[state.activeTeamIdx];
    if (cur.players.length > 0) cur.playerIdx = (cur.playerIdx + 1) % cur.players.length;
    state.activeTeamIdx = (state.activeTeamIdx + 1) % state.teams.length;
    state.roundNum++;
    if (state.roundNum >= state.totalRounds) showVictory();
    else loadWord();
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
