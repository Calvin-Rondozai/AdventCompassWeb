# AdventCompass — marketing site

A single-page, static download site for the AdventCompass app. Plain HTML/CSS/JS +
Bootstrap 5 + Three.js (both via CDN) — no build step, no framework, no npm install.

## Structure

```
AdventCompassWeb/
  index.html        All page content/sections
  css/style.css      Design system, layout, animations
  js/main.js         Interactivity: preloader, cursor, reveal-on-scroll,
                      3D tilt, Three.js hero globe, AI chat typing demo,
                      count-up stats, drag-to-scroll screenshot showcase
  assets/img/        Logo + real app screenshots
```

## Before you deploy

1. **Download link** — `js/main.js` has a `GITHUB_REPO` constant near the top,
   already set to `Calvin-Rondozai/AdventCompass`. It currently points the
   Download button at your **releases page** (`.../releases/latest`), which
   always resolves even before you've published a release. Once you publish
   one and know the exact `.apk` filename, you can switch `RELEASES_URL` to a
   direct asset link for a true one-click download:

   ```
   https://github.com/Calvin-Rondozai/AdventCompass/releases/latest/download/AdventCompass.apk
   ```

2. **Screenshots** — `assets/img/` already has your real screenshots and the
   two logo files (`logo.png` transparent, `logo-square.png` with baked
   background). To swap any screenshot shown on the site, replace the file in
   place (same filename) or update the matching `src=` in `index.html`
   (screenshots appear in the hero, the AI section, and the `#screenshots`
   showcase track).

3. **Contact email** — the footer links `mailto:rondozaicalvin@gmail.com`,
   matching the address already shown in the app's own About screen. Update
   it in `index.html` if that changes.

## Running it locally

No build tooling needed — just serve the folder. Opening `index.html` directly
(`file://`) mostly works too, but a local server avoids any browser
restrictions on `fetch`/module loading:

```bash
npx serve .
# or
python -m http.server 8080
```

## Deploying

Any static host works (GitHub Pages, Netlify, Vercel, Cloudflare Pages). For
GitHub Pages from this same repo:

1. Push this folder's contents to a `gh-pages` branch (or a `/docs` folder on
   `main`, then point Pages at `/docs` in repo Settings → Pages).
2. Enable Pages in the repo settings, pointing at that branch/folder.
3. The site will be live at `https://calvin-rondozai.github.io/AdventCompass/`
   (or your custom domain, if you attach one).

## Notes on the design

- Type: **Lora** (display/serif) + **Raleway** (body/sans) — the same pair the
  app itself uses, for brand consistency.
- Color: deep ink-blue (`#0b1f2b` / `#173347` / `#25516c`, sampled from the
  app icon) + gold (`#d4af37`, the app's existing accent color).
- The hero's rotating wireframe globe is a genuine Three.js 3D scene (not a
  CSS trick) — a nod to the app's own globe-and-book logo, not a literal
  recreation of it.
- Reduced-motion is respected (`prefers-reduced-motion`) — animations shorten
  to near-zero for anyone with that OS setting on.
