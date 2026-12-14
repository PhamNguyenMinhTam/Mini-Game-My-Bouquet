# STEP 03 API and storage

## API

The V2 API exposes the canonical questions and player-facing flower catalog, then accepts ten question/value records for deterministic bouquet composition:

- `GET /api/v2/questions`
- `GET /api/v2/flowers`
- `POST /api/v2/bouquets/compose`

The compose request must include `knowledgeBaseVersion: "2.2.0"` and exactly one valid answer (`0`–`4`) for each question. On success the response has 10 flower/message records, a numeric and stable string bouquet identity, 5 letter paragraphs, the single opening and closing, plus message/transition trace IDs. Personalized results use `Cache-Control: no-store`; request JSON is limited to 4 KB. See the [API contract](../api/API_CONTRACT.md) for fields and error codes. Stored saves and cached letters from `2.0.0` and `2.1.0` remain readable.

The existing `/api/letters/:combination` endpoint and all 3,125 legacy letters remain unchanged for saved legacy bouquets.

## LocalStorage migration

The existing key, `my-bouquet-excel-v2`, is retained. The save schema is now version 3 and records the V2 knowledge-base version, questionnaire answers and current index, active bouquet and letter, flower-journal IDs, ten arrangement positions, customization, care state and sound preference.

When a version-2 save is read, the old five answers, five-flower bouquet, positions, custom settings, care state, sound setting and numeric unlocked IDs are kept in explicit legacy fields. Old numeric IDs are never reinterpreted as V2 flower IDs. A fresh ten-question questionnaire starts separately. Corrupt or unsupported saves normalize to defaults without deleting the original value; the game continues to report LocalStorage write failures through its existing storage notification.

Progress is stored only in the player's browser. The backend does not receive saves or persist answers.

## Deployment build context

Frontend and backend modules import the root-level `knowledge-base/` runtime. Keep that folder available in both deploy build contexts. For Vercel, if `frontend/` is the Root Directory, enable inclusion of source files outside that directory; alternatively set the repository root as the build context and use the frontend package paths in build commands. Render keeps `rootDir: backend`; its build context must include the sibling `knowledge-base/` folder. No deployment was performed for this change.
