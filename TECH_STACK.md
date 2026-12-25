# Technical Stack

## Frontend

- Next.js `16.3.2`
- React and React DOM `19.2.8`
- TypeScript `5.9.3`
- lucide-react `0.577.0` for labelled controls
- Tabler Icons `3.62.0` outline path subset (MIT) and two public-domain text dividers from Wikimedia Commons. Store selected SVG paths locally with provenance and license in `public/artwork-notices.txt`. No runtime asset requests or package additions.
- CSS in `app/globals.css` and `app/covers.css`. Native keyboard events, a typed design registry in `app/model.ts` and inline SVG motifs in `app/artwork.tsx` use the existing runtime.

## Build and deployment

- Next.js static export when `GITHUB_PAGES=true`
- Node.js `24.15.0` and `gh-pages` `6.3.0` publish `out/` to the `gh-pages` branch
- GitHub Pages source: `gh-pages` branch, `/` path

## Data and auth

- No backend, database, or application authentication.
- Unit calculations in `app/measurements.ts` use a TypeScript arithmetic parser with an allowlist of operators and units. No dynamic code execution.
- Browser `localStorage` stores device-local draft settings.
- Web Crypto and IndexedDB store an optional non-extractable decryption key in the current browser profile. Use a static encrypted JSON asset and the existing v1 encryption format.

## Testing

- ESLint 9.39.4, eslint-config-next 16.2.6, Node 24.15.0 assertions (`node --test tests/*.test.mjs`) and local browser smoke tests. Native file, storage and Web Crypto APIs. No database or auth dependencies.

- `npm run build:github` validates the GitHub Pages static export.
- Check deployed HTML and its hashed stylesheet endpoint return HTTP 200.
