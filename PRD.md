# Product Requirements Document

## Purpose

JIS Assignment Cover Studio creates polished, print-ready A4 assignment front pages for JIS College of Engineering.

## Core features

- Generate covers from comma-separated student lists, subjects, and assignment numbers.
- Support Section, Group number, institution metadata, adjustable left margin, master font size, themes, and accent colors.
- Keep settings in browser storage and export one or more covers through print-to-PDF.
- Avoid seeding personal identifiers such as college IDs and roll numbers.
- Publish the static application through GitHub Pages.

## Current request

- Search and check subjects by semester, including local timetable uploads, comma input and manual subjects.
- Offer registration numbers and three case-insensitive shortcuts in isolated temporary drafts. Publish only the encrypted profile bundle. Keep its password and plaintext outside the repository.
- Show the registration session after each supplied registration number, defaulting to 2025–2026. Omit a separate session label on the cover.
- Save preferences per browser and transfer them by file. No cloud synchronization.
- Offer ten extensible, low-ink A4 designs with paired logos, readable type, multiple previews and two editable colors.
- Replace the handmade cover drawings with licensed SVGs. Keep line weights consistent on A4, allow fine adjustment and retain existing saved layout IDs.
- Support workspace keywords and Alt+C, Alt+M, Alt+A. Load encrypted profiles automatically when requested. Offer optional browser trust after successful password verification. Switching profiles preserves ordinary preferences.
- Allow typed arithmetic and unit conversion alongside sliders for all four margins, master and title font scaling, student row spacing, logo sizing and artwork sizing. Retain values in draft settings. Protect the printable area at extreme margins.

## Constraints

- Preserve the existing app behavior and user-owned settings.
- Keep the repository URL and generated metadata aligned with the active GitHub Pages account.
- GitHub Pages requires a repository/account plan that permits Pages for the repository visibility selected by the owner.
- Keep existing source history. Only the generated Pages branch is replaced by the deployment script.

## Success criteria

- Eight semester files load. Semester 3 uses the supplied timetable. Selected subjects and codes generate one page per combination.
- Temporary sessions leave saved drafts intact. Public source and exported website assets contain no embedded private identifiers.
- All themes fit standard student details and timetable titles at the supported print sizes.

- `main` and `gh-pages` are pushed to `CraftoGamerz/Assignment-Cover`.
- GitHub Pages returns the app HTML and stylesheet successfully.
- No tracked source/configuration references the removed alternate hosting platform or unused build tooling.
- Published `main` and `gh-pages` history shows CraftoGamerz as author and committer.

## Current deployment

- GitHub Pages: `https://craftogamerz.github.io/Assignment-Cover/`
- Source repository: `https://github.com/CraftoGamerz/Assignment-Cover`

## Out of scope

- Changing repository privacy or GitHub billing/plan settings.
- Adding backend services, authentication, or cloud data storage.
