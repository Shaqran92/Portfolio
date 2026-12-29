# Shaqran Hussain – Portfolio

A responsive portfolio for Python development, data analysis and applied machine learning. The site includes a WebGL particle sculpture, interactive project comparisons, a research report and a certificate viewer.

![Portfolio preview](public/share.png)

## Local development

Use Node.js 22.12 or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

## Tests and production preview

```sh
npm test
npm run build
npm run preview
```

Deploy the generated `dist/` directory. The Vite build inserts the services markup and bundles the application.

## Content

- Edit the profile, skills and project descriptions in `src/content.js` and project evidence in `src/notes.js`.
- Put public documents, images and evaluation downloads in `public/`.
- Read the [NeuroQual-AI research report](public/neuroqual.html).
- Recalculate the CityPulse test errors with `python public/evaluate.py public/citypulse-evaluation.csv`. The script requires only the Python standard library.

## Search and sharing

Vercel builds use VERCEL_PROJECT_PRODUCTION_URL for the homepage, project pages, research report, canonical links, structured data and sitemap. Vercel previews and local builds without a public origin request no indexing. For another host, set SITE_URL to its HTTPS origin at build time. Publish only dist/.

Run npm run check:seo after building to check all generated pages, share metadata, sitemap entries and internal links. The project directory and HTML pages are generated from src/content.js, src/paths.js and scripts/seo.js. The paths are permanent, so keep existing slugs when editing names.

## Before publishing

Verify the canonical domain, HTTPS, sitemap and social preview links. The contact form uses EmailJS and includes a mail app fallback. Confirm the EmailJS provider connection and delivery before relying on form submissions.
