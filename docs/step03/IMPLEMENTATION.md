# STEP 03 implementation

## Questionnaire and bouquet identity

The runtime questionnaire contains ten canonical questions in `Q01`–`Q10` order. Each answer is an integer from `0` to `4`, including zero as a valid response. Every question/value pair resolves to one stable flower ID from `F001`–`F050` and one message ID from `M001`–`M050`; a completed bouquet always has ten flowers.

For answers `a0 ... a9`, the numeric ID is the base-five encoding plus one:

```text
id = 1 + (((a0 * 5 + a1) * 5 + a2) ... * 5 + a9)
```

The identifier range is `1`–`5^10` (`9,765,625`). The ten-character `combinationKey` is the answer vector rendered as base-five digits (`0000000000` through `4444444444`); `bouquetKey` prefixes it with the knowledge-base major version, such as `v2-0123401234`. IDs are calculated directly; the implementation never enumerates the combination space.

## Deterministic letter composition

The backend validates the complete answer vector against the active knowledge-base version, resolves flowers and messages in canonical question order, then groups the ten messages into five ordered narrative paragraphs. Each paragraph contains one deterministic transition and the source messages assigned to that narrative group. Transition selection hashes `combinationKey:groupId:compositionVersion`; it uses no random source or language model. The opening and closing are added exactly once by the composer. The response includes selected message IDs and transition IDs for traceability.

For `N` answers, `G` narrative groups and `T` transition templates, composition costs `O(N log N + G(N + T))` time and `O(N + G + T)` auxiliary space. Current values are fixed at `N=10` and `G=5`; no operation scales with the 9,765,625 possible bouquets.

## Runtime/research data separation

Player-facing question, flower, message and narrative-group records contain only gameplay fields. Research references, mapping rationales, evidence IDs, wording annotations and content metadata are stored in `knowledge-base/v2/research-metadata.json`, alongside the existing source/evidence records. `knowledge-base/index.js` combines those records for research validation and tests; `knowledge-base/runtime.js` loads only the compact gameplay records. This prevents research-only fields from entering the frontend production bundle.

## Product boundary

The questionnaire is a self-reflection game, not a screening or diagnostic instrument. It has no total score, thresholds, clinical labels or inferred player profile. Flower illustrations for the new V2 catalog remain temporary generic art; legacy sprites are preserved for old bouquets.
