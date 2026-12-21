# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.1 - 2026-12-21

### Fixed

- `roundTo` returned `NaN` for numbers that JavaScript writes in exponent notation, such as `roundTo(1e-7, 2)` or `roundTo(1.5e21)`, because it built the string `"1e-7e2"`. It now shifts the exponent instead, and the generated docs and site data are rebuilt.
- `fetchJSON`, `postJSON` and `createApiClient` silently dropped headers passed as a `Headers` object or an array of pairs, for example an `Authorization` header. They also sent both values when a default was overridden in another letter case (`accept` and `Accept`). They now merge headers with the `Headers` class.
- `getCookie` threw `URIError` when a cookie set by another script was not valid percent-encoding, such as `discount=50%`. A single bad cookie name broke reading every cookie after it. Such text is now returned as it is.

## 1.0.0 - 2026-12-16

### Added

- 139 snippets in 14 categories: arrays, objects, strings, numbers, dates, Intl (PKR, Urdu, locales), DOM, async, fetch and HTTP, storage and cookies, URLs, clipboard, debounce/throttle and functions, and validation.
- Pakistan-focused helpers: `formatPKR`, `formatLakh`, `toLakhCrore`, `formatUrduDate`, Urdu and Latin digit conversion, `isCNIC`, `formatCNIC`, `isPakistaniMobile`, `toE164PK`, `isPakistanIBAN`, `isPakistanPostalCode` and `whatsappLink`.
- `fetchWithRetry` with exponential backoff, jitter, per-try timeouts, `Retry-After` support and safe-method rules, plus `fetchWithTimeout`, `fetchJSON`, `postJSON`, `fetchAllPages` and `createApiClient`.
- Unit tests for every snippet with `node --test`: DOM, clipboard and cookie snippets run in jsdom, fetch snippets against a local HTTP server, timers on the mock clock.
- Documentation examples written as `call() // => result` run as tests.
- `scripts/build.js` builds one Markdown page per category, the site data and the README index from the JSDoc in `src/`, with a `--check` mode and a test that fails when they drift.
- Searchable preview site (`index.html`) with category filters, deep links, one-click copy, syntax colouring, light and dark themes, keyboard support and a layout that works down to 360px.
