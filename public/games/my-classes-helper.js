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

  function init() {
    injectStyles();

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
