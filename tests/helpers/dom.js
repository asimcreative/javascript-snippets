import { JSDOM } from 'jsdom';

/**
 * Create a fresh jsdom window and expose the browser globals the snippets
 * use. Returns a cleanup function that restores the previous globals.
 * @param {string} [html]
 * @param {string} [url]
 */
export function setupDom(html = '<!doctype html><html><body></body></html>', url = 'https://shop.example.com/') {
  const dom = new JSDOM(html, { url, pretendToBeVisual: true });
  const { window } = dom;
  const names = [
    'window', 'document', 'navigator', 'location', 'localStorage', 'sessionStorage',
    'HTMLElement', 'Element', 'Node', 'Event', 'CustomEvent', 'FormData',
    'HTMLFormElement', 'HTMLInputElement', 'RadioNodeList', 'MouseEvent', 'KeyboardEvent', 'DocumentFragment', 'requestAnimationFrame',
    'cancelAnimationFrame', 'getComputedStyle',
  ];
  const previous = new Map();
  for (const name of names) {
    previous.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    const value = name === 'window' ? window : window[name];
    Object.defineProperty(globalThis, name, {
      value: typeof value === 'function' && /^[a-z]/.test(name) ? value.bind(window) : value,
      configurable: true,
      writable: true,
    });
  }
  const cleanup = () => {
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
    window.close();
  };
  return { window, document: window.document, cleanup };
}

/** A tiny in-memory Storage with the same API as localStorage. */
export class MemoryStorage {
  #data = new Map();
  get length() { return this.#data.size; }
  key(i) { return [...this.#data.keys()][i] ?? null; }
  getItem(key) { return this.#data.has(String(key)) ? this.#data.get(String(key)) : null; }
  setItem(key, value) { this.#data.set(String(key), String(value)); }
  removeItem(key) { this.#data.delete(String(key)); }
  clear() { this.#data.clear(); }
}
