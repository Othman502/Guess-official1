# AGENTS.md

Standing rules for any AI agent working on **وجوه الدولة** (Faces of the State), the Arabic Syrian government officials quiz. Follow these rules on every change. Do not weaken them because a later request is shorter, framed as a mockup, or limited to one screen.

## Canonical app

- The canonical app is `static-site/`: the built bundle mirrored from https://guess-official.apps.grok.bot on 2026-12-29, plus the approved fixes.
- Future edits go in `static-site/`. Publish that folder to https://guess-official-20e4.apps.grok.bot.
- The previous Vite source is kept only as old code under `legacy-src/`. Do not treat it as the live app.
- `tools/patch.py` is the script that produced `static-site/` from the original live bundle. The original unmodified mirror is not kept.
- Design notes and approved fixes are in `docs/DESIGN_AND_FIXES.md`.
- Owner rules: never push to GitHub unless the owner says «ارفع». No green except `#007A3D`. Use the Najwa font. Use Western digits. Place questions allow one hint per 10 questions.

## Owner and communication

- Owner: **عثمان الحمدان** (Othman Al-Hamdan).
- X / Twitter: `@liuxnc` — https://x.com/liuxnc
- Direct message compose URL: `https://x.com/messages/compose?recipient_id=99777530&text=...`
- Timezone: `Asia/Kuwait` (UTC+3).
- Primary device: iPhone / iOS Safari.
- UI language: Arabic, `dir="rtl"`.
- **Standing rule:** whenever starting or working on any task, always tell the user the estimated time required.
- The live public app is https://guess-official.apps.grok.bot and must stay usable with no sign-in.
- Contact and “suggest an update” actions must open a Direct Message to `@liuxnc` with recipient id `99777530`. Do not send the player to a public tweet composer for that button.

## Strict color palette — ZERO GREEN

Use only the official Syrian Visual Identity colors from https://syrian.zone/syid, plus neutral white and charcoal where text needs to stay readable.

Never use `#6b1f2a`, `#428177`, or any green anywhere in the UI, including success states, charts, toggles, badges, result cards, and dark palettes.

Green is allowed only inside the official Syrian flag: green top stripe, white middle stripe with **three red five-pointed stars**, black bottom stripe. The flag green currently used in that SVG is `#007A3D`. Do not reuse that green, or any other green, outside the flag.

### Approved light UI colors

- Deep umber / burgundy: `#260f14`, `#4a151e`
- Golden wheat: `#988561`, `#b9a779`, `#edebe0`, `#fbf9f4`
- Damascene geometric star-lattice background on `#F6F6F6` (`public/syrian-gov-bg-tile.png`)
- Neutral white / charcoal only when needed for readable text

### Answer and progress colors

- Correct answer: Golden Wheat `#b9a779`, text `#260f14`, mark `✓`
- Wrong answer: Deep Burgundy `#4a151e`, text `#fbf9f4`, mark `✕`
- Top question-progress bar fill: Deep Burgundy `#4a151e`

Do not restyle correct answers as green, and do not introduce a second success color.

## Dark Mode

Settings offers Light Mode and Dark Mode. Dark Mode has four selectable palettes:

1. عاجي وذهبي — ivory and gold
2. **كريمي داكن** — cream cards `#f5f1e6` on dark espresso `#1a1416` (**default when Dark Mode is ON**)
3. أردوازي وشامبانيا — slate and champagne
4. عنابي ولؤلؤي — burgundy and pearl

Cream Dark is the default palette. Keep text contrast high on every palette, including cream cards, where card text must stay dark (`#1f0d12` range) rather than near-white. Dark palettes still obey ZERO GREEN.

## Typography

Use **خط نجوى (`Najwa Arabic`)** across the entire site in the native Regular outline.

- One `@font-face` covering `font-weight: 100 900`
- `font-synthesis: none` (also disable weight and style synthesis)
- Render UI text at weight `400`
- `letter-spacing: 0` on Arabic text
- Font files live in `public/fonts/` (`Najwa_Arabic_Regular.woff2`, `.otf`, `.ttf`)

Do not substitute a different Arabic family, and do not faux-bold Najwa.

