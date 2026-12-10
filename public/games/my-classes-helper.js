(function () {
  var CLASSES_KEY = 'kinderesl_classes_v1';
  var ACTIVE_KEY = 'kinderesl_active_class_id';
  var ROSTER_KEY = 'kinderesl_class_roster';

  function loadClasses() {
    try {
      var raw = localStorage.getItem(CLASSES_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter(function (c) {
            return c && typeof c.id === 'string' && typeof c.name === 'string' && Array.isArray(c.students);
          })
        : [];
    } catch (_) {
      return [];
    }
  }

  function injectStyles() {
    if (document.getElementById('kinderesl-class-picker-style')) return;
    var style = document.createElement('style');
    style.id = 'kinderesl-class-picker-style';
    style.textContent =
      '.kesl-class-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;padding:6px 10px;border-radius:10px;background:rgba(46,107,107,0.12);border:1px solid rgba(46,107,107,0.3);font-family:system-ui,-apple-system,sans-serif;}' +
      '.kesl-class-label{font-size:12px;font-weight:700;color:#0f172a;white-space:nowrap;}' +
      '.kesl-class-select{flex:1;min-width:120px;padding:5px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:600;cursor:pointer;}' +
      '.kesl-class-empty{font-size:11px;font-weight:600;color:#475569;flex:1;}' +
      '.kesl-class-btn{padding:5px 10px;border-radius:8px;border:0;background:#2E6B6B;color:#fff;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;}' +
      '.kesl-class-btn:hover{background:#225151;}';
    document.head.appendChild(style);
  }

  function openClassesDrawer() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'kinderesl-open-classes' }, window.location.origin);
        return;
      }
    } catch (_) {}
    window.open('/games', '_blank');
  }

  function buildBar(onPick) {
    var wrap = document.createElement('div');
    wrap.className = 'kesl-class-bar';

    var label = document.createElement('span');
    label.className = 'kesl-class-label';
    label.textContent = 'My Classes:';
    wrap.appendChild(label);

    var select = document.createElement('select');
    select.className = 'kesl-class-select';
    select.setAttribute('aria-label', 'Load saved class');

    var empty = document.createElement('span');
    empty.className = 'kesl-class-empty';
    empty.textContent = 'Save your roster once for 1-click auto-teams';

    var createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'kesl-class-btn';
    createBtn.textContent = '+ Create Class';
    createBtn.addEventListener('click', openClassesDrawer);

    function render() {
      var classes = loadClasses();
      var activeId = localStorage.getItem(ACTIVE_KEY) || '';
      select.innerHTML = '';

      if (classes.length === 0) {
        select.style.display = 'none';
        empty.style.display = 'inline';
        createBtn.textContent = '+ Create Class';
        return;
      }

      empty.style.display = 'none';
      select.style.display = 'block';
      createBtn.textContent = 'Manage';

      var placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = '-- Select a saved class --';
      select.appendChild(placeholder);

      classes.forEach(function (cls) {
        var opt = document.createElement('option');
        opt.value = cls.id;
        opt.textContent = cls.name + ' (' + cls.students.length + ' students)';
        if (cls.id === activeId) opt.selected = true;
        select.appendChild(opt);
      });
    }

    select.addEventListener('change', function () {
      var id = select.value;
      if (!id) return;
      var classes = loadClasses();
      var found = null;
      for (var i = 0; i < classes.length; i++) {
        if (classes[i].id === id) {
          found = classes[i];
          break;
        }
      }
      if (!found) return;
      localStorage.setItem(ACTIVE_KEY, found.id);
      localStorage.setItem(ROSTER_KEY, found.students.join(', '));
      onPick(found);
    });

    wrap.appendChild(select);
    wrap.appendChild(empty);
    wrap.appendChild(createBtn);
    render();
    window.addEventListener('storage', render);
    window.addEventListener('message', function (e) {
      if (e.origin === window.location.origin && e.data && e.data.type === 'kinderesl-classes-updated') {
        render();
      }
    });
    return wrap;
  }

  function initPortraitWarning() {
    try {
      if (window.self !== window.top) return;
    } catch (_) {
      return;
    }
    if (document.getElementById('kesl-rotate-overlay')) return;

    var overlay = document.createElement('div');
    overlay.id = 'kesl-rotate-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Rotate device to landscape');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,0.94);backdrop-filter:blur(4px);' +
      'color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;' +
      'padding:20px;text-align:center;font-family:system-ui,-apple-system,sans-serif;';

    overlay.innerHTML =
      '<div style="color:#fcd34d;margin-bottom:10px;display:flex;align-items:center;gap:8px;">' +
      '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(-90deg)"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>' +
      '</div>' +
      '<div style="font-size:16px;font-weight:800;margin-bottom:6px;">Rotate Phone for Best View</div>' +
      '<div style="font-size:12px;color:#cbd5e1;max-width:270px;line-height:1.5;margin-bottom:14px;">' +
      'Smartboard games are built in 16:9 widescreen. Turn your phone sideways for full-size controls!' +
      '</div>' +
      '<button type="button" id="kesl-rotate-dismiss" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.14);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Preview in Portrait Anyway</button>';

    document.body.appendChild(overlay);

    var dismissed = false;
    var dismissBtn = document.getElementById('kesl-rotate-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', function () {
        dismissed = true;
        overlay.style.display = 'none';
      });
    }

    function check() {
      if (dismissed) {
        overlay.style.display = 'none';
        return;
      }
      var isMobilePortrait = window.innerWidth < 768 && window.innerHeight > window.innerWidth;
      overlay.style.display = isMobilePortrait ? 'flex' : 'none';
    }

    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
  }

  function initGameAnalytics() {
    var m = /^\/games\/([^/]+)\//i.exec(window.location.pathname || '');
    var slug = m ? m[1] : 'unknown';
    var lastSentAt = 0;

    document.addEventListener('click', function (e) {
      var target = e.target && e.target.closest ? e.target.closest('#btn-start-game, #btn-play-again, #btn-spin, .play-arcade-btn') : null;
      if (!target) return;
      var now = Date.now();
      if (now - lastSentAt < 2000) return;
      lastSentAt = now;

      try {
        if (window.self !== window.top && window.parent) {
          window.parent.postMessage({ type: 'kinderesl-game-start', slug: slug }, window.location.origin);
          return;
        }
      } catch (_) {}

      try {
        var payload = JSON.stringify({
          type: 'interaction',
          category: 'game',
          action: 'game_start',
          target: slug,
        });
        if (navigator.sendBeacon) {
          var blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
          navigator.sendBeacon('/api/analytics/event', blob);
        } else {
          fetch('/api/analytics/event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(function () {});
        }
      } catch (_) {}
    });
  }

  function publishSharedApi() {
    var classes = loadClasses();
    var activeId = localStorage.getItem(ACTIVE_KEY) || '';
    var active = null;
    for (var i = 0; i < classes.length; i++) {
      if (classes[i].id === activeId) {
        active = classes[i];
        break;
      }
    }
    if (!active && classes.length > 0) active = classes[0];
    window.KinderESLClasses = {
      getClasses: loadClasses,
      getActiveClass: function () { return active; },
      getStudents: function () { return active ? active.students : []; },
      getTeams: function () {
        return active && active.teamConfig && Array.isArray(active.teamConfig.teams)
          ? active.teamConfig.teams
          : [];
      },
    };
  }

  function init() {
    injectStyles();
    initPortraitWarning();
    initGameAnalytics();
    publishSharedApi();

    var rosterInput = document.getElementById('input-class-roster');
    if (rosterInput && rosterInput.parentNode) {
      var bar = buildBar(function (cls) {
        rosterInput.value = cls.students.join(', ');
        rosterInput.dispatchEvent(new Event('input', { bubbles: true }));
      });
      rosterInput.parentNode.insertBefore(bar, rosterInput);
    }

    var wheelModes = document.getElementById('wheel-modes');
    if (wheelModes && wheelModes.parentNode) {
      var wheelBar = buildBar(function () {
        var studentBtn = wheelModes.querySelector('[data-mode="students"]');
        if (studentBtn) studentBtn.click();
      });
      wheelBar.style.marginTop = '8px';
      wheelModes.parentNode.insertBefore(wheelBar, wheelModes.nextSibling);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
