# DESIGN.md

Source of truth: `src/styles/globals.css` (Tailwind v4 `@theme inline`). Values below are extracted, not invented.

Two layers: the public pages (home, products, white paper, Workforce, workers, blog index, guides, compare, changelog, about, security) use the **homepage look** in `src/styles/home-base.css`, `workers.css` and `site.css`. Community, library, docs, build-first and legal pages use the Tailwind tokens below. New public pages belong in `src/app/(site)`.

## Homepage look

- Pictures: small robots on a walnut desk in sunrise light (`public/images/site`, `public/images/workers`). No monkeys on new pages.
- Buttons: ember `#C2410C`, white text. One filled button per group.
- Headings: Satoshi 200, with the point of the sentence in `<b>` at 700. No small all-caps labels above sections.
- Lists are ruled rows (`st-rows`), not card grids. Dark (`st-night`) and peach (`st-peach`) bands mark the one or two moments that matter.
- `PageHero` opens a page with a picture, `PageTop` a page that is mostly text, `Terminal` shows commands, `HireUs` closes with the paid offer.
- Text is 15px or larger; body contrast at least 4.5:1.
- Every study cited in the white paper needs an entry in `src/content/whitepaper.ts`; a `Ref` to an unknown source fails the build.

## Color

| Token | Hex | Use |
|---|---|---|
| `--color-ivory` | `#FFFDF9` | base background |
| `--color-ivory-warm` | `#FAF7F0` | surface / section bg |
| `--color-ivory-parchment` | `#F5F0E8` | recessed surface |
| `--color-ivory-linen` | `#EDE5D8` | borders / dividers |
| `--color-espresso` | `#2A2318` | primary ink (headings, body) |
| `--color-espresso-deep` | `#1a1208` | dark section backgrounds (e.g. closing CTA) |
| `--color-gold` | `#C8A97E` | accent, links, borders |
| `--color-gold-dark` | `#8B6914` | accent-strong, CTA hover, primary brand accent |
| `--color-gold-bronze` | `#8B7355` | secondary text on nav/links |
| `--color-gold-warm` | `#B8956A` | secondary accent |
| `--color-gold-muted` | `#8A6533` | tertiary accent |
| `--color-ember` | `#C2410C` | buttons |
| `--color-ember-deep` | `#9A330A` | button hover |

Strategy: **restrained**: ivory/espresso neutrals carry the page, gold is the single accent family (~10% of surface), used for links, CTAs, borders, and the closing-CTA dark-espresso section as the one committed moment per page.

Existing per-project accent hexes (from `src/lib/projects.ts`) are also gold-family: `#8B6914`, `#C8A97E`, `#B8956A`, `#A07840`: new features should draw from this same ramp rather than introduce a new hue.

## Typography

- Sans: **Satoshi** (`--font-satoshi`, local, weights 200/400/500/700): body and UI text.
- Mono: **JetBrains Mono** (`--font-jetbrains`, Google Font): anything code/command/CLI-shaped, and small technical labels.
- Label tracking: `--tracking-label: 0.25em` for uppercase micro-labels (used sparingly: see anti-reference on eyebrows in PRODUCT.md).

## Motion

- `fadeInUp` keyframe (12px translate + opacity) for standard reveals.
- `pulse-dot` for attention-getting live-status accents: used sparingly, not on every element.
- `html { scroll-behavior: smooth }` site-wide.
- Homepage gates its slide animations for reduced motion; new sections must do the same via `@media (prefers-reduced-motion: reduce)`.

## Existing component patterns to reuse

- **`ProjectPageLayout` / `ProjectHero`** (`src/components/projects/`): used only by the MonoClip and MonoTask pages.

## Shadows

`--shadow-soft: 0 4px 24px rgba(42,35,24,0.04)`, `--shadow-soft-lg: 0 8px 32px rgba(42,35,24,0.06)`: soft, low-opacity espresso-tinted shadows only. No hard drop shadows.
