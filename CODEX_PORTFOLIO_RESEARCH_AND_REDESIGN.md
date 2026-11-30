# CODEX MASTER TASK — Research, Reimagine and Implement My Developer Portfolio

> **Mode:** Autonomous research + design engineering + implementation + browser QA.  
> **This is an execution brief, not a request to write another plan.**  
> **Repository:** https://github.com/Ratnadeep-2007/static_portfolio  
> **Current separate Hatchable concept (for comparison, not an unquestionable target):** https://ratnadeep-systems.hatchable.site  
> **Project owner:** Ratnadeep Patil  
> **Desired result:** A genuinely distinctive, professional AI/software engineer portfolio inspired by the *craft and interaction principles* of exceptional creative-developer websites, without visually copying them.

---

## 0. Your assignment and non-negotiable rules

You are Codex acting as a **researcher, creative director, interaction designer, frontend engineer, and QA engineer**. Research the references below on the live internet, analyze their *actual* UI patterns and behavior in a real browser, then **modify and run the portfolio**, test it, refine it and deliver working code.

**Do not stop after producing an audit, design proposal, pseudo-code, screenshots, or mockups. Implement the redesign.** If an external site cannot be loaded or automated, document that limitation and use credible screenshots, archived captures, articles, and publicly available demonstrations to support a bounded analysis. Never claim you observed interactions you could not verify.

Non-negotiable style constraints:

- **No generic AI-looking design:** no gradients, purple/blue neon glows, glassmorphism, random floating blobs, particle backgrounds, dashboard-card spam, feature-checklist landing-page motifs, emoji-heavy decoration, or excessive pill badges.
- **No plagiarism:** learn the design logic, composition, motion principles and techniques; do not copy any reference site's code, assets, brand identity, proprietary typefaces or distinctive finished composition without a clear compatible license and authorization.
- **One exceptional, meaningful interactive centerpiece** that shows engineering skill and relates to systems, provenance, project memory or AI. If Three.js cannot demonstrably improve the result, use an equally original SVG/Canvas/CSS interaction instead.
- Favor deliberate typography, exact alignment, whitespace, authentic project screens/diagrams, custom visual identity and polished micro-interactions over unnecessary complexity.
- Preserve the existing portfolio's real information: name, bio, projects, links, internships, education, contact, original downloadable résumé, and accessible navigation. Reconcile data from the repository and linked project READMEs; do not invent credentials, skills, metrics, achievements, clients, statistics or system capabilities.
- **Never commit credentials, API keys or private materials.** Never modify or push `main` without explicit authorization. Do the work in a new branch such as `portfolio-v3-research-redesign`.
- Use actual content and user projects, not lorem ipsum or fabricated mock customer data.
- Respect reduced-motion preferences, keyboard access, focus states, touch input, reasonable loading times, responsive behavior and semantic HTML.
- Provide final working instructions and evidence of testing. Do not claim a test passed if it was not run.

## 1. References — inspect these first, in depth

**Required primary references**

1. **Yoichi Kobayashi — https://www.tplh.net/**  
   Investigate the atmospheric dark palette, typography, hierarchy, custom 3D/canvas work, progressive disclosure, transitions, hover feedback, navigation and how motion creates a coherent personal identity. Determine which elements are genuinely real-time renderings vs transitions. Do not clone its signature 3D object or branding.
2. **Kiran Naragund — https://kirannaragund.com/**  
   Investigate the playful browser/Google-like entry experience (if still present), developer storytelling, section architecture, color contrast, onboarding, navigation and how personality is expressed. Judge its relevance carefully: do not turn this portfolio into a parody search page just because that gimmick exists.
3. **Dennis Snellenberg — https://dennissnellenberg.com/**  
   Study oversized type, typographic pairing, image direction, split content, project-list/thumbnail behavior, cursor-follow previews (if present), nav overlay and rounded/magnetic action buttons (if present), page transitions, speed, whitespace and rhythm. Copy *principles*, not precise layouts or animation source.

**Required secondary references**

