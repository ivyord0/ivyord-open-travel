# Contributing to ivyord Open Travel

Thank you for helping make travel planning more accessible and useful. You do not need to be a developer to contribute.

**Try the free demo:** https://ivyord0.github.io/ivyord-open-travel/

## Ways to help
- Test the planner on a physical Android or iOS device and share results using the device-test issue template.
- Check translations in Bulgarian, English and German in `locales/bg.json`, `locales/en.json`, and `locales/de.json`; suggest corrections with the original and proposed text. Keep the existing keys and use plain string values. No API key or external translation service is required.
- Report accessibility, keyboard, layout and offline problems with reproducible steps.
- Suggest new destinations or corrections to the curated attraction catalog. Distinguish editorial suggestions from facts that need a current, reliable source.

Before opening an issue, search existing issues. Use the appropriate template. Ordinary bug reports are public: do not attach exported trips, personal travel dates, account information or screenshots containing personal information. For security concerns, see [SECURITY.md](SECURITY.md).

## Development
Fork the repository and create a descriptive branch. Node.js 18+ and Python 3 are sufficient for the basic tests and local server.

```bash
npm test
npm start
```

Open http://localhost:8080/. No paid service or API key is required. See [README.md](README.md) for the optional browser-test setup.

Keep changes focused. Before sending a pull request:
- Add regression tests for changed logic.
- Test the affected languages and responsive layout, using the [manual checklist](tests/manual-checklist.md).
- Preserve local-only trip storage, explicit external links and the offline-first design; avoid unnecessary tracking, network calls and dependencies.
- For changed shell assets, update the service worker cache version consistently and test both fresh and returning visits.
- Explain any untested environments and limitations. Emulated widths are not physical-device evidence.

Only submit material you have the right to contribute under this project's [MIT license](LICENSE). Please keep discussions constructive and respectful; see our [community guidelines](CODE_OF_CONDUCT.md).

Contributions are reviewed as time permits. There is no requirement to buy a product or pay a fee to participate.
