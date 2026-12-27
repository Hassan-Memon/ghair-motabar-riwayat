# UI redesign — proposal v1 (18 Dec 2026; typography revision 20 Dec 2026)

**Status: proposal for review. No `apps/` source has been changed.**

This is the written companion to the review board at [`docs/design/preview.html`](preview.html). The board shows the 21 phone frames (390 × 844, RTL) in light and dark, with real bundled content in them. Screenshots of every frame are in [`docs/design/screens/`](screens/).

- Review visually: serve the repo root over HTTP (fonts and bundled artwork load by relative path) and open `/docs/design/preview.html`.
- Rebuild the board after editing `docs/design/src/**`: `node docs/design/build.mjs`.
- The board is a static mockup only. Implementation starts only after the user approves the screens (or gives per-screen revisions) and the open questions at the end.
- Typography revision (20 Dec 2026): every Urdu word (content and app UI) is Jameel Noori Nastaleeq (Mehr switchable); Arabic book content stays Bashar; app-authored Arabic UI kickers/labels/names use Vazirmatn with **no tashkeel**; the Basmala and Quranic lines use the Uthmanic Hafs Mushaf script with Uthmanic orthography; honorific letters (`l`, `r`, …) render as ARBO DT 1 calligraphic glyphs. Font files used by the board live in `docs/design/fonts/`; see §3 for the five-role system.

Goal: keep the soul of **tehqeqatehades.com** — deep teal, gold Arabic calligraphy, long-form Nastaliq, colour-coded reliability — and turn it into a calmer, faster, more modern offline app. Every visible string comes from the `ur` / `ar` / `en` translation files; every stored narration, name, count, reference and label is kept exactly as the research stores it.

---

## 1. Design goals

1. **The ruling is the colour system.** Reliability carries one semantic colour everywhere: badge, callout spine, chip dot, filter, history and bookmark cards. No decorative colour competes with it.
2. **Reading first.** The ruling, the title and the first research section sit above the fold. Long-form text gets warm paper, generous line height and no gloss.
3. **The website's voice, simplified.** Deep-teal hero and brand seal, gold modern Arabic kickers on every page head, a Mushaf-script Basmala, calligraphic honorific glyphs, and an eight-point star lattice as the only ornament. Thin gold accents replace heavy boxes wherever possible.
4. **Motion with a job.** Presses, sheets, chevrons and list entry use only `transform`, `opacity` and `clip-path`, 150–300 ms, ease-out on enter, faster on exit. Reduced motion turns everything into an instant (or ≥ 120 ms) opacity change.
5. **Quiet chrome.** The bottom tab bar floats and blurs; the reader replaces it with a quiet prev/next bar. Everything focusable is at least 44 × 44 dp.
6. **Nothing about the content changes.** Stored text is never rewritten, tidied or re-labelled. Honorific letters (`l`, `r`, …) remain the stored characters and are drawn as ARBO DT 1 calligraphic glyphs — never expanded into words or swapped for ﷺ. Page numbers, dates, names, grades and counts come from the bundled data as stored.

### What does not change (implementation contract)

- Two databases on the device: **content** (replaced whole by a new snapshot) and **user** (bookmarks, history, settings; never replaced). The redesign adds no table, no column and no telemetry.
- No SQL or HTML parsing in screens; all data logic stays in `@tehqeqat/core` and existing hooks.
- Same routes and destinations. No new route, no new network call. Search remains the Home tab's search state. The footnote and filter screens are the existing routes presented as sheets.
- The website, snapshot builder, content API and offline update mechanism stay as they are. The Library still opens the site's PDFs with the system browser and still needs the internet only for that.
- Persistence stays local-only: bookmarks, history and settings are never sent anywhere.

---

## 2. Colour tokens

Every value below becomes a token in `apps/app/src/theme/tokens.ts`; no colour literal lives in a screen. The blend theme keeps the website's deep teal and gold, warmed onto paper so long Urdu reading is easier than pure white.

### 2.1 Light theme

| Token | Value | Use |
|---|---|---|
| `paper` | `#F3F2EC` | App background (warm paper) |
| `paper2` | `#E9E7DD` | Pressed / sunken background |
| `surface` | `#FFFFFF` | Cards, sheets, app bar pills |
| `surface2` | `#F8F7F2` | Inset fields, tinted cards, quote box |
| `surface3` | `#EFEEE6` | Group headers, secondary controls |
| `ink` | `#16272A` | Titles and reading text |
| `inkSoft` | `#4E5F63` | Excerpts, secondary text |
| `inkMuted` | `#667578` | Meta, captions, placeholder, icons |
| `line` | `#E2E3DA` | Card borders, dividers |
| `lineStrong` | `#CFD3C7` | Emphasised strokes, disabled controls |
| `primary` | `#14655B` | Primary buttons, active chips, links |
| `primaryPressed` | `#0F514A` | Pressed primary |
| `hero` | `#0B3D47` | Hero deepest tone |
| `heroDeep` | `#082F2D` | Hero gradient end |
| `onPrimary` | `#FFFFFF` | Text/icons on teal (light theme) |
| `tealSoft` | `#E3EFEC` | Active tab, icon tiles, soft chips |
| `tealSoftText` | `#0C4E46` | Text/icons on `tealSoft` |
| `gold` | `#A87A2C` | Arabic kickers, ornaments, gold actions |
| `goldInk` | `#7A571C` | Gold text on light surfaces |
| `goldSoft` | `#F7EEDB` | Gold icon tiles, soft badges |
| `goldOnHero` | `#E8CF9C` | Kicker / kicker text on deep teal |
| `highlight` | `#FCEFC2` | Search match highlight (with `ink`) |
| `overlay` | `rgba(7, 28, 30, 0.52)` | Sheet scrim |

### 2.2 Dark theme

Dark mode is a second reading room, not an inversion: paper becomes near-black green, cards lift by a few steps, hairlines replace shadows, and gold/teal brighten.

| Token | Value | Use |
|---|---|---|
| `paper` | `#0B1517` | App background |
| `paper2` | `#0F1C1F` | Sunken background |
| `surface` | `#122024` | Cards, sheets |
| `surface2` | `#17292D` | Inset fields, quote box, tinted cards |
| `surface3` | `#1D3237` | Group headers, controls |
| `ink` | `#EDF5F2` | Titles and reading text |
| `inkSoft` | `#ADBFBC` | Excerpts, secondary text |
| `inkMuted` | `#859896` | Meta, captions, placeholder, icons |
| `line` | `#22373B` | Card borders, dividers |
| `lineStrong` | `#2D464B` | Emphasised strokes, disabled controls |
| `primary` | `#7CC9BD` | Primary controls on dark |
| `primaryPressed` | `#5FB3A7` | Pressed |
| `hero` | `#0D3A40` | Hero (collection) |
| `heroDeep` | `#082A2B` | Hero gradient end |
| `onPrimary` | `#062A27` | Text/icons drawn on bright teal in dark mode |
| `tealSoft` | `#153432` | Active tab, icon tiles, soft chips |
| `tealSoftText` | `#9BE0D4` | Text/icons on dark `tealSoft` |
| `gold` | `#D8B06A` | Arabic kickers, gold actions |
| `goldInk` | `#E6C486` | Gold text on dark |
| `goldSoft` | `#2E281C` | Gold icon tiles, soft badges |
| `goldOnHero` | `#ECD39D` | Kicker on hero |
| `highlight` | `#3D3318` | Search match highlight (with `ink`) |
| `overlay` | `rgba(0, 0, 0, 0.60)` | Sheet scrim |

Hairline/border colours carry elevation in dark mode; the light-mode shadows are almost invisible and are not inflated into glowing dark shadows. Deep-teal hero panels keep their gradient in both themes because they are brand surfaces, not paper.

### 2.3 Ruling colours — one meaning, one colour

Each ruling has a text/dot colour and a soft background. These pairs are used for badges (`.rb`), the `hukm` callout, filter chips' dots and card spine. **Ruling labels cannot change:** badges, chips and the filter sheet show the existing `ruling.*` strings verbatim from the translation files. No shortened label keys are introduced. `not-established` (3 narrations) and `baseless` (2) have no label key, badge or filter chip — they are counted only in the total (۹۶۱), matching the existing `RULING_CATEGORIES` vs `RULING_FILTERS` behaviour.

| Ruling | Stored value | Light text | Light bg | Dark text | Dark bg | Existing label key (ur, verbatim) |
|---|---|---|---|---|---|---|
| Fabricated | `fabricated` | `#8C2F2B` | `#F8E9E7` | `#F3A39E` | `#351D1E` | `ruling.fabricated` — من گھڑت یا جو من گھڑت کے معنی میں ہو |
| Very weak | `very-weak` | `#935610` | `#FBF0DD` | `#EFC079` | `#382A17` | `ruling.very-weak` — شدید ضعیف یا جو اس کے معنی میں ہو |
| No chain | `no-chain` | `#41576B` | `#E9F0F5` | `#B7C9DE` | `#1D2C3B` | `ruling.no-chain` — سندا نہیں ملتی یا جو اس کے معنی میں ہو |
| Other | `other` | `#84601F` | `#F8F0DF` | `#E2BF7D` | `#342B19` | `ruling.other` — دیگر |
| Not established | `not-established` | `#5A4C7A` | `#EFECF6` | `#C7B4EE` | `#2A2340` | — (no label, chip or badge; total only) |
| Baseless | `baseless` | `#7B4B2C` | `#F6ECE4` | `#E4B18D` | `#34241C` | — (no label, chip or badge; total only) |

Rules: text on the soft background meets WCAG AA (≥ 4.5:1); badges never rely on colour alone — they always carry the stored label verbatim; long labels wrap to a second line inside the badge (dot pinned to the first line, 12dp radius, max-width 100%) and drop below the source line on cards when needed; filter chips add the same dot colour and the sheet's ruling chips wrap; the `hukm` callout adds a 4dp spine (`border-inline-start`) on the right in RTL.

### 2.4 Surfaces, shadows and radii

| Level | Light | Dark |
|---|---|---|
| `shadow.sm` (cards, chips) | `0 1px 2px rgba(14,46,44,.05), 0 5px 14px rgba(14,46,44,.06)` | `0 1px 2px rgba(0,0,0,.30), 0 6px 16px rgba(0,0,0,.22)` |
| `shadow.md` (app bar pills, sheets) | `0 1px 2px rgba(14,46,44,.05), 0 12px 30px rgba(14,46,44,.10)` | `0 1px 2px rgba(0,0,0,.35), 0 12px 30px rgba(0,0,0,.30)` |
| `shadow.lg` (tab bar, hero search) | `0 6px 18px rgba(9,38,38,.12), 0 22px 48px rgba(9,38,38,.18)` | same geometry, higher alpha |

Radii: `12` small tiles/fields, `16` controls, `18` cards, `24` tab bar, `28` sheet top corners, `30` hero bottom corners, `999` pills. Use `borderCurve: 'continuous'` on iOS where the existing helper does.

---

## 3. Typography

One rule decides the font: **script first, then job.** Nothing in Urdu leaves Jameel; Arabic book content stays Bashar; only app-authored Arabic chrome is set in the modern UI face, without tashkeel.