## Header, credits, and contact

- Compact Home header.
- Larger official 3-red-star Syrian flag.
- English lockup: `FACES OF THE STATE`.
- Enlarged Golden Syrian Eagle inside a `#260f14` shield.
- No passport-card treatment.
- Credit **عثمان الحمدان** and **@liuxnc** in the top corner, outside the header card. The credit links to https://x.com/liuxnc.
- The bottom Contact / Suggest button opens a DM to `@liuxnc` (`recipient_id=99777530`), not a public tweet.
- Keep the existing link-preview tags and `public/og.jpg` unless the owner asks to replace the card.

## Mobile fit and performance

- Primary check sizes: `390×844` and `375×812`.
- Gameplay stays on one screen with zero page scroll.
- Results screen is locked to `100dvh`. «مراجعة الإجابات» opens by default and scrolls inside the results surface.
- Portraits use `object-fit: cover` and fill the frame edge to edge.
- Zero horizontal overflow on Home, quiz, results, Settings, Encyclopedia, and «أنماط أخرى».
- Micro-animations on taps, modals, and question transitions should stay smooth at 60fps. Honor `prefers-reduced-motion`.
- Preload upcoming portraits so question changes do not flash empty frames.
- The app is 100% public. Do not add a login, password gate, or sign-in wall.

## Roster

- The roster is **138** verified Syrian government and public officials.
- Every official has a verified local portrait under `public/images/`.
- Never invent an official, never invent a portrait, and never swap in an unverified photo.
- Source data: `src/data/officials.json`.
- Home «اكتشفت X» counts strictly unique official IDs. Sanitize stored discovery on load: unique IDs that still exist in the current roster.
- Aliases may be used for name matching, but the displayed name stays the verified Arabic name.

## Syrian military ranks

Fourteen official ranks, 25 correct answers per rank, from 0 through 325:

| Category | Ranks | Correct answers |
| --- | --- | --- |
| صف ضباط | رقيب، مساعد، مساعد أول | 0، 25، 50 |
| ضباط أعوان | ملازم، ملازم أول، نقيب | 75، 100، 125 |
| ضباط قادة | رائد، مقدّم، عقيد | 150، 175، 200 |
| ضباط أمراء | عميد، لواء، عماد، عماد أول، فريق | 225، 250، 275، 300، 325 |

- Each rank has a custom Golden Syrian Eagle SVG shoulder-board insignia with dark burgundy backing and ZERO GREEN (`src/RankInsignia.tsx`).
- Home insignia is enlarged to about 3× the earlier small badge, without breaking the Home layout or causing horizontal overflow.
- Home badge, rank ladder, and Rules show progress in correct answers and the remaining answers to the next rank.
- When cumulative correct answers first cross a new rank threshold, show the celebratory «مبروك الترقية!» modal with the large insignia, rank name, category label, «مشاركة الترقية», and «متابعة».
- Persist the highest celebrated rank so each celebration fires once. Share text includes the rank title and https://guess-official.apps.grok.bot.
- Celebration accents stay gold, burgundy, and cream. No green.

## Game modes and layout

- «⚙️ الإعدادات» is the prominent control at the top-left of Home.
- «خيارات اللعب» sits directly under Game Modes, with grouped one-line Arabic explanations and dividers.
- «الأبيض والأسود الكلاسيكي» stays in play options.
- «أنماط أخرى» uses a 3-column grid on mobile, including:
  - تحدّي اليوم
  - سباق الزمن
  - حياة واحدة، 3 أرواح، صح أم خطأ
  - تحدّي الزوم، الصورة الضبابية
  - كتابة الاسم، تحدّي الدخيل، حالي أم سابق؟، جولة مخصّصة، تحدّي الأخطاء
  - أي جهة يتبع؟ — «خمّن الوزارة أو المحافظة أو الجهة التابعة للشخصية»
  - مراجعة المفضلة — «اختبر نفسك فقط بالشخصيات المحفوظة في المفضلة»
  - خمّن المحافظة
  - تحدّي صديق، تحدّي من اختيارك، مواجهة 1 ضد 1، بطولة الشلّة
