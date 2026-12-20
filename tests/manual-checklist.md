# Browser acceptance checklist

Serve the app over localhost or HTTPS. The automated test covers emulated dimensions and offline planning in Chromium, Firefox and WebKit; see actual Actions results. Complete the remaining manual checks on physical devices, including Safari on iOS, Android, and assistive technology.

- [ ] Visit first time: default Varna, three days, an editable illustrative EUR budget, Bulgarian UI.
- [ ] Search Paris, select it; region filtering and no-results states work.
- [ ] Switch all three languages; city/country and UI labels update.
- [ ] Test widths 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 px, all three languages; no horizontal overflow or clipped fields.
- [ ] Choose 1, 7, 14 and 30 days, alter start date, enter notes and mark a day complete.
- [ ] Change people and budget, check math and 1-day zero overnight cost.
- [ ] Tick checklist items; reload, verify all local data persists.
- [ ] Export JSON; reset; import; confirm equivalent trip and notes. Try malformed JSON and an oversized file.
- [ ] Try system, light and dark themes; inspect contrast and keyboard focus.
- [ ] Wait for the offline-ready message, go offline and reload; all planning features work. Maps, external booking links and a first-ever visit require internet. Test restoring connectivity.
- [ ] Print a long itinerary including multiline notes; inspect page breaks.
- [ ] Navigate all controls with keyboard and a screen reader. Verify labels, focus, announcements and reading order.