| Role | Font | Sizes / line-height | Notes |
|---|---|---|---|
| **All Urdu** — book content and app UI | **Jameel Noori Nastaleeq** (user-switchable to **Mehr Nastaliq**) | Hero title 34 / 1.72; page title 27 / 1.75; app-bar title 22 / 1.5; article title 26–30 / 1.6–1.75; section/tile titles 17–20 / 1.7–1.95; reading body 15–17.5 / 1.9–2.05; labels, buttons, chips, tabs and meta 10.5–14.5 / 1.5–1.9 | Every Urdu word: book content, app chrome, headings, labels, buttons, tabs, chips, empty states, brand credits and Urdu meta. Never bold (weight 400); hierarchy comes from size, ink and spacing. When Mehr is selected in Settings every Jameel role swaps to Mehr. |
| **Arabic book content** | **Bashar** (fallback Noto Naskh Arabic) | Quotes inside research/study 19 / 2.05; stored reference lines 13.5–15 / 1.95; Arabic words embedded in Urdu 15–19 | Research quotes, stored Arabic reference lines, duas and Arabic quoted inside Urdu (e.g. «تجريد أسماء الصحابة», «ميزان الاعتدال» references). Gold or ink, always RTL, unaffected by the Urdu font setting. |
| **Basmala / Qur'an** | **Uthmanic Hafs** (KFGQPC Mushaf script) | Home hero 25 / 1.9; settings preview 21 / 2 | Only for the Basmala and Quranic lines, with Uthmanic orthography `بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ` (surah-style marks; not the imla'i spelling). |
| **Arabic UI labels, kickers, names** | **Vazirmatn** (modern Naskh; Regular / Bold) | Page and section kickers 13–16 / 1.4–1.5; app-bar kicker 12 / 1.3; narrator Arabic name 12.5–15 / 1.7; Arabic source/file titles 15–27 / 1.5–1.7; filter field labels 12–14; Arabic language button 14 | App-authored Arabic only. **No tashkeel / harakat** in any string the app authors (kickers, field labels, section labels, app-related Arabic names). Stored Arabic names and references keep their exact stored spelling and use Bashar when they are book content. |
| **Honorific letters in content** | **ARBO DT 1** (symbol font) | 1.12em relative to surrounding text, line-height 1, 1px side margin | Stored `l`, `r`, `R`, `q`, `p`, `e`, `E`, `s`, `n`, `m` are drawn as the website's calligraphic honorific glyphs (e.g. `r` → رضي الله عنه, `l` → رحمہ اللہ). Stored text is untouched: the app wraps only the stored letter in a glyph span and tints it with the surrounding ink/gold. |
| **Latin / English chrome & numbers** | System sans (board: Segoe UI; device: system) | 10–15 | Only Latin tokens (English locale, PDF, Vol-5, version, URLs) and formatted digits. Never used for Urdu; system tabular numerals for counts. Locale digits (Urdu Arabic-Indic) are formatted by the existing helpers, not hard-coded in strings. |

**Font files and ownership**
- Board copies used for review: `docs/design/fonts/` — `ARBO-DT-1-book.woff2` (ARBO DT 1), `UthmanicHafs1Ver18.woff2` (KFGQPC Uthmanic Hafs), `Vazirmatn-Regular.ttf`, `Vazirmatn-Bold.ttf`, `NafeesRiqa.woff2` (reference copy from the website repo). Existing app fonts (Jameel, Mehr, Bashar, Noto Naskh) stay in `apps/app/assets/fonts/`.
- After approval: add ARBO DT 1, Uthmanic Hafs and Vazirmatn Regular/Bold to `apps/app/assets/fonts/` and register them in `apps/app/src/theme/fonts.ts` (convert woff2 → ttf if native `expo-font` needs it, or load woff2 where supported; verify Android, iOS and web). Keep the font files byte-for-byte unchanged and ship the KFGQPC Uthmanic Hafs licence notice with the fonts.
- The website's reference for the same roles is `hadithsearch/frontend-next/src/styles/globals.css` and the honorific map in `src/lib/hadithText.ts`.

**Rules**
- Keep the existing `maxFontScale` cap (1.6) and `minNastaliqSize` (15) so Android's largest font setting cannot clip Nastaliq chips, tabs and app bars.
- Text follows the user's font setting: when Mehr is selected, every Jameel role swaps to Mehr (line height tightens by the existing factor) including hero titles, app bars and the settings preview; Bashar, Uthmanic Hafs, Vazirmatn and ARBO DT 1 do not change.
- Line heights: Nastaliq reading text never below 1.9; UI labels never below 1.5 so dots and marks are not clipped on Android.
- No tashkeel in app-authored Arabic copy (kickers, section labels, filter fields, Arabic names in chrome). Stored content is never edited to add or remove marks.
- Mixed runs: Arabic quoted inside Urdu (e.g. the dua in the sample record, Arabic book names in a reference) uses Bashar with gold colour; the surrounding Urdu stays Jameel. App Arabic labels inside an Urdu screen (kickers, Arabic source titles in UI rows) use Vazirmatn.
- Basmala uses Uthmanic orthography `بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ`; do not switch new UI copy to the imla'i form.
- Honorific rendering: the core already knows the website's honorific letter map; `packages/core/src/richtext.ts` and `apps/app/src/components/hadith/rich-text.tsx` currently expand the letters into spelled words and must switch to ARBO DT 1 glyph spans for the stored letters (visual layer only; text, search and copy behaviour keep the stored characters).

---

## 4. Spacing, layout and iconography

- **Spacing scale:** 4 · 8 · 12 · 18 · 24 · 36 (named `xs`, `sm`, `md`, `lg`, `xl`, `xxl`; existing tokens map `lg: 16 → 18`, `xl: 24`, `xxl: 36`; existing `xxs: 2`, `xs: 4`, `sm: 8` stay).
- **Screen rhythm:** screen side padding 18dp; card inner padding 13–15dp; gap between cards 9dp (compact 8dp); section gap 18–24dp. Hero bottom radius 30dp. Tab bar inset 14dp from sides and 12dp from bottom, 64dp tall.
- **App bar:** 58dp tall including status area, centred two-line title: 12dp Vazirmatn gold kicker (no tashkeel) above 22dp / 1.5 Jameel Urdu title (single line, ellipsis, max width 240dp). Back is a 40dp circular button (44dp hit area) showing `chevron-right` in RTL. Right-side actions are 40dp pills/plains.
- **Paper head** (tab roots and sheets): 18dp side padding, 16dp Vazirmatn gold kicker (no tashkeel) with a 20dp gold rule after it, 27dp / 1.75 Jameel title, optional 12.5dp / 1.8 Jameel sub line with gold `·` separators.
- **Icons:** 1.8 stroke, round caps/joins; 20dp default, 16–17dp inline, 21dp in tab bar, 24dp hero shortcuts. The board's icon sprite (`docs/design/src/icons.html`) is the reference set; implement with the existing icon component/vector set, not bitmaps.
- **Ornament:** the eight-point star lattice (72dp tile, 14% gold stroke) appears only on deep-teal hero surfaces and the tab bar's hero transition; it stays static (no parallax/rotation).
- **Touch targets:** visual size may be 34–40dp, but every press target gets at least 44 × 44dp via padding/`hitSlop`; primary buttons 44–48dp tall.

---

## 5. Motion and interaction rules

Applies to Reanimated transitions in `apps/app/src/theme/motion.ts` and every component.

| Interaction | Enter | Exit / feedback |
|---|---|---|
| Press (cards, chips, icon buttons, list rows) | scale to **0.97** (compact cards 0.985), 150 ms `cubic-bezier(.2,.8,.2,1)`; teal-tinted overlay or icon fill cross-fade 120 ms | Release eases back in 180–220 ms; no bounce; haptics only as a light tick on save/undo (not on every tap) |
| Button/state colour change | explicit property transition 150–200 ms ease-out (never `transition: all`) | same |
| List entry (cards, tiles, rows) | opacity 0→1 + 10dp rise, 24 ms stagger, capped at the first 6–8 items (20 ms for long lists) | lists cross-fade on sort/filter change in 140 ms |
| Tab switch | active pill fades in 200 ms; content cross-fade 140 ms; no icon bounce | — |
| Chevron / accordion | chevron rotates 180° in 180 ms ease-out; content fades + 6dp rise in 160 ms; height changes are not animated (snap, or clip-path reveal on capable platforms) | reverse 140 ms |
| Sheet (filter, footnote, contents) | spring in from below, 280 ms, damping 0.86, stiffness 240; scrim opacity 0→1 in 180 ms | dismiss 180 ms ease-out; drag-down past 30% height or fling > 800 px/s dismisses; release snaps back |
| Snackbar (undo, offline, copy) | opacity + 8dp rise, 180 ms | out 150 ms; stays 3–5 s as specified |
| Search focus | 2dp lift + 2dp gold outer ring, 180 ms | same out |
| Save bookmark | icon fills gold; `pop` scale 1→1.18→1 over 220 ms | un-save fades/collapses card in lists 220 ms |
| Reading progress | track fill uses `scaleX` with transform origin right (RTL), 180 ms | — |

Guardrails:
- **Only `transform`, `opacity`, `clip-path`** (and colour via explicit property transition) animate. No width/height/margin/top/left animations, no permanent `will-change`, no layout passes per frame, no ripple on iOS, no animation of long shadows. Progress fills use `scaleX`.
- **`prefers-reduced-motion` / `useReducedMotion()`:** drop scale, rotation, stagger and spring; enter/exit become an opacity change of ≤ 120 ms or instant; sheets appear without travel; drag-dismiss still works.
- **Interruptible:** a second press or a back gesture during a transition reverses from the current value; no queued animations.
- **Directional consistency:** in RTL, back is `chevron-right`, forward/next is `chevron-left`; sheets enter from the bottom; toggles and sliders follow RTL (switch ON knob rests on the left, OFF on the right, as mocked; slider fill grows from the right); chevrons and counters never flip unexpectedly when switching language.
- **Feedback is immediate:** optimistic bookmark toggle, filter chip state and query text update on the same frame as the touch; data writes happen off the render path.

---

## 6. Component anatomy (shared kit)

