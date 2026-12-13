# System architecture

## Frontend flow

```mermaid
flowchart TD
  Browser[Browser] --> Main[main.jsx]
  Main --> App[app/App.jsx]
  App --> Feature[Questionnaire, bouquet, care, customization and journal UI]
  App --> Storage[storage/gameStorage.js]
  App --> LetterService[services/letterService.js]
  LetterService --> API[GET /api/letters/:combination]
  App --> Graphics[graphics and scene modules]
  App --> Audio[audio/useGameAudio.js]
```

`App.jsx` coordinates the existing screen state and composes feature screens. Feature UI and static data are kept separate from graphics, storage, audio, and network operations.

## Backend flow

```mermaid
flowchart LR
  Request[HTTP request] --> Routes[Routes]
  Routes --> Controllers[Controllers]
  Controllers --> Validators[Request validators]
  Controllers --> Services[Services]
  Services --> Repositories[JSON repositories]
  Repositories --> Data[Flowers and legacy letter JSON]
  Controllers --> Response[Existing HTTP response]
```

The JSON repositories load existing flower and letter data at module initialization, matching the prior in-memory lookup behavior. No database or dynamic letter generation is introduced.

## Deployment and shared data

Vercel builds from the `frontend/` project root and Render builds from `backend/`. A root-level shared import is therefore not safe for production. The two flower JSON files remain deployment-local, byte-identical copies; a frontend test checks consistency. This avoids changing the project-root or build-context settings.

## Existing data flows

- Questionnaire answers remain five integers from `0` through `4`.
- Bouquet IDs remain the existing base-five mapping.
- The client retains the `my-bouquet-excel-v2` LocalStorage key and version-2 format.
- Letter combinations remain five digits from `1` through `5`; the backend looks them up in five legacy JSON files.
