// Runs the documentation examples. In an @example block, a line written as
//   expression // => expected
// (or an expression followed by a line "// => expected") is evaluated and
// compared with deepStrictEqual. Blocks without "// =>" are left alone, and
// other lines in a checked block run as setup.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collect } from '../scripts/build.js';

const plain = (v) => (typeof v === 'string' ? v.replace(/[  ]/g, ' ') : v);

export function exampleToScript(example) {
  const lines = example.split('\n');
  const out = [];
  let checks = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const inline = /^(.*?);?\s*\/\/ => (.+)$/.exec(line);
    const next = lines[i + 1]?.trim() ?? '';
    if (inline && inline[1].trim()) {
      out.push(`__check(() => (${inline[1].trim()}), () => (${inline[2]}), ${JSON.stringify(line.trim())});`);
      checks++;
    } else if (next.startsWith('// => ')) {
      out.push(`__check(() => (${line.trim().replace(/;$/, '')}), () => (${next.slice(6)}), ${JSON.stringify(line.trim())});`);
      checks++;
      i++;
    } else {
      out.push(line);
    }
  }
  return { script: out.join('\n'), checks };
}

for (const category of collect()) {
  const mod = await import(`../src/${category.id}.js`);
  for (const snippet of category.snippets) {
    const { script, checks } = exampleToScript(snippet.example);
    if (!checks) continue;
    test(`${category.id}/${snippet.name} examples`, async () => {
      const results = [];
      const __check = (actual, expected, source) => results.push({ actual: actual(), expected: expected(), source });
      const run = new Function('__check', ...Object.keys(mod), script);
      run(__check, ...Object.values(mod));
      assert.equal(results.length, checks);
      for (const r of results) {
        const actual = await r.actual;
        assert.deepStrictEqual(plain(actual), plain(r.expected), r.source);
      }
    });
  }
}

test('at least 100 examples are checked', () => {
  let total = 0;
  for (const c of collect()) for (const s of c.snippets) total += exampleToScript(s.example).checks;
  assert.ok(total >= 100, `only ${total} checked examples`);
});
