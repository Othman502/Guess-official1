import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import {
  EXIT_RESUME_BONUS,
  EXIT_RESUME_CAP,
  HINT_TIME_BONUS,
  TIMER_SECONDS,
  accuracyPercent,
  blurBonusFor,
  blurForTime,
  buildQuestions,
  buildTrueFalseQuestions,
  SHARE_URL,
  categoryCount,
  categoryLabel,
  CATEGORY_ORDER,
  CATEGORY_PILL_LABELS,
  challengeShareText,
  currentOnlyFallsBack,
  dailyOfficials,
  formatDailyDate,
  formatSpeed,
  hintsForRound,
  modeLabel,
  nameMatchesGuess,
  nextSurvivalOfficial,
  officialInfoLine,
  normalizeGameConfig,
  officialMatchesQuery,
  displayName,
  officials,
  officialsByIds,
  officialsForConfig,
  officialsInPlay,
  questionsFromOfficials,
  readChallengeParam,
  readCustomParam,
  reviewSpeedLabel,
  seededRandom,
  sortOfficialsByArabicName,
  sortOfficialsForDisplay,
  optionLabel,
  photoUrl,
  PLAYABLE_CATEGORIES,
  preloadPortrait,
  questionCountPhrase,
  resolveRoundSize,
  roundLengthOptions,
  shareSummary,
  shuffle,
  speedStats,
  timerSecondsFor,
  todayKey,
  zoomOriginFor,
  zoomPointFactor,
  zoomScales,
  zoomStepIndex,
  type ZoomDifficulty,
} from './game'
import {
  commitRoundSeen,
  discoveryProgress,
  loadRecentOfficialIds,
  loadSeenStore,
  resetSeenProgress,
  saveLastRoundIds,
  seenIdsFor,
} from './progress'
import { BADGES, badgeProgress, evaluateBadges, highestHonorific, nextHonorificProgress, type BadgeDef } from './badges'
import {
  loadAutoAdvance,
  loadBestScore,
  loadCurrentOnly,
  loadDailyResult,
  loadDarkMode,
  loadDarkPalette,
  saveDarkPalette,
  type DarkPalette,
  loadMistakes,
  loadMistakeCounts,
  clearMistakes,
  loadQuickInfo,
  loadShowCategoryOnPortrait,
  loadSurvivalBest,
  loadUnlockedBadges,
  restoreAnswers,
  resetPlayProgress,
  savePausedRound,
  loadPausedRound,
  clearPausedRoundStore,
  saveAutoAdvance,
  saveBestScore,
  saveCurrentOnly,
  saveDarkMode,
  saveQuickInfo,
  saveDailyResult,
  saveShowCategoryOnPortrait,
  saveSoundEnabled,
  saveSurvivalBest,
  storeAnswers,
  addMistake,
  removeMistake,
  type DailyResult,
} from './storage'
import {
  bindAudioUnlock,
  playCorrect,
  playTimeout,
  playTimerTick,
  playWrong,
  setSoundEnabled,
  setSoundGain,
  unlockAudio,
} from './utils/sound'
import {
  hapticCorrect,
  hapticCountdown,
  hapticTap,
  hapticWrong,
  loadHaptics,
  saveHaptics,
  setHapticsEnabled,
} from './utils/haptics'
import { Encyclopedia } from './Encyclopedia'
import { OddScreen } from './OddScreen'
import { MapScreen } from './MapScreen'
import { StatusScreen } from './StatusScreen'
import { TournamentScreen } from './TournamentScreen'
import { CustomChallenge } from './CustomChallenge'
import { BodyScreen } from './BodyScreen'
import { ShareGameButton, SuggestUpdate } from './SuggestUpdate'
import { RankInsignia } from './RankInsignia'
import { InfoTip } from './InfoTip'
import { renderResultCard, renderStoryCard, shareResultCard } from './resultCard'
import { StructureScreen } from './StructureScreen'
import { ModeHelpButton } from './ModeHelp'
import { WhoAmIScreen } from './WhoAmIScreen'
import { OrderScreen } from './OrderScreen'
import { BigScreen } from './BigScreen'
import { exportProgressCode, importProgressCode, parseProgressCode } from './backup'
import { loadWelcomeDone, WelcomeSlides } from './Welcome'
import { recordOfficialRates } from './difficulty'
import { answerPoints, roundPoints, streakMultiplier } from './points'
import {
  loadCalmTraining,
  loadConfirmExit,
  loadCelebratedRankMin,
  saveCelebratedRankMin,
  seedCelebratedRank,
  saveConfirmExit,
  loadFavorites,
  loadLargeFont,
  loadLeaderboard,
  loadMasteredCategories,
  loadShowGovernorate,
  loadShowName,
  loadShowPosition,
  loadPersonalStats,
  addXp,
  loadXp,
  rankForXp,
  formatArabicNumber,
  rankProgressLabel,
  rankRequirementLabel,
  RANK_TIERS,
  XP_RANKS,
  xpForCorrect,
  loadOfficialSort,
  saveOfficialSort,
  type OfficialSort,
  loadDailyStreak,
  recordDailyStreak,
  loadLivesBest,
  saveLivesBest,
  loadSoundVolume,
  saveSoundVolume,
  loadLastSoundVolume,
  loadBwPortraits,
  saveBwPortraits,
  type SoundVolume,
  loadPlayerName,
  loadVersusNames,
  recordPersonalStats,
  renameLeaderboardEntry,
  resetExtraProgress,
  saveCalmTraining,
  saveLargeFont,
  saveLeaderboardEntry,
  saveMasteredCategory,
  saveShowGovernorate,
  saveShowName,
  saveShowPosition,
  saveVersusNames,
  categoryAccuracy,
  statsAccuracy,
  statsAverageMs,
  strongestAndWeakest,
  type LeaderboardEntry,
  type PersonalStats,
} from './records'
import type {
  AnswerRecord,
  BestScore,
  CategoryId,
  GameConfig,
  FriendChallenge,
  Official,
  QuizQuestion,
  Screen,
} from './types'

const DEFAULT_CONFIG: GameConfig = {
  mode: 'name',
  category: 'all',
  roundLength: 15,
  excludedCategories: [],
  rapidChallenge: false,
  currentOnly: false,
  playKind: 'standard',
  dailyDate: null,
  friend: null,
  blitzSeconds: null,
  customCategories: [],
}

const AUTO_ADVANCE_MS = 1150

const CHOICE_NUMBERS = ['1', '2', '3', '4'] as const

const DARK_PALETTE_OPTIONS: Array<{ id: DarkPalette; label: string; hint: string }> = [
  { id: 'ivory', label: 'عاجي وذهبي', hint: 'بطاقات داكنة ونص عاجي' },
  { id: 'cream', label: 'كريمي داكن', hint: 'بطاقات كريمية على إسبريسو' },
  { id: 'slate', label: 'أردوازي وشامبانيا', hint: 'أردوازي ونص أبيض' },
  { id: 'burgundy', label: 'عنابي ولؤلؤي', hint: 'عنابي ونص لؤلؤي' },
]

const RULE_SECTIONS: Array<{
  id: string
  icon: string
  title: string
  groups?: Array<{ title: string; items: Array<{ title: string; text: string }> }>
  items: Array<{ title: string; text: string }>
}> = [
  {
    id: 'idea',
    icon: '◉',
    title: 'فكرة اللعبة',
    items: [
      { title: 'وجوه الدولة', text: 'مسابقة عربية للتعرّف على المسؤولين السوريين من صورهم ومناصبهم.' },
      { title: 'القائمة', text: 'تعتمد على 138 شخصية موثّقة، ولكل شخصية صورة محفوظة.' },
      { title: 'بلا حساب', text: 'اللعب عام. التقدّم يُحفظ على هذا الجهاز فقط.' },
    ],
  },
  {
    id: 'play',
    icon: '▶',
    title: 'طريقة اللعب',
    items: [
      { title: 'البداية', text: 'اختر النمط والفئة وعدد الأسئلة، ثم اضغط ابدأ التحدي.' },
      { title: 'الوقت', text: 'الجولة العادية 7 ثوانٍ لكل سؤال. يبدأ العدّ بعد ظهور الصورة.' },
      { title: 'الإجابة', text: 'اختر واحداً من 4 خيارات قبل انتهاء الوقت.' },
      { title: 'التلميح', text: 'متاح في خمّن من الصورة. العدد تلميح واحد على الأقل، أو تلميح لكل 5 أسئلة. يضيف 4 ثوانٍ.' },
      { title: 'حذف إجابتين', text: 'مرة واحدة في الجولة. يحذف خيارين خطأ. غير متاح في التحدّي السريع وكتابة الاسم وصح أم خطأ.' },
      { title: 'تخطّي', text: 'ينتقل للسؤال التالي. لا يُحسب إجابة صحيحة.' },
      { title: 'الخروج', text: 'إن كان التأكيد مفعّلاً يسألك قبل المغادرة. وإلا يظهر شريط رجوع لـ 5 ثوانٍ، وتعود بـ 3 ثوانٍ إضافية.' },
      { title: 'خيارات اللعب', text: 'التدريب الهادئ يلغي العدّاد ولا يسجّل الأخطاء. يمكن إظهار الفئة أو الحقول، وتشغيل الأبيض والأسود، وقصر الجولة على المناصب الحالية.' },
    ],
  },
  {
    id: 'score',
    icon: '★',
    title: 'النقاط والمكافآت',
    items: [
      { title: 'السرعة', text: 'الإجابة الصحيحة تمنح من 100 إلى 150 نقطة حسب السرعة.' },
      { title: 'السلسلة', text: 'كل 5 إجابات صحيحة متتالية ترفع المضاعف: ×2 ثم ×3 وهكذا. الخطأ أو انتهاء الوقت يصفّر السلسلة.' },
      { title: 'حذف إجابتين', text: 'يضيّق الخيارات، ولا يغيّر طريقة احتساب النقاط.' },
      { title: 'من أنا؟', text: 'الإجابة على التلميح الأول 100 نقطة، ثم 80 و60 و40 و25. الخطأ يمنح 0.' },
      { title: 'رتّبهم حسب المنصب', text: 'كل بطاقة في مكانها 10 نقاط. الترتيب الكامل يضيف 25. كل 5 مستويات كاملة متتالية ترفع المضاعف.' },
      { title: 'الزوم والضباب', text: 'في الزوم ترتفع النقاط كلما أجبت في خطوة أبكر. في الضباب تظهر نقاط سرعة إضافية حتى 8.' },
      { title: 'سباق الزمن', text: 'النتيجة عدد الإجابات الصحيحة. كل صحيحة تضيف ثانية. كل 3 صحيحة متتالية تضيف نقطة سلسلة.' },
    ],
  },
  {
    id: 'modes',
    icon: '▦',
    title: 'الأنماط',
    items: [],
    groups: [
      {
        title: 'أنماط اللعب',
        items: [
          { title: 'خمّن من الصورة', text: 'ترى الصورة وتختار الاسم من 4 خيارات.' },
          { title: 'من صاحب المنصب؟', text: 'يظهر المنصب، وتختار صاحبه. الصورة تظهر بعد الإجابة.' },
          { title: 'أنماط أخرى', text: 'تفتح الأوضاع الخاصة. الرجوع يعيدك إلى هذه القائمة.' },
        ],
      },
      {
        title: 'التحدّي اليومي',
        items: [
          { title: 'تحدّي اليوم', text: '5 شخصيات ثابتة كل يوم. الإكمال يحفظ النتيجة ويزيد سلسلة الأيام.' },
        ],
      },
      {
        title: 'تحدّيات السرعة والبقاء',
        items: [
          { title: 'التحدّي السريع', text: '3 ثوانٍ لكل سؤال، بلا تلميح وبلا حذف إجابتين.' },
          { title: 'سباق الزمن', text: '60 ثانية. الساعة تتوقف بين الأسئلة، وكل صحيحة تضيف ثانية.' },
          { title: 'حياة واحدة', text: 'أول خطأ أو انتهاء وقت ينهي الجولة.' },
          { title: '3 أرواح', text: 'كل خطأ يخصم روحاً حتى تنفد الثلاث.' },
          { title: 'صح أم خطأ', text: 'خلال 4 ثوانٍ تقرّر إن كان الاسم والمنصب صحيحين.' },
        ],
      },
      {
        title: 'تحدّيات الصورة',
        items: [
          { title: 'تحدّي الزوم', text: 'قصاصة ضيقة تتباعد على خطوات، مع مستوى سهل أو متوسط أو صعب.' },
          { title: 'الصورة الضبابية', text: 'تبدأ الصورة ضبابية ثم تتضح على خطوات.' },
        ],
      },
      {
        title: 'تحدّيات الدقّة والخبرة',
        items: [
          { title: 'كتابة الاسم', text: 'اكتب الاسم خلال 12 ثانية. تُقبل أجزاء الاسم بلا ألقاب.' },
          { title: 'تحدّي الدخيل', text: '5 أسئلة. اختر الصورة الخارجة عن الفئة.' },
          { title: 'حالي أم سابق؟', text: '8 أسئلة خلال 5 ثوانٍ لكل سؤال.' },
          { title: 'جولة مخصّصة', text: 'اختر فئتين أو أكثر ثم ابدأ من الصفحة الرئيسية.' },
          { title: 'أي جهة يتبع؟', text: '8 أسئلة. اختر الوزارة أو المحافظة أو الجهة من 4 خيارات.' },
          { title: 'مراجعة المفضلة', text: 'تختبر الشخصيات المحفوظة في الموسوعة. بلا مفضلة تفتح بطاقة الموسوعة.' },
          { title: 'مراجعة أغلاطك', text: 'تعيد الشخصيات التي أخطأت فيها حتى تجيبها صحيحة.' },
        ],
      },
      {
        title: 'الخريطة',
        items: [
          { title: 'الهيكل الحكومي', text: 'شجرة دراسة من القائمة الموثّقة، بلا نقاط.' },
          { title: 'من أنا؟', text: '10 أسئلة بتلميحات متدرجة، بلا صورة حتى تجيب.' },
          { title: 'رتّبهم حسب المنصب', text: 'رتّب من 2 إلى 6 شخصيات. المؤقّت الاختياري 25 ثانية.' },
          { title: 'خمّن المحافظة', text: 'اختر محافظة المحافظ من الخريطة أو الأسماء.' },
        ],
      },
      {
        title: 'اللعب الجماعي وتحدّي الأصدقاء',
        items: [
          { title: 'تحدّي صديق', text: 'العب ثم شارك رابط الأسئلة نفسها للمقارنة.' },
          { title: 'تحدّي من اختيارك', text: 'اختر الشخصيات وشارك الرابط.' },
          { title: 'مواجهة 1 ضد 1', text: 'لاعبان يتناوبان على الجهاز نفسه.' },
          { title: 'وضع الشاشة الكبيرة', text: '10 أسئلة للتجمّعات، مع كشف الإجابة ولوحة فرق.' },
          { title: 'بطولة الشلّة', text: 'من 2 إلى 8 لاعبين حتى يظهر البطل.' },
        ],
      },
    ],
  },
  {
    id: 'ranks',
    icon: '♛',
    title: 'الرتب والأوسمة',
    items: [
      { title: 'الرتبة العسكرية', text: 'كل إجابة صحيحة تُحفظ. الرتب 14، وكل رتبة تحتاج 25 إجابة صحيحة، من رقيب عند 0 حتى فريق عند 325.' },
      { title: 'الترقية', text: 'عند بلوغ رتبة جديدة تظهر بطاقة مبروك الترقية مرة واحدة. الشارة في الرئيسية تفتح السُّلّم.' },
      { title: 'الأوسمة', text: 'أوسمتي تعرض الوسام وشرطه. كل وسام يمنح لقباً، من متدرّب دبلوماسي حتى عميد السلك الدبلوماسي.' },
      { title: 'تاج الفئة', text: 'إكمال فئة بدقة 100٪ يمنح تاجاً بجانب تلك الفئة.' },
    ],
  },
  {
    id: 'sound',
    icon: '♪',
    title: 'الأصوات',
    items: [
      { title: 'الإجابة', text: 'صوت للصحيح وصوت للخطأ فقط.' },
      { title: 'الوقت', text: 'نبضة عند اقتراب انتهاء الوقت، وصوت عند نفاده.' },
      { title: 'الصمت', text: 'الأزرار والقوائم والترقية والأوسمة بلا صوت. مستوى الصوت من الإعدادات.' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙',
    title: 'الإعدادات والتقدّم',
    items: [
      { title: 'الإعدادات', text: 'المظهر، والوضع الداكن بأربع لوحات وكريمي داكن افتراضياً، وحجم الخط، والصوت، والاهتزاز، وتأكيد الخروج، وترتيب الموسوعة.' },
      { title: 'مسح الأخطاء', text: 'يمسح سجل الأخطاء فقط. الرتبة والاكتشاف والأوسمة تبقى.' },
      { title: 'تصفير التقدّم', text: 'بعد التأكيد يمسح النتائج والاكتشاف وسجل اليوم. الرتبة والأوسمة والإعدادات تبقى.' },
      { title: 'رمز النسخة', text: 'انسخ رمز التقدّم أو الصقه من جهاز آخر. الاستيراد يستبدل تقدّم هذا الجهاز بعد التأكيد.' },
      { title: 'المشاركة', text: 'من النتيجة شارك النص أو احفظ صورة. يمكن إظهار صح وخطأ وزمن كل إجابة.' },
    ],
  },
  {
    id: 'data',
    icon: '✓',
    title: 'دقّة البيانات',
    items: [
      { title: 'شخصيات موثّقة', text: 'كل اسم وصورة ومنصب من القائمة المحفوظة. لا تُضاف شخصية بلا صورة موثّقة.' },
      { title: 'الأسماء', text: 'تظهر الأسماء بلا ألقاب عسكرية أو أكاديمية أو دينية، وبلا كنية بين قوسين.' },
      { title: 'الاكتشاف', text: 'عداد اكتشفت يحسب الشخصيات الفريدة التي ما زالت في القائمة الحالية.' },
    ],
  },
]

const PANEL_EXIT_MS = 180
const SCREEN_EXIT_MS = 180
const RESUME_BANNER_MS = 5000
const RESUME_BANNER_EXIT_MS = 320

interface PausedRound {
  config: GameConfig
  questions: QuizQuestion[]
  index: number
  score: number
  streak: number
  bestStreak: number
  answers: AnswerRecord[]
  selectedId: string | null
  revealed: boolean
  timedOut: boolean
  hintOpen: boolean
  hintsLeft: number
  timeLeft: number
  timerBonus: number
  portraitReady: boolean
  timerElapsed: number
  resumeBonusUsed: boolean
  answerElapsedMs: number
  blitzLeftMs: number
  blitzBudgetMs: number
  blitzElapsedMs: number
  blurChallenge: boolean
  zoomChallenge: boolean
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function useExitClose(onClose: () => void) {
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const closeTimer = useRef<number | null>(null)

  function requestClose() {
    if (closingRef.current) return
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    closingRef.current = true
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      onClose()
    }, PANEL_EXIT_MS)
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
  }, [])

  return { closing, requestClose }
}

const screenScroll = new Map<string, number>()

const homeUiMemory = {
  optionsOpen: false,
  setupOpen: false,
  moreOpen: false,
  rosterCategory: null as CategoryId | 'all' | null,
}

function readScrollY() {
  return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
}

function writeScrollY(y: number) {
  window.scrollTo(0, y)
  document.documentElement.scrollTop = y
  document.body.scrollTop = y
}

function saveScreenScroll(screen: Screen) {
  screenScroll.set(screen, readScrollY())
}

function afterFirstPaint(task: () => void) {
  window.requestAnimationFrame(() => {
    window.setTimeout(task, 0)
  })
}

function restoreScreenScroll(screen: Screen) {
  const y = screen === 'home' ? (screenScroll.get(screen) ?? 0) : 0
  writeScrollY(y)
  window.requestAnimationFrame(() => {
    writeScrollY(y)
    window.requestAnimationFrame(() => writeScrollY(y))
  })
}