4. **Rauno Freiberg — https://rauno.me/** — restrained composition, craft in small interaction details and focus behavior.
5. **Emil Kowalski — https://emilkowal.ski/** — motion restraint, strong engineering credibility, interaction clarity and project-first storytelling.
6. **Bruno Simon — https://bruno-simon.com/** — portfolio-as-interactive-experience, Three.js craft, controls, progressive loading and performance tradeoffs. Do **not** reproduce the driving game.
7. **Paco Coursey — https://paco.me/** — distilled content and sparse visual hierarchy.
8. **Robby Leonardi — https://www.rleonardi.com/interactive-resume/** — personal narrative through interaction (conceptual inspiration; do not replicate the side-scrolling format).

Optional high-quality discovery sources: https://www.awwwards.com/websites/portfolio/ , https://www.cssdesignawards.com/ , https://www.hoverstat.es/ , https://www.landing.love/ , and well-maintained GitHub demos. Use credible recent examples, not generic “top 10 portfolios” articles as the sole evidence.

### 1.1 How to research

Use browser automation or interactive browsing (Codex browser / Playwright / Puppeteer if available) to inspect **at least desktop 1440 × 900, tablet ~768 × 1024 and mobile 390 × 844**. For each site, observe and record:

- Initial appearance and loading state; visual identity, font families, type scale, color values, alignment/grid, spacing and density.
- Header, hero, intro, work display, project detail, about, résumé, contact, footer.
- Motion events triggered by **page load, scrolling, section entry, mouse move, hover, click, drag, keypress, viewport resize**, and navigation.
- Interaction anatomy: UI state, trigger, start/end visual state, easing, approximate duration, cursor behavior, accessibility alternative and what it achieves for users.
- Layout responsive changes: reorder, stack, hide, simplify, reduce animation, navigation adaptation.
- Any observed performance, flicker, layout shift, motion-sickness or navigation issue.
- What makes the experience distinctive *and what would be a mistake to copy*.

Create `docs/reference-audit.md` with a compact table per reference and annotated, independently captured screenshots where allowed. Clearly distinguish **directly observed** from **inferred** behaviors. Include original source URLs and an access date. Screenshots are for private research and documentation, not published as other creators' portfolio artwork without permission.

Also inspect **at least 5 live examples of original, open-source interaction techniques** using the sources in Section 2, select only a small number worth adapting, and explain why.

## 2. Free internet code, Three.js and licensing protocol

You are **allowed and encouraged** to search for legitimate, freely available code and design-engineering techniques, including:

- https://threejs.org/ and https://threejs.org/examples/ — official Three.js demos and docs.
- https://github.com/mrdoob/three.js — source, examples and licensing information.
- https://tympanus.net/codrops/ — creative development tutorials and demos (check the license of the *specific* demo/repository).
- https://github.com/pmndrs/react-three-fiber and https://docs.pmnd.rs/react-three-fiber/ — React renderer for Three.js; use only if React architecture is justified.
- https://gsap.com/ and https://github.com/greensock/GSAP — scroll and timeline motion; verify current license and feature terms for intended use.
- https://github.com/darkroomengineering/lenis — optional scroll smoothing; do not introduce it unless necessary and accessibility is retained.
- https://motion.dev/ — animations; verify installation and usage requirements.
- https://github.com/oframe/ogl — lighter WebGL alternative if appropriate.
- https://github.com/sindresorhus/awesome — inspiration directories only; evaluate linked packages individually.

**Every third-party dependency, demo, snippet, asset, icon and font needs a license check before use.** Prioritize original code and permissive MIT, Apache-2.0, BSD, ISC or CC0 material as appropriate. **“Free to view” does not imply “free to copy.”** Credit authors when required, retain notices where applicable, and document what was adapted in `THIRD_PARTY_NOTICES.md`. If a repository has no clear license, treat its code as *not reusable*; you may still learn a general idea and independently implement it. Verify image, icon and font licenses separately from source-code licenses. Avoid bringing license obligations that are incompatible with this portfolio's release model.

When searching code, favor **well-maintained, simple examples** over flashy, abandoned demos. Understand each borrowed technique and adapt it rather than pasting a pile of dependencies. Do not silently import CSS/JS from another live website.

