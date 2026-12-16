/* Searchable preview for the snippets in js/data.js (built from src/ by scripts/build.js). */
(function () {
  'use strict';

  var data = window.SNIPPETS;
  if (!data) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var results = $('#results');
  var input = $('#q');
  var filters = $('#filters');
  var statusEl = $('#status');
  var emptyEl = $('#empty');
  var template = $('#card-template');
  var activeCategory = 'all';
  var cards = [];
  var titles = {};
  data.categories.forEach(function (c) { titles[c.id] = c.title; });

  /* ---------- Theme ---------- */
  var toggle = $('#theme-toggle');
  function syncToggle() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  toggle.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('jss-theme', next); } catch (e) { /* private mode */ }
    syncToggle();
  });
  syncToggle();

  /* ---------- Tiny JavaScript highlighter (escapes everything) ---------- */
  var KEYWORDS = /^(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|function|if|import|in|instanceof|let|new|of|return|switch|throw|try|typeof|var|void|while|yield)$/;
  var LITERALS = /^(?:true|false|null|undefined|NaN|Infinity|this)$/;

  function esc(text) {
    return text.replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function highlight(code) {
    var out = '';
    var i = 0;
    var prev = '';
    function span(cls, text) { out += '<span class="tok-' + cls + '">' + esc(text) + '</span>'; }
    while (i < code.length) {
      var ch = code[i];
      var rest = code.slice(i);
      var m;
      if (rest.startsWith('//')) {
        var end = code.indexOf('\n', i);
        if (end < 0) end = code.length;
        span('comment', code.slice(i, end));
        i = end;
        continue;
      }
      if (rest.startsWith('/*')) {
        var close = code.indexOf('*/', i + 2);
        close = close < 0 ? code.length : close + 2;
        span('comment', code.slice(i, close));
        i = close;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        var j = i + 1;
        while (j < code.length && code[j] !== ch) {
          if (code[j] === '\\') j++;
          if (ch !== '`' && code[j] === '\n') break;
          j++;
        }
        span('string', code.slice(i, j + 1));
        i = j + 1;
        prev = 'x';
        continue;
      }
      if (ch === '/' && /(^|[(,=:[!&|?{};+\-*%<>~^]|return|typeof|\n)\s*$/.test(code.slice(Math.max(0, i - 12), i)) && prev !== 'x') {
        var k = i + 1;
        var inClass = false;
        while (k < code.length && code[k] !== '\n') {
          if (code[k] === '\\') { k += 2; continue; }
          if (code[k] === '[') inClass = true;
          else if (code[k] === ']') inClass = false;
          else if (code[k] === '/' && !inClass) break;
          k++;
        }
        if (code[k] === '/') {
          k++;
          while (/[a-z]/.test(code[k] || '')) k++;
          span('regex', code.slice(i, k));
          i = k;
          prev = 'x';
          continue;
        }
      }
      if ((m = /^\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?/i.exec(rest))) {
        span('number', m[0]);
        i += m[0].length;
        prev = 'x';
        continue;
      }
      if ((m = /^[A-Za-z_$][\w$]*/.exec(rest))) {
        var word = m[0];
        if (KEYWORDS.test(word)) { span('keyword', word); prev = word === 'return' || word === 'typeof' ? '' : 'k'; }
        else if (LITERALS.test(word)) { span('literal', word); prev = 'x'; }
        else if (code[i + word.length] === '(') { span('fn', word); prev = 'x'; }
        else { out += esc(word); prev = 'x'; }
        i += word.length;
        continue;
      }
      out += esc(ch);
      if (!/\s/.test(ch)) prev = /[)\]]/.test(ch) ? 'x' : '';
      i++;
    }
    return out;
  }

  /* ---------- Render cards ---------- */
  function buildCard(s) {
    var node = template.content.firstElementChild.cloneNode(true);
    node.id = s.name;
    node.dataset.category = s.category;
    $('.name', node).textContent = s.name;
    $('.anchor', node).href = '#' + s.name;
    $('.anchor', node).setAttribute('aria-label', s.name + ' (link to this snippet)');
    $('.badge', node).textContent = titles[s.category];
    $('.desc', node).innerHTML = esc(s.description).replace(/`([^`]+)`/g, '<code>$1</code>');
    $('.code', node).innerHTML = highlight(s.code);
    $('.example', node).innerHTML = highlight(s.example);
    var tbody = $('.params tbody', node);
    if (s.params.length) {
      s.params.forEach(function (p) {
        var tr = document.createElement('tr');
        var name = document.createElement('td');
        name.innerHTML = '<code></code>';
        name.firstChild.textContent = p.name + (p.optional ? '?' : '');
        var type = document.createElement('td');
        type.innerHTML = '<code></code>';
        type.firstChild.textContent = p.type;
        var notes = document.createElement('td');
        notes.innerHTML = esc([p.description, p.default ? 'Default: `' + p.default + '`' : ''].filter(Boolean).join(' ')).replace(/`([^`]+)`/g, '<code>$1</code>');
        tr.append(name, type, notes);
        tbody.append(tr);
      });
    } else {
      $('.table-wrap', node).remove();
    }
    if (s.returns) {
      $('.returns', node).innerHTML = 'Returns <code></code>';
      $('.returns code', node).textContent = s.returns;
    } else {
      $('.returns', node).remove();
    }
    $('.source a', node).href = s.source;
    $('.copy[data-kind="code"]', node).setAttribute('aria-label', 'Copy ' + s.name + ' code');
    $('.copy[data-kind="example"]', node).setAttribute('aria-label', 'Copy ' + s.name + ' example');
    node._snippet = s;
    node._haystack = (s.name + ' ' + titles[s.category] + ' ' + s.category + ' ' + s.description + ' ' + s.params.map(function (p) { return p.name; }).join(' ')).toLowerCase();
    return node;
  }

  var fragment = document.createDocumentFragment();
  data.snippets.forEach(function (s) {
    var card = buildCard(s);
    cards.push(card);
    fragment.append(card);
  });
  results.append(fragment);

  /* ---------- Category filter buttons ---------- */
  function filterButton(id, label, count) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.category = id;
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span></span> <span class="chip-count"></span>';
    b.firstChild.textContent = label;
    b.lastChild.textContent = count;
    return b;
  }
  filters.append(filterButton('all', 'All', data.count));
  data.categories.forEach(function (c) { filters.append(filterButton(c.id, c.title, c.count)); });

  filters.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    activeCategory = b.dataset.category;
    var hash = activeCategory === 'all' ? '' : '#' + activeCategory;
    history.replaceState(null, '', location.pathname + location.search + hash);
    apply();
  });

  /* ---------- Search ---------- */
  function terms() {
    return input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  }

  function apply() {
    var words = terms();
    var shown = 0;
    cards.forEach(function (card) {
      var inCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
      var matches = words.every(function (w) { return card._haystack.indexOf(w) !== -1; });
      card.hidden = !(inCategory && matches);
      if (!card.hidden) shown++;
    });
    Array.prototype.forEach.call(filters.children, function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.category === activeCategory));
    });
    var where = activeCategory === 'all' ? '' : ' in ' + titles[activeCategory];
    var query = words.length ? ' for "' + input.value.trim() + '"' : '';
    statusEl.textContent = shown + (shown === 1 ? ' snippet' : ' snippets') + where + query;
    emptyEl.hidden = shown !== 0;
  }

  var timer;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var url = new URL(location.href);
      if (input.value.trim()) url.searchParams.set('q', input.value.trim());
      else url.searchParams.delete('q');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
      apply();
    }, 120);
  });

  $('#clear').addEventListener('click', function () {
    input.value = '';
    activeCategory = 'all';
    history.replaceState(null, '', location.pathname);
    apply();
    input.focus();
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key === 'Escape' && e.target === input && input.value) {
      input.value = '';
      apply();
    }
  });

  /* ---------- Copy buttons ---------- */
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  results.addEventListener('click', function (e) {
    var button = e.target.closest('.copy');
    if (!button) return;
    var card = button.closest('.card');
    var s = card._snippet;
    var text = button.dataset.kind === 'example' ? s.example : s.code;
    copy(text).then(function (ok) {
      button.textContent = ok ? 'Copied' : 'Copy failed';
      button.classList.toggle('done', ok);
      statusEl.textContent = ok ? s.name + ' copied to the clipboard' : 'Copy failed, select the code and copy it by hand';
      setTimeout(function () {
        button.textContent = 'Copy';
        button.classList.remove('done');
      }, 1600);
    });
  });

  /* ---------- Deep links: ?q=, #category, #snippetName ---------- */
  function fromLocation() {
    var params = new URLSearchParams(location.search);
    input.value = params.get('q') || '';
    var hash = decodeURIComponent(location.hash.slice(1));
    var target = null;
    if (titles[hash]) activeCategory = hash;
    else if (hash) {
      activeCategory = 'all';
      target = document.getElementById(hash);
    }
    apply();
    if (target && target.classList.contains('card')) {
      if (target.hidden) {
        input.value = '';
        apply();
      }
      target.querySelector('details').open = true;
      target.scrollIntoView({ block: 'start' });
      target.classList.add('flash');
    }
  }
  window.addEventListener('hashchange', fromLocation);
  fromLocation();
})();