| Component | Board class / frame | Spec |
|---|---|---|
| **Glass tab bar** | `.tabbar` (01–06, 09) | Floating 64dp bar, 14dp side / 12dp bottom inset, 24dp radius, translucent surface (`surface` at 93%) with blur/saturate (native `BlurView`/web `backdrop-filter`, solid fallback when unavailable), 5 tabs: تلاش · احادیث · کتب · روات · مزید. Active tab is a `tealSoft` pill 50dp tall with `tealSoftText` icon (stroke 2). Bottom fade 96dp behind it so content scrolls under. Hidden in the reader (replaced by reader bar) and in pushed stack screens. |
| **App bar** | `.appbar` | 58dp; back button (40dp circle, 44dp hit area), centred two-line title: 12dp Vazirmatn gold kicker (no tashkeel) above 22dp / 1.5 Jameel Urdu title; optional text action (history «صاف کریں») or icon action. Transparent on paper; cards in the reader use a plain/minimal variant. |
| **Paper head** | `.paper-head` | 18dp gutters, 16dp Vazirmatn gold kicker (no tashkeel) + 20dp gold rule, 27dp / 1.75 Jameel title, optional 12.5dp Jameel sub line. Used on tab roots and sheets. |
| **Hero (Home)** | `.hero` | Deep-teal gradient `#115059 → #0B3D47 → #082F2D`, 30dp bottom corners, lattice at 72dp and one gold radial glow. Contains brand seal (42dp circle «ح»), wordmark, two 38dp glass shortcuts (bookmarks, history), 25dp Uthmanic Hafs Basmala (Uthmanic orthography), 34dp / 1.72 Jameel title, 14dp / 1.9 promise, 58dp white search pill (44dp teal arrow button, inline «آف لائن» badge), example chips. Bottom padding 46dp leaves room for the overlapping stats card. |
| **Stats strip** | `.stats` (01) | White card overlapping hero by 30dp, three equal cells with 18–20dp numerals over 11.5dp labels, hairline dividers. |
| **Search pill** | `.search` / `.hero-search` / `.search-row` | 54–58dp tall, radius 999, search icon at the start (right), single-line input, clear button when filled, 40–44dp teal circular go button with `arrow-left` in RTL. On Search results the field is 50dp on `surface2` beside a 50dp teal filter tile (17dp radius) with gold active-dot. |
| **Segmented control** | `.seg` (03–06, 10, 13) | `surface2` track, 16dp radius, 4dp padding; active segment is a `surface` pill with shadow, teal-ink text, optional count. Sliding thumb 180 ms. |
| **Chips** | `.chip` | Pill 12.5dp Jameel, 1.6 line-height, 12dp horizontal padding, white surface + hairline. `active` = teal fill + white text (dark: `onPrimary`); `soft` = teal-soft; `gold` = gold-soft; `glass` = translucent on the hero. Optional count (11dp, 72% opacity). Horizontal rails scroll with hidden scrollbar and an edge fade under the last chip. The filter sheet's ruling chips wrap onto multiple lines; ruling chip labels stay the full stored `ruling.*` strings, never shortened. |
| **Ruling badge** | `.rb` | Dot 6dp + verbatim `ruling.*` label 12dp (13dp `lg`, normal weight) in the ruling pair, 12dp radius, 9dp side padding, `white-space: normal`, max-width 100%, right-aligned text with the dot pinned to the first line. Always labelled; used on cards, history, bookmarks, narrator studies, and the hukm header. No badge or label is invented for `not-established` / `baseless`. |
| **Narration card (standard)** | `.hcard` | `surface` card, 18dp radius, 13/15/11 padding, 18dp shadow-sm. Top row: gold book icon + source/book label (11.5dp, ellipsis, `flex: 1 1 150px`) on the right, ruling badge on the left; the row wraps with a 3dp row gap so a long verbatim ruling label can sit on its own line instead of clipping the source. Title 17dp / 1.95 ink. Excerpt 13.5dp / 1.95 inkSoft, 2-line clamp. Footer on a dashed top rule: chapter (+ gold `·` + page when stored) on the right; actions on the left. Optional 3dp ruling spine at the right edge (14dp inset) for reader/flagship lists. |
| **Narration card (compact)** | `.hcard.sm` | Same anatomy with tighter padding (10/14/9), 15.5dp / 1.85 title, 2-line clamps for title and excerpt, footer 4dp margin; used in All, Books, Chapters, Source detail, Bookmarks, History. |
| **Group heading** | `.ghead` / `.grp-head` | Urdu label 15–17dp in `tealSoftText` on the right, optional Vazirmatn gold kicker (no tashkeel), count pill on the left; book/part groups use a 36–40dp teal-soft icon tile, title, meta line and count pill. |
| **Narrator card** | `.ncard` (06) | `surface` card with 44–46dp monogram tile (first Arabic letter in Vazirmatn, teal-soft or gold-soft), Urdu name Jameel 15.5dp (single line ellipsis), Arabic name Vazirmatn `goldInk` 12.5dp (single line ellipsis), meta row with death chip (11.5dp on `surface2`) and counts (11dp inkMuted), chevron on the left. |
| **Collection hero** | `.coll-hero` (14–16) used by books, chapters, sources | Deep-teal patterned header (same lattice, compressed) with back button, kicker, title (Jameel for book/chapter; Vazirmatn 27dp for a stored Arabic source name, no tashkeel added), optional description in soft white, chips (volume/parent/count) and an optional gold action («پی ڈی ایف کھولیں»). Corners 24–30dp; content below overlaps slightly with a surface card when a summary card is present. |
| **Profile header** | `.profile` (13) | Teal band behind a surface card holding a 64dp Vazirmatn monogram, full Urdu name 22dp Jameel, Arabic name Vazirmatn 15dp gold, chips (death, century; the Urdu century chip in Jameel) and two stat tiles (studies / narrations). |
| **Accordion** | `.acc` (04, 07, 08, 11, 13) | Surface card; header row with title + optional icon + count pill + chevron; open state shows a `surface` body. First item open by default in the reader; only one open at a time in research (others can be expanded and collapse the previous). Chevron rotates 180°, body fades/rises 160 ms; height snaps. |
| **Quote box** | `.qbox` (08, 13) | `surface2` box, 15dp radius, 10/13/11 padding, hairline. Arabic line in Bashar 19dp / 2.05 (gold words via span), gold opening/closing quotation marks; Urdu rendering below in Jameel 14dp / 2.0 inkSoft. |
| **Hukm callout** | `.hukm` (07, 08) | Ruling-soft background, 17dp radius, 11/15/12 padding, 4dp `border-inline-start` spine in the ruling colour (right side in RTL) plus a faint diagonal gloss. Header wraps if needed: shield icon + existing `hadith.hukm` «حکم» 12.5dp in ruling colour on the right, full ruling badge on the left. Body 15dp / 2.05 ink with the stored hukm text verbatim after the label. |
| **Footnote pill** | `.fn` | 19dp circle, gold-soft background + gold-ink numeral (teal-soft variant for non-ruling references), inline after the quoted text. Active pill while its sheet is open gets a 3dp gold ring. |
| **Source / library row** | `.src-row`, `.ncard`, `.lib-row` | 44dp rounded-square Arabic monogram tile (Vazirmatn, gold-ink on gold-soft or teal-soft), title in Vazirmatn 19dp for Arabic source/file names, Jameel 15.5dp for Urdu library names and system sans for Latin names (Vol-5, Mukhtasar), sub line in Jameel 11.5–12.5dp inkSoft (existing `sources.cites` / PDF + date, PDF token in system sans), count pill or external-open tile on the left. Library rows sit in one card with dashed separators; cover tiles are 42×58 deep-teal patterned tiles with «جلد n» or a PDF glyph, or the stored cover image when present. |
| **Buttons** | `.btn` | Primary: teal fill, white/`onPrimary` text, 44–48dp tall, 16dp radius, subtle shadow. Soft: `tealSoft` fill + `tealSoftText` text. Gold: gold gradient fill for «پی ڈی ایف کھولیں». Text action: teal 12.5–13dp without container. Disabled: `lineStrong` fill + muted text. Press 0.97. |
| **Circular icon button** | `.icon-btn` | 40dp (34dp `sm`) circle with hairline + shadow-sm; `plain` variant transparent/muted; `glass` translucent white on hero; `solid` teal. Hit area always ≥ 44dp. |
| **Switch** | `.switch` (10) | 46×28dp pill track: ON = teal with white knob on the left (RTL mirrored) and gold-soft accent? (light: teal fill; dark: teal with dark ink knob), OFF = `lineStrong` with knob on the right. Knob 22dp, 160 ms ease-out. `accessibilityRole="switch"`. |
| **Slider** | `.slider-row` (10) | Small «ا» to large «ا» anchors flanking a 5dp track; filled portion teal from the right to the 20dp thumb (surface fill, 2dp teal border, shadow). Values 85–140% in five-ish steps; release commits with light haptic. |
| **Snackbar** | (global) | Bottom floating pill above the tab bar/reader bar: dark `#0B3D47` (light) or `surface3` (dark), white text 12.5dp, optional teal/gold action button («واپس لائیں»)، 3–5 s auto-dismiss, opacity/rise 180 ms; announced via live region. |
| **Sheet + scrim** | `.scrim`, `.sheet` (17, 18) | Scrim covers the screen behind the sheet with blur (reduce-motion: no blur animation, simple fade). Sheet is anchored to the bottom, full width, 28dp top corners, `surface`, 28–30dp top padding including a 38×4dp grab handle; header has Vazirmatn kicker (no tashkeel) + Urdu title in Jameel + 34dp close button (44dp hit area). Footer buttons sit in a row (grid) at the bottom with safe-area padding. |
| **Hint strip** | `.hint-strip` (21) | `goldSoft` strip, 14dp radius, wifi/cloud icon in `goldInk`, 12dp Jameel copy using the existing `library.hint`; used only where an action truly needs the internet. |
| **Empty / error / loading** | `states.tsx` | Calm centered icon tile (48dp, `tealSoft`/`goldSoft`), title 17dp Jameel, hint 13dp inkSoft, optional single action. Skeletons use card-shaped `surface2` blocks with a 1.2 s opacity pulse (static under reduced motion); errors keep existing retry copy. Never full-screen spinners. |

---

## 7. Screen-by-screen specification

Content in the frames is real bundled data; names, counts, grades, pages, dates and typos are stored originals. Where a frame's sample copy is shorter than an existing translation key, the existing key's exact text is the source of truth in the app.

### 01 · Home — `(tabs)/index.tsx` · `screens/01-home.png`
- **Structure:** deep-teal lattice hero (30dp bottom radius) → brand seal + «تحقیقاتِ حدیث» wordmark, glass bookmark/history shortcuts → 25dp Uthmanic Hafs Basmala → 34dp Jameel research title → promise line → 58dp white search pill with inline offline badge and 44dp teal arrow → example chips → overlapping stats card (۹۶۱ روایات · ۱۴ حصے · ۳۴۰ روات) → section «ابواب سے تلاش کریں» (kicker `الأبواب`, link «تمام ابواب») with two quick tiles: ابواب (۶۹ موضوعات) and کتب خانہ (۱۶ پی ڈی ایف) → section «منتخب روایات» (kicker `من الأحاديث`, link «تمام روایات») with two standard narration cards (real: no-chain «پانچ نمازوں پر پانچ انعام» ص ۴۲۷؛ very weak «ستائیس رجب…» ص ۱۸۷) → floating glass tab bar.
- **States:** searching switches this tab to the results state (frame 02) without pushing a route; stats/tiles use stored totals and update with a new snapshot; shortcuts go to `/bookmarks` and `/history`; tiles to chapters (frame 04) and `/library`.
- **Motion:** hero title/search rise 10dp with 30 ms stagger on first mount; search focus lifts 2dp with a 2dp gold ring (180 ms); chips/tiles/cards press 0.97; active tab pill 200 ms. All stagger/scale removed under reduced motion.

### 02 · Search results — Home tab state (after query «نماز») · `screens/02-search.png`
- **Structure:** paper head with Vazirmatn kicker `رب زدني علما`, title «روایات کی تلاش», history icon; 50dp search pill in a row with a 50dp teal filter tile (gold dot when filters are active); horizontal ruling chip rail using the verbatim existing labels with counts (`تمام احکام ۹۶۱`، `من گھڑت یا جو من گھڑت کے معنی میں ہو ۲۷۷`، `شدید ضعیف یا جو اس کے معنی میں ہو ۱۴۱`، `سندا نہیں ملتی یا جو اس کے معنی میں ہو ۴۳۲`، `دیگر ۱۰۶`); no «غیر ثابت» chip; meta row ««نماز» کے لیے ۷۶ نتائج» + sort chip «مطابقت»; standard narration cards (fabricated and no-chain real records).
- **States:** empty query shows recent searches (with «صاف کریں») + example chips; zero results uses the existing no-results title and hint plus example chips; fuzzy fallback shows the close-matches group; offline shows the existing offline badge/line; loading uses skeleton cards. Filters open the sheet in frame 17 prefilled.
- **Data behaviour:** the query debounces as today; fields searched remain title, text and research text as stored; matching words are highlighted with `highlight`; result count text goes through `search.resultsFor` with locale digits.
- **Motion:** results cross-fade 140 ms when the query/chip/sort changes; cards enter with 24 ms stagger (max 6); chip fill 120 ms; filter tile press 0.97 and gold dot pops 160 ms.

### 03 · All narrations — `(tabs)/all.tsx` · `screens/03-all.png`
- **Structure:** paper head kicker `الأحاديث`, title «تمام احادیث», sub summary (۹۶۱ روایات · ۱۷ کتب · ۱۴ جلدیں); segmented control «فہرست» / «ابواب ۶۹»; three soft/neutral filter chips «تمام کتب»، «تمام ابواب»، «تمام احکام» (open the filter sheet with the matching field focused); grouped list by book: group head with 36dp icon tile, stored book name, count pill (۲۷ روایات), then compact narration cards. Part 1 group shows fabricated and other records; real sample rows as in the frame.
- **States:** empty groups never render; filter chips display the active selection instead of «تمام …» when filters are set; chapters segment switches to frame 04 without a route change (state preserved); loading skeleton uses group + two card shapes.
- **Motion:** segment thumb slides 180 ms; group/card entry 20 ms stagger capped at 6; card press 0.97; sort/filter change cross-fade 140 ms. List is virtualised; group heads may pin under the header without layout animation.

### 04 · Chapters index — `(tabs)/all.tsx` chapters view · `screens/04-chapters.png`
- **Structure:** paper head kicker `الأبواب`, title «ابواب», sub «۶۹ ابواب · ۱۵ موضوعات · ہر باب کی روایات الگ»; segmented control with «ابواب ۶۹» active; one collapsible card per parent topic (real: «عقائد · ۸ ابواب · ۱۰۱ روایات»، «سیرت · ۹ ابواب · ۱۲۷ روایات»، «تصوف، اولیاء و مشائخ…»): 40dp icon tile, title, count pill, chevron; rows inside the card use a dashed separator, chapter title and narration-count pill. First topic is open by default; others open on tap.
- **States:** topic cards with zero chapters are not shown; long chapter names wrap to two lines then ellipsis; each row opens chapter detail (frame 15); «فہرست» switches back to 03.
- **Motion:** chevron rotates 180° and the list fades/rises 6dp in 160 ms; height snaps; row press 0.985; topic header press 0.97.

