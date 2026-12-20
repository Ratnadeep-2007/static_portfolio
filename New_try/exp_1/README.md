# Ratnadeep Patil · Portfolio

Open `index.html` in a browser or serve this folder with any static file server. The site has no runtime dependencies on a CDN, framework, or API. The Three.js bundle, fonts, poster, portrait, and résumé are local.

To preview over HTTP from this folder:

```sh
python -m http.server 8000
```

From the existing repository root, rebuild after changing `src/signal-scene.js`. This uses the versions of Three.js and esbuild pinned by the existing repository:

```sh
npx --no-install esbuild "New_try/exp_1/src/signal-scene.js" --bundle --format=iife --global-name=PortfolioScene --minify --legal-comments=none "--outfile=New_try/exp_1/assets/signal-scene.js"
python "New_try/exp_1/qa/capture_poster.py"
python "New_try/exp_1/qa/check_site.py"
```

The QA scripts use Python Playwright with Edge on Windows or Playwright Chromium elsewhere. Poster capture also uses Pillow. The browser check serves the site under its repository subpath and tests opening the HTML directly.

## Design research

| Question | Finding | Design decision |
| --- | --- | --- |
| What should appear first? | Rauno Freiberg pairs a brief introduction with direct routes to work. The existing Ratnadeep portfolio already has detailed project notes, while the newer résumé identifies Olyder as a flagship open-source project. | Put the name, role, and work link beside the hero. Lead with Olyder and use its actual offline pricing example to explain what it does. [Rauno Freiberg](https://rauno.me/) · [Olyder README](https://github.com/Ratnadeep-2007/Olyder/blob/main/README.md) |
| What earns the 3D treatment? | Bruno Simon’s case study ties the 3D environment to what the visitor can do, and identifies graphics performance as a production constraint. | Build a small original circuit sculpture whose layers separate as the visitor scrolls. The reading order and links stay in HTML. The same model supplies the still poster. [Bruno Simon’s portfolio case study](https://www.awwwards.com/brunos-portfolio-case-study.html) |
| When should motion run? | Emil Kowalski distinguishes first-time visual interest from interactions people may repeat. The Three.js manual covers rendering on demand and sizing the drawing buffer independently of the display dimensions. | Animate a short signal pass, then draw only while interaction, resize, or scroll needs it. The scene stops offscreen and uses a still image for reduced motion or unavailable WebGL. [Emil Kowalski](https://emilkowal.ski/ui/you-dont-need-animations) · [Rendering on demand](https://threejs.org/manual/pages/rendering-on-demand.html) · [Responsive rendering](https://threejs.org/manual/pages/responsive.html) |

The site is built from a blank layout around warm paper, cobalt, and a single orange signal color. The project covers are original HTML and CSS illustrations. The page uses the newer local résumé for the experience dates, the prior site’s content exclusions, and the existing public email and social links for contact. Licenses for the fonts and Three.js are in `assets/`.
