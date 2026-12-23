# BLAZEF — FPV Builder (foundation v1)

Static Vue 3 + JSON project intended for GitHub Pages. No build step is required.

## Run locally

Because the app loads JSON with `fetch`, serve this directory over HTTP (do not open `index.html` directly as a `file://` URL).

For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Project structure

- `index.html` — semantic page structure and Vue bindings.
- `css/style.css` — presentation and responsive layout.
- `js/app.js` — UI state, calculations, language strings and JSON loading.
- `data/frames.json` — frame-class reference data migrated from the prototype.
- `data/materials.json` — material labels.
- `data/components.json` — illustrative component examples migrated from the prototype.
- `data/catalog/frames.json` — initial product-catalog schema; `items` is intentionally empty until real products are verified.

## Data quality

Values migrated from the original single-file prototype are retained as indicative examples, not verified manufacturer specifications. Component examples are labelled as examples. Do not publish a real product record until its details have been checked against manufacturer documentation or another reliable source.

## Adding frame products

Add records to `data/catalog/frames.json` under `items`. Keep technical product attributes separate from store offers. Use stable unique `id` values. Include a source URL and verification date for each record. Avoid inventing missing weights, dimensions, mount patterns or prices.

## Deployment

Upload the contents of this folder to the GitHub Pages publishing branch/root. The current external Vue and font assets load from CDNs; a future hardening pass can pin versions or vendor assets locally.