### 05 · Books — `(tabs)/books.tsx` · `screens/05-books.png`
- **Structure:** paper head kicker `الكتب`, title «کتب», sub «۱۴ جلدیں · ۳ دیگر کتب · ۹۶۱ روایات»; segmented control «جلدیں ۱۴» / «دیگر کتب ۳»; series card led by «غیر معتبر روایات کا فنی جائزہ · سیریز · ۱۴ جلدیں», then 14 rows: 42×58 deep-teal patterned cover tiles with ordinal (۱ جلد … ۱۴ جلد), stored full part name, meta line (روایات count, publication month when stored — only part 1 has «مارچ ۲۰۲۰», and «پی ڈی ایف»), chevron. Other-books card shows the three remaining books with their own tiles and counts.
- **States:** a book with a stored cover image uses it instead of the patterned tile; counts and dates come solely from the stored rows; tapping opens book detail (frame 14); no «download» action is introduced.
- **Motion:** segment thumb 180 ms; cards enter 20 ms stagger capped at 6; cover tiles press with card 0.97; switching segments cross-fades 140 ms.

### 06 · Narrators — `(tabs)/narrators.tsx` · `screens/06-narrators.png`
- **Structure:** paper head kicker `الرواة`, title «روات», sub «۳۴۰ راوی · نام، عربی نام اور سنِ وفات کے ساتھ»; search field «راوی تلاش کریں…» + sort chip «زیادہ تذکرہ» (existing options: نام / سنِ وفات / زیادہ تذکرہ); century chip rail (تمام، پہلی صدی …); meta row count «۳۴۰ راوی»; narrator cards with monogram tile (first Arabic letter in Vazirmatn: أ، ج، م، ز…), Urdu name in Jameel, Arabic name in Vazirmatn gold, death chip («المتوفی ۱۳۸ ھ», range when stored, «سنِ وفات درج نہیں» when absent), counts «۸ تحقیقات · ۸ روایات», chevron.
- **States:** empty search shows a calm empty state with the existing narrator filter clear; a narrator with zero narrations shows only the studies count; card taps open narrator detail (frame 13). Only the first ~22 rows are rendered per window (virtualised); no portraits or invented images.
- **Motion:** list cross-fade 140 ms on search/sort; cards stagger 20 ms; sort chip opens an anchored menu (160 ms fade); card press 0.985.

### 07 · Reader, light — `hadith/[slug].tsx` · `screens/07-reader-light.png`
- **Structure (real record, slug `ابو-معلق-صحابی-ڈاکو-نماز-دعا-فرشتہ`):** slim reader bar with back, centred Vazirmatn kicker `التحقيق` + stored Urdu book name «غیر معتبر روایات کا فنی جائزہ (حصہ پنجم)» (ellipsis), actions bookmark / share / more; article kicker «فصل اول · PDF ص ۱۹۳»; 26dp Jameel title starting with the gold label «حکایت:»، stored verbatim; the stored honorific letter `r` after «تاجرصحابی» renders as the ARBO DT 1 glyph; hukm callout (very weak pair, 4dp spine) with existing `hadith.hukm` «حکم» + full badge «شدید ضعیف یا جو اس کے معنی میں ہو» and the stored verdict verbatim («حکم: شدید ضعیف ہے،بیان نہیں کرسکتے، نیز حافظ ذہبی l اس کےبارے میں فرماتے ہیں کہ یہ عجیب حدیث ہے۔»), with the stored honorific letter `l` rendered as the ARBO DT 1 glyph in gold; accordion card «روایت کی تحقیق» with meta pill «۱۴ حصے», first section «روایت پر ائمہ کا کلام» open: stored paragraph «حافظ ذہبی l ’’ تجريدأسماء الصحابة ‘‘ [۹] میں لکھتے ہیں:» with the stored Arabic book name in Bashar gold, the stored honorific letter `l` as an ARBO DT 1 glyph and the footnote pill [۹] in gold; collapsed sections continue below the fold. Bottom reader bar replaces the tab bar: previous / next narration (with labels), thin progress track, current page «ص ۱۹۳», contents button «فہرستِ مضامین» (opens the contents sheet / headings-only mode).
- **Content rules:** stored text including irregular spacing, honorific letters (`l`, `r`, …) and footnote markers is rendered exactly; stored honorific letters are drawn as ARBO DT 1 glyph spans in the surrounding ink (gold in the hukm). No auto-inserted ﷺ, no expansion into words, no re-punctuation, no re-ordering of sections.
- **States:** last/next buttons disable at the ends of the book order; bookmark toggles filled gold «محفوظ ہے»; share uses the existing share sheet; opening in the website remains in the more menu; footnote pill opens sheet 18; contents sheet jumps to a section; when the narration has no PDF page, `common.pageNotListed` is shown.
- **Motion:** accordion 160 ms fade/chevron; bookmark pop 220 ms; footnote sheet spring (frame 18); prev/next content cross-fade 180 ms and scroll-to-top; progress `scaleX` 180 ms; press 0.97. On web deep links, prev/next navigates without a shared-element transform.

### 08 · Reader, dark — same route with dark theme · `screens/08-reader-dark.png`
- **Structure:** identical layout with dark tokens. Shows the scrolled state: compact title strip pinned under the reader bar, then the open «روایت پر ائمہ کا کلام» section and the quote box: Arabic «’’ أبومعقل [ كذا في الأصل، والصحيح أبو معلق ] له حديث عجيب, لكن في سنده الكلبي، وليس بثقة, وهو في كتاب مجابي الدعوة ‘‘» in Bashar gold/ink on `surface2`, followed by the stored Urdu rendering «ابومعلق انصاری کی حدیث عجیب ہے،حافظ ذہبی l فرماتے ہیں تاہم روایت کی سند میں کلبی ہے، جو ’’لیس بثقہ‘‘ہے،اور یہ حدیث کتاب’’مجابی الدعوۃ‘‘میں موجود ہے۔» in Jameel inkSoft (honorific letters drawn as ARBO DT 1 glyphs); hukm uses the dark very-weak pair.
- **Dark rules:** paper `#0B1517`, surfaces step up to `#122024` / `#17292D`, hairlines `#22373B`, gold brightens to `#D8B06A` with `#E6C486` text, teal to `#7CC9BD`; status bar switches to light icons; scrims deepen; the lattice lowers in contrast so it stays texture, not noise; images (About cover, endorsements) sit on `surface` with a hairline rather than being filtered.
- **Motion:** same as 07. Theme switches cross-fade paper/surface tokens over 200 ms and never rebuild the screen or reset reading position.

### 09 · More — `(tabs)/more.tsx` · `screens/09-more.png`
- **Structure:** paper head kicker `الخدمات`, title «مزید», sub «آپ کی لائبریری، ترتیبات اور تعارف», settings icon shortcut; deep-teal «پڑھنا جاری رکھیں» continue card with the last opened narration title (single line), progress track, page «ص ۱۹۳» and 44dp circular arrow → reader; section «آپ کا ذخیرہ» (kicker `مكتبتك`) with a 2×2 grid of tiles: محفوظ روایات (۱۲ محفوظ) → `/bookmarks`, تاریخچہ (۳۸ پڑھی گئیں) → `/history`, کتب خانہ (۱۶ پی ڈی ایف) → `/library`, مصادر (۵۲۷ کتب) → `/sources`; list card rows: ترتیبات (theme, font, language, updates) → `/settings`, تعارف (book, intro, endorsements) → `/about`, ویب سائٹ دیکھیں (external, existing `about.website`), رابطہ و رائے → contact/feedback.
- **States:** with no history the continue card is hidden and the tiles show their zero counts rather than inventing numbers; counts refresh when the tab gains focus (140 ms cross-fade, no spinner); all four tiles are always present and route to existing screens only.
- **Motion:** continue card press 0.985 with the arrow circle filling gold 120 ms; tiles 0.97 with 24 ms stagger; external links hand off to the system browser.

### 10 · Settings — `settings.tsx` · `screens/10-settings.png`
- **Structure:** app bar kicker `الإعدادات` + «ترتیبات». Group labels combine a Vazirmatn gold kicker (no tashkeel) and a Jameel Urdu label: `المظهر` ظاہری شکل; `اللغة` زبان; `المادة` مواد; `التطبيق` ایپ. Appearance card: «انداز» 3-segment روشن / تاریک / سسٹم with sun/moon/monitor icons; «اردو فونٹ» row showing «جمیل نوری نستعلیق» (opens picker: جمیل نوری نستعلیق / مہر نستعلیق); «متن کا سائز» slider 85–140% with «ا» anchors and a live preview box (Uthmanic Hafs Basmala preview line + existing `settings.preview` in Jameel). Language card: 3-segment اردو / العربية / English. Content card: «مواد کی معلومات» row (stored counts summary + snapshot date/build date), «موبائل ڈیٹا پر اپ ڈیٹ» switch with hint, soft «اپ ڈیٹ چیک کریں» button; App card: «نسخہ» row (version) opening About.
- **States:** update check shows the existing inline statuses (checking → up to date / updated / waiting for Wi-Fi / needs newer app / failed) in a status strip under the button; on web the button is replaced by the existing `settings.notOnWeb` note; all controls are immediate and reversible (no confirm dialogs); a switched language re-renders copy in place without losing the screen.
- **Motion:** theme change 200 ms token cross-fade; slider fill follows the thumb (transform), preview text resizes on the JS thread only on release; switch knob 160 ms; segment thumb 180 ms; update status strip fades 160 ms. Rows 48dp minimum height.

### 11 · About — `about.tsx` · `screens/11-about.png`
- **Structure:** paper head kicker `التعريف`, title «تعارف»; book panel: real bundled cover on a deep-teal patterned panel beside the work title «غیر معتبر روایات کا فنی جائزہ», sub «مقدمہ و تقاریظ», credit «تحقیق: مفتی طارق امیر خان صاحب», and three corpus stats (۹۶۱ روایات · ۱۴ حصے · ۱۷ کتب); introduction paragraph (existing `about.body` / bundled about text); contents section with kicker `محتويات التعريف` and head «مقدمہ اور تقاریظ»: «مقدمہ» card (hint «مصنف کا مقدمہ، حصہ اول سے — یونیکوڈ متن میں۔», expandable full Unicode text), two «تقاریظ» cards (Arabic gold kicker `تقريظ` in Vazirmatn, stored Urdu scholar names in Jameel with رحمہ اللہ, original page thumbnails) expandable to the scanned pages; offline hint («کتاب کا سرورق اور تقاریظ اصل صفحات سے ہیں۔»), existing website link and privacy paragraph.
- **States:** long intro clamps to 4 lines with «مزید»/«کم» (existing expansion pattern); page images open in a full-screen zoomable viewer (pinch/zoom; Esc/back closes); missing scan shows the existing `about.scanMissing` state; everything is bundled except the external website link.
- **Motion:** cover panel and stats rise with 24 ms stagger; accordion fade 160 ms; image viewer fades 180 ms; no parallax on the ornament; thumbnails maintain aspect ratio with no layout jump.