## 3. Audit the current repository before replacing anything

1. Fetch and inspect the full `Ratnadeep-2007/static_portfolio` repository (branches, `index.html`, assets, existing scripts, links, visual components). Current original implementation is a single large HTML file with inline styles, JS, WebGL and an embedded PDF résumé. **Verify the current state; do not assume this has remained unchanged.**
2. Examine its original visual, content, behavior, metadata, responsive rules and accessibility support.
3. Inspect **the linked GitHub project READMEs** before writing case-study copy:
   - https://github.com/Ratnadeep-2007/Synora
   - https://github.com/Ratnadeep-2007/ContextGurd
   - https://github.com/Ratnadeep-2007/TermWise-AI
   - https://github.com/Ratnadeep-2007/face-web-blockchain
4. Look for other meaningful public projects or real internship artifacts only if verifiable. Preserve existing facts when uncertain and mark unverifiable details for user review rather than making up content.
5. Review the optional Hatchable V3 site as a **previous design experiment** if accessible. Its charcoal/copper/ivory styling and evidence pipeline are a starting point to evaluate, **not** something you must clone. The private Hatchable site may require sign-in or a fresh preview link; do not try to bypass access controls.
6. Before editing, create `docs/content-inventory.md` (content and links to preserve), `docs/current-audit.md` (code and design issues), and a clearly scoped implementation plan. Then **proceed to coding in the same task**.

## 4. Visual identity and design art direction

Build an **editorial software-engineer portfolio with a genuinely crafted interactive system study**.

### Proposed baseline palette (adjust only with a documented design reason)

| Token | Starting value | Purpose |
|---|---|---|
| Dark charcoal | `#171614` | Dark surfaces, hero and selected work |
| Near-black | `#11100F` | Deep emphasis, footer |
| Warm ivory | `#EEE9E1` | Paper-like contrasting sections |
| Warm white | `#F5F1EA` | Text on dark material |
| Copper | `#DBA77A` | Very limited interactive emphasis |
| Quiet border | `#393530` | Rules, separators and schematic lines |

Solid colors only. **Zero CSS gradients** (including disguised glowing gradient backgrounds). Shadows should be minimal and physically credible. No decorative noise texture unless its purpose is explicitly justified. A more monochrome variant is acceptable if stronger. Do not blindly force the palette if comparative research provides a better cohesive alternative while still meeting user preferences.

### Typography

- Use a beautiful, legible, licensed contemporary sans-serif for primary display/body text (examples: Manrope, Geist, Inter Tight, Space Grotesk; compare rather than dumping multiple fonts onto a page).
- Use one restrained serif or italic accent *only when compositionally useful* (e.g. Instrument Serif).
- Use one mono family (e.g. IBM Plex Mono or DM Mono) for small technical labels, section indexes and diagram annotations.
- Oversized hero name, but with **actual readable contrast and no accidental word clipping**. Carefully tune kerning, line-height and fluid type across widths.
- Do not imitate another designer's proprietary display font.

### Composition

- Grid-driven editorial rhythm; use negative space intentionally.
- Alternate dark and warm-light material sections for contrast *only where the narrative benefits*.
- Use real case-study screenshots and original system diagrams rather than generic illustration stock art.
- Make **Synora and ContextGuard the strongest technical stories** without inventing product statistics or suggesting non-existent live integrations.
- Only one standout complex interaction on the landing page; other motions should be subtle and coherent.
- Every interactive icon/button needs a real behavior and obvious focus/touch state.

## 5. Concrete component decomposition

Implement the following as maintainable components/files; adapt the exact file framework to what is suitable for the repository and hosting target:

