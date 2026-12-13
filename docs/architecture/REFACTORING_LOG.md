# Refactoring log

## STEP 01 decisions

- Moved the browser entry point to `frontend/src/main.jsx` and the app composition to `frontend/src/app/App.jsx`.
- Split questionnaire, daily-care, customization, bouquet mapping, save normalization, date handling, letter API access, graphics, and audio into focused modules.
- Kept deployment-local flower data because Vercel and Render use separate project roots. Added a consistency regression check instead of a cross-root import.
- Moved the existing five letter files to `backend/data/legacy/letters/`. Content and lookup keys were not regenerated or edited.
- Restructured the backend into routes, controllers, services, repositories, validators, configuration, and middleware while keeping `createApp` and the existing endpoints.
- Kept React, Vite, JavaScript, Express, JSON, Web Audio, and the existing deployment configuration.

## Existing technical debt retained

- `App.jsx` still owns the global screen state and some screen markup; further feature extraction can proceed without changing the interaction flow.
- Flower definitions remain duplicated across deployment roots by design; the test suite guards byte-level consistency.
- Legacy letter content remains a large pre-generated JSON dataset and loads into memory on backend startup.
- The existing deployment process still requires a valid `VITE_API_URL` for production builds.

This step does not implement gameplay expansion, dynamic letter composition, database storage, or visual redesign.
