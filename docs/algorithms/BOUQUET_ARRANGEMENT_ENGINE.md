# Bouquet arrangement engine

The room uses a 320 × 210 logical SVG scene. The arrangement sorts sprites using the preferred visual layer and head geometry, places them in 3 back, 4 middle and 3 front slots, mirrors the row order and adds small seeded offsets. It keeps the original flower order in storage. Each rendered flower has a stable ID made from the bouquet key and canonical flower ID.

Default placement uses the painted head bounds and render scale. The engine scores an overlap when it exceeds 22% of the smaller bounding box, then tries six nearby positions. It runs at most two passes and accepts only a lower local overlap score. Manual moves are clamped to the bouquet region. Players can intentionally overlap heads and select covered flowers from the tray.

Stem roots are sorted from left to right and distributed inside the selected vase's opening with an inset on both sides. Shape metadata carries opening width and lip height. The enlarged vase body covers stem ends and aligns its base to the table. Changing vase shape recomputes insertion points while preserving valid head coordinates.

The default algorithm sorts in O(n log n) time and does O(n²) overlap work with bounded candidates and passes. It uses O(n) extra space. A saved arrangement with valid layer metadata skips default placement. Rendering sorts root and depth order in O(n log n). The drag preview updates at most once per animation frame. LocalStorage receives the committed coordinates after release.
