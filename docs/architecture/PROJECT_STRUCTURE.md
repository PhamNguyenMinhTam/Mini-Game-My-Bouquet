# Project structure

## Frontend

```text
frontend/src/
├── app/App.jsx                 # Game state and top-level screen composition
├── components/common/          # Shared buttons and headings
├── config/customization.js     # Existing customization options and defaults
├── features/
│   ├── bouquet/utils/          # V2 and legacy flower mapping, arrangement defaults
│   ├── customization/          # Existing customization choices
│   ├── daily-care/             # Daily care copy and screen
│   ├── flowers/                # V2 catalog and preserved legacy flower data
│   └── questionnaire/          # V2 questionnaire and screen
├── graphics/
│   ├── pixel-art.jsx           # SVG scene and pixel-art primitives
│   ├── scene/Cottage.jsx       # Intro scene
│   └── sprites/                # Existing 25 flower sprites
├── audio/useGameAudio.js
├── services/letterService.js
├── storage/                    # Save defaults, validation, and LocalStorage access
├── styles/index.css
├── utils/localDate.js
└── main.jsx
```

## Backend

```text
backend/
├── data/flowers.json
├── data/legacy/letters/         # Existing pre-generated letter groups
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── app.js
│   └── server.js
└── tests/
```

The directories reflect implemented responsibilities only; no empty placeholders are required. The existing Vercel configuration remains in `frontend/`, and Render continues to use `backend/` as its root.

## Versioned knowledge base

`knowledge-base/` contains the versioned runtime data, research-only metadata, validation/resolution helpers, and focused tests. Both frontend and backend import `runtime.js`; the full research dataset is assembled by `index.js` for evidence validation and tests. The V2 runtime powers the 10-question, 50-flower gameplay while the legacy 5-question/25-flower data remains available for old saves and API calls.

Research methods, source evidence, mapping, message design, and limitations are documented under `docs/research/`. STEP 03 behavior and storage compatibility are documented under `docs/step03/`.
