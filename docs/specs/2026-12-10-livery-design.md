# livery: design

_lock it, pair it, ship it_

Date: 2026-12-10 · Status: reviewed, awaiting Nadeem's approval

## Intent

Free palette tools (Coolors, Figma's generator) shuffle random palettes. None of them let you start from a colour you have already chosen, say a brand orange `#FC7112`, and build several distinct options around it for different energies and audiences, with a reason for each and a view of real type on it.

livery does that. You give it a starting colour (or ask for a random one) and a brief made of mood and audience tags. It returns several five-colour palettes, each named, explained, scored for readability, and shown as live copy in a free font pairing you can change. It is a tool for Nadeem's own brand and design-system work, not a client presentation tool.

It runs entirely in the browser, locally with `npm run dev` or from GitHub Pages at `kiyanwang.github.io/livery/`.

## Goals

- Start from one or more locked colours, or from nothing (random).
- Produce several palettes per brief that differ in energy and audience, each with a name and a two-to-three sentence "why" that refers to the actual colours.
- Show every palette as real copy (heading, body, button, card) in a chosen Google Fonts pairing.
- Show whether text/background pairs are readable (WCAG 2.x contrast, AA and AAA).
- Export a palette as CSS variables, a Tailwind theme or design tokens, copy single hex values, and get a 50–900 tint scale per colour.
- Save palettes in the browser and come back to them.

## Non-goals (for now)

- AI-written descriptions or free-text briefs. Descriptions are rule-based templates.
- Accounts, sync, or any backend.
- Extracting colours from an image or logo.
- Client-facing output: PDF export, shareable presentation pages.
- Mobile layout. Desktop-first, like the SketchyBar Configurator (`<meta name="viewport" content="width=1280">`).
- Colour-blindness simulation (a candidate for later).

## Anti-goals

Things that would make it a failure even if it technically works:

- **A locked colour that changes.** If you lock `#FC7112`, every palette contains exactly `#FC7112`, never a "close" value.
- **Muddy or near-duplicate palettes.** Five colours where two are hard to tell apart, or dull greys passed off as "calm".
- **Descriptions that are generic filler.** "This palette is versatile and modern" with no reference to the colours or the audience.
- **Readability presented as fine when it isn't.** Every text/background pair shown in a specimen must carry its real contrast result.
- **Directions that all look alike.** The 4–6 directions shown for one brief must be visibly different from each other.

## Constraints

- **Static app, no backend.** Vite + React, plain CSS with design-token variables, the same stack and conventions as the sibling `../sketchybar-configurator` (read its `vite.config.js`, `src/styles.css`, `src/components/InspectorControls.jsx`, `.github/workflows/deploy.yml`).
- **Repo:** `git@github.com:kiyanwang/livery.git`, public, created by Nadeem and still empty. The local folder stays `brand-generator`. Pages isn't switched on yet. It needs to be set to "GitHub Actions" as the source, either in the repo's Settings → Pages, or with `gh api -X POST repos/kiyanwang/livery/pages -f build_type=workflow` (only with Nadeem's go-ahead).
- **`base: './'`** in `vite.config.js` so the build works under any subpath.
- **Deploy: change, merge or push to `main`, and the live site updates.** Use the same GitHub Actions workflow as the configurator (`.github/workflows/deploy.yml`: `npm ci`, `npm test`, `npm run build`, upload `dist/`, `actions/deploy-pages`), triggered on push to `main` and by hand (`workflow_dispatch`). Failing tests block the deploy. The repo's Pages source must be set to "GitHub Actions" (the configurator's `build_type` is `workflow`). Do not use the older `gh-pages` branch method that `kiyanwang.github.io` and `dotfiles` use. Use Node 22 in CI, not 20.
- **Fonts** come from Google Fonts at runtime, all under open licences (OFL or Apache). The app needs a network connection for brand fonts; without one, specimens fall back to system fonts and say so.
- **Storage** is `localStorage` only.
- **No tool attribution or co-author lines** anywhere: README, code comments, commit messages, PR text.
- **Lean README**: centred wordmark, tagline, one-line description, run locally, deploy. Nothing like the configurator's long README.
- **App chrome** is dark and neutral (configurator style) so the UI never competes with the palettes being judged.

## Approaches considered

1. **Colour-theory rules.** One palette per classic harmony (analogous, complementary, split-complementary, triadic, square, monochromatic) derived from the locked colour, with mood tags shifting lightness and chroma. Simple and predictable, but palettes are labelled by geometry rather than energy or audience, and descriptions can only explain theory.
2. **Curated brand directions.** A hand-written library of named directions (recipes) tagged by mood and audience, ranked against the brief. Closest to "different energy, different audiences, with a why"; costs more writing up front and variety is bounded by the library.
3. **Generate and score.** Hundreds of random candidates around the locked colour, scored against the brief, top diverse few shown. Most variety, but descriptions can only report measurements and quality is harder to control.

**Chosen: 1 and 2 together, with 3's scoring and randomness inside both.** Nadeem picked this. Option 1's harmony maths is the engine under option 2 anyway, so exposing it as its own view is cheap. Option 3's candidate scoring is what makes each regenerate produce a good palette within a recipe's limits rather than a raw random one.

## The design

### Layout

Same three-pane shape as the configurator.

```
┌ livery ─────────────── [Generate] [Saved] ─────────────── [Export] ┐
├───────────────┬───────────────────────────────────┬────────────────┤
│ BRIEF         │ [Directions] [Harmonies]   ⟳ space│ INSPECTOR      │
│               │                                   │                │
│ Locked        │ ┌ Confident Corporate ── 92% ───┐ │ Selected card  │
│ 🔒 #FC7112  × │ │ ■ ■ ■ ■ ■   roles + hex + 🔒   │ │ Font pairing ▾ │
│ + add colour  │ │ Why: the deep navy steadies…  │ │ Sample copy    │
│ [Random]      │ │ ┌ specimen ────────────────┐  │ │ Surface: L / D │
│               │ │ │ Heading in Sora          │  │ │ Contrast grid  │
│ Mood          │ │ │ Body copy in Manrope…    │  │ │ Tint scales    │
│ ◉energetic    │ │ │ [Button]  [card]         │  │ │ [Save] [Export]│
│ ○calm …       │ │ └──────────────────────────┘  │ │                │
│ Audience      │ └───────────────────────────────┘ │                │
│ ◉corporate …  │ ┌ Bold & Playful ── 88% ────────┐ │                │
│               │ │ …                              │ │                │
└───────────────┴───────────────────────────────────┴────────────────┘
```

- **Top bar:** logo, name, view switch (Generate / Saved), Export for the selected palette.
- **Left, Brief:** locked colours, Random button, mood tags, audience tags.
- **Centre:** tabs for Directions and Harmonies, a grid of palette cards (two columns), regenerate button (also the space bar).
- **Right, Inspector:** details and controls for the selected card.

### The brief

- **Locked colours: zero to three.** Add one with a hex field plus a native colour picker, or by clicking the lock on any swatch in any card. The first locked colour is the **primary**. Remove with ×; drag to reorder (so a different lock becomes primary).
- **No locks:** each regenerate picks a random primary (random hue; lightness and chroma drawn from a range that produces usable brand colours, roughly L 0.55–0.75, C 0.10–0.20 in OKLCH), and the UI shows that primary with a lock button so you can keep it.
- **Random button:** clears locks and regenerates.
- **Mood tags (multi-select):** energetic, calm, bold, playful, trustworthy, premium, warm, fresh, natural, minimal.
- **Audience tags (multi-select):** corporate, consumer, younger, older, broad.
- Changing the brief regenerates immediately.

### Palettes

Every palette has five colours with roles: **primary, secondary, accent, dark neutral, light neutral**. The two neutrals are the text and background colours for the specimen.

Locked colours keep their exact hex. The primary lock fills the primary role. Further locks are placed per recipe, in whichever of that recipe's remaining roles they fit best: hue and lightness distance to the role's target decide it, so very dark or very light locks usually land in a neutral role. Recipes with roles a lock can't fill sensibly score lower and drop down the ranking.

**Directions adapt to the primary; they never reject it.** The tool exists to build options around a colour already chosen, so the primary's distance from a direction's "typical" primary is not scored. A vivid orange in Calm & Clinical gets cool, airy neutrals and secondary, and the description tells you to use the orange sparingly. Which directions show is decided by the brief's tags plus candidate quality (readability, distinctness), not by how well the primary suits the direction.

**Directions tab.** A library of roughly 12–16 hand-written directions. Starting set (the builder may refine names and add to it):

| Direction | Character | Typical tags |
|---|---|---|
| Confident Corporate | primary against deep navy/charcoal, restrained accent | trustworthy, corporate, older, broad |
| Bold & Playful | saturated, high-chroma triadic | playful, energetic, younger, consumer |
| Warm Heritage | earthy, lowered chroma, warm neutrals | warm, trustworthy, older |
| Calm & Clinical | cool, airy, high lightness | calm, trustworthy, corporate |
| Premium Dark | near-black neutrals, primary as a jewel accent | premium, minimal |
| Fresh & Youthful | bright, light, analogous with a pop | fresh, energetic, younger |
| Natural & Grounded | greens and earth tones around the primary | natural, calm, broad |
| Minimal Mono | shades of the primary plus neutrals | minimal, premium, corporate |
| Energetic Contrast | complementary at full strength | energetic, bold, consumer |
| Friendly Approachable | soft, rounded, mid-chroma split-complementary | warm, playful, broad |
| Editorial | high-contrast neutrals, one strong colour | bold, premium, older |
| Tech Forward | cool neutrals, electric accent | fresh, bold, corporate, younger |

Each direction is one entry in a list (like the configurator's presets in `sb-presets.js`):

- id, name, mood and audience tags
- the harmony it builds on
- per role, a hue target that is either **relative** (an offset range from the primary, e.g. +150° to +210°) or **anchored** (an absolute hue range, e.g. navy 245°–265°, greens 130°–160°), plus target lightness and chroma ranges. Confident Corporate's navy and Natural & Grounded's greens are anchored; most harmony-based roles are relative.
- neutral temperature (warm, cool or tinted toward the primary)
- a default font pairing
- a description template (see below)

**Harmonies tab.** Six cards, one per harmony: analogous, complementary, split-complementary, triadic, square (tetradic), monochromatic. Mood tags still shift lightness and chroma. Descriptions explain the relationship and when it tends to work. There is no ranking here; all six always show. When extra locks break a harmony (orange plus teal on Monochromatic), the card still shows, built as close to the harmony as the locks allow, with a small note: "your locked colours bend this harmony". Square needs four hues and there are three colour roles, so its fourth hue tints the light neutral, which shows as a faintly coloured background.

### Generating and scoring

On every regenerate (and every brief change), for each recipe (direction or harmony):

1. Generate ~200 candidates by jittering the recipe's hue offsets, lightness and chroma within its ranges. Locked colours stay fixed.
2. Discard candidates that can't be shown in sRGB without visible clipping (map into gamut by reducing chroma, and reject if the reduction is large).
3. Score the survivors:
   - **Readability:** contrast of dark neutral on light neutral (want ≥ 7), and of the button text on the primary (want ≥ 4.5).
   - **Distinctness:** the smallest perceptual difference between any two of the five colours (OKLab ΔE); near-duplicates score badly.
   - **Mood fit:** how close the palette's average lightness, chroma and warmth sit to the targets implied by the selected mood tags.
   - **Recipe fit:** closeness to the recipe's own targets.
4. Keep the best candidate, avoiding one too similar to what that card showed last time.

**Ranking directions:** score each direction by how well its tags match the brief, plus its best candidate's score. Show the top 4–6. Skip a direction if its palette is too close to one already chosen, so the set stays varied. Each card shows its match score as a percentage.

Each card also has its own shuffle button, which regenerates just that card.

**Randomness is seeded.** One seed per regenerate produces the whole result, so the same brief and seed always give the same palettes. The brief and seed are written into the URL hash, so the main result of a regenerate can be bookmarked or reopened. Per-card shuffles and font overrides are not in the hash. Reopening a URL reproduces the regenerate, not later tinkering, and a future change to the direction library may change what an old URL shows. To keep a palette exactly, save it (below).

### Colour maths

All generation and scoring happen in **OKLCH/OKLab**. Equal steps look equal there, so tint scales come out even and lightness targets mean what they say. Contrast uses the WCAG 2.x relative-luminance formula on the final sRGB hex. Tint scales (50–900) keep the hue, step lightness evenly, and ease chroma down toward the ends. **The base colour appears in its own scale at its exact hex.** It takes the step whose even-spacing lightness it is closest to (often 500, but a pale colour might sit at 200), and the steps either side bend smoothly to meet it. That way `--color-primary` always equals one of `--color-primary-50…900`.

### Descriptions

Rule-based, two or three sentences, built from the direction's template with slots filled from the actual palette:

- **Colour names** come from the generated colours: a hue name ("orange", "teal", "navy"…) plus a modifier from lightness and chroma ("deep", "pale", "muted", "vivid").
- **Audience and mood phrases** come from the tags that matched.
- **Usage guidance** is per role: e.g. "keep the accent for calls to action".

Example: _"The deep navy steadies the vivid orange, so it reads as confident rather than loud: good for decks, reports and B2B sites. The pale sand background keeps long text easy on older eyes. Save the teal accent for calls to action."_

Harmony descriptions explain the relationship ("two hues opposite each other on the colour wheel…") and when it tends to work.

### Fonts

- About 15 curated heading/body pairings from Google Fonts, each tagged by mood (e.g. Sora + Manrope, Space Grotesk + Inter, Fraunces + Inter, DM Serif Display + DM Sans, Playfair Display + Source Sans 3, IBM Plex Sans + IBM Plex Serif, Bricolage Grotesque + Inter, Outfit + Figtree, Libre Baskerville + Lato, Syne + Inter, Archivo + Work Sans, Lora + Merriweather Sans, Poppins + Nunito Sans, Montserrat + Open Sans, Inter + Inter).
- Each direction has a default pairing; the inspector's pairing picker overrides it for the selected card.
- Fonts load on demand by injecting a Google Fonts CSS2 `<link>` the first time a pairing is used.

### Specimen

Each card shows a small specimen: a heading, a paragraph, a primary button, a secondary/outline button, and a small card using the secondary colour. The inspector has:

- **Editable sample copy:** heading and paragraph, defaulting to neutral placeholder text and shared across all cards.
- **Light/dark surface toggle:** swaps which neutral is the background.
- **Contrast grid:** every text colour on every background colour, with the ratio and AA/AAA pass marks. Normal and large text are judged separately.

### Export and save

- **Copy hex:** click any swatch.
- **Export modal (selected palette):**
  - **CSS custom properties:** a `:root { }` block with `--color-primary` … `--color-neutral-light`, plus `--color-primary-50` … `-900` for each colour when tints are included, plus `--font-heading` and `--font-body`.
  - **Tailwind theme**, two tabs:
    - **v4:** an `@theme { }` CSS block with `--color-primary-50…900` etc. and the font families.
    - **v3:** a `theme.extend.colors` / `fontFamily` object for `tailwind.config.js`.
  - **Design tokens JSON** in the W3C Design Tokens format (`$value` / `$type`), so it imports into Figma through Tokens Studio and into Style Dictionary. This replaces a home-made JSON shape. Colours are grouped by role with their tint steps, and fonts are `fontFamily` tokens. OKLCH values go in `$extensions`.
  - Each export can be copied to the clipboard or downloaded as a file.
- **Save:** stores the palette's **hex values as the source of truth**, plus its name, roles, font pairing, and the brief, seed and direction it came from (kept as context). The **Saved** view lists saved palettes as cards. You can open one in the inspector exactly as saved, rename it, delete it or export it. Restoring its brief into the generator is a separate "use this brief" action.

## What's decided vs left to the builder

**Decided by Nadeem:**
- name `livery`, logo, tagline
- for his own brand work
- rule-based descriptions
- a starting colour or random
- multiple palettes by energy and audience, each with a why
- font specimens with a picker
- approach 1 + 2 with 3's scoring
- no tool attribution or co-author lines
- lean README
- static and deployable to a GitHub Pages subfolder
- merge or push to `main` updates the live site
- repo `kiyanwang/livery` (public)
- exports: CSS variables and a Tailwind theme

**Proposed during design (Nadeem can change any of these):**
- lock-any-swatch instead of a single "primary" field; up to three locks
- tags rather than free text
- five roles
- 4–6 directions shown
- the starting direction list
- OKLCH maths
- seeded randomness with the URL hash
- desktop-only
- directions can anchor absolute hues (navy, greens) as well as offsets from the primary
- directions adapt to the primary rather than rejecting it; extra locks are placed per recipe
- Harmonies cards still show when locks bend them, with a note; Square's fourth hue tints the light neutral
- the base colour sits at its exact hex inside its own 50–900 scale
- a saved palette stores its hex values; the URL hash reproduces only the main regenerate
- Tailwind export in both v4 and v3 forms
- the JSON export uses the W3C design-tokens format

**Left to the builder:**
- exact scoring weights and thresholds
- the final direction and font lists
- colour-naming tables and description wording
- whether to hand-roll OKLCH conversion or use a small library such as `culori`, and keep the bundle small either way
- component breakdown, keyboard shortcuts beyond space
- test structure, following the configurator's Vitest + React Testing Library pattern

## Assets

The wordmark and icon drafted during design (`docs/specs/assets/wordmark.svg`, `docs/specs/assets/icon.svg`) become `docs/wordmark.svg` (README header) and `public/favicon.svg` plus the top-bar logo. Teal `#14b8a6` is livery's accent, for the logo and README badges only. The app chrome stays neutral.
