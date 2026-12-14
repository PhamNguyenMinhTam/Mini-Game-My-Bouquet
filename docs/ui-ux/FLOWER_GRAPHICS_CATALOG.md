# Flower graphics catalogue

The [development contact sheet](../../frontend/flower-gallery.html) is available at `/flower-gallery.html` in the Vite development server. It shows 50 entries with each ID, Vietnamese name, in-game artwork, rendering structure, resolution and evidence status. The [browser contact sheet](../testing/step04/gallery.jpg) records the rendered catalogue.

| Record | Location |
| --- | --- |
| Stable flower and sprite IDs | [Canonical flowers](../../knowledge-base/v2/flowers.json) |
| Per-flower palettes and silhouette parameters | [Sprite profiles](../../frontend/src/graphics/sprites/flowerProfiles.js) |
| Botanical references and artwork status | [Graphics production manifest](../../knowledge-base/v2/graphics-production-manifest.json) |
| Evidence history | [Botanical visual specifications](FLOWER_VISUAL_SPECIFICATIONS.md) |

The journal uses **mẫu hoa** because botanical color variants can share a species. Locked cards show a muted silhouette and keep the name, supportive message and any question association out of their detail panel.