- Zoom and Blur are standalone extra modes. They launch directly into that visual challenge and are not persisted play-option toggles.
- Smart back: if a round started from «أنماط أخرى», the back arrow returns to «أنماط أخرى».
- «أي جهة يتبع؟» shows the portrait and full Arabic name, with four distinct ministry, governorate, body, or sector choices: one true affiliation and three distractors.
- «مراجعة المفضلة» quizzes only officials starred in الموسوعة. Distractors still come from the full roster so four choices work even with 1–3 favorites. With zero favorites, show an empty-state card with a button that opens الموسوعة, plus a way back to «أنماط أخرى».
- Extra-mode cards must not clip or overflow at `390×844`, in Light Mode and all four Dark palettes.

### Time Attack — سباق الزمن

- 60 seconds only.
- English numerals `0-9` on the blitz clock.
- Pause the clock between questions.
- Each correct answer adds +1 second.
- Preload portraits and keep question transitions fast.

### Sound

- Sound pack: Pack 5 Oriental Oud (`src/utils/sound.ts`).
- Settings volume: mute, quiet, medium, high.

## Settings

«⚙️ الإعدادات» includes:

- Light / Dark, plus the four Dark palettes, cream default
- Font size
- Sound volume
- Haptics / vibration, on by default, with the explanation «اهتزاز خفيف عند الإجابة، ويتصاعد عند بقاء 3 ثوانٍ على انتهاء الوقت»
- Encyclopedia and category sort order, with a one-line Arabic explanation:
  - أبجدياً (default)
  - غير المكتشفين أولاً
  - الأكثر خطأً
  - Apply the saved order to both الموسوعة and the expandable Home category lists
- مسح سجل الأخطاء فقط, with a one-line Arabic explanation and a confirm step. Clear only the mistakes list and per-official mistake counts. Do not clear rank, XP, discovered officials, badges, or overall stats.
- تأكيد قبل الخروج من الجولة, default ON. When ON, leaving mid-round asks «هل تريد الخروج من الجولة؟» with «متابعة اللعب» and «خروج». When OFF, exit immediately and show the existing 5-second resume banner.
- Reset Progress, after confirmation

Settings must match Light Mode and Cream Dark, with ZERO GREEN.

Haptics: use `navigator.vibrate` where it exists (tap, correct, wrong, and escalating countdown at 3, 2, and 1 seconds). On iOS Safari, keep the user-gesture fallback and the escalating visual pulse on the timer pill.

## Sharing

- Standard result sharing.
- Detailed per-question share: `✓` / `✕` and seconds spent on each answer.
- PNG result cards.
- Promotion sharing includes the rank title and https://guess-official.apps.grok.bot.
- Share URL constant: `SHARE_URL` in `src/game.ts`.

## Project map

React 19 + TypeScript + Vite single-page app. No backend and no sign-in.

| Path | Role |
| --- | --- |
| `src/App.tsx` | Screens, Home, quiz, results, Settings, promotion, extra-mode wiring |
| `src/BodyScreen.tsx` | «أي جهة يتبع؟» |
| `src/Encyclopedia.tsx` | Encyclopedia, favorites, sort order |
| `src/game.ts` | Questions, roster helpers, affiliations, sharing |
| `src/data/officials.json` | The 138 verified officials |
| `src/records.ts` | XP, ranks, stats, favorites, sort, confirm-exit |
| `src/storage.ts` | Scores, mistakes, dark mode, progress reset |
| `src/progress.ts` | Unique discovery IDs |
| `src/RankInsignia.tsx` | Rank shoulder boards |
| `src/utils/sound.ts` | Pack 5 Oriental Oud |
| `src/utils/haptics.ts` | Vibration and iOS fallback |
| `src/index.css` | Palette, Najwa, mobile layout, dark palettes |
| `public/images/` | Verified portraits |
| `public/fonts/` | Najwa Arabic Regular |

