import { useEffect, useMemo, useRef, useState } from 'react'
import { officials, photoUrl, shuffle } from './game'
import { loadMatchBestMs, saveMatchBestMs } from './records'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const BOARD_SIZE = 4
const ROUND_COUNT = 3

function formatTenths(ms: number): string {
  return `${(ms / 1000).toFixed(1)} ث`
}

function pickBoard(used: Set<string>): Official[] {
  const pool = officials.filter((item) => !used.has(item.id))
  const source = pool.length >= BOARD_SIZE ? pool : officials
  return shuffle(source).slice(0, BOARD_SIZE)
}

export function MatchScreen({
  onExit,
}: {
  onExit: () => void
}) {
  const initialBoard = useMemo(() => pickBoard(new Set()), [])
  const [round, setRound] = useState(1)
  const [board, setBoard] = useState<Official[]>(initialBoard)
  const [labels, setLabels] = useState<Official[]>(() => shuffle(initialBoard))
  const [matched, setMatched] = useState<string[]>([])
  const [selected, setSelected] = useState<{ kind: 'face' | 'label'; id: string } | null>(null)
  const [flash, setFlash] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [bestMs, setBestMs] = useState(() => loadMatchBestMs())
  const [boardDone, setBoardDone] = useState(false)
  const usedRef = useRef(new Set(initialBoard.map((item) => item.id)))
  const startedRef = useRef(0)
  const boardStartedRef = useRef(0)

  const faces = useMemo(() => board, [board])

  useEffect(() => {
    if (startedRef.current === 0) {
      startedRef.current = performance.now()
      boardStartedRef.current = performance.now()
    }
  }, [])

  useEffect(() => {
    if (boardDone) return
    const timer = window.setInterval(() => {
      setElapsedMs(performance.now() - startedRef.current)
    }, 100)
    return () => window.clearInterval(timer)
  }, [boardDone, round])

  function resetBoard(nextRound: number, freshSession: boolean) {
    if (freshSession) {
      usedRef.current = new Set()
      startedRef.current = performance.now()
      setMistakes(0)
      setElapsedMs(0)
    }
    const next = pickBoard(usedRef.current)
    for (const item of next) usedRef.current.add(item.id)
    boardStartedRef.current = performance.now()
    setRound(nextRound)
    setBoard(next)
    setLabels(shuffle(next))
    setMatched([])
    setSelected(null)
    setFlash([])
    setBoardDone(false)
  }

  function choose(kind: 'face' | 'label', id: string) {
    if (boardDone || matched.includes(id) || flash.length > 0) return
    if (!selected || selected.kind === kind) {
      setSelected({ kind, id })
      return
    }
    if (selected.id === id) {
      playCorrect()
      const nextMatched = [...matched, id]
      setMatched(nextMatched)
      setSelected(null)
      if (nextMatched.length === BOARD_SIZE) {
        const boardMs = performance.now() - boardStartedRef.current
        setBestMs(saveMatchBestMs(boardMs))
        setBoardDone(true)
        setElapsedMs(performance.now() - startedRef.current)
      }
      return
    }
    playWrong()
    setMistakes((prev) => prev + 1)
    setFlash([selected.id, id])
    setSelected(null)
    window.setTimeout(() => setFlash([]), 420)
  }

  return (
    <main className="match-screen screen-enter">
      <header className="match-bar">
        <button type="button" className="quiz-exit" onClick={onExit}>
          → رجوع
        </button>
        <strong className="match-clock" aria-live="polite">
          {formatTenths(elapsedMs)}
        </strong>
        <span>أخطاء {mistakes}</span>
      </header>
      <p className="match-meta">
        الجولة {round}/{ROUND_COUNT} · أسرع زمن قياسي {bestMs == null ? '—' : formatTenths(bestMs)}
      </p>
      <div className="match-board">
        {faces.map((official, index) => {
          const label = labels[index]
          const faceLocked = matched.includes(official.id)
          const labelLocked = label ? matched.includes(label.id) : false
          return (
            <div className="match-row" key={official.id}>
              <button
                type="button"
                className={[
                  'match-face',
                  selected?.kind === 'face' && selected.id === official.id ? 'is-selected' : '',
                  faceLocked ? 'is-locked' : '',
                  flash.includes(official.id) ? 'is-wrong' : '',
                ].join(' ')}
                onClick={() => choose('face', official.id)}
                disabled={faceLocked}
                aria-label={faceLocked ? official.name : 'صورة مسؤول'}
              >
                <img src={photoUrl(official)} alt="" />
                {faceLocked && <span className="match-check">✓</span>}
              </button>
              {label && (
                <button
                  type="button"
                  className={[
                    'match-label',
                    selected?.kind === 'label' && selected.id === label.id ? 'is-selected' : '',
                    labelLocked ? 'is-locked' : '',
                    flash.includes(label.id) ? 'is-wrong' : '',
                  ].join(' ')}
                  onClick={() => choose('label', label.id)}
                  disabled={labelLocked}
                >
                  <strong>{label.name}</strong>
                  <span>{label.title}</span>
                  {labelLocked && <span className="match-check">✓</span>}
                </button>
              )}
            </div>
          )
        })}
      </div>
      <div className="match-actions">
        {boardDone && round < ROUND_COUNT && (
          <button type="button" className="primary-btn" onClick={() => resetBoard(round + 1, false)}>
            الجولة التالية
          </button>
        )}
        {boardDone && round >= ROUND_COUNT && (
          <p className="match-done">اكتملت ٣ جولات · الزمن {formatTenths(elapsedMs)}</p>
        )}
        <button type="button" className="results-home-btn" onClick={() => resetBoard(1, true)}>
          جولة جديدة
        </button>
      </div>
    </main>
  )
}
