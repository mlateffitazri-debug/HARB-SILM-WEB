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

## Contact form

The form posts to **Netlify Forms** (form name: `enquiry`). Submissions are
stored in the Netlify dashboard and emailed on. JS submits over AJAX so the
visitor stays on the page; with JS disabled the plain POST still works.

**Recipients are configured in Netlify, not in this repo.** Netlify sends one
notification per configured address — there is no CC field — so add both:

> Netlify → your site → **Forms** → **Form notifications** → *Add notification*
> → *Email notification* → pick the `enquiry` form.

Add one for **nolanaziz@yahoo.com** and a second for
**harbslim.resources@gmail.com**. Both then receive every enquiry
automatically.

A hidden `bot-field` honeypot is wired up for spam filtering.

## Before going live

1. **Add the two form notification recipients** in Netlify — see above. Until
   that is done, submissions are captured but nobody is emailed.
2. **Canonical URL** — update `og:url` / JSON-LD `url` in `index.html`.
3. Bump the `?v=` query on the CSS/JS links when deploying changes.
4. Optionally switch off the Netlify HUD badge in the site settings — the CSS
   hides it, but the setting also stops the script loading.