Useful localStorage keys include `guess-official-syria-seen`, `guess-official-syria-xp`, `guess-official-syria-mistakes`, `guess-official-syria-mistake-counts`, `guess-official-syria-favorites`, `guess-official-syria-sort`, `guess-official-syria-haptics`, `guess-official-syria-confirm-exit`, `guess-official-syria-celebrated-rank`, `guess-official-syria-dark`, and `guess-official-syria-dark-palette`.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

`npm run build` runs `tsc -b` and `vite build`. Fix TypeScript errors before considering a change done.

## Verification checklist

Before finishing a UI change:

1. Run `npm run lint` and `npm run build`.
2. Check `390×844` and, when layout is tight, `375×812`.
3. Check Light Mode and Cream Dark. Check the other three Dark palettes when color, contrast, or overflow could change.
4. Confirm ZERO GREEN outside the official flag.
5. Confirm Najwa Arabic Regular, Arabic RTL, and no horizontal overflow.
6. Confirm gameplay and Results still fit one mobile screen, with internal scrolling only where specified.
7. If the roster changes, confirm every official still has a verified portrait and that discovery counts unique IDs.
8. Do not treat a screenshot of a mid-animation modal as proof. Wait until the screen has settled, then check the actual interaction.

## Do not

- Add green, `#6b1f2a`, or `#428177`.
- Invent officials or portraits.
- Move Contact / Suggest from the `@liuxnc` DM to a public tweet.
- Add sign-in.
- Change the default Dark palette away from كريمي داكن.
- Clear rank, discovery, badges, or stats when the player asks to clear mistakes only.
- Skip the owner’s estimated-time note when starting or working on a task.

## Handoff: standing owner decisions

A new agent has no chat history. Read this file first. Every rule above still applies. Where a later owner decision below differs from an earlier line, follow the later decision and do not restore the older behavior.

### Owner

- Owner: **عثمان الحمدان** (Othman Al-Hamdan).
- GitHub: `@Othman502`. Repository: `Othman502/Guess-official1`.
- X / Twitter: `@liuxnc`. The contact and suggest-update button opens an X direct message to `@liuxnc` with recipient id `99777530`.
- Timezone: `Asia/Kuwait` (UTC+3).
- Main device: iPhone, iOS Safari. Also test iPad at `768×1024` and `1194×834`, and phone at `390×844`. Keep `375×812` when the layout is tight.
- UI language: Arabic, `dir="rtl"`. Use Western digits `0-9`.

### Workflow

- Push every finished change to `main`.
- Publish the public app with no sign-in after a requested app change.
- Run `npm run lint` and `npm run build` before considering a change done. `npm run build` runs `tsc -b` and `vite build`.
- If the owner asks for a mockup before a big UI change, show the mockup first and wait.
- When starting or working on a task, give the owner an honest short time estimate.
- Verify UI in the browser at the sizes above, in Light Mode and Cream Dark. Wait until animations settle before judging a screen.

### Design

- ZERO GREEN except the official Syrian flag. The flag green is `#007A3D`. Do not reuse it, or any other green, outside the flag.
- Never use `#6b1f2a` or `#428177`.
- Palette: `#260f14`, `#4a151e`, `#988561`, `#b9a779`, `#edebe0`, `#fbf9f4`. Damascene star lattice on `#F6F6F6` (`public/syrian-gov-bg-tile.png`).
- Correct answer: `#b9a779`, text `#260f14`, mark `✓`. Wrong answer: `#4a151e`, text `#fbf9f4`, mark `✕`.
- Dark Mode has 4 palettes. Default when Dark Mode is on: **كريمي داكن**.
- Font: Najwa Arabic Regular, weight `400`, `font-synthesis: none`, `letter-spacing: 0`. Do not faux-bold it.

### Data

- Roster: **138** verified officials, **134** male and **4** female. Source: `src/data/officials.json`. Portraits: `public/images/` (138 files).
- The 4 female officials are `nada-aswad`, `hind-kabawat`, `madonna-suhail-bishara`, and `ilham-ahmad`.
- Never invent an official, a portrait, or an unverified photo.
- Show names without titles. `displayName()` in `src/game.ts` strips military, academic, and religious prefixes and nicknames in parentheses or quotes. Matching may still use aliases. The stored verified name stays in the data.
- Photo audit: commit `c960e05` replaced **42** portraits. Three audited replacements were rejected, and the previous files were kept:
  - `public/images/ghassan-bakir.jpg`
  - `public/images/mohammed-abdel-ghani.jpg`
  - `public/images/mohammed-khair-shuaib.jpg`
