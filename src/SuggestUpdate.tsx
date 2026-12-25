import { useState } from 'react'

const TEMPLATE = 'مرحباً عثمان، بخصوص لعبة وجوه الدولة:\n'
const DM_HREF = `https://x.com/messages/compose?recipient_id=99777530&text=${encodeURIComponent(TEMPLATE)}`
const SHARE_INVITE = 'جرّب وجوه الدولة: خمّن الشخصيات السورية من الصور والمناصب الموثّقة.'

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = value
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch {
      return false
    }
  }
}

function useBriefToast() {
  const [toast, setToast] = useState('')

  function showToast(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  return { toast, showToast }
}

function FooterToast({ message }: { message: string }) {
  if (!message) return null
  return (
    <div className="share-toast" role="status">
      {message}
    </div>
  )
}

function ShareIcon() {
  return (
    <svg className="footer-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18 16.1c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 0 0 18 7.9a3 3 0 1 0-3-3c0 .24.04.47.09.7L8.04 9.81A2.99 2.99 0 0 0 6 9a3 3 0 1 0 0 6c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65a2.92 2.92 0 1 0 2.92-2.9z"
      />
    </svg>
  )
}

function XIcon() {
  return (
    <svg className="footer-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  )
}

export function SuggestUpdate() {
  const { toast, showToast } = useBriefToast()

  function onContact(event: { preventDefault: () => void }) {
    void copyText(TEMPLATE).then((ok) => {
      if (ok) showToast('نسخنا لك نموذج الاقتراح')
    })
    if (!navigator.onLine) {
      event.preventDefault()
      showToast('لا يوجد اتصال. نسخنا نموذج الاقتراح')
    }
  }

  return (
    <>
      <a className="suggest-link" href={DM_HREF} target="_blank" rel="noreferrer" onClick={onContact}>
        <XIcon />
        <span>
          تواصل واقتراح عبر الخاص (<bdi dir="ltr">@liuxnc</bdi>)
        </span>
      </a>
      <FooterToast message={toast} />
    </>
  )
}

export function ShareGameButton() {
  const { toast, showToast } = useBriefToast()

  async function shareGame() {
    const url = window.location.origin
    try {
      if (navigator.share) {
        await navigator.share({ title: 'وجوه الدولة', text: SHARE_INVITE, url })
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
    const copied = await copyText(url)
    if (copied) showToast('نسخنا رابط اللعبة')
  }

  return (
    <>
      <button type="button" className="share-game-btn" onClick={() => void shareGame()}>
        <ShareIcon />
        <span>شارك اللعبة</span>
      </button>
      <FooterToast message={toast} />
    </>
  )
}
