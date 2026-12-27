# Design v2 (27 Dec 2026): working prototype, awaiting approval

A phone-sized prototype on the real snapshot. No app source changed. It revises the static board in `../preview.html`; where they differ, v2 is the newer proposal.

Run: `node_modules/.bin/tsx docs/design/v2/build-data.ts`, compress `JameelNooriNastaleeq.ttf` to `fonts/Jameel.woff2` (fontTools; about 80 s, once), then `python -m http.server -d docs/design/v2`. `data/` and `fonts/` are git-ignored.

## What changed from v1, and why

| v1 | v2 |
|---|---|
| Urdu labels at 11–13 | Nothing in Nastaliq below 15, the app's own `minNastaliqSize` |
| An Arabic heading over an Urdu heading on every screen | One heading |
| Research behind a stack of closed accordions | Research open and readable; «فہرست» jumps to a section |
| Narrators, references, related narrations far down the page | Four tabs under the ruling: تحقیق، روات، حوالہ جات، متعلقہ |
| Every item a white card on beige | White page, hairline rows; colour kept for rulings and book covers |
| Same teal cover for every part | A binding colour per part, so a part is recognised at a glance |
| Tabs تلاش، احادیث، کتب، روات، مزید | ہوم، کتب (with topics)، تلاش (all narrations)، روات، ذخیرہ |

Taken as ideas from «جامع الكتب التسعة» (Play Store page and screenshots only): text first with study tools under it, coloured book covers, personal folders, shareable cards. Its reviews complain about copying, screen readers and browsing book → chapter → narration, so those need care here.

Unchanged: stored text, book names, ruling labels verbatim.

## New features proposed

- Narration of the day (chosen on the device from the date). Reading resumes from home.
- Folders and a private note per narration: new tables in the **user** database, so a user schema bump and a migration test.
- Share card that always carries the ruling, so a fabricated narration cannot travel without it. The app needs image export (a native module).
- Paper reading theme beside light and dark.

## Prototype limits

- Search covers titles, rulings and topic names, not the research text; the app's FTS search does and stays.
- The share card is a preview; only its text can be copied. Urdu interface only.
- Left out: sources («مصادر»), PDF library, About, update settings, ruling + book combined filter. They stay in the app; proposed home: a gear screen and the کتب tab.
