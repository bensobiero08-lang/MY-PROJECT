# Ythera Beauty Atelier — website

Website for Ythera Beauty Atelier, Nyingi House, Shop G5B, Kihunguro (opposite Mark Hotel), Ruiru.
Nails, make-up, bridal, lashes, brows and piercing, with bookings sent on WhatsApp (0740 131 544).

It is a plain static site: no build step, no frameworks. Open `index.html` in a browser to preview it.

## Folders

```
index.html            the website (all pages: Home, Services, Videos, Studio, Care & FAQ, Contact)
css/styles.css        look and layout (pink palette, fonts, spacing)
js/script.js          prices, videos, FAQ, booking panel and WhatsApp message
assets/img/           photos, logo, favicon and the printed rate card
assets/video/         compressed salon videos (.mp4) and their cover images (.jpg)
tools/                build-review.ps1: makes a single-file copy for reviewers
vercel.json           hosting settings for Vercel (image/video caching)
```

Kept on this computer only (listed in `.gitignore`, not uploaded):

```
_source/              full-size WhatsApp videos, old logos, screenshots, original rate card
_archive/             earlier prototype pages
dist/                 generated review file
```

## Admin page

Prices, services, category photos, videos and the FAQ are edited at
**https://ytherabeauty.vercel.app/admin** (Decap CMS). Log in with a GitHub account that can push to this repo.
Each save is a commit on `main`, and Vercel publishes it in about a minute.

```
admin/                the admin page and its settings (config.yml)
api/auth.js           GitHub login, step 1 (Vercel function)
api/callback.js       GitHub login, step 2
data/services.json    categories, services and prices
data/videos.json      videos on the Videos page
data/faq.json         Care & FAQ questions
```

Login needs a GitHub OAuth App (callback `https://ytherabeauty.vercel.app/api/callback`) and two Vercel
environment variables: `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.

## Common changes by hand

- **Prices, services, videos, FAQ:** edit the files in `data/` (or use the admin page).
  The rate card, category cards, menus and booking totals all update from them.
- **Videos:** compress to `.mp4` (under 10 MB) with a cover `.jpg`, put both in `assets/video/`, add an entry to `data/videos.json`.
- **WhatsApp number:** `WA_NUMBER` in `js/script.js`, plus the links in `index.html`.
- **Home page photo grid and hero:** `index.html`.

The site loads `data/*.json` at start-up, so opening `index.html` straight from the folder shows an error;
use the review copy below, or the live site.

## Review copy

To make one HTML file with everything inside (for sending on WhatsApp or Drive):

```
powershell -ExecutionPolicy Bypass -File tools\build-review.ps1
```

It is saved to `dist/ythera-website-review.html`.

## Hosting

- **Vercel:** import the GitHub repo, Framework Preset "Other", leave Root Directory as the repo root.
- **GitHub Pages:** Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
