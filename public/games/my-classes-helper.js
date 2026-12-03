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
      '.kesl-class-empty{font-size:11px;font-weight:600;color:#475569;}';
    document.head.appendChild(style);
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
    empty.textContent = 'Tip: Save classes in top navbar "Classes" for 1-click load';

    function render() {
      var classes = loadClasses();
      var activeId = localStorage.getItem(ACTIVE_KEY) || '';
      select.innerHTML = '';

      if (classes.length === 0) {
        select.style.display = 'none';
        empty.style.display = 'inline';
        return;
      }

      empty.style.display = 'none';
      select.style.display = 'block';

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
    render();
    window.addEventListener('storage', render);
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
