# Progress

Where the work stands, what was learned, and exactly where to pick up. Update this file at the end of every working session, in the same PR as the work. The plan itself is [`PLAN.md`](PLAN.md).

## Status — 18 Dec 2026

| Phase | State |
|---|---|
| 0 · Foundations | **Done** (PR #1) |
| 1 · App data layer | **Runs on an Android phone** (development build, 11 Dec); content swap test still to do |
| 2 · Screens | **Runs on an Android phone**: search, detail, all narrations, books, narrators, more, settings seen in screenshots; full airplane-mode walkthrough and iPhone remain |
| 3 · Mobile release | Config done (`eas.json`, OTA, scheme, privacy page); builds and store steps need accounts |
| 4 · Desktop | **Runs on Windows 11** (release build, 14 Dec); self-update code and feed done, waits for the signing secret and a first `desktop-v*` release; Windows 10 install and an N → N+1 update test remain; download page live at app.tehqeqatehadees.com |
| 5 · Polish and public release | Not started (announcements banner and PDF library already in) |
| 6 · Match the 12 Dec website | **Done**: 19 `feat/narration-page`, 21 `feat/books-groups`, 22 `feat/all-by-book`, 20 `feat/search-home`, 23 `feat/about-bundled` |
| 7 · Theme and motion review | Steps 24–28 done (`feat/theme-motion`; 26 on `feat/narration-page`); haptics wait for the owner |

## Desktop finished, 14 Dec 2026 (`feat/desktop-finish`)

- **First real run.** The release build opened on Windows 11 and searched offline from the bundled snapshot (ruling counts 277 · 141 · 432 · 106 on the home). Two bugs that would have broken the first release, both fixed:
  - `beforeBuildCommand` (`npm --prefix ../.. --workspace apps/app …`) failed with «No workspaces found», so `tauri build`, and the `desktop.yml` workflow with it, never got past the web export. Now `cd ../app && npm run export:web`.
  - Tauri adds hashes of the page's own styles to the CSP, and a hash makes browsers ignore `'unsafe-inline'`, so every `<style>` that react-native-web and expo-font insert at run time was blocked: no Nastaliq, icons as boxes, browser-default buttons. `dangerousDisableAssetCspModification: ["style-src"]` keeps scripts hashed and lets styles through. (The earlier CSP check served the export in a browser with the plain CSP, so it could not see this.)
- **Self-update** (`tauri-plugin-updater`): the shell's own commands `check_update` and `install_update` (`src-tauri/src/lib.rs`); 5 s after launch the page asks once (`features/desktop/update.web.ts`, never in a browser, quiet when offline) and the search home shows «ایپ کا نیا ورژن … دستیاب ہے» with «انسٹال کریں» / «بعد میں» (`update-banner.tsx`; ur, ar, en). Installing checks the signature, installs (Windows: passive NSIS) and restarts.
- **Feed**: `desktop-latest/latest.json` in this repository's releases (a fixed tag, because the `content-*` releases make GitHub's "latest" unreliable). `desktop.yml` signs the build (`TAURI_SIGNING_PRIVATE_KEY`) and, when a draft `desktop-v*` release is published by hand, its `feed` job copies `latest.json` there.
- **Signing key** generated 14 Dec at `%USERPROFILE%\.tauri\tehqeqat-desktop.key` (no password; not in the repository); the public key is in `tauri.conf.json`. Steps for the secret, a release and a local build: `docs/desktop-release.md`.
- **Print on macOS**: the page asks the shell's `print_page` (`WebviewWindow::print`) instead of `window.print`, which macOS WebViews ignore; `window.print` stays the fallback. `lib/tauri.web.ts` holds the shell calls (`invokeShell`, `isDesktopShell`).
- Checked: `cargo check`, a signed local `tauri build` (16.6 MB NSIS installer and its `.sig`), the window rendering styled at 1100 px, `npm test` (130), typecheck, lint. **Not yet:** an update from one published version to the next (needs the secret and two releases), the update banner on screen (shows only when the feed has a newer version), Windows 10, macOS and Linux builds (first run of `desktop.yml`). Still no native menu (the plan's command palette is the search screen, Ctrl+K).

## Home, books and all narrations, 13 Dec 2026 (PLAN steps 20–22)

- **20 Home** (`feat/search-home`, `features/search/home-sections.tsx`): below the search examples and ruling filter, the counts (روایات، حصے، کتب، روات), the website's six cards (search focuses the field; «ابواب» opens all narrations at `?view=chapters`; «کتب خانہ» is the Books tab, as on the website), «چند ابواب سے روایات» (four chapters with their first narration, `listChapterSamples`) and «چند روات — ہر بار نئے نام» (eight narrators); both picks change each time the screen opens (`pickSample`, seeded, tested).
- **21 Books** (`feat/books-groups`): the series under its own title with «14 حصے، 713 روایات», each part with its year, count and a PDF button; «مقدمہ اور طریقۂ تحقیق» opens About; «تعاقبات»; «دیگر (5)», the library PDFs that are no book's PDF (`listOtherFiles`, tested).
- **22 All narrations** (`feat/all-by-book`): «کتاب منتخب کریں», an `@expo/ui` Picker that narrows the list to one book (961 → 55 for part five on web).
- Found on web and fixed: the books' PDF button was a button inside a button (invalid HTML); the picker sized to the longest title and pushed the page sideways. Checked at 390 px in RTL; no console errors.

## Narration page, 12 Dec 2026 (`feat/narration-page`, PLAN step 19 and 26)

- Under the title, as on the website: the breadcrumb (the part's short name from its title, `bookShortName` in core; the section; the chapter; the PDF page), «تحقیق و نظرِ ثانی: مفتی طارق امیر خان صاحب» and «تاریخِ اشاعت» from `authored_at`.
- «صرف عنوانات / مکمل تحقیق» close or open every section; «کاپی» copies the whole research as text (`narrationPlainText` in core, tested; `expo-clipboard`, a native module, so the next phone build needs it); «فہرستِ مضامین» lists the sections, the references and the related narrations, and a line opens that section and scrolls to it.
- Step 26: the sections are one group divided by hairlines (`Accordion grouped`, controlled by the screen); the ruling has a primary bar on its start edge; narrators are one grouped list. Print gets the credits and joins its meta line with «، ».
- Checked on web at 390 px in RTL: open all (26,634 characters of text) and close all (4,257), a contents line lands on its section open, copy puts 24,535 characters on the clipboard; no console errors.

## Theme and motion, 12 Dec 2026 (`feat/theme-motion`, PLAN Phase 7)

- **24** The «·» separator becomes «، » in Urdu and Arabic (`listSeparator` in `i18n`; the search line, Settings' counts, the search filter chip): beside Urdu digits «·» looked like «۰». Dates go through `formatNumber`, so the snapshot date is in Urdu digits like the rest. The version stays «1.0.0» on purpose: in Urdu digits «۱.۰.۰» has the same dot-and-zero problem.
- **25** `textMuted` darkened to 4.5:1 on `surfaceSunken` (light `#646F79`, dark `#8A959D`); Nastaliq interface text is never under 15 (`minNastaliqSize`); Settings' slider and switch get the theme's primary through `Host seedColor`.
- **27** Result cards show book and chapter as one line of plain text (they were badges that did nothing); `Badge` with `onPress` is a link and looks like one (primary tint) — used for book, chapter and PDF on the narration page. A tab's count sits on the title's line. Books: the series is a list of rows, not a grid. `elevation.card` is a `boxShadow` string; `smoothCorners` (`borderCurve: 'continuous'`, iOS only, since web would pass it on) on cards, groups, segmented, buttons and the accordion.
- **28** `theme/motion.ts` (ease-out `cubicBezier(0.23, 1, 0.32, 1)`, press scale 0.97, bookmark swell). Buttons, chips and icon buttons shrink on press (`ScalePressable`, 120 ms CSS transition; a dim instead with reduced motion); tappable cards darken instead of fading. The accordion's chevron turns (220 ms) and a section the reader opens fades in (150 ms); height never animates. The skeleton is a Reanimated CSS animation, still with reduced motion. The bookmark icon swells once when the reader saves (not when a saved bookmark loads in). No haptics: Android's vibration permission is blocked on purpose (`app.json`, `docs/play-store.md` says «internet and network state only»), so adding it is the owner's call.
- Checked: typecheck, lint, 110 tests; web at 390 px in RTL (search, books, narrators, settings, a narration, opening a section mid-turn): no console errors. **Not yet:** the feel on an Android release build (press scale, chevron, bookmark swell, reduce-motion on and off) and dark mode on the phone.

## Website changes found on 11 Dec 2026

The website's API changed without changing any narration's `updated_at`, so the nightly build kept its cached copies and nothing failed:
- `hukm` (ruling as HTML) is gone; `ruling_text` (plain text) and `ruling_category` replace it. Categories on 11 Dec: `fabricated` 277, `very-weak` 141, `no-chain` 432, `other` 106 (the four the website filters by, same counts) and `not-established` 3, `baseless` 2 (no filter on the website). The detail gives a ruling text for 853 of 961; the rest have none on the website either. The list rows carry the ruling text less often than the detail. The `content-20261207` snapshot had no ruling for 613 of 961 narrations.
- The detail has `pdf_file` (an id in `/api/files`), `pdf_page_start`, `pdf_page_end`, `tags`, `ruling_source`, `raw_content`, `created_at`.
- On the site: ruling filters on search and all narrations with labels «من گھڑت یا جو من گھڑت کے معنی میں ہو», «شدید ضعیف یا جو اس کے معنی میں ہو», «سندا نہیں ملتی یا جو اس کے معنی میں ہو», «دیگر»; «حکم: …» under every search result; «حصہ · فصل · روایت N · PDF ص N» on the detail; previous / next narration; a sources page («مصادر», 532 books cited in footnotes, each linking to its narrations); narrators by century of death; contact (phone, email, feedback form) on every page.

Fixed in the builder (`feat/rulings-data`): reads `ruling_text`, `ruling_category` and the PDF pages into new nullable columns (`ruling_category`, `pdf_url`, `pdf_page_start`, `pdf_page_end`; schema version stays 1 because older apps ignore them and `getHadith` reads them with a null fallback); `HADITH_CACHE_VERSION` forces one re-fetch of every narration; every narration and narrator is also re-fetched once a week on its own night (`isDueForRefresh`, about 140 + 50 requests a night); the build fails instead of publishing when fewer than 80% of narrations have a ruling or a category is unknown (`checkRulings`). The first run after merging failed this guard as it should have (90% was too strict, and two categories were new); fixed in `fix/ruling-guard`, which also saves the API cache when a build fails so a failed night never costs a second full crawl. The full re-fetch then runs in the 03:00 PKT nightly instead of a second manual run the same day.

## Website changes found on 12 Dec 2026 (afternoon)

The website was redesigned. Checked page by page (about 50 requests by hand, once):
- **Content release** `content-20261212-1118` (run by hand; the scheduled nights of 11 and 12 Dec never started): 961 narrations, rulings for 853, PDF pages for 571, 532 sources with 7,682 links (the same total as the website). Ruling categories: fabricated 277, very-weak 141, no-chain 432, other 106, not-established 3, baseless 2. The website's filter still has the four categories only; the five narrations in the last two are found under «تمام احکام» only, as on the website, and the app does the same.
- **Search** (`/search-hadees`): the ruling filter is now a dropdown «حکم:» beside the field, shown before searching; a note that words from the full research also find a narration (the app's search already covers the research text).
- **Home**: counts (961 روایات، 14 حصے، 17 کتب، 340 روات), six cards (search, all, chapters, narrators, library, about), «چند ابواب سے روایات» (chapters with a sample narration), «چند روات — ہر بار نئے نام» (from the new `/api/narrator-samples`).
- **Narration page**: breadcrumb «حصہ پنجم · فصل اول · روایت 13 · PDF ص 220»; «تحقیق و نظرِ ثانی: مفتی طارق امیر خان صاحب»; «تاریخِ اشاعت: 1 مارچ، 2021»; «صرف عنوانات / مکمل تحقیق»; «کاپی / محفوظ»; «فہرستِ مضامین» (sections, حوالہ جات, متعلقہ روایات); previous / next. «روایت 13» is still not in the API, and the list order gives 19 for that narration, so the app still leaves the number out.
- **Books** (`/books`): grouped — the series with its 14 parts (count, year, PDF each) and «مقدمہ اور طریقۂ تحقیق»; «تعاقبات» (three books); «دیگر (5)» PDFs. The API has no group field; `is_series` separates the first group.
- **Chapters**: 69 chapters under 14 headings (`parent`, which the app already groups by).
- **All narrations**: «ابواب کے لحاظ سے / تمام روایات ایک فہرست میں» (the app has both) and «کتاب منتخب کریں».
- **About** (`/about`): stats, the author's مقدمہ from part one as text with a 31-heading contents list, the تقاریظ as images, «توضیح تعبیرات». No API serves it (`/api/about` and similar are 404).
- The API ignores `?ruling=` on `all-hadees`; the detail still sends `hukm` (HTML) for some narrations with `ruling_text` null, which the builder handles.

What to change is Phase 6 in PLAN.md (steps 19–23).

## Sources found on 12 Dec 2026

The website's API lists sources: `/api/sources` gives `{books: [{name, count}]}` (532 books, most cited first, the same list as the «مصادر» page) and `/api/sources?name=<name>` gives `{name, narrations: [{slug, title}]}` in the website's order. (`/api/sources/<name>` is a 404.) A narration's detail does not name its sources, so the builder asks once per source. Checked by hand with five requests on 12 Dec; all 7 narrations of «الرسالة القشيرية» are in the 7 Dec snapshot. The same day one detail still sent `hukm` (HTML) with `ruling_text` null; the builder already falls back to `hukm` (`rulingHtml`).

## About page bundled on 12 Dec 2026

The website's new About page (`/about`: intro and stats, the cover, the two تقاریظ as scans, the author's مقدمہ in 29 sections with its references, the part-two introduction and «فائدہ: بندہ کی بعض تعبیرات کی توضیح») is not in the API. It was fetched **once** on 12 Dec 2026 — five requests: the page and its four images (`cover.jpg`, `taqriz-saleemullah-khan.jpg`, `taqriz-noor-ul-bashar-1.jpg`, `taqriz-noor-ul-bashar-2.jpg`) — parsed with `parseAboutPage` (`packages/core/src/about.ts`) by `npm run content:about -- <saved.html>` (no network code), and bundled as `apps/app/assets/about/about.json` plus the images byte for byte. It is **never fetched again**; nothing nightly touches it. If the owner changes the page, save it by hand and rerun the script. The raw page is not committed. The parser keeps text exactly as published (checked: the visible text of all 32 bodies matches the saved page, whitespace aside; all 9 footnote marks resolve); it keeps only the markup `parseRichText` renders, re-escapes all text, and points the footnote marks (the website drops their links) back at their references. Two headings on the website show a stray ARBO letter «l» as plain text (e.g. «… حسن بن محمد l (المتوفی ۶۵۰ھ)»); kept as published.

## What exists now

### `@tehqeqat/core` additions (130 tests in total)
- `about.ts`: `parseAboutPage` turns the saved About page into the bundled JSON; `cleanAboutHtml` keeps only what `parseRichText` renders and escapes the rest.
- `richtext.ts`: Word HTML → blocks of styled runs for native `<Text>` (no WebView). Fonts by `font-class-*` (Urdu / Arabic / Latin), bold, italic, underline, superscript, footnote links and anchors, Word heading paragraphs. ARBO symbol-font letters are written out exactly as the website does for copy and screen readers: honorifics as words (`l` → «رحمہ اللہ»), circled numbers as ①…㉘. `findFootnote()` finds a reference by its `_ftnN` anchor. Checked against all 910 narrations: 12,320 footnote marks, every one resolves.
- `user.ts`: bookmarks, history (200), recent searches (10), settings with defaults and validation, `content_state`.
- `sync.ts`: refresh rules — check at most every 24 h unless asked, back-off 1 h / 6 h / 24 h, retry when waiting for Wi-Fi.
- `library.ts`: display titles (honorifics spelled), lists by slugs/book/chapter/narrator, chapter, announcements, files, content info, canonical website links.

### `npm run content:pull`
Downloads `content-latest` from GitHub Releases, checks the sha256, writes `apps/app/assets/db/hadith.db` (bundled in native builds) and `apps/app/public/db/hadith.db` (web export and desktop). `--from-dir packages/content/out` uses a local build. EAS builds run it through `eas-build-post-install`.

### App (`apps/app`)
- **Data layer** (`src/db`, `src/features/content`): iOS/Android open `hadith.db` (copied from the bundled asset on first launch) and `user.db` with expo-sqlite. Refresh: manifest from GitHub (ETag), `decideUpdate`, Wi-Fi rule, `File.downloadFileAsync`, sha256 with `file.digest`, gunzip with fflate, write `hadith.next.db`, `PRAGMA quick_check` + schema + row count, then swap (previous file kept until the new one is in place) and invalidate all queries; a banner says the collection was updated. Launch check 2 s after first paint; background task every ≥ 12 h stages the file for the next launch. After an app update, a newer bundled snapshot replaces an older downloaded one (compared by `built_at`). Web/desktop use the official SQLite wasm build (it has FTS5): content loaded from `/db/hadith.db`, user DB in memory and saved to localStorage.
- **Screens**: tabs تلاش · تمام احادیث · کتب · روات · مزید; narration detail (title, book/chapter links, حکم, sections as accordions with matched ones open, footnote sheet, references, text size, narrators, related, share, bookmark, open on website); search filters sheet (book, chapter); book, chapter and narrator pages; bookmarks, history, library (PDFs), settings, about, not-found. Every list has loading skeleton, empty and error states.
- **Design**: `src/theme/tokens.ts` (website teal, light/dark), fonts converted from the website's woff2 to TTF (Mehr first, Jameel loads after first paint, Bashar for Arabic, Noto Naskh fallback), Nastaliq line-height factors, RTL forced on native (`expo-localization` plugin `forcesRTL`) and `dir=rtl` on web.
- **i18n**: `src/i18n/{ur,ar,en}.json`. Default interface language is Urdu (Arabic on an Arabic device); Settings switches.
- **Release config**: `eas.json` (development / preview APK / production with autoIncrement, channels), `expo-updates` (`runtimeVersion` = app version), scheme `tehqeqat`, app id `com.techwards.tehqeqatehadees` on Android and iOS (owner confirmed 9 Dec 2026; it cannot change after the first store upload); EAS project `@techwards-subs/tehqeqat-e-hadees` (`5b3ad189-1293-49a8-b42a-960697e680ab`); `expo-dev-client` for the development profile. `docs/privacy.md` for the store listings.

### Desktop (`apps/desktop`)
Tauri 2 shell around `apps/app/dist` (the web export). Plugins: opener (links and PDFs open in the system browser through `src/lib/open-external.web.ts`) and window-state. Strict CSP (no eval; wasm allowed). `npm --workspace apps/desktop run build` exports the web app first. `.github/workflows/desktop.yml` builds NSIS/DMG/AppImage on a `desktop-v*` tag into a draft release.

### Workflows
`mobile.yml`: `mobile-v*` tag → `eas build --platform all` (needs the `EXPO_TOKEN` secret). `desktop.yml` as above. `ci.yml` unchanged (tests, typecheck, lint). All workflows on `actions/checkout@v7`, `setup-node@v7`, `cache@v6` (9 Dec 2026). `tauri-apps/tauri-action` v1 and `expo/expo-github-action` v9 since 12 Dec 2026 (no input we use changed; neither has run yet).

## Verified in this session
- `npm test` (78), `npm run typecheck`, `npm run lint` green.
- `expo export --platform android --platform ios` bundles (3.6 MB Hermes each, snapshot and fonts as assets).
- Web at 390 px, RTL, every screen: no console errors. Search «نماز جنازہ» / «کلمہ» / «جمعہ» with highlights; filter by volume; open narration; bookmark; footnote sheet; bookmarks and history lists; dark theme and English persist across reloads.
- Web export served with the desktop CSP at 1100 px: loads, searches, no CSP violations.
- `cargo build` of the desktop shell compiles (debug exe built; window not opened here).

## Not verified (needs hardware or accounts)
- **Nothing has run on a phone yet.** Needs a development build: `cd apps/app && npx eas-cli@latest build --profile development --platform android` (free tier), then `npx expo start`. Check: first launch offline, Nastaliq not clipped, formSheet footnotes, `@expo/ui` Slider/Switch in Settings, a content swap keeps bookmarks (publish a new `content-*` release or point `RELEASE_BASE` at a test release).
- The background task (physical device only).
- The desktop window itself (built, not opened on Windows 10 here).

## Changes from the plan
- **Desktop uses SQLite wasm in the page, not `tauri-plugin-sql`.** The official `@sqlite.org/sqlite-wasm` build includes FTS5, so the web export searches on its own; the shell needs no database code and the web export works in any browser too (PLAN 9 becomes free).
- **Honorific glyphs are spelled as words** instead of shipping the ARBO symbol fonts.
- Interface defaults to Urdu rather than the device language (most phones here are set to English).
- No zustand: settings live in the user DB behind a React context; TanStack Query for reads.

## Known issues to handle later
- **Desktop content** arrives with new desktop versions only (each build bundles the newest snapshot); release every few weeks. The updater needs the `TAURI_SIGNING_PRIVATE_KEY` secret before the first `desktop-v*` tag (`docs/desktop-release.md`).
- **Web user data** is in localStorage (fine for the desktop shell; a browser clearing site data clears bookmarks).
- **Footnote sheet** on web is a full page (formSheet is native only).
- **Database size on device**: 44 MB (unchanged; see the Phase 0 note on dropping duplicated text columns).
- **"Latest" release label** and **dated content releases pruning**: unchanged from Phase 0.
- `@expo/ui` Slider on web is the browser's range input, left-to-right.
- **Security alerts left open (9 Dec 2026)**: `minimatch@10.2.6` inside `@expo/fingerprint` (build tooling, not in the app; the fix is minimatch 11, so it waits for an Expo SDK release), and `glib` 0.18 in the desktop shell (Linux build only, comes with Tauri's GTK libraries; goes away when Tauri moves on). Neither affects what users run.

## Next

The plan agreed on 11 Dec 2026, in order. One small PR per step; a preview APK to testers after each stage.

1. **Correct data.** As of 12 Dec 07:20 UTC the 11 Dec scheduled run had not started yet (GitHub delays scheduled runs by hours; earlier nights started between 03:00 and 11:30 UTC). After the nightly run, check the new `content-*` release: rulings for ~853 of 961 narrations, categories as above, PDF pages present. Then the content swap test on the phone (bookmarks survive). Sources: the API lists them (see above); done in step 4.
2. **Rulings everywhere.** *Code done (`feat/rulings-ui`):* «حکم: …» under every narration card (search, all, books, chapters, narrators, bookmarks, history; the label is left out when the ruling text already starts with «حکم:»); ruling chips with the website's four labels and counts while searching (`searchHadith` counts every category, then filters; `rulingCounts`); «حکم کے لحاظ سے» on the search home lists every narration of a ruling, like `/search-hadees?ruling=…`. Snapshots without categories show no chips (`rulingCategorySql` checks the column once per connection). Checked on the web export at 390 px in RTL with a local preview snapshot (categories copied from the list API; never published): no console errors. Still to do: look at it on the phone once the nightly release has the categories; then a preview APK to testers. Start the Play 14-day tester clock as soon as the friend's account allows.
3. **Reading page.** *Code done (`feat/reading-page`):* «PDF ص ۳۹۸» badge beside the book and chapter (opens the part's PDF at `#page=` where a PDF exists; browsers honour the page, phone viewers open at the start); previous / next narration in the same book in list order (`getNeighbours`; previous on the right, next on the left; `router.replace` so Back returns to the list); share text with title, ruling and book before the link; the missing space next to numbers and Latin words in Urdu interface strings (Mehr Nastaliq's space is 0.5 px at 14 px; `widenNarrowSpaces` uses U+2005 in the app's own strings only). The website's «روایت 16» number is left out: the API does not give it. Checked on the web export at 390 px in RTL with the preview snapshot: no console errors. Look at it on the phone with the next preview build.
4. **Sources and narrators.** *Code done (`feat/sources-narrators`):* the builder reads the sources list every night and a source's narrations when its count changes, otherwise once a fortnight on its own night (532 extra requests on the first run, about 40 a night after; cached in `.cache/sources`). New tables `sources` and `hadith_sources` (no schema bump; `listSources`, `getSource`, `listHadithBySource` return empty on older snapshots, and the screen then says sources come with the next update). «مصادر» in More: the website's intro, a filter, every source with its count in the website's order, and each source's narrations with their rulings. Narrators tab: century chips with counts (پہلی … چھٹی صدی ہجری, «سنِ وفات درج نہیں»), sort by name / year of death / «زیادہ تذکرہ» (letters only with name order), and «N روایات میں تذکرہ» on each card as on the website (`sortNarrators`, `countByCentury`). Checked on the web dev server at 390 px in RTL with a local preview snapshot (the real source list, narrations for one source; never published): no console errors. Look at it on the phone once the nightly release has sources.
5. **Home and release.** *Code done (`feat/home-about`, stacked on `feat/sources-narrators`):* recent searches and the website's example chips were already in; «پڑھنا جاری رکھیں» on the search home opens the narration read last at the place the reader left (`saveScroll`, `getScroll` on the existing `history.scroll` column, now a pixel offset; saved 0.6 s after scrolling stops and flushed when the reader leaves; restored once the page stops growing; a narration a content update removed is skipped for the next one in the history). About: the website's footer contact (Mufti sahib's phone, the email) and its Google feedback form, kept in `src/lib/contact.ts` because the API does not give them — check the footer before each release. TalkBack: narration cards read title, ruling, book and chapter; narrator cards read name, death year and mentions; icons are hidden from screen readers; every tappable element already had a role. Large fonts: the phone's font size is honoured up to 1.6× (`maxFontScale`) so Nastaliq lines stay inside chips, tabs and headers. Fixed on the way: `useInvalidateUser` returned a new function each render, so the narration screen recorded history again on every render. Checked on the web dev server at 390 px in RTL: continue reading returns to the same scroll position (1800 of 3262 px; 2400 after scrolling and leaving within 150 ms), About shows the contact rows, no console errors. `/code-review` (medium) over steps 4 and 5 found five problems, all fixed: the resume position drifted with opened sections, a quick Back lost the last save, continue reading vanished when its narration left the snapshot, any sources trouble stopped the whole nightly build (now logged; a source keeps its cached copy or is left out), and a renamed narration could drop out of a source for two weeks (refetched when the narration list changed). **Still to do, needs people or accounts:** TalkBack and the largest font size on a real phone; a preview APK to testers; the real icon and splash from the owner; the friend's Play account (14-day tester clock, then production); tag `mobile-v1.0.0`.

6. **Desktop polish** (`feat/desktop-polish`, stacked on `feat/home-about`): keyboard shortcuts on web and desktop (`/` or Ctrl+K search with the field focused, Ctrl+B bookmark, Ctrl+P print; `features/shortcuts`); printing a narration — a clean copy (title, ruling, book, sections, references, link) built in core from the parsed text with everything escaped (`printableNarrationHtml`, tested against injected markup), shown only on paper by print CSS, with a print button beside share on desktop. macOS WebViews ignore `window.print`, so the button does nothing there until the shell gets a print command. Download page `site/index.html` (one file, no scripts, links to the store and the `desktop-v*` releases; SmartScreen note) and `pages.yml`, run by hand once Pages is switched on (Settings → Pages → Source: GitHub Actions). Checked in the browser: shortcuts, the print layout under print media, the download page at 390 px; no console errors. Not done: the plan's command palette is the search screen itself (Ctrl+K), and there is no native menu. **Desktop updater** still needs a signing key pair (private key as the `TAURI_SIGNING_PRIVATE_KEY` secret, kept safe by the owner: losing it means installed copies can never update).

7. **Match the 12 Dec website** — PLAN Phase 6 done (steps 19–23, one PR each; see the sections above). About (23): the website's page fetched once on 12 Dec and bundled (see «About page bundled»); the scans open full screen. «دیگر» stays as on the website (owner, 12 Dec): the five narrations ruled «not-established» or «baseless» are under «تمام احکام» only.
8. **Nightly schedule**: GitHub did not start the scheduled content runs of 11 and 12 Dec. Watch tonight's; if it is skipped again, move the cron off the hour (GitHub drops scheduled runs at busy times, especially at minute 0).
9. **Theme and motion review** — PLAN Phase 7 done (`feat/theme-motion`, step 26 on `feat/narration-page`). Left: feel it on an Android release build. Ask the owner: haptics need Android's vibration permission, which the store listing says the app does not take.

Also waiting on the owner: real icon and splash. Later, only if asked: daily narration notification, website links opening the app, iPhone, desktop (the signing secret, `desktop-v1.0.0`, Windows 10 install).

10. **Download page domain** (18 Dec 2026): Pages is on (Source: GitHub Actions) and the download page is live at **https://app.tehqeqatehadees.com/** (DNS CNAME → `hassan-memon.github.io`; certificate approved, HTTPS enforced; the github.io address redirects there). The domain was moved from the older `hadith-search-offline-apps` repository, whose earlier web app no longer has that address. **Left for later:** verifying the domain (account Settings → Pages → Add a domain, then a TXT record on the company's DNS) — not asked for yet. Until it is verified, keep Pages and the custom domain switched on here and never delete or rename this repository: a detached subdomain can be claimed by another GitHub account. Its installer links lead nowhere until the first `desktop-v*` release is published.

## Decisions on record

- Expo for Android, iOS and web; Tauri 2 shell around the web export for desktop.
- Content from the public API via a nightly GitHub Action; GitHub Releases as the free CDN; snapshot bundled in each app build.
- Two databases on the device: content (replaced whole) and user (never replaced).
- Zero running cost. Windows code signing skipped for now (SmartScreen warning documented).
- Repository public (owner's choice); it was created fresh so it never contained the owner's older private project history. Never merge history from other repositories into it.
- No licence chosen yet: all rights reserved.
- Desktop search runs on SQLite wasm (FTS5) inside the web export (23 Nov 2026).
- Expo pinned to exactly `58.1.2` (SDK 58), with the other SDK packages aligned by `npx expo install --fix`; `expo-doctor` 20/20 (11 Dec 2026). Never run `npm audit fix --force`: it "fixes" the minimatch alert by downgrading Expo to 52. Security fixes go through `overrides` instead.
- Website changes reach the app only through the builder; the builder fails rather than publish a snapshot with missing rulings (11 Dec 2026).
- No CODEOWNERS file (it requested a review on every PR, including Dependabot's). Dependabot runs monthly, one grouped PR per ecosystem, minor and patch only; major upgrades by hand (9 Dec 2026).
