# Design.md — Ratnadeep Patil Portfolio (Implementation Spec)

**Purpose:** a spec you can hand to a developer or an AI coding agent and say "apply this."
**Companion doc:** `Design-Review.md` has the critique and reasoning. This file is the *what to build*.
**Status of facts:** library facts below were checked against current sources (Nov 2026). Items marked **[verify]** are from memory or inferred. Check them before you depend on them.

---

## 0. Assumptions (correct these first)

| Assumption | If wrong |
|---|---|
| Site becomes a **React 19** app (Vite or Next.js static export) + TypeScript + Tailwind | Tell the agent your real stack. Everything below adapts, except the R3F version rule in section 3. |
| Hosting stays **S3**, so output must be **static** (Vite build, or Next `output: 'export'`) | If you move to Vercel/Netlify, you also get HTTPS for free. |
| Theme stays **cream paper** (`#f2f1eb` is the theme color on the live site) | Real CSS tokens weren't visible to me. Copy your actual values over the ones in section 1. |
| Content stays the same (4 projects, About, Experience, Contact) | Section 6 maps components to these. |

**Non-negotiable before any animation work (from the review):** HTTPS via CloudFront + custom domain, self-hosted portrait (the LinkedIn URL is signed and expiring), working résumé link, real internship dates.

---

## 1. Design tokens (keep the cream, shift the details)

You asked to keep the same or a slightly different color theme. So: same cream base, same ink-on-paper feel, **one new accent**, and one deliberate dark "ink interlude" for the 3D section.

### 1.1 Palette

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#f2f1eb` | Main background (this is your existing theme color) |
| `--paper-raised` | `#eae8df` | Cards, input fields, raised surfaces |
| `--line` | `#d6d3c7` | Hairlines, dividers |
| `--ink` | `#1b1a17` | Primary text, replaces pure black |
| `--ink-soft` | `#5a574e` | Secondary text |
| `--accent` | `#2d4a8a` | Links, focus rings, active states (deep ink-blue) |
| `--accent-alt` | `#1f6b52` | Success / "resolved" states (forest green) |
| `--signal` | `#b4531a` | Status only: "OPEN gap", errors. **Not** a brand accent |
| `--ink-bg` | `#14130f` | Dark interlude background (3D section) |
| `--ink-bg-text` | `#ece9dd` | Text on the dark interlude |

**Why these:** blue/green accents avoid the warm-terracotta-on-cream look that's become a template tell. The cream stays, so the site still feels like yours.
**Alternate accent if you want something louder:** electric ultramarine `#3b3bf0` used sparingly (one CTA, one highlight).
**Contrast rule:** body text ≥ 4.5:1 on `--paper`. Check `--ink-soft` and `--accent` with a contrast checker **[verify]**. Don't trust my eyeballing.

### 1.2 Theme behavior

- Default: **light cream.** Offer a dark theme toggle that swaps tokens (not a separate stylesheet).
- **Ink interlude:** the knot-to-graph section scroll-crossfades `--paper` → `--ink-bg` over ~600ms, then back before Projects. This is the one big tonal moment. It's what makes the 3D pop.
- Define tokens as CSS variables, expose to Tailwind via `@theme` (Tailwind v4) or `theme.extend.colors` (v3).

### 1.3 Typography

Keep your current fonts if you like them. If you want an upgrade, the aim is **one expressive display face + one quiet text face**:

| Role | Suggestion | Why |
|---|---|---|
| Display | **Fraunces** (variable: `wght`, `opsz` axes) | The variable axes enable the weight/optical-size sweep animation (section 4, M3). Open license, on Google Fonts. **[verify]** |
| Text / UI | **Hanken Grotesk** or similar neutral grotesque | Quiet, readable. **[verify]** |
| Code / tiny data | Use sparingly | Not on every label. |

- Self-host fonts (Fontsource) so no third-party requests.
- Line length under ~75 characters. Serif body gets slightly more line-height than sans.
- Type scale: use a modular scale (e.g. 1.25) with 6 steps. Define once as tokens.

### 1.4 Things to REMOVE from the current look
- Numbered markers (`01 / 02`) on projects. They aren't a sequence.
- ALL-CAPS tracked eyebrows above every heading.
- The 4-buzzword repeating marquee.
- One-italic-word-per-heading pattern. Use plain sentence-case headings.
- `↗` on every single link. Use it only for true external links.

