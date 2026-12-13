# API contract

All endpoints are GET requests. CORS continues to allow requests without an `Origin` header and configured origins from `FRONTEND_ORIGINS`.

| Endpoint | Success response | Errors |
|---|---|---|
| `GET /` | `{ "message": "Hello World", "project": "Game: My Bouquet", "api": "/api/hello" }` | — |
| `GET /api/hello` | `{ "message": "Hello World" }` | — |
| `GET /api/health` | `{ "status": "ok" }` | — |
| `GET /api/flowers` | Existing array of 25 flower objects | — |
| `GET /api/letters/:combination` | Existing letter JSON object; `Cache-Control: private, max-age=3600` | `400` and `{ "error": "Combination must contain exactly five digits from 1 to 5." }` unless the path has exactly five digits, each `1`–`5` |
| Unknown path | — | `404` and `{ "error": "Endpoint not found" }` |

The letter data remains the pre-generated 3,125 combinations. No endpoints, request fields, response fields, or dynamic composition behavior were added.
