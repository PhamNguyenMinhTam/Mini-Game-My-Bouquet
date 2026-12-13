# Module responsibilities

| Area | Responsibility |
|---|---|
| `frontend/src/app/App.jsx` | Owns cross-screen game state and composes the existing app views. |
| `frontend/src/features/questionnaire/` | Holds the five prompts, response labels, and questionnaire UI. |
| `frontend/src/features/bouquet/utils/arrangement.js` | Maps answers to flower IDs and bouquet IDs; provides default positions. |
| `frontend/src/features/customization/` | Renders existing customization choices; option definitions/defaults are in `config/customization.js`. |
| `frontend/src/features/daily-care/` | Owns the current care prompts/messages and care screen. |
| `frontend/src/graphics/` | Holds SVG/pixel-art rendering, flower sprites, and the intro cottage. |
| `frontend/src/storage/` | Creates the current save defaults, normalizes version-2 data, and reads/writes LocalStorage. |
| `frontend/src/services/letterService.js` | Calls the existing fetch-based letter endpoint and validates the expected letter ID. |
| `frontend/src/audio/` | Contains the existing Web Audio implementation and playback lifecycle. |
| `backend/src/routes/` | Registers the existing health, flower, and letter endpoints. |
| `backend/src/controllers/` | Converts requests to existing API responses and invokes validation/services. |
| `backend/src/services/` | Provides application operations over JSON repositories. |
| `backend/src/repositories/` | Loads and reads the flower and pre-generated letter JSON. |
| `backend/src/validators/` | Validates the existing five-digit letter combination. |

## Save compatibility

The storage key remains `my-bouquet-excel-v2`, and only save version `2` is accepted. Normalization preserves valid answers, unlocks, customization, flower positions, care progress, and sound preference; malformed or unsupported data falls back to defaults. No migration or expanded save schema is added.

## Letter lookup

The client computes the existing answer key and bouquet ID, requests `/api/letters/:combination`, and verifies the returned ID and text. The backend validates the route parameter and looks up the matching entry in `data/legacy/letters/letters-1.json` through `letters-5.json`. Letter content and generation behavior are unchanged.
