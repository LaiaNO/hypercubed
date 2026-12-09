# HyperCubed Labs

## How the page is built

- `src/index.html` is the layout. Each part of the page is one line:
  `<!-- @include sections/card.html -->`
- Each section lives in `src/sections/` and its styles in `src/css/`.
- `npm run build` assembles everything into `dist/` (generated, not in git, do not edit).
- `npm run deploy` builds and publishes `dist/` to GitHub Pages.

### Add a new section
1. Create `src/sections/my-section.html` (and `src/css/my-section.css` if it needs styles).
2. Add `<!-- @include sections/my-section.html -->` in `src/index.html` where you want it,
   and `<link rel="stylesheet" href="css/my-section.css" />` in the `<head>`.
3. `npm run build` and open `dist/index.html` to check.

To hide a section, delete its `@include` line (the file stays for later).
`src/css/unused.css` holds the styles of old sections (services, clients, about, carousel).
