(function () {
  const DATA = window.KINDER_RACE_DATA;
  const AUDIO = window.KinderRaceAudio;

  const TEAM_DEFS = [
    { name: 'Red Team', color: '#ef4444' },
    { name: 'Blue Team', color: '#3b82f6' },
    { name: 'Green Team', color: '#10b981' },
    { name: 'Purple Team', color: '#8b5cf6' },
  ];

  const TPR_PROMPTS = [
    'Everybody stand up and jump 3 times!',
    'Clap your hands 5 times together!',
    'Show your biggest happy smile!',
    'Flap your arms like a bird and count to 3!',
    'Touch something blue in the classroom!',
  ];

  const state = {
    topicId: 'farm',
    teamCount: 2,
    gridSize: 12,
    teams: [], // { name, color, score, players: [], playerIdx: 0 }
    activeTeamIdx: 0,
    boxes: [], // { num, opened, type: 'question'|'bonus'|'steal'|'swap'|'tpr', item?, tprText? }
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

  // Confetti Canvas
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

  // ==========================================================
  // LOBBY & AUTO-TEAM GENERATOR
  // ==========================================================
  function buildTeamsFromRoster(doShuffle) {
    const raw = $('input-class-roster').value || '';
    localStorage.setItem('kinderesl_class_roster', raw);

    const names = raw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const list = doShuffle ? shuffle(names) : names;
    state.teams = [];
    for (let i = 0; i < state.teamCount; i++) {
      state.teams.push({
        name: TEAM_DEFS[i].name,
        color: TEAM_DEFS[i].color,
        score: 0,
        players: [],
        playerIdx: 0,
      });
    }
    list.forEach((n, idx) => {
      state.teams[idx % state.teamCount].players.push(n);
    });

    $('roster-count-badge').textContent =
      list.length > 0 ? `${list.length} Students` : 'Free Play';

    const preview = $('roster-preview');
    preview.innerHTML = '';
    state.teams.forEach((t) => {
      const chip = document.createElement('span');
      chip.className = 'team-chip';
      chip.style.background = t.color;
      chip.textContent =
        t.players.length > 0
          ? `${t.name}: ${t.players.join(', ')}`
          : `${t.name} (Open)`;
      preview.appendChild(chip);
    });
  }

  function initMenu() {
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
        AUDIO.playSfx('tick');
      });
      topicGrid.appendChild(btn);
    });

    bindSeg('team-count-group', (v) => {
      state.teamCount = Number(v);
      buildTeamsFromRoster(false);
    });
    bindSeg('grid-size-group', (v) => {
      state.gridSize = Number(v);
    });

    const saved = localStorage.getItem('kinderesl_class_roster') || '';
    if (saved) $('input-class-roster').value = saved;
    $('input-class-roster').addEventListener('input', () => buildTeamsFromRoster(false));
    $('btn-shuffle-teams').addEventListener('click', () => {
      buildTeamsFromRoster(true);
      AUDIO.playSfx('tick');
    });

    buildTeamsFromRoster(false);

    // Preload Mystery Grid audio
    [
      'https://cdn.kinderesl.com/games/mystery-grid/assets/pick-box.m4a',
      'https://cdn.kinderesl.com/games/mystery-grid/assets/bonus-points.m4a',
      'https://cdn.kinderesl.com/games/mystery-grid/assets/steal-points.m4a',
      'https://cdn.kinderesl.com/games/mystery-grid/assets/swap-scores.m4a',
      'https://cdn.kinderesl.com/games/mystery-grid/assets/tpr-time.m4a',
      'https://cdn.kinderesl.com/games/mystery-grid/assets/oops-trap.m4a',
      'https://cdn.kinderesl.com/games/mystery-grid/assets/winner.m4a',
    ].forEach((u) => AUDIO.preload(u));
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

  // Audio & Fullscreen
  function syncAudioButtons() {
    const vOn = AUDIO.isVoiceOn();
    const mOn = AUDIO.isBgmOn();
    $('btn-menu-voice').textContent = vOn ? 'Voice: ON' : 'Voice: OFF';
    $('btn-menu-voice').classList.toggle('is-on', vOn);
    $('btn-game-voice').textContent = vOn ? 'Voice' : 'Muted';
    $('btn-game-voice').classList.toggle('is-on', vOn);

    $('btn-menu-music').textContent = mOn ? 'Music: ON' : 'Music: OFF';
    $('btn-menu-music').classList.toggle('is-on', mOn);
    $('btn-game-music').textContent = mOn ? 'Music On' : 'Music Off';
    $('btn-game-music').classList.toggle('is-on', mOn);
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
  // GAME BOARD GENERATION & FLOW
  // ==========================================================
  function startGame() {
    buildTeamsFromRoster(false);
    state.activeTeamIdx = 0;

    const topic = DATA.topics[state.topicId];
    topic.items.forEach((i) => AUDIO.preload(i.audio));

    // Build Mystery Boxes (Questions + 4 Fun Power-Up Cards)
    const specials = shuffle(['bonus', 'steal', 'swap', 'tpr']);
    const count = state.gridSize;
    const pool = shuffle(topic.items);

    const rawBoxes = [];
    for (let i = 0; i < count; i++) {
      if (i < specials.length) {
        const sp = specials[i];
        rawBoxes.push({
          type: sp,
          tprText: TPR_PROMPTS[Math.floor(Math.random() * TPR_PROMPTS.length)],
        });
      } else {
        const item = pool[(i - specials.length) % pool.length];
        rawBoxes.push({
          type: 'question',
          item,
        });
      }
    }

    state.boxes = shuffle(rawBoxes).map((b, idx) => ({
      ...b,
      num: idx + 1,
      opened: false,
    }));

    renderScoreboard();
    renderChestGrid();
    showScreen('game-screen');
    AUDIO.playVoice('https://cdn.kinderesl.com/games/mystery-grid/assets/pick-box.m4a');
  }

  function renderScoreboard() {
    const bar = $('teams-bar');
    bar.innerHTML = '';

    state.teams.forEach((t, idx) => {
      const card = document.createElement('div');
      card.className = 'team-score-card' + (idx === state.activeTeamIdx ? ' active-turn' : '');
      const playerLabel =
        t.players.length > 0
          ? `Up: ${t.players[t.playerIdx % t.players.length]}`
          : 'Class Team';

      card.innerHTML = `
        <div class="team-meta">
          <span class="t-name">${t.name}</span>
          <span class="t-player">${playerLabel}</span>
        </div>
        <span class="team-pts" style="background:${t.color}">${t.score}</span>
      `;
      bar.appendChild(card);
    });

    const cur = state.teams[state.activeTeamIdx];
    const who =
      cur.players.length > 0
        ? `${cur.name} (${cur.players[cur.playerIdx % cur.players.length]})`
        : cur.name;
    $('turn-banner').textContent = `${who}'s Turn — Pick a Treasure Chest!`;
  }

  function renderChestGrid() {
    const grid = $('chest-grid');
    grid.className = `chest-grid grid-${state.gridSize}`;
    grid.innerHTML = '';

    state.boxes.forEach((box) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chest-tile' + (box.opened ? ' opened' : '');
      btn.innerHTML = `
        <span class="chest-num">${box.num}</span>
        <img src="${
          box.opened
            ? 'https://cdn.kinderesl.com/games/mystery-grid/assets/chest-open.png'
            : 'https://cdn.kinderesl.com/games/mystery-grid/assets/chest-closed.png'
        }" alt="Chest ${box.num}" />
      `;
      if (!box.opened) {
        btn.addEventListener('click', () => openBox(box));
      }
      grid.appendChild(btn);
    });
  }

  function advanceTurn() {
    const cur = state.teams[state.activeTeamIdx];
    if (cur.players.length > 0) {
      cur.playerIdx = (cur.playerIdx + 1) % cur.players.length;
    }
    state.activeTeamIdx = (state.activeTeamIdx + 1) % state.teams.length;
    $('reveal-modal').classList.remove('active');
    renderScoreboard();
    renderChestGrid();

    if (state.boxes.every((b) => b.opened)) {
      setTimeout(showVictory, 350);
    }
  }

  function openBox(box) {
    box.opened = true;
    AUDIO.playSfx('score');

    const modal = $('reveal-modal');
    const badge = $('reveal-badge');
    const art = $('reveal-art');
    const title = $('reveal-title');
    const sub = $('reveal-sub');
    const actions = $('reveal-actions');
    const curTeam = state.teams[state.activeTeamIdx];

    badge.textContent = `Chest #${box.num} • ${curTeam.name}`;
    actions.innerHTML = '';

    if (box.type === 'question') {
      const item = box.item;
      art.src = item.img;
      title.textContent = 'Name This Picture!';
      sub.textContent = 'Say the English word aloud with your class!';

      const hearBtn = document.createElement('button');
      hearBtn.type = 'button';
      hearBtn.className = 'action-btn btn-gold';
      hearBtn.textContent = `Hear Answer: "${item.label}"`;
      hearBtn.addEventListener('click', () => {
        title.textContent = item.label;
        AUDIO.playVoice(item.audio);
      });

      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = 'action-btn btn-green';
      okBtn.textContent = 'Correct! (+10 pts)';
      okBtn.addEventListener('click', () => {
        curTeam.score += 10;
        AUDIO.playSfx('score');
        spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 45);
        advanceTurn();
      });

      const passBtn = document.createElement('button');
      passBtn.type = 'button';
      passBtn.className = 'action-btn btn-red';
      passBtn.textContent = 'Try Next Time (0 pts)';
      passBtn.addEventListener('click', () => {
        AUDIO.playSfx('wrong');
        advanceTurn();
      });

      actions.appendChild(hearBtn);
      actions.appendChild(okBtn);
      actions.appendChild(passBtn);
    } else if (box.type === 'bonus') {
      art.src = 'https://cdn.kinderesl.com/games/mystery-grid/assets/power-bonus.png';
      title.textContent = '+20 Bonus Treasure!';
      sub.textContent = `Lucky find! ${curTeam.name} gets 20 free points!`;
      AUDIO.playVoice('https://cdn.kinderesl.com/games/mystery-grid/assets/bonus-points.m4a');
      spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 55);

      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'action-btn btn-green';
      claimBtn.textContent = 'Collect +20 Points!';
      claimBtn.addEventListener('click', () => {
        curTeam.score += 20;
        AUDIO.playSfx('score');
        advanceTurn();
      });
      actions.appendChild(claimBtn);
    } else if (box.type === 'steal') {
      art.src = 'https://cdn.kinderesl.com/games/mystery-grid/assets/power-steal.png';
      title.textContent = 'Pirate Steal! (+10 pts)';
      sub.textContent = `Choose a team to steal 10 points from for ${curTeam.name}!`;
      AUDIO.playVoice('https://cdn.kinderesl.com/games/mystery-grid/assets/steal-points.m4a');

      state.teams.forEach((other, oIdx) => {
        if (oIdx === state.activeTeamIdx) return;
        const stealBtn = document.createElement('button');
        stealBtn.type = 'button';
        stealBtn.className = 'action-btn';
        stealBtn.style.background = other.color;
        stealBtn.textContent = `Steal 10 from ${other.name}`;
        stealBtn.addEventListener('click', () => {
          const stolen = Math.min(10, other.score);
          other.score -= stolen;
          curTeam.score += 10;
          AUDIO.playSfx('score');
          advanceTurn();
        });
        actions.appendChild(stealBtn);
      });
    } else if (box.type === 'swap') {
      art.src = 'https://cdn.kinderesl.com/games/mystery-grid/assets/power-swap.png';
      title.textContent = 'Magic Score Swap!';
      sub.textContent = `Pick a team to swap total scores with ${curTeam.name}!`;
      AUDIO.playVoice('https://cdn.kinderesl.com/games/mystery-grid/assets/swap-scores.m4a');

      state.teams.forEach((other, oIdx) => {
        if (oIdx === state.activeTeamIdx) return;
        const swapBtn = document.createElement('button');
        swapBtn.type = 'button';
        swapBtn.className = 'action-btn';
        swapBtn.style.background = other.color;
        swapBtn.textContent = `Swap with ${other.name} (${other.score} pts)`;
        swapBtn.addEventListener('click', () => {
          const tmp = curTeam.score;
          curTeam.score = other.score;
          other.score = tmp;
          AUDIO.playSfx('score');
          advanceTurn();
        });
        actions.appendChild(swapBtn);
      });
    } else if (box.type === 'tpr') {
      art.src = 'https://cdn.kinderesl.com/games/mystery-grid/assets/power-tpr.png';
      title.textContent = 'Whole Class Action Time!';
      sub.textContent = box.tprText;
      AUDIO.playVoice('https://cdn.kinderesl.com/games/mystery-grid/assets/tpr-time.m4a');

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'action-btn btn-green';
      doneBtn.textContent = 'Class Did It! (+15 pts)';
      doneBtn.addEventListener('click', () => {
        curTeam.score += 15;
        AUDIO.playSfx('score');
        spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 45);
        advanceTurn();
      });
      actions.appendChild(doneBtn);
    }

    modal.classList.add('active');
  }

  function showVictory() {
    AUDIO.playSfx('win');
    AUDIO.playVoice('https://cdn.kinderesl.com/games/mystery-grid/assets/winner.m4a');
    spawnConfetti(window.innerWidth * 0.3, window.innerHeight * 0.4, 70);
    spawnConfetti(window.innerWidth * 0.7, window.innerHeight * 0.4, 70);

    const sorted = state.teams.slice().sort((a, b) => b.score - a.score);
    const topScore = sorted[0].score;
    const winners = sorted.filter((t) => t.score === topScore);
    $('victory-title').textContent =
      winners.length > 1
        ? `It's a Tie! (${winners.map((w) => w.name).join(' & ')})`
        : `${winners[0].name} Wins!`;

    $('victory-scores').textContent = state.teams
      .map((t) => `${t.name}: ${t.score} pts`)
      .join('   •   ');

    const topic = DATA.topics[state.topicId];
    $('ws-companion-text').textContent = `Continue this lesson on paper: ${topic.worksheetTitle}`;
    $('ws-companion-link').href = topic.worksheetUrl;

    showScreen('victory-screen');
  }

  $('btn-start-game').addEventListener('click', startGame);
  $('btn-play-again').addEventListener('click', startGame);
  $('btn-back-menu').addEventListener('click', () => showScreen('menu-screen'));
  $('btn-game-menu').addEventListener('click', () => showScreen('menu-screen'));

  initMenu();
  syncAudioButtons();
})();
