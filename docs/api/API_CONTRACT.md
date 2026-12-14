# API contract

CORS allows requests without an `Origin` header and configured origins from `FRONTEND_ORIGINS`.

## Existing and legacy endpoints

| Endpoint | Success response | Errors |
|---|---|---|
| `GET /` | `{ "message": "Hello World", "project": "Game: My Bouquet", "api": "/api/hello" }` | — |
| `GET /api/hello` | `{ "message": "Hello World" }` | — |
| `GET /api/health` | `{ "status": "ok" }` | — |
| `GET /api/flowers` | Existing array of 25 legacy flower objects | — |
| `GET /api/letters/:combination` | Existing letter object; `Cache-Control: private, max-age=3600` | `400` unless the path has exactly five digits, each `1`–`5` |

Legacy letter data remains the pre-generated 3,125 combinations and retains its identifier format.

## V2 endpoints

| Endpoint | Success response | Cache |
|---|---|---|
| `GET /api/v2/questions` | `{ knowledgeBaseVersion, referencePeriodDays, responseScale, questions }`; 10 ordered questions and five response levels | `public, max-age=300` |
| `GET /api/v2/flowers` | 50 player-facing flower records with stable ID, names, colors, theme, and sprite ID | `public, max-age=300` |
| `POST /api/v2/bouquets/compose` | Bouquet identity, 10 selected flowers/message IDs, five letter paragraphs, opening/closing, and trace IDs | `no-store` |

Compose request:

```json
{
  "knowledgeBaseVersion": "2.2.0",
  "answers": [
    {"questionId": "Q01", "value": 0},
    {"questionId": "Q02", "value": 0},
    {"questionId": "Q03", "value": 0},
    {"questionId": "Q04", "value": 0},
    {"questionId": "Q05", "value": 0},
    {"questionId": "Q06", "value": 0},
    {"questionId": "Q07", "value": 0},
    {"questionId": "Q08", "value": 0},
    {"questionId": "Q09", "value": 0},
    {"questionId": "Q10", "value": 0}
  ]
}
```

`answers` must contain exactly one `{ questionId, value }` record for each canonical question `Q01`–`Q10`. Values are integers `0`–`4`; record order is normalized by question ID. Extra request fields, duplicate or unknown question IDs, missing answers, invalid values, and unsupported versions are rejected.

The composition response includes `bouquetId` (1–9,765,625), a ten-digit base-five `combinationKey`, `bouquetKey` (`v2-<combinationKey>`), knowledge-base/composition versions, 10 selected flower/message records, and a letter containing exactly five paragraphs. Research rationales and evidence records are not returned.

| Status | Error code | Meaning |
|---|---|---|
| `400` | `INVALID_REQUEST_BODY`, `INVALID_ANSWERS`, `INVALID_ANSWER_RECORD`, `INVALID_QUESTION_ID`, `DUPLICATE_QUESTION_ID`, `INVALID_ANSWER_VALUE`, `INCOMPLETE_ANSWERS`, `INVALID_JSON` | Invalid or incomplete input |
| `409` | `UNSUPPORTED_KNOWLEDGE_BASE_VERSION` | Client knowledge-base version is unsupported |
| `413` | `REQUEST_TOO_LARGE` | JSON request exceeds 4 KB |
| `500` | `INTERNAL_SERVER_ERROR` | Unexpected server error |

The API is stateless: it does not persist answers or player saves. Personalized compose results are not cacheable. Stored saves and cached letters from knowledge-base versions `2.0.0` and `2.1.0` remain readable; new compose requests must use `2.2.0`.
