# Regression test report

## Automated results

| Suite/check | Result |
|---|---:|
| Frontend (`npm test`) | 31 passed, 0 failed |
| Backend (`npm test`) | 4 passed, 0 failed |
| Knowledge base (`npm test`) | 9 passed, 0 failed |
| Frontend production build | `npm run build` passed with the public Render origin. Missing and malformed API origins failed as expected. |
| Production bundle | JavaScript 376.55 kB (121.37 kB gzip), CSS 90.39 kB (20.40 kB gzip). The legacy reflection bank and research-only fields checked were absent. |
| Letter-composer benchmark | Median 68.89 ms per 1,000 compositions across five runs. See [benchmark](../step03/BENCHMARK.md). |

The frontend suite covers ten questions, five response levels including zero, 50 stable flowers, base-five IDs, ten-flower resolution, legacy data compatibility, version-2 save migration and version-3 validation. It also checks that identical saves only trigger one storage write and that legacy daily reflections accept the original values. The backend suite covers legacy endpoints plus V2 data, request validation, CORS, size limits, deterministic five-paragraph letters, trace IDs and non-cacheable personalized responses. Knowledge-base tests validate the research dataset and the 50 question/answer mappings.

## Browser integration check

On the local development app, completed all ten questions with answer `0`, navigated back from question 2, changed the first answer and restored it to `0`, then submitted the questionnaire. The result was bouquet ID `1` / key `v2-0000000000`, with 10 flowers and `Sổ hoa 10/50`. Customized the vase and room, opened the generated letter, and verified five paragraph blocks with the opening and closing appearing once each. After reload, the saved bouquet remained available and the letter could be opened again. At a 390 px viewport, the header, interaction panel and letter card stayed within the viewport width.

STEP 06 reran the [Chrome smoke script](../../frontend/verification/step043.browser.mjs) against a local production build with Express on a separate origin. It covered a failed compose request and successful retry, the first-vase gate, ten questions with five response levels, decoration and fixed room colors in both themes, notification closing, journal search, all eight care paths, Vietnamese thought bubbles, save restoration and reset. Layout and dialog checks ran at widths of 320, 390, 600, 768, 900 and 1440 px. The script reported no uncaught page errors. Rendered captures were reviewed for watering, pruning, night lighting and mobile room decoration.

The existing public Vercel page returned HTTP 200. Its configured Render API returned HTTP 200 for health, HTTP 204 for the allowed CORS preflight, and HTTP 200 for a synthetic composition with ten flowers, five paragraphs and `Cache-Control: no-store`. These checks describe the live version at the time of testing. STEP 06 was built locally and has yet to be deployed. Browser coverage used Chromium and emulated viewports.