### 12 · Sources — `sources/index.tsx` · `screens/12-sources.png`
- **Structure:** app bar kicker `المصادر` + «مصادر»; search pill «کتاب تلاش کریں…» + sort chip «زیادہ حوالے» (menu: زیادہ حوالے / نام); intro paragraph (existing `sources.intro` in Jameel); meta row «۵۲۷ مصادر»; source rows: 44dp Vazirmatn monogram tile (first Arabic letter: م، ت، ل، ض، ج…), Arabic book title in Vazirmatn 19dp (stored spelling, no tashkeel added: ميزان الاعتدال، تنزيه الشريعة، لسان الميزان، المجروحين…), one-line stored explanation using existing `sources.cites` («۱۷۸ روایات کے حواشی میں اس کتاب کا حوالہ ہے۔»), teal count pill (۱۷۸…) and chevron. Rows sit on `surface` with hairline separation; default order is the stored `sort_order` (most cited first).
- **States:** search filters by Arabic/Urdu name as stored; no match shows an empty state with clear; empty list uses existing `sources.empty` / `sources.emptyHint`; tapping opens source detail (frame 16). 527 rows are virtualised.
- **Motion:** search/sort cross-fade 140 ms; rows stagger 20 ms capped at 6; row press 0.985 and count pill stays static (no bounce).

### 13 · Narrator detail — `narrators/[slug].tsx` · `screens/13-narrator-detail.png`
- **Structure:** app bar kicker `ترجمة الراوي` + «تفصیلِ راوی»; profile header: deep-teal band behind a surface card with a 64dp Vazirmatn monogram, full Urdu name in Jameel 22dp («ابو اسماعیل ابان بن ابی عیاش فیروز بصری»), Arabic name in Vazirmatn gold 15dp, death chip and century chip (existing `narrators.centuryN`), two stat tiles (تحقیقات ۸ / روایات ۸); segmented control «تحقیقات ۸» / «روایات ۸»; research list: first study card open with label «پہلی تحقیق — مکمل متن» and «ماخذ روایت» (stored narration title), study body in Jameel 15dp / 2.0 with inline Arabic quotes in Bashar gold and gold footnote pills; remaining studies collapsed under «دیگر تحقیقات ۷» (existing `narrators.otherStudies`); the narrations segment shows compact narration cards for narrations mentioning the narrator.
- **States:** a narrator with no studies shows the empty list state; a study with footnotes opens sheet 18 and returns to the same scroll position; the «روایات» segment reuses the compact card and taps into the reader; death text is shown only when stored, else «سنِ وفات درج نہیں».
- **Motion:** segment cross-fade 160 ms; accordion 160 ms; footnote sheet spring; card press 0.985; long study text scrolls with the page (no nested scroll areas).

### 14 · Book detail — `books/[book].tsx` · `screens/14-book-detail.png`
- **Structure:** app bar kicker `الكتاب` + «تفصیلِ کتاب»; collection hero on the deep-teal lattice with the stored full Urdu book name in Jameel («غیر معتبر روایات کا فنی جائزہ (حصہ اول)»), chips (volume short label, «۲۷ روایات», publication month «مارچ ۲۰۲۰» when stored), gold «پی ڈی ایف کھولیں» button; segmented «روایات ۲۷» (plus a chapters segment only if the book has stored chapters); text head «اس کتاب کی روایات»; compact narration cards for the book's 27 narrations in stored order.
- **States:** this book's stored description is null, so no paragraph is rendered (never invented); books without a PDF page hide the gold button or disable it with the existing reason; PDF opens in the system browser (and the app's existing online requirement applies); no count or date appears unless stored.
- **Motion:** hero content 24 ms stagger; card press 0.97; list entry 20 ms stagger capped at 6; PDF button press 0.97 with gold fill deepening.

### 15 · Chapter detail — `chapters/[slug].tsx` · `screens/15-chapter-detail.png`
- **Structure:** app bar kicker `الباب` + «تفصیلِ باب»; same collection hero: stored chapter title «ترکِ نماز اور خشوع», stored description «نماز چھوڑنے کی وعیدیں، بے نمازی کی نحوست اور نماز میں حضورِ قلب۔» in soft white, chips for the parent topic «طہارت و نماز» and «۱۱ روایات»; head «اس باب کی روایات»; 11 compact narration cards with rule colour and page when stored.
- **States:** chapters without a parent show only the count chip; chapters without a description keep the hero compact; taps open the reader (frame 07). No extra navigation layer or invented grouping is added.
- **Motion:** identical to book detail; shared collection hero component so the two screens cannot drift.

### 16 · Source detail — `sources/[name].tsx` · `screens/16-source-detail.png`
- **Structure:** app bar kicker `المصدر` + «تفصیلِ مأخذ»; collection hero with the stored Arabic source name in Vazirmatn 27–28dp (`ميزان الاعتدال`, no tashkeel added), the stored citation sentence underneath («۱۷۸ روایات کے حواشی میں اس کتاب کا حوالہ ہے۔» — existing `sources.cites`), count chip; head «اس کتاب کے حوالے والی روایات»; compact narration cards for the narrations citing that source.
- **States:** source names are shown exactly as stored in Arabic (no transliteration or rewriting); a source with its first Arabic letter as monogram; empty list uses the calm empty state; tap → reader.
- **Motion:** as 14/15 (same hero component); the Arabic hero title uses Vazirmatn line-height 1.7 and wraps rather than clips.

### 17 · Search filters sheet — `search-filters.tsx` presented over 02 · `screens/17-search-filters.png`
- **Structure:** blurred scrim over the search results; 28dp top-corner sheet with grab handle; header kicker `تضييق البحث` + «تلاش کو محدود کریں» + 34dp close; three fields with Vazirmatn gold kicker (no tashkeel) + Jameel Urdu label: `الكتاب` کتاب (horizontal chip rail: «تمام کتب» + stored book names such as «غیر معتبر روایات کا فنی جائزہ (حصہ اول)» …), `الباب` باب (rail: «تمام ابواب» + stored chapter names «فضائلِ نماز»، «ترکِ نماز اور خشوع»، «درود شریف»), `الحكم` حکم (wrapping chips with ruling dots and the verbatim existing labels: «تمام احکام»، «من گھڑت یا جو من گھڑت کے معنی میں ہو»، «شدید ضعیف یا جو اس کے معنی میں ہو»، «سندا نہیں ملتی یا جو اس کے معنی میں ہو»، «دیگر» — the four `RULING_FILTERS` categories plus «تمام احکام» only; `not-established` and `baseless` have no invented label and no chip, and are counted only in the ۹۶۱ total); footer buttons «فلٹر ہٹائیں» (soft) and «{count} نتائج دکھائیں» (primary, count updates live).
- **States:** same three filter axes and persisted filter store as today; opening from All pre-selects the corresponding field; applying closes the sheet and updates Search results; clearing keeps the sheet open to pick again, or closes when nothing was selected; hardware back/Esc closes the sheet first; on web focus is trapped inside the sheet.
- **Motion:** spring in 280 ms (damping 0.86, stiffness 240) from below, scrim 0→1 in 180 ms; dismiss 180 ms; drag down past 30% or fling > 800 px/s dismisses; chip press 0.96 + 120 ms fill cross-fade; count ticks with a 120 ms slide (instant under reduced motion).

