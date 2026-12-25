const ATTACK_SECONDS = 0.006
const HARMONICS = [
  { ratio: 1, gain: 0.55, decayBoost: 0 },
  { ratio: 2, gain: 0.3, decayBoost: 4 },
  { ratio: 3, gain: 0.18, decayBoost: 8 },
  { ratio: 4, gain: 0.09, decayBoost: 12 },
] as const

type AudioContextCtor = typeof AudioContext

let audioContext: AudioContext | null = null
let soundEnabled = true
let soundGain = 0.6
let unlockBound = false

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

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled
}

export function setSoundGain(gain: number) {
  soundGain = Math.max(0, Math.min(1, gain))
  soundEnabled = soundGain > 0
}

export function isSoundEnabled() {
  return soundEnabled
}

export async function unlockAudio(): Promise<void> {
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume()
    } catch {
      return
    }
  }
  try {
    const buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start(0)
  } catch {
    // A blocked context stays silent until the next user gesture.
  }
}

export function bindAudioUnlock() {
  if (unlockBound || typeof window === 'undefined') return
  unlockBound = true
  const unlock = () => {
    void unlockAudio()
  }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('touchstart', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
}

function playOudNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  decayRate: number,
  peakGain: number,
) {
  const start = ctx.currentTime + startOffset
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, start)
  master.gain.exponentialRampToValueAtTime(Math.max(peakGain, 0.0001), start + ATTACK_SECONDS)
  master.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  master.connect(ctx.destination)

  for (const harmonic of HARMONICS) {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    const harmonicDecay = decayRate + harmonic.decayBoost
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(freq * harmonic.ratio, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(harmonic.gain, start + ATTACK_SECONDS)
    gain.gain.setTargetAtTime(0.0001, start + ATTACK_SECONDS, 1 / harmonicDecay)
    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.04)
  }
}

function withAudio(play: (ctx: AudioContext) => void) {
  if (!soundEnabled) return
  const ctx = getAudioContext()
  if (!ctx) return
  const start = () => {
    if (!soundEnabled || ctx.state !== 'running') return
    play(ctx)
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().then(start).catch(() => undefined)
    return
  }
  start()
}

export function playCorrect() {
  withAudio((ctx) => {
    playOudNote(ctx, 293.66, 0, 0.4, 5, 0.26 * soundGain)
    playOudNote(ctx, 369.99, 0.1, 0.4, 5, 0.28 * soundGain)
    playOudNote(ctx, 440.0, 0.2, 0.55, 4, 0.32 * soundGain)
  })
}

export function playWrong() {
  withAudio((ctx) => {
    playOudNote(ctx, 220.0, 0, 0.32, 6.5, 0.28 * soundGain)
    playOudNote(ctx, 185.0, 0.1, 0.4, 6, 0.28 * soundGain)
  })
}

export function playTimerTick(isLastSecond: boolean) {
  withAudio((ctx) => {
    if (isLastSecond) playOudNote(ctx, 739.99, 0, 0.1, 28, 0.24 * soundGain)
    else playOudNote(ctx, 587.33, 0, 0.07, 35, 0.18 * soundGain)
  })
}
