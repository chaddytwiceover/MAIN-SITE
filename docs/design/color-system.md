# Color System: Neorealist

The site is styled as a physical artifact: unbleached paper, carbon ink, archival prints and charcoal hardware, lit from directly above. Tokens are defined once in `:root` in `src/app/globals.css`; `tailwind.config.ts` mirrors them.

## Surfaces

| Token | Value | Use |
| --- | --- | --- |
| `--bg-canvas` | `#F0ECE4` | Page background (raw plaster / newsprint) |
| `--bg-surface` | `#F8F6F1` | Raised plates: cover, catalog entries, profile links, secondary buttons |
| `--bg-recessed` | `#E5E0D6` | Pressed wells around game stills |
| `--bg-dark-slab` | `#181816` | Hardware blocks: game player, pressed disc, skip link |

## Ink

| Token | Value | Contrast on canvas | Use |
| --- | --- | --- | --- |
| `--ink-primary` | `#161614` | 15:1 | Headings and body copy (never pure black) |
| `--ink-secondary` | `#545049` | 6.8:1 | Supporting copy, metadata, captions, footer |
| `--ink-muted` | `#7C776E` | 3.8:1 | Decoration only: fails WCAG AA for small text |
| `--ink-on-dark` | `#ECE8E0` | — | Text on `--bg-dark-slab` and on the signal accent |

## Signal accents

- `--accent-signal` `#B53E2A` (oxidized terracotta): primary buttons, current navigation item, focus ring, link hover, the masthead period. `--ink-on-dark` on it measures 4.7:1.
- `--accent-signal-hover` `#963120`: primary button hover and border.
- `--accent-olive` `#3F4E3E`: reserved for utility status.

## Light and elevation

- Borders: `--border-hairline` for plates, `--border-strong` for rules and secondary buttons.
- `--highlight-top` adds the 1px top edge that light from above catches on a raised plate.
- `--recess-shadow` presses a surface in: wells and buttons in their `:active` state.
- `--shadow-raised` (plates) and `--shadow-button` (buttons) are short and crisp. No soft floating shadows.

## Geometry and type

- `--radius-sharp` (2px) for buttons and wells, `--radius-plate` (4px) for plates. No pill shapes.
- `--font-display`: Instrument Serif, for the masthead, page headings and entry titles.
- `--font-sans`: Inter, for body copy.
- `--font-mono`: IBM Plex Mono, uppercase with light tracking, for navigation, buttons, captions and dates.

All three are served from `public/fonts/` with their OFL licenses.

## Not used

Neon glows, mesh gradients, purple or indigo accents, frosted glass (`backdrop-filter`), pill-shaped containers, soft drop shadows, isometric or clay illustrations, and wave dividers.