function App() {
  const [screen, setScreenState] = useState<Screen>('home')
  const screenRef = useRef<Screen>('home')
  const screenLeaveTimer = useRef<number | null>(null)
  const [screenLeaving, setScreenLeaving] = useState(false)

  function setScreen(next: Screen) {
    if (screenLeaveTimer.current) {
      window.clearTimeout(screenLeaveTimer.current)
      screenLeaveTimer.current = null
    }
    saveScreenScroll(screenRef.current)
    if (next === screenRef.current || next === 'results' || prefersReducedMotion()) {
      screenRef.current = next
      setScreenLeaving(false)
      setScreenState(next)
      return
    }
    setScreenLeaving(true)
    screenLeaveTimer.current = window.setTimeout(() => {
      screenLeaveTimer.current = null
      screenRef.current = next
      setScreenState(next)
      setScreenLeaving(false)
    }, SCREEN_EXIT_MS)
  }

  useLayoutEffect(() => {
    restoreScreenScroll(screen)
  }, [screen])
  const [config, setConfig] = useState<GameConfig>(() => ({
    ...DEFAULT_CONFIG,
    currentOnly: loadCurrentOnly(),
  }))
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [points, setPoints] = useState(0)
  const [streak, setStreak] = useState(0)
  const [welcomeOpen, setWelcomeOpen] = useState(() => !loadWelcomeDone())
  const [bestStreak, setBestStreak] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [hintOpen, setHintOpen] = useState(false)
  const [hintsLeft, setHintsLeft] = useState(0)
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const [bestScore, setBestScore] = useState<BestScore | null>(() => loadBestScore())
  const [seenStore, setSeenStore] = useState(() => loadSeenStore())
  const [shareToast, setShareToast] = useState(false)
  const [importToast, setImportToast] = useState('')
  const [portraitReady, setPortraitReady] = useState(false)
  const [rulesOpen, setRulesOpen] = useState(false)
  const [focusCategories, setFocusCategories] = useState(false)
  const [showCategoryOnPortrait, setShowCategoryOnPortrait] = useState(() => loadShowCategoryOnPortrait())
  const [searchOpen, setSearchOpen] = useState(false)
  const [soundVolume, setSoundVolume] = useState<SoundVolume>(() => {
    const volume = loadSoundVolume()
    setSoundGain(volume)
    setSoundEnabled(volume > 0)
    return volume
  })
  const soundOn = soundVolume > 0
  const [timerBonus, setTimerBonus] = useState(0)
  const [hintBonusPulse, setHintBonusPulse] = useState(false)
  const [resumeBonusPulse, setResumeBonusPulse] = useState(false)
  const [pausedRound, setPausedRound] = useState<PausedRound | null>(() => loadPausedRound<PausedRound>())
  const [resumeBannerOpen, setResumeBannerOpen] = useState(() => Boolean(loadPausedRound<PausedRound>()))
  const [resumeBannerClosing, setResumeBannerClosing] = useState(false)
  const [autoAdvance, setAutoAdvance] = useState(() => loadAutoAdvance())
  const [currentOnly, setCurrentOnly] = useState(() => loadCurrentOnly())
  const [mistakes, setMistakes] = useState(() => loadMistakes())
  const [mistakeCounts, setMistakeCounts] = useState(() => loadMistakeCounts())
  const [officialSort, setOfficialSort] = useState<OfficialSort>(() => loadOfficialSort())
  const [hapticsOn, setHapticsOn] = useState(() => loadHaptics())
  const [timerHaptic, setTimerHaptic] = useState<0 | 1 | 2 | 3>(0)
  const [clearMistakesOpen, setClearMistakesOpen] = useState(false)
  const [confirmExit, setConfirmExit] = useState(() => loadConfirmExit())
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false)
  const [promotion, setPromotion] = useState<ReturnType<typeof rankForXp> | null>(null)
  const [favoritesCount, setFavoritesCount] = useState(() => loadFavorites().length)
  const [survivalBest, setSurvivalBest] = useState(() => loadSurvivalBest())
  const [unlockedBadges, setUnlockedBadges] = useState(() => loadUnlockedBadges())
  const [badgesOpen, setBadgesOpen] = useState(false)
  const [badgeToast, setBadgeToast] = useState<BadgeDef | null>(null)
  const [dailyResult, setDailyResult] = useState(() => loadDailyResult(todayKey()))
  const [incomingChallenge, setIncomingChallenge] = useState<FriendChallenge | null>(() => readChallengeParam())
  const [challengeToast, setChallengeToast] = useState(false)
  const [darkMode, setDarkMode] = useState(() => loadDarkMode())
  const [darkPalette, setDarkPalette] = useState<DarkPalette>(() => loadDarkPalette())
  const [blurChallenge, setBlurChallenge] = useState(false)
  const [quickInfo, setQuickInfo] = useState(() => loadQuickInfo())
  const [resetOpen, setResetOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [friendTarget, setFriendTarget] = useState<FriendChallenge | null>(null)
  const [calmTraining, setCalmTraining] = useState(() => loadCalmTraining())
  const [statsOpen, setStatsOpen] = useState(false)
  const [personalStats, setPersonalStats] = useState<PersonalStats>(() => loadPersonalStats())
  const [leaderboardOpen, setLeaderboardOpen] = useState(false)
  const [versusSetupOpen, setVersusSetupOpen] = useState(false)
  const [blitzLeftMs, setBlitzLeftMs] = useState(60_000)
  const [blitzBonus, setBlitzBonus] = useState(0)
  const [blitzSecondPulse, setBlitzSecondPulse] = useState(false)
  const [playOrigin, setPlayOrigin] = useState<'home' | 'extraModes'>('home')
  const [otherModesOpen, setOtherModesOpen] = useState(false)
  const [ranksOpen, setRanksOpen] = useState(false)
  const [zoomChallenge, setZoomChallenge] = useState(false)
  const [zoomDifficulty, setZoomDifficulty] = useState<ZoomDifficulty>('medium')
  const [zoomSetupOpen, setZoomSetupOpen] = useState(false)
  const [largeFont, setLargeFont] = useState(() => loadLargeFont())
  const [encyclopediaOpen, setEncyclopediaOpen] = useState(false)
  const [mastered, setMastered] = useState(() => loadMasteredCategories())
  const [showNameField, setShowNameField] = useState(() => loadShowName())
  const [showPositionField, setShowPositionField] = useState(() => loadShowPosition())
  const [showGovernorateField, setShowGovernorateField] = useState(() => loadShowGovernorate())
  const [xp, setXp] = useState(() => {
    const stored = loadXp()
    seedCelebratedRank(stored)
    return stored
  })
  const [dailyStreak, setDailyStreak] = useState(() => loadDailyStreak().streak)
  const [livesBest, setLivesBest] = useState(() => loadLivesBest())
  const [lives, setLives] = useState(3)
  const [fiftyUsed, setFiftyUsed] = useState(false)
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([])
  const [bwPortraits, setBwPortraits] = useState(() => loadBwPortraits())
  const [incomingCustom, setIncomingCustom] = useState(() => readCustomParam())
  const [customChallenger, setCustomChallenger] = useState<string | null>(null)
  const livesRef = useRef(3)
  const customIdsRef = useRef<string[] | null>(null)

  function applyVolume(volume: SoundVolume) {
    setSoundVolume(volume)
    setSoundGain(volume)
    saveSoundVolume(volume)
    saveSoundEnabled(volume > 0)
  }

  function toggleMute() {
    void unlockAudio()
    applyVolume(soundVolume > 0 ? 0 : loadLastSoundVolume())
  }

  function celebrateRank(nextXp: number) {
    const rank = rankForXp(nextXp)
    if (rank.min <= 0 || rank.min <= loadCelebratedRankMin()) return
    saveCelebratedRankMin(rank.min)
    setPromotion(rank)
  }

  function awardSpecialXp(amount = 1) {
    const next = addXp(amount)
    setXp(next)
    celebrateRank(next)
  }

  function useFifty() {
    if (fiftyUsed || revealedRef.current || !current || config.rapidChallenge) return
    if (config.mode === 'type' || config.playKind === 'truefalse') return
    const wrong = current.options.filter((option) => option.id !== current.official.id)
    const removed = shuffle(wrong).slice(0, 2).map((option) => option.id)
    setEliminatedIds(removed)
    setFiftyUsed(true)
  }

  function startCustomRound(ids: string[], name: string) {
    const picked = officialsByIds(ids)
    if (picked.length < 5) return
    void unlockAudio()
    setCustomChallenger(name)
    setIncomingCustom(null)
    customIdsRef.current = picked.map((item) => item.id)
    startRound({
      ...config,
      mode: config.mode === 'type' ? 'name' : config.mode,
      category: 'all',
      excludedCategories: [],
      customCategories: [],
      roundLength: picked.length,
      playKind: 'custom',
      currentOnly: false,
      dailyDate: null,
      friend: null,
      blitzSeconds: null,
    }, null)
  }
  const [versus, setVersus] = useState<null | {
    names: [string, string]
    length: 5 | 10
    player: 1 | 2
    first: { answers: AnswerRecord[]; score: number; accuracy: number; averageMs: number | null } | null
  }>(null)
  const timerRef = useRef<number | null>(null)
  const revealedRef = useRef(false)
  const hintOpenRef = useRef(false)
  const timerBonusRef = useRef(0)
  const timerSecondsRef = useRef(TIMER_SECONDS)
  const lastTickSecondRef = useRef<number | null>(null)
  const timerElapsedRef = useRef(0)
  const timerSegmentStartRef = useRef<number | null>(null)
  const resumeBonusUsedRef = useRef(false)
  const hintBonusTimer = useRef<number | null>(null)
  const resumeBonusTimer = useRef<number | null>(null)
  const feedbackRef = useRef<HTMLElement | null>(null)
  const answerElapsedRef = useRef(0)
  const answerSegmentStartRef = useRef<number | null>(null)
  const badgeQueueRef = useRef<BadgeDef[]>([])
  const badgeToastTimer = useRef<number | null>(null)
  const goNextRef = useRef<() => void>(() => undefined)
  const survivalPoolRef = useRef<Official[]>([])
  const blitzBudgetMsRef = useRef(60_000)
  const blitzElapsedMsRef = useRef(0)
  const blitzSegmentStartRef = useRef<number | null>(null)
  const blitzSecondTimer = useRef<number | null>(null)
  const finishRoundRef = useRef<(roundAnswers?: AnswerRecord[]) => void>(() => undefined)

  const current = questions[index]
  const roundSize = resolveRoundSize(
    config.category,
    config.roundLength,
    config.excludedCategories,
    currentOnly,
  )
  const discovery = discoveryProgress(config.category, seenStore, config.excludedCategories)
  const personalDiscovery = discoveryProgress('all', seenStore)

  useEffect(() => {
    bindAudioUnlock()
    const imported = sessionStorage.getItem('guess-official-syria-import-note')
    if (imported) {
      sessionStorage.removeItem('guess-official-syria-import-note')
      setImportToast(imported)
      window.setTimeout(() => setImportToast(''), 2800)
    }
  }, [])

  useEffect(() => {
    setHapticsEnabled(hapticsOn)
  }, [hapticsOn])

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Element)) return
      if (!target.closest('button, .mode-card, .choice, .option-toggle, .rank-strip, .special-card')) return
      hapticTap()
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  useEffect(() => {
    return () => {
      if (screenLeaveTimer.current) window.clearTimeout(screenLeaveTimer.current)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', darkMode)
    if (darkMode) document.documentElement.dataset.darkPalette = darkPalette
    else delete document.documentElement.dataset.darkPalette
  }, [darkMode, darkPalette])

  useEffect(() => {
    document.documentElement.classList.toggle('font-large', largeFont)
  }, [largeFont])

  useEffect(() => {
    if (screen !== 'quiz') return
    for (const offset of [0, 1, 2, 3]) {
      const upcoming = questions[index + offset]
      if (!upcoming) continue
      preloadPortrait(upcoming.official)
      for (const option of upcoming.options) preloadPortrait(option)
    }
  }, [screen, index, questions])

  useEffect(() => {
    const persist = () => {
      if (screen !== 'quiz' || questions.length === 0) return
      const snapshot = {
        config,
        questions,
        index,
        score,
        streak,
        bestStreak,
        answers,
        selectedId,
        revealed,
        timedOut,
        hintOpen,
        hintsLeft,
        timeLeft,
        timerBonus: timerBonusRef.current,
        portraitReady,
        timerElapsed: timerElapsedRef.current,
        resumeBonusUsed: resumeBonusUsedRef.current,
        answerElapsedMs: answerElapsedRef.current,
        blitzLeftMs: readBlitzLeftMs(),
        blitzBudgetMs: blitzBudgetMsRef.current,
        blitzElapsedMs: blitzElapsedMsRef.current,
        blurChallenge,
        zoomChallenge,
      }
      savePausedRound(snapshot)
    }
    window.addEventListener('pagehide', persist)
    document.addEventListener('visibilitychange', persist)
    return () => {
      window.removeEventListener('pagehide', persist)
      document.removeEventListener('visibilitychange', persist)
    }
  }, [screen, questions, index, score, streak, bestStreak, answers, selectedId, revealed, timedOut, hintOpen, hintsLeft, timeLeft, portraitReady, blurChallenge, zoomChallenge, config])

  useEffect(() => {
    if (screen !== 'quiz' || revealed || !portraitReady || exitConfirmOpen) return

    if (answerSegmentStartRef.current == null) answerSegmentStartRef.current = performance.now()
    if (calmTraining || config.playKind === 'blitz') {
      return () => {
        if (answerSegmentStartRef.current != null) {
          answerElapsedRef.current += performance.now() - answerSegmentStartRef.current
          answerSegmentStartRef.current = null
        }
      }
    }

    timerSegmentStartRef.current = Date.now()
    timerRef.current = window.setInterval(() => {
      const segmentStart = timerSegmentStartRef.current ?? Date.now()
      const elapsed = timerElapsedRef.current + (Date.now() - segmentStart) / 1000
      const remaining = Math.max(0, timerSecondsRef.current + timerBonusRef.current - elapsed)
      setTimeLeft(remaining)
      const shownSecond = Math.ceil(remaining)
      if (shownSecond >= 1 && shownSecond <= 3 && lastTickSecondRef.current !== shownSecond) {
        lastTickSecondRef.current = shownSecond
        playTimerTick(shownSecond === 1)
        hapticCountdown(shownSecond as 1 | 2 | 3)
        setTimerHaptic(shownSecond as 1 | 2 | 3)
      }
      if (remaining <= 0) {
        if (timerRef.current) window.clearInterval(timerRef.current)
        timerRef.current = null
        timerSegmentStartRef.current = null
        handleTimeout()
      }
    }, 80)

    return () => {
      if (timerSegmentStartRef.current != null) {
        timerElapsedRef.current += (Date.now() - timerSegmentStartRef.current) / 1000
        timerSegmentStartRef.current = null
      }
      if (answerSegmentStartRef.current != null) {
        answerElapsedRef.current += performance.now() - answerSegmentStartRef.current
        answerSegmentStartRef.current = null
      }
      if (timerRef.current) window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    // Restart the timer only after the question is ready, or when reveal state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, index, revealed, portraitReady, calmTraining, config.playKind, exitConfirmOpen])

  function readBlitzLeftMs() {
    const running = blitzSegmentStartRef.current == null ? 0 : Date.now() - blitzSegmentStartRef.current
    return Math.max(0, blitzBudgetMsRef.current - blitzElapsedMsRef.current - running)
  }

  function pauseBlitzClock() {
    if (blitzSegmentStartRef.current != null) {
      blitzElapsedMsRef.current += Date.now() - blitzSegmentStartRef.current
      blitzSegmentStartRef.current = null
    }
    setBlitzLeftMs(readBlitzLeftMs())
  }

  useEffect(() => {
    if (screen !== 'quiz' || config.playKind !== 'blitz') return
    if (revealed || !portraitReady || exitConfirmOpen) {
      pauseBlitzClock()
      return
    }
    blitzSegmentStartRef.current = Date.now()
    const timer = window.setInterval(() => {
      const left = readBlitzLeftMs()
      setBlitzLeftMs(left)
      const shownSecond = Math.ceil(left / 1000)
      if (shownSecond >= 1 && shownSecond <= 3 && lastTickSecondRef.current !== shownSecond) {
        lastTickSecondRef.current = shownSecond
        hapticCountdown(shownSecond as 1 | 2 | 3)
        setTimerHaptic(shownSecond as 1 | 2 | 3)
      }
      if (left <= 0) {
        window.clearInterval(timer)
        pauseBlitzClock()
        finishRoundRef.current()
      }
    }, 50)
    return () => {
      window.clearInterval(timer)
      pauseBlitzClock()
    }
    // Pause as soon as the answer is locked, and resume only when the next portrait is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, config.playKind, revealed, portraitReady, index, exitConfirmOpen])

  useEffect(() => {
    goNextRef.current = goNext
    finishRoundRef.current = finishRound
  })

  useEffect(() => {
    if (screen !== 'quiz' || !revealed || config.playKind === 'blitz' || !autoAdvance || exitConfirmOpen || promotion) return
    const timer = window.setTimeout(() => goNextRef.current(), AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [screen, revealed, index, autoAdvance, config.playKind, exitConfirmOpen, promotion])

  useEffect(() => {
    if (screen !== 'quiz' || config.playKind !== 'blitz' || !revealed) return
    const timer = window.setTimeout(() => goNextRef.current(), 280)
    return () => window.clearTimeout(timer)
  }, [screen, revealed, index, config.playKind])

  useEffect(() => {
    if (!badgeToast) return
    if (badgeToastTimer.current) window.clearTimeout(badgeToastTimer.current)
    badgeToastTimer.current = window.setTimeout(() => {
      badgeToastTimer.current = null
      const [next, ...rest] = badgeQueueRef.current
      badgeQueueRef.current = rest
      setBadgeToast(next ?? null)
    }, 3000)
    return () => {
      if (badgeToastTimer.current) window.clearTimeout(badgeToastTimer.current)
    }
  }, [badgeToast])

  function clearPausedRound() {
    setPausedRound(null)
    clearPausedRoundStore()
    setResumeBannerOpen(false)
    setResumeBannerClosing(false)
  }

  function pauseAnswerClock() {
    if (answerSegmentStartRef.current != null) {
      answerElapsedRef.current += performance.now() - answerSegmentStartRef.current
      answerSegmentStartRef.current = null
    }
  }

  function resetAnswerClock() {
    answerElapsedRef.current = 0
    answerSegmentStartRef.current = null
  }

  function readAnswerMs() {
    const extra =
      answerSegmentStartRef.current != null ? performance.now() - answerSegmentStartRef.current : 0
    return Math.max(0, Math.round(answerElapsedRef.current + extra))
  }

  function showBadgeToasts(fresh: BadgeDef[]) {
    if (fresh.length === 0) return
    setUnlockedBadges(loadUnlockedBadges())
    badgeQueueRef.current = [...badgeQueueRef.current, ...fresh]
    if (!badgeToast) {
      const [next, ...rest] = badgeQueueRef.current
      badgeQueueRef.current = rest
      setBadgeToast(next ?? null)
    }
  }

  function buildSpecialQuestions(nextConfig: GameConfig): {
    questions: QuizQuestion[]
    nextSeenIds: string[]
    didReset: boolean
  } {
    if (nextConfig.playKind === 'daily') {
      const dateKey = nextConfig.dailyDate ?? todayKey()
      const picked = dailyOfficials(dateKey)
      return {
        questions: questionsFromOfficials(picked, nextConfig.mode, seededRandom(`daily:${dateKey}:options`)),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'custom' && customIdsRef.current) {
      const picked = officialsByIds(customIdsRef.current)
      return {
        questions: questionsFromOfficials(picked, nextConfig.mode),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'friend' && nextConfig.friend) {
      const picked = officialsByIds(nextConfig.friend.ids)
      return {
        questions: questionsFromOfficials(
          picked,
          nextConfig.mode,
          seededRandom(`friend:${picked.map((item) => item.id).join(',')}:${nextConfig.mode}`),
        ),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'mistakes') {
      const picked = officialsByIds(loadMistakes())
      return {
        questions: questionsFromOfficials(picked, nextConfig.mode),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'favorites') {
      const picked = shuffle(officialsByIds(loadFavorites()))
      return {
        questions: questionsFromOfficials(picked, 'name'),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'truefalse') {
      const pool = officialsForConfig(nextConfig)
      const questions = buildTrueFalseQuestions(pool, nextConfig.roundLength)
      return {
        questions,
        nextSeenIds: questions.map((question) => question.official.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'blitz' || nextConfig.playKind === 'versus') {
      const pool = officialsForConfig(nextConfig)
      const size = nextConfig.playKind === 'versus' ? nextConfig.roundLength : Math.min(48, pool.length)
      const picked = shuffle(pool).slice(0, size)
      return {
        questions: questionsFromOfficials(picked, nextConfig.mode),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    if (nextConfig.playKind === 'survival' || nextConfig.playKind === 'lives') {
      const pool = officialsForConfig(nextConfig)
      survivalPoolRef.current = pool
      const first = nextSurvivalOfficial(pool, null)
      const picked = first ? [first] : []
      return {
        questions: questionsFromOfficials(picked, nextConfig.mode),
        nextSeenIds: picked.map((item) => item.id),
        didReset: false,
      }
    }
    const freshStore = loadSeenStore()
    const seenIds = seenIdsFor(nextConfig.category, freshStore, nextConfig.excludedCategories)
    return buildQuestions(nextConfig, seenIds, loadRecentOfficialIds())
  }

  function startRound(nextConfig: GameConfig = config, visual: 'blur' | 'zoom' | null = null) {
    const playKind = nextConfig.playKind ?? 'standard'
    const prepared = normalizeGameConfig({
      ...nextConfig,
      currentOnly:
        playKind === 'standard' ||
        playKind === 'survival' ||
        playKind === 'lives' ||
        playKind === 'blitz' ||
        playKind === 'versus' ||
        playKind === 'truefalse'
          ? currentOnly
          : false,
      playKind,
    })
    if (prepared.playKind === 'mistakes' && loadMistakes().length === 0) return
    if (prepared.playKind === 'favorites' && loadFavorites().length === 0) return
    setPausedRound(null)
    clearPausedRoundStore()
    if (resumeBannerOpen) setResumeBannerClosing(true)
    else setResumeBannerOpen(false)
    const built = buildSpecialQuestions(prepared)
    if (built.questions.length === 0) return
    setBlurChallenge(visual === 'blur')
    setZoomChallenge(visual === 'zoom')
    if (visual === 'zoom') {
      built.questions = questionsFromOfficials(
        built.questions.map((question) => question.official),
        'name',
        Math.random,
        true,
      )
    }
    const shownIds = built.questions.map((question) => question.official.id)
    const nextStore = commitRoundSeen(
      prepared.category,
      shownIds,
      built.nextSeenIds,
      built.didReset,
    )
    saveLastRoundIds(shownIds)
    setSeenStore(nextStore)
    setConfig(prepared)
    setFriendTarget(prepared.playKind === 'friend' ? prepared.friend : null)
    if (prepared.playKind !== 'custom') setCustomChallenger(null)
    setQuestions(built.questions)
    setIndex(0)
    setScore(0)
    setPoints(0)
    setStreak(0)
    setBestStreak(0)
    setAnswers([])
    setSelectedId(null)
    setRevealed(false)
    setTimedOut(false)
    setHintOpen(false)
    setHintsLeft(
      prepared.rapidChallenge
        ? 0
        : prepared.playKind === 'survival' || prepared.playKind === 'lives'
          ? 3
          : hintsForRound(built.questions.length),
    )
    timerSecondsRef.current = timerSecondsFor(prepared)
    lastTickSecondRef.current = null
    setTimerHaptic(0)
    setTimeLeft(timerSecondsRef.current)
    setTimerBonus(0)
    timerBonusRef.current = 0
    timerElapsedRef.current = 0
    timerSegmentStartRef.current = null
    resetAnswerClock()
    resumeBonusUsedRef.current = false
    setHintBonusPulse(false)
    setResumeBonusPulse(false)
    setPortraitReady(prepared.mode === 'role')
    setBlitzBonus(0)
    setBlitzSecondPulse(false)
    blitzBudgetMsRef.current = 60_000
    blitzElapsedMsRef.current = 0
    blitzSegmentStartRef.current = null
    setBlitzLeftMs(60_000)
    setFiftyUsed(false)
    setEliminatedIds([])
    livesRef.current = 3
    setLives(3)
    revealedRef.current = false
    hintOpenRef.current = false
    setShareToast(false)
    setRulesOpen(false)
    setSearchOpen(false)
    setScreen('quiz')
  }

  function stopTimer() {
    if (timerSegmentStartRef.current != null) {
      timerElapsedRef.current += (Date.now() - timerSegmentStartRef.current) / 1000
      timerSegmentStartRef.current = null
    }
    if (config.playKind === 'blitz') pauseBlitzClock()
    pauseAnswerClock()
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  function resetQuestionClock() {
    timerElapsedRef.current = 0
    timerSegmentStartRef.current = null
    resumeBonusUsedRef.current = false
    setResumeBonusPulse(false)
  }

  function requestExit() {
    if (confirmExit) {
      setExitConfirmOpen(true)
      return
    }
    leaveRound()
  }

  function leaveRound() {
    setExitConfirmOpen(false)
    stopTimer()
    const remaining = Math.max(0, timerSecondsRef.current + timerBonusRef.current - timerElapsedRef.current)
    setTimeLeft(remaining)
    const snapshot = {
      config,
      questions,
      index,
      score,
      streak,
      bestStreak,
      answers,
      selectedId,
      revealed,
      timedOut,
      hintOpen,
      hintsLeft,
      timeLeft: remaining,
      timerBonus: timerBonusRef.current,
      portraitReady,
      timerElapsed: timerElapsedRef.current,
      resumeBonusUsed: resumeBonusUsedRef.current,
      answerElapsedMs: answerElapsedRef.current,
      blitzLeftMs: readBlitzLeftMs(),
      blitzBudgetMs: blitzBudgetMsRef.current,
      blitzElapsedMs: blitzElapsedMsRef.current,
      blurChallenge,
      zoomChallenge,
    }
    setPausedRound(snapshot)
    savePausedRound(snapshot)
    setResumeBannerClosing(false)
    setResumeBannerOpen(true)
    setFocusCategories(false)
    if (playOrigin === 'extraModes') setOtherModesOpen(true)
    setScreen('home')
  }

  function resumePausedRound() {
    if (!pausedRound) return
    const snapshot = pausedRound
    let nextBonus = snapshot.timerBonus
    let nextTime = snapshot.timeLeft
    let bonusUsed = snapshot.resumeBonusUsed
    const timerActive = snapshot.portraitReady && !snapshot.revealed
    if (timerActive) {
      const capped = Math.min(EXIT_RESUME_CAP, snapshot.timeLeft + EXIT_RESUME_BONUS)
      const added = Math.max(0, capped - snapshot.timeLeft)
      nextBonus += added
      nextTime = snapshot.timeLeft + added
      bonusUsed = true
    }

    setConfig(snapshot.config)
    setBlurChallenge(snapshot.blurChallenge)
    setZoomChallenge(snapshot.zoomChallenge)
    timerSecondsRef.current = timerSecondsFor(snapshot.config)
    lastTickSecondRef.current = null
    setQuestions(snapshot.questions)
    setIndex(snapshot.index)
    setScore(snapshot.score)
    setStreak(snapshot.streak)
    setBestStreak(snapshot.bestStreak)
    setAnswers(snapshot.answers)
    setSelectedId(snapshot.selectedId)
    setRevealed(snapshot.revealed)
    setTimedOut(snapshot.timedOut)
    setHintOpen(snapshot.hintOpen)
    setHintsLeft(snapshot.hintsLeft)
    setTimeLeft(nextTime)
    setTimerBonus(nextBonus)
    setPortraitReady(snapshot.portraitReady)
    timerBonusRef.current = nextBonus
    timerElapsedRef.current = snapshot.timerElapsed
    timerSegmentStartRef.current = null
    answerElapsedRef.current = snapshot.answerElapsedMs
    answerSegmentStartRef.current = null
    blitzBudgetMsRef.current = snapshot.blitzBudgetMs
    blitzElapsedMsRef.current = snapshot.blitzElapsedMs
    blitzSegmentStartRef.current = null
    setBlitzLeftMs(snapshot.blitzLeftMs)
    resumeBonusUsedRef.current = bonusUsed
    revealedRef.current = snapshot.revealed
    hintOpenRef.current = snapshot.hintOpen
    setHintBonusPulse(false)
    setResumeBonusPulse(timerActive && nextTime > snapshot.timeLeft)
    if (resumeBonusTimer.current) window.clearTimeout(resumeBonusTimer.current)
    if (timerActive && nextTime > snapshot.timeLeft) {
      resumeBonusTimer.current = window.setTimeout(() => {
        resumeBonusTimer.current = null
        setResumeBonusPulse(false)
      }, 900)
    }
    clearPausedRound()
    setScreen('quiz')
  }

  function recordAnswer(choiceId: string | null, timeout: boolean) {
    if (!current || revealedRef.current || !portraitReady) return
    revealedRef.current = true
    const responseMs = timeout
      ? Math.round((timerSecondsRef.current + timerBonusRef.current) * 1000)
      : readAnswerMs()
    stopTimer()
    const correct = choiceId === current.official.id
    const budgetMs = Math.round((timerSecondsRef.current + timerBonusRef.current) * 1000)
    const blurBonus = blurChallenge ? blurBonusFor(responseMs, budgetMs, correct && !timeout) : 0
    const zoomFactor = zoomChallenge
      ? zoomPointFactor(
          zoomStepIndex(timeLeft, timerSecondsRef.current + timerBonusRef.current, zoomScales(zoomDifficulty).length),
          zoomScales(zoomDifficulty).length,
        )
      : 1
    const nextStreak = correct ? streak + 1 : calmTraining ? streak : 0
    const streakBonus = config.playKind === 'blitz' && correct && nextStreak > 0 && nextStreak % 3 === 0 ? 1 : 0
    setSelectedId(choiceId)
    setRevealed(true)
    setTimedOut(timeout)
    setStreak(nextStreak)
    setBestStreak((prev) => Math.max(prev, nextStreak))
    if (correct) setScore((prev) => prev + 1 + streakBonus)
    const gained = Math.round(
      answerPoints({
        correct: correct && !timeout,
        responseMs,
        budgetMs,
        streakAfter: nextStreak,
      }) * zoomFactor,
    )
    if (gained > 0) setPoints((prev) => prev + gained)
    if (config.playKind === 'blitz' && correct) {
      blitzBudgetMsRef.current += 1000
      setBlitzLeftMs(readBlitzLeftMs())
      setBlitzSecondPulse(true)
      if (blitzSecondTimer.current) window.clearTimeout(blitzSecondTimer.current)
      blitzSecondTimer.current = window.setTimeout(() => {
        blitzSecondTimer.current = null
        setBlitzSecondPulse(false)
      }, 900)
    }
    if (correct) {
      const fast = config.rapidChallenge || config.mode === 'type' || blurChallenge || zoomChallenge || config.playKind === 'blitz' || config.playKind === 'truefalse'
      const nextXp = addXp(xpForCorrect(fast))
      setXp(nextXp)
      celebrateRank(nextXp)
    }
    if (streakBonus) setBlitzBonus((prev) => prev + streakBonus)
    if (timeout || !correct) {
      if (timeout) playTimeout()
      else playWrong()
      hapticWrong()
      if (!calmTraining) {
        setMistakes(addMistake(current.official.id))
        setMistakeCounts(loadMistakeCounts())
      }
      if (config.playKind === 'lives') {
        livesRef.current = Math.max(0, livesRef.current - 1)
        setLives(livesRef.current)
      }
    } else {
      playCorrect()
      hapticCorrect()
      if (config.playKind === 'mistakes') setMistakes(removeMistake(current.official.id))
    }
    setAnswers((prev) => [
      ...prev,
      {
        official: current.official,
        selectedId: choiceId,
        correct,
        timedOut: timeout,
        skipped: false,
        usedHint: hintOpen,
        responseMs,
        blurBonus,
      },
    ])
  }

  function handleTimeout() {
    recordAnswer(null, true)
  }

  function submitTypedAnswer(guess: string) {
    if (!current) return
    const correct = nameMatchesGuess(current.official, guess)
    recordAnswer(correct ? current.official.id : 'typed-wrong', false)
  }

  function skipQuestion() {
    if (!current || revealedRef.current) return
    revealedRef.current = true
    stopTimer()
    setStreak(0)
    const nextAnswers = [
      ...answers,
      {
        official: current.official,
        selectedId: null,
        correct: false,
        timedOut: false,
        skipped: true,
        usedHint: hintOpen,
        responseMs: null,
        blurBonus: 0,
      },
    ]
    setAnswers(nextAnswers)
    if (index + 1 >= questions.length && config.playKind !== 'survival' && config.playKind !== 'lives') {
      finishRound(nextAnswers)
      return
    }
    if (config.playKind === 'survival' || config.playKind === 'lives') {
      const nextOfficial = nextSurvivalOfficial(survivalPoolRef.current, current.official.id)
      if (!nextOfficial) {
        finishRound(nextAnswers)
        return
      }
      const [nextQuestion] = questionsFromOfficials([nextOfficial], config.mode)
      if (!nextQuestion) {
        finishRound(nextAnswers)
        return
      }
      setQuestions((prev) => [...prev, nextQuestion])
    }
    setIndex((prev) => prev + 1)
    setSelectedId(null)
    setRevealed(false)
    revealedRef.current = false
    setTimedOut(false)
    setHintOpen(false)
    hintOpenRef.current = false
    lastTickSecondRef.current = null
    setTimeLeft(timerSecondsRef.current)
    setTimerBonus(0)
    timerBonusRef.current = 0
    resetQuestionClock()
    resetAnswerClock()
    setHintBonusPulse(false)
    setPortraitReady(config.mode === 'role')
    setEliminatedIds([])
  }

  function openHint() {
    if (config.rapidChallenge) return
    if (!current || revealedRef.current || hintOpenRef.current || hintsLeft <= 0) return
    if (config.mode === 'name' && !portraitReady) return
    hintOpenRef.current = true
    setHintOpen(true)
    setHintsLeft((prev) => Math.max(0, prev - 1))
    timerBonusRef.current += HINT_TIME_BONUS
    setTimerBonus(timerBonusRef.current)
    setTimeLeft((prev) => prev + HINT_TIME_BONUS)
    lastTickSecondRef.current = null
    setHintBonusPulse(true)
    if (hintBonusTimer.current) window.clearTimeout(hintBonusTimer.current)
    hintBonusTimer.current = window.setTimeout(() => {
      hintBonusTimer.current = null
      setHintBonusPulse(false)
    }, 900)
  }

  function retryCalmQuestion() {
    if (!calmTraining || !revealed) return
    const last = answers[answers.length - 1]
    if (!last || last.correct || last.official.id !== current?.official.id) return
    setAnswers((prev) => prev.slice(0, -1))
    setSelectedId(null)
    setRevealed(false)
    revealedRef.current = false
    setTimedOut(false)
    setHintOpen(false)
    hintOpenRef.current = false
    resetAnswerClock()
    answerSegmentStartRef.current = performance.now()
  }

  function goNext() {
    if (!revealed) return
    const last = answers[answers.length - 1]
    if (config.playKind === 'blitz' && readBlitzLeftMs() <= 0) {
      finishRound()
      return
    }
    if (config.playKind === 'survival' && last && !last.correct && !calmTraining) {
      finishRound()
      return
    }
    if (config.playKind === 'lives' && livesRef.current <= 0) {
      finishRound()
      return
    }
    if ((config.playKind === 'survival' || config.playKind === 'lives') && index + 1 >= questions.length) {
      const nextOfficial = nextSurvivalOfficial(survivalPoolRef.current, current?.official.id ?? null)
      if (!nextOfficial) {
        finishRound()
        return
      }
      const [nextQuestion] = questionsFromOfficials([nextOfficial], config.mode)
      if (!nextQuestion) {
        finishRound()
        return
      }
      setQuestions((prev) => [...prev, nextQuestion])
      setSeenStore(commitRoundSeen(config.category, [nextOfficial.id], [nextOfficial.id], false))
      if (!config.rapidChallenge && (index + 1) % 5 === 0) {
        setHintsLeft((prev) => prev + 1)
      }
    } else if (index + 1 >= questions.length) {
      finishRound()
      return
    }
    setIndex((prev) => prev + 1)
    setSelectedId(null)
    setRevealed(false)
    revealedRef.current = false
    setTimedOut(false)
    setHintOpen(false)
    hintOpenRef.current = false
    lastTickSecondRef.current = null
    setTimeLeft(timerSecondsRef.current)
    setTimerBonus(0)
    timerBonusRef.current = 0
    resetQuestionClock()
    resetAnswerClock()
    setHintBonusPulse(false)
    setPortraitReady(config.mode === 'role')
    setEliminatedIds([])
  }

  function finishRound(roundAnswers: AnswerRecord[] = answers) {
    const total = roundAnswers.length
    const finalScore = roundAnswers.filter((item) => item.correct).length
    const accuracy = accuracyPercent(finalScore, total)
    const roundStreak = roundAnswers.reduce((best, _item, answerIndex) => {
      let streakNow = 0
      for (let i = answerIndex; i >= 0; i -= 1) {
        if (!roundAnswers[i]?.correct) break
        streakNow += 1
      }
      return Math.max(best, streakNow)
    }, 0)
    if (total > 0 && config.playKind === 'versus') {
      setPersonalStats(recordPersonalStats(roundAnswers, Math.max(bestStreak, roundStreak)))
    }
    if (config.playKind === 'versus' && versus?.player === 1) {
      const speeds = speedStats(roundAnswers)
      setVersus({
        ...versus,
        player: 2,
        first: {
          answers: roundAnswers,
          score: finalScore,
          accuracy,
          averageMs: speeds.average,
        },
      })
      setScreen('handoff')
      return
    }
    if (
      config.playKind === 'standard' &&
      config.category !== 'all' &&
      accuracy === 100 &&
      roundAnswers.length === categoryCount(config.category, [], false) &&
      roundAnswers.every((item) => item.official.category === config.category)
    ) {
      setMastered(saveMasteredCategory(config.category))
    }
    if (config.playKind === 'versus' && versus?.player === 2) {
      setScreen('versus')
      return
    }
    setScreen('results')
    const finishedConfig = config
    const finishedBest = Math.max(bestStreak, roundStreak)
    afterFirstPaint(() => {
      if (total > 0) setPersonalStats(recordPersonalStats(roundAnswers, finishedBest))
      recordOfficialRates(roundAnswers)
      if (finishedConfig.playKind !== 'survival' && finishedConfig.playKind !== 'blitz' && total > 0) {
        const stored = saveBestScore({
          score: finalScore,
          total,
          accuracy,
          mode: finishedConfig.mode,
          categoryLabel: categoryLabel(finishedConfig.category),
        })
        setBestScore(stored)
      }
      if (finishedConfig.playKind === 'survival') {
        setSurvivalBest(saveSurvivalBest(finishedBest))
      }
      if (finishedConfig.playKind === 'lives') {
        setLivesBest(saveLivesBest(finishedBest))
      }
      if (finishedConfig.playKind === 'daily') {
        setDailyStreak(recordDailyStreak(finishedConfig.dailyDate ?? todayKey()))
        const dateKey = finishedConfig.dailyDate ?? todayKey()
        if (!loadDailyResult(dateKey)) {
          const saved = {
            date: dateKey,
            score: finalScore,
            total,
            mode: finishedConfig.mode,
            rapidChallenge: finishedConfig.rapidChallenge,
            bestStreak: finishedBest,
            answers: storeAnswers(roundAnswers),
          }
          saveDailyResult(saved)
          setDailyResult(saved)
        }
      }
      const discovered = discoveryProgress('all', loadSeenStore()).seen
      showBadgeToasts(
        evaluateBadges({
          config: finishedConfig,
          answers: roundAnswers,
          bestStreak: finishedBest,
          discovered,
        }),
      )
    })
  }

  function exitToHome() {
    stopTimer()
    clearPausedRound()
    setFocusCategories(false)
    setOtherModesOpen(false)
    setPlayOrigin('home')
    setConfig((current) => ({ ...current, rapidChallenge: false }))
    setScreen('home')
  }

  function returnFromPlay() {
    stopTimer()
    clearPausedRound()
    setFocusCategories(false)
    setConfig((current) => ({ ...current, rapidChallenge: false }))
    if (playOrigin === 'extraModes') {
      setOtherModesOpen(true)
      setScreen('home')
      return
    }
    exitToHome()
  }

  function exitToCategories() {
    stopTimer()
    setFocusCategories(true)
    setScreen('home')
  }

  function clearChallengeParam() {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('ch')) return
    url.searchParams.delete('ch')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }

  function openDailyResult() {
    const stored = loadDailyResult(todayKey())
    if (!stored) return
    const restored = restoreAnswers(stored.answers)
    setConfig({
      ...config,
      mode: stored.mode,
      rapidChallenge: stored.rapidChallenge,
      playKind: 'daily',
      dailyDate: stored.date,
      friend: null,
      category: 'all',
      roundLength: stored.total,
    })
    setAnswers(restored)
    setBestStreak(stored.bestStreak)
    setFriendTarget(null)
    setScreen('results')
  }

  async function shareChallenge() {
    const challenge: FriendChallenge = {
      ids: answers.map((item) => item.official.id),
      mode: config.mode,
      rapidChallenge: config.rapidChallenge,
      score: answers.filter((item) => item.correct).length,
      total: answers.length,
    }
    const text = challengeShareText(challenge)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'تحدّي صديق', text })
        setChallengeToast(true)
        window.setTimeout(() => setChallengeToast(false), 2200)
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setChallengeToast(true)
    window.setTimeout(() => setChallengeToast(false), 2200)
  }

  async function shareResult(detailed = false) {
    const rank = rankForXp(xp)
    const text = shareSummary({
      config,
      answers,
      bestStreak,
      detailed,
      playerRank: { title: rank.title, tier: rank.tier },
    })
    try {
      if (navigator.share) {
        await navigator.share({ title: 'وجوه الدولة', text })
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }

    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setShareToast(true)
    window.setTimeout(() => setShareToast(false), 2200)
  }

  async function copyResult(detailed = false) {
    const rank = rankForXp(xp)
    const text = shareSummary({
      config,
      answers,
      bestStreak,
      detailed,
      playerRank: { title: rank.title, tier: rank.tier },
    })
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setShareToast(true)
    window.setTimeout(() => setShareToast(false), 2200)
  }

  function shareResultOnX(detailed = false) {
    const rank = rankForXp(xp)
    const text = shareSummary({
      config,
      answers,
      bestStreak,
      detailed,
      playerRank: { title: rank.title, tier: rank.tier },
    })
    if (!navigator.onLine) {
      void copyResult(detailed)
      return
    }
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`
    const opened = window.open(url, '_blank', 'noopener,noreferrer')
    if (!opened) void copyResult(detailed)
  }

  return (
    <div className={`app-shell ${screenLeaving ? 'screen-leaving' : ''} ${screen === 'quiz' || screen === 'body' || screen === 'handoff' || screen === 'odd' || screen === 'map' || screen === 'status' || screen === 'tourney' || screen === 'custom' || screen === 'structure' || screen === 'whoami' || screen === 'order' || screen === 'bigscreen' ? 'is-playing' : ''} ${screen === 'results' || screen === 'versus' ? 'is-results' : ''} ${bwPortraits ? 'portraits-bw' : ''}`}>
      <div className="pattern" aria-hidden="true" />
      {screen === 'home' && (
        <SiteHeader
          bestScore={bestScore}
          darkMode={darkMode}
          darkPalette={darkPalette}
          soundOn={soundVolume > 0}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleDark={() => {
            setDarkMode((prev) => {
              const next = !prev
              saveDarkMode(next)
              return next
            })
          }}
          onChangeDarkPalette={(palette) => {
            setDarkPalette(palette)
            saveDarkPalette(palette)
            if (!darkMode) {
              setDarkMode(true)
              saveDarkMode(true)
            }
          }}
          onToggleSound={toggleMute}
        />
      )}
      {screen === 'home' && (
        <HomeScreen
          config={{ ...config, currentOnly }}
          roundSize={roundSize}
          discovery={discovery}
          personalDiscovery={personalDiscovery}
          onOpenRules={() => setRulesOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenBadges={() => setBadgesOpen(true)}
          onOpenStats={() => setStatsOpen(true)}
          onOpenRanks={() => setRanksOpen(true)}
          badgeCount={unlockedBadges.length}
          largeFont={largeFont}
          onChangeFont={(large) => {
            setLargeFont(large)
            saveLargeFont(large)
          }}
          onOpenStructure={() => {
            setPlayOrigin('extraModes')
            setScreen('structure')
          }}
          onStartWhoAmI={() => {
            setPlayOrigin('extraModes')
            setScreen('whoami')
          }}
          onStartOrder={() => {
            setPlayOrigin('extraModes')
            setScreen('order')
          }}
          onStartBigScreen={() => {
            setPlayOrigin('extraModes')
            setScreen('bigscreen')
          }}
          pausedRoundReady={Boolean(pausedRound)}
          onResumePaused={resumePausedRound}
          calmTraining={calmTraining}
          onToggleCalm={() => {
            setCalmTraining((prev) => {
              const next = !prev
              saveCalmTraining(next)
              return next
            })
          }}
          otherModesOpen={otherModesOpen}
          onOtherModesOpenChange={setOtherModesOpen}
          officialSort={officialSort}
          seenIds={seenIdsFor('all', seenStore)}
          mistakeCounts={mistakeCounts}
          onStartBlitz={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'blitz',
              rapidChallenge: false,
              blitzSeconds: 60,
              dailyDate: null,
              friend: null,
            })
          }}
          onStartRapid={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'standard',
              rapidChallenge: true,
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onOpenVersus={() => {
            setPlayOrigin('extraModes')
            setVersusSetupOpen(true)
          }}
          onOpenEncyclopedia={() => setEncyclopediaOpen(true)}
          onStartTrueFalse={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'truefalse',
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
          onStartZoom={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            setZoomSetupOpen(true)
          }}
          onStartBlur={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              mode: 'name',
              currentOnly,
              playKind: 'standard',
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            }, 'blur')
          }}
          favoritesCount={favoritesCount}
          onStartBody={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            setScreen('body')
          }}
          onStartFavorites={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            const ids = loadFavorites()
            setFavoritesCount(ids.length)
            if (ids.length === 0) {
              setScreen('favoritesEmpty')
              return
            }
            startRound({
              ...config,
              mode: 'name',
              currentOnly: false,
              playKind: 'favorites',
              category: 'all',
              excludedCategories: [],
              customCategories: [],
              roundLength: ids.length,
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
          mastered={mastered}
          showNameField={showNameField}
          showPositionField={showPositionField}
          showGovernorateField={showGovernorateField}
          onToggleShowName={() => {
            setShowNameField((prev) => {
              const next = !prev
              saveShowName(next)
              return next
            })
          }}
          onToggleShowPosition={() => {
            setShowPositionField((prev) => {
              const next = !prev
              saveShowPosition(next)
              return next
            })
          }}
          onToggleShowGovernorate={() => {
            setShowGovernorateField((prev) => {
              const next = !prev
              saveShowGovernorate(next)
              return next
            })
          }}
          autoAdvance={autoAdvance}
          currentOnly={currentOnly}
          mistakesCount={mistakes.length}
          survivalBest={survivalBest}
          dailyResult={dailyResult}
          onToggleAutoAdvance={() => {
            setAutoAdvance((prev) => {
              const next = !prev
              saveAutoAdvance(next)
              return next
            })
          }}
          quickInfo={quickInfo}
          onToggleQuickInfo={() => {
            setQuickInfo((prev) => {
              const next = !prev
              saveQuickInfo(next)
              return next
            })
          }}
          onToggleCurrentOnly={() => {
            setCurrentOnly((prev) => {
              const next = !prev
              saveCurrentOnly(next)
              setConfig((current) => normalizeGameConfig({ ...current, currentOnly: next }))
              return next
            })
          }}
          onStartDaily={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'daily',
              dailyDate: todayKey(),
              friend: null,
              category: 'all',
              roundLength: 5,
              excludedCategories: [],
            })
          }}
          onViewDaily={() => {
            setPlayOrigin('extraModes')
            openDailyResult()
          }}
          onStartSurvival={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'survival',
              dailyDate: null,
              friend: null,
            })
          }}
          onStartMistakes={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly: false,
              playKind: 'mistakes',
              dailyDate: null,
              friend: null,
              category: 'all',
              excludedCategories: [],
            })
          }}
          bwPortraits={bwPortraits}
          onToggleBw={() => {
            setBwPortraits((prev) => {
              const next = !prev
              saveBwPortraits(next)
              return next
            })
          }}
          xp={xp}
          dailyStreak={dailyStreak}
          livesBest={livesBest}
          incomingCustom={incomingCustom}
          onStartCustom={() => {
            setPlayOrigin('extraModes')
            setScreen('custom')
          }}
          onPlayIncomingCustom={() => {
            if (incomingCustom) startCustomRound(incomingCustom.ids, incomingCustom.name)
          }}
          onStartOdd={() => {
            setPlayOrigin('extraModes')
            setScreen('odd')
          }}
          onStartMap={() => {
            setPlayOrigin('extraModes')
            setScreen('map')
          }}
          onStartStatus={() => {
            setPlayOrigin('extraModes')
            setScreen('status')
          }}
          onStartTourney={() => {
            setPlayOrigin('extraModes')
            setScreen('tourney')
          }}
          onStartLives={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'lives',
              dailyDate: null,
              friend: null,
            })
          }}
          showCategoryOnPortrait={showCategoryOnPortrait}
          onToggleCategoryBadge={() => {
            setShowCategoryOnPortrait((prev) => {
              const next = !prev
              saveShowCategoryOnPortrait(next)
              return next
            })
          }}
          onChange={(next) => setConfig(normalizeGameConfig({ ...next, currentOnly }))}
          onResetProgress={() =>
            setSeenStore(resetSeenProgress(config.category))
          }
          focusCategories={focusCategories}
          onCategoriesFocused={() => setFocusCategories(false)}
          onStart={() => {
            void unlockAudio()
            setPlayOrigin('home')
            startRound({
              ...config,
              currentOnly,
              playKind: 'standard',
              rapidChallenge: false,
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
          onStartType={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              mode: 'type',
              currentOnly,
              playKind: 'standard',
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
          onStartFriend={() => {
            void unlockAudio()
            setPlayOrigin('extraModes')
            startRound({
              ...config,
              currentOnly,
              playKind: 'standard',
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
        />
      )}
      {screen === 'odd' && <OddScreen onExit={returnFromPlay} onCorrect={awardSpecialXp} />}
      {screen === 'map' && (
        <MapScreen
          onExit={returnFromPlay}
          onCorrect={awardSpecialXp}
          onComplete={(result) => {
            const answers = result.answers.map((item) => ({
              official: item.official,
              selectedId: null,
              correct: item.correct,
              timedOut: false,
              skipped: false,
              usedHint: false,
              responseMs: null,
              blurBonus: 0,
            }))
            let streak = 0
            let bestStreakNow = 0
            for (const answer of result.answers) {
              streak = answer.correct ? streak + 1 : 0
              bestStreakNow = Math.max(bestStreakNow, streak)
            }
            afterFirstPaint(() => {
              showBadgeToasts(
                evaluateBadges({
                  config: { ...config, playKind: 'standard', rapidChallenge: false },
                  answers,
                  bestStreak: bestStreakNow,
                  discovered: discoveryProgress('all', loadSeenStore()).seen,
                  mapPerfect: result.score === result.total && result.governorates >= 14 && result.total >= 14,
                }),
              )
            })
          }}
        />
      )}
      {screen === 'status' && <StatusScreen onExit={returnFromPlay} onCorrect={awardSpecialXp} />}
      {screen === 'structure' && <StructureScreen onExit={returnFromPlay} />}
      {screen === 'whoami' && <WhoAmIScreen onExit={returnFromPlay} onCorrect={awardSpecialXp} />}
      {screen === 'order' && <OrderScreen onExit={returnFromPlay} onCorrect={awardSpecialXp} />}
      {screen === 'bigscreen' && <BigScreen onExit={returnFromPlay} />}
      {welcomeOpen && screen === 'home' && <WelcomeSlides onDone={() => setWelcomeOpen(false)} />}
      {screen === 'body' && (
        <BodyScreen
          confirmExit={confirmExit}
          soundOn={soundOn}
          onToggleSound={toggleMute}
          onExit={returnFromPlay}
          onCorrect={awardSpecialXp}
          onWrong={(officialId) => {
            setMistakes(addMistake(officialId))
            setMistakeCounts(loadMistakeCounts())
          }}
          onComplete={(roundAnswers) => {
            const streakNow = roundAnswers.reduce((best, _item, answerIndex) => {
              let currentStreak = 0
              for (let i = answerIndex; i >= 0; i -= 1) {
                if (!roundAnswers[i]?.correct) break
                currentStreak += 1
              }
              return Math.max(best, currentStreak)
            }, 0)
            setPersonalStats(recordPersonalStats(roundAnswers, streakNow))
          }}
        />
      )}
      {screen === 'favoritesEmpty' && (
        <main className="favorites-empty screen-enter">
          <section className="favorites-empty-card">
            <img src="/syrian-golden-eagle.svg" alt="" width={56} height={42} />
            <h1>مراجعة المفضلة</h1>
            <p>لا توجد شخصيات محفوظة في المفضلة بعد. افتح الموسوعة وضع نجمة بجانب من تريد مراجعته.</p>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                setOtherModesOpen(true)
                setScreen('home')
                setEncyclopediaOpen(true)
              }}
            >
              افتح الموسوعة
            </button>
            <button type="button" className="results-home-btn" onClick={returnFromPlay}>
              العودة إلى أنماط أخرى
            </button>
          </section>
        </main>
      )}
      {screen === 'tourney' && <TournamentScreen onExit={returnFromPlay} onCorrect={awardSpecialXp} />}
      {screen === 'custom' && (
        <CustomChallenge
          onExit={returnFromPlay}
          onPlay={(ids, name) => {
            setPlayOrigin('extraModes')
            startCustomRound(ids, name)
          }}
        />
      )}
      {screen === 'handoff' && versus && (
        <main className="handoff-screen screen-enter">
          <h1>انتهى دور {versus.names[0]}</h1>
          <p>سلّم الجوال لـ {versus.names[1]}</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setVersus({ ...versus, player: 2 })
              setIndex(0)
              setScore(0)
              setPoints(0)
              setStreak(0)
              setBestStreak(0)
              setAnswers([])
              setSelectedId(null)
              setRevealed(false)
              revealedRef.current = false
              setTimedOut(false)
              setHintOpen(false)
              hintOpenRef.current = false
              setTimeLeft(timerSecondsRef.current)
              setPortraitReady(config.mode === 'role')
              resetAnswerClock()
              setScreen('quiz')
            }}
          >
            ابدأ دور {versus.names[1]}
          </button>
        </main>
      )}
      {screen === 'versus' && versus?.first && (
        <VersusResults
          names={versus.names}
          first={versus.first}
          secondAnswers={answers}
          onRematch={() => setVersusSetupOpen(true)}
          onHome={exitToHome}
          onBack={returnFromPlay}
          backToModes={playOrigin === 'extraModes'}
        />
      )}
      {screen === 'quiz' && current && (
        <QuizScreen
          key={`${config.mode}-${index}-${current.official.id}`}
          config={config}
          question={current}
          index={index}
          total={questions.length}
          score={score}
          points={points}
          streak={streak}
          timeLeft={timeLeft}
          timerBonus={timerBonus}
          timerHaptic={timerHaptic}
          hintBonusPulse={hintBonusPulse}
          resumeBonusPulse={resumeBonusPulse}
          showCategoryBadge={!zoomChallenge && (config.category !== 'all' || showCategoryOnPortrait)}
          blurChallenge={blurChallenge}
          zoomChallenge={zoomChallenge}
          zoomDifficulty={zoomDifficulty}
          showNameField={zoomChallenge ? false : showNameField}
          showPositionField={zoomChallenge ? false : showPositionField}
          showGovernorateField={zoomChallenge ? false : showGovernorateField}
          quickInfo={quickInfo || calmTraining}
          calmTraining={calmTraining}
          blitzLeftMs={config.playKind === 'blitz' ? blitzLeftMs : null}
          blitzBonus={blitzBonus}
          blitzSecondPulse={blitzSecondPulse}
          backLabel={playOrigin === 'extraModes' ? 'رجوع' : 'خروج'}
          onRetryCalm={retryCalmQuestion}
          blurBonus={answers.at(-1)?.blurBonus ?? 0}
          onSubmitTyped={submitTypedAnswer}
          selectedId={selectedId}
          revealed={revealed}
          timedOut={timedOut}
          hintOpen={hintOpen}
          hintsLeft={hintsLeft}
          portraitReady={portraitReady}
          soundOn={soundOn}
          feedbackRef={feedbackRef}
          onToggleSound={toggleMute}
          lives={lives}
          fiftyUsed={fiftyUsed}
          eliminatedIds={eliminatedIds}
          customChallenger={customChallenger}
          onFifty={useFifty}
          onHint={openHint}
          onPortraitReady={() => setPortraitReady(true)}
          onSelect={(id) => {
            void unlockAudio()
            recordAnswer(id, false)
          }}
          onSkip={skipQuestion}
          onNext={goNext}
          onExit={requestExit}
        />
      )}
      {resumeBannerOpen && (
        <ResumeRoundBanner
          canResume={Boolean(pausedRound)}
          closeRequested={resumeBannerClosing}
          onResume={resumePausedRound}
          onExpire={clearPausedRound}
        />
      )}
      {screen === 'results' && (
        <ResultsScreen
          config={config}
          answers={answers}
          bestStreak={bestStreak}
          discovery={discovery}
          friendTarget={friendTarget}
          survivalBest={survivalBest}
          livesBest={livesBest}
          dailyStreak={dailyStreak}
          customChallenger={customChallenger}
          xp={xp}
          honorific={highestHonorific(unlockedBadges)}
          honorificProgress={nextHonorificProgress(unlockedBadges, personalDiscovery.seen)}
          points={points || roundPoints(answers, TIMER_SECONDS * 1000)}
          blitzBonus={blitzBonus}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onReplay={(next) => startRound(next, blurChallenge ? 'blur' : zoomChallenge ? 'zoom' : null)}
          onHome={exitToHome}
          onBack={returnFromPlay}
          backToModes={playOrigin === 'extraModes'}
          onChooseCategory={exitToCategories}
          onShare={shareResult}
          onCopy={copyResult}
          onShareX={shareResultOnX}
          onChallenge={shareChallenge}
        />
      )}
      {screen === 'home' && <SiteFooter />}
      {rulesOpen && <RulesModal onClose={() => setRulesOpen(false)} />}
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
      {badgesOpen && (
        <BadgesModal
          unlocked={unlockedBadges}
          discovered={personalDiscovery.seen}
          onClose={() => setBadgesOpen(false)}
        />
      )}
      {encyclopediaOpen && (
        <Encyclopedia
          onClose={() => {
            setEncyclopediaOpen(false)
            setFavoritesCount(loadFavorites().length)
          }}
        />
      )}
      {statsOpen && (
        <StatsModal
          stats={personalStats}
          xp={xp}
          discovered={personalDiscovery}
          onClose={() => setStatsOpen(false)}
        />
      )}
      {ranksOpen && <RankLadderModal xp={xp} onClose={() => setRanksOpen(false)} />}
      {leaderboardOpen && (
        <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />
      )}
      {versusSetupOpen && (
        <VersusSetupModal
          onClose={() => setVersusSetupOpen(false)}
          onStart={(names, length) => {
            saveVersusNames(names)
            setVersusSetupOpen(false)
            setVersus({ names, length, player: 1, first: null })
            void unlockAudio()
            startRound({
              ...config,
              currentOnly,
              playKind: 'versus',
              roundLength: length,
              dailyDate: null,
              friend: null,
              blitzSeconds: null,
            })
          }}
        />
      )}
      {incomingChallenge && screen === 'home' && (
        <FriendChallengeModal
          challenge={incomingChallenge}
          onClose={() => {
            setIncomingChallenge(null)
            clearChallengeParam()
          }}
          onStart={() => {
            const challenge = incomingChallenge
            setIncomingChallenge(null)
            clearChallengeParam()
            void unlockAudio()
            setPlayOrigin('home')
            startRound({
              ...config,
              mode: challenge.mode,
              rapidChallenge: challenge.rapidChallenge,
              playKind: 'friend',
              friend: challenge,
              dailyDate: null,
              category: 'all',
              excludedCategories: [],
              roundLength: challenge.total,
              currentOnly: false,
            })
          }}
        />
      )}
      {shareToast && <div className="share-toast">تم نسخ نتيجتك!</div>}
      {importToast && <div className="share-toast">{importToast}</div>}
      {challengeToast && <div className="share-toast">تم نسخ رابط التحدّي ✓</div>}
      {badgeToast && (
        <div className="badge-toast" role="status">
          <strong>وسام جديد</strong>
          <span>{badgeToast.honorific}</span>
        </div>
      )}
      {zoomSetupOpen && (
        <div className="mode-help-backdrop" onClick={() => setZoomSetupOpen(false)}>
          <article className="mode-help-sheet" role="dialog" aria-modal="true" aria-labelledby="zoom-setup-title" onClick={(event) => event.stopPropagation()}>
            <header className="mode-help-head">
              <h2 id="zoom-setup-title">مستوى تحدّي الزوم</h2>
              <button type="button" className="rules-close" onClick={() => setZoomSetupOpen(false)} aria-label="إغلاق">
                ✕
              </button>
            </header>
            <p className="settings-help">اختر صعوبة القصاصة قبل بدء الجولة.</p>
            <div className="zoom-levels">
              {([
                ['easy', 'سهل', 'تقريب 5 مرات وتباعد أوضح'],
                ['medium', 'متوسط', 'تقريب 5.5 مرات وخطوات أكثر'],
                ['hard', 'صعب', 'تقريب 6 مرات مع ضباب خفيف أو رمادي'],
              ] as const).map(([id, label, hint]) => (
                <button
                  key={id}
                  type="button"
                  className={zoomDifficulty === id ? 'active' : ''}
                  onClick={() => {
                    setZoomDifficulty(id)
                    setZoomSetupOpen(false)
                    startRound({
                      ...config,
                      mode: 'name',
                      currentOnly,
                      playKind: 'standard',
                      dailyDate: null,
                      friend: null,
                      blitzSeconds: null,
                    }, 'zoom')
                  }}
                >
                  <strong>{label}</strong>
                  <span>{hint}</span>
                </button>
              ))}
            </div>
          </article>
        </div>
      )}
      {settingsOpen && (
        <SettingsModal
          darkMode={darkMode}
          darkPalette={darkPalette}
          largeFont={largeFont}
          soundVolume={soundVolume}
          hapticsOn={hapticsOn}
          officialSort={officialSort}
          onToggleDark={() => {
            setDarkMode((prev) => {
              const next = !prev
              saveDarkMode(next)
              return next
            })
          }}
          onChangeDarkPalette={(palette) => {
            setDarkPalette(palette)
            saveDarkPalette(palette)
          }}
          onChangeFont={(large) => {
            setLargeFont(large)
            saveLargeFont(large)
          }}
          onChangeVolume={applyVolume}
          onToggleHaptics={() => {
            setHapticsOn((prev) => {
              const next = !prev
              saveHaptics(next)
              return next
            })
          }}
          confirmExit={confirmExit}
          onToggleConfirmExit={() => {
            setConfirmExit((prev) => {
              const next = !prev
              saveConfirmExit(next)
              return next
            })
          }}
          onChangeSort={(sort) => {
            setOfficialSort(sort)
            saveOfficialSort(sort)
          }}
          onClearMistakesRequest={() => setClearMistakesOpen(true)}
          onResetProgressRequest={() => setResetOpen(true)}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {clearMistakesOpen && (
        <ClearMistakesModal
          onClose={() => setClearMistakesOpen(false)}
          onConfirm={() => {
            setMistakes(clearMistakes())
            setMistakeCounts({})
            setClearMistakesOpen(false)
          }}
        />
      )}
      {exitConfirmOpen && (
        <ExitConfirmModal
          onStay={() => setExitConfirmOpen(false)}
          onLeave={leaveRound}
        />
      )}
      {promotion && (
        <PromotionModal
          rank={promotion}
          onClose={() => setPromotion(null)}
        />
      )}
      {resetOpen && (
        <ResetProgressModal
          onClose={() => setResetOpen(false)}
          onConfirm={() => {
            resetPlayProgress()
            resetExtraProgress()
            clearPausedRoundStore()
            setPausedRound(null)
            setResumeBannerOpen(false)
            setSeenStore(loadSeenStore())
            setBestScore(null)
            setMistakes([])
            setMistakeCounts({})
            setSurvivalBest(0)
            setLivesBest(0)
            setPromotion(null)
            setDailyStreak(0)
            setDailyResult(null)
            setPersonalStats(loadPersonalStats())
            setMastered([])
            setResetOpen(false)
          }}
        />
      )}
    </div>
  )
}

function SiteHeader({
  bestScore,
  darkMode,
  darkPalette,
  soundOn,
  onOpenSettings,
  onToggleDark,
  onChangeDarkPalette,
  onToggleSound,
}: {
  bestScore: BestScore | null
  darkMode: boolean
  darkPalette: DarkPalette
  soundOn: boolean
  onOpenSettings: () => void
  onToggleDark: () => void
  onChangeDarkPalette: (palette: DarkPalette) => void
  onToggleSound: () => void
}) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const holdTimer = useRef<number | null>(null)
  const heldRef = useRef(false)
  const themeRef = useRef<HTMLDivElement>(null)

  function clearHold() {
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
  }

  function startHold() {
    heldRef.current = false
    clearHold()
    holdTimer.current = window.setTimeout(() => {
      holdTimer.current = null
      heldRef.current = true
      setPaletteOpen(true)
    }, 420)
  }

  function endHold() {
    clearHold()
  }

  useEffect(() => () => clearHold(), [])

  useEffect(() => {
    if (!paletteOpen) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (themeRef.current?.contains(target)) return
      setPaletteOpen(false)
    }
    window.addEventListener('pointerdown', onPointer)
    return () => window.removeEventListener('pointerdown', onPointer)
  }, [paletteOpen])

  return (
    <header className="site-header-wrap">
      <div className="site-credit-bar">
        <a
          className="credit-pill"
          href="https://x.com/liuxnc"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="credit-name">عثمان الحمدان</span>
          <span className="credit-handle">
            <XLogo />
            @liuxnc
          </span>
        </a>
        <div className="header-quick">
          <button
            type="button"
            className="header-icon-btn"
            aria-pressed={soundOn}
            aria-label={soundOn ? 'كتم صوت العود' : 'تشغيل صوت العود'}
            onClick={onToggleSound}
          >
            {soundOn ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
          </button>
          <div className="header-theme" ref={themeRef}>
            <button
              type="button"
              className="header-icon-btn"
              aria-pressed={darkMode}
              aria-label={darkMode ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
              aria-haspopup="dialog"
              aria-expanded={paletteOpen}
              onPointerDown={startHold}
              onPointerUp={endHold}
              onPointerLeave={endHold}
              onPointerCancel={endHold}
              onClick={() => {
                if (heldRef.current) {
                  heldRef.current = false
                  return
                }
                onToggleDark()
              }}
              onContextMenu={(event) => {
                event.preventDefault()
                setPaletteOpen(true)
              }}
            >
              {darkMode ? <SunIcon /> : <MoonIcon />}
              <span className="header-theme-chevron" aria-hidden="true">▾</span>
            </button>
            {paletteOpen && (
              <div className="header-palette-pop" role="dialog" aria-label="لوحة الوضع الداكن">
                {DARK_PALETTE_OPTIONS.map((palette) => (
                  <button
                    key={palette.id}
                    type="button"
                    className={darkPalette === palette.id && darkMode ? 'active' : ''}
                    aria-pressed={darkPalette === palette.id && darkMode}
                    onClick={() => {
                      onChangeDarkPalette(palette.id)
                      setPaletteOpen(false)
                    }}
                  >
                    {palette.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="info-inline">
            <button type="button" className="settings-btn" onClick={onOpenSettings}>
              <SettingsIcon />
              الإعدادات
            </button>
            <InfoTip text="تفتح إعدادات المظهر والخط والصوت والاهتزاز وترتيب الموسوعة ومسح الأخطاء وإعادة التقدّم." />
          </span>
        </div>
      </div>
      <div className="site-header">
        <BrandLockup bestScore={bestScore} />
      </div>
    </header>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M14.3 3.2a8.8 8.8 0 1 0 6.5 14.7 7.2 7.2 0 0 1-6.5-14.7z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.1" fill="currentColor" />
      <path
        fill="currentColor"
        d="M11.1 2.4h1.8v2.6h-1.8zm0 16.6h1.8v2.6h-1.8zM2.4 11.1h2.6v1.8H2.4zm16.6 0h2.6v1.8h-2.6zM5.1 4.2l1.3-1.3 1.8 1.8-1.3 1.3zm10.7 10.7 1.3-1.3 1.8 1.8-1.3 1.3zM4.2 18.9l1.8-1.8 1.3 1.3-1.8 1.8zm10.7-10.7 1.8-1.8 1.3 1.3-1.8 1.8z"
      />
    </svg>
  )
}

function SpeakerOnIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4 9.2h3.1L12 5.4v13.2L7.1 14.8H4z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" d="M15.2 9.1a3.6 3.6 0 0 1 0 5.8M17.6 7a6.2 6.2 0 0 1 0 10" />
    </svg>
  )
}

function SpeakerOffIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4 9.2h3.1L12 5.4v13.2L7.1 14.8H4z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" d="m15.2 9.2 5 5.6m0-5.6-5 5.6" />
    </svg>
  )
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-card">
        <div className="site-footer-brand">
          <span className="site-footer-shield" aria-hidden="true">
            <img src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          </span>
          <div className="site-footer-brand-copy">
            <strong>وجوه الدولة</strong>
            <span dir="ltr">FACES OF THE STATE</span>
          </div>
        </div>
        <div className="site-footer-actions">
          <ShareGameButton />
          <SuggestUpdate />
        </div>
      </div>
      <p className="site-footer-note">
        لعبة تفاعلية مستقلة للتعريف بالشخصيات العامة — ليست موقعاً حكومياً رسمياً
      </p>
    </footer>
  )
}

function BrandLockup({ bestScore }: { bestScore: BestScore | null }) {
  const bestLabel = bestScore
    ? `أفضل نتيجة: ${bestScore.score}/${bestScore.total} · ${bestScore.accuracy}٪`
    : 'أفضل نتيجة: —'

  return (
    <div className="header-lockup">
      <div className="header-lockup-body">
        <div className="header-lockup-copy">
          <div className="header-lockup-republic">
            <SyrianFlag />
            <div className="header-republic-names">
              <span className="header-republic-ar">الجمهورية العربية السورية</span>
              <span className="header-republic-en" dir="ltr">Syrian Arab Republic</span>
            </div>
          </div>
          <p className="header-lockup-title">وجوه الدولة</p>
          <p className="header-lockup-faces" dir="ltr">
            FACES OF THE STATE
          </p>
        </div>
        <div className="header-lockup-shield" aria-hidden="true">
          <img
            className="header-lockup-eagle"
            src="/Syrian_logo_icon_gold.svg"
            alt=""
            width={223}
            height={170}
          />
        </div>
      </div>
      <div className="header-lockup-stats">
        <span>{officials.length} شخصية موثّقة</span>
        <span className="header-stat-sep" aria-hidden="true">
          ✦
        </span>
        <span>{bestLabel}</span>
      </div>
    </div>
  )
}

function SyrianFlag() {
  return (
    <svg className="header-lockup-flag" viewBox="0 0 90 60" aria-hidden="true">
      <rect width="90" height="20" fill="#007A3D" />
      <rect y="20" width="90" height="20" fill="#FFFFFF" />
      <rect y="40" width="90" height="20" fill="#000000" />
      <polygon fill="#CE1126" points="27,24.2 28.35,28.15 32.5,28.15 29.15,30.55 30.45,34.5 27,32.1 23.55,34.5 24.85,30.55 21.5,28.15 25.65,28.15" />
      <polygon fill="#CE1126" points="45,24.2 46.35,28.15 50.5,28.15 47.15,30.55 48.45,34.5 45,32.1 41.55,34.5 42.85,30.55 39.5,28.15 43.65,28.15" />
      <polygon fill="#CE1126" points="63,24.2 64.35,28.15 68.5,28.15 65.15,30.55 66.45,34.5 63,32.1 59.55,34.5 60.85,30.55 57.5,28.15 61.65,28.15" />
    </svg>
  )
}

function XLogo() {
  return (
    <svg className="x-logo" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  )
}

function HomeScreen({
  config,
  roundSize,
  discovery,
  personalDiscovery,
  onOpenRules,
  onOpenSearch,
  onOpenBadges,
  onOpenStats,
  onOpenRanks,
  badgeCount,
  largeFont,
  onChangeFont,
  onOpenStructure,
  onStartWhoAmI,
  onStartOrder,
  onStartBigScreen,
  pausedRoundReady,
  onResumePaused,
  calmTraining,
  onToggleCalm,
  otherModesOpen,
  onOtherModesOpenChange,
  officialSort,
  seenIds,
  mistakeCounts,
  onStartBlitz,
  onStartRapid,
  onOpenLeaderboard,
  onOpenVersus,
  onOpenEncyclopedia,
  onStartTrueFalse,
  onStartZoom,
  onStartBlur,
  favoritesCount,
  onStartBody,
  onStartFavorites,
  mastered,
  showNameField,
  showPositionField,
  showGovernorateField,
  onToggleShowName,
  onToggleShowPosition,
  onToggleShowGovernorate,
  bwPortraits,
  onToggleBw,
  xp,
  dailyStreak,
  livesBest,
  incomingCustom,
  onStartCustom,
  onPlayIncomingCustom,
  onStartOdd,
  onStartMap,
  onStartStatus,
  onStartTourney,
  onStartLives,
  autoAdvance,
  currentOnly,
  quickInfo,
  mistakesCount,
  survivalBest,
  dailyResult,
  onToggleAutoAdvance,
  onToggleCurrentOnly,
  onToggleQuickInfo,
  onStartDaily,
  onViewDaily,
  onStartSurvival,
  onStartMistakes,
  showCategoryOnPortrait,
  onToggleCategoryBadge,
  onChange,
  onResetProgress,
  focusCategories,
  onCategoriesFocused,
  onStart,
  onStartType,
  onStartFriend,
}: {
  config: GameConfig
  roundSize: number
  discovery: { seen: number; total: number }
  personalDiscovery: { seen: number; total: number }
  onOpenRules: () => void
  onOpenSearch: () => void
  onOpenBadges: () => void
  onOpenStats: () => void
  badgeCount: number
  largeFont: boolean
  onChangeFont: (large: boolean) => void
  onOpenStructure: () => void
  onStartWhoAmI: () => void
  onStartOrder: () => void
  onStartBigScreen: () => void
  pausedRoundReady: boolean
  onResumePaused: () => void
  calmTraining: boolean
  onToggleCalm: () => void
  onStartBlitz: () => void
  onStartRapid: () => void
  onOpenLeaderboard: () => void
  onOpenVersus: () => void
  onOpenEncyclopedia: () => void
  onStartTrueFalse: () => void
  onStartZoom: () => void
  onStartBlur: () => void
  favoritesCount: number
  onStartBody: () => void
  onStartFavorites: () => void
  mastered: string[]
  showNameField: boolean
  showPositionField: boolean
  showGovernorateField: boolean
  onToggleShowName: () => void
  onToggleShowPosition: () => void
  onToggleShowGovernorate: () => void
  bwPortraits: boolean
  onToggleBw: () => void
  xp: number
  dailyStreak: number
  livesBest: number
  incomingCustom: { ids: string[]; name: string } | null
  onStartCustom: () => void
  onPlayIncomingCustom: () => void
  onStartOdd: () => void
  onStartMap: () => void
  onStartStatus: () => void
  onStartTourney: () => void
  onStartLives: () => void
  autoAdvance: boolean
  currentOnly: boolean
  quickInfo: boolean
  mistakesCount: number
  survivalBest: number
  dailyResult: DailyResult | null
  onToggleAutoAdvance: () => void
  onToggleCurrentOnly: () => void
  onToggleQuickInfo: () => void
  onStartDaily: () => void
  onViewDaily: () => void
  onStartSurvival: () => void
  onStartMistakes: () => void
  showCategoryOnPortrait: boolean
  onToggleCategoryBadge: () => void
  onChange: (config: GameConfig) => void
  onResetProgress: () => void
  focusCategories: boolean
  onCategoriesFocused: () => void
  onStart: () => void
  otherModesOpen: boolean
  onOtherModesOpenChange: (open: boolean) => void
  officialSort: OfficialSort
  seenIds: string[]
  mistakeCounts: Record<string, number>
  onStartType: () => void
  onStartFriend: () => void
  onOpenRanks: () => void
}) {
  const enabledCount = PLAYABLE_CATEGORIES.length - config.excludedCategories.length
  const customCount = config.customCategories?.length ?? 0
  const poolSize = customCount >= 2
    ? officialsForConfig({ ...config, currentOnly }).length
    : categoryCount(config.category, config.excludedCategories, currentOnly)
  const currentOnlyNote = currentOnlyFallsBack(
    config.category,
    config.category === 'all' ? config.excludedCategories : [],
    currentOnly,
  )
  const [optionsOpen, setOptionsOpen] = useState(homeUiMemory.optionsOpen)
  const [setupOpen, setSetupOpen] = useState(homeUiMemory.setupOpen || customCount >= 2)
  const [moreOpen, setMoreOpen] = useState(homeUiMemory.moreOpen)
  const lengthOptions = roundLengthOptions(poolSize, customCount >= 2 ? 'all' : config.category)
  const [multiPick, setMultiPick] = useState(customCount >= 2)
  const rank = rankForXp(xp)
  const lengthColumns = lengthOptions.length > 3 ? 3 : Math.max(lengthOptions.length, 1)
  const [modesOpen, setModesOpen] = useState(otherModesOpen)
  const [modesClosing, setModesClosing] = useState(false)
  const [modesReady, setModesReady] = useState(otherModesOpen)
  const modesCloseTimer = useRef<number | null>(null)
  const [rosterCategory, setRosterCategory] = useState<CategoryId | 'all' | null>(homeUiMemory.rosterCategory)

  useEffect(() => {
    homeUiMemory.optionsOpen = optionsOpen
    homeUiMemory.setupOpen = setupOpen
    homeUiMemory.moreOpen = moreOpen
    homeUiMemory.rosterCategory = rosterCategory
  }, [optionsOpen, setupOpen, moreOpen, rosterCategory])
  const [rosterClosing, setRosterClosing] = useState(false)
  const rosterClosingRef = useRef(false)
  const rosterCloseTimer = useRef<number | null>(null)
  const rosterOfficials = rosterCategory
    ? sortOfficialsForDisplay(
        officialsInPlay(rosterCategory, rosterCategory === 'all' ? config.excludedCategories : []),
        officialSort,
        seenIds,
        mistakeCounts,
      )
    : []

  useEffect(() => {
    return () => {
      if (rosterCloseTimer.current) window.clearTimeout(rosterCloseTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!focusCategories) return
    setSetupOpen(true)
    const panel = document.getElementById('category-panel')
    panel?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    const heading = panel?.querySelector('h2')
    heading?.focus()
    onCategoriesFocused()
  }, [focusCategories, onCategoriesFocused])

  useEffect(() => {
    setModesOpen(otherModesOpen)
    if (otherModesOpen) {
      setModesClosing(false)
      setModesReady(true)
    }
  }, [otherModesOpen])

  useEffect(() => {
    if (modesReady) return
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setModesReady(true), { timeout: 400 })
      return () => win.cancelIdleCallback?.(id)
    }
    const id = window.setTimeout(() => setModesReady(true), 120)
    return () => window.clearTimeout(id)
  }, [modesReady])

  useEffect(() => {
    return () => {
      if (modesCloseTimer.current) window.clearTimeout(modesCloseTimer.current)
    }
  }, [])

  function closeModesPanel() {
    if (!modesOpen || modesClosing) return
    if (prefersReducedMotion()) {
      setModesOpen(false)
      setModesClosing(false)
      onOtherModesOpenChange(false)
      return
    }
    setModesClosing(true)
    modesCloseTimer.current = window.setTimeout(() => {
      modesCloseTimer.current = null
      setModesOpen(false)
      setModesClosing(false)
      onOtherModesOpenChange(false)
    }, 200)
  }

  function toggleModesPanel() {
    if (modesOpen) closeModesPanel()
    else {
      setModesReady(true)
      setModesClosing(false)
      setModesOpen(true)
      onOtherModesOpenChange(true)
    }
  }

  function clearRosterCloseTimer() {
    if (rosterCloseTimer.current) {
      window.clearTimeout(rosterCloseTimer.current)
      rosterCloseTimer.current = null
    }
  }

  function closeRoster() {
    if (!rosterCategory || rosterClosingRef.current) return
    if (prefersReducedMotion()) {
      clearRosterCloseTimer()
      rosterClosingRef.current = false
      setRosterClosing(false)
      setRosterCategory(null)
      return
    }
    rosterClosingRef.current = true
    setRosterClosing(true)
    clearRosterCloseTimer()
    rosterCloseTimer.current = window.setTimeout(() => {
      setRosterCategory(null)
      rosterClosingRef.current = false
      setRosterClosing(false)
      rosterCloseTimer.current = null
    }, PANEL_EXIT_MS)
  }

  function toggleRoster(category: CategoryId | 'all') {
    clearRosterCloseTimer()
    if (rosterCategory === category && !rosterClosingRef.current) {
      closeRoster()
      return
    }
    rosterClosingRef.current = false
    setRosterClosing(false)
    setRosterCategory(category)
  }

  function toggleExcluded(category: CategoryId) {
    const excluded = config.excludedCategories.includes(category)
    if (!excluded && enabledCount <= 1) return
    const next = excluded
      ? config.excludedCategories.filter((item) => item !== category)
      : [...config.excludedCategories, category]
    onChange({ ...config, excludedCategories: next })
  }

  const discoveryPercent = personalDiscovery.total
    ? Math.round((personalDiscovery.seen / personalDiscovery.total) * 100)
    : 0

  return (
    <main className="home screen-enter">
      <div className="info-host">
      <button type="button" className="rank-strip" aria-label="سُلّم الرتب العسكرية" onClick={onOpenRanks}>
        <RankInsignia rankId={rank.id} size={138} title={rank.title} />
        <div className="rank-strip-main">
          <div className="rank-strip-copy">
            <strong>{rank.title}</strong>
            <span>{rank.tier}</span>
          </div>
          <span className="rank-strip-xp">{rankProgressLabel(rank)}</span>
          <span className="rank-strip-note">25 إجابة صحيحة لكل رتبة</span>
          <div className="rank-strip-track" aria-hidden="true">
            <span style={{ width: `${Math.round(rank.progress * 100)}%` }} />
          </div>
        </div>
      </button>
      <InfoTip text="الرتبة تعتمد على مجموع الإجابات الصحيحة. كل رتبة تحتاج 25 إجابة صحيحة، من رقيب عند 0 حتى فريق عند 325." />
      </div>
      {incomingCustom && (
        <button type="button" className="custom-incoming" onClick={onPlayIncomingCustom}>
          تحدّي {incomingCustom.name} · {incomingCustom.ids.length} شخصيات
        </button>
      )}

      {pausedRoundReady && (
        <button type="button" className="custom-incoming" onClick={onResumePaused}>
          كمّل جولتك
        </button>
      )}

      <section className="discovery-progress" aria-label="شريط التقدّم الشخصي">
        <div className="discovery-progress-copy">
          <strong>
            اكتشفت {personalDiscovery.seen} من {personalDiscovery.total} شخصية
          </strong>
          <span className="info-inline">{discoveryPercent}%<InfoTip text="يحسب الشخصيات الفريدة التي ظهرت لك وما زالت في القائمة الحالية، من أصل 138 شخصية موثّقة." /></span>
        </div>
        <div className="discovery-progress-track" aria-hidden="true">
          <span style={{ width: `${discoveryPercent}%` }} />
        </div>
      </section>

      <section className="panel panel-modes">
        <h2 className="info-inline">أنماط اللعب<InfoTip text="خمّن من الصورة: تختار الاسم من أربع صور. من صاحب المنصب؟ تختار صاحب المنصب المعروض. أنماط أخرى تفتح الأوضاع الخاصة." /></h2>
        <div className="mode-grid core-modes">
          <ModeCard
            active={config.mode === 'name'}
            title="خمّن من الصورة"
            text="اختر الاسم من الصورة."
            icon={<PortraitModeIcon />}
            helpId="name"
            onClick={() => {
              if (modesOpen) closeModesPanel()
              onChange({ ...config, mode: 'name' })
            }}
          />
          <ModeCard
            active={config.mode === 'role'}
            title="من صاحب المنصب؟"
            text="حدّد صاحب المنصب."
            icon={<RoleModeIcon />}
            helpId="role"
            roleStyle
            onClick={() => {
              if (modesOpen) closeModesPanel()
              onChange({ ...config, mode: 'role' })
            }}
          />
          <div className="other-modes-wrap">
            <button
              type="button"
              className={`other-modes-toggle ${modesOpen || config.mode === 'type' ? 'is-open' : ''}`}
              aria-expanded={modesOpen}
              onClick={toggleModesPanel}
            >
              <span className="mode-card-icon" aria-hidden="true">
                <OtherModesIcon />
              </span>
              <strong>أنماط أخرى</strong>
              <span>الأوضاع الخاصة</span>
            </button>
            <ModeHelpButton id="other" />
          </div>
        </div>
        <hr className="play-options-divider play-modes-divider" />
        <div className={`play-options ${optionsOpen ? 'is-open' : ''}`}>
        <div className="play-options-toggle-row">
        <button
          type="button"
          className="play-options-toggle"
          aria-expanded={optionsOpen}
          onClick={() => setOptionsOpen((prev) => !prev)}
        >
          <span>خيارات اللعب</span>
          <span className="play-options-arrow" aria-hidden="true">{optionsOpen ? '▴' : '▾'}</span>
        </button>
        <InfoTip text="خيارات الجولة: التدريب الهادئ يلغي العدّاد ولا يحتسب الأخطاء. الانتقال التلقائي ينقلك بعد الإجابة. الحاليون فقط يعرض من يشغل المنصب حالياً. إظهار الفئة واللمحة السريعة وحقول البطاقة والأبيض والأسود تغيّر شكل السؤال فقط." />
        </div>
        {!optionsOpen && (
          <div className="play-options-summary">
            {showCategoryOnPortrait && <span>فئة المسؤول</span>}
            {autoAdvance && <span>انتقال تلقائي</span>}
            {currentOnly && <span>الحاليون فقط</span>}
            {quickInfo && <span>لمحة سريعة</span>}
            {calmTraining && <span>تدريب هادئ</span>}
            {showNameField && <span>الاسم ظاهر</span>}
            {showPositionField && <span>المنصب ظاهر</span>}
            {showGovernorateField && <span>المحافظة ظاهرة</span>}
            {bwPortraits && <span>أبيض وأسود</span>}
            {!showCategoryOnPortrait && !autoAdvance && !currentOnly && !calmTraining && !bwPortraits && (
              <span>خيارات الجولة الافتراضية</span>
            )}
          </div>
        )}
        {optionsOpen && (
          <div className="play-options-body">
            <section className="play-options-group">
              <h3>أسلوب اللعب والتدريب</h3>
              <OptionToggle
                id="calm-training-label"
                label="وضع التدريب الهادئ"
                hint="يلغي العدّاد ولا يحتسب الأخطاء لتتدرّب بهدوء."
                on={calmTraining}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleCalm}
              />
              <OptionToggle
                id="auto-advance-label"
                label="الانتقال التلقائي"
                hint="ينقلك تلقائياً للسؤال التالي بعد الإجابة بدون ضغط."
                on={autoAdvance}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleAutoAdvance}
              />
              <OptionToggle
                id="current-only-label"
                label="المناصب الحالية فقط"
                hint="يعرض المسؤولين الذين يشغلون مناصبهم حالياً فقط."
                on={currentOnly}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleCurrentOnly}
              />
              <OptionToggle
                id="category-reveal-label"
                label="إظهار فئة المسؤول"
                hint="يعرض اسم الفئة (مثل الوزراء أو المحافظون) فوق الصورة."
                on={showCategoryOnPortrait}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleCategoryBadge}
              />
              <OptionToggle
                id="quick-info-label"
                label="اللمحة السريعة"
                hint="يعرض سطراً تعريفياً موجزاً عن المسؤول بعد كل إجابة."
                on={quickInfo}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleQuickInfo}
              />
              {currentOnlyNote && (
                <p className="play-options-note">هذه الفئة فيها أقل من 4 مسؤولين حاليين، لذلك تظهر المناصب السابقة أيضاً.</p>
              )}
            </section>
            <hr className="play-options-divider" />
            <section className="play-options-group">
              <h3>حقول البطاقة والتعلّم</h3>
              <OptionToggle
                id="show-name-label"
                label="إظهار الاسم"
                hint="يعرض اسم المسؤول تحت الصورة أثناء السؤال."
                on={showNameField}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleShowName}
              />
              <OptionToggle
                id="show-position-label"
                label="إظهار المنصب"
                hint="يعرض المنصب تحت الصورة كمساعدة أو للمراجعة."
                on={showPositionField}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleShowPosition}
              />
              <OptionToggle
                id="show-governorate-label"
                label="إظهار المحافظة"
                hint="يعرض المحافظة تحت الصورة للمسؤولين المرتبطين بمحافظة."
                on={showGovernorateField}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleShowGovernorate}
              />
              <p className="play-options-note">تشغيل الثلاثة معاً يفعّل وضع التعلّم والحفظ</p>
            </section>
            <hr className="play-options-divider" />
            <section className="play-options-group">
              <h3>تحدّيات الصورة البصرية</h3>
              <OptionToggle
                id="bw-portraits-label"
                label="الأبيض والأسود الكلاسيكي"
                hint="يعرض صور المسؤولين بالأبيض والأسود لزيادة الصعوبة."
                on={bwPortraits}
                onLabel="مفعّل"
                offLabel="متوقف"
                onToggle={onToggleBw}
              />
            </section>
          </div>
        )}
        </div>
      </section>

      {(modesReady || modesOpen || modesClosing || otherModesOpen) && (
      <section
        className={`special-modes ${modesOpen && !modesClosing ? 'is-open' : ''} ${modesClosing ? 'is-closing' : ''} ${!modesOpen && !modesClosing ? 'is-parked' : ''}`}
        id="other-modes-panel"
        hidden={!modesOpen && !modesClosing}
      >
        <div className="special-modes-head">
          <h2>أنماط أخرى</h2>
          <button type="button" className="text-btn" onClick={toggleModesPanel}>
            العودة للرئيسية
          </button>
        </div>
        <div className="special-modes-groups">
          <section className="special-modes-group">
            <h3>التحدّي اليومي</h3>
            <article className={`special-card ${dailyResult ? 'is-done' : ''}`}>
              <ModeHelpButton id="daily" />
              <span className="special-card-icon" aria-hidden="true">◉</span>
              <strong>تحدّي اليوم</strong>
              <span>
                {dailyResult
                  ? `مكتمل اليوم ✓ · ${dailyResult.score}/${dailyResult.total}`
                  : `5 شخصيات ثابتة كل يوم · ${formatDailyDate(todayKey())}`}
                {dailyStreak > 0 ? ` · ${dailyStreak} يوم` : ''}
              </span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartDaily}>
                  {dailyResult ? 'إعادة للمتعة' : 'ابدأ'}
                </button>
                {dailyResult && (
                  <button type="button" className="special-quiet" onClick={onViewDaily}>
                    عرض النتيجة
                  </button>
                )}
              </div>
            </article>
          </section>
          <hr className="play-options-divider" />
          <section className="special-modes-group">
            <h3>تحدّيات السرعة والبقاء</h3>
            <article className="special-card">
              <ModeHelpButton id="rapid" />
              <span className="special-card-icon" aria-hidden="true">⚡</span>
              <strong>التحدّي السريع</strong>
              <span>3 ثوانٍ لكل سؤال، بلا تلميحات.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartRapid}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="blitz" />
              <span className="special-card-icon" aria-hidden="true">◷</span>
              <strong>سباق الزمن</strong>
              <span>60 ثانية، وكل إجابة صحيحة تضيف ثانية.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartBlitz}>ابدأ</button>
                <button type="button" className="special-quiet" onClick={onOpenLeaderboard}>
                  الأفضل
                </button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="survival" />
              <span className="special-card-icon" aria-hidden="true">♡</span>
              <strong>حياة واحدة</strong>
              <span>أول خطأ أو انتهاء وقت ينهي الجولة.</span>
              <em>سلسلة: {survivalBest}</em>
              <div className="special-card-actions">
                <button type="button" onClick={onStartSurvival}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="lives" />
              <span className="special-card-icon" aria-hidden="true">Ⅲ</span>
              <strong>3 أرواح</strong>
              <span>كل خطأ يخصم روحاً حتى تنفد الثلاث.</span>
              <em>سلسلة: {livesBest}</em>
              <div className="special-card-actions">
                <button type="button" onClick={onStartLives}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="truefalse" />
              <span className="special-card-icon" aria-hidden="true">✓</span>
              <strong>صح أم خطأ</strong>
              <span>هل الاسم والمنصب صحيحان أم لا؟</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartTrueFalse}>ابدأ</button>
              </div>
            </article>
          </section>
          <hr className="play-options-divider" />
          <section className="special-modes-group">
            <h3>تحدّيات الصورة</h3>
            <article className="special-card">
              <ModeHelpButton id="zoom" />
              <span className="special-card-icon" aria-hidden="true">⊕</span>
              <strong>تحدّي الزوم</strong>
              <span>قصاصة ضيقة تتباعد على خطوات، مع مستويات صعوبة.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartZoom}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="blur" />
              <span className="special-card-icon" aria-hidden="true">◌</span>
              <strong>الصورة الضبابية</strong>
              <span>ضباب أقوى يخف على خطوات أبطأ.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartBlur}>ابدأ</button>
              </div>
            </article>
          </section>
          <hr className="play-options-divider" />
          <section className="special-modes-group">
            <h3>تحدّيات الدقّة والخبرة</h3>
            <article className="special-card">
              <ModeHelpButton id="type" />
              <span className="special-card-icon" aria-hidden="true">✎</span>
              <strong>كتابة الاسم</strong>
              <span>اكتب الاسم خلال 12 ثانية للخبراء.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartType}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="odd" />
              <span className="special-card-icon" aria-hidden="true">◇</span>
              <strong>تحدّي الدخيل</strong>
              <span>اختر الصورة الخارجة عن الفئة.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartOdd}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="status" />
              <span className="special-card-icon" aria-hidden="true">⇄</span>
              <strong>حالي أم سابق؟</strong>
              <span>ميّز المنصب الحالي من السابق.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartStatus}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="customRound" />
              <span className="special-card-icon" aria-hidden="true">☰</span>
              <strong>جولة مخصّصة</strong>
              <span>اختر فئتين أو أكثر في جولة واحدة.</span>
              <div className="special-card-actions">
                <button
                  type="button"
                  onClick={() => {
                    setMultiPick(true)
                    setSetupOpen(true)
                    closeModesPanel()
                    window.setTimeout(() => {
                      document.getElementById('category-panel')?.scrollIntoView({
                        behavior: 'auto',
                        block: 'start',
                      })
                    }, 40)
                  }}
                >
                  اختر الفئات
                </button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="body" />
              <span className="special-card-icon" aria-hidden="true">▣</span>
              <strong>أي جهة يتبع؟</strong>
              <span>خمّن الوزارة أو المحافظة أو الجهة التابعة للشخصية.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartBody}>ابدأ</button>
              </div>
            </article>
            <article className={`special-card ${favoritesCount === 0 ? 'is-idle' : ''}`}>
              <ModeHelpButton id="favorites" />
              <span className="special-card-icon" aria-hidden="true">★</span>
              <strong>مراجعة المفضلة</strong>
              <span>اختبر نفسك فقط بالشخصيات المحفوظة في المفضلة.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartFavorites}>
                  {favoritesCount === 0 ? 'افتح' : 'ابدأ'}
                </button>
              </div>
            </article>
            <article className={`special-card ${mistakesCount === 0 ? 'is-idle' : ''}`}>
              <ModeHelpButton id="mistakes" />
              <span className="special-card-icon" aria-hidden="true">↺</span>
              <strong>مراجعة أغلاطك</strong>
              <span>
                {mistakesCount === 0
                  ? 'لا أغلاط للمراجعة حالياً.'
                  : `${mistakesCount} شخصيات أخطأت فيها، وتبقى حتى تجيبها صحيحة.`}
              </span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartMistakes} disabled={mistakesCount === 0}>
                  {mistakesCount === 0 ? 'لا أخطاء' : 'راجع'}
                </button>
              </div>
            </article>
          </section>
          <hr className="play-options-divider" />
          <section className="special-modes-group">
            <h3>الخريطة</h3>
            <article className="special-card">
              <ModeHelpButton id="structure" />
              <span className="special-card-icon" aria-hidden="true">☰</span>
              <strong>الهيكل الحكومي</strong>
              <span>شجرة تعليمية حسب الفئة من القائمة الموثّقة.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onOpenStructure}>افتح</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="whoami" />
              <span className="special-card-icon" aria-hidden="true">؟</span>
              <strong>من أنا؟</strong>
              <span>تلميحات متدرجة، والإجابة المبكرة تمنح نقاطاً أكثر.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartWhoAmI}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="order" />
              <span className="special-card-icon" aria-hidden="true">↕</span>
              <strong>رتّبهم حسب المنصب</strong>
              <span>رتّب من 2 إلى 6 شخصيات حسب مستوى المنصب.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartOrder}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="map" />
              <span className="special-card-icon" aria-hidden="true">⌖</span>
              <strong>خمّن المحافظة</strong>
              <span>اختر محافظة المحافظ الظاهر.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartMap}>ابدأ</button>
              </div>
            </article>
          </section>
          <hr className="play-options-divider" />
          <section className="special-modes-group">
            <h3>اللعب الجماعي وتحدّي الأصدقاء</h3>
            <article className="special-card">
              <ModeHelpButton id="friend" />
              <span className="special-card-icon" aria-hidden="true">↗</span>
              <strong>تحدّي صديق</strong>
              <span>العب جولة ثم شارك رابط التحدّي.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartFriend}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="custom" />
              <span className="special-card-icon" aria-hidden="true">✚</span>
              <strong>تحدّي من اختيارك</strong>
              <span>اختر الشخصيات وشارك الرابط.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartCustom}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="versus" />
              <span className="special-card-icon" aria-hidden="true">⚔</span>
              <strong>مواجهة 1 ضد 1</strong>
              <span>لاعبان يتناوبان على الجوال نفسه.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onOpenVersus}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="bigscreen" />
              <span className="special-card-icon" aria-hidden="true">♛</span>
              <strong>وضع الشاشة الكبيرة</strong>
              <span>أسئلة كبيرة للتجمّعات، مع كشف الإجابة ولوحة فرق.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartBigScreen}>ابدأ</button>
              </div>
            </article>
            <article className="special-card">
              <ModeHelpButton id="tourney" />
              <span className="special-card-icon" aria-hidden="true">♛</span>
              <strong>بطولة الشلّة</strong>
              <span>من 2 إلى 8 لاعبين حتى يظهر البطل.</span>
              <div className="special-card-actions">
                <button type="button" onClick={onStartTourney}>ابدأ</button>
              </div>
            </article>
          </section>
        </div>
      </section>
      )}

      <section className={`home-setup ${setupOpen ? 'is-open' : ''}`} id="category-panel">
        <div className="play-options-toggle-row">
        <button
          type="button"
          className="home-setup-toggle"
          aria-expanded={setupOpen}
          onClick={() => setSetupOpen((prev) => !prev)}
        >
          <span>
            <strong>تجهيز الجولة</strong>
            <em>
              {multiPick
                ? customCount >= 2
                  ? `${customCount} فئات`
                  : 'اختر فئتين أو أكثر'
                : CATEGORY_PILL_LABELS[config.category]}
              {' · '}
              {questionCountPhrase(roundSize)}
            </em>
          </span>
          <span className="play-options-arrow" aria-hidden="true">{setupOpen ? '▴' : '▾'}</span>
        </button>
        <InfoTip text="تختار فئة واحدة أو جولة مخصّصة من فئتين فأكثر، وعدد الأسئلة من الخيارات المتاحة لتلك الفئة. الجولة العادية 7 ثوانٍ لكل سؤال." />
        </div>
        {setupOpen && (
        <div className="home-setup-body">
        <h2 tabIndex={-1}>الفئة</h2>
        <div className="pills" role="group" aria-label="تصفية الفئة">
          {CATEGORY_ORDER.map((category) => {
            const count = categoryCount(
              category,
              category === 'all' ? config.excludedCategories : [],
              currentOnly,
            )
            const open = rosterCategory === category
            return (
              <div
                key={category}
                className={`pill category-pill-control ${config.category === category ? 'active' : ''} ${open ? 'roster-open' : ''}`}
              >
                <button
                  type="button"
                  className="pill-select"
                  aria-pressed={config.category === category}
                  onClick={() => onChange({ ...config, category })}
                >
                  {CATEGORY_PILL_LABELS[category]} ({count})
                  {category !== 'all' && mastered.includes(category) ? ' 👑' : ''}
                </button>
                <button
                  type="button"
                  className="pill-toggle"
                  aria-expanded={open}
                  aria-controls="category-roster"
                  aria-label={`عرض أسماء ${CATEGORY_PILL_LABELS[category]}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    toggleRoster(category)
                  }}
                >
                  <span aria-hidden="true">▾</span>
                </button>
              </div>
            )
          })}
        </div>
        {rosterCategory && (
          <div className={`roster-panel ${rosterClosing ? 'is-closing' : ''}`} id="category-roster">
            <div className="roster-head">
              <h3>
                {CATEGORY_PILL_LABELS[rosterCategory]} · {rosterOfficials.length}
              </h3>
              <button type="button" className="ghost-btn" onClick={closeRoster}>
                إغلاق
              </button>
            </div>
            <ol className="roster-list">
              {rosterOfficials.map((official, index) => (
                <li key={official.id}>
                  <span className="roster-index">{index + 1}</span>
                  <span className="roster-copy">
                    <strong>{displayName(official)}</strong>
                    <span>{official.title}</span>
                  </span>
                  {official.isFormer && <span className="roster-former">سابق</span>}
                </li>
              ))}
            </ol>
          </div>
        )}
        <button
          type="button"
          className={`pill multi-toggle ${multiPick ? 'active' : ''}`}
          aria-pressed={multiPick}
          onClick={() => {
            const next = !multiPick
            setMultiPick(next)
            if (!next) onChange({ ...config, customCategories: [] })
          }}
        >
          جولة مخصّصة بأكثر من فئة
        </button>
        {multiPick && (
          <div className="exclude-box">
            <p>اختر فئتين أو أكثر ثم ابدأ الجولة</p>
            <div className="pills">
              {PLAYABLE_CATEGORIES.map((category) => {
                const selected = (config.customCategories ?? []).includes(category)
                return (
                  <button
                    key={category}
                    type="button"
                    className={`pill ${selected ? 'active' : ''}`}
                    aria-pressed={selected}
                    onClick={() => {
                      const current = config.customCategories ?? []
                      const next = selected
                        ? current.filter((item) => item !== category)
                        : [...current, category]
                      onChange({ ...config, category: 'all', customCategories: next })
                    }}
                  >
                    {CATEGORY_PILL_LABELS[category]}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        {config.category === 'all' && !multiPick && (
          <div className="exclude-box">
            <p>استبعاد فئات من الجولة العشوائية</p>
            <div className="pills">
              {PLAYABLE_CATEGORIES.map((category) => {
                const excluded = config.excludedCategories.includes(category)
                return (
                  <button
                    key={category}
                    type="button"
                    className={`pill exclude-chip ${excluded ? 'excluded' : 'active'}`}
                    aria-pressed={!excluded}
                    onClick={() => toggleExcluded(category)}
                  >
                    {excluded ? 'مستبعدة · ' : ''}
                    {CATEGORY_PILL_LABELS[category]}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        <h2>عدد الأسئلة</h2>
        <div
          className="segmented"
          style={{ gridTemplateColumns: `repeat(${lengthColumns}, 1fr)` }}
        >
          {lengthOptions.map((length) => (
            <button
              key={length}
              type="button"
              className={config.roundLength === length ? 'active' : ''}
              onClick={() => onChange({ ...config, roundLength: length })}
            >
              {length} سؤال
            </button>
          ))}
        </div>
        <p className="hint-line">
          الجولة الحالية: {questionCountPhrase(roundSize)}
          {' · '}
          التلميحات المتاحة: {config.rapidChallenge ? 'بدون تلميحات' : hintsForRound(roundSize)}
        </p>
        {discovery.seen > 0 && (
          <button type="button" className="text-btn tiny-reset" onClick={onResetProgress}>
            إعادة تقدّم الفئة
          </button>
        )}
        </div>
        )}
      </section>

      <section className={`home-more ${moreOpen ? 'is-open' : ''}`}>
        <div className="play-options-toggle-row">
        <button
          type="button"
          className="home-more-toggle"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span>المزيد</span>
          <span className="play-options-arrow" aria-hidden="true">{moreOpen ? '▴' : '▾'}</span>
        </button>
          <InfoTip text="من هنا تفتح القوانين والبحث السريع والأوسمة والإحصائيات والموسوعة." />
        </div>
        {moreOpen && (
          <div className="home-more-grid">
            <button type="button" className="rules-btn" onClick={onOpenRules}>
              <RulesIcon />
              قوانين
            </button>
            <button type="button" className="search-btn" onClick={onOpenSearch}>
              بحث سريع
            </button>
            <button type="button" className="badges-btn" onClick={onOpenBadges}>
              أوسمتي {badgeCount}/{BADGES.length}
            </button>
            <button type="button" className="badges-btn" onClick={onOpenStats}>
              إحصائياتي
            </button>
            <button type="button" className="badges-btn" onClick={onOpenEncyclopedia}>
              الموسوعة
            </button>
            <div className="more-font-row">
              <span className="info-inline">
                حجم الخط
                <InfoTip text="يختار بين خط عادي وخط أكبر. يُحفظ الاختيار على هذا الجهاز." />
              </span>
              <div className="segmented" role="group" aria-label="حجم الخط">
                <button type="button" className={!largeFont ? 'active' : ''} aria-pressed={!largeFont} onClick={() => onChangeFont(false)}>عادي</button>
                <button type="button" className={largeFont ? 'active' : ''} aria-pressed={largeFont} onClick={() => onChangeFont(true)}>كبير</button>
              </div>
            </div>
            <p className="timer-note">
              {config.mode === 'type'
                ? 'كتابة الاسم · 12 ثانية لكل صورة'
                : config.rapidChallenge
                  ? 'تحدّي سريع · 3 ثوانٍ لكل سؤال'
                  : 'عداد الوقت إجباري · 7 ثوانٍ لكل سؤال'}
            </p>
          </div>
        )}
      </section>

      {!modesOpen && !modesClosing && <div className="start-dock">
        <p className="start-dock-summary info-inline">
          {modeLabel(config.mode)}
          {' · '}
          {multiPick && customCount >= 2
            ? `${customCount} فئات`
            : CATEGORY_PILL_LABELS[config.category]}
          {' · '}
          {questionCountPhrase(roundSize)}
          <InfoTip text="يبدأ جولة بالوضع والفئة وعدد الأسئلة الظاهر هنا. إذا اخترت جولة مخصّصة يلزم اختيار فئتين على الأقل." />
        </p>
        <button
          type="button"
          className="primary-btn start-btn"
          onClick={onStart}
          disabled={multiPick && customCount < 2}
        >
          {multiPick && customCount < 2 ? 'اختر فئتين على الأقل' : 'ابدأ التحدي'}
        </button>
      </div>}

    </main>
  )
}

function CheckMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4.2 10.4 8.1 14.2 15.8 5.8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CrossMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.2 5.2 14.8 14.8M14.8 5.2 5.2 14.8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg className="settings-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M10.2 2.8h3.6l.4 2.1c.5.2 1 .4 1.4.8l2-.8 1.8 1.8-.8 2c.3.5.6 1 .8 1.4l2.1.4v3.6l-2.1.4c-.2.5-.4 1-.8 1.4l.8 2-1.8 1.8-2-.8c-.5.3-1 .6-1.4.8l-.4 2.1h-3.6l-.4-2.1c-.5-.2-1-.4-1.4-.8l-2 .8-1.8-1.8.8-2c-.3-.5-.6-1-.8-1.4L2.8 13.8v-3.6l2.1-.4c.2-.5.4-1 .8-1.4l-.8-2 1.8-1.8 2 .8c.5-.3 1-.6 1.4-.8l.4-2.1zM12 8.6A3.4 3.4 0 1 0 12 15.4 3.4 3.4 0 0 0 12 8.6z"
      />
    </svg>
  )
}

function RulesIcon() {
  return (
    <svg className="rules-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7 3.75A2.75 2.75 0 0 0 4.25 6.5v11A2.75 2.75 0 0 0 7 20.25h10A2.75 2.75 0 0 0 19.75 17.5v-11A2.75 2.75 0 0 0 17 3.75H7zm1.2 4.1h7.6a.75.75 0 0 1 0 1.5H8.2a.75.75 0 0 1 0-1.5zm0 3.4h7.6a.75.75 0 0 1 0 1.5H8.2a.75.75 0 0 1 0-1.5zm0 3.4h4.8a.75.75 0 0 1 0 1.5H8.2a.75.75 0 0 1 0-1.5z"
      />
    </svg>
  )
}

function RulesModal({ onClose }: { onClose: () => void }) {
  const [closing, setClosing] = useState(false)
  const [openId, setOpenId] = useState(RULE_SECTIONS[0]?.id ?? '')
  const closingRef = useRef(false)
  const closeTimer = useRef<number | null>(null)

  function requestClose() {
    if (closingRef.current) return
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    closingRef.current = true
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      onClose()
    }, PANEL_EXIT_MS)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // Escape should use the latest close handler without cancelling the exit timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose])

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
  }, [])

  return (
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`rules-card ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="rules-title">قوانين اللعبة</h2>
            <p className="rules-subtitle" dir="ltr">
              GAME RULES
            </p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="rules-sections">
          {RULE_SECTIONS.map((section) => {
            const open = openId === section.id
            return (
              <section key={section.id} className={`rules-section ${open ? 'is-open' : ''}`}>
                <h3>
                  <button
                    type="button"
                    className="rules-toggle"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? '' : section.id)}
                  >
                    <span className="rules-section-icon" aria-hidden="true">{section.icon}</span>
                    <span>{section.title}</span>
                    <span className="rules-toggle-arrow" aria-hidden="true">{open ? '▴' : '▾'}</span>
                  </button>
                </h3>
                {open && (
                  <>
                    {section.items.length > 0 && (
                      <ul>
                        {section.items.map((item) => (
                          <li key={item.title}>
                            <strong>{item.title}</strong>
                            <span>{item.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {section.groups?.map((group) => (
                      <div key={group.title} className="rules-group">
                        <h4>{group.title}</h4>
                        <ul>
                          {group.items.map((item) => (
                            <li key={item.title}>
                              <strong>{item.title}</strong>
                              <span>{item.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </>
                )}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function OptionToggle({
  id,
  label,
  hint,
  on,
  onLabel,
  offLabel,
  onToggle,
}: {
  id: string
  label: string
  hint?: string
  on: boolean
  onLabel: string
  offLabel: string
  onToggle: () => void
}) {
  return (
    <div className={`option-toggle ${on ? 'on' : ''}`}>
      <div className="rapid-challenge-copy">
        <span id={id}>{label}</span>
        {hint && <span className="rapid-challenge-hint">{hint}</span>}
      </div>
      <div className="category-reveal-controls">
        <span className="category-reveal-status" aria-hidden="true">
          {on ? onLabel : offLabel}
        </span>
        <button
          type="button"
          className={`category-reveal-switch ${on ? 'on' : ''}`}
          role="switch"
          dir="ltr"
          aria-checked={on}
          aria-labelledby={id}
          onClick={onToggle}
        >
          <span className="category-reveal-knob" />
        </button>
      </div>
    </div>
  )
}

function ModeCard({
  active,
  title,
  text,
  icon,
  helpId,
  roleStyle = false,
  onClick,
}: {
  active: boolean
  title: string
  text: string
  icon: ReactNode
  helpId: string
  roleStyle?: boolean
  onClick: () => void
}) {
  return (
    <div className={`mode-card ${active ? 'active' : ''} ${roleStyle ? 'is-role' : ''}`}>
      <button type="button" className="mode-card-hit" onClick={onClick}>
        <span className="mode-card-icon" aria-hidden="true">
          {icon}
        </span>
        <strong>{title}</strong>
        <span className="mode-card-text">{text}</span>
      </button>
      <ModeHelpButton id={helpId} />
    </div>
  )
}

function PortraitModeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5" width="16" height="14" rx="2.2" />
      <circle cx="12" cy="10.2" r="2.1" />
      <path d="M7.4 16.4c.9-2 2.5-3 4.6-3s3.7 1 4.6 3" />
    </svg>
  )
}

function RoleModeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M9 8.2h6M9 12h6M9 15.8h3.6" />
      <circle cx="16.2" cy="16.4" r="2.3" />
    </svg>
  )
}

function OtherModesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="7" height="7" rx="1.6" />
      <rect x="13" y="4" width="7" height="7" rx="1.6" />
      <rect x="4" y="13" width="7" height="7" rx="1.6" />
      <rect x="13" y="13" width="7" height="7" rx="1.6" />
    </svg>
  )
}

function HintControl({
  hint,
  hintOpen,
  hintsLeft,
  disabled,
  onHint,
}: {
  hint: string
  hintOpen: boolean
  hintsLeft: number
  disabled: boolean
  onHint: () => void
}) {
  const exhausted = hintsLeft <= 0
  return (
    <div className="hint-box">
      {hintOpen ? (
        <p>{hint}</p>
      ) : (
        <button
          type="button"
          className="hint-btn"
          onClick={onHint}
          disabled={disabled || exhausted}
          aria-label={exhausted ? 'انتهت التلميحات' : `تلميح، المتبقي ${hintsLeft}`}
        >
          <span>{exhausted ? 'انتهت التلميحات' : 'تلميح 💡'}</span>
          <span className="hint-badge">{hintsLeft}</span>
        </button>
      )}
    </div>
  )
}

function CardFields({
  official,
  showName,
  showPosition,
  showGovernorate,
}: {
  official: Official
  showName: boolean
  showPosition: boolean
  showGovernorate: boolean
}) {
  const learning = (showName && showPosition && showGovernorate) || (showName && showPosition)
  if (!showName && !showPosition && !(showGovernorate && official.governorate)) return null
  return (
    <div className="card-fields">
      {showName && <span>{displayName(official)}</span>}
      {showPosition && <span>{official.title}</span>}
      {showGovernorate && official.governorate && <span>{official.governorate}</span>}
      {learning && <em className="learn-pill">وضع التعلّم والحفظ</em>}
    </div>
  )
}

function QuizPortrait({
  official,
  revealed,
  showCategory,
  blurPx,
  zoomScale,
  zoomOrigin = '50% 28%',
  zoomHard = false,
  onReady,
}: {
  official: Official
  revealed: boolean
  showCategory: boolean
  blurPx: number
  zoomScale: number
  zoomOrigin?: string
  zoomHard?: boolean
  onReady: () => void
}) {
  const baseSrc = photoUrl(official)
  const [src, setSrc] = useState(baseSrc)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const retriedRef = useRef(false)
  const readyRef = useRef(false)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const onReadyRef = useRef(onReady)

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  function markReady() {
    if (readyRef.current) return
    readyRef.current = true
    setLoaded(true)
    onReadyRef.current()
  }

  useEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 0) markReady()
  }, [src])

  return (
    <div className="portrait-frame">
      {!loaded && !failed && <div className="portrait-shimmer" aria-hidden="true" />}
      {failed ? (
        <div className="portrait-fallback">تعذّر تحميل الصورة</div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={revealed ? displayName(official) : 'صورة المسؤول'}
          className={`portrait ${loaded ? 'is-ready' : 'is-loading'}`}
          style={{
            filter: [
              blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : '',
              zoomHard ? 'blur(1.1px) grayscale(0.45)' : '',
            ].filter(Boolean).join(' ') || undefined,
            transform: zoomScale > 1 ? `scale(${zoomScale.toFixed(3)})` : undefined,
            transformOrigin: zoomScale > 1 ? zoomOrigin : '50% 28%',
          }}
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth > 0) markReady()
          }}
          onError={() => {
            if (!retriedRef.current) {
              retriedRef.current = true
              setLoaded(false)
              setSrc(`${baseSrc}?retry=${Date.now()}`)
              return
            }
            setFailed(true)
            markReady()
          }}
        />
      )}
      {showCategory && <span className="category-pill">{official.categoryLabel}</span>}
    </div>
  )
}

function QuizScreen({
  config,
  question,
  index,
  total,
  score,
  points,
  streak,
  timeLeft,
  timerBonus,
  timerHaptic,
  hintBonusPulse,
  resumeBonusPulse,
  showCategoryBadge,
  blurChallenge,
  zoomChallenge,
  zoomDifficulty,
  showNameField,
  showPositionField,
  showGovernorateField,
  quickInfo,
  calmTraining,
  blitzLeftMs,
  blitzBonus,
  blitzSecondPulse,
  backLabel,
  blurBonus,
  selectedId,
  revealed,
  timedOut,
  hintOpen,
  hintsLeft,
  portraitReady,
  soundOn,
  lives,
  fiftyUsed,
  eliminatedIds,
  customChallenger,
  onFifty,
  feedbackRef,
  onToggleSound,
  onHint,
  onPortraitReady,
  onSelect,
  onSubmitTyped,
  onRetryCalm,
  onSkip,
  onNext,
  onExit,
}: {
  config: GameConfig
  question: QuizQuestion
  index: number
  total: number
  score: number
  points: number
  streak: number
  timeLeft: number
  timerBonus: number
  timerHaptic: 0 | 1 | 2 | 3
  hintBonusPulse: boolean
  resumeBonusPulse: boolean
  showCategoryBadge: boolean
  blurChallenge: boolean
  zoomChallenge: boolean
  zoomDifficulty: ZoomDifficulty
  showNameField: boolean
  showPositionField: boolean
  showGovernorateField: boolean
  quickInfo: boolean
  calmTraining: boolean
  blitzLeftMs: number | null
  blitzBonus: number
  blitzSecondPulse: boolean
  backLabel: string
  blurBonus: number
  selectedId: string | null
  revealed: boolean
  timedOut: boolean
  hintOpen: boolean
  hintsLeft: number
  portraitReady: boolean
  soundOn: boolean
  lives: number
  fiftyUsed: boolean
  eliminatedIds: string[]
  customChallenger: string | null
  onFifty: () => void
  feedbackRef: RefObject<HTMLElement | null>
  onToggleSound: () => void
  onHint: () => void
  onPortraitReady: () => void
  onSelect: (id: string) => void
  onSubmitTyped: (guess: string) => void
  onRetryCalm: () => void
  onSkip: () => void
  onNext: () => void
  onExit: () => void
}) {
  const { official, options, prompt } = question
  const survival = config.playKind === 'survival' || config.playKind === 'lives'
  const livesMode = config.playKind === 'lives'
  const blitz = config.playKind === 'blitz'
  const hideTimer = calmTraining || blitz
  const progress = survival
    ? Math.min(100, streak * 10)
    : ((index + (revealed ? 1 : 0)) / total) * 100
  const timerBudget = timerSecondsFor(config) + timerBonus
  const timerRatio = blitz && blitzLeftMs != null
    ? Math.max(0, Math.min(1, blitzLeftMs / Math.max(60_000, blitzLeftMs)))
    : Math.max(0, Math.min(1, timeLeft / timerBudget))
  const blitzClock = blitzLeftMs == null ? '0.0' : (Math.max(0, blitzLeftMs) / 1000).toFixed(1)
  const timerUrgent = blitz
    ? (blitzLeftMs ?? 0) <= 5000 && !revealed
    : timeLeft <= 2 && !revealed && portraitReady
  const trueFalse = config.playKind === 'truefalse'
  const photoMode = config.mode !== 'role' || trueFalse
  const typeMode = config.mode === 'type' && !trueFalse
  const showPortrait = photoMode || revealed
  const answeredCorrectly = revealed && selectedId === official.id && !timedOut
  const blurPx =
    blurChallenge && !revealed && portraitReady
      ? blurForTime(timeLeft, timerBudget)
      : 0
  const zoomSteps = zoomScales(zoomDifficulty)
  const zoomStep = zoomStepIndex(timeLeft, timerBudget, zoomSteps.length)
  const zoomScale =
    zoomChallenge && !revealed
      ? zoomSteps[zoomStep] ?? 1
      : 1
  const zoomOrigin = zoomChallenge ? zoomOriginFor(official.id, index) : '50% 28%'
  const zoomHard = zoomChallenge && zoomDifficulty === 'hard' && !revealed
  const [typedGuess, setTypedGuess] = useState('')
  const [officialCardOpen, setOfficialCardOpen] = useState(false)

  return (
    <main className="quiz screen-enter">
      <div className={`quiz-bar ${config.rapidChallenge ? 'is-rapid' : ''}`}>
        <div className="quiz-bar-start">
          <button type="button" className="quiz-exit" onClick={onExit} aria-label={backLabel}>
            {backLabel === 'رجوع' ? '→ رجوع' : backLabel}
          </button>
          <button
            type="button"
            className="quiz-sound"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
        </div>
        <div className="quiz-bar-stats">
          <span>
            {survival ? `سؤال ${index + 1}` : `${index + 1}/${total}`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{blitz ? `Score ${score}` : `${score} صحيحة`}</span>
          <span aria-hidden="true">·</span>
          <span>{points} نقطة</span>
          <span aria-hidden="true">·</span>
          <span className={`streak ${streak > 1 ? 'hot' : ''}`}>🔥 {streak}</span>
          {streakMultiplier(streak) > 1 && <span className="rapid-pill">×{streakMultiplier(streak)}</span>}
          {config.rapidChallenge && <span className="rapid-pill">تحدّي سريع ⚡</span>}
          {survival && !livesMode && <span className="rapid-pill">حياة واحدة</span>}
          {livesMode && (
            <span className="lives-hearts" aria-label={`${lives} أرواح`}>
              {[0, 1, 2].map((slot) => (
                <span key={slot} className={slot < lives ? 'is-on' : ''} />
              ))}
            </span>
          )}
          {config.playKind === 'daily' && <span className="rapid-pill">تحدّي اليوم</span>}
          {config.playKind === 'mistakes' && <span className="rapid-pill">مراجعة أغلاطك</span>}
          {config.playKind === 'favorites' && <span className="rapid-pill">مراجعة المفضلة</span>}
          {config.playKind === 'friend' && <span className="rapid-pill">تحدّي صديق</span>}
          {config.playKind === 'custom' && (
            <span className="rapid-pill">تحدّي {customChallenger || 'خاص'}</span>
          )}
          {blitz && <span className="rapid-pill">سباق الزمن</span>}
          {config.playKind === 'versus' && <span className="rapid-pill">1 ضد 1</span>}
          {trueFalse && <span className="rapid-pill">صح أم خطأ</span>}
          {calmTraining && <span className="rapid-pill">تدريب هادئ</span>}
          {blitz && streak >= 3 && <span className="rapid-pill">مكافأة السلسلة</span>}
        </div>
        {hideTimer && !blitz ? (
          <span className="timer-pill calm-pill">بلا وقت</span>
        ) : (
        <span
          className={`timer-pill ${timerUrgent ? 'urgent' : ''} ${hintBonusPulse || resumeBonusPulse || blitzSecondPulse ? 'bonus' : ''} ${blitz ? 'is-blitz' : ''} ${timerHaptic ? `haptic-${timerHaptic}` : ''}`}
          aria-label={
            blitz
              ? `Time left ${blitzClock} seconds`
              : portraitReady
                ? `الوقت المتبقي ${Math.ceil(timeLeft)} ثوانٍ`
                : 'جارٍ تجهيز السؤال'
          }
        >
          <TimerIcon />
          <span className="timer-value" dir={blitz ? 'ltr' : undefined}>
            {blitz ? blitzClock : portraitReady ? `${Math.ceil(timeLeft)} ث` : '…'}
          </span>
          {hintBonusPulse && <span className="timer-bonus">+4 ث</span>}
          {resumeBonusPulse && <span className="timer-bonus">+3 ث</span>}
          {blitzSecondPulse && <span className="timer-bonus blitz-second-bonus" dir="ltr">+1s</span>}
        </span>
        )}
      </div>

      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      {(!hideTimer || blitz) && (
      <div className={`timer-track ${timerUrgent ? 'urgent' : ''} ${hintBonusPulse || resumeBonusPulse ? 'bonus' : ''}`}>
        <span style={{ width: `${timerRatio * 100}%` }} />
      </div>
      )}

      <section className="quiz-stage question-enter" key={`${index}-${official.id}`}>
        <div className="quiz-visual">
          <img
            className="quiz-eagle"
            src="/syrian-golden-eagle.svg"
            alt=""
            width={56}
            height={42}
          />
          {photoMode ? (
            <>
              <article
                className="portrait-card photo-card"
                onClick={() => {
                  if (revealed) setOfficialCardOpen(true)
                }}
              >
                <QuizPortrait
                  key={official.id}
                  official={official}
                  revealed={revealed}
                  showCategory={showCategoryBadge}
                  blurPx={blurPx}
                  zoomScale={zoomScale}
                  zoomOrigin={zoomOrigin}
                  zoomHard={zoomHard}
                  onReady={onPortraitReady}
                />
                <CardFields
                  official={official}
                  showName={showNameField}
                  showPosition={showPositionField}
                  showGovernorate={showGovernorateField}
                />
              </article>
            </>
          ) : (
            <article className="portrait-card">
              <div className="role-prompt">
                <p className="eyebrow">{official.categoryLabel}</p>
                <h2>{prompt}</h2>
                {showPortrait && (
                  <>
                    <QuizPortrait
                      key={`${official.id}-reveal`}
                      official={official}
                      revealed
                      showCategory={showCategoryBadge}
                      blurPx={0}
                      zoomScale={1}
                      onReady={() => undefined}
                    />
                    <CardFields
                      official={official}
                      showName={showNameField}
                      showPosition={showPositionField}
                      showGovernorate={showGovernorateField}
                    />
                  </>
                )}
              </div>
            </article>
          )}
          {trueFalse && question.claim && (
            <div className="tf-claim">
              <strong>{displayName(question.claim.name)}</strong>
              <span>{question.claim.title}</span>
            </div>
          )}
          {!revealed && (
            <div className={`quiz-actions ${config.mode === 'type' || config.rapidChallenge || trueFalse ? 'is-solo' : ''}`}>
              {config.mode === 'name' && !config.rapidChallenge && !trueFalse && (
                <HintControl
                  hint={official.hint}
                  hintOpen={hintOpen}
                  hintsLeft={hintsLeft}
                  disabled={!portraitReady}
                  onHint={onHint}
                />
              )}
              {config.mode !== 'type' && !config.rapidChallenge && !trueFalse && (
                <button
                  type="button"
                  className="fifty-btn"
                  onClick={onFifty}
                  disabled={fiftyUsed || !portraitReady}
                >
                  {fiftyUsed ? 'مستخدم' : 'حذف إجابتين'}
                </button>
              )}
              <button type="button" className="skip-btn" onClick={onSkip}>
                تخطّي
              </button>
            </div>
          )}
        </div>

        {trueFalse ? (
          <div className="tf-actions">
            <button
              type="button"
              className="tf-true"
              disabled={revealed || !portraitReady}
              onClick={() => onSelect(question.claim?.isTrue ? official.id : 'tf-wrong')}
            >
              صح ✓
            </button>
            <button
              type="button"
              className="tf-false"
              disabled={revealed || !portraitReady}
              onClick={() => onSelect(question.claim?.isTrue ? 'tf-wrong' : official.id)}
            >
              خطأ ✕
            </button>
          </div>
        ) : typeMode ? (
          <form
            className="type-answer"
            onSubmit={(event) => {
              event.preventDefault()
              if (!revealed && portraitReady && typedGuess.trim()) onSubmitTyped(typedGuess)
            }}
          >
            <label className="visually-hidden" htmlFor="official_name_guess">
              اكتب الإجابة
            </label>
            <input
              id="official_name_guess"
              name="official_name_guess"
              type="text"
              inputMode="text"
              enterKeyHint="done"
              value={typedGuess}
              onChange={(event) => setTypedGuess(event.target.value)}
              placeholder="اكتب هنا..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              data-form-type="other"
              disabled={revealed || !portraitReady}
            />
            <button type="submit" className="primary-btn" disabled={revealed || !portraitReady || !typedGuess.trim()}>
              تأكيد
            </button>
          </form>
        ) : (
        <div className="choices">
          {options.map((option, optionIndex) => {
            const isCorrect = option.id === official.id
            const isSelected = option.id === selectedId
            let state = ''
            if (revealed && isCorrect) state = 'correct'
            else if (revealed && isSelected && !isCorrect) state = 'wrong'
            else if (revealed) state = 'dim'
            const eliminated = eliminatedIds.includes(option.id)
            if (!revealed && eliminated) state = 'dim eliminated'
            return (
              <button
                key={option.id}
                type="button"
                className={`choice ${state}`}
                style={{ animationDelay: `${optionIndex * 24}ms` }}
                disabled={revealed || !portraitReady || eliminated}
                onClick={() => onSelect(option.id)}
              >
                <span className="choice-top">
                  {state === 'correct' || state === 'wrong' ? (
                    <>
                      <span className="choice-mark" aria-hidden="true">
                        {state === 'correct' ? <CheckMark /> : <CrossMark />}
                      </span>
                      <span className="choice-verdict">{state === 'correct' ? 'صحيح' : 'خطأ'}</span>
                    </>
                  ) : (
                    <span className="choice-number">{CHOICE_NUMBERS[optionIndex]}</span>
                  )}
                </span>
                <span className="choice-label">
                  <span className="choice-name-ar">{optionLabel(option, config.mode)}</span>
                  <span className="choice-name-en" dir="ltr">
                    {option.nameEn}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        )}
      </section>

      {revealed && (
        <aside
          ref={feedbackRef}
          className={`feedback ${timedOut ? 'timeout' : selectedId === official.id ? 'ok' : 'bad'}`}
        >
          <p className="feedback-line">
            <strong>
              {timedOut ? 'انتهى الوقت' : selectedId === official.id ? 'إجابة صحيحة ✓' : 'إجابة غير صحيحة'}
            </strong>
            <span>
              {displayName(official)} · {official.title}
            </span>
            {quickInfo && <span className="quick-info">{officialInfoLine(official)}</span>}
            {blurBonus > 0 && <span className="quick-info">نقاط السرعة +{blurBonus}</span>}
            {blitz && selectedId === official.id && !timedOut && (
              <span className="quick-info blitz-second-note" dir="ltr">+1s</span>
            )}
            {blitzBonus > 0 && selectedId === official.id && streak > 0 && streak % 3 === 0 && (
              <span className="quick-info">مكافأة السلسلة +1</span>
            )}
            {official.isFormer && <span className="former-badge">منصب سابق</span>}
            {revealed && (
              <button type="button" className="text-btn" onClick={() => setOfficialCardOpen(true)}>
                بطاقة الشخصية
              </button>
            )}
          </p>
          {officialCardOpen && (
            <div className="official-mini-card">
              <strong>{displayName(official)}</strong>
              <span>
                {official.title}
                {' · '}
                {official.categoryLabel}
                {official.governorate ? ` · ${official.governorate}` : ''}
              </span>
            </div>
          )}
          {calmTraining && !answeredCorrectly && (
            <button type="button" className="results-home-btn" onClick={onRetryCalm}>
              حاول مرة أخرى
            </button>
          )}
          {!blitz && (
          <button type="button" className="primary-btn next-btn" onClick={onNext}>
            {survival
              ? answeredCorrectly
                ? 'السؤال التالي ←'
                : 'عرض النتيجة ←'
              : index + 1 >= total
                ? 'عرض النتيجة ←'
                : 'السؤال التالي ←'}
          </button>
          )}
        </aside>
      )}
    </main>
  )
}

function ResultsScreen({
  config,
  answers,
  bestStreak,
  discovery,
  friendTarget,
  survivalBest,
  livesBest,
  dailyStreak,
  customChallenger,
  xp,
  honorific,
  honorificProgress,
  points,
  blitzBonus,
  onOpenLeaderboard,
  onReplay,
  onHome,
  onBack,
  backToModes,
  onChooseCategory,
  onCopy,
  onShareX,
  onChallenge,
}: {
  config: GameConfig
  answers: AnswerRecord[]
  bestStreak: number
  discovery: { seen: number; total: number }
  friendTarget: FriendChallenge | null
  survivalBest: number
  livesBest: number
  dailyStreak: number
  customChallenger: string | null
  xp: number
  honorific: string | null
  honorificProgress: { honorific: string; current: number; total: number }
  points: number
  blitzBonus: number
  onOpenLeaderboard: () => void
  onReplay: (config: GameConfig) => void
  onHome: () => void
  onBack: () => void
  backToModes: boolean
  onChooseCategory: () => void
  onShare?: (detailed?: boolean) => void
  onCopy: (detailed?: boolean) => void
  onShareX: (detailed?: boolean) => void
  onChallenge: () => void
}) {
  const [replayOpen, setReplayOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(true)
  const [shareOpen, setShareOpen] = useState(false)
  const [shareDetailed, setShareDetailed] = useState(false)
  const total = answers.length
  const score = answers.filter((item) => item.correct).length
  const accuracy = accuracyPercent(score, total)
  const skipped = answers.filter((item) => item.skipped).length
  const speeds = speedStats(answers)
  const survival = config.playKind === 'survival' || config.playKind === 'lives'
  const blitz = config.playKind === 'blitz'
  const blitzScore = score + blitzBonus
  const playerRank = rankForXp(xp)
  const [boardName, setBoardName] = useState(() => loadPlayerName())
  const [boardSaved, setBoardSaved] = useState(false)
  const [cardUrl, setCardUrl] = useState<string | null>(null)
  const [cardBlob, setCardBlob] = useState<Blob | null>(null)
  const [shotView, setShotView] = useState(false)
  const [cardError, setCardError] = useState('')

  const summary = useMemo(
    () =>
      [
        modeLabel(config.mode),
        categoryLabel(config.category),
        config.rapidChallenge ? 'تحدّي سريع ⚡' : '',
        config.playKind === 'daily' ? 'تحدّي اليوم' : '',
        config.playKind === 'survival' ? 'حياة واحدة' : '',
        config.playKind === 'lives' ? '3 أرواح' : '',
        config.playKind === 'custom' ? 'تحدٍّ خاص' : '',
        config.playKind === 'mistakes' ? 'مراجعة أغلاطك' : '',
        config.playKind === 'favorites' ? 'مراجعة المفضلة' : '',
        config.playKind === 'friend' ? 'تحدّي صديق' : '',
        config.playKind === 'blitz' ? 'سباق الزمن 60 ثانية' : '',
      ]
        .filter(Boolean)
        .join(' · '),
    [config],
  )
  const wrongCount = answers.filter((item) => !item.correct).length
  const reviewItems = useMemo(
    () => [...answers.filter((item) => !item.correct), ...answers.filter((item) => item.correct)],
    [answers],
  )

  function makeStoryCard() {
    setCardError('')
    void renderStoryCard({
      config,
      answers,
      bestStreak,
      score: blitz ? blitzScore : score,
      total,
      accuracy,
      playerRank: { id: playerRank.id, title: playerRank.title, tier: playerRank.tier },
    })
      .then((blob) => {
        if (cardUrl) URL.revokeObjectURL(cardUrl)
        setCardBlob(blob)
        setCardUrl(URL.createObjectURL(blob))
        setShareOpen(false)
      })
      .catch(() => setCardError('تعذّر إنشاء صورة القصة'))
  }

  function makeResultCard() {
    setCardError('')
    void renderResultCard({
      config,
      answers,
      bestStreak,
      score: blitz ? blitzScore : score,
      total,
      accuracy,
      detailed: shareDetailed,
      playerRank: { id: playerRank.id, title: playerRank.title, tier: playerRank.tier },
    })
      .then((blob) => {
        if (cardUrl) URL.revokeObjectURL(cardUrl)
        setCardBlob(blob)
        setCardUrl(URL.createObjectURL(blob))
        setShareOpen(false)
      })
      .catch(() => setCardError('تعذّر إنشاء بطاقة النتيجة'))
  }

  return (
    <main className={`results screen-enter ${reviewOpen ? 'is-review-open' : ''}`}>
      <header className="results-topbar">
        <span className="info-inline">
          <button type="button" className="results-home-icon" onClick={onHome} aria-label="الرجوع للصفحة الرئيسية">
            <HomeIcon />
          </button>
          <InfoTip text="يعيدك إلى الصفحة الرئيسية وينهي عرض نتيجة هذه الجولة." />
        </span>
        <h1>نتيجة الجولة</h1>
        <span className="results-topbar-spacer" aria-hidden="true" />
      </header>

      <section className="hero-card compact results-score-card">
        <p className="eyebrow">{blitz ? 'نتيجة سباق الزمن' : config.playKind === 'lives' ? 'نتيجة 3 أرواح' : survival ? 'نتيجة حياة واحدة' : 'نتيجة الجولة'}</p>
        <p className="results-score">
          {blitz ? (
            blitzScore
          ) : survival ? (
            <>سلسلة {bestStreak}</>
          ) : (
            <>
              {score}
              <span className="results-score-of">من</span>
              {total}
            </>
          )}
        </p>
        {!survival && !blitz && (
          <p className="results-points info-inline">
            {points} نقطة
            <InfoTip text="النقاط تُحسب من صحة الإجابة وسرعتها ومضاعف السلسلة. عدد الإجابات الصحيحة يبقى ظاهراً كما هو." />
          </p>
        )}
        <p className="subtitle">
          {survival
            ? config.playKind === 'lives'
              ? `أعلى سلسلة: ${livesBest} · صحيح ${score}`
              : `أعلى سلسلة: ${survivalBest} · صحيح ${score}`
            : (
              <span className="info-inline">
                الدقة {accuracy}٪
                <InfoTip text="الدقة هي نسبة الإجابات الصحيحة إلى عدد أسئلة الجولة، مقرّبة لأقرب عدد صحيح." />
                {' · '}
                أفضل سلسلة {bestStreak} 🔥
                <InfoTip text="أفضل سلسلة هي أطول تتابع لإجابات صحيحة داخل هذه الجولة." />
              </span>
            )}
        </p>
        {friendTarget && (
          <div className="friend-compare" aria-label="مقارنة التحدّي">
            <article>
              <span>صديقك</span>
              <strong>{friendTarget.score}/{friendTarget.total}</strong>
            </article>
            <article>
              <span>أنت</span>
              <strong>{score}/{total}</strong>
            </article>
          </div>
        )}
        {customChallenger && (
          <p className="hint-line">تحدّي {customChallenger} · {total} شخصيات مختارة</p>
        )}
        {config.playKind === 'daily' && dailyStreak > 0 && (
          <p className="hint-line">🔥 {dailyStreak} يوم متتالٍ</p>
        )}
        {skipped > 0 && <p className="hint-line">تم تخطي {skipped} {skipped === 1 ? 'سؤال' : 'أسئلة'}</p>}
        <div className="results-rank-pill">
          <RankInsignia rankId={playerRank.id} size={28} title={playerRank.title} />
          <strong>{playerRank.title}</strong>
          <span aria-hidden="true">·</span>
          <em>{playerRank.tier}</em>
          <InfoTip text="رتبتك الحالية من مجموع الإجابات الصحيحة المحفوظ. كل رتبة بعد رقيب تبدأ كل 25 إجابة صحيحة، حتى فريق عند 325." />
        </div>
        {honorific && <p className="results-honorific">{honorific}</p>}
        <div className="honorific-progress results-honorific-progress">
          <div className="discovery-progress-copy">
            <strong>اللقب التالي: {honorificProgress.honorific}</strong>
            <span className="info-inline">
              {honorificProgress.current}/{honorificProgress.total}
              <InfoTip text="يعرض أقرب لقب دبلوماسي لم يُفتح بعد، مع التقدّم المحفوظ نحو شرطه." />
            </span>
          </div>
          <div className="discovery-progress-track" aria-hidden="true">
            <span style={{ width: `${Math.round((honorificProgress.current / Math.max(1, honorificProgress.total)) * 100)}%` }} />
          </div>
        </div>
        <div className="speed-strip results-speed-row" aria-label="سرعة الإجابة">
          <span>
            <em className="info-inline">أسرع إجابة<InfoTip text="أسرع زمن إجابة بين الأسئلة التي أُجيب عنها، دون احتساب التخطي أو انتهاء الوقت." /></em>
            <strong>{formatSpeed(speeds.fastest)}</strong>
          </span>
          <span>
            <em className="info-inline">متوسط السرعة<InfoTip text="متوسط أزمنة الإجابات المحتسبة في هذه الجولة، دون التخطي أو انتهاء الوقت." /></em>
            <strong>{formatSpeed(speeds.average)}</strong>
          </span>
          <span>
            <em className="info-inline">أبطأ إجابة<InfoTip text="أبطأ زمن إجابة بين الأسئلة التي أُجيب عنها، دون احتساب التخطي أو انتهاء الوقت." /></em>
            <strong>{formatSpeed(speeds.slowest)}</strong>
          </span>
        </div>
        <p className="hint-line results-meta">{summary}</p>
        <p className="hint-line results-meta">تم اكتشاف {discovery.seen} من {discovery.total} شخصية</p>
      </section>

      <div className="results-actions">
        <div className="results-actions-main">
          <button type="button" className="results-replay-btn" onClick={() => setReplayOpen(true)}>
            جولة جديدة
          </button>
          <span className="info-inline results-share-wrap">
          <button type="button" className="results-share-btn" onClick={() => setShareOpen(true)}>
            <ShareIcon />
            مشاركة
          </button>
          <InfoTip text="تفتح ورقة المشاركة: المشاركة على X، أو نسخ النص، أو حفظ النتيجة كصورة. يمكن تضمين تفاصيل كل إجابة ووقتها." />
          </span>
        </div>
        {blitz ? (
          <div className="blitz-save">
            <label className="visually-hidden" htmlFor="blitz_player_name">اسم اللاعب</label>
            <input
              id="blitz_player_name"
              name="blitz_player_name"
              value={boardName}
              onChange={(event) => setBoardName(event.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              data-form-type="other"
            />
            <button
              type="button"
              className="results-challenge-btn"
              onClick={() => {
                saveLeaderboardEntry({
                  name: boardName,
                  score: blitzScore,
                  accuracy,
                  date: todayKey(),
                  duration: 60,
                })
                setBoardSaved(true)
              }}
            >
              {boardSaved ? 'حُفظ في القائمة' : 'احفظ في قائمة الأفضل'}
            </button>
            <button type="button" className="results-home-btn" onClick={onOpenLeaderboard}>
              قائمة الأفضل
            </button>
          </div>
        ) : (
          <span className="info-inline results-friend-wrap">
          <button type="button" className="results-challenge-btn results-friend-btn" onClick={onChallenge}>
            <FriendIcon />
            تحدّي صديق بنفس الجولة
          </button>
          <InfoTip text="ينشئ رابط تحدٍ بنفس أسئلة هذه الجولة ليحاول صديقك الوصول إلى نتيجتك." />
          </span>
        )}
        {backToModes && (
          <button type="button" className="results-home-btn" onClick={onBack}>
            العودة إلى أنماط أخرى
          </button>
        )}
        {cardError && <p className="hint-line">{cardError}</p>}
      </div>

      <section className={`panel review-panel ${reviewOpen ? 'is-open' : ''}`}>
        <div className="review-head review-toggle">
          <button
            type="button"
            className="review-title"
            aria-expanded={reviewOpen}
            onClick={() => setReviewOpen((prev) => !prev)}
          >
            مراجعة الإجابات
            <ChevronIcon open={reviewOpen} />
          </button>
          <span className="review-counts">
            <span className="ok info-inline">{score} ✓<InfoTip text="عدد الإجابات الصحيحة في هذه الجولة." /></span>
            <span className="bad info-inline">{wrongCount} ✕<InfoTip text="عدد الإجابات غير الصحيحة، ويشمل الخطأ والتخطي وانتهاء الوقت." /></span>
          </span>
        </div>
        {reviewOpen && (
          <ul className="review-list">
            {reviewItems.map((item, index) => (
              <li key={`${item.official.id}-${index}`} className={item.correct ? 'ok' : 'bad'}>
                <span className="info-inline">
                  <span className={`review-mark ${item.correct ? 'ok' : 'bad'}`} aria-hidden="true">
                    {item.correct ? <CheckMark /> : <CrossMark />}
                  </span>
                  <InfoTip text={item.correct ? 'إجابة صحيحة: اخترت الاسم أو المنصب المطابق للصورة.' : item.skipped ? 'تم تخطي هذا السؤال، ويُحسب ضمن غير الصحيح.' : item.timedOut ? 'انتهى وقت هذا السؤال قبل الإجابة، ويُحسب ضمن غير الصحيح.' : 'إجابة غير صحيحة: الاختيار لا يطابق الشخصية المعروضة.'} />
                </span>
                <div>
                  <strong>{displayName(item.official)}</strong>
                  <span>{item.official.title}</span>
                </div>
                <em className="review-time">{reviewSpeedLabel(item)}</em>
                <img src={photoUrl(item.official)} alt="" loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        )}
      </section>

      {shareOpen && (
        <div className="share-sheet-backdrop" onClick={() => setShareOpen(false)}>
          <div
            className="share-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-sheet-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="share-sheet-handle" aria-hidden="true" />
            <h2 id="share-sheet-title">مشاركة النتيجة</h2>
            <div className="share-sheet-list">
              <button type="button" className="share-sheet-item" onClick={() => onShareX(shareDetailed)}>
                <span className="share-sheet-ic"><XLogo /></span>
                <span>مشاركة على X</span>
                <span className="share-sheet-chev" aria-hidden="true">‹</span>
              </button>
              <button type="button" className="share-sheet-item" onClick={() => onCopy(shareDetailed)}>
                <span className="share-sheet-ic"><CopyIcon /></span>
                <span>نسخ النص</span>
                <span className="share-sheet-chev" aria-hidden="true">‹</span>
              </button>
              <button type="button" className="share-sheet-item" onClick={makeResultCard}>
                <span className="share-sheet-ic"><ImageIcon /></span>
                <span>النتيجة كصورة</span>
                <span className="share-sheet-chev" aria-hidden="true">‹</span>
              </button>
              <button type="button" className="share-sheet-item" onClick={makeStoryCard}>
                <span className="share-sheet-ic"><ImageIcon /></span>
                <span>صورة قصة <bdi dir="ltr">1080×1920</bdi></span>
                <span className="share-sheet-chev" aria-hidden="true">‹</span>
              </button>
            </div>
            <div className="share-sheet-list">
              <button
                type="button"
                className="share-sheet-item"
                aria-pressed={shareDetailed}
                onClick={() => setShareDetailed((prev) => !prev)}
              >
                <span className="share-sheet-ic"><TimerIcon /></span>
                <span>تضمين تفاصيل الإجابات والوقت</span>
                <span className={`share-sheet-toggle ${shareDetailed ? 'on' : ''}`} aria-hidden="true">
                  <i />
                </span>
              </button>
            </div>
            <button type="button" className="share-sheet-cancel" onClick={() => setShareOpen(false)}>
              إلغاء
            </button>
          </div>
        </div>
      )}

      {cardUrl && !shotView && (
        <div className="rules-backdrop" onClick={() => setCardUrl(null)}>
          <div className="rules-card result-card-modal" role="dialog" aria-modal="true" aria-label="بطاقة النتيجة" onClick={(event) => event.stopPropagation()}>
            <img src={cardUrl} alt="بطاقة النتيجة" />
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                if (cardBlob) void shareResultCard(cardBlob)
              }}
            >
              حفظ للألبوم / مشاركة الصورة
            </button>
            <button type="button" className="results-home-btn" onClick={() => setShotView(true)}>
              عرض للقطة الشاشة
            </button>
          </div>
        </div>
      )}
      {cardUrl && shotView && createPortal(
        <button type="button" className="shot-view" onClick={() => setShotView(false)} aria-label="إغلاق عرض اللقطة">
          <img src={cardUrl} alt="بطاقة النتيجة للقطة الشاشة" />
        </button>,
        document.body,
      )}
      {replayOpen && (
        <ReplaySheet
          config={config}
          onClose={() => setReplayOpen(false)}
          onReplay={onReplay}
          onChooseCategory={onChooseCategory}
        />
      )}
    </main>
  )
}

function TimerIcon() {
  return (
    <svg className="timer-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="13" r="7.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 9.4v4.1l2.6 1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.2 3.8h5.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="18" cy="5" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="6" cy="12" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18" cy="19" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8.2 10.8 15.7 6.4M8.2 13.2 15.7 17.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 11.5 12 4l9 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 10v10h13V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 20v-5.5h4V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function FriendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M18 14.8c2 .8 3.2 2.6 3.5 5.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg className={`review-chevron ${open ? 'is-open' : ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8" y="8" width="12" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="9" cy="10" r="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M21 16l-5-5-9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ReplaySheet({
  config,
  onClose,
  onReplay,
  onChooseCategory,
}: {
  config: GameConfig
  onClose: () => void
  onReplay: (config: GameConfig) => void
  onChooseCategory: () => void
}) {
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const closeTimer = useRef<number | null>(null)
  const lengthOptions = roundLengthOptions(
    categoryCount(config.category, config.excludedCategories, config.currentOnly),
    config.category,
  )
  const lengthColumns = lengthOptions.length > 3 ? 3 : Math.max(lengthOptions.length, 1)
  const categoryName = categoryLabel(config.category)
  const currentCount = resolveRoundSize(
    config.category,
    config.roundLength,
    config.excludedCategories,
    config.currentOnly,
  )

  function requestClose() {
    if (closingRef.current) return
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    closingRef.current = true
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      onClose()
    }, PANEL_EXIT_MS)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose])

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
  }, [])

  return createPortal(
    <div className={`replay-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`replay-sheet ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="replay-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="replay-head">
          <div className="replay-head-copy">
            <h2 id="replay-title">جولة جديدة</h2>
            <p>اختر كيف تحب تبدأ جولتك الجاية</p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="replay-body">
          <button type="button" className="replay-choice replay-choice-primary" onClick={() => onReplay(config)}>
            <strong>إكمال بنفس الإعدادات</strong>
            <span>
              متابعة مباشرة ({categoryName} · {currentCount} سؤال) بوجوه جديدة
            </span>
          </button>
          <div className="replay-counts">
            <strong>تغيير عدد الأسئلة</strong>
            <span>إكمال على «{categoryName}» بعدد أسئلة أكثر أو أقل</span>
            <div
              className="replay-count-pills"
              style={{ gridTemplateColumns: `repeat(${lengthColumns}, 1fr)` }}
            >
              {lengthOptions.map((length) => (
                <button
                  key={length}
                  type="button"
                  className={config.roundLength === length ? 'active' : ''}
                  onClick={() => onReplay({ ...config, roundLength: length })}
                >
                  {length} سؤال
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="replay-choice"
            onClick={() => onReplay(normalizeGameConfig({ ...config, category: 'all' }))}
          >
            <strong>جولة عشوائية جديدة</strong>
            <span>أسئلة من جميع الفئات بوجوه جديدة لم تظهر لك</span>
          </button>
          <button type="button" className="replay-choice replay-choice-quiet" onClick={onChooseCategory}>
            <strong>اختيار فئة أخرى</strong>
            <span>العودة للصفحة الرئيسية لتغيير الفئة أو الاستثناءات</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function ResumeRoundBanner({
  canResume,
  closeRequested,
  onResume,
  onExpire,
}: {
  canResume: boolean
  closeRequested: boolean
  onResume: () => void
  onExpire: () => void
}) {
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const expireTimer = useRef<number | null>(null)
  const closeTimer = useRef<number | null>(null)

  function finish(action: () => void) {
    if (closingRef.current) return
    closingRef.current = true
    if (expireTimer.current) {
      window.clearTimeout(expireTimer.current)
      expireTimer.current = null
    }
    if (prefersReducedMotion()) {
      action()
      return
    }
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      action()
    }, RESUME_BANNER_EXIT_MS)
  }

  useEffect(() => {
    expireTimer.current = window.setTimeout(() => {
      expireTimer.current = null
      finish(onExpire)
    }, RESUME_BANNER_MS)
    return () => {
      if (expireTimer.current) window.clearTimeout(expireTimer.current)
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
    // The banner owns its five-second window from mount until resume or expiry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!closeRequested) return
    if (expireTimer.current) {
      window.clearTimeout(expireTimer.current)
      expireTimer.current = null
    }
    const delay = prefersReducedMotion() ? 0 : RESUME_BANNER_EXIT_MS
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      onExpire()
    }, delay)
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
  }, [closeRequested, onExpire])

  const bannerClosing = closing || closeRequested

  return createPortal(
    <div
      className={`resume-banner ${bannerClosing ? 'is-closing' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="resume-banner-row">
        <p className="resume-banner-label">كمّل جولتك</p>
        <button
          type="button"
          className="resume-banner-btn"
          disabled={!canResume || bannerClosing}
          onClick={() => finish(onResume)}
        >
          رجوع للعبة (+3 ثوانٍ)
        </button>
      </div>
      <span className="resume-banner-track" aria-hidden="true">
        <span className="resume-banner-bar" />
      </span>
    </div>,
    document.body,
  )
}

function tenureBadge(official: Official): string {
  if (official.isFormer) return official.gender === 'female' ? 'سابقة' : 'سابق'
  return official.gender === 'female' ? 'حالية' : 'حالي'
}

function SearchModal({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Official | null>(null)
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const closeTimer = useRef<number | null>(null)
  const matches = useMemo(
    () => sortOfficialsByArabicName(officials.filter((item) => officialMatchesQuery(item, query))),
    [query],
  )

  function requestClose() {
    if (closingRef.current) return
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    closingRef.current = true
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      onClose()
    }, PANEL_EXIT_MS)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (selected) {
        setSelected(null)
        return
      }
      requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // Escape should use the latest close handler without cancelling the exit timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, selected])

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
  }, [])

  return createPortal(
    <div className={`search-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`search-card ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="search-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="search-title">بحث سريع</h2>
            <p className="rules-subtitle" dir="ltr">
              QUICK SEARCH
            </p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>

        {selected ? (
          <div className="search-detail">
            <button type="button" className="search-back" onClick={() => setSelected(null)}>
              رجوع للقائمة
            </button>
            <div className="search-detail-portrait">
              <img src={photoUrl(selected)} alt={displayName(selected)} />
            </div>
            <div className="search-detail-copy">
              <strong>{displayName(selected)}</strong>
              <span className="search-name-en" dir="ltr">
                {selected.nameEn}
              </span>
              <span>{selected.title}</span>
              <div className="search-detail-meta">
                <span className="search-tenure">{tenureBadge(selected)}</span>
                <span className="search-category">{selected.categoryLabel}</span>
              </div>
              {selected.hint && <p>{selected.hint}</p>}
            </div>
          </div>
        ) : (
          <>
            <label className="search-field">
              <span className="visually-hidden">ابحث عن شخصية أو منصب</span>
              <input
                id="official_query_filter"
                name="official_query_filter"
                type="search"
                inputMode="search"
                enterKeyHint="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن شخصية أو منصب..."
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-form-type="other"
              />
            </label>
            <p className="search-count">
              {matches.length === 1 ? 'شخصية واحدة' : `${matches.length} شخصية`}
            </p>
            <ul className="search-list">
              {matches.map((official) => (
                <li key={official.id}>
                  <button type="button" className="search-item" onClick={() => setSelected(official)}>
                    <img src={photoUrl(official)} alt="" />
                    <span className="search-item-copy">
                      <strong>{displayName(official)}</strong>
                      <span className="search-name-en" dir="ltr">
                        {official.nameEn}
                      </span>
                      <span>{official.title}</span>
                      <span className="search-item-meta">
                        <em>{tenureBadge(official)}</em>
                        <em>{official.categoryLabel}</em>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {matches.length === 0 && <p className="search-empty">لا توجد نتائج مطابقة</p>}
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

function BadgesModal({
  unlocked,
  discovered,
  onClose,
}: {
  unlocked: string[]
  discovered: number
  onClose: () => void
}) {
  const unlockedSet = new Set(unlocked)
  const { closing, requestClose } = useExitClose(onClose)
  return createPortal(
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`rules-card badges-card ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="badges-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="badges-title">أوسمتي</h2>
            <p className="rules-subtitle" dir="ltr">
              BADGES
            </p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <ul className="badges-list">
          {BADGES.map((badge) => {
            const open = unlockedSet.has(badge.id)
            return (
              <li key={badge.id} className={open ? 'is-open' : 'is-locked'}>
                <strong>{badge.honorific}</strong>
                <span>{badge.title}</span>
                <span>{badge.condition}</span>
                <span>{open ? 'مفتوح' : badgeProgress(badge.id, discovered) ?? 'مقفل'}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>,
    document.body,
  )
}

function BackupControls() {
  const [exportCode, setExportCode] = useState('')
  const [importCode, setImportCode] = useState('')
  const [note, setNote] = useState('')
  const [noteKind, setNoteKind] = useState<'ok' | 'bad' | ''>('')
  const [pending, setPending] = useState<Record<string, string> | null>(null)

  function showNote(message: string, kind: 'ok' | 'bad') {
    setNote(message)
    setNoteKind(kind)
  }

  return (
    <div className="backup-box">
      <label className="backup-label" htmlFor="progress-export-code">
        رمز التصدير
      </label>
      <button
        type="button"
        className="ghost-btn"
        onClick={() => {
          const next = exportProgressCode()
          setExportCode(next)
          void navigator.clipboard.writeText(next).then(
            () => showNote('نسخنا رمز التقدّم', 'ok'),
            () => showNote('انسخ الرمز يدوياً من خانة التصدير', 'ok'),
          )
        }}
      >
        تصدير الرمز
      </button>
      <textarea
        id="progress-export-code"
        value={exportCode}
        readOnly
        placeholder="يظهر رمز التصدير هنا بعد الضغط على تصدير الرمز"
        rows={3}
      />
      <label className="backup-label" htmlFor="progress-import-code">
        استيراد رمز من جهاز آخر
      </label>
      <textarea
        id="progress-import-code"
        value={importCode}
        onChange={(event) => {
          setImportCode(event.target.value)
          setPending(null)
        }}
        placeholder="الصق رمز التقدّم هنا"
        rows={3}
      />
      <button
        type="button"
        className="ghost-btn"
        onClick={() => {
          if (!importCode.trim()) {
            showNote('الصق رمز التقدّم أولاً', 'bad')
            return
          }
          const parsed = parseProgressCode(importCode)
          if (!parsed) {
            setPending(null)
            showNote('الرمز غير صالح. تأكد من لصق الرمز كاملاً.', 'bad')
            return
          }
          showNote('الرمز صالح. أكّد الاستبدال قبل الكتابة فوق تقدّم هذا الجهاز.', 'ok')
          setPending(parsed)
        }}
      >
        استيراد الرمز
      </button>
      {note && (
        <p className={`settings-help backup-note ${noteKind === 'bad' ? 'is-bad' : 'is-ok'}`} role="status">
          {note}
        </p>
      )}
      {pending && (
        <div className="backup-confirm">
          <p>هل تريد استبدال تقدّم هذا الجهاز بالرمز المستورد؟ سيُستبدل الاكتشاف والرتبة والإعدادات الحالية.</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              try {
                importProgressCode(pending)
                sessionStorage.setItem('guess-official-syria-import-note', 'تم استيراد التقدّم بنجاح')
                window.location.reload()
              } catch {
                setPending(null)
                showNote('تعذّر حفظ التقدّم المستورد على هذا الجهاز', 'bad')
              }
            }}
          >
            نعم، استبدل التقدّم
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setPending(null)
              showNote('أُلغي الاستيراد. تقدّم هذا الجهاز كما هو.', 'ok')
            }}
          >
            إلغاء
          </button>
        </div>
      )}
    </div>
  )
}

function SettingsModal({
  darkMode,
  darkPalette,
  largeFont,
  soundVolume,
  hapticsOn,
  officialSort,
  confirmExit,
  onToggleDark,
  onChangeDarkPalette,
  onChangeFont,
  onChangeVolume,
  onToggleHaptics,
  onToggleConfirmExit,
  onChangeSort,
  onClearMistakesRequest,
  onResetProgressRequest,
  onClose,
}: {
  darkMode: boolean
  darkPalette: DarkPalette
  largeFont: boolean
  soundVolume: SoundVolume
  hapticsOn: boolean
  officialSort: OfficialSort
  confirmExit: boolean
  onToggleDark: () => void
  onChangeDarkPalette: (palette: DarkPalette) => void
  onChangeFont: (large: boolean) => void
  onChangeVolume: (volume: SoundVolume) => void
  onToggleHaptics: () => void
  onToggleConfirmExit: () => void
  onChangeSort: (sort: OfficialSort) => void
  onClearMistakesRequest: () => void
  onResetProgressRequest: () => void
  onClose: () => void
}) {
  const { closing, requestClose } = useExitClose(onClose)
  return createPortal(
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`rules-card settings-card ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="settings-title">الإعدادات</h2>
            <p className="rules-subtitle" dir="ltr">SETTINGS</p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="settings-body">
          <section className="settings-section">
            <h3>المظهر الداكن والألوان</h3>
            <p className="settings-help">يفعّل الوضع الداكن ويعرض أربع لوحات ألوان، وكريمي داكن هو الافتراضي.</p>
            <div className="settings-row">
              <span>الوضع</span>
              <div className="segmented" role="group" aria-label="المظهر">
                <button type="button" className={!darkMode ? 'active' : ''} aria-pressed={!darkMode} onClick={() => darkMode && onToggleDark()}>
                  فاتح
                </button>
                <button type="button" className={darkMode ? 'active' : ''} aria-pressed={darkMode} onClick={() => !darkMode && onToggleDark()}>
                  داكن
                </button>
              </div>
            </div>
            {darkMode && (
              <div className="dark-palette-picker" role="group" aria-label="لوحة الوضع الداكن">
                <strong>لوحة الوضع الداكن</strong>
                <div className="dark-palette-grid">
                  {DARK_PALETTE_OPTIONS.map((palette) => (
                    <button
                      key={palette.id}
                      type="button"
                      className={darkPalette === palette.id ? 'active' : ''}
                      aria-pressed={darkPalette === palette.id}
                      onClick={() => onChangeDarkPalette(palette.id)}
                    >
                      <span>{palette.label}</span>
                      <em>{palette.hint}</em>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>حجم الخط</h3>
            <p className="settings-help">يختار بين خط عادي وخط أكبر ليصبح النص أوضح.</p>
            <div className="settings-row">
              <span id="settings-font-label">حجم الخط</span>
              <div className="segmented" role="group" aria-labelledby="settings-font-label">
                <button type="button" className={!largeFont ? 'active' : ''} aria-pressed={!largeFont} onClick={() => onChangeFont(false)}>
                  عادي
                </button>
                <button type="button" className={largeFont ? 'active' : ''} aria-pressed={largeFont} onClick={() => onChangeFont(true)}>
                  كبير
                </button>
              </div>
            </div>
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>مستوى صوت العود</h3>
            <p className="settings-help">يضبط صوت العود من الكتم حتى المستوى العالي.</p>
            <div className="volume-row">
              <strong>صوت العود</strong>
              <div className="volume-pills" role="group" aria-label="مستوى صوت العود">
                {([
                  [0, 'كتم'],
                  [0.25, 'هادي'],
                  [0.6, 'متوسط'],
                  [1, 'عالي'],
                ] as const).map(([value, label]) => (
                  <button
                    key={label}
                    type="button"
                    className={soundVolume === value ? 'active' : ''}
                    aria-pressed={soundVolume === value}
                    onClick={() => onChangeVolume(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>الاهتزاز والتنبيه الحسي</h3>
            <p className="settings-help">اهتزاز خفيف عند الإجابة، ويتصاعد عند بقاء 3 ثوانٍ على انتهاء الوقت.</p>
            <div className="settings-row">
              <span id="settings-haptics-label">الاهتزاز</span>
              <div className="segmented" role="group" aria-labelledby="settings-haptics-label">
                <button type="button" className={hapticsOn ? 'active' : ''} aria-pressed={hapticsOn} onClick={() => !hapticsOn && onToggleHaptics()}>
                  مفعّل
                </button>
                <button type="button" className={!hapticsOn ? 'active' : ''} aria-pressed={!hapticsOn} onClick={() => hapticsOn && onToggleHaptics()}>
                  متوقف
                </button>
              </div>
            </div>
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>تأكيد قبل الخروج من الجولة</h3>
            <p className="settings-help">يسأل قبل مغادرة الجولة حتى لا تخرج بالخطأ. عند الإيقاف يخرج مباشرة ويظهر شريط الرجوع لخمس ثوانٍ.</p>
            <div className="settings-row">
              <span id="settings-confirm-exit-label">تأكيد الخروج</span>
              <div className="segmented" role="group" aria-labelledby="settings-confirm-exit-label">
                <button type="button" className={confirmExit ? 'active' : ''} aria-pressed={confirmExit} onClick={() => !confirmExit && onToggleConfirmExit()}>
                  مفعّل
                </button>
                <button type="button" className={!confirmExit ? 'active' : ''} aria-pressed={!confirmExit} onClick={() => confirmExit && onToggleConfirmExit()}>
                  متوقف
                </button>
              </div>
            </div>
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>ترتيب الموسوعة والفئات</h3>
            <p className="settings-help">يحدّد ترتيب الأسماء في الموسوعة وفي قوائم الفئات على الصفحة الرئيسية.</p>
            <div className="settings-sort" role="group" aria-label="ترتيب الموسوعة والفئات">
              {([
                ['alpha', 'أبجدياً', 'الترتيب الأبجدي العربي، وهو الافتراضي.'],
                ['undiscovered', 'غير المكتشفين أولاً', 'تظهر الشخصيات غير المكتشفة أولاً، ثم المكتشفة أبجدياً.'],
                ['mistakes', 'الأكثر خطأً', 'تظهر الشخصيات ذات الأخطاء الأكثر أولاً، ثم أبجدياً.'],
              ] as const).map(([id, label, hint]) => (
                <button
                  key={id}
                  type="button"
                  className={officialSort === id ? 'active' : ''}
                  aria-pressed={officialSort === id}
                  onClick={() => onChangeSort(id)}
                >
                  <strong>{label}</strong>
                  <span>{hint}</span>
                </button>
              ))}
            </div>
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>مسح سجل الأخطاء فقط</h3>
            <p className="settings-help">يمسح قائمة الأخطاء وعدّاد كل شخصية فقط، من دون المساس بالرتبة أو الاكتشاف أو الأوسمة أو الإحصاءات.</p>
            <button type="button" className="reset-progress-btn" onClick={onClearMistakesRequest}>
              مسح سجل الأخطاء فقط
            </button>
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3 className="info-inline">
              نسخة احتياطية للتقدّم
              <InfoTip text="تصدّر الإحصاءات والأوسمة والاكتشاف والإعدادات كرمز يمكن نسخه. الاستيراد يستبدل تقدّم هذا الجهاز بعد التأكيد." />
            </h3>
            <p className="settings-help">انسخ الرمز واحفظه، أو الصق رمزاً من جهاز آخر. لا يوجد تسجيل دخول.</p>
            <BackupControls />
          </section>
          <hr className="settings-divider" />
          <section className="settings-section">
            <h3>تصفير التقدّم</h3>
            <p className="settings-help">يمسح النتائج والاكتشاف وسجل اليوم والجولة المحفوظة بعد التأكيد. الرتبة والأوسمة والإعدادات تبقى.</p>
            <button type="button" className="reset-progress-btn" onClick={onResetProgressRequest}>
              تصفير التقدّم
            </button>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function ExitConfirmModal({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return createPortal(
    <div className="rules-backdrop" onClick={onStay}>
      <div
        className="rules-card friend-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-confirm-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="exit-confirm-title">هل تريد الخروج من الجولة؟</h2>
            <p className="rules-subtitle">الجولة</p>
          </div>
        </div>
        <div className="friend-body">
          <p>يمكنك متابعة اللعب، أو الخروج الآن. شريط الرجوع يبقى ظاهراً لخمس ثوانٍ.</p>
          <button type="button" className="primary-btn" onClick={onStay}>
            متابعة اللعب
          </button>
          <button type="button" className="results-home-btn" onClick={onLeave}>
            خروج
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function PromotionModal({
  rank,
  onClose,
}: {
  rank: ReturnType<typeof rankForXp>
  onClose: () => void
}) {
  const [shareNote, setShareNote] = useState('')

  async function sharePromotion() {
    const text = [
      'مبروك الترقية!',
      `وصلت إلى رتبة ${rank.title} · ${rank.tier}`,
      'وجوه الدولة',
      SHARE_URL,
    ].join('\n')
    try {
      if (navigator.share) {
        await navigator.share({ title: 'مبروك الترقية!', text, url: SHARE_URL })
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setShareNote('تم نسخ الترقية')
    window.setTimeout(() => setShareNote(''), 2200)
  }

  return createPortal(
    <div className="rules-backdrop promotion-backdrop">
      <div
        className="rules-card promotion-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="promotion-title"
      >
        <div className="promotion-glow" aria-hidden="true" />
        <p className="promotion-kicker">مبروك الترقية!</p>
        <h2 id="promotion-title">{rank.title}</h2>
        <p className="promotion-tier">{rank.tier}</p>
        <RankInsignia rankId={rank.id} size={168} title={`شارة رتبة ${rank.title}`} />
        <p className="promotion-copy">بلغت {formatArabicNumber(rank.min)} إجابة صحيحة. تابع اللعب لترتقي أكثر.</p>
        {shareNote && <p className="promotion-share-note">{shareNote}</p>}
        <button type="button" className="primary-btn" onClick={() => void sharePromotion()}>
          مشاركة الترقية
        </button>
        <button type="button" className="results-home-btn" onClick={onClose}>
          متابعة
        </button>
      </div>
    </div>,
    document.body,
  )
}

function ClearMistakesModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  const { closing, requestClose } = useExitClose(onClose)
  return createPortal(
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`rules-card friend-card ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-mistakes-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="clear-mistakes-title">مسح سجل الأخطاء فقط</h2>
            <p className="rules-subtitle">الأخطاء</p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="friend-body">
          <p>هل تريد مسح سجل الأخطاء فقط؟ الرتبة والاكتشاف والأوسمة والإحصاءات تبقى كما هي.</p>
          <button type="button" className="primary-btn" onClick={onConfirm}>
            نعم، امسح الأخطاء
          </button>
          <button type="button" className="results-home-btn" onClick={requestClose}>
            إلغاء
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function ResetProgressModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  return createPortal(
    <div className="rules-backdrop" onClick={onClose}>
      <div
        className="rules-card friend-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="reset-title">تصفير التقدّم</h2>
            <p className="rules-subtitle" dir="ltr">
              RESET
            </p>
          </div>
          <button type="button" className="rules-close" onClick={onClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="friend-body">
          <p>هذا الخيار لا يعمل تلقائياً. صدّر رمز النسخة الاحتياطية أولاً إن أردت الاسترجاع لاحقاً.</p>
          <p><strong>يُصفَّر:</strong> النتائج، إحصاءات الأوضاع، الدقة، السلاسل، اكتشاف الموسوعة، سجل تحدّي اليوم، والجولة المحفوظة.</p>
          <p><strong>يبقى:</strong> الرتبة، الأوسمة وألقابها الدبلوماسية، والإعدادات والمظهر.</p>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              const code = exportProgressCode()
              void navigator.clipboard.writeText(code).catch(() => undefined)
            }}
          >
            صدّر رمز النسخة الاحتياطية أولاً
          </button>
          <button type="button" className="primary-btn" onClick={onConfirm}>
            نعم، صفّر التقدّم
          </button>
          <button type="button" className="results-home-btn" onClick={onClose}>
            تراجع
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function FriendChallengeModal({
  challenge,
  onClose,
  onStart,
}: {
  challenge: FriendChallenge
  onClose: () => void
  onStart: () => void
}) {
  return createPortal(
    <div className="rules-backdrop" onClick={onClose}>
      <div
        className="rules-card friend-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="friend-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="friend-title">تحدّي صديق</h2>
            <p className="rules-subtitle" dir="ltr">
              FRIEND CHALLENGE
            </p>
          </div>
          <button type="button" className="rules-close" onClick={onClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="friend-body">
          <p>
            صديقك حقق {challenge.score} من {challenge.total} ويتحداك بنفس الـ {challenge.total} شخصيات!
          </p>
          <button type="button" className="primary-btn" onClick={onStart}>
            ابدأ التحدّي
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function SpeedSparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <p className="stats-bar-note">العب جولتين على الأقل لرسم اتجاه السرعة.</p>
  }
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = Math.max(1, max - min)
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100
      const y = 28 - ((value - min) / span) * 22
      return `${x},${y}`
    })
    .join(' ')
  return (
    <svg className="speed-sparkline" viewBox="0 0 100 32" role="img" aria-label="اتجاه متوسط السرعة">
      <polyline fill="none" stroke="#b9a779" strokeWidth="2" points={points} />
    </svg>
  )
}

function StatsModal({
  stats,
  xp,
  discovered,
  onClose,
}: {
  stats: PersonalStats
  xp: number
  discovered: { seen: number; total: number }
  onClose: () => void
}) {
  const highlights = strongestAndWeakest(stats)
  const playerRank = rankForXp(xp)
  const accuracy = statsAccuracy(stats)
  const discoveryPercent = discovered.total ? Math.round((discovered.seen / discovered.total) * 100) : 0
  const averageMs = statsAverageMs(stats)
  const categories = (Object.keys(CATEGORY_PILL_LABELS) as Array<CategoryId | 'all'>).filter(
    (id): id is CategoryId => id !== 'all',
  )
  const { closing, requestClose } = useExitClose(onClose)
  return createPortal(
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div className={`rules-card stats-card ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-labelledby="stats-title" onClick={(event) => event.stopPropagation()}>
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="stats-title">إحصائياتي</h2>
            <p className="rules-subtitle">ملخص أدائك واكتشافك</p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">✕</button>
        </div>
        <div className="stats-body">
          <div className="stats-rank">
            <RankInsignia rankId={playerRank.id} size={52} title={playerRank.title} />
            <div>
              <strong>{playerRank.title}</strong>
              <span>{playerRank.tier} · {rankProgressLabel(playerRank)}</span>
            </div>
          </div>

          <section className="stats-section">
            <h3>الملخص العام</h3>
            <div className="stats-kpis">
              <article>
                <span>الجولات</span>
                <strong>{stats.rounds}</strong>
              </article>
              <article>
                <span>الدقة العامة</span>
                <strong>{accuracy}٪</strong>
              </article>
              <article>
                <span>الاكتشاف</span>
                <strong>{discovered.seen} من {discovered.total}</strong>
              </article>
              <article>
                <span>أفضل سلسلة</span>
                <strong>{stats.bestStreak}</strong>
              </article>
            </div>
            <div className="stats-meter">
              <div className="stats-meter-copy">
                <strong>الدقة العامة</strong>
                <b>{accuracy}٪</b>
              </div>
              <div className="stats-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={accuracy} aria-label="الدقة العامة">
                <span style={{ width: `${accuracy}%` }} />
              </div>
            </div>
            <div className="stats-meter">
              <div className="stats-meter-copy">
                <strong>اكتشاف الشخصيات</strong>
                <b>{discoveryPercent}٪</b>
              </div>
              <div className="stats-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={discoveryPercent} aria-label="اكتشاف الشخصيات">
                <span style={{ width: `${discoveryPercent}%` }} />
              </div>
            </div>
          </section>

          <hr className="stats-divider" />

          <section className="stats-section">
            <h3>دقّة الأداء حسب الفئة</h3>
            <div className="stats-highlights">
              <p>أقوى فئة: {highlights.strongest ? CATEGORY_PILL_LABELS[highlights.strongest] : 'العب جولات أكثر'}</p>
              <p>أضعف فئة: {highlights.weakest ? CATEGORY_PILL_LABELS[highlights.weakest] : 'العب جولات أكثر'}</p>
            </div>
            <ul className="stats-bars">
              {categories.map((category) => {
                const stat = stats.categories[category]
                const categoryPercent = categoryAccuracy(stat)
                return (
                  <li key={category}>
                    <div className="stats-meter-copy">
                      <strong>{CATEGORY_PILL_LABELS[category]}</strong>
                      <b>{categoryPercent}٪</b>
                    </div>
                    <div className="stats-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={categoryPercent} aria-label={CATEGORY_PILL_LABELS[category]}>
                      <span style={{ width: `${categoryPercent}%` }} />
                    </div>
                    <span className="stats-bar-note">{stat?.correct ?? 0} صحيحة من {stat?.answered ?? 0}</span>
                  </li>
                )
              })}
            </ul>
          </section>

          <hr className="stats-divider" />

          <section className="stats-section">
            <h3>أسرع وأبطأ إجاباتك</h3>
            <div className="stats-kpis stats-kpis-speed">
              <article>
                <span>أسرع إجابة</span>
                <strong>{formatSpeed(stats.fastestMs)}</strong>
              </article>
              <article>
                <span>متوسط السرعة</span>
                <strong>{formatSpeed(averageMs)}</strong>
              </article>
              <article>
                <span>أبطأ إجابة</span>
                <strong>{formatSpeed(stats.slowestMs)}</strong>
              </article>
            </div>
            <h3 className="info-inline">
              اتجاه السرعة في الجولات الأخيرة
              <InfoTip text="كل نقطة متوسط سرعة الإجابات الصحيحة في جولة حديثة. الخط الأبسط يعني ثباتاً أكبر." />
            </h3>
            <SpeedSparkline values={stats.recentSpeedMs ?? []} />
            <h3>سجل الفئات</h3>
            <ul className="stats-log">
              {categories.map((category) => {
                const stat = stats.categories[category]
                return (
                  <li key={category}>
                    <strong>{CATEGORY_PILL_LABELS[category]}</strong>
                    <span>{stat?.answered ?? 0} سؤال · {stat?.correct ?? 0} صحيحة</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function LeaderboardModal({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<LeaderboardEntry[]>(() => loadLeaderboard(60))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')

  return createPortal(
    <div className="rules-backdrop" onClick={onClose}>
      <div className="rules-card stats-card" role="dialog" aria-modal="true" aria-labelledby="board-title" onClick={(event) => event.stopPropagation()}>
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="board-title">قائمة الأفضل</h2>
            <p className="rules-subtitle" dir="ltr">TOP 10 · 60s</p>
          </div>
          <button type="button" className="rules-close" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>
        <div className="stats-body">
          <p className="hint-line">سباق الزمن 60 ثانية</p>
          {rows.length === 0 ? (
            <p className="hint-line">لا نتائج محفوظة بعد.</p>
          ) : (
            <ol className="board-list">
              {rows.map((row, index) => (
                <li key={row.id}>
                  <strong>{index + 1}</strong>
                  {editingId === row.id ? (
                    <input
                      value={draftName}
                      onChange={(event) => setDraftName(event.target.value)}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      data-form-type="other"
                      aria-label="اسم اللاعب"
                    />
                  ) : (
                    <span>{row.name}</span>
                  )}
                  <em>{row.score} · {row.accuracy}٪ · {row.date}</em>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      if (editingId === row.id) {
                        setRows(renameLeaderboardEntry(row.id, draftName, 60))
                        setEditingId(null)
                      } else {
                        setEditingId(row.id)
                        setDraftName(row.name)
                      }
                    }}
                  >
                    {editingId === row.id ? 'حفظ' : 'تعديل'}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function VersusSetupModal({
  onClose,
  onStart,
}: {
  onClose: () => void
  onStart: (names: [string, string], length: 5 | 10) => void
}) {
  const saved = loadVersusNames()
  const [first, setFirst] = useState(saved[0])
  const [second, setSecond] = useState(saved[1])
  const [length, setLength] = useState<5 | 10>(5)
  return createPortal(
    <div className="rules-backdrop" onClick={onClose}>
      <div className="rules-card stats-card" role="dialog" aria-modal="true" aria-labelledby="versus-title" onClick={(event) => event.stopPropagation()}>
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="versus-title">1 ضد 1</h2>
            <p className="rules-subtitle" dir="ltr">PASS AND PLAY</p>
          </div>
          <button type="button" className="rules-close" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>
        <form
          className="versus-form"
          onSubmit={(event) => {
            event.preventDefault()
            onStart([first, second], length)
          }}
        >
          <label>
            اللاعب 1
            <input
              name="versus_player_one"
              value={first}
              onChange={(event) => setFirst(event.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              data-form-type="other"
            />
          </label>
          <label>
            اللاعب 2
            <input
              name="versus_player_two"
              value={second}
              onChange={(event) => setSecond(event.target.value)}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              data-form-type="other"
            />
          </label>
          <div className="segmented">
            <button type="button" className={length === 5 ? 'active' : ''} onClick={() => setLength(5)}>5 أسئلة</button>
            <button type="button" className={length === 10 ? 'active' : ''} onClick={() => setLength(10)}>10 أسئلة</button>
          </div>
          <button type="submit" className="primary-btn">ابدأ دور {first.trim() || 'اللاعب 1'}</button>
        </form>
      </div>
    </div>,
    document.body,
  )
}

function VersusResults({
  names,
  first,
  secondAnswers,
  onRematch,
  onHome,
  onBack,
  backToModes,
}: {
  names: [string, string]
  first: { answers: AnswerRecord[]; score: number; accuracy: number; averageMs: number | null }
  secondAnswers: AnswerRecord[]
  onRematch: () => void
  onHome: () => void
  onBack: () => void
  backToModes: boolean
}) {
  const secondScore = secondAnswers.filter((item) => item.correct).length
  const secondAccuracy = accuracyPercent(secondScore, secondAnswers.length)
  const secondAverage = speedStats(secondAnswers).average
  let winner = 'تعادل'
  if (first.score !== secondScore) winner = first.score > secondScore ? names[0] : names[1]
  else if (first.averageMs != null && secondAverage != null && first.averageMs !== secondAverage) {
    winner = first.averageMs < secondAverage ? names[0] : names[1]
  }
  return (
    <main className="results versus-results screen-enter">
      <header className="hero-card compact">
        <p className="eyebrow">نتيجة المواجهة</p>
        <h1>{winner === 'تعادل' ? 'تعادل' : `الفائز ${winner}`}</h1>
        <p className="subtitle">🏆 مواجهة على الجوال نفسه</p>
        <div className="versus-scoreboard">
          <article>
            <strong>{names[0]}</strong>
            <span>{first.score} · {first.accuracy}٪</span>
            <em>متوسط السرعة {formatSpeed(first.averageMs)}</em>
          </article>
          <article>
            <strong>{names[1]}</strong>
            <span>{secondScore} · {secondAccuracy}٪</span>
            <em>متوسط السرعة {formatSpeed(secondAverage)}</em>
          </article>
        </div>
      </header>
      <div className="results-actions">
        <button type="button" className="primary-btn" onClick={onRematch}>مواجهة جديدة</button>
        {backToModes && (
          <button type="button" className="results-home-btn" onClick={onBack}>العودة إلى أنماط أخرى</button>
        )}
        <button type="button" className="results-home-btn" onClick={onHome}>الرجوع للصفحة الرئيسية</button>
      </div>
    </main>
  )
}

function RankLadderModal({ xp, onClose }: { xp: number; onClose: () => void }) {
  const current = rankForXp(xp)
  const { closing, requestClose } = useExitClose(onClose)
  return createPortal(
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div className={`rules-card stats-card rank-ladder-card ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ranks-title" onClick={(event) => event.stopPropagation()}>
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="ranks-title">سُلّم الرتب العسكرية</h2>
            <p className="rules-subtitle">25 إجابة صحيحة لكل رتبة</p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">✕</button>
        </div>
        <div className="stats-body rank-ladder-body">
          <p className="rank-ladder-progress">{rankProgressLabel(current)}</p>
          {RANK_TIERS.map((tier) => (
            <section key={tier} className="rank-ladder-group">
              <h3>{tier}</h3>
              {XP_RANKS.filter((item) => item.tier === tier).map((item) => {
                const unlocked = xp >= item.min
                const isCurrent = current.id === item.id
                return (
                  <article key={item.id} className={`rank-ladder-row ${unlocked ? 'is-unlocked' : ''} ${isCurrent ? 'is-current' : ''}`}>
                    <RankInsignia rankId={item.id} size={48} title={item.title} />
                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.tier}</span>
                      <em>{rankRequirementLabel(item.min)}</em>
                    </div>
                    <b>{isCurrent ? 'رتبتك الحالية' : unlocked ? 'مفتوحة' : 'مقفلة'}</b>
                  </article>
                )
              })}
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default App
