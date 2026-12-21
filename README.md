# ivyord Open Travel v1.0.1

A free, multilingual, privacy-first travel planning tool. Version 1.0.1 is a functional, dependency-free static web app. It is intentionally separate from the live ivyord.com website.

## Features

- 56 worldwide destinations in five regions, 168 editorial attraction suggestions.
- Search by city, country or sight; Bulgarian, English and German interface, city and country names.
- Create a 1–30 day itinerary with date selection, editable daily notes, and completed-day tracking.
- EUR budget calculator using user-supplied estimates: whole-group accommodation per night and round-trip travel, per-traveler daily food, activities and local transport.
- Seven-item travel checklist, browser-local storage, JSON export/import, printable itinerary.
- Dark/light/system appearance, responsive layout, semantic labels and keyboard focus.
- Progressive Web App manifest and service worker for offline use after a successful initial visit on HTTPS or localhost.
- External links to OpenStreetMap and ivyord.com. No embedded payment or booking system.

## Run locally (no paid services or API keys)

Requires Python 3 for the development server and Node.js 18+ to run unit tests.

```bash
npm test
npm start
```

Open http://localhost:8080/ in a browser. Do not double-click index.html; the local HTTP server is needed for ES modules and service workers. No npm dependencies need to be installed.

To deploy, serve this repository as static files over HTTPS. Relative asset paths support project subdirectories. Keep the service worker and its cache version synchronized when updating the app. The complete app shell is cached as a versioned set; subsequent visits use that set until the updated worker activates. On first visit, wait for the offline-ready message before disconnecting. The public demo is hosted at https://ivyord0.github.io/ivyord-open-travel/.

## Data and privacy

No account, API keys, analytics, tracking scripts or server/database are required. The planner stores one trip locally in the browser; it does not transmit the trip to a server. Export a JSON backup before clearing site data or switching browsers. Exported files contain trip details and notes: share them only as intended. Third-party links open external websites with their own policies.

The catalog consists of manually curated place names, not live transport or tourism data. Sights are suggestions, not guaranteed availability, accessibility, routes, or opening hours. Place names retain their commonly used form; longer plans include flexible days rather than claiming fully researched 30-day itineraries. The catalog is deliberately small enough to work offline.

Budget inputs are editable sample assumptions, not current prices or quotes. The total assumes days minus one overnight stays and uses EUR only; taxes, visas and other costs should be included by the user where applicable. OpenStreetMap links and external booking pages require internet access. This app does not check prices, generate AI responses, reserve tickets, or perform payments. No affiliate identifier is assumed.

## Repository layout

- `index.html`, `styles.css`, `app.mjs`: user interface and interaction.
- `data.mjs`: curated destination data.
- `locales/en.json`, `locales/bg.json`, `locales/de.json`: flat interface dictionaries; `i18n.mjs` loads them from the same origin. All three are precached for offline language switching.
- `planner.mjs`: pure search, itinerary, date, validation and budget functions.
- `sw.js`, `manifest.webmanifest`, `icon.png`: offline PWA shell.
- `tests/planner.test.mjs`: reproducible automated unit tests.
- `tests/browser-check.mjs`: repeatable real-browser acceptance tests for nine viewports, three languages, light/dark themes, and offline planning.
- `tests/sw.test.mjs`: simulated cache lifecycle and offline routing regression tests.
- `tests/manual-checklist.md`: browser and accessibility acceptance checklist.

## Roadmap

Next milestones: expanded content and translations; accessibility testing with actual assistive technology; richer offline mapping and user-managed destination data; optional AI integration only if it can be provided transparently and without mandatory cost; direct verified partner integrations with appropriate disclosures.

## License

MIT. See [LICENSE](LICENSE). Contributions are welcome.

## Verification and release testing

The unit suite is dependency-free (`npm test`). Automated real-browser acceptance runs in the public GitHub Actions workflow for Chromium, Firefox and WebKit. It covers nine widths (320–1440 px), Bulgarian/English/German, light/dark and offline reload/edit/import/export. Run it locally when Playwright browsers are installed:

```bash
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install --with-deps chromium firefox webkit
BROWSER=chromium npm run test:browser
BROWSER=firefox npm run test:browser
BROWSER=webkit npm run test:browser
```

Check the actual workflow outcomes before treating the browser checks as passed. Linux WebKit tests the cached shell with an unavailable origin, plus the offline/online indicator separately, because Playwright's offline emulation caused an internal error on WebKit reload. Chromium and Firefox also emulate an offline browser during navigation. Real-device Safari/iOS, screen-reader use, visual review and install UX remain manual checks; emulated viewport sizes do not substitute for physical devices. Maps, booking links and a first-ever visit without cached files require internet.
