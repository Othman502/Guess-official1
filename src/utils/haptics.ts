const HAPTICS_KEY = 'guess-official-syria-haptics'

let hapticsEnabled = true

export function loadHaptics(): boolean {
  try {
    const raw = localStorage.getItem(HAPTICS_KEY)
    hapticsEnabled = raw == null ? true : raw === '1'
    return hapticsEnabled
  } catch {
    return true
  }
}

export function saveHaptics(enabled: boolean) {
  hapticsEnabled = enabled
  try {
    localStorage.setItem(HAPTICS_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function setHapticsEnabled(enabled: boolean) {
  hapticsEnabled = enabled
}

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
}

function iosSwitchTick() {
  if (typeof document === 'undefined') return
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.setAttribute('switch', '')
  input.setAttribute('aria-hidden', 'true')
  input.tabIndex = -1
  input.style.position = 'fixed'
  input.style.opacity = '0'
  input.style.pointerEvents = 'none'
  input.style.width = '1px'
  input.style.height = '1px'
  document.body.appendChild(input)
  input.click()
  window.setTimeout(() => input.remove(), 0)
}

function pulse(pattern: number | number[], iosFallback: boolean) {
  if (!hapticsEnabled) return
  if (canVibrate()) {
    navigator.vibrate(pattern)
    return
  }
  if (iosFallback) iosSwitchTick()
}

export function hapticTap() {
  pulse(15, true)
}

export function hapticCorrect() {
  pulse([20, 40, 30], true)
}

export function hapticWrong() {
  pulse([60, 40, 60], true)
}

export function hapticCountdown(second: 1 | 2 | 3) {
  if (second === 3) pulse(35, false)
  else if (second === 2) pulse(55, false)
  else pulse([70, 35, 70], false)
}
