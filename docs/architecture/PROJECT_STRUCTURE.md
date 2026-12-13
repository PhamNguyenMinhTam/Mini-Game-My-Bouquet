# Project structure

## Frontend

```text
frontend/src/
├── app/App.jsx                 # Game state and top-level screen composition
├── components/common/          # Shared buttons and headings
├── config/customization.js     # Existing customization options and defaults
├── features/
│   ├── bouquet/utils/          # Flower mapping and arrangement defaults
│   ├── customization/          # Existing customization choices
│   ├── daily-care/             # Daily care copy and screen
│   ├── flowers/                # Deployment-local canonical-for-frontend flower data
│   └── questionnaire/          # Existing five questions and questionnaire screen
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

Future research, algorithm, database, UI/UX, and deployment documentation can be added under `docs/research/`, `docs/algorithms/`, `docs/database/`, `docs/ui-ux/`, and `docs/deployment/` when those topics have verified project content. Those directories and speculative documents are intentionally not created in this step.
