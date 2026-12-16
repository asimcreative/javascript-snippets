#!/usr/bin/env node
// Reads every snippet from src/*.js and builds the docs and site data from it:
//   docs/<category>.md   one Markdown page per category
//   js/data.js           the data for the searchable preview site (index.html)
//   README.md            the snippet index between the snippets:start/end markers
//
// Usage:
//   node scripts/build.js           write the files
//   node scripts/build.js --check   exit 1 if any file is out of date

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/asimcreative/javascript-snippets';

/** Category order and copy. `id` is the file name in src/ and docs/. */
export const CATEGORIES = [
  { id: 'arrays', title: 'Arrays', intro: 'Chunk, dedupe, group, partition, sort and sum arrays without a utility library.' },
  { id: 'objects', title: 'Objects', intro: 'Pick, omit, deep merge, compare and read or write nested paths safely.' },
  { id: 'strings', title: 'Strings', intro: 'Case conversion, Unicode-safe slugs and truncation, word counts in any language, HTML escaping and masking.' },
  { id: 'numbers', title: 'Numbers', intro: 'Rounding that behaves, lakh and crore formatting, compact numbers and locale-aware parsing.' },
  { id: 'dates', title: 'Dates', intro: 'Add days and months, compare days, ISO weeks, ages and durations with the built-in Date.' },
  { id: 'intl', title: 'Intl (PKR, Urdu, locales)', intro: 'Currency in PKR, Urdu dates and digits, relative time, lists, plurals and display names with the Intl APIs.' },
  { id: 'dom', title: 'DOM', intro: 'Small helpers for selecting, creating, delegating events, forms, focus traps, RTL and downloads.' },
  { id: 'async', title: 'Async', intro: 'Abortable sleep, timeouts, retries with backoff, concurrency limits, polling and promise helpers.' },
  { id: 'fetch', title: 'Fetch and HTTP', intro: 'fetch with timeout and retry (Retry-After aware), JSON helpers with useful errors, pagination and a tiny API client.' },
  { id: 'storage', title: 'Storage and cookies', intro: 'localStorage that never throws, values that expire, cleanup by prefix and safe cookies.' },
  { id: 'url', title: 'URLs', intro: 'Query strings in and out, URL building, open redirect checks and WhatsApp click-to-chat links.' },
  { id: 'clipboard', title: 'Clipboard', intro: 'Copy and read text, copy rich HTML, and wire up copy buttons with a fallback for older browsers.' },
  { id: 'functions', title: 'Debounce, throttle and functions', intro: 'Debounce, throttle, once, memoize with a size limit, pipe, curry and frame-based throttling.' },
  { id: 'validation', title: 'Validation', intro: 'Email, URL and password checks plus Pakistani CNIC, mobile, IBAN and postal code validation.' },
];

/**
 * Parse one source file into snippets.
 * @param {string} source
 * @param {string} category
 */
export function parseSnippets(source, category) {
  const snippets = [];
  const re = /\/\*\*\n([\s\S]*?)\n \*\/\n(export (?:async )?function (\w+)[\s\S]*?\n\}\n)/g;
  let match;
  while ((match = re.exec(source))) {
    const [, rawDoc, rawCode, name] = match;
    const doc = parseJsDoc(rawDoc);
    snippets.push({
      name,
      category,
      description: doc.description,
      params: doc.params,
      returns: doc.returns,
      example: doc.example,
      code: rawCode.replace(/^export /, '').trimEnd(),
      line: source.slice(0, match.index).split('\n').length,
    });
  }
  return snippets;
}

/** @param {string} raw The inside of a JSDoc block. */
export function parseJsDoc(raw) {
  const lines = raw.split('\n').map((line) => line.replace(/^ \* ?/, ''));
  const description = [];
  const params = [];
  let returns = '';
  const example = [];
  let section = 'description';
  for (const line of lines) {
    const tag = /^@(\w+)\s*(.*)$/.exec(line);
    if (tag) {
      const [, name, rest] = tag;
      section = name;
      if (name === 'param') {
        const p = /^\{(.+?)\}\s+(\[?[\w.]+(?:=[^\]]*)?\]?)\s*(.*)$/.exec(rest);
        if (p) {
          const optional = p[2].startsWith('[');
          const [pname, def] = p[2].replace(/^\[|\]$/g, '').split('=');
          params.push({ name: pname, type: p[1], optional, default: def ?? null, description: p[3] });
        }
      } else if (name === 'returns') {
        returns = (/^\{(.+?)\}/.exec(rest) ?? [])[1] ?? rest;
      } else if (name === 'example' && rest) {
        example.push(rest);
      }
      continue;
    }
    if (section === 'description') description.push(line);
    else if (section === 'example') example.push(line);
  }
  return {
    description: description.join(' ').replace(/\s+/g, ' ').trim(),
    params,
    returns,
    example: example.join('\n').trim(),
  };
}

/** Collect every snippet from every category, in order. */
export function collect(root = ROOT) {
  return CATEGORIES.map((cat) => ({
    ...cat,
    snippets: parseSnippets(readFileSync(join(root, 'src', `${cat.id}.js`), 'utf8').replace(/\r\n/g, '\n'), cat.id),
  }));
}

