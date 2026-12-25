# Application Flow

## Screens

1. **Generator workspace** — left editor for student, subject, design, and output settings; right A4 live previews.
2. **Print dialog** — browser-native print/save-as-PDF output for all generated pages.

## Main paths

1. Visitor opens the GitHub Pages URL.
2. Defaults and saved browser settings load.
3. Visitor edits fields; changes autosave locally.
4. Covers regenerate for every student × subject × assignment combination.
5. Visitor selects Export PDF / Print to save A4 pages.

## States and edge cases

- Empty subject: show the empty-preview prompt.
- One metadata value with many names: reuse the single value for each name.
- Multiple metadata values: match values by comma-list order.
- Missing personal metadata: render an em dash on the cover; do not seed private data.
- The public editor needs no sign-in. Subjects, Students and Design share one preview. Choose one, two or four columns. Mobile users switch between editing and preview.
- Subjects opens the saved semester. Show loading, empty, invalid upload and fetch failure states with manual entry available. Check or search courses, enter comma lists, edit the selected rows or clear them.
- Switching semesters remembers the previous subject list and suggests the corresponding year.
- Students includes Registration session. Display it in parentheses after a registration number, preserving the same session across semesters. A missing number renders a dash alone.
- Type a keyword outside editable controls, use Alt+C/M/A, or enter a keyword in subject search or Names and press Enter. A locked session opens the unlock dialog with the shortcut filled. The dialog also offers three shortcut buttons for touch. A valid unlocked shortcut switches to Students. Escape cancels without saving. Ignore unrelated input fields, repeats, composition and other modifier combinations.
- Design shows a scrollable collection of print layouts with miniatures, a selected state and shared palette controls. Choosing a design updates all covers.
- The picker displays the same sourced artwork as the covers. Design → Size & spacing includes artwork line weight and size. Changes update the previews and PDF.
- In Design, edit a number or equation and press Enter or leave the field to apply. Escape cancels. Sliders and individual resets stay synchronized. Show invalid expressions or incompatible dimensions inline without replacing the last valid value. Provide unit selection on lengths, examples and an automatic fit notice for unusually large margins.
- Private mode fetches the encrypted bundle when a keyword, Alt shortcut or lock button requests it. With a remembered key, a shortcut directly opens the private draft. Otherwise enter the password and optionally choose Remember this browser. Permit local file fallback. Handle fetch failures, blocked storage, wrong passwords and outdated keys without overwriting ordinary settings.
- Exit private restores the saved draft. The lock dialog offers Forget this browser to remove the remembered key and exit private mode. Other open tabs must be closed to end existing sessions. A private copy can still open in a new tab.
- Settings transfer includes ordinary draft data and local timetable overrides. Validate before replacing, report storage failures and exclude temporary profiles. No server auth or cloud sync.
- GitHub Pages unavailable for the selected repository visibility: the repository owner must enable Pages eligibility or change the repository visibility.
