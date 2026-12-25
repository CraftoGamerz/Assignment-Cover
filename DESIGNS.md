# Adding a cover design

1. In `app/model.ts`, copy a record in `designs`. Use a new, permanent lowercase ID and a short label. Saved drafts use the ID. The picker and settings validation read the registry directly.
2. Choose a layout (side, center, crest or index), typography (sans, serif, italic or mono), details (paired, lined or columns) and a motif. Reusing a motif requires no artwork changes.
3. For a new motif, choose a licensed SVG and record the source and license in `public/artwork-notices.txt`. Extend the motif union in DesignSpec. Add the reviewed outline paths to `app/artwork.tsx` in a 24 × 24 coordinate system. Preserve the original view box for other formats, as shown by the two divider assets. Only use trusted path data. Preview and print share one component.
4. Optional rules in `app/covers.css` should target `.sheet.yourid` and use container units. Leave space for both logos, the registration session and the bottom watermark.
5. Run `node --test tests/*.test.mjs` and `npm run build:github`. Check thumbnail and A4 proportions, line weight, saved selections, long titles and both assignment numbers at 120% with backgrounds disabled.