| Component | Expected anatomy | Behavior |
|---|---|---|
| `SiteHeader` | Unique wordmark, work/about/contact links, responsive navigation | Hover underline/contrast, active section indication, keyboard and Escape support, mobile menu with proper aria attributes |
| `HeroEditorial` | Large name, clear discipline statement, precise scroll cue | Controlled entry reveal, no persistent motion that fights reading; strong composition on phones |
| `WorkIndex` | Meaningful index, numbered case studies | Anchor navigation that does not cover section headings |
| `ProjectShowcase` | Large original artwork or real screenshot, summary, tech, role, repo/demo links | Project visual reacts subtly to hover/focus; touch always works; full clickable link affordance |
| `SystemExplorer` | One original interactive model of project-memory/evidence flow | Meaningful state changes triggered by clicking/tapping/keyboard, content and graphic synchronized |
| `ProjectDetail` | Problem, context, contribution, architecture, actual UI, tradeoffs, links | Informative, responsive content; optional visual state reveals, not decorative bloat |
| `AboutEditorial` | Short biography, principles, skills, profile evidence | Clear scannability, no fake experience claims |
| `ExperienceTimeline` | Existing internships, roles and education | Accessible reading order, simple table/timeline interaction only if useful |
| `ResumeDownload` | Real local PDF asset | Downloads the genuine résumé without giant base64 in HTML |
| `ContactSection` | Email, GitHub, LinkedIn | Copy email with success/error feedback; `mailto` fallback |
| `Footer` | Brand, year, top link | Functional and unobtrusive |
| `MotionProvider` / utility | Reduced-motion handling, observers, cleanup | IntersectionObserver reveals must not hide content if JS fails |
| `SEOHead` | Titles, descriptions, OG images, favicon, canonical metadata | Unique metadata for each case-study route |

Do not expose an unsupported “live demo” link. Distinguish diagrams and conceptual examples from live functioning AI services.

## 6. The interactive centerpiece — options and selection criteria

**The visual must explain something about engineering.** Evaluate at least three directions, choose the strongest, implement it and document why:

**A. Evidence → Context → Decision (recommended)**  
An original interactive system diagram inspired by the user's project themes: source inputs arrive as discrete entities; they connect to a memory/context layer; selected evidence is routed to an inspectable decision/output. Mouse movement may tilt or subtly affect the schematic; click and keyboard selection change states, provenance and detail text. Use actual conceptual data clearly labeled as illustrative. A lightweight Three.js scene could use geometry, orthographic camera, edges, typographic HTML overlays and raycasting for selection, but **do not force 3D** if semantic 2D interaction is more convincing.

**B. Project Architecture Atlas**  
A spatial canvas where visitors navigate four real projects through a shared overview and click to inspect architecture layers. Static/Canvas SVG fallback is required. Avoid turning it into a heavy dashboard or copying Synora's UI itself.

**C. Technical artifact / kinetic typographic object**  
An original geometric sculpture or typographic system that reacts to cursor movement and reveals project-specific information. Design a concept tied to evidence, memory or engineering rather than arbitrary ornamental knots. Keep accessible text independent of the visual.

### Three.js / WebGL engineering requirements (when selected)

- Prefer modern, stable Three.js ES module imports; pin dependency versions.
- Decide **vanilla Three.js vs React Three Fiber** based on app complexity. A simple static portfolio need not become a massive React app.
- Design geometry, lighting, materials and composition from first principles. Avoid generic chrome balls, glowing particles, spinning torus knots and sci-fi HUD overlays.
- Handle device pixel ratio with a sane cap (e.g. 1.5–2 depending on device), resize observers and constrained animation loops.
- Limit expensive shadows, post-processing, large textures and geometry complexity.
- Avoid unnecessary continuous rendering; stop/pause when off-screen, page hidden, or reduced-motion is enabled. Dispose of WebGL resources on teardown.
- Show readable, useful content **before** the WebGL module downloads, if WebGL is unavailable or context creation fails, and on low-power/mobile devices.
- Native keyboard controls, descriptive HTML content and focus order must remain functional without the canvas.
- Ensure the canvas is not unintentionally intercepting scroll/touch events.
- No automatic audio, no auto-play cinematic preloader, no scroll-jacking.

## 7. Motion specification — implement deliberately

Create `docs/motion-spec.md` with event, trigger, duration, easing, initial state, final state, reduced-motion alternative and implementation owner for every significant animation.

