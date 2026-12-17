# JavaScript Snippets: 130+ practical, tested modern JS utilities

JavaScript Snippets is a free, open-source collection of 130+ practical, tested modern JavaScript functions for web developers: copy-paste **JavaScript snippets** for arrays, objects, strings, numbers, dates, **Intl with PKR currency and Urdu**, DOM, async, **fetch with retry and timeout**, localStorage and cookies, URLs, clipboard, **debounce and throttle**, and form validation (including **Pakistani CNIC, mobile numbers and IBAN**). Every snippet is plain modern JavaScript (ES2023) with no dependencies, documented with JSDoc, and covered by `node --test`. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Live demo and search: https://asimcreative.github.io/javascript-snippets/** · Get the source: `git clone https://github.com/asimcreative/javascript-snippets.git`

[![CI](https://github.com/asimcreative/javascript-snippets/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/javascript-snippets/actions/workflows/ci.yml) ![License: MIT](https://img.shields.io/badge/license-MIT-2563eb) ![Dependencies: 0](https://img.shields.io/badge/dependencies-0-2563eb) ![Node 22+](https://img.shields.io/badge/node-22%2B-2563eb)

![JavaScript Snippets search page with category filters and snippet cards showing code and copy buttons](docs/screenshot.png)

## Features

- **Practical, not clever.** Each snippet solves a real problem you meet in web apps and stores: retrying a flaky API, formatting rupees, validating a CNIC, copying an order number, closing a menu on outside click.
- **Tested.** Every exported function has unit tests (245 tests in total). DOM, clipboard and cookie snippets run against [jsdom](https://github.com/jsdom/jsdom); fetch snippets run against a real local HTTP server; timers use the `node:test` mock clock. The preview site has smoke tests too.
- **Examples that run.** Lines in the docs written as `call() // => result` are executed by the test suite, so the examples cannot drift from the code.
- **Self-contained.** Copy one function and it works. No snippet imports another.
- **Unicode and locale aware.** `Intl.Segmenter` for truncation and word counts, `Intl.NumberFormat` for PKR and lakh/crore, Urdu dates and digits, RTL detection.
- **Safe by default.** Prototype pollution guards in `setPath` and `deepMerge`, open redirect checks, HTML escaping, cookies with `SameSite` and `Secure`.
- **Searchable preview site.** Filter by category, search names and descriptions, copy code with one click. Light and dark themes, keyboard friendly, works offline.

## Snippet index

<!-- snippets:start -->
**139 snippets in 14 categories.**

### [Arrays](docs/arrays.md) (13)

[`chunk`](docs/arrays.md#chunk) · [`unique`](docs/arrays.md#unique) · [`uniqueBy`](docs/arrays.md#uniqueby) · [`groupBy`](docs/arrays.md#groupby) · [`countBy`](docs/arrays.md#countby) · [`partition`](docs/arrays.md#partition) · [`zip`](docs/arrays.md#zip) · [`range`](docs/arrays.md#range) · [`shuffle`](docs/arrays.md#shuffle) · [`difference`](docs/arrays.md#difference) · [`intersection`](docs/arrays.md#intersection) · [`sortBy`](docs/arrays.md#sortby) · [`sumBy`](docs/arrays.md#sumby)

### [Objects](docs/objects.md) (10)

[`pick`](docs/objects.md#pick) · [`omit`](docs/objects.md#omit) · [`getPath`](docs/objects.md#getpath) · [`setPath`](docs/objects.md#setpath) · [`deepMerge`](docs/objects.md#deepmerge) · [`deepEqual`](docs/objects.md#deepequal) · [`isEmpty`](docs/objects.md#isempty) · [`mapValues`](docs/objects.md#mapvalues) · [`flattenObject`](docs/objects.md#flattenobject) · [`compactObject`](docs/objects.md#compactobject)

### [Strings](docs/strings.md) (14)

[`capitalize`](docs/strings.md#capitalize) · [`titleCase`](docs/strings.md#titlecase) · [`slugify`](docs/strings.md#slugify) · [`words`](docs/strings.md#words) · [`camelCase`](docs/strings.md#camelcase) · [`kebabCase`](docs/strings.md#kebabcase) · [`snakeCase`](docs/strings.md#snakecase) · [`truncate`](docs/strings.md#truncate) · [`countWords`](docs/strings.md#countwords) · [`escapeHtml`](docs/strings.md#escapehtml) · [`interpolate`](docs/strings.md#interpolate) · [`maskString`](docs/strings.md#maskstring) · [`isRtl`](docs/strings.md#isrtl) · [`initials`](docs/strings.md#initials)

### [Numbers](docs/numbers.md) (10)

[`clamp`](docs/numbers.md#clamp) · [`roundTo`](docs/numbers.md#roundto) · [`randomInt`](docs/numbers.md#randomint) · [`average`](docs/numbers.md#average) · [`median`](docs/numbers.md#median) · [`formatLakh`](docs/numbers.md#formatlakh) · [`toLakhCrore`](docs/numbers.md#tolakhcrore) · [`formatCompact`](docs/numbers.md#formatcompact) · [`parseLocaleNumber`](docs/numbers.md#parselocalenumber) · [`percentOf`](docs/numbers.md#percentof)

### [Dates](docs/dates.md) (11)

[`addDays`](docs/dates.md#adddays) · [`addMonths`](docs/dates.md#addmonths) · [`diffInDays`](docs/dates.md#diffindays) · [`startOfDay`](docs/dates.md#startofday) · [`isSameDay`](docs/dates.md#issameday) · [`daysInMonth`](docs/dates.md#daysinmonth) · [`toISODate`](docs/dates.md#toisodate) · [`isoWeek`](docs/dates.md#isoweek) · [`ageOn`](docs/dates.md#ageon) · [`formatDuration`](docs/dates.md#formatduration) · [`isValidDate`](docs/dates.md#isvaliddate)

### [Intl (PKR, Urdu, locales)](docs/intl.md) (12)

[`formatPKR`](docs/intl.md#formatpkr) · [`formatCurrency`](docs/intl.md#formatcurrency) · [`formatDateTime`](docs/intl.md#formatdatetime) · [`formatUrduDate`](docs/intl.md#formaturdudate) · [`timeAgo`](docs/intl.md#timeago) · [`formatList`](docs/intl.md#formatlist) · [`pluralize`](docs/intl.md#pluralize) · [`ordinal`](docs/intl.md#ordinal) · [`displayName`](docs/intl.md#displayname) · [`naturalSort`](docs/intl.md#naturalsort) · [`toUrduDigits`](docs/intl.md#tourdudigits) · [`toLatinDigits`](docs/intl.md#tolatindigits)

### [DOM](docs/dom.md) (12)

[`qs`](docs/dom.md#qs) · [`qsa`](docs/dom.md#qsa) · [`h`](docs/dom.md#h) · [`delegate`](docs/dom.md#delegate) · [`serializeForm`](docs/dom.md#serializeform) · [`fillForm`](docs/dom.md#fillform) · [`siblings`](docs/dom.md#siblings) · [`onReady`](docs/dom.md#onready) · [`setLanguage`](docs/dom.md#setlanguage) · [`trapFocus`](docs/dom.md#trapfocus) · [`onClickOutside`](docs/dom.md#onclickoutside) · [`downloadFile`](docs/dom.md#downloadfile)

### [Async](docs/async.md) (10)

[`sleep`](docs/async.md#sleep) · [`withTimeout`](docs/async.md#withtimeout) · [`retry`](docs/async.md#retry) · [`mapLimit`](docs/async.md#maplimit) · [`series`](docs/async.md#series) · [`pollUntil`](docs/async.md#polluntil) · [`dedupe`](docs/async.md#dedupe) · [`toResult`](docs/async.md#toresult) · [`createDeferred`](docs/async.md#createdeferred) · [`settle`](docs/async.md#settle)

### [Fetch and HTTP](docs/fetch.md) (7)

[`fetchWithTimeout`](docs/fetch.md#fetchwithtimeout) · [`parseRetryAfter`](docs/fetch.md#parseretryafter) · [`fetchWithRetry`](docs/fetch.md#fetchwithretry) · [`fetchJSON`](docs/fetch.md#fetchjson) · [`postJSON`](docs/fetch.md#postjson) · [`fetchAllPages`](docs/fetch.md#fetchallpages) · [`createApiClient`](docs/fetch.md#createapiclient)

### [Storage and cookies](docs/storage.md) (8)

[`readJSON`](docs/storage.md#readjson) · [`writeJSON`](docs/storage.md#writejson) · [`setWithExpiry`](docs/storage.md#setwithexpiry) · [`getWithExpiry`](docs/storage.md#getwithexpiry) · [`removeByPrefix`](docs/storage.md#removebyprefix) · [`isStorageAvailable`](docs/storage.md#isstorageavailable) · [`getCookie`](docs/storage.md#getcookie) · [`setCookie`](docs/storage.md#setcookie)

### [URLs](docs/url.md) (8)

[`parseQuery`](docs/url.md#parsequery) · [`toQueryString`](docs/url.md#toquerystring) · [`updateQuery`](docs/url.md#updatequery) · [`buildUrl`](docs/url.md#buildurl) · [`isAbsoluteUrl`](docs/url.md#isabsoluteurl) · [`getDomain`](docs/url.md#getdomain) · [`isSafeRedirect`](docs/url.md#issaferedirect) · [`whatsappLink`](docs/url.md#whatsapplink)

### [Clipboard](docs/clipboard.md) (4)

[`copyText`](docs/clipboard.md#copytext) · [`readClipboardText`](docs/clipboard.md#readclipboardtext) · [`copyRichText`](docs/clipboard.md#copyrichtext) · [`bindCopyButtons`](docs/clipboard.md#bindcopybuttons)

### [Debounce, throttle and functions](docs/functions.md) (7)

[`debounce`](docs/functions.md#debounce) · [`throttle`](docs/functions.md#throttle) · [`once`](docs/functions.md#once) · [`memoize`](docs/functions.md#memoize) · [`pipe`](docs/functions.md#pipe) · [`curry`](docs/functions.md#curry) · [`rafThrottle`](docs/functions.md#rafthrottle)

### [Validation](docs/validation.md) (13)

[`isEmail`](docs/validation.md#isemail) · [`isHttpUrl`](docs/validation.md#ishttpurl) · [`passwordStrength`](docs/validation.md#passwordstrength) · [`isCNIC`](docs/validation.md#iscnic) · [`formatCNIC`](docs/validation.md#formatcnic) · [`isPakistaniMobile`](docs/validation.md#ispakistanimobile) · [`toE164PK`](docs/validation.md#toe164pk) · [`isPakistanIBAN`](docs/validation.md#ispakistaniban) · [`isLuhnValid`](docs/validation.md#isluhnvalid) · [`isPakistanPostalCode`](docs/validation.md#ispakistanpostalcode) · [`isHexColor`](docs/validation.md#ishexcolor) · [`isJSON`](docs/validation.md#isjson) · [`validate`](docs/validation.md#validate)
<!-- snippets:end -->

## Usage

Pick a snippet from the [live search](https://asimcreative.github.io/javascript-snippets/) or the docs, copy it into your project, and use it. That is the whole idea.

```js
// Retry a flaky API with backoff, a 4 second timeout per try, and Retry-After support.
const res = await fetchWithRetry('/api/rates', { retries: 3, timeout: 4000 });

// Rupees, lakh and Urdu.
formatPKR(1500.5);               // 'Rs 1,500.50'
toLakhCrore(12500000);           // '1.25 crore'
formatUrduDate(new Date());      // '16 دسمبر، 2026'

// Debounce a search box.
const search = debounce((q) => loadResults(q), 300);
input.addEventListener('input', (e) => search(e.target.value));

// Pakistani form fields.
isCNIC('42101-1234567-1');       // true
toE164PK('0300-1234567');        // '+923001234567'
```

You can also import straight from the source files in an ES module project:

```js
import { chunk, groupBy } from './src/arrays.js';
import { fetchWithRetry } from './src/fetch.js';
```

## Development

```bash
npm install      # installs jsdom, used only by the tests
npm test         # runs every test with node --test
npm run build    # rebuilds docs/*.md, js/data.js and the index in this README from src/
npm run check    # fails if the docs or site data are out of date
```

The source of truth is `src/<category>.js`. Each snippet is an exported function with a JSDoc block (description, `@param`, `@returns`, `@example`). `scripts/build.js` reads those files and writes the Markdown pages, the data for the preview site and the index above. A test fails if you edit a snippet and forget to rebuild, if a snippet has no description or example, or if a snippet has no test.

To preview the site locally, open `index.html` in a browser (no server needed), or run any static server in the folder.

## FAQ

### Why not just use lodash?

Modern JavaScript covers most of what utility libraries used to provide. These snippets fill the gaps in a few lines each, so you can add only what you need and read every line you ship.

### Which browsers and runtimes are supported?

Current versions of Chrome, Edge, Firefox and Safari, and Node.js 22 or newer. A few snippets use newer APIs such as `AbortSignal.any`, `Array.prototype.toSorted` and `Intl.Segmenter`; they are noted in the descriptions.

### Why do the Intl results look slightly different in my browser?

Browsers ship their own copy of the Unicode CLDR data, so spacing (for example a no-break space after `Rs`) or punctuation can differ slightly between versions. The tests compare with plain spaces for this reason.

### Do the Pakistan validators check NADRA or a bank?

No. `isCNIC`, `isPakistaniMobile` and `isPakistanIBAN` check the format (and the IBAN checksum), which catches typos before you send data to a server. Real verification needs the relevant service.

### Can I use these in commercial projects?

Yes. The code is MIT licensed.

## Contributing

Issues and pull requests are welcome. Add the function to the right `src/` file with a JSDoc block and an example, add tests in `tests/`, run `npm run build`, and make sure `npm test` passes.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem

Built by [Asim Saleem](https://www.asimsaleem.dev)
