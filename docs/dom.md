# DOM snippets

Small helpers for selecting, creating, delegating events, forms, focus traps, RTL and downloads. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/dom.test.js`](../tests/dom.test.js).

Source: [`src/dom.js`](../src/dom.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#dom)

| Snippet | What it does |
| --- | --- |
| [`qs`](#qs) | Short `querySelector` that throws a clear error when nothing matches, so typos in selectors fail loudly instead of with "cannot read properties of null". |
| [`qsa`](#qsa) | `querySelectorAll` that returns a real array, so `map`, `filter` and friends work directly. |
| [`h`](#h) | Create an element with attributes, properties, event listeners and children in one call. |
| [`delegate`](#delegate) | Event delegation: one listener on a parent handles events from matching children, including ones added later. |
| [`serializeForm`](#serializeform) | Read a form into a plain object. |
| [`fillForm`](#fillform) | Fill a form from an object, for "edit address" screens or restoring a draft. |
| [`siblings`](#siblings) | All siblings of an element, not including the element itself. |
| [`onReady`](#onready) | Run code once the DOM is ready. |
| [`setLanguage`](#setlanguage) | Set the page language and text direction together. |
| [`trapFocus`](#trapfocus) | Keep keyboard focus inside a dialog or menu: Tab and Shift+Tab wrap around. |
| [`onClickOutside`](#onclickoutside) | Close a menu or popup when the user clicks outside it or presses Escape. |
| [`downloadFile`](#downloadfile) | Download text or JSON as a file, made in the browser with a Blob. |

## qs

Short `querySelector` that throws a clear error when nothing matches, so typos in selectors fail loudly instead of with "cannot read properties of null".

| Parameter | Type | Notes |
| --- | --- | --- |
| `selector` | `string` |  |
| `root` | `ParentNode` | Optional, default `document`. |

Returns `Element`.

```js
function qs(selector, root = document) {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`No element matches "${selector}"`);
  return el;
}
```

Example:

```js
const form = qs('#checkout-form');
```

## qsa

`querySelectorAll` that returns a real array, so `map`, `filter` and friends work directly.

| Parameter | Type | Notes |
| --- | --- | --- |
| `selector` | `string` |  |
| `root` | `ParentNode` | Optional, default `document`. |

Returns `Element[]`.

```js
function qsa(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}
```

Example:

```js
qsa('.product-card').filter((card) => card.dataset.stock === '0');
```

## h

Create an element with attributes, properties, event listeners and children in one call. Text children are added as text nodes, so they are never parsed as HTML.

| Parameter | Type | Notes |
| --- | --- | --- |
| `tag` | `string` |  |
| `props` | `Record<string, any>` | `class`, `style` (object), `dataset` (object), `on<Event>` handlers, other attributes. Optional. |
| `children` | `...(Node \| string \| number \| null \| false)` |  |

Returns `HTMLElement`.

```js
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value == null || value === false) continue;
    if (key === 'class' || key === 'className') el.className = Array.isArray(value) ? value.filter(Boolean).join(' ') : value;
    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (/^on[A-Z]/.test(key)) el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}