Suggested reference targets (adapt after direct tests):

| Event | Suggested treatment | Timing target |
|---|---|---|
| Nav/button hover | Border/text/color and tiny arrow offset | ~120–220 ms |
| Hero introduction | Subtle masked or opacity/translate reveal, staggered but short | ~450–750 ms total |
| Section entry | Reveal content by a very small vertical offset and opacity | ~300–550 ms |
| Project visual hover | Small translate/scale or preview shift, not continuous zoom | ~200–350 ms |
| 3D pointer response | Damped and restrained, limited range | Responsive, not sluggish |
| System selection | Clear state change in scene + explanatory panel | ~180–350 ms |
| Mobile menu | Direct, reliable reveal and close | ~180–300 ms |
| Navigation transitions | Optional; preserve back/forward, focus and URL semantics | Keep short and useful |

Do not add fake loading screens just to display an animation. Respect `prefers-reduced-motion`, and avoid parallax that makes text difficult to read. Animations should communicate state, connection or hierarchy rather than showing off a library.

## 8. Case-study structure — show work, not decoration

For each of the four existing main projects, build a polished evidence-backed page:

1. Name, role/discipline and one-sentence real outcome/problem.
2. The actual user/engineering problem and constraints.
3. System architecture / input-process-output diagram based on verified source code or README.
4. Actual interface screenshots or existing project visuals. If not available, make an explicitly labeled **conceptual illustration** and do not present it as a product screenshot.
5. Specific implementation decisions and tradeoffs.
6. Verified tools/stack and source links.
7. What works, what is experimental, and honest limitations.
8. Links to source, related project and back to selected work.

Check whether public GitHub repos contain images, screenshots, architecture images, diagrams or demos that can be locally imported or linked according to license/ownership. **Do not use random web imagery as a fabricated screenshot.**

Preserve any legitimate résumé link and work experience present in the old portfolio. Extract the original embedded PDF to an asset if needed; do not silently lose it.

## 9. Engineering plan and architectural choices

Inspect the current site's actual setup before choosing a framework. Preferred possibilities:

- **Static and lean:** Astro for content/case studies, semantic HTML/CSS and isolated Three.js module; excellent for static deploys.
- **Equally valid:** Vite + modular vanilla TypeScript + static HTML routing, if simple and faster to maintain.
- **React/Next only if justified** by interactive complexity, available infrastructure and practical gains.

Whatever you choose:

- Separate structured project content from components and layout code.
- Keep portfolio content editable without digging through a 200 KB inline HTML file.
- Use optimized local assets, responsive images, descriptive alt text and sensible preload strategy.
- Use stable public dependencies, and avoid embedding entire PDF/large image files as base64 in HTML.
- Supply `npm install`, `npm run dev`, `npm run build`, and `npm run preview` (or documented equivalents).
- Do not add a backend or database to a static portfolio without a clear need.
- Build page-specific Open Graph metadata, sitemap, robots.txt, semantic headings, canonical URLs and a descriptive favicon.
- Add tests for critical interactions, links, route navigation and responsive overflow.
- Verify fonts load; avoid relying on user machine's unavailable local fonts.

## 10. Step-by-step execution — actually finish the work

**Phase 1 — Baseline**
- Inspect repository, preserve content, create a new working branch and capture baseline screenshots.
- Inventory project facts and existing features; document what cannot be confirmed.

**Phase 2 — Internet research**
- Inspect the eight reference portfolios and relevant source/tutorial material with a browser.
- Document the actual component anatomy, color/typography tokens, responsive layouts, interaction behavior and motion.
- Find at least five compatible demo/repository candidates. License-check each. Select up to two or three techniques you will adapt, not copy blindly.

**Phase 3 — Art direction**
- Make a clear design decision with visual tokens and a concise rationale.
- Optionally render 2–3 quick local prototypes to compare; choose one based on evidence and user constraints. Do not stop for approval unless a genuinely blocking choice or credential is required.

**Phase 4 — Implementation**
- Build or refactor actual site components; implement the chosen original system interaction.
- Implement hero, work list, four case studies, about, experience, résumé and contact.
- Recreate any external snippet *only within its license*; add third-party notices.

