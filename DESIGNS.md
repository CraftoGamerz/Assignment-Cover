# Adding a cover design

1. In `app/model.ts`, copy a record in `designs`. Use a new, permanent lowercase ID and a short label. Saved drafts use the ID. The picker and settings validation read the registry directly.
2. Choose a layout (side, center, crest or index), typography (sans, serif, italic or mono), details (paired, lined or columns) and a motif. Reusing a motif requires no artwork changes.
3. For a new motif, extend the motif union in DesignSpec and add a matching SVG group in `app/artwork.tsx`. Use the 100 × 100 view box with no fill and currentColor strokes. The same artwork appears on paper and in the thumbnail.
4. Optional rules in `app/covers.css` should target `.sheet.yourid` and use container units. Leave space for both logos, the registration session and the bottom watermark.
5. Run `node --test tests/model.test.mjs` and `npm run build:github`. Check the picker, saved selections, long titles, both assignment numbers and A4 print at 120% with backgrounds disabled.
