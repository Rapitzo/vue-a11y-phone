# Contributing

Thanks for taking the time to look at this. Bug reports, feature requests, and pull requests are welcome.

## Development setup

```bash
git clone https://github.com/Rapitzo/vue-a11y-phone.git
cd vue-a11y-phone
npm install
```

Requires Node 18 or newer.

## Scripts

- `npm run dev` — Vite dev server (you can wire up your own playground in `src/`)
- `npm test` — run the unit and component tests once
- `npm run test:watch` — watch mode
- `npm run build` — type-check, build the library, and copy the public type definitions

## Pull requests

- Add or update tests for any behaviour you change. The full suite must pass before review.
- Keep the bundle small. Run `npm run build` and check the gzip column before you push.
- If you change the public API, update `src/types.ts`, `src/types.d.ts`, the README, and `CHANGELOG.md`.
- Match the existing style: 4-space indent, single quotes, trailing semicolons.

## Reporting accessibility issues

Accessibility is the headline feature. If you find something that breaks with a screen reader, keyboard navigation, or high-contrast mode, please open an issue with:

- the platform, browser, and assistive tech you used,
- what you did,
- what happened, and
- what you expected.
