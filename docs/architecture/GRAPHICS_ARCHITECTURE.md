# Graphics architecture

```mermaid
flowchart LR
  KB["Canonical flower IDs"] --> Profiles["Art profiles and pixel registry"]
  Profiles --> Art["Cached SVG path groups"]
  Art --> Preview["Reveal, journal and gallery"]
  Art --> Layout["Scene placements"]
  Save["Logical positions and vase choice"] --> Layout
  Layout --> Room["Stems, layered heads and vase"]
  Room --> Drag["Pointer and keyboard input"]
  Drag --> Save
```

The registry's cache is lazy and bounded at 50 canonical IDs. A head draws one path per used color. Its stationary path elements are shared across placement updates. The existing scene module still owns the room, furniture, legacy sprites, vase styles and care effects. The bouquet renderer owns V2 placement and gestures.

The `activeBouquet` save carries the version of the arrangement, canonical flower order and positions with layer values. The existing vase choice lives in room customization. Older V3 positions receive deterministic layers and clamp to the new sprite bounds. Legacy bouquets use their existing sprites and collection entries. The API, combination identity and cached letter format retain their existing versions.

Journal evidence loads when a player opens the optional details section. It reads a local curated summary of the visual records and verified source URLs. The full research registry and development contact sheet sit outside the production entry bundle.
