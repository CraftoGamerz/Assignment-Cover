# Frontend Guidelines

## Design direction

- Premium, quiet, print-first editorial layout.
- Use restrained color, fine rules, whitespace, and type hierarchy instead of ornamental graphics.
- Use a single, restrained ink tone for each sourced motif. Keep native SVG proportions. Default to 0.32 mm for outline strokes at A4 and preserve the original tapered edges on dividers. Keep the two institutional logos unchanged. Check the design picker and grayscale print at small and large artwork sizes.
- Keep the five original design IDs and add five new designs. Use white paper, fine strokes, no filled panels and readable dark text. Differentiate title alignment, type, rules, ornaments and student layouts. Keep important content inside print margins. Use the same artwork in the design picker.
- Display keyboard alternatives in the private dialog. Keep text fields editable without triggering shortcuts mid-word.
- Show password entry only when needed, an explicit opt-in for device trust with a shared-browser warning and a way to forget trusted access. Keep file upload available as a fallback.
- In Minimal, set the assignment number within the open center of the laurel. Leave it beside the label on all other layouts. Match the secondary color to the fine separating rules.

## Color and type

- Base ink #192038, muted #606981, paper white and blue controls #4649ce. Use 8px spacing, a fixed-width editor, and a fluid dotted preview surface. Below 800px switch panes with a visible toggle.
- Two user-selectable colors use `--a` and `--b`. Darken pale accents for readable headings. Keep the line artwork clear of long titles and allow wrapping after slashes.
- Geist is the primary font.
- Master font size scales all cover typography while preserving hierarchy.

## Layout

- A4 portrait, 210 × 297 mm.
- Default left binding margin is 25.4 mm (1 inch). Support 8–120 mm per side with room for at least 70 × 145 mm of content. Scale type and artwork to fit narrower or shorter printable areas. Show units and an accessible reset on each control.
- Pair the college and university marks above a bold subject and assignment composition. Use precise line art, an academic context strip and a legible student table. Scale type and margins with preview width. Offer palettes, native color pickers and hex editing for two colors.
- Use labelled checkboxes, keyboard search, visible focus and inline error states. Fit each A4 sheet separately for print.

## Components and states

- Editor fields must have visible labels and concise helper text.
- Range inputs need accessible labels and clear value outputs.
- Use visible focus styles and semantic buttons.
- Missing values render as an em dash.
- Pair the registration number with a smaller parenthesized session. The course strip contains paper code, year and semester.
