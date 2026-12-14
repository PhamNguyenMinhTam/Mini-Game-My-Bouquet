# STEP 03.2 — Botanical visual specifications

## Status

`knowledge-base/v2/flower-visual-specifications.json` contains 50 records (`VS001–VS050`) linked to stable flower and sprite IDs. The source-linked `graphics-production-manifest.json` is the canonical STEP 04 input; it contains structure categories, palettes, verified source claims, readiness and outstanding issues. Neither file contains final sprite art.

- Botanical identities: 48/50 verified at the recorded species, genus, hybrid or cultivar rank. F030 and F033 remain pending.
- Morphology-complete specifications: 30/50. The other 20 contain some verified information but need additional source-backed distinguishing traits before production.
- Cultural symbolism: 16 records; botanical metaphor: 1; project interpretation: 33. Symbolism is not a psychological diagnosis or severity scale.
- Vietnamese display names have not been independently checked against an authoritative Vietnamese botanical nomenclature source.
- Profile pages are listed as visual references, but embedded images were not inspected as separate image artifacts.

## Verification and design decisions

Each specification separates botanical identity, morphology, color-range evidence, and project art direction. Botanical source IDs and supported claims are recorded per flower. HEX palettes, relative head size, relative stem height and pixel-art simplification are project decisions, not scientific measurements.

`graphicsReady` is true only when the identity, distinguishing morphology and a source-supported color range are sufficiently documented. A source establishing identity alone does not verify the entire visual specification. Pending fields must not be silently promoted during STEP 04.

## Corrected variants and identities

- **F001:** `Bellis perennis`, displayed as “Cúc Bellis trắng”; the Vietnamese name “cúc họa mi” is not asserted as a verified equivalent.
- **F002:** refined to `Lavandula angustifolia`.
- **F003:** corrected to German Chamomile / `Matricaria chamomilla`.
- **F007:** corrected to Common Jasmine / `Jasminum officinale`.
- **F013:** refined to the source-documented purple-blooming `Crocus tommasinianus`, not saffron crocus.
- **F022:** refined to `Lathyrus odoratus 'Memories'`, whose source lists lavender-white petals with a plum border.
- **F036:** selected color corrected to pink petals with a red staminal column, matching the source image caption.
- **F045:** unsupported red variant corrected to `Hyacinthus orientalis 'Woodstock'`, documented as maroon/burgundy-purple.
- **F030:** `Protea cynaroides` remains pending because its species-specific profile returned HTTP 403.
- **F033:** `Paeonia` remains pending because no accessible taxon-specific profile was verified.

The visual datasets preserve all flower, question, answer and message IDs. See the release manifest for migration and test status.
