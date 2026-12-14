# My Bouquet pixel art

The 36 × 36 logical grid holds the flower head and its connection point. Previews extend the same grid vertically for the cut stem and leaves. The room uses one logical pixel density at every viewport. Each flower has a dark outline, one shadow, a primary petal color, a highlight and a contrasting center or throat. Stem and leaf values sit below petal highlights to keep the head legible.

The catalogue uses different visual forms for single rays, fused funnels, upright spikes, hanging bells, clustered branches, layered petals, iris falls, a calla spathe and a protea head with bracts. Related varieties share appropriate features and have distinct palettes or petal proportions. Illustrations stylize the plant to fit the room and keep unfamiliar traits visible at small sizes.

The renderer rasterizes ellipses, rotated petals, rings, line segments and outlines into a common integer grid. It packs consecutive same-color pixels into horizontal runs grouped into SVG paths. Leaves and stems in the room use a small number of geometric paths anchored to each flower.
