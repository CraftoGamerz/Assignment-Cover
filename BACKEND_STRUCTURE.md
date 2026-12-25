# Backend Structure

## Architecture

This is a static, client-side application. No server-side API, database, authentication model, or network business logic exists.

## Client settings model

- `names`, `collegeIds`, `rolls`, `registrations`, `sections`, `groups` are strings, split by comma in student order. Preserve empty positions.
- `stream`, `year`, `academicYear`, `collegeName`, `assignmentLabel`, `submissionNote`, `submittedByLabel`: shared cover metadata.
- `leftMargin`, `fontScale`, `theme`, `accent`, `secondary`, `sortMode`: presentation settings. Store inactive semester selections as `selections` keyed by semester. Restore them when switching back.
- Subjects are ordered {id, name, code} strings. Assignments are a nonempty subset of [1,2]. Semester is 1–8, columns 1/2/4, colors six-digit hex, fontScale 80–120 and leftMargin 12–40 mm. Uploaded catalogs are keyed by semester.
- Read public/timetables/semester-N.json via static GET. Use subjects[].label, code, id and ignore schedule and metadata for form values. A local upload overrides only that semester. Save ordinary settings under the existing key and export a versioned JSON copy.
- Private file v1 holds base64 salt, iv and ciphertext. Use PBKDF2-SHA256 with 600000 iterations and AES-256-GCM. Map shortcuts to student field overrides only in memory. Never put private values in URLs, exports, logs or browser storage. Printed pages include the selected data.

## Validation and logic

- Lists are trimmed and split by commas/newlines.
- A lone metadata value applies to all names; ordered values apply by index.
- User data is local to the browser; no request payloads or external storage are used.
- Exclude profile files, password files and downloaded preferences from version control.
