# ivyord Open Travel v1.0

A free, multilingual, privacy-first travel planning tool. Version 1.0 is a functional, dependency-free static web app. It is intentionally separate from the live ivyord.com website.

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

To deploy, serve this repository as static files over HTTPS. Relative asset paths support project subdirectories. Keep the service worker and its cache version synchronized when updating the app. A new deployment is not automatically provisioned by this repository.

## Data and privacy

No account, API keys, analytics, tracking scripts or server/database are required. The planner stores one trip locally in the browser; it does not transmit the trip to a server. Export a JSON backup before clearing site data or switching browsers. Exported files contain trip details and notes: share them only as intended. Third-party links open external websites with their own policies.

The catalog consists of manually curated place names, not live transport or tourism data. Sights are suggestions, not guaranteed availability, accessibility, routes, or opening hours. Place names retain their commonly used form; longer plans include flexible days rather than claiming fully researched 30-day itineraries. The catalog is deliberately small enough to work offline.

Budget inputs are editable sample assumptions, not current prices or quotes. The total assumes days minus one overnight stays and uses EUR only; taxes, visas and other costs should be included by the user where applicable. OpenStreetMap links and external booking pages require internet access. This app does not check prices, generate AI responses, reserve tickets, or perform payments. No affiliate identifier is assumed.

## Repository layout

- `index.html`, `styles.css`, `app.mjs`: user interface and interaction.
- `data.mjs`, `i18n.mjs`: curated destination data and translations.
- `planner.mjs`: pure search, itinerary, date, validation and budget functions.
- `sw.js`, `manifest.webmanifest`, `icon.png`: offline PWA shell.
- `tests/planner.test.mjs`: reproducible automated unit tests.
- `tests/manual-checklist.md`: browser and accessibility acceptance checklist.

## Roadmap

Next milestones: expanded content and translations; accessibility testing with actual assistive technology; richer offline mapping and user-managed destination data; optional AI integration only if it can be provided transparently and without mandatory cost; direct verified partner integrations with appropriate disclosures.

## License

MIT. See [LICENSE](LICENSE). Contributions are welcome.

## Verification for this delivery

Ten automated planner tests passed using Node.js 24. Static checks also passed for JavaScript syntax, unique HTML IDs, labels, translation keys, manifest, and cache resource presence. Browser-level rendering, service-worker operation, actual cross-browser layout and assistive-technology tests remain pending because the development environment did not contain a runnable browser binary. See the manual acceptance checklist.
