const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8'), sandbox);
const C = sandbox.window.CONTENT;

test('hay 7 días con título, objetivo, temas y tareas', () => {
  assert.strictEqual(C.days.length, 7);
  for (const d of C.days) {
    assert.ok(d.id && d.title && d.goal, d.id);
    assert.ok(d.topics.length >= 3, d.id + ' temas');
    assert.ok(d.tasks.length >= 2, d.id + ' tareas');
  }
});

test('ids de día únicos', () => {
  assert.strictEqual(new Set(C.days.map(d => d.id)).size, 7);
});

test('al menos 40 tarjetas con id único, tema, pregunta y respuesta', () => {
  assert.ok(C.cards.length >= 40, 'hay ' + C.cards.length);
  assert.strictEqual(new Set(C.cards.map(c => c.id)).size, C.cards.length);
  for (const c of C.cards) assert.ok(c.topic && c.q && c.a, c.id);
});

test('cada día tiene al menos un ejercicio', () => {
  for (const d of C.days) assert.ok(C.exercises.some(e => e.day === d.id), d.id);
  for (const e of C.exercises) assert.ok(e.title && e.prompt && e.solution, e.title);
});

test('la chuleta tiene secciones con ejemplos', () => {
  assert.ok(C.cheats.length >= 6);
  for (const s of C.cheats) assert.ok(s.items.length >= 2, s.title);
});

function allCode() {
  const out = [];
  for (const d of C.days) for (const b of d.topics) if (b && b.code) out.push({ where: d.id, code: b.code });
  for (const s of C.cheats) for (const i of s.items) if (i.code) out.push({ where: s.title, code: i.code });
  for (const e of C.exercises) out.push({ where: e.title, code: e.solution });
  return out;
}

test('el código es Java (salvo bloques marcados ts/config)', () => {
  const tsOnly = /\b(const|let|await test\(|async \(\{ ?page ?\}\))/;
  for (const { where, code } of allCode()) {
    if (/^\/\/ (TypeScript|YAML|XML|bash)/.test(code)) continue;
    assert.ok(!tsOnly.test(code), 'TS en ' + where + ':\n' + code);
  }
});

test('hay código de ejemplo abundante', () => {
  assert.ok(allCode().length >= 30, 'bloques: ' + allCode().length);
});

const day = id => C.days.find(d => d.id === id);
const dayCode = id => day(id).topics.filter(b => b && b.code).map(b => b.code).join('\n');
const dayText = id => day(id).topics.filter(b => typeof b === 'string' || b.h || b.note).map(b => typeof b === 'string' ? b : (b.h || b.note)).join('\n');
const allText = JSON.stringify(C);

test('review: opciones de SauceDemo fijan data-test', () => {
  assert.match(dayCode('d4'), /setTestIdAttribute\("data-test"\)/);
});
test('review: ningún getByRole(BUTTON) sin nombre en una aserción', () => {
  assert.doesNotMatch(allText, /getByRole\(AriaRole\.BUTTON\)\)/);
});
test('review: la mejora de trazas usa AfterTestExecutionCallback, no TestWatcher', () => {
  const ex = C.exercises.find(e => e.day === 'd6').solution;
  assert.match(ex, /AfterTestExecutionCallback/);
  assert.doesNotMatch(ex, /implemente TestWatcher/);
});
test('review: transporte descrito con driver Node.js', () => {
  assert.match(dayText('d1'), /driver/);
  assert.match(C.cards.find(c => c.id === 'f4').a, /driver/);
});
test('review: no atribuye el orden 1-7 a la documentación oficial', () => {
  assert.doesNotMatch(dayText('d2'), /lo que dice la documentación oficial/);
});
test('review: NETWORKIDLE marcado como desaconsejado y sin sintaxis >> text=', () => {
  assert.match(allText, /NETWORKIDLE[^"]*desaconsejado/);
  assert.doesNotMatch(allText, />> text=/);
});
test('review: fill no se describe con todas las comprobaciones de click', () => {
  assert.doesNotMatch(allText, /Para `fill\(\)` además/);
});