const anchor = (name) => name.toLowerCase();

/** Markdown page for one category. */
export function renderCategoryMarkdown(cat) {
  const out = [];
  out.push(`# ${cat.title} snippets`, '');
  out.push(`${cat.intro} Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [\`tests/${cat.id}.test.js\`](../tests/${cat.id}.test.js).`, '');
  out.push(`Source: [\`src/${cat.id}.js\`](../src/${cat.id}.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#${cat.id})`, '');
  out.push('| Snippet | What it does |', '| --- | --- |');
  for (const s of cat.snippets) out.push(`| [\`${s.name}\`](#${anchor(s.name)}) | ${firstSentence(s.description).replace(/\|/g, '\\|')} |`);
  out.push('');
  for (const s of cat.snippets) {
    out.push(`## ${s.name}`, '');
    out.push(s.description, '');
    if (s.params.length) {
      out.push('| Parameter | Type | Notes |', '| --- | --- | --- |');
      for (const p of s.params) {
        const notes = [p.description, p.optional ? `Optional${p.default ? `, default \`${p.default}\`` : ''}.` : ''].filter(Boolean).join(' ');
        out.push(`| \`${p.name}\` | \`${p.type.replace(/\|/g, '\\|')}\` | ${notes.replace(/\|/g, '\\|')} |`);
      }
      out.push('');
    }
    if (s.returns) out.push(`Returns \`${s.returns}\`.`, '');
    out.push('```js', s.code, '```', '');
    if (s.example) out.push('Example:', '', '```js', s.example, '```', '');
  }
  return `${out.join('\n').trimEnd()}\n`;
}

function firstSentence(text) {
  const m = /^(.+?[.!?])(\s|$)/.exec(text);
  return m ? m[1] : text;
}

/** The data file for the preview site. */
export function renderSiteData(categories) {
  const data = {
    count: categories.reduce((n, c) => n + c.snippets.length, 0),
    categories: categories.map((c) => ({ id: c.id, title: c.title, intro: c.intro, count: c.snippets.length })),
    snippets: categories.flatMap((c) =>
      c.snippets.map((s) => ({
        name: s.name,
        category: c.id,
        description: s.description,
        params: s.params,
        returns: s.returns,
        code: s.code,
        example: s.example,
        source: `${REPO}/blob/main/src/${c.id}.js#L${s.line}`,
      })),
    ),
  };
  return `// Built from src/*.js by scripts/build.js. Run "npm run build" after editing a snippet.\nwindow.SNIPPETS = ${JSON.stringify(data, null, 1)};\n`;
}

/** The README index, placed between the markers. */
export function renderReadmeIndex(categories) {
  const total = categories.reduce((n, c) => n + c.snippets.length, 0);
  const out = [`**${total} snippets in ${categories.length} categories.**`, ''];
  for (const c of categories) {
    out.push(`### [${c.title}](docs/${c.id}.md) (${c.snippets.length})`, '');
    out.push(c.snippets.map((s) => `[\`${s.name}\`](docs/${c.id}.md#${anchor(s.name)})`).join(' · '), '');
  }
  return out.join('\n').trimEnd();
}

export function replaceBetweenMarkers(text, content) {
  const start = '<!-- snippets:start -->';
  const end = '<!-- snippets:end -->';
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < a) throw new Error('README.md is missing the snippets:start / snippets:end markers');
  return `${text.slice(0, a + start.length)}\n${content}\n${text.slice(b)}`;
}

/** Every output file and its expected content. */
export function buildOutputs(root = ROOT) {
  const categories = collect(root);
  const files = new Map();
  for (const cat of categories) files.set(join('docs', `${cat.id}.md`), renderCategoryMarkdown(cat));
  files.set(join('js', 'data.js'), renderSiteData(categories));
  const readme = readFileSync(join(root, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  files.set('README.md', replaceBetweenMarkers(readme, renderReadmeIndex(categories)));
  return { categories, files };
}

/** Files whose content on disk differs from what the build would write. */
export function outdatedFiles(root = ROOT) {
  const { files } = buildOutputs(root);
  const stale = [];
  for (const [file, content] of files) {
    let current = null;
    try {
      current = readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
    } catch {
      // Missing counts as out of date.
    }
    if (current !== content) stale.push(file.replace(/\\/g, '/'));
  }
  return stale;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--check')) {
    const stale = outdatedFiles();
    if (stale.length) {
      console.error(`Out of date: ${stale.join(', ')}\nRun "npm run build" and commit the result.`);
      process.exit(1);
    }
    console.log('Docs, site data and README index are up to date.');
  } else {
    const { categories, files } = buildOutputs();
    for (const [file, content] of files) {
      mkdirSync(dirname(join(ROOT, file)), { recursive: true });
      writeFileSync(join(ROOT, file), content);
    }
    const total = categories.reduce((n, c) => n + c.snippets.length, 0);
    console.log(`Built ${files.size} files from ${total} snippets.`);
  }
}
