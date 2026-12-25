# AGENTS.md

Standing rules for any AI agent working on **وجوه الدولة** (Faces of the State), the Arabic Syrian government officials quiz. Follow these rules on every change. Do not weaken them because a later request is shorter, framed as a mockup, or limited to one screen.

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
  - حياة واحدة، ٣ أرواح، الومضة السريعة، صح أم خطأ
  - تحدّي الزوم، الصورة الضبابية
  - كتابة الاسم، تحدّي الدخيل، حالي أم سابق؟، جولة مخصّصة، تحدّي الأخطاء
  - أي جهة يتبع؟ — «خمّن الوزارة أو المحافظة أو الجهة التابعة للشخصية»
  - مراجعة المفضلة — «اختبر نفسك فقط بالشخصيات المحفوظة في المفضلة»
  - المطابقة السريعة، بطاقات الذاكرة، خريطة المحافظين
  - تحدّي صديق، تحدّي من اختيارك، مواجهة ١ ضد ١، بطولة الشلّة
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
- Haptics / vibration, on by default, with the explanation «اهتزاز خفيف عند الإجابة، ويتصاعد عند بقاء ٣ ثوانٍ على انتهاء الوقت»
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
