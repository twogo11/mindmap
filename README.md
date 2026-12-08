# TWOGO mind map

Canonical static implementation: checkpoint `7f4106e3eab803e6be564973ef8395bdebdd64a3`.

## Local preview

Run `npm start` and visit http://localhost:3000. Use `PORT=3102` (PowerShell: `$env:PORT="3102"`) to select another port. No dependencies or compilation are required.

## Vercel

Existing repository: `twogo11/mindmap`. Existing project: `mindmap-twogo`.

Root directory: repository root. Framework: Other. Build and install commands: empty. Output directory: `public`. `vercel.json` overrides the previous Next.js preset. Only `public/` is published; `.vercelignore` excludes local tooling and documentation from uploads.

Production social image: https://mindmap-twogo.vercel.app/assets/twogo-og.png. If a custom domain is selected, update both social-image URLs in `public/index.html`.

## Preservation

The map JS, CSS, lesson data, lecture PDF, favicon and branding assets are unchanged from the canonical checkpoint. The HTML changes only the two social-image URLs and adds nonvisual structured metadata preserving the five team names and student codes from the previous repository. There are 7 chapters and 35 topics. No Next.js runtime or external package is used.

Pushes and Vercel deployments require owner approval; none were performed during preparation. Git pushes may trigger Vercel automatically.
