# AskBangladesh (Astro)

Static rebuild of ask-bangladesh.com. English pages live at `/`, Bengali at `/bn`. No server code, no database, no API keys.

```bash
npm install
npm run dev       # http://localhost:4321
npm run check     # types
npm run build     # writes dist/
npm run preview   # serves dist/
```

Node 22.23.4 or newer.

## Where things are

| Path | What it holds |
|---|---|
| `src/data/*.json` | All content. Add a university, news story, job or place here and rebuild; its page, search entry and sitemap entry follow. |
| `src/data/bn.json` | Bengali for interface text, keyed by the English string. Records carry their own `*_bn` fields. |
| `src/data/seo.json` | Title and description of each section page. |
| `src/lib/nav.ts` | The four sections (Land, Journeys, Today, State & people) and their colours. |
| `src/lib/bangla.ts`, `sun.ts`, `rates.ts` | Bangla calendar, sunrise and sunset, exchange and metal prices. |
| `src/styles/global.css` | Colours, type, stitching and shared layout. |
| `src/pages/[...lang]/` | One file per page, used for both languages. |

## Live data

Rates (open.er-api.com) and metal prices (gold-api.com) are saved into the HTML at build time, then refreshed in the visitor's browser. If a feed is down the page shows the build's figures with their date. Clocks and sun times are computed in the browser.

Rebuild once a day so the saved figures stay recent for search engines and visitors without JavaScript:

```
15 0 * * *  cd /var/www/askbangladesh/astro && npm run build
```

## Deploying

Run `npm ci && npm run build` and serve `dist/`.

- Nginx: start from `deploy/nginx.conf`. Pages are `travel.html`, served as `/travel`.
- Apache or LiteSpeed: `dist/.htaccess` is included; it needs `AllowOverride All`.

Analytics and AdSense load only on ask-bangladesh.com, so local and staging copies stay clean.

District boundaries: Bangladesh Bureau of Statistics and OCHA through geoBoundaries, CC BY 3.0 IGO, simplified. Keep the credit in the footer.
