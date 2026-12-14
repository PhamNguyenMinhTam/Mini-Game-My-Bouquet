# Regression test report

## Automated results

| Suite/check | Result |
|---|---:|
| Frontend (`npm test`) | 9 passed, 0 failed |
| Backend (`npm test`) | 4 passed, 0 failed |
| Knowledge base (`npm test`) | 7 passed, 0 failed |
| Frontend production build | Passed with `VITE_API_URL=https://api.example.com` for build-time URL validation |
| Production-bundle research-data check | Passed: research-only metadata/source fields absent |
| Letter-composer benchmark | 100, 1,000 and 10,000 compositions completed; see [benchmark](../step03/BENCHMARK.md) |

The frontend suite covers ten questions, five response levels including zero, 50 stable flowers, base-five IDs, ten-flower resolution, legacy data compatibility, version-2 save migration and version-3 validation. The backend suite covers legacy endpoints plus V2 data, request validation, CORS, size limits, deterministic five-paragraph letters and trace IDs. Knowledge-base tests validate the complete research dataset while asserting that runtime records omit research-only metadata.

## Browser integration check

On the local development app, completed all ten questions with answer `0`, navigated back from question 2, changed the first answer and restored it to `0`, then submitted the questionnaire. The result was bouquet ID `1` / key `v2-0000000000`, with 10 flowers and `Sổ hoa 10/50`. Customized the vase and room, opened the generated letter, and verified five paragraph blocks with the opening and closing appearing once each. After reload, the saved bouquet remained available and the letter could be opened again. At a 390 px viewport, the header, interaction panel and letter card stayed within the viewport width.

The production build was performed locally only; no deploy was run. This was a browser integration check, not a human usability study or production-device matrix.
