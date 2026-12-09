(function () {
  'use strict';
  var KEY = 'pwEntrevista.v1';
  var C = window.CONTENT;
  var TABS = ['plan', 'chuleta', 'preguntas', 'ejercicios'];

  function emptyState() { return { tab: 'plan', done: {}, cards: {} }; }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return emptyState();
      var s = JSON.parse(raw);
      return { tab: TABS.indexOf(s.tab) >= 0 ? s.tab : 'plan', done: s.done || {}, cards: s.cards || {} };
    } catch (e) { return emptyState(); }
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin guardado */ }
  }

  var state = load();
  var ui = { topic: 'Todas', onlyReview: false, revealed: {}, openDays: null, focusKey: null };

  // ---------- helpers ----------
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // Texto con `código` y **negrita**, siempre escapado.
  function rich(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }
  function codeBlock(src) { return el('pre', null, [el('code', { text: src })]); }
  // Un bloque de contenido: string (párrafo) | {code} | {note} | {h}
  function block(b) {
    if (typeof b === 'string') return el('p', { html: rich(b) });
    if (b.code) return codeBlock(b.code);
    if (b.note) return el('div', { class: 'note', html: rich(b.note) });
    if (b.h) return el('h3', { text: b.h });
    return null;
  }
  function header(title, sub) {
    return [el('h1', { text: title }), sub ? el('p', { class: 'sub', html: rich(sub) }) : null];
  }

  // ---------- vistas ----------
  function taskId(dayId, i) { return dayId + ':' + i; }
  function dayProgress(d) {
    var n = d.tasks.length, k = 0;
    for (var i = 0; i < n; i++) if (state.done[taskId(d.id, i)]) k++;
    return { k: k, n: n };
  }

  function viewPlan() {
    var total = 0, hecho = 0;
    C.days.forEach(function (d) { var p = dayProgress(d); total += p.n; hecho += p.k; });
    var pct = total ? Math.round(100 * hecho / total) : 0;
    var out = header('Plan de 7 días', 'Playwright for Java + JUnit 5. Un bloque al día; abre el día, estudia y marca lo que vayas completando.');
    out.push(el('div', { class: 'card' }, [
      el('div', { class: 'row' }, [el('strong', { text: 'Progreso total' }), el('span', { class: 'goal', text: hecho + ' / ' + total + ' · ' + pct + '%' })]),
      el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': 'Progreso total' }, [el('div', { style: 'width:' + pct + '%' })])
    ]));
    if (!ui.openDays) {
      ui.openDays = {};
      var first = C.days.filter(function (d) { var p = dayProgress(d); return p.k < p.n; })[0];
      if (first) ui.openDays[first.id] = true;
    }
    C.days.forEach(function (d, idx) {
      var p = dayProgress(d);
      var det = el('details', { class: 'card', 'data-day': d.id });
      if (ui.openDays[d.id]) det.open = true;
      det.addEventListener('toggle', function () {
        if (det.open) ui.openDays[d.id] = true; else delete ui.openDays[d.id];
      });
      det.appendChild(el('summary', null, [
        el('span', { class: 'badge' + (p.k === p.n && p.n ? ' done' : ''), text: p.k === p.n && p.n ? '✓' : String(idx + 1) }),
        el('span', null, [el('h2', { text: 'Día ' + (idx + 1) + ' · ' + d.title }), el('div', { class: 'goal', text: d.goal + ' · ' + p.k + '/' + p.n })])
      ]));
      d.topics.forEach(function (b) { var n = block(b); if (n) det.appendChild(n); });
      det.appendChild(el('h3', { text: 'Tareas del día' }));
      var ul = el('ul', { class: 'tasks' });
      d.tasks.forEach(function (t, i) {
        var id = taskId(d.id, i);
        var cb = el('input', { type: 'checkbox', 'data-focus': 'task:' + id });
        cb.checked = !!state.done[id];
        cb.addEventListener('change', function () {
          if (cb.checked) state.done[id] = true; else delete state.done[id];
          save(); render();
        });
        ul.appendChild(el('li', null, [el('label', null, [cb, el('span', { html: rich(t) })])]));
      });
      det.appendChild(ul);
      out.push(det);
    });
    out.push(el('div', { class: 'footer' }, [el('button', { type: 'button', class: 'btn', text: 'Reiniciar progreso', onclick: resetAll })]));
    return out;
  }

  function viewChuleta() {
    var out = header('Chuleta', 'Lo esencial de Playwright for Java, listo para repasar.');
    C.cheats.forEach(function (s) {
      var det = el('details', { class: 'card' });
      det.appendChild(el('summary', null, [el('h2', { text: s.title })]));
      s.items.forEach(function (it) {
        det.appendChild(el('h3', { html: rich(it.label) }));
        if (it.text) det.appendChild(el('p', { html: rich(it.text) }));
        if (it.code) det.appendChild(codeBlock(it.code));
      });
      out.push(det);
    });
    return out;
  }

  function viewPreguntas() {
    var topics = ['Todas'];
    C.cards.forEach(function (c) { if (topics.indexOf(c.topic) < 0) topics.push(c.topic); });
    var know = 0, review = 0;
    C.cards.forEach(function (c) { if (state.cards[c.id] === 'know') know++; else if (state.cards[c.id] === 'review') review++; });

    var out = header('Preguntas', 'Piensa tu respuesta en voz alta y luego compárala.');
    out.push(el('div', { class: 'card' }, [
      el('div', { class: 'row' }, [
        el('span', { class: 'status know', text: '✓ ' + know + ' la sé' }),
        el('span', { class: 'status review', text: '↻ ' + review + ' para repasar' }),
        el('span', { class: 'goal', text: (C.cards.length - know - review) + ' sin ver' })
      ]),
      el('div', { class: 'row', style: 'margin-top:10px' }, [
        el('button', { type: 'button', class: 'btn', 'data-focus': 'filter', 'aria-pressed': String(ui.onlyReview), text: ui.onlyReview ? '✓ Solo para repasar' : 'Solo para repasar',
          onclick: function () { ui.onlyReview = !ui.onlyReview; render(); } })
      ])
    ]));
    var chips = el('div', { class: 'chips', role: 'group', 'aria-label': 'Temas' });
    topics.forEach(function (t) {
      chips.appendChild(el('button', { type: 'button', 'data-focus': 'chip:' + t, 'aria-pressed': String(ui.topic === t), text: t,
        onclick: function () { ui.topic = t; render(); } }));
    });
    out.push(chips);

    var list = C.cards.filter(function (c) {
      if (ui.topic !== 'Todas' && c.topic !== ui.topic) return false;
      if (ui.onlyReview && state.cards[c.id] === 'know') return false;
      return true;
    });
    if (!list.length) out.push(el('p', { class: 'empty', text: '¡Nada pendiente aquí! 🎉' }));
    list.forEach(function (c) { out.push(questionCard(c)); });
    return out;
  }

  function questionCard(c) {
    var st = state.cards[c.id];
    var open = !!ui.revealed[c.id];
    var card = el('article', { class: 'card qcard', 'data-id': c.id }, [
      el('div', { class: 'row' }, [
        el('span', { class: 'topic', text: c.topic }),
        st ? el('span', { class: 'status ' + st, text: st === 'know' ? 'La sé' : 'Para repasar' }) : null
      ]),
      el('p', { class: 'q', html: rich(c.q) })
    ]);
    if (!open) {
      card.appendChild(el('button', { type: 'button', class: 'btn primary', text: 'Ver respuesta', 'data-focus': 'card:' + c.id + ':reveal',
        onclick: function () { ui.revealed[c.id] = true; ui.focusKey = 'card:' + c.id + ':know'; render(); } }));
    } else {
      card.appendChild(el('div', { class: 'a', html: rich(c.a) }));
      function mark(v) { return function () { state.cards[c.id] = v; save(); render(); }; }
      card.appendChild(el('div', { class: 'row', style: 'margin-top:10px' }, [
        el('button', { type: 'button', class: 'btn ok', 'data-focus': 'card:' + c.id + ':know', 'aria-pressed': String(st === 'know'), text: 'La sé', onclick: mark('know') }),
        el('button', { type: 'button', class: 'btn warn', 'data-focus': 'card:' + c.id + ':review', 'aria-pressed': String(st === 'review'), text: 'Repasar', onclick: mark('review') })
      ]));
    }
    return card;
  }

  function viewEjercicios() {
    var out = header('Ejercicios', 'Escribe el test (en papel o en tu IDE) antes de mirar la solución.');
    C.days.forEach(function (d, idx) {
      C.exercises.filter(function (e) { return e.day === d.id; }).forEach(function (e, j) {
        var key = 'ex:' + d.id + ':' + j;
        var open = !!ui.revealed[key];
        var card = el('article', { class: 'card exercise' }, [
          el('span', { class: 'topic goal', text: 'Día ' + (idx + 1) }),
          el('h2', { text: e.title }),
          el('p', { html: rich(e.prompt) }),
          el('button', { type: 'button', class: 'btn' + (open ? '' : ' primary'), 'data-focus': key, text: open ? 'Ocultar solución' : 'Ver solución',
            onclick: function () { ui.revealed[key] = !open; render(); } })
        ]);
        if (open) card.appendChild(codeBlock(e.solution));
        out.push(card);
      });
    });
    return out;
  }

  function resetAll() {
    var ok = true;
    try { ok = window.confirm('¿Borrar todo tu progreso (tareas y tarjetas)?'); } catch (e) { ok = true; }
    if (!ok) return;
    state = emptyState(); state.tab = currentTab();
    ui.revealed = {};
    save(); render();
  }

  // ---------- navegación ----------
  function currentTab() { return state.tab; }
  function setTab(t) { state.tab = t; save(); render(); window.scrollTo(0, 0); }

  var VIEWS = { plan: viewPlan, chuleta: viewChuleta, preguntas: viewPreguntas, ejercicios: viewEjercicios };

  function render() {
    var main = document.getElementById('app');
    var act = document.activeElement;
    var key = ui.focusKey || (act && act.getAttribute && act.getAttribute('data-focus'));
    ui.focusKey = null;
    main.textContent = '';
    VIEWS[state.tab]().forEach(function (n) { if (n) main.appendChild(n); });
    if (key) {
      var target = main.querySelector('[data-focus="' + key.replace(/"/g, '\\"') + '"]');
      if (target) target.focus({ preventScroll: true });
    }
    document.querySelectorAll('.tabs button').forEach(function (b) {
      if (b.getAttribute('data-tab') === state.tab) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }

  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
  });

  window.__app = { rich: rich, load: load };
  render();
})();
