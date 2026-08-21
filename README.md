# Harb Silm Resources Sdn Bhd — Corporate Website

Static marketing site for **Harb Silm Resources Sdn. Bhd.** (SSM 1166912-U), a
multifaceted Malaysian company incorporated in 2015 and based in Kuala Lumpur.

Content, photography and brand colours are derived from the 2025 Company Profile.

## Stack

Plain HTML, CSS and JavaScript — no build step, no dependencies. Deploy by
copying the folder to any static host (GitHub Pages, Netlify, Vercel, cPanel).

## Local preview

```bash
python -m http.server 4321
```

Then open <http://127.0.0.1:4321>.

## Structure

```
index.html            All sections (hero → contact)
assets/css/style.css  Design tokens, layout, animations
assets/js/main.js     Preloader, nav drawer, scroll reveals, counters, form
assets/img/           Logo, photography, team portraits, icons
```

## Brand palette

| Token | Hex | Use |
|---|---|---|
| Blue | `#031FE0` | Primary |
| Navy | `#00052F` | Dark surfaces |
| Red | `#D70005` | Accent |
| Silver | `#D2DEDE` | Neutral |

## Features

- Logo loading animation (mask wipe, orbit rings, progress tied to real image decoding)
- Mobile-first responsive layout, drawer navigation
- Scroll reveals, animated counters, timeline draw-in
- `prefers-reduced-motion` and print stylesheets
- SEO meta, Open Graph, JSON-LD `Organization` schema

## Demo mode

This build ships a **demo preview notice** that pops on every section change,
plus a persistent WhatsApp button, both routing to NXT BRN Digital.

To remove for the live site, delete these three blocks:

| File | Block |
|---|---|
| `index.html` | `<!-- DEMO PREVIEW NOTICE -->` through the `.wa-fab` anchor |
| `assets/css/style.css` | `DEMO PREVIEW NOTICE + WHATSAPP FAB` section |
| `assets/js/main.js` | module `8. Demo preview notice` |

Nothing else depends on them.

## Before going live

1. **Remove demo mode** — see the table above.
2. **Contact email** — `assets/js/main.js` uses a placeholder (`info@harbsilm.com`).
   Replace it, or point the form at a real endpoint.
3. **Canonical URL** — update `og:url` / JSON-LD `url` in `index.html`.
4. Bump the `?v=` query on the CSS/JS links when deploying changes.
