import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, CATEGORIES, collect, outdatedFiles, parseJsDoc, parseSnippets } from '../scripts/build.js';

const categories = collect();
const all = categories.flatMap((c) => c.snippets);

test('docs, site data and README index match src (run "npm run build")', () => {
  assert.deepEqual(outdatedFiles(), []);
});

test('every src file is a known category and every category has snippets', () => {
  const files = readdirSync(join(ROOT, 'src')).filter((f) => f.endsWith('.js')).map((f) => f.replace(/\.js$/, ''));
  assert.deepEqual(files.sort(), CATEGORIES.map((c) => c.id).sort());
  for (const c of categories) assert.ok(c.snippets.length >= 4, `${c.id} has only ${c.snippets.length} snippets`);
});

test('the parser finds every export in src', async () => {
  for (const c of categories) {
    const mod = await import(`../src/${c.id}.js`);
    assert.deepEqual(c.snippets.map((s) => s.name).sort(), Object.keys(mod).sort(), c.id);
  }
});

test('snippet names are unique across categories', () => {
  const names = all.map((s) => s.name);
  assert.equal(new Set(names).size, names.length);
});

test('every snippet has a description, an example and documented params', () => {
  for (const s of all) {
    assert.ok(s.description.length >= 20, `${s.name}: description too short`);
    assert.ok(s.example, `${s.name}: missing @example`);
    const declared = /^(?:async )?function \w+\(([^)]*)\)/.exec(s.code)?.[1] ?? '';
    const topLevel = declared.replace(/\{[^}]*\}/g, 'obj').replace(/\[[^\]]*\]/g, 'list').split(',').map((p) => p.trim()).filter(Boolean);
    assert.equal(s.params.length, topLevel.length, `${s.name}: ${topLevel.length} params but ${s.params.length} @param tags`);
  }
});

test('every snippet is self-contained (no snippet calls another one)', () => {
  const names = new Set(all.map((s) => s.name));
  for (const s of all) {
    const body = s.code.slice(s.code.indexOf('{'));
    for (const name of names) {
      if (name === s.name) continue;
      assert.ok(!new RegExp(`(?<![.\\w])${name}\\(`).test(body), `${s.name} calls ${name}`);
    }
  }
});

test('every snippet is used in its category test file', () => {
  for (const c of categories) {
    const source = readFileSync(join(ROOT, 'tests', `${c.id}.test.js`), 'utf8');
    for (const s of c.snippets) {
      const uses = source.match(new RegExp(`\\b${s.name}\\b`, 'g'))?.length ?? 0;
      assert.ok(uses >= 2, `${s.name} has no test in tests/${c.id}.test.js`);
    }
  }
});

test('parseJsDoc reads params, defaults, returns and multi-line examples', () => {
  const doc = parseJsDoc([
    ' * Say hello.',
    ' * Twice.',
    ' * @param {string} name Who to greet.',
    ' * @param {{ loud?: boolean }} [options={}]',
    ' * @returns {string}',
    ' * @example',
    ' * hello(\'Ali\')',
    ' * // => \'hello Ali\'',
  ].join('\n'));
  assert.equal(doc.description, 'Say hello. Twice.');
  assert.deepEqual(doc.params, [
    { name: 'name', type: 'string', optional: false, default: null, description: 'Who to greet.' },
    { name: 'options', type: '{ loud?: boolean }', optional: true, default: '{}', description: '' },
  ]);
  assert.equal(doc.returns, 'string');
  assert.equal(doc.example, "hello('Ali')\n// => 'hello Ali'");
});

test('parseSnippets reads the code up to the closing brace', () => {
  const src = '/**\n * Add.\n * @example\n * add(1, 2) // => 3\n */\nexport function add(a, b) {\n  return a + b;\n}\n';
  const [s] = parseSnippets(src, 'x');
  assert.equal(s.name, 'add');
  assert.equal(s.code, 'function add(a, b) {\n  return a + b;\n}');
  assert.equal(s.line, 1);
});
