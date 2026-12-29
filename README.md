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

Deploy the generated `dist/` directory. The Vite build inserts the services markup and bundles the application. The nested `Portfolio/` directory contains an earlier version of the site.

## Content

- Edit the profile, skills and project descriptions in `src/content.js` and project evidence in `src/notes.js`.
- Put public documents, images and evaluation downloads in `public/`.
- Read the [NeuroQual-AI research report](public/neuroqual.html).
- Recalculate the CityPulse test errors with `python public/evaluate.py public/citypulse-evaluation.csv`. The script requires only the Python standard library.

## Before publishing

Verify the canonical domain, HTTPS, sitemap and social preview links. The contact form uses EmailJS and includes a mail app fallback. Confirm the EmailJS provider connection and delivery before relying on form submissions.