### 18 · Footnote sheet — `footnote.tsx` presented over the reader · `screens/18-footnote.png`
- **Structure:** blurred scrim over the open reader paragraph (the paragraph's footnote pill keeps a gold ring); header kicker `الحاشية` + «حوالہ ۹» + close; citation card with 44dp Vazirmatn monogram tile «ت», source title «تجريد أسماء الصحابة» in Vazirmatn 18dp and the stored Arabic reference exactly as printed in Bashar 13.5dp / 1.95: «تجريد أسماء الصحابة :2/204 ، رقم:2349، دار المعرفة ـ بيروت .»; origin card with quote icon, the stored Urdu labels «یہ حوالہ یہاں دیا گیا ہے» and section title «روایت پر ائمہ کا کلام» in Jameel → scrolls the reader to that section; verbatim Urdu note in Jameel 11dp «حوالے کا متن اصل کتاب کے حاشیے کے مطابق ہے، بغیر کسی تبدیلی کے۔»; footer «کاپی کریں» (soft) and «بند کریں» (primary).
- **States:** references are never reformatted (digits, spaces, brackets and punctuation stay as stored); if a footnote has no section origin, the origin row is omitted; copy copies source title + stored reference; hardware back/Esc closes only the sheet.
- **Motion:** spring sheet + scrim as in 17; copy label swaps to «کاپی ہو گئی» for 1.4 s with a check icon then closes and shows a snackbar; pill highlight fades 180 ms on close.

### 19 · Bookmarks — `bookmarks.tsx` · `screens/19-bookmarks.png`
- **Structure:** app bar kicker `المحفوظات` + «محفوظ روایات», back and sort icon; meta row count «۴ محفوظ روایات» + sort chip «حالیہ» (menu: حالیہ / کتاب — existing ordering model); saved narrations reuse the standard narration card (same ruling colour, source line, title, excerpt, footer) with the footer's gold filled bookmark «محفوظ» action; four real samples: fabricated «جمعہ کے دن زہرہ کے نام کی نماز، سراسر تہمت ہے۔»، no-chain «پانچ نمازوں پر پانچ انعام» ص ۴۲۷، very weak «ستائیس رجب کے روزے…» ص ۱۸۷، very weak «روایت: جنت میں نمازوں کے اوقات میں تحائف کا ملنا۔» (part 9, «جنت و دیدارِ الٰہی»، no page stored — footer omits the page, card may omit the excerpt and stay compact when no excerpt is stored/selected). Empty state uses existing `bookmarks.empty` / `bookmarks.emptyHint`.
- **States:** un-saving collapses the card to zero height over 220 ms and fades it; the count decrements; snackbar «محفوظات سے ہٹا دیا» + «واپس لائیں» stays 5 s and undo reinserts at the original index with a 180 ms fade; removing the last item morphs into the empty state in place; bookmark state is shared with the reader card.
- **Data:** bookmarks live only in the user database; no account, sync or telemetry.

### 20 · History — `history.tsx` · `screens/20-history.png`
- **Structure:** app bar kicker `سجل المطالعة` + «تاریخچہ» in Jameel 22dp / 1.5, back, text action «صاف کریں» in Jameel teal (enabled only when the log has entries); day groups headed by the Jameel Urdu label on the right («آج»، then «کل»، then «{weekday}، {date}»), a gold Vazirmatn kicker (`اليوم` / `الأمس`) and a Jameel count pill («۴ روایات»); entries are compact narration cards with a footer time on the left (device 12/24-hour format, locale digits) and chapter/page when stored. Real samples: the p. 193 record today, then fabricated, no-chain, very weak, part 9 very weak, and other «شرائطِ ثلاثہ کا تاریخی وعملی پس منظر» from «مقدمات و تعارف · فصل ثانی».
- **States:** newest first within each day; opening the same narration again moves it to the top of today rather than duplicating it; rows tap into the reader; visiting a row back from the reader highlights it with a soft teal wash; empty state uses existing `history.empty` / `history.emptyHint`; «صاف کریں» asks inline — the action becomes «یقینی؟ صاف کریں» for 3 s — then the groups fade out over 220 ms and a snackbar «تاریخچہ صاف ہو گیا» offers «واپس لائیں»; undo restores the previous list exactly, including timestamps.
- **Data:** timestamps are local; history stays in the user database only.

### 21 · Library — `library.tsx` · `screens/21-library.png`
- **Structure:** app bar kicker `المكتبة` + «کتب خانہ»; warm gold hint strip with wifi icon and the exact existing `library.hint` copy; meta row «۱۶ PDF فائلیں» + sort chip «تازہ ترین» (menu: تازہ ترین / نام); one quiet `surface` card with 9+ visible rows separated by dashed rules: 42×58 deep-teal patterned cover (stored `image_url` when present; otherwise «جلد ۸/۷/۶» for volumes 8/7/6, and a PDF glyph for «التحقیق المنیف»، Vol-5…، Mukhtasar), stored file name with the trailing `.pdf` dropped exactly as the app does today (no other renaming; stored spellings «غیرمعتبر»، «كا»، «جائزه» kept; Urdu titles in Jameel, the Arabic title «التحقیق المنیف» in Vazirmatn, Latin names Vol-5… / Mukhtasar and the PDF token in system sans), sub line «PDF · date» with stored dates (۱۷ جولائی ۲۰۲۶ for volumes 8/7/6، ۲۶ فروری ۲۰۲۶ for التحقیق المنیف، ۳ اکتوبر ۲۰۲۵ for Vol-5…1 and Mukhtasar), and a 34dp external-open tile.
- **States:** sort «تازہ ترین» uses the stored order (newest first); «نام» sorts A–Z; rows are virtualised; tapping opens the stored URL in the system browser; offline tap shows a snackbar «اس کے لیے انٹرنیٹ درکار ہے» and changes nothing; empty uses existing `library.empty`; nothing is downloaded or cached.
- **Motion:** row press scales 0.985 and the external tile fills teal; sort cross-fade 140 ms; rows stagger 20 ms capped at 8.

---

## 8. Dark mode rules

- Follow the existing theme setting (روشن / تاریک / سسٹم); system mode reacts to the OS change with a 200 ms token cross-fade. No screen rebuilds, resets scroll or re-fetches on a theme change.
- The deep-teal brand surfaces (Home hero, collection heroes, continue card) keep the brand gradient in both themes; only surrounding paper, cards, text and hairlines swap tokens. On dark, card elevation is expressed with `surface` steps + `line` hairlines; light shadows are not amplified into glow.
- Ruling pairs switch to the dedicated dark pairs in §2.3 — do not derive them by opacity, because dark-soft backgrounds need enough separation from `surface` while text still passes AA.
- Images and scans (About cover, endorsement pages, any stored cover) are never CSS-filtered; they sit on `surface` with a hairline border. The scrim gets darker, blur radius the same (blur skipped when reduced motion is requested).
- Status/navigation bar style follows the theme (`StatusBar` light content on dark paper, dark content on paper light).
- Contrast is re-checked in both themes for: ruling badge text on ruling-soft, gold kickers on hero, muted meta on paper/surface, placeholder on `surface2`, active chip text on teal (uses `onPrimary` `#062A27` on `#7CC9BD` in dark).

---

## 9. Desktop / wide layout

The same components scale up; no separate design language.

- Content column capped at the existing `maxContentWidth` (760dp) and centered on tablet/desktop; side gutters grow; the bottom tab bar becomes a centered floating bar within the column (same 64dp, 24dp radius) on narrow web windows, and stays a bottom bar on wide windows as today; the reader bar matches the column width.
- Hover/focus states are the keyboard equivalents of press: hairline turns teal, cards lift 1dp with `shadow.md`, chips get a teal outline; focus-visible ring = 2dp gold/teal ring with 2dp offset on every interactive element. No hover scale (avoids jitter); press still scales 0.97 on pointer down.
- Search/filter/sheets: on wide screens the filter and footnote sheets stay bottom-anchored inside the 760dp column, or center as a 520dp dialog with the same 28dp radius; scrim covers the window. Esc closes, Enter activates, Tab is trapped in the sheet and focus returns to the trigger on close.
- Keyboard: `/` focuses search from Home/Search; `Escape` clears focus or closes the sheet; arrow keys navigate result/accordion where the web accessibility requires it; all press targets remain ≥ 44dp clickable.
- Pointer deep links: direct route loads render the final state immediately (no shared-element transition, no sheet auto-animation on first paint).
- Text selection and copy work in the reader/articles on desktop; long-form line length is bounded by the 760dp column, not stretched.

---

## 10. Accessibility

- **Targets:** every interactive element ≥ 44 × 44dp effective (visual circles 34–40dp get hitSlop/padding); spacing between adjacent chip targets ≥ 6dp, rows ≥ 48dp.
- **Labels:** icon-only buttons get localized `accessibilityLabel` (back, sort, filter, search, bookmark, share, more, contents, close, external open); ruling badges announce their label; cards read as a single button with title + source + ruling + page; switches use `accessibilityRole="switch"` with checked state; sort chips expose expanded state; sheet titles are modal titles (`accessibilityViewIsModal`, focus moved to the sheet on open and restored on close).
- **Colour independence:** ruling identity is always text + dot + colour; active chips add fill change, not colour alone; links are underlined or accompanied by a chevron; focus rings are visible in both themes.
- **Contrast:** text pairs target WCAG AA (body ≥ 4.5:1, large text ≥ 3:1); verify empirically in both themes during implementation before shipping.
- **Text scaling:** respects the OS font scale up to `maxFontScale` (1.6) and the app's own text-size control (85–140%); layouts tested at 140% for clipping of Nastaliq lines, chips, tab labels and app-bar titles; titles truncate gracefully rather than pushing actions off screen.
- **Reduced motion:** `useReducedMotion` / `prefers-reduced-motion` removes all scale, stagger, rotation, spring travel and blur transitions; sheets appear with an opacity-only change ≤ 120 ms; drag-to-dismiss still works; reading progress updates without animation.
- **Screen readers:** headings are marked as headers; snackbar messages are announced via a live region without stealing focus; counts update with accessible text (not colour-only); decorative ornaments and the lattice are hidden from accessibility.
- **RTL & bidi:** the app is RTL for Urdu and Arabic; use `start`/`end`, `marginInline`, `borderInlineStart`, `writingDirection` per script. Mixed Arabic quotes inside Urdu text keep their own direction; Latin tokens (PDF, version, URLs, `tehqeqatehadees.com`) are wrapped `dir="ltr"`/`writingDirection: 'ltr'` so punctuation does not jump. Dates, times and digits are formatted with the active locale and device clock settings.

---

## 11. Translation keys

Every visible string must exist in `apps/app/src/i18n/ur.json`, `ar.json` and `en.json` with identical key sets. Existing keys are reused wherever they already say the right thing; the tables below are the **new** keys the frames need. Values are proposals for review (English is the source phrasing; Arabic and Urdu are the intended on-device copy). Locale digits, dates and times are formatted by code, not embedded in strings. Placeholders use the existing `{name}` convention.

### 11.1 New `kicker.*` keys (Arabic UI labels — Vazirmatn, no tashkeel)

The kicker is app-authored Arabic chrome and stays the same text in all three locales; the English column is only a gloss for accessibility labels and documentation. Every entry except the Basmala is written **without tashkeel** and set in Vazirmatn. `kicker.home` is the Basmala: it stays in Uthmanic orthography and is set in Uthmanic Hafs.

| Key | Arabic text | Shown in | English gloss |
|---|---|---|---|
| `kicker.home` | بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ | Home hero (Uthmanic Hafs) | In the name of Allah, the Most Gracious, the Most Merciful |
| `kicker.search` | رب زدني علما | Search head | My Lord, increase me in knowledge |
| `kicker.all` | الأحاديث | All narrations head | The narrations |
| `kicker.chapters` | الأبواب | Chapters head; Home «ابواب سے تلاش کریں» section | The chapters |
| `kicker.books` | الكتب | Books head | The books |
| `kicker.narrators` | الرواة | Narrators head | The narrators |
| `kicker.more` | الخدمات | More head | The services |
| `kicker.settings` | الإعدادات | Settings bar | Settings |
| `kicker.about` | التعريف | About head | The introduction |
| `kicker.sources` | المصادر | Sources bar | The sources |
| `kicker.library` | المكتبة | Library bar | The library |
| `kicker.bookmarks` | المحفوظات | Bookmarks bar | The saved |
| `kicker.history` | سجل المطالعة | History bar | The reading log |
| `kicker.reader` | التحقيق | Reader bar; study section | The research |
| `kicker.narrator` | ترجمة الراوي | Narrator detail bar | Biography of the narrator |
| `kicker.footnote` | الحاشية | Footnote sheet | The footnote |
| `kicker.book` | الكتاب | Book detail bar; filter field «کتاب» | The book |
| `kicker.chapter` | الباب | Chapter detail bar; filter field «باب» | The chapter |
| `kicker.source` | المصدر | Source detail bar | The source |
| `kicker.filters` | تضييق البحث | Filter sheet header | Narrowing the search |
| `kicker.selected` | من الأحاديث | Home «منتخب روایات» section | From the narrations |
| `kicker.yourLibrary` | مكتبتك | More «آپ کا ذخیرہ» section | Your library |
| `kicker.contentsOfAbout` | محتويات التعريف | About contents section | Contents of the introduction |
| `kicker.endorsement` | تقريظ | About endorsement cards | An endorsement |
| `kicker.today` | اليوم | History «آج» group | Today |
| `kicker.yesterday` | الأمس | History «کل» group | Yesterday |
| `kicker.fieldRuling` | الحكم | Filter field «حکم» | The ruling |
| `kicker.appearance` | المظهر | Settings «ظاہری شکل» group | Appearance |
| `kicker.language` | اللغة | Settings «زبان» group | Language |
| `kicker.content` | المادة | Settings «مواد» group | Content |
| `kicker.app` | التطبيق | Settings «ایپ» group | The app |

### 11.2 New general keys — Urdu / Arabic / English

| Key | ur | ar | en |
|---|---|---|---|
| `tabs.allShort` | احادیث | الأحاديث | Hadiths |
| `search.placeholderWide` | روایت، کتاب یا راوی تلاش کریں… | ابحث في الروايات أو الكتب أو الرواة… | Search narrations, books or narrators… |
| `search.offlineBadge` | آف لائن | دون اتصال | Offline |
| `search.resultsFor` | «{q}» کے لیے {count} نتائج | {count} نتيجة لـ «{q}» | {count} results for “{q}” |
| `search.sortRelevance` | مطابقت | الصلة | Relevance |
| `home.heroTitle` | غیر معتبر روایات کا فنی جائزہ | غیر معتبر روایات کا فنی جائزہ | غیر معتبر روایات کا فنی جائزہ |
| `home.heroSub` | قرآن و سنت کی روشنی میں مکمل تحقیق — آف لائن، ہر وقت۔ | بحث كامل في ضوء القرآن والسنة — دون اتصال، في أي وقت. | Complete research in the light of Qur’an and Sunnah — offline, anytime. |
| `home.chaptersHead` | ابواب سے تلاش کریں | تصفح الأبواب | Browse by chapter |
| `home.selectedHead` | منتخب روایات | روايات مختارة | Selected narrations |
| `home.chaptersCount` | {count} موضوعات | {count} موضوع | {count} topics |
| `home.filesCount` | {count} پی ڈی ایف | {count} ملف PDF | {count} PDFs |
| `all.summary` | {narrations} روایات · {books} کتب · {parts} جلدیں | {narrations} رواية · {books} كتاب · {parts} مجلد | {narrations} narrations · {books} books · {parts} volumes |
| `chapters.summary` | {chapters} ابواب · {topics} موضوعات · ہر باب کی روایات الگ | {chapters} باب · {topics} موضوع · روايات كل باب على حدة | {chapters} chapters · {topics} topics · each chapter's narrations separate |
| `chapters.groupCount` | {count} ابواب | {count} باب | {count} chapters |
| `books.summary` | {parts} جلدیں · {others} دیگر کتب · {narrations} روایات | {parts} مجلدات · {others} كتب أخرى · {narrations} رواية | {parts} volumes · {others} other books · {narrations} narrations |
| `books.seriesMeta` | سیریز · {count} جلدیں | سلسلة · {count} مجلد | Series · {count} volumes |
| `books.volumeShort` | جلد {n} | المجلد {n} | Vol. {n} |
| `books.pdfTag` | پی ڈی ایف | PDF | PDF |
| `narrators.sub` | نام، عربی نام اور سنِ وفات کے ساتھ | بالأسماء العربية وسنة الوفاة | Names in Urdu and Arabic, with death years |
| `narrators.count` | {count} راوی | {count} راوي | {count} narrators |
| `narrators.allShort` | تمام | الكل | All |
| `narrators.narrationsCount` | {count} روایات | {count} رواية | {count} narrations |
| `narrator.title` | تفصیلِ راوی | تفصيل الراوي | Narrator |
| `narrator.statStudies` | تحقیقات | التحقيقات | Studies |
| `narrator.tabStudies` | تحقیقات | التحقيقات | Studies |
| `narrator.tabNarrations` | روایات | الروايات | Narrations |
| `narrator.firstStudy` | پہلی تحقیق — مکمل متن | التحقيق الأول — النص الكامل | First study — full text |
| `narrator.sourceNarration` | ماخذ روایت | الرواية الأصل | Source narration |
| `book.title` | تفصیلِ کتاب | تفصيل الكتاب | Book |
| `book.narrationsHead` | اس کتاب کی روایات | روايات هذا الكتاب | Narrations in this book |
| `book.chaptersHead` | اس کتاب کے ابواب | أبواب هذا الكتاب | Chapters in this book |
| `chapter.title` | تفصیلِ باب | تفصيل الباب | Chapter |
| `chapter.narrationsHead` | اس باب کی روایات | روايات هذا الباب | Narrations in this chapter |
| `source.title` | تفصیلِ مأخذ | تفصيل المصدر | Source |
| `source.narrationsHead` | اس کتاب کے حوالے والی روایات | الروايات المستشهد بها من هذا الكتاب | Narrations citing this book |
| `reader.research` | روایت کی تحقیق | تحقيق الرواية | Narration research |
| `reader.sectionCount` | {count} حصے | {count} أقسام | {count} sections |
| `more.sub` | آپ کی لائبریری، ترتیبات اور تعارف | مكتبتك والإعدادات والتعريف | Your library, settings and about |
| `more.yourLibrary` | آپ کا ذخیرہ | مكتبتك | Your library |
| `more.libraryShort` | کتب خانہ | المكتبة | Library |
| `more.bookmarksCount` | {count} محفوظ | {count} محفوظة | {count} saved |
| `more.historyCount` | {count} پڑھی گئیں | {count} مقروءة | {count} read |
| `more.filesCount` | {count} پی ڈی ایف | {count} ملف PDF | {count} PDFs |
| `more.sourcesCount` | {count} کتب | {count} كتاب | {count} books |
| `more.settingsHint` | انداز، فونٹ، زبان، اپ ڈیٹ | المظهر والخط واللغة والتحديث | Theme, font, language, updates |
| `more.aboutHint` | کتاب، مقدمہ اور تقاریظ | الكتاب والمقدمة والتقاريظ | Book, introduction and endorsements |
| `more.contact` | رابطہ و رائے | اتصل بنا وأرسل رأيك | Contact & feedback |
| `common.pageNotListed` | صفحہ درج نہیں | الصفحة غير مذكورة | Page not listed |
| `common.clear` | صاف کریں | مسح | Clear |
| `common.undo` | واپس لائیں | تراجع | Undo |
| `common.pageShort` | ص {page} | ص {page} | p. {page} |
| `settings.groupAppearance` | ظاہری شکل | المظهر | Appearance |
| `settings.contentInfo` | مواد کی معلومات | معلومات المحتوى | Content info |
| `settings.cellularTitle` | موبائل ڈیٹا پر اپ ڈیٹ | التحديث عبر بيانات الجوال | Update on mobile data |
| `settings.cellularHint` | وائی فائی نہ ملے تو موبائل ڈیٹا استعمال کریں | استخدم بيانات الجوال عند تعذر الواي فاي | Use mobile data when Wi-Fi is unavailable |
| `settings.previewArabic` | بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ | بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ | بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ |
| `settings.langUr` | اردو | الأردية | Urdu |
| `settings.langAr` | العربية | العربية | Arabic |
| `settings.langEn` | English | الإنجليزية | English |
| `about.sub` | مقدمہ و تقاریظ | المقدمة والتقاريظ | Introduction & endorsements |
| `about.researchBy` | تحقیق: {name} | تحقيق: {name} | Research by {name} |
| `about.contentsHead` | مقدمہ اور تقاریظ | المقدمة والتقاريظ | Introduction and endorsements |
| `about.introTitle` | مقدمہ | المقدمة | Introduction |
| `about.introHint` | مصنف کا مقدمہ، حصہ اول سے — یونیکوڈ متن میں۔ | مقدمة المؤلف من الجزء الأول — نص يونيكود. | Author's introduction from Part 1 — in Unicode text. |
| `about.endorsementsHead` | تقاریظ | التقاريظ | Endorsements |
| `about.offlineHint` | کتاب کا سرورق اور تقاریظ اصل صفحات سے ہیں۔ | غلاف الكتاب والتقاريظ من الصفحات الأصلية. | Book cover and endorsements are from the original pages. |
| `sources.countLabel` | {count} مصادر | {count} مصدر | {count} sources |
| `sources.sortMost` | زیادہ حوالے | الأكثر استشهادا | Most cited |
| `sources.sortAlpha` | نام | أبجديا | A–Z |
| `filters.apply` | {count} نتائج دکھائیں | اعرض {count} نتيجة | Show {count} results |
| `footnote.locationLabel` | یہ حوالہ یہاں دیا گیا ہے | هذا المرجع مذكور هنا | This reference appears in |
| `footnote.verbatimNote` | حوالے کا متن اصل کتاب کے حاشیے کے مطابق ہے، بغیر کسی تبدیلی کے۔ | نص المرجع كما ورد في حاشية الكتاب الأصلية دون تغيير. | The reference text is exactly as printed in the original book's margin. |
| `bookmarks.count` | {count} محفوظ روایات | {count} رواية محفوظة | {count} saved narrations |
| `bookmarks.sortRecent` | حالیہ | الأحدث | Recent |
| `bookmarks.sortBook` | کتاب | الكتاب | Book |
| `bookmarks.saved` | محفوظ | محفوظة | Saved |
| `bookmarks.removed` | محفوظات سے ہٹا دیا | أزيلت من المحفوظات | Removed from saved |
| `history.today` | آج | اليوم | Today |
| `history.yesterday` | کل | أمس | Yesterday |
| `history.clearConfirm` | یقینی؟ صاف کریں | متأكد؟ امسح | Sure? Clear |
| `history.cleared` | تاریخچہ صاف ہو گیا | مسح السجل | History cleared |
| `library.count` | {count} PDF فائلیں | {count} ملف PDF | {count} PDF files |
| `library.sortNewest` | تازہ ترین | الأحدث | Newest |
| `library.sortName` | نام | الاسم | Name |
| `library.needsInternet` | اس کے لیے انٹرنیٹ درکار ہے | يتطلب اتصالا بالإنترنت | Needs an internet connection |

**Ruling labels are not new keys.** Badges, search chips and the filter sheet read the existing `ruling.all`, `ruling.fabricated`, `ruling.very-weak`, `ruling.no-chain`, `ruling.other` strings verbatim (and `ruling.chip` for `{label} ({count})`); the reader hukm header uses existing `hadith.hukm` «حکم». No `ruling.short.*`, «غیر ثابت» or «بے بنیاد» labels are added; `not-established` and `baseless` are counted only in the ۹۶۱ total.

**Search example chips (`search.example1..4`)** — these are queries against the Urdu corpus, so the query strings stay identical in every locale (an English translation would return nothing): `search.example1` = نماز، `search.example2` = مسواک، `search.example3` = جنت، `search.example4` = حیاتِ نبوی. If English wants a gloss, add a separate display-label key later; the query value must remain the Urdu word.

**Optional micro-keys to confirm (not in the tables above):**
- `narrators.centuryShort1..10` — the narrator rail in frame 06 shows short forms («پہلی صدی») while the existing `narrators.century1..10` say «پہلی صدی ہجری». Either reuse the existing longer labels in the rail (recommended: no new keys, rail scrolls) or add the short variants.
- `history.dayCount` — reuse existing `all.count` («{count} روایات») for the group pill.
- `more.zero` — when a tile has no items, show the count key with `۰` (formatted) rather than a separate «کوئی نہیں» string.

### 11.3 Existing keys reused (no copy change)

| Area | Keys |
|---|---|
| Tabs / titles | `tabs.search`, `tabs.all`, `tabs.books`, `tabs.narrators`, `tabs.more`, `all.title`, `all.list`, `all.chapters`, `all.count`, `all.allBooks`, `all.chooseBook`, `books.title`, `books.count`, `books.pdf`, `books.series`, `books.other`, `narrators.title`, `narrators.filter`, `narrators.studies`, `narrators.narrations`, `narrators.study`, `narrators.otherStudies`, `narrators.related`, `narrators.died`, `narrators.all`, `more.title`, `more.bookmarks`, `more.history`, `more.library`, `more.settings`, `more.about`, `sources.title`, `sources.intro`, `sources.filter`, `sources.cites`, `sources.empty`, `sources.emptyHint`, `library.title`, `library.hint`, `library.empty`, `about.title`, `about.body`, `about.intro`, `about.website`, `about.privacy`, `about.contactName`, `about.email`, `about.feedback`, `about.feedbackHint`, `about.contents`, `about.contentsCount`, `about.fromWebsite`, `about.scanMissing` |
| Home | `home.statHadith`, `home.statParts`, `home.statBooks`, `home.statNarrators`, `home.cardSearch`, `home.cardAll`, `home.cardChapters`, `home.cardNarrators`, `home.cardLibrary`, `home.cardAbout`, `home.chapterSamples`, `home.narratorSamples`, `search.examples` |
| Search / filters | `search.title`, `search.placeholder`, `search.examples`, `search.recent`, `search.clearRecent`, `search.results`, `search.closeMatches`, `search.noResults`, `search.noResultsHint`, `search.filters`, `search.allBooks`, `search.allChapters`, `search.book`, `search.chapter`, `search.clearFilters`, `search.narrators`, `search.offline`, `search.continue` |
| Rulings | `ruling.title`, `ruling.all`, `ruling.fabricated`, `ruling.very-weak`, `ruling.no-chain`, `ruling.other`, `ruling.chip` (used verbatim; no new ruling-label keys) |
| Reader / hadith | `hadith.hukm`, `hadith.hukmPrefix`, `hadith.references`, `hadith.related`, `hadith.narrators`, `hadith.share`, `hadith.bookmark`, `hadith.bookmarked`, `hadith.openWebsite`, `hadith.textSize`, `hadith.footnote`, `hadith.section`, `hadith.notFound`, `hadith.pdfPage`, `hadith.pdfPages`, `hadith.prev`, `hadith.next`, `hadith.print`, `hadith.reviewedBy`, `hadith.published`, `hadith.headingsOnly`, `hadith.fullResearch`, `hadith.copy`, `hadith.copied`, `hadith.contents` |
| Narrators | `narrators.byCentury`, `narrators.centuryChip`, `narrators.century1..10`, `narrators.centuryN`, `narrators.centuryNone`, `narrators.sortName`, `narrators.sortDeath`, `narrators.sortMentions`, `narrators.mentions`, `narrators.mentionsOne` |
| More / settings | `more.sourcesHint`, `settings.title`, `settings.language`, `settings.languageSystem`, `settings.theme`, `settings.themeSystem`, `settings.themeLight`, `settings.themeDark`, `settings.font`, `settings.fontJameel`, `settings.fontMehr`, `settings.textSize`, `settings.preview`, `settings.content`, `settings.builtAt`, `settings.counts`, `settings.allowCellular`, `settings.checkNow`, `settings.checking`, `settings.upToDate`, `settings.updated`, `settings.waitingWifi`, `settings.appUpdate`, `settings.checkFailed`, `settings.notOnWeb`, `settings.app`, `settings.version` |
| Bookmarks / history / library | `bookmarks.title`, `bookmarks.empty`, `bookmarks.emptyHint`, `history.title`, `history.empty`, `history.emptyHint`, `history.clear` |
| Common / desktop | `common.retry`, `common.error`, `common.loading`, `common.notFound`, `common.goHome`, `common.close`, `common.updatedBanner`, `common.dismiss`, `common.done`, `desktop.updateAvailable`, `desktop.install`, `desktop.installing`, `desktop.later`, `desktop.updateFailed`, `appName` |

When implementing: add all new keys to all three JSON files in one change, keep key parity, and run the existing translation tests. The `.n-data` notes in some frames abbreviate long paragraphs for brevity; the app always renders the stored key text word for word (e.g. `settings.preview`, `sources.intro`, `library.hint`).

---

## 12. Implementation map (after approval)

No implementation exists yet. This is how the approved board maps onto the current codebase, in reviewable increments.

| Area | Current file(s) | Work |
|---|---|---|
| Tokens | `apps/app/src/theme/tokens.ts` | Add `palette.light`/`palette.dark` values from §2 (paper, surfaces, inks, lines, primary/hero, teal-soft, gold, highlight, overlay); add `ruling` map with `{text, bg}` pairs for light/dark (labels always come from the existing `ruling.*` keys); extend `space` (lg 18, xxl 36), `radius` (sm 12, md 16, lg 18, sheet 28, hero 30, pill 999), `elevation` (sm/md/lg), and extend `motion` (`fast: 150`, `normal: 220`, `sheet: 280`, `exit: 180`). Keep old colour names as aliases during migration so untouched screens compile. |
| Typography | `tokens.ts`, `components/ui/primitives.tsx` (`AppText`), `theme/typography.ts` | Implement the five roles in §3: Urdu/Jameel (Mehr switchable) for all Urdu; Bashar for Arabic book content; Vazirmatn (no tashkeel) for app-authored Arabic kickers/labels/names; Uthmanic Hafs for the Basmala/Qur'an; ARBO DT 1 for honorific letters; system sans for Latin/digits. Role presets: heroTitle 34/1.72, pageTitle 27/1.75, appBarTitle 22/1.5, articleTitle 26–30, reading 15–17.5/1.9–2.05, hcardTitle 17/1.95, compactTitle 15.5/1.85, meta 10.5–14.5, pageKicker 16, appBarKicker 12, Arabic UI name 12.5–19, quote 19/2.05, Basmala 25/1.9 (hero) and 21/2 (preview). `AppText` picks Jameel vs Mehr from settings; no bold for Jameel. Wrapping helpers for Latin tokens (`ltr`) and honourific/gold spans. |
| Fonts | `apps/app/src/theme/fonts.ts`, `apps/app/assets/fonts/` | Add `ARBO-DT-1-book` (ARBO DT 1), `UthmanicHafs1Ver18` (KFGQPC Uthmanic Hafs) and `Vazirmatn-Regular/Bold` from `docs/design/fonts/`; convert woff2 → ttf for native `expo-font` if required and verify Android/iOS/web. Keep files unmodified, ship the KFGQPC licence notice. Existing Jameel, Mehr, Bashar and Noto Naskh stay. |
| Honorific glyphs | `packages/core/src/richtext.ts`, `apps/app/src/components/hadith/rich-text.tsx` | Render stored honorific letters (`l`, `r`, `R`, `q`, `p`, `e`, `E`, `s`, `n`, `m`) as ARBO DT 1 glyph spans using the website's letter map, tinted by surrounding ink/gold; keep stored characters untouched and existing search/normalisation tests green; add tests for all letters. |
| Motion | `apps/app/src/theme/motion.ts` | Keep `easeOut`, `easeInOut`, `pressedScale` (0.97), `pressTransition`, `popAnimation`; add `sheetSpring` (damping .86, stiffness 240), `listStagger` helper (24 ms, cap 6–8), `exitTransition` (180 ms), `reducedFade` (≤120 ms). All consumers check `useReducedMotion()`. |
| Primitives | `apps/app/src/components/ui/primitives.tsx`, `states.tsx`, `tab-header.tsx`, `filter-field.tsx` | Restyle `AppText`, `Card`, buttons, inputs to the tokens; add `RulingBadge`, `HukmCallout`, `Chip`, `SegmentedControl`, `Switch`, `Slider`, `Accordion`, `QuoteBox`, `SnackbarHost` (with undo action), `Sheet` (spring + drag-dismiss + scrim + focus/back handling), `AppBar`, `PaperHead`, `SectionHead`, `Hero`, `CollectionHero`, `ProfileHeader`, `SourceTile`, `NarratorCard`. Restyle `EmptyState`, `ErrorState`, `ListSkeleton` to the calm states. |
| Chrome / navigation | `apps/app/src/app/_layout.tsx`, `(tabs)/_layout.tsx`, `(tabs)/_layout.web.tsx` | Floating glass tab bar (BlurView on native, backdrop blur + solid fallback on web), shortened labels via `tabs.allShort`, reader bar handling, sheet presentation options for `search-filters` and `footnote` on native/web, centered content column. |
| Screens 01–06 | `(tabs)/index.tsx`, `(tabs)/all.tsx`, `(tabs)/books.tsx`, `(tabs)/narrators.tsx` | Apply the frames in order; move any new formatting/grouping into pure helpers (tests); reuse existing hooks/queries and pagination/virtualisation. `chapters` view stays a state of the All tab. |
| Screens 07–08 | `hadith/[slug].tsx` + `components/hadith/*` | Editorial reader layout, hukm callout, research accordion, quote box, footnote pills, reader bottom bar + progress, contents sheet, dark theme handling. Preserve stored text and render stored honorific letters with ARBO DT 1 glyphs. |
| Screens 09–10, 11 | `(tabs)/more.tsx`, `settings.tsx`, `about.tsx` | More hub (continue card, library tiles, list); settings groups, seg controls, slider + live preview, update status strip; About book panel, stats, accordion, scan viewer with offline hint. Reuse existing settings store, update hooks and bundled assets. |
| Screens 12, 13–16 | `sources/index.tsx`, `narrators/[slug].tsx`, `books/[book].tsx`, `chapters/[slug].tsx`, `sources/[name].tsx` | Restyle lists and shared collection hero; narrator profile header + studies accordion; source Arabic typography; virtualise long lists. |
| Screens 17–18 | `search-filters.tsx`, `footnote.tsx` | Present as sheets without breaking deep links/routes; wire apply-count, clear, copy, origin jump; keep state stores unchanged. |
| Screens 19–21 | `bookmarks.tsx`, `history.tsx`, `library.tsx` | Reuse narration card; undo snackbars; inline clear confirm; day grouping helper; library covers and sort; offline snackbar. Screens still only call existing hooks; no SQL. |
| i18n | `apps/app/src/i18n/ur.json`, `ar.json`, `en.json` | Add §11 new keys in all three files together, keeping key parity; reuse existing keys where listed (including the verbatim `ruling.*` labels and `hadith.hukm`; do not add ruling-label keys). Run translation parity tests. |
| Desktop/web | `(tabs)/_layout.web.tsx`, web styles | Hover/focus-visible states, keyboard `/` + Esc, focus trap in sheets, centered dialog sheets, no shared-element transitions on deep links. |

Suggested delivery order (each step independently checkable at phone width in RTL):

1. Tokens, font registration/assets (ARBO DT 1, Uthmanic Hafs, Vazirmatn), typography helpers + honorific glyph rendering, motion constants, primitives (no visible screen change yet beyond colour/type refresh).
2. i18n keys + parity tests.
3. Home + Search (01–02), All/Chapters/Books/Narrators (03–06).
4. Reader light/dark (07–08) + footnote sheet (18).
5. More, Settings, About (09–11).
6. Sources + three detail templates (12–16).
7. Filter sheet (17), Bookmarks/History/Library (19–21).
8. Desktop polish, accessibility and performance pass, final screenshots.

---

## 13. Verification plan

Before any PR is declared done:

- `npm test`, `npm run typecheck`, `npm run lint` all green.
- New pure-helper tests: ruling colour lookup for all six stored ruling values, ruling chip/category lists matching existing `RULING_FILTERS` (four categories + all; `not-established`/`baseless` counted only in total; labels read verbatim from `ruling.*`), page label formatting (`common.pageShort`, `common.pageNotListed`, existing `hadith.pdfPage(s)`), history day grouping (today / yesterday / older, duplicate moves to top, undo restores timestamps), sort comparators (library newest/name, bookmarks recent/book, sources most cited/A–Z), count/digit formatting, and translation key parity (ur/ar/en identical key sets, placeholders preserved).
- Run the app at phone width in RTL and compare each of the 21 screens against `docs/design/screens/`: light and dark, Jameel and Mehr, text size 85% and 140%, all three languages (layout remains RTL for ur/ar; check en does not clip), reduced motion on/off.
- Typography QA: every Urdu string (app chrome and content) renders in Jameel (or Mehr); Arabic book content in Bashar; Arabic UI kickers/labels/names in Vazirmatn with no tashkeel in app-authored strings; Basmala/Qur'an in Uthmanic Hafs with Uthmanic orthography; stored honorific letters render as ARBO DT 1 glyphs without clipping and stored text remains byte-identical.
- Offline/airplane-mode walkthrough: search, reader, footnotes, about, bookmarks/history; filters; library offline snackbar; update check states; no network calls except the explicit external links/library opens.
- Sheet QA: spring enter, drag-down dismiss, scrim tap, hardware back, Esc on web, focus trap and restore, copy-to-clipboard snackbar, origin jump back to the exact paragraph.
- Accessibility QA: screen-reader labels on every icon button/card/switch; 44dp hit areas; focus-visible rings; contrast check for both themes; 140% text scale clipping check on app bars, chips, tabs, hukm callout and narrator meta.
- Performance QA: virtualised lists (961 narrations, 527 sources, 340 narrators, 16 library files); Reanimated worklets only for transform/opacity/clip-path; no permanent `will-change`; no layout animations; list scroll at 60 fps on a mid-range Android device; startup time unchanged and bundle-size impact of the three added font families measured (ARBO DT 1, Uthmanic Hafs, Vazirmatn; no new images; Jameel, Mehr, Bashar and Noto Naskh already ship in `apps/app/assets/fonts`).
- Regression QA: snapshot update replaces content DB and preserves user DB; deep links to `hadith/[slug]`, `books/[book]`, `chapters/[slug]`, `narrators/[slug]`, `sources/[name]` still work; existing desktop `(tabs)/_layout.web.tsx` behaviour preserved; content snapshot builder and `@tehqeqat/core` untouched.
- Record the final result in `docs/PROGRESS.md` in the same PR as the work.

Known risks to watch during implementation:
- Nastaliq metrics clip at small sizes/line heights — never go below the existing minimums; test Android first.
- Blur on low-end Android is costly — use a solid translucent fallback when blur is unavailable or reduced motion is on, and never animate the blur radius.
- Six ruling pairs in dark mode need a measured contrast pass before lock-in; adjust the dark soft backgrounds (not the text hue) if any pair falls below AA.
- Long Arabic source titles and long Urdu part names must wrap/truncate as specified, never push badges or actions off the row.
- Accordions snap height instead of animating layout; if a smoother reveal is wanted later, use `clip-path`/transform, not height animation.

---

## 14. Open decisions for review

1. **Approval:** approve all 21 screens as drawn, or list per-screen revisions. Implementation starts only after approval.
2. **Kickers in English:** keep the Arabic kickers (recommended, matches the site) or show localized English kickers in `en`.
3. **Blend theme:** replace the current blue primary (`#00728F`) with the deep teal / gold palette in §2. (The board assumes yes.)
4. **More tab:** accept the continue-reading card + 2×2 library tiles + unified list, keeping the same destinations and no new routes.
5. **Ruling labels (fixed):** existing `ruling.*` strings stay verbatim on badges, chips and the filter sheet; no short labels are added, and `not-established` / `baseless` get no invented label or chip (total only). To approve here: only the dark ruling colour pairs.
6. **Narrator century rail:** reuse the existing long «پہلی صدی ہجری» labels or add short rail variants (`narrators.centuryShort1..10`).
7. **Search examples:** keep the example chips as Urdu query words in all locales (recommended, since search runs against the Urdu corpus); English would otherwise need a display gloss.
8. **Library covers:** patterned deep-teal «جلد n» tiles for volume files when no stored cover image exists (recommended) — stored names and dates remain untouched.
9. **Fonts (revised 20 Dec):** Jameel default for **all** Urdu (content and app UI), Mehr switchable; Bashar for Arabic book content; Vazirmatn (no tashkeel) for app-authored Arabic kickers/labels/names; Uthmanic Hafs for the Basmala/Qur'an with Uthmanic orthography; ARBO DT 1 for stored honorific letters. New font files (`docs/design/fonts/` → `apps/app/assets/fonts/` after approval): ARBO DT 1, Uthmanic Hafs, Vazirmatn Regular/Bold. Never bold Urdu (the board assumes yes).
10. **Scope of first PR:** suggest landing tokens + primitives + i18n first, then screen batches as listed in §12, so each batch can be reviewed on device before the next.

Once approved, reply with the approved screens (or changes), and implementation will begin with the token/i18n foundations.




