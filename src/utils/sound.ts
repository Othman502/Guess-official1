const SOUND_FILES = {
  correct: '/sounds/correct.wav',
  wrong: '/sounds/wrong.wav',
  tick: '/sounds/tick.wav',
  timeout: '/sounds/timeout.wav',
  promotion: '/sounds/promotion.wav',
  badge: '/sounds/badge.wav',
  tap: '/sounds/tap.wav',
  silent: '/sounds/silent.wav',
} as const

type SoundName = keyof typeof SOUND_FILES
type AudioContextCtor = typeof AudioContext

let audioContext: AudioContext | null = null
let soundEnabled = true
let soundGain = 0.6
let unlockBound = false
let unlocked = false
const players = new Map<SoundName, HTMLAudioElement>()

function contextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const webkitWindow = window as Window & { webkitAudioContext?: AudioContextCtor }
  return window.AudioContext ?? webkitWindow.webkitAudioContext ?? null
}

function getAudioContext(): AudioContext | null {
  const Ctor = contextConstructor()
  if (!Ctor) return null
  if (!audioContext) audioContext = new Ctor()
  return audioContext
}

function setPlaybackSession() {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (!session) return
  try {
    session.type = 'playback'
  } catch {
    // Older WebKit builds ignore the playback session hint.
  }
}

function player(name: SoundName): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null
  const existing = players.get(name)
  if (existing) return existing
  const audio = new Audio(SOUND_FILES[name])
  audio.preload = 'auto'
  audio.setAttribute('playsinline', 'true')
  players.set(name, audio)
  return audio
}

function applyElementVolume(audio: HTMLAudioElement) {
  audio.volume = Math.max(0, Math.min(0.6, soundGain))
  audio.muted = !soundEnabled || soundGain <= 0
}

export function preloadSounds() {
  for (const name of Object.keys(SOUND_FILES) as SoundName[]) {
    const audio = player(name)
    if (!audio) continue
    applyElementVolume(audio)
    try {
      audio.load()
    } catch {
      // Preload is best-effort until the first gesture.
    }
  }
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled
  for (const audio of players.values()) applyElementVolume(audio)
}

export function setSoundGain(gain: number) {
  soundGain = Math.max(0, Math.min(0.6, gain))
  soundEnabled = soundGain > 0
  for (const audio of players.values()) applyElementVolume(audio)
}

export function isSoundEnabled() {
  return soundEnabled
}

async function resumeContext() {
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
    try {
      await ctx.resume()
    } catch {
      // A later gesture can resume the context.
    }
  }
}

export async function unlockAudio(): Promise<void> {
  setPlaybackSession()
  preloadSounds()
  const ctx = getAudioContext()
  if (ctx) {
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      try {
        await ctx.resume()
      } catch {
        // Keep trying on the next gesture.
      }
    }
    try {
      const buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(0)
    } catch {
      // Silent buffer unlock is optional when HTML audio is available.
    }
  }
  const silent = player('silent')
  if (silent) {
    try {
      silent.muted = true
      await silent.play()
      silent.pause()
      silent.currentTime = 0
      silent.muted = !soundEnabled
      unlocked = true
    } catch {
      // iOS may still require the gesture that called unlockAudio.
    }
  }
}

function resumeIfNeeded() {
  if (document.visibilityState === 'hidden') return
  void resumeContext()
  if (unlocked) void unlockAudio()
}

export function bindAudioUnlock() {
  if (unlockBound || typeof window === 'undefined') return
  unlockBound = true
  setPlaybackSession()
  const unlock = () => {
    if (!unlocked) void unlockAudio()
    else void resumeContext()
  }
  window.addEventListener('touchend', unlock, { passive: true })
  window.addEventListener('click', (event) => {
    unlock()
    const target = event.target
    if (target instanceof Element && target.closest('button, a, .choice')) playTap()
  })
  window.addEventListener('pointerup', unlock)
  window.addEventListener('keydown', unlock)
  document.addEventListener('visibilitychange', resumeIfNeeded)
  window.addEventListener('pageshow', resumeIfNeeded)
}

function playNamed(name: SoundName) {
  if (!soundEnabled || soundGain <= 0) return
  setPlaybackSession()
  const audio = player(name)
  if (!audio) return
  applyElementVolume(audio)
  try {
    audio.pause()
    audio.currentTime = 0
  } catch {
    // Some browsers throw if the element is not ready yet.
  }
  const attempt = audio.play()
  if (attempt) {
    void attempt.catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      void unlockAudio().then(() => {
        applyElementVolume(audio)
        return audio.play()
      }).catch(() => undefined)
    })
  }
}

export function playCorrect() {
  playNamed('correct')
}

export function playWrong() {
  playNamed('wrong')
}

export function playTimeout() {
  playNamed('timeout')
}

export function playTimerTick(_isLastSecond: boolean) {
  playNamed('tick')
}

export function playPromotion() {
  playNamed('promotion')
}

export function playBadge() {
  playNamed('badge')
}

export function playTap() {
  playNamed('tap')
}