---

## 2. Motion system (so it all feels like one hand)

Define once, reuse everywhere.

```ts
// motion.config.ts  (shared by GSAP + Motion code)
export const ease = {
  out:    [0.16, 1, 0.3, 1],     // main entrance (expo-out feel)
  inOut:  [0.65, 0, 0.35, 1],    // transitions between states
  spring: { type: "spring", stiffness: 220, damping: 26 }, // Motion springs
};
export const dur = { micro: 0.15, ui: 0.3, reveal: 0.7, scene: 1.2 };
export const stagger = { text: 0.035, list: 0.07 };
```

**Rules:**
1. Animate **only `transform` and `opacity`** (plus `filter` sparingly). Never animate layout properties like width/top.
2. One easing family. No random per-component curves.
3. **`prefers-reduced-motion`**: every animation has a reduced fallback (instant or simple fade). Not optional. Do not assume the component library handles it. One source I read says Aceternity and Magic UI lack it by default, so wrap them yourself.
4. Entrance animations run **once**. No re-triggering on every scroll back.
5. Mobile gets a lighter variant (no custom cursor, no pinned scroll, fewer particles).
6. **Budget:** 1 signature scene, 4 demos, ~6 micro-interactions. Everything else is static.

---

## 3. Stack (verified)

| Layer | Library | Why / notes |
|---|---|---|
| UI animation, layout, gestures, scroll-linked | **Motion** (`npm i motion`, import from `motion/react`) | Successor to Framer Motion. Gives you `layout`, shared `layoutId` transitions, `whileInView`, `useScroll`. Install is `motion`, not `framer-motion`. |
| Scroll choreography, text splitting, SVG draw/morph | **GSAP** (`npm i gsap`) + `@gsap/react` **[verify hook name `useGSAP`]** | GSAP and **all plugins are now free, including commercial use** (after Webflow's acquisition). Don't set up a paid registry/token; instructions mentioning that are outdated. `SplitText`, `ScrollTrigger`, `Flip`, `DrawSVG`, `MorphSVG` all ship in the public package. |
| Smooth scroll | **Lenis** (`npm i lenis`, use `lenis/react` → `<ReactLenis root>`) | The old `@studio-freight/lenis` package is deprecated; use `lenis`. When pairing with GSAP ScrollTrigger, let GSAP's ticker drive Lenis (`autoRaf: false`, then `lenis.raf(time*1000)` in `gsap.ticker`, and `gsap.ticker.lagSmoothing(0)`). Mixing two RAF loops causes scroll desync. |
| 3D hero | **three** + **@react-three/fiber** + **@react-three/drei** | **Version rule: R3F v9 pairs with React 19; R3F v8 pairs with React 18. Never mix lines.** |
| Graph layout (for the morph target) | **d3-force** (precompute offline) | Compute node positions once, save JSON, no runtime cost. |
| Charts (TermWise demo) | **Motion + plain SVG**, or **visx** / **Recharts** **[verify choice]** | Custom SVG gives the smoothest animated morph. |
| State | **zustand** (only if shared scene state is needed) | Optional. |
| Component kits (copy-in, you own the code) | **React Bits**, **Magic UI**, **Aceternity UI** | See section 5. These are copy-paste, not heavy runtime deps. |

**Licensing flags (read before shipping, especially for client/ClimForge work):**
- **GSAP:** free including commercial. Check the standard license page once.
- **Magic UI:** MIT.
- **React Bits:** the official repo's license text says **MIT + Commons Clause**. Commons Clause restricts *selling* the software itself. A personal portfolio is fine. If you copy its components into reusable products you sell, read the license. **[verify on the repo]**
- **Aceternity UI:** free for personal and commercial per one source, with a note to verify the license page. **[verify]** Some components may be paid. Check each.
- Components from community registries (e.g. 21st.dev): **licensed per component.** Check each one.

---

## 4. The animation set (ranked by impact per effort)

IDs are referenced in section 6.

### Signature scene
**S1 — Knot → Graph morph (scroll-linked).** The hero trefoil knot untangles into a node-and-edge network where the nodes are your projects.

Implementation spec:
- Render ~800–1200 points on a trefoil curve (`x = sin t + 2 sin 2t`, `y = cos t − 2 cos 2t`, `z = −sin 3t`). Pre-compute a second position array from d3-force graph layout (saved as JSON). Pass both as attributes.
- Vertex shader lerps `mix(knotPos, graphPos, uProgress)`. Drive `uProgress` from a GSAP ScrollTrigger (`scrub`) on the pinned section. Don't animate on the CPU per frame.
- Draw edges as `LineSegments` that fade in as `uProgress` passes ~0.6.
- Add slight noise-based drift so it feels alive, but keep amplitude small.
- Label project nodes with HTML overlays (drei `Html`) so text stays crisp and accessible.
- **Performance:** cap `dpr` ≈ 1.5–2, `frameloop="demand"` or pause when offscreen, lazy-load the whole 3D chunk (`React.lazy` + `Suspense`), ≤ 400 points on mobile.
- **Fallback:** if WebGL is unavailable or reduced-motion is on, show a static pre-rendered image of the graph and skip the morph.
- **Ink interlude:** this section crossfades the theme to `--ink-bg`.

### Demos (one per project, fake data, no backend)
**D1 — Synora:** message/meeting snippets drift in and snap into a connected graph with "source" chips. Hover a node = highlight its provenance chain. *(Motion `layout` + SVG lines; Magic UI `animated-beam` for connection lines.)*
**D2 — ContextGuard:** two documents with a conflicting date. Click → side-by-side passage compare → mark clarified → status chip flips OPEN → RESOLVED, and a "kickoff brief" panel fills in. *(Motion `layoutId` for the chip, `AnimatePresence` for panels.)*
**D3 — TermWise AI:** slider for advance-payment % reshapes a cash-flow chart live; ledger numbers count to new values. *(SVG path morph via Motion; `number-ticker` pattern for the figures.)*
**D4 — Face → Web → Blockchain:** show a SHA-256 hash; "alter one pixel" button; hash scrambles to a totally different value, verification flips to FAIL. *(GSAP `ScrambleText` / React Bits `DecryptedText` style **[verify names]**.)* Lead the copy with *integrity verification*, and add the consent/intended-use note (see review).

### Text and hero
- **M1 — Name reveal (once):** GSAP `SplitText` into chars, masked reveal, stagger `0.035`, `ease.out`. Run after fonts load to avoid layout shift.
- **M2 — Rotating hero verb:** "I build agents / memory layers / verifiers / automations". Replaces the marquee. (Magic UI `word-rotate` or a small Motion `AnimatePresence` swap.)
- **M3 — Variable-font weight sweep:** Fraunces `wght`/`opsz` shifts on pointer movement or scroll over the name. Small range. Pure CSS font-variation + a tiny listener.

### Scroll and layout
- **L1 — Lenis smooth scroll,** lerp ~0.1. Light touch. Keep native feel. Don't hijack speed.
- **L2 — Pinned horizontal project reel (desktop only):** GSAP ScrollTrigger pin, each project panel scrubbed. Mobile: normal vertical stack.
- **L3 — Experience timeline:** SVG line draws as you scroll (GSAP `DrawSVG`). It's a real sequence, so animation is justified.
- **L4 — Skills constellation:** replaces the flat stack grid. Hover a tool → every project that used it lights up with connecting lines. (Doubles as proof.)
- **L5 — One consistent section transition:** pick ONE (clip-path wipe *or* View Transitions API **[verify support for your audience]**). Don't mix.

### Micro-interactions
- Custom cursor with context labels ("Play demo", "Open"), hidden on touch (Motion).
- Magnetic CTA buttons (React Bits `Magnet` style).
- Copy-email: icon morphs to check, label changes to "Copied".
- Link underline wipe: one style, site-wide.
- Project card tilt ≤ 4°, with layered parallax on screenshot vs. title (Aceternity `3d-card`-style).
- Scroll-progress hairline at the top.
- Animated focus rings (accessibility + polish).

### Optional big swings (only after everything above ships)
- **Cmd/Ctrl+K command palette** (jump to sections, copy email, toggle theme). Cheap and well-liked by developers.
- **"Ask my portfolio" agent** (RAG over your own project docs). On-brand, but costs money per query, needs a backend, and can hallucinate about you. Ground it, show sources, rate-limit.

---

## 5. Component shopping list (what to pull from where)

Everything below is copy-in (you own the code). Re-theme to the cream tokens after install: **these libraries' demos are mostly dark-mode or colorful, and they will look wrong on cream until you swap their colors for your CSS variables.**

### Magic UI (MIT; shadcn CLI install) — verified component names
Install pattern: `npx shadcn@latest add "https://magicui.design/r/<name>.json"` after `npx shadcn@latest init`.

| Use for | Component |
|---|---|
| Project/skill connection lines (D1, L4) | `animated-beam` |
| Stat figures, TermWise numbers | `number-ticker` |
| Section text reveal | `text-reveal`, `blur-fade` |
| Rotating hero verb | `word-rotate` |
| Subtle card glow on hover | `magic-card`, `border-beam` (use very lightly) |
| Floating nav | `dock` |
| Terminal-style snippet for the hash demo | `terminal` |
| Custom pointer / cursor effects | `pointer` |
| Velocity-based scrolling text | `scroll-based-velocity` |
| Feature layout | `bento-grid` |

### React Bits (copy-in; jsrepo or shadcn CLI)
Verified in current sources: `BlurText`, `CircularText`, `CountUp`, `SpinningText`, `Magnet`, `Dock`, `Stepper`, `AnimatedList`, plus background components (`Aurora`, `Plasma`, `Particles`). It offers four variants (JS/TS × CSS/Tailwind), and it doesn't force Framer Motion; it pulls GSAP/Three/Matter only for components that need them.
From memory, **[verify each exists on reactbits.dev before planning around it]**: `DecryptedText`, `ScrambledText`, `TextPressure`, `SpotlightCard`, `TiltedCard`, `ScrollVelocity`, `LaserFlow`.
**Best picks for you:** `BlurText` (section headings), `Magnet` (CTAs), `DecryptedText`-style (hash demo D4), `CountUp` (only if you have real numbers), `Particles` (very restrained, or skip).

### Aceternity UI (verified names)
`spotlight`, `3d-card`, `background-beams`, `text-generate-effect`, `card-hover-effect`, `infinite-moving-cards`, `lamp`, `macbook-scroll`, `wavy-background`.
**Honest take:** Aceternity skews dramatic and dark. On a cream editorial site most of it will fight your look. Safest picks: `3d-card` (project tilt), `text-generate-effect` (maybe), `card-hover-effect`. Skip `lamp`, `wavy-background`, `background-beams` on cream.

### Build yourself (no library does this well)
- The knot→graph shader (S1)
- The four demos (D1–D4)
- The skills constellation (L4)
- The timeline draw (L3)

### Skip
Heavy particle fields over the whole page, preloaders over ~1s, autoplay sound, text scramble on every hover, parallax on every element, scroll-jacking the whole page.

---

## 6. Section-by-section build map

| Section | Layout | Components / animations | Notes |
|---|---|---|---|
| **Nav** | Sticky, minimal | Scroll-progress hairline, underline-wipe links, Cmd+K hint | Sentence-case labels, no numbering |
| **Hero** | Name + one-liner left, knot right | S1 (start state), M1, M2, M3, `Magnet` CTA | One primary CTA: "See it running" → demos. Add availability line. |
| **Untangle** | Full-viewport pinned scene | **S1 morph**, ink-interlude crossfade, project labels as nodes | Desktop pinned; mobile = shorter, non-pinned version |
| **Projects** | Reel (desktop) / stack (mobile) | L2, D1–D4, `3d-card`-style tilt, tech chips | Order by proof strength. Each card → real screenshot or loop + case-study link |
| **Case studies** | One page or modal per project | Motion `layoutId` shared transition from card → page | Template: problem, demo, how it works, hard decision, results, links |
| **How I build** | Skills constellation | L4 | Group by what you shipped with |
| **Experience** | Vertical timeline | L3 | Real month/year dates, role, one shipped outcome each |
| **About** | Portrait + short bio | `blur-fade` reveal, self-hosted portrait | Add ClimForge / hackathons here if you choose that positioning |
| **Contact** | Large email + CTA | Magnetic button, copy-email micro-interaction, graph "resolves to a line" | Add calendar link |
| **Global** | n/a | Lenis, one section transition (L5), custom cursor, reduced-motion layer | |

---

## 7. Project structure (suggested)

```
src/
  app/ (or main.tsx)
  components/
    scene/        KnotGraph.tsx, shaders/, graph.json (d3-force output)
    demos/        SynoraDemo.tsx, ContextGuardDemo.tsx, TermWiseDemo.tsx, HashDemo.tsx
    sections/     Hero.tsx, Untangle.tsx, Projects.tsx, Skills.tsx, Experience.tsx, About.tsx, Contact.tsx
    ui/           (Magic UI / React Bits / shadcn copy-ins, re-themed)
    motion/       motion.config.ts, useReducedMotion wrapper, Reveal.tsx, MagneticButton.tsx
  styles/         tokens.css, fonts.css
  lib/            lenis-gsap.ts (single place that wires Lenis ↔ ScrollTrigger)
public/           og.png, resume.pdf, portrait.webp, fallbacks/knot-static.webp
```

**Rule:** Lenis ↔ GSAP wiring lives in exactly one file. Scroll bugs almost always come from duplicate loops.

---

## 8. Quality gates (don't ship without these)

- [ ] Lighthouse: Performance ≥ 90 **with animations on**, Accessibility ≥ 95 **[targets, tune honestly]**
- [ ] Tested on a **real mid-range Android phone**, not only a desktop with DevTools throttling
- [ ] `prefers-reduced-motion` produces a calm, fully functional site
- [ ] WebGL failure → static fallback shows, nothing breaks
- [ ] Keyboard: every interactive element reachable, visible focus ring, no focus traps
- [ ] Demos work without a backend; no network calls on load
- [ ] Contrast checked on `--ink-soft`, `--accent`, and text over the dark interlude
- [ ] 3D chunk is lazy-loaded; hero text paints before the canvas
- [ ] OG image + meta tags; résumé link works; all external links tested
- [ ] HTTPS live; portrait self-hosted; no LinkedIn hotlinks
- [ ] Analytics (privacy-friendly) to see which projects get clicked

---

## 9. Build order

1. **Foundation:** HTTPS/domain, tokens, fonts, Lenis↔GSAP wiring, motion config, reduced-motion layer
2. **Remove template tells + copy fixes** (numbering, caps eyebrows, marquee, hero line, real dates)
3. **Cheap wow:** M1, M2, Magnet CTAs, cursor, link underlines, section reveals
4. **Proof:** D2 (ContextGuard) and D3 (TermWise) first, as they're the most convincing and easiest
5. **Signature:** S1 knot→graph + ink interlude
6. **Rest:** D1, D4, L3 timeline, L4 constellation, L2 reel
7. **Polish pass:** perf, mobile, a11y, OG, analytics
8. **Optional:** Cmd+K, then (maybe) the "Ask my portfolio" agent

Ship after steps 2, 4 and 5. Don't wait for everything.

---

## 10. Rules for the AI agent applying this spec

Paste these along with the doc:

1. Do **not** add libraries outside section 3 and 5 without asking.
2. Use **R3F v9 with React 19** (or v8 with React 18). Never mix.
3. One easing/duration scale from `motion.config.ts`. No ad-hoc values.
4. Every animation needs a reduced-motion fallback in the same PR.
5. Animate `transform`/`opacity` only.
6. Re-theme every copied component to the CSS variable tokens. No hard-coded demo colors.
7. Lenis and GSAP ScrollTrigger share one RAF loop (GSAP ticker). Wire it in one file.
8. Lazy-load the 3D scene. Provide a static fallback.
9. Do not invent metrics, testimonials, or users. Use placeholders clearly marked `TODO(real data)`.
10. Check each component's license before copying it in. Note any concern in the PR.
11. After each phase in section 9, run the quality gates and report failures honestly.

### Paste-ready prompt

> Apply `Design.md` to this portfolio. Stack: React 19 + TypeScript + Tailwind, static output for S3. Keep the cream theme from section 1, with the new accent and the dark "ink interlude." Start with Phase 1 and 2 of section 9. Follow the agent rules in section 10 strictly. After each phase, list what changed, what you couldn't verify, and any license concerns. Ask before adding any dependency not in sections 3 or 5.

---

## 11. Open decisions (answer these and the spec gets tighter)

1. Real current stack (Vite? Next? plain HTML)? This changes the setup steps.
2. Actual CSS tokens and fonts on the live site. Do you want to keep them exactly?
3. Audience: recruiters, freelance clients, or both? (Controls how flashy vs. fast.)
4. Do real demos or numbers exist for any project?
5. Is ClimForge appearing on this site, linking out, or separate?
6. Time budget: weekend, two weeks, a month?
