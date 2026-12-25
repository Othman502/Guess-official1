import { useState } from 'react'

const TEMPLATE = 'مرحباً عثمان، بخصوص لعبة وجوه الدولة:\n'
const DM_HREF = `https://x.com/messages/compose?recipient_id=99777530&text=${encodeURIComponent(TEMPLATE)}`

export function SuggestUpdate() {
  const [copied, setCopied] = useState(false)

  async function copyTemplate() {
    try {
      await navigator.clipboard.writeText(TEMPLATE)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="suggest-update">
      <a className="suggest-link" href={DM_HREF} target="_blank" rel="noreferrer">
        تواصل واقتراح عبر الخاص (@liuxnc)
      </a>
      <button type="button" className="suggest-copy" onClick={() => void copyTemplate()}>
        {copied ? 'تم نسخ القالب' : 'نسخ القالب'}
      </button>
    </div>
  )
}
