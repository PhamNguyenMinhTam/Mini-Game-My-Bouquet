# System architecture

## Frontend flow

```mermaid
flowchart TD
  Browser[Browser] --> Main[main.jsx]
  Main --> App[app/App.jsx]
  App --> Feature[Questionnaire, bouquet, care, customization and journal UI]
  App --> Storage[storage/gameStorage.js]
  App --> LetterService[services/letterService.js]
  LetterService --> V2API[GET questions / flowers, POST compose]
  LetterService --> LegacyAPI[GET /api/letters/:combination]
  KnowledgeBase[knowledge-base/runtime.js] --> App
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
  Repositories --> Data[Legacy flower and letter JSON]
  Services --> RuntimeKB[knowledge-base/runtime.js]
  Controllers --> Response[Existing HTTP response]
```

The legacy JSON repository retains existing letter lookup behavior. V2 composition validates ten answers and creates five deterministic paragraphs from the selected messages; it does not enumerate all possible bouquets or store player answers. Both deployables require the root-level `knowledge-base/` module in their build context.

## Deployment and shared data

Vercel uses `frontend/` and Render uses `backend/` as their project roots. Since both import a root-level shared runtime, the Vercel build must include source files outside `frontend/`, and Render's build context must include the sibling `knowledge-base/` folder. The two legacy flower JSON files remain deployment-local, byte-identical copies; a frontend test checks consistency.

## Existing data flows

- V2 questionnaire answers are ten integers from `0` through `4`, persisted in save schema 3.
- V2 bouquet IDs are direct base-five encodings across 9,765,625 possible combinations.
- The client retains the `my-bouquet-excel-v2` key and migrates version-2 saves into distinct legacy fields.
- Legacy letter combinations remain five digits from `1` through `5`; the backend looks them up in five existing JSON files.
