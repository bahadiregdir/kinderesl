(function () {
  const DATA = window.KINDER_CDN_DATA;
  const AUDIO = window.KinderGameAudio;

  const TOPIC_IDS = ['farm', 'animals', 'food', 'weather', 'winter', 'classroom', 'feelings', 'helpers', 'shapes'];

  const state = {
    topicId: 'farm',
    callMode: 'show', // 'show' | 'listen'
    students: [],
    studentIdx: 0,
    deck: [],
    drawOrder: [],
    drawIdx: -1,
    calledIds: new Set(),
    revealed: true,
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

    const grp = $('call-mode-group');
    grp.querySelectorAll('.seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        grp.querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('selected'));
        b.classList.add('selected');
        state.callMode = b.dataset.val;
        AUDIO.playSfx('tick');
      });
    });

    const saved = localStorage.getItem('kinderesl_class_roster') || '';
    if (saved) $('input-class-roster').value = saved;
    $('input-class-roster').addEventListener('input', (e) => {
      localStorage.setItem('kinderesl_class_roster', e.target.value);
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

  function startGame() {
    const raw = $('input-class-roster').value || '';
    localStorage.setItem('kinderesl_class_roster', raw);
    state.students = raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    state.studentIdx = 0;

    const theme = DATA.themes[state.topicId];
    $('board-title').textContent = `${theme.title} Bingo`;
    state.deck = theme.items.slice(0, 12);
    state.drawOrder = shuffle(state.deck);
    state.drawIdx = -1;
    state.calledIds = new Set();
    state.deck.forEach((i) => AUDIO.preload(i.audio));

    $('called-card-box').innerHTML = `<span class="called-word">Tap Draw Card!</span>`;
    $('btn-reveal-card').style.display = 'none';
    $('btn-draw-card').disabled = false;
    $('btn-draw-card').textContent = 'DRAW NEXT CARD!';
    updateCallerStudent();
    renderBoard();
    showScreen('game-screen');
  }

  function updateCallerStudent() {
    if (state.students.length > 0) {
      $('caller-student').textContent = `Helper: ${state.students[state.studentIdx % state.students.length]}`;
    } else {
      $('caller-student').textContent = `Called ${state.calledIds.size} of ${state.deck.length}`;
    }
  }

  function renderBoard() {
    const grid = $('called-grid');
    grid.innerHTML = '';
    const latest = state.drawIdx >= 0 ? state.drawOrder[state.drawIdx] : null;

    state.deck.forEach((item) => {
      const isCalled = state.calledIds.has(item.id);
      const isLatest = latest && latest.id === item.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-tile' + (isCalled ? ' is-called' : '') + (isLatest ? ' is-latest' : '');
      btn.innerHTML = `<img src="${item.img}" alt="${item.label}" draggable="false" /><span>${item.label}</span>`;
      btn.addEventListener('click', () => AUDIO.playWord(item.audio));
      grid.appendChild(btn);
    });
    $('called-counter').textContent = `${state.calledIds.size} / ${state.deck.length} Called`;
  }

  function drawNext() {
    if (state.drawIdx + 1 >= state.drawOrder.length) {
      $('btn-draw-card').textContent = 'All Cards Drawn!';
      return;
    }
    state.drawIdx++;
    const item = state.drawOrder[state.drawIdx];
    state.calledIds.add(item.id);
    state.revealed = state.callMode === 'show';

    AUDIO.playSfx('pop');
    AUDIO.playWord(item.audio);

    renderCalledCard();
    if (state.students.length > 0) state.studentIdx++;
    updateCallerStudent();
    renderBoard();

    if (state.drawIdx + 1 >= state.drawOrder.length) {
      $('btn-draw-card').textContent = 'All Cards Drawn!';
    }
  }

  function renderCalledCard() {
    const item = state.drawOrder[state.drawIdx];
    if (!item) return;
    const box = $('called-card-box');
    if (state.revealed) {
      box.innerHTML = `<img src="${item.img}" alt="${item.label}" /><span class="called-word">${item.label}</span>`;
      $('btn-reveal-card').style.display = 'none';
    } else {
      box.innerHTML = `<span class="called-word" style="color:#7c3aed;">Listen &amp; Check!</span>`;
      $('btn-reveal-card').style.display = 'inline-flex';
    }
  }

  $('btn-draw-card').addEventListener('click', drawNext);
  $('btn-hear-again').addEventListener('click', () => {
    const item = state.drawOrder[state.drawIdx];
    if (item) AUDIO.playWord(item.audio);
  });
  $('btn-reveal-card').addEventListener('click', () => {
    state.revealed = true;
    AUDIO.playSfx('score');
    renderCalledCard();
  });
  $('btn-bingo-win').addEventListener('click', () => {
    AUDIO.playSfx('win');
    spawnConfetti(window.innerWidth * 0.3, window.innerHeight * 0.4, 70);
    spawnConfetti(window.innerWidth * 0.7, window.innerHeight * 0.4, 70);
  });

  $('btn-start-game').addEventListener('click', startGame);
  $('btn-game-menu').addEventListener('click', () => showScreen('menu-screen'));

  initMenu();
})();