- A question with 4 options must use the same gender as the correct official. `pickDistractors()` falls back to the full same-gender roster so 4 options still work. Zoom prefers the same sector as well.

### Modes

These modes were removed and must stay removed: memory cards, quick match, flash, and «ألبوم الشخصيات».

Offline play was removed. Do not register a service worker. `public/sw.js` is a self-destroying worker: on install it calls `skipWaiting`; on activate it deletes `wujuh-aldawla-*` caches, unregisters itself, and claims clients. It has no fetch handler. On load, `src/main.tsx` unregisters existing registrations and deletes those caches. Keep `public/manifest.json` and the icons for Add to Home Screen. Do not add mass precache. Precaching every portrait and asset caused host `429 Too Many Requests`.

Every mode and special card has a `?` help button (`src/ModeHelp.tsx`, `src/modeHelp.ts`).

«من أنا؟» (`src/WhoAmIScreen.tsx`, clues in `src/data/whoami-clues.json`):

- 10 questions. One clue at a time, hardest first. No name, title, or photo until the player answers.
- «تلميح جديد» reveals the next clue and lowers the points: 100, then 80, 60, 40, 25. A wrong answer scores 0.
- Rank credit for a correct clue is 3, then 2, then 1.
- After the answer, show the photo, the revealed clues, and each clue’s source link.
- The 4 name options are the same gender.

Zoom and blur are harder standalone modes, not saved play-option toggles:

- Zoom starts as a 5× to 6× off-center crop away from the face, then zooms out in steps. Difficulty: سهل, متوسط, صعب. Hard adds light blur or grayscale. Earlier steps score more.
- Blur starts at 30px and steps down through 24, 18, 12, 6, to 0.

«رتّبهم حسب المنصب» (`src/OrderScreen.tsx`, ladder in `src/seniority.ts`):

- Levels use 2, 3, 4, 5, then 6 cards, 2 questions per level.
- Order is highest office to lowest. A former holder ranks one step below the same current title. A question never includes two officials of the same level.
- The player drags cards or taps two cards to swap. An optional timer is 25 seconds.
- Each card in the correct slot scores 10. A perfect order adds 25. Every 5 perfect orders in a row raise the streak multiplier. A timeout scores 0. After the answer, show the titles and the hierarchy reason.

Current «أنماط أخرى» groups:

- أنماط اللعب on Home: خمّن من الصورة، من صاحب المنصب؟، أنماط أخرى.
- التحدّي اليومي: تحدّي اليوم.
- تحدّيات السرعة والبقاء: التحدّي السريع، سباق الزمن، حياة واحدة، 3 أرواح، صح أم خطأ.
- تحدّيات الصورة: تحدّي الزوم، الصورة الضبابية.
- تحدّيات الدقّة والخبرة: كتابة الاسم، تحدّي الدخيل، حالي أم سابق؟، جولة مخصّصة، أي جهة يتبع؟، مراجعة المفضلة، مراجعة أغلاطك.
- الخريطة: الهيكل الحكومي، من أنا؟، رتّبهم حسب المنصب، خمّن المحافظة.
- اللعب الجماعي: تحدّي صديق، تحدّي من اختيارك، مواجهة 1 ضد 1، وضع الشاشة الكبيرة، بطولة الشلّة.

If a round started from «أنماط أخرى», Back returns there.

### Ranks and progress

- Diplomatic titles such as قائم بالأعمال and سفير are hidden from the Home UI only. The badge logic, saved unlocks, results titles, and the badges screen stay.
- The Home military rank strip, rank ladder, and badges stay.
- Military ranks stay 14 ranks, 25 correct answers each, from رقيب at 0 through فريق at 325. «مبروك الترقية!» still shows once per new rank.
- Reset progress keeps the permanent rank, earned badges and their diplomatic titles, and settings. It clears scores, stats, discovery, daily history, and the saved round, after confirmation.
- مسح سجل الأخطاء فقط clears only mistakes.
- Settings includes a progress backup code: export copies the code, import replaces this device’s progress after confirmation (`src/backup.ts`).