```

Example:

```js
const btn = h('button', { class: 'btn', type: 'button', onClick: addToCart }, 'Add to cart');
```

## delegate

Event delegation: one listener on a parent handles events from matching children, including ones added later. Returns a function that removes it.

| Parameter | Type | Notes |
| --- | --- | --- |
| `parent` | `Element \| Document` |  |
| `type` | `string` | Event type, such as `click`. |
| `selector` | `string` | Children to react to. |
| `handler` | `(event: Event, target: Element) => void` |  |

Returns `() => void`.

```js
function delegate(parent, type, selector, handler) {
  const listener = (event) => {
    const target = event.target.closest?.(selector);
    if (target && parent.contains(target)) handler(event, target);
  };
  parent.addEventListener(type, listener);
  return () => parent.removeEventListener(type, listener);
}
```

Example:

```js
delegate(cartList, 'click', '.remove-item', (event, button) => removeItem(button.dataset.sku));
```

## serializeForm

Read a form into a plain object. Fields with the same name (checkboxes, multi-selects) become arrays. File inputs are skipped.

| Parameter | Type | Notes |
| --- | --- | --- |
| `form` | `HTMLFormElement` |  |

Returns `Record<string, string | string[]>`.

```js
function serializeForm(form) {
  const out = {};
  for (const [key, value] of new FormData(form)) {
    if (typeof value !== 'string') continue;
    const field = form.elements.namedItem(key);
    const isList = field instanceof RadioNodeList ? field[0]?.type === 'checkbox' : field?.multiple === true;
    if (key in out) out[key] = [].concat(out[key], value);
    else out[key] = isList ? [value] : value;
  }
  return out;
}
```

Example:

```js
const data = serializeForm(qs('#checkout-form'));
// { name: 'Ayesha', city: 'Lahore', payment: 'cod', extras: ['gift-wrap', 'sms'] }
```

## fillForm

Fill a form from an object, for "edit address" screens or restoring a draft. Handles text inputs, selects, multi-selects, radios and checkboxes.

| Parameter | Type | Notes |
| --- | --- | --- |
| `form` | `HTMLFormElement` |  |
| `values` | `Record<string, unknown>` |  |

Returns `void`.

```js
function fillForm(form, values) {
  for (const [name, value] of Object.entries(values)) {
    const list = [].concat(value ?? '').map(String);
    for (const field of [...form.elements].filter((el) => el.name === name)) {
      if (field.type === 'checkbox' || field.type === 'radio') field.checked = list.includes(field.value);
      else if (field.multiple) [...field.options].forEach((o) => { o.selected = list.includes(o.value); });
      else if (field.type !== 'file') field.value = list[0] ?? '';
    }
  }
}
```

Example:

```js
fillForm(qs('#address-form'), { city: 'Karachi', payment: 'cod', extras: ['sms'] });
```

## siblings

All siblings of an element, not including the element itself.

| Parameter | Type | Notes |
| --- | --- | --- |
| `el` | `Element` |  |

Returns `Element[]`.

```js
function siblings(el) {
  return el.parentElement ? [...el.parentElement.children].filter((child) => child !== el) : [];
}
```

Example:

```js
siblings(activeTab).forEach((tab) => tab.setAttribute('aria-selected', 'false'));
```

## onReady

Run code once the DOM is ready. Runs right away if it already is, so it is safe to call from scripts loaded late or with `defer`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `() => void` |  |

Returns `void`.

```js
function onReady(fn) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
  else fn();
}
```

Example:

```js
onReady(() => initGallery());
```

## setLanguage

Set the page language and text direction together. Urdu, Arabic, Persian, Sindhi, Pashto and Hebrew switch the page to right-to-left.

| Parameter | Type | Notes |
| --- | --- | --- |
| `lang` | `string` | A BCP 47 tag such as `ur`, `ur-PK` or `en`. |
| `root` | `HTMLElement` | Optional, default `document.documentElement`. |

Returns `'rtl' | 'ltr'`.

```js
function setLanguage(lang, root = document.documentElement) {
  const rtl = ['ar', 'fa', 'he', 'ps', 'sd', 'ur', 'ug', 'yi', 'ckb', 'dv'];
  const dir = rtl.includes(lang.toLowerCase().split(/[-_]/)[0]) ? 'rtl' : 'ltr';
  root.lang = lang;
  root.dir = dir;
  return dir;
}
```

Example:

```js
setLanguage('ur'); // <html lang="ur" dir="rtl">
```

## trapFocus

Keep keyboard focus inside a dialog or menu: Tab and Shift+Tab wrap around. Returns a function that releases the trap.

| Parameter | Type | Notes |
| --- | --- | --- |
| `container` | `HTMLElement` |  |

Returns `() => void`.

```js
function trapFocus(container) {
  const selector = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
  const onKeydown = (event) => {
    if (event.key !== 'Tab') return;
    const items = [...container.querySelectorAll(selector)].filter((el) => !el.closest('[hidden], [inert]'));
    if (!items.length) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !container.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !container.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  };
  container.addEventListener('keydown', onKeydown);
  return () => container.removeEventListener('keydown', onKeydown);
}
```

Example:

```js
const release = trapFocus(modal);
closeButton.addEventListener('click', () => { release(); modal.hidden = true; });
```

## onClickOutside

Close a menu or popup when the user clicks outside it or presses Escape. Returns a function that removes the listeners.

| Parameter | Type | Notes |
| --- | --- | --- |
| `el` | `HTMLElement` |  |
| `onOutside` | `(event: Event) => void` |  |

Returns `() => void`.

```js
function onClickOutside(el, onOutside) {
  const onPointer = (event) => {
    if (!el.contains(event.target)) onOutside(event);
  };
  const onKey = (event) => {
    if (event.key === 'Escape') onOutside(event);
  };
  document.addEventListener('pointerdown', onPointer, true);
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('pointerdown', onPointer, true);
    document.removeEventListener('keydown', onKey);
  };
}
```

Example:

```js
const stop = onClickOutside(menu, () => { menu.hidden = true; stop(); });
```

## downloadFile

Download text or JSON as a file, made in the browser with a Blob. Good for "export orders as CSV" buttons.

| Parameter | Type | Notes |
| --- | --- | --- |
| `content` | `string \| Blob` |  |
| `filename` | `string` |  |
| `type` | `string` | Optional, default `'text/plain;charset`. |

Returns `void`.

```js
function downloadFile(content, filename, type = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
```

Example:

```js
downloadFile('name,city\nAli,Karachi', 'customers.csv', 'text/csv;charset=utf-8');
```
