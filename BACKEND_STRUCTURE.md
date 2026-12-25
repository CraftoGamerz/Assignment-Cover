# Backend Structure

## Architecture

This is a static, client-side application. No server-side API, database, authentication model, or network business logic exists.

## Client settings model

- `names`, `collegeIds`, `rolls`, `registrations`, `sections`, `groups` are strings, split by comma in student order. Preserve empty positions.
- `stream`, `year`, `academicYear`, `collegeName`, `assignmentLabel`, `submissionNote`, `submittedByLabel` are shared cover metadata. Keep the legacy `academicYear` field for registration session only, expanding 2025–26 to 2025–2026.
- `leftMargin`, `fontScale`, `theme`, `accent`, `secondary`, `sortMode`: presentation settings. Store inactive semester selections as `selections` keyed by semester. Restore them when switching back.
- Subjects are ordered {id, name, code} strings. Assignments are a nonempty subset of [1,2]. Semester is 1–8, columns 1/2/4 and colors six-digit hex. Uploaded catalogs are keyed by semester.
- Numeric settings use percentages for fontScale (80–120), titleScale (70–135), logoScale (65–125) and artScale (50–115). Store leftMargin, rightMargin, topMargin, bottomMargin in mm (8–120) and rowGap in mm (0–12). Respect opposing margins and preserve historic defaults. Store lengthUnit as mm, cm, in, pt, pc or px.
- Parse +, −, ×, ÷, parentheses, decimal values, unary signs and explicit mixed lengths. Use 25.4 mm, 72 pt, 6 pc or 96 px per inch. Bare numbers use the field unit. Reject invalid operations, incompatible units, nonfinite results and out-of-range values. Student identifiers and codes remain text.
- Read public/timetables/semester-N.json via static GET. Use subjects[].label, code, id and ignore schedule and metadata for form values. A local upload overrides only that semester. Save ordinary settings under the existing key and export a versioned JSON copy.
- Private file v1 holds base64 salt, iv and ciphertext. Use PBKDF2-SHA256 with 600000 iterations and AES-256-GCM. Map shortcuts to student field overrides only in memory. Never put private values in URLs, exports, logs or browser storage. Printed pages include the selected data.

## Validation and logic

- Lists are trimmed and split by commas/newlines.
- A lone metadata value applies to all names; ordered values apply by index.
- User data is local to the browser; no request payloads or external storage are used.
- Exclude profile files, password files and downloaded preferences from version control.
- The only publishable profile file is `public/profiles.enc.json` with exactly version, salt, iv and ciphertext. Load with a same-origin GET when private mode opens. No plaintext student data, passwords or keys go into the repository or network requests.
- On explicit consent after authenticated decryption, save a non-extractable AES-GCM CryptoKey in IndexedDB under a project-specific database. All pages on the same origin share browser storage. Anyone using a remembered browser profile can open the drafts. Forget removes the stored key and ends the current session. The local upload fallback never stores its key.
- Shortcut keys resolve to normalized aliases only. No credential, keyword buffer or decrypted entry is persisted. Switching profiles overrides the student fields of a temporary copy. Keep the same draft and unlock state after cancelling the dialog.
- Derive the theme ID type, picker and saved preference validation from a single registry. Each design supplies a stable ID, label, typography, layout and optional line motif.
- Store artWeight as a numeric millimetre value from 0.18 to 0.55, default 0.32 for earlier drafts. Treat it as the nominal outline width. Use proportional strokes for fine rules and filled ornaments.