### Sounds

- The owner picked sound set 15, the soft click set (نقرة). Files live in `public/sounds/`.
- Play sound only for a correct answer (`correct.wav`), a wrong answer (`wrong.wav`), the timer-warning tick (`tick.wav`), and timeout (`timeout.wav`).
- `silent.wav` is only the iOS audio-unlock helper. It is not a UI sound.
- No tap, click, promotion, or badge sounds. Do not restore `tap.wav`, `promotion.wav`, or `badge.wav`.
- Settings volume remains mute, quiet, medium, high. Master gain stays capped at 0.6.
- This replaces the older “Pack 5 Oriental Oud” line above.

### Rules screen

- «قوانين اللعبة» has 8 collapsible Arabic sections, each with an icon: فكرة اللعبة، طريقة اللعب، النقاط والمكافآت، الأنماط، الرتب والأوسمة، الأصوات، الإعدادات والتقدّم، دقّة البيانات.
- Keep the rules updated whenever a feature, mode, score, sound, or setting changes. Use short sentences, no repetition, and Western digits.

### Hosting

- This Grok Bot account’s published app is https://guess-official-20e4.apps.grok.bot. It is public and needs no sign-in.
- The owner’s other account owns https://guess-official.apps.grok.bot and will publish this same repo there.
- `SHARE_URL` in `src/game.ts` is still `https://guess-official.apps.grok.bot`. Do not change share links unless the owner asks.
- Keep the existing link-preview tags and `public/og.jpg` unless the owner asks to replace the card.

### Pull requests

- GitHub PR #1 is **closed and merged**. Title: “Hide home diplomatic titles, limit sounds, and rewrite rules”. Branch: `cursor/hide-home-diplomatic-ranks-01e8`. Merge commit: `556b84ce9fcee0376ca74ce86b1936d06425fe39`. It is not an open PR.
- Branch `cursor/combine-play-modes-options-01e8` exists on origin. Its tip `778a18e` is already contained in `main`. There is no open pull request for that branch. Do not reopen or re-merge it unless the owner asks.

## Current state

As of 2026-12-29, `main` publishes `static-site/`. The older Vite app remains in `legacy-src/` for reference. The feature list below describes that legacy app, not the canonical static bundle.

Features and screens of the legacy Vite app:

- Welcome slides on first visit.
- Home: settings, sound, dark-mode toggle, credit link, military rank strip, discovery count, core modes, play options, round setup, «المزيد», and the start button. Diplomatic title progress is not shown on Home.
- Core quiz: خمّن من الصورة and من صاحب المنصب؟, with timer, hint, remove-two-answers, skip, and results.
- Results: score, points, accuracy, speed, military rank, diplomatic title progress, answer review, share text, detailed share, and PNG card.
- Settings: light/dark and 4 dark palettes, font size, volume, haptics, confirm-exit, encyclopedia sort, backup code import/export, clear mistakes only, and reset progress that keeps rank, badges, and settings.
- Encyclopedia with favorites and the saved sort order.
- Government structure tree for all 138 officials, with search and official cards.
- Extra modes listed in the handoff above, each with `?` help.
- Rank ladder, promotion modal, badges, stats, quick search, and rules.
- iPad portrait and landscape layouts. Manifest orientation is `any`.
- No login, no backend, and no offline service-worker cache.

Useful files beyond the project map above: `src/WhoAmIScreen.tsx`, `src/OrderScreen.tsx`, `src/StructureScreen.tsx`, `src/structureTree.ts`, `src/seniority.ts`, `src/ModeHelp.tsx`, `src/modeHelp.ts`, `src/backup.ts`, `src/badges.ts`, `src/points.ts`, `src/Welcome.tsx`, `src/BigScreen.tsx`, `src/TournamentScreen.tsx`, `src/CustomChallenge.tsx`, `src/data/whoami-clues.json`, `public/sw.js`, `public/manifest.json`, and `public/sounds/`.
