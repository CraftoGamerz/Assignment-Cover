# Technical Stack

## Frontend

- Next.js `16.3.2`
- React and React DOM `19.2.8`
- TypeScript `5.9.3`
- lucide-react `0.577.0` for labelled controls
- CSS in `app/globals.css` and `app/covers.css`

## Build and deployment

- Next.js static export when `GITHUB_PAGES=true`
- Node.js `24.15.0` and `gh-pages` `6.3.0` publish `out/` to the `gh-pages` branch
- GitHub Pages source: `gh-pages` branch, `/` path

## Data and auth

- No backend, database, or application authentication.
- Browser `localStorage` stores device-local draft settings.

## Testing

- ESLint 9.39.4, eslint-config-next 16.2.6, Node 24.15.0 assertions (`node --test tests/model.test.mjs`) and local browser smoke tests. Native file, storage and Web Crypto APIs. No database or auth dependencies.

- `npm run build:github` validates the GitHub Pages static export.
- Check deployed HTML and its hashed stylesheet endpoint return HTTP 200.