**Phase 5 — Browser QA and refinement**
- Run the site and compare against the research-based design standards.
- Test desktop 1440px and 1920px, laptop 1024px, tablet 768px, mobile 390px and 320px.
- Check hover, click, keyboard, Escape, active states, back/forward, focus, PDF, contact links and all case-study routes.
- Simulate reduced motion, touch, slow network and WebGL-disabled fallback.
- Capture new screenshots and fix issues uncovered by them. Iterate **at least one full visual QA cycle** after the first implementation.

**Phase 6 — Final handoff / deployment**
- Run build and tests. Commit work to the new branch with readable messages; do not push to `main`.
- If GitHub deployment is configured and authorization permits, publish a preview or prepare a PR. **Do not silently deploy to a live production domain** unless user explicitly requested deployment there.
- If Hatchable deployment is requested and available, verify compatible static output and publish there; do not assume the GitHub repository is automatically synced with Hatchable. Report exact destination and public/private visibility.
- Deliver working code, screenshots, a summary of modifications, sources and licenses, test logs and precise instructions for reviewing and merging.

## 11. Acceptance criteria — definition of done

A result is **not done** if it is only a design plan, looks like a generic template, relies on broken links, adds dramatic effects without reason, removes existing valid content, or fails on phones.

Pass all of these before declaring success:

- [ ] At least 8 references studied with direct observations or clearly labeled limitations; URLs and dates recorded.
- [ ] At least 5 open-source demo techniques investigated; selected techniques have license and attribution documented.
- [ ] A coherent, original design system: typography, solid colors, spacing, layout, borders, imagery and motion.
- [ ] No gradients, excessive glow, stock AI visuals, ornamental random 3D objects or borrowed proprietary design assets.
- [ ] One impressive, **meaningful** interaction that works with pointer, keyboard and touch, and degrades gracefully without WebGL.
- [ ] All 4 verified case studies implemented with real source links and clear boundaries between working features and conceptual visuals.
- [ ] Original bio, verified skills, experience, contact, GitHub/LinkedIn and downloadable résumé preserved.
- [ ] No horizontal overflow at 320, 390, 768, 1024, 1440 or 1920px.
- [ ] Keyboard, focus, heading hierarchy, contrast and reduced-motion behavior reviewed.
- [ ] No broken routes, image files, font files, script errors or dead interaction controls.
- [ ] Measured performance (Lighthouse or equivalent) with realistic improvement suggestions; avoid promising fixed scores not observed.
- [ ] Local build and automated tests pass with actual commands/results logged.
- [ ] At least one visual QA revision performed after first implementation.
- [ ] Working code committed on new branch, without modifying `main`.

## 12. Required output files and final reply format

In the repository, produce:

- `docs/reference-audit.md` — source-grounded per-site component/theme/motion comparison with evidence.
- `docs/current-audit.md` and `docs/content-inventory.md` — existing code/content analysis and preservation checklist.
- `docs/design-system.md` — selected fonts, colors, spacing, grids, component states and original direction.
- `docs/motion-spec.md` — trigger/state/easing/duration/reduced-motion matrix.
- `docs/threejs-decision.md` — candidates, choice, purpose, architecture, fallback and performance budget. If not using Three.js, explain why.
- `THIRD_PARTY_NOTICES.md` — third-party library, tutorial, asset license and credits, or explicitly say no third-party code was copied.
- `docs/qa-results.md` — tested viewport/device conditions, accessibility, build/tests, screenshots, failures and repairs.
- **Actual working portfolio source**, assets and build configuration.

End your final user-facing response with a concise overview of:

1. What you researched and what principles you adopted (with source links).
2. What you actually built and the centerpiece's behavior.
3. What open-source techniques you used, their licenses and attributions.
4. What content from the original portfolio was preserved.
5. Commands/tests executed and what passed/failed.
6. Branch/commit/preview or deployment URLs and any remaining limitations.

**Do the research and ship a better website—not another generic portfolio template or a research-only report.**
