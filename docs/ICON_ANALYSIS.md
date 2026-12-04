# Icon Analysis — Module 1

Source archive: [`icons.zip`](../icons.zip) (uploaded by the project owner).

## Candidates

| Candidate | Mean luminance | Std. dev. | p5 / p95 | Contrast ratio | Edge density | Notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `amar_taka_icon.png` | 92.9 | 49.0 | 45 / 208 | **≈ 4.26** | 2.34 | Icon-only, no wordmark |
| `amar_taka_icon_with_name.png` | 88.0 | 47.5 | 45 / 198 | ≈ 4.06 | 2.55 | Includes app name; too detailed at 48dp |

### Decision

**`amar_taka_icon.png`** was selected.

- Highest contrast against the dark navy/indigo Glassmorphism palette.
- No baked-in text, so it remains legible in the 48dp legacy launcher size.
- The mint bars, gold coin and white Bengali mark stay readable on the
  `#2B1B6B → #14306E → #046A6A` gradient background.

The text-bearing variant is retained inside `icons.zip` for Play Store feature graphics,
but it is not used for launcher icons.

## Adaptive icon construction

Android adaptive icons use a 108 × 108dp canvas with a central 66dp circular safe zone.
The source `adaptive_foreground.png` art is cropped to its visible bounding box and
scaled so its longest edge equals **66% of the canvas**, then centred. This keeps every
part of the mark inside the safe zone on all launcher masks.

| Density | Legacy (`ic_launcher`, `ic_launcher_round`) | Adaptive layers | Measured foreground extent |
| --- | ---: | ---: | ---: |
| mdpi | 48px | 108px | 65.7% |
| hdpi | 72px | 162px | 66.0% |
| xhdpi | 96px | 216px | 66.2% |
| xxhdpi | 144px | 324px | 66.0% |
| xxxhdpi | 192px | 432px | 66.0% |

Generated assets:

- `mipmap-anydpi-v26/ic_launcher.xml` and `ic_launcher_round.xml`
  (background + foreground + monochrome)
- `mipmap-*/ic_launcher_foreground.png` — 66% safe-zone foreground
- `mipmap-*/ic_launcher_background.png` — branded gradient with aurora glows
- `mipmap-*/ic_launcher_monochrome.png` — Android 13 themed-icon silhouette
- `mipmap-*/ic_launcher.png` / `ic_launcher_round.png` — legacy fallbacks
- Branded dark splash screens for all port/land densities
- `resources/playstore-512.png` — Play Store listing icon

Reproduce with `python3 scripts/generate_icons.py`. The script prints the candidate
analysis, enforces the 66% contract with an assertion, and regenerates every density.
