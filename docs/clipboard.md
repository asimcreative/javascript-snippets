# Clipboard snippets

Copy and read text, copy rich HTML, and wire up copy buttons with a fallback for older browsers. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/clipboard.test.js`](../tests/clipboard.test.js).

Source: [`src/clipboard.js`](../src/clipboard.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#clipboard)

| Snippet | What it does |
| --- | --- |
| [`copyText`](#copytext) | Copy text to the clipboard. |
| [`readClipboardText`](#readclipboardtext) | Read text from the clipboard. |
| [`copyRichText`](#copyrichtext) | Copy rich HTML together with a plain text version, so pasting into Gmail or Word keeps formatting and pasting into a code editor stays clean. |
| [`bindCopyButtons`](#bindcopybuttons) | Wire up every `[data-copy]` button on the page: clicking copies the attribute value, or the text of the element named by `data-copy-target`, and briefly shows "Copied". |

## copyText

Copy text to the clipboard. Uses the async Clipboard API and falls back to a hidden textarea with `execCommand('copy')` on older browsers and non-HTTPS pages. Resolves to `true` when the copy worked.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `Promise<boolean>`.

```js
async function copyText(text) {
  try {
    if (globalThis.isSecureContext !== false && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permission denied or not focused: try the fallback below.
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.append(textarea);
  const selection = document.getSelection();
  const previous = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  textarea.remove();
  if (previous && selection) {
    selection.removeAllRanges();
    selection.addRange(previous);
  }
  return ok;
}
```

Example:

```js
button.addEventListener('click', async () => {
  if (await copyText(orderId)) button.textContent = 'Copied';
});
```

## readClipboardText

Read text from the clipboard. Browsers ask the user for permission; resolves to `null` when reading is not allowed or not supported.

Returns `Promise<string | null>`.

```js
async function readClipboardText() {
  try {
    return (await navigator.clipboard?.readText()) ?? null;
  } catch {
    return null;
  }
}
```

Example:

```js
const pasted = await readClipboardText();
if (pasted) trackingInput.value = pasted.trim();
```

## copyRichText

Copy rich HTML together with a plain text version, so pasting into Gmail or Word keeps formatting and pasting into a code editor stays clean. Falls back to plain text when `ClipboardItem` is not supported.

| Parameter | Type | Notes |
| --- | --- | --- |
| `html` | `string` |  |
| `plainText` | `string` |  |

Returns `Promise<boolean>`.

```js
async function copyRichText(html, plainText) {
  try {
    if (typeof ClipboardItem === 'function' && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plainText], { type: 'text/plain' }),
        }),
      ]);
      return true;
    }
    await navigator.clipboard.writeText(plainText);
    return true;
  } catch {
    return false;
  }
}
```

Example:

```js
await copyRichText('<b>Order #42</b> shipped', 'Order #42 shipped');
```

## bindCopyButtons

Wire up every `[data-copy]` button on the page: clicking copies the attribute value, or the text of the element named by `data-copy-target`, and briefly shows "Copied". Returns a function that removes the handler.

| Parameter | Type | Notes |
| --- | --- | --- |
| `root` | `ParentNode` | Optional, default `document`. |
| `options` | `{ label?: string, duration?: number }` | Optional. |

Returns `() => void`.

```js
function bindCopyButtons(root = document, { label = 'Copied', duration = 1500 } = {}) {
  const onClick = async (event) => {
    const button = event.target.closest?.('[data-copy], [data-copy-target]');
    if (!button || !root.contains(button)) return;
    const target = button.dataset.copyTarget ? document.querySelector(button.dataset.copyTarget) : null;
    const text = target ? (target.value ?? target.textContent) : button.dataset.copy;
    if (text == null) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text.trim());
      ok = true;
    } catch {
      ok = false;
    }
    if (!ok) return;
    const original = button.textContent;
    button.textContent = label;
    button.setAttribute('aria-live', 'polite');
    setTimeout(() => {
      button.textContent = original;
    }, duration);
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}
```

Example:

```js
// <button data-copy="PK36SCBL0000001123456702">Copy IBAN</button>
// <button data-copy-target="#coupon">Copy code</button>
bindCopyButtons();
```
