# STEP 04 — Botanical visual specifications

## Status

`knowledge-base/v2/flower-visual-specifications.json` contains 50 records (`VS001–VS050`) linked to stable flower and sprite IDs. The graphics production manifest links each record to its implemented sprite and classifies the evidence separately from the artwork.

- Botanical identities verified at the recorded rank, 50/50.
- Source-supported visual specifications, 50/50 at the scope required for sprite production. Individual palettes, scales and simplified anatomy are art direction.
- Cultural symbolism: 16 records; botanical metaphor: 1; project interpretation: 33. Symbolism is not a psychological diagnosis or severity scale.
- Vietnamese display names have not been independently checked against an authoritative Vietnamese botanical nomenclature source.
- Profile pages are listed as visual references, but embedded images were not inspected as separate image artifacts.

## Verification and design decisions

Each specification separates botanical identity, morphology, color-range evidence, and project art direction. Botanical source IDs and supported claims are recorded per flower. HEX palettes, relative head size, relative stem height and pixel-art simplification are project decisions, not scientific measurements.

`graphicsReady` describes source support for identity, distinguishing morphology and color range. All 50 records have playable sprites. The source registry retains B44's earlier access result and separately records the RHS evidence used for F030.

## Corrected variants and identities

- **F001:** `Bellis perennis`, displayed as “Cúc Bellis trắng”; the Vietnamese name “cúc họa mi” is not asserted as a verified equivalent.
- **F002** uses three stylized cut stalks with dense, purple spikes and narrow leaves. [Royal Horticultural Society](https://www.rhs.org.uk/plants/91398/lavandula-angustifolia/details)
- **F003:** corrected to German Chamomile / `Matricaria chamomilla`.
- **F007:** corrected to Common Jasmine / `Jasminum officinale`.
- **F013:** refined to the source-documented purple-blooming `Crocus tommasinianus`, not saffron crocus.
- **F022:** refined to `Lathyrus odoratus 'Memories'`, whose source lists lavender-white petals with a plum border.
- **F036:** selected color corrected to pink petals with a red staminal column, matching the source image caption.
- **F045:** unsupported red variant corrected to `Hyacinthus orientalis 'Woodstock'`, documented as maroon/burgundy-purple.
- **F030** uses a wide terminal head with pink bracts. The pale central cluster and its pixel proportions are art direction. [Royal Horticultural Society](https://www.rhs.org.uk/plants/13930/protea-cynaroides/details)
- **F033** represents a double pink herbaceous peony at genus level. The layered bloom draws on documented pink double forms. [NC State Extension](https://plants.ces.ncsu.edu/plants/paeonia-herbaceous-types/)
- **F041** uses a pale yellow bloom with a deeper yellow center and a distinct stalk. [Royal Horticultural Society](https://www.rhs.org.uk/plants/13904/primula-vulgaris-subsp-vulgaris-pr-prim/details) [Wildflowers of Ireland](https://www.wildflowersofireland.net/plants/primrose/)

The visual datasets preserve all flower, question, answer and message IDs. See the release manifest for migration and test status.
