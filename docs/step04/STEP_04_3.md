# STEP 04.3 integration notes

## Gameplay notifications

`frontend/src/features/notifications/notifications.js` owns the event record format, read state, day filtering, and 60-item retention. Records live in the existing version 3 local save under `notifications.items`. Older saves start with an empty event history and derive today's tasks from their saved care progress. Historical questionnaire, bouquet, letter, and discovery events begin with the next successful bouquet composition.

Bouquet events are recorded in the same save update as the new bouquet and journal unlocks. They use an opaque bouquet instance ID and carry only display text, counts, a local date, and an optional action. The existing care cards use date-and-activity keys. Completing a card updates its existing daily entry, and either reflection answer counts as completing the associated care action. An expired pending activity drops out of the panel. Previously completed activities remain visible within the retention limit.

For STEP 05.1, map each available activity to a stable action key and emit its status with `recordNotifications` in the same save update that persists the activity. Watering, light, and pruning already have keys. Water replacement and expanded daily reflection can add their own keys when the features exist. For STEP 05.2, use a stable ID for a saved decoration activity and emit its completion only after the corresponding state changes. Add a route to `openNotificationAction` if the new activity has a dedicated screen. Notification copy should describe the activity and omit questionnaire or reflection answers.

## Flower journal

Palette filters group the named swatches in each flower's existing color description. They omit green foliage and mentions of alternate botanical forms. A flower matches every applicable named color group and also matches Đa sắc when two or more groups apply. Search and color filters only query unlocked flowers. Name sorting sorts unlocked names using Vietnamese collation and leaves undiscovered cards in their original relative order. Existing saves lack unlock timestamps, so the journal offers default order, name order, and unlocked first.

## Typography and verification

Handjet is served locally from `frontend/public/fonts` under the SIL Open Font License 1.1. The glyph test reads the font's character map and checks the required lowercase and uppercase Vietnamese letters and punctuation.

Run the standard Node tests from each package. The optional Chromium smoke test is `frontend/verification/step043.browser.mjs`. Start the local backend and Vite server before running it. It uses a fresh browser context and submits a synthetic questionnaire to the local API. Use an available `playwright-core` installation and point `CHROME_PATH` to the installed Chromium executable. An external Playwright installation can be specified with `PLAYWRIGHT_CORE_PATH` pointing to its `index.mjs`. Set `BOUQUET_SCREENSHOTS` to save screenshots.
