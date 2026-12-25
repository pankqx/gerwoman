# Security

Kommpass is a static site. There is no server, no account and no tracking.

- **Data**: everything the learner enters stays in the browser's localStorage (`kommpass:v1`). Backups are a JSON file the learner downloads; imports are validated with a strict schema (zod) before they replace anything.
- **Content Security Policy** (`security/headers.json`): `default-src 'self'`, scripts only from the site plus one hashed inline theme script, no external connections, fonts, images or frames. `tests/headers.test.ts` checks the hash matches `index.html`. GitHub Pages can't send headers, so the Pages build puts the same policy in a `<meta>` tag (without `frame-ancestors`, which browsers ignore there).
- **No HTML injection**: content is rendered as text; there is no `dangerouslySetInnerHTML`, `eval` or `innerHTML`. External links open with `rel="noopener noreferrer"`.
- **Microphone**: only used when the learner presses a speak button, through the browser's own speech recognition. On some browsers (e.g. Chrome) that recognition is processed by the browser vendor's speech service.
- **Dependencies**: `npm audit --omit=dev` reports 0 known vulnerabilities (25 Dec 2026).

Found a problem? Open an issue on the repository.
