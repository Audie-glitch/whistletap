import { useEffect, useMemo, useRef, useState } from 'react'
import { addPot, countsOf, dropPot, headerTotals, makePot, tapPot } from './engine'
import { sampleState } from './sample'
import { STORAGE_KEY, loadState, saveState } from './storage'
import { emptyState, isDone, isNonempty } from './types'
import './App.css'

type Pending = { kind: 'none' } | { kind: 'clear' } | { kind: 'remove'; id: string }
type Notice = { text: string; tone: 'warn' | 'ok' } | null

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#1a120e" />
      <ellipse cx="16" cy="22.4" rx="8.2" ry="3.2" fill="#2a1c14" stroke="#d48a4a" strokeWidth="1.15" />
      <path d="M8.4 22.2c0-6.4 3.2-10.6 7.6-10.6s7.6 4.2 7.6 10.6" fill="#2a1c14" stroke="#d48a4a" strokeWidth="1.15" />
      <path d="M16 8.4v2.8" stroke="#e0b060" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12.2 9.6c1.4-1.2 6.2-1.2 7.6 0" stroke="#e0b060" strokeWidth="1.15" fill="none" />
      <circle cx="23.6" cy="14.6" r="1.5" fill="#e0b060" />
    </svg>
  )
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [pending, setPending] = useState<Pending>({ kind: 'none' })
  const [notice, setNotice] = useState<Notice>(null)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('5')
  const pendingRef = useRef<Pending>({ kind: 'none' })
  const counts = useMemo(() => countsOf(state), [state])

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (pending.kind === 'none') return
    const timer = window.setTimeout(() => {
      pendingRef.current = { kind: 'none' }
      setPending({ kind: 'none' })
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function flash(text: string, tone: 'warn' | 'ok' = 'warn') {
    setNotice({ text, tone })
  }

  function resetPending() {
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
  }

  function loadSample() {
    setState(sampleState())
    setName('')
    setGoal('5')
    resetPending()
    flash('Sample pot loaded. 3 pots · 1 done.', 'ok')
  }

  function requestClear() {
    if (pendingRef.current.kind === 'clear') {
      confirmClear()
      return
    }
    if (!isNonempty(state)) return
    pendingRef.current = { kind: 'clear' }
    setPending({ kind: 'clear' })
    flash('Click Empty pot to clear.')
  }

  function confirmClear(event?: { preventDefault?: () => void; stopPropagation?: () => void }) {
    event?.preventDefault?.()
    event?.stopPropagation?.()
    setState(emptyState())
    setName('')
    setGoal('5')
    pendingRef.current = { kind: 'none' }
    setPending({ kind: 'none' })
    flash('Pot emptied.', 'ok')
  }

  function requestRemove(id: string) {
    if (pendingRef.current.kind === 'remove' && pendingRef.current.id === id) {
      setState((prev) => dropPot(prev, id))
      resetPending()
      return
    }
    pendingRef.current = { kind: 'remove', id }
    setPending({ kind: 'remove', id })
  }

  function submitPot() {
    const pot = makePot(name, goal)
    if (!pot) {
      flash('Name the pot and a whistle goal.')
      return
    }
    setState((prev) => addPot(prev, pot))
    setName('')
    flash('Pot on the stove.', 'ok')
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <Mark />
          <div>
            <h1>WhistleTap</h1>
            <p className="tag">Count the whistles.</p>
          </div>
        </div>
        <div className="tools">
          <button type="button" className="ghost" data-testid="sample" onClick={loadSample}>
            Sample
          </button>
          <button
            type="button"
            className="ghost danger"
            data-testid="clear"
            disabled={!isNonempty(state)}
            onClick={requestClear}
          >
            Clear
          </button>
        </div>
      </header>

      {pending.kind === 'clear' ? (
        <button
          type="button"
          className="empty-bar"
          data-testid="empty-pot"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          Empty pot
        </button>
      ) : notice ? (
        <div className={`notice ${notice.tone}`}>{notice.text}</div>
      ) : null}

      {pending.kind === 'clear' && notice ? (
        <button
          type="button"
          className={`notice ${notice.tone}`}
          data-testid="empty-pot-hint"
          onMouseDown={confirmClear}
          onPointerDown={confirmClear}
          onClick={confirmClear}
        >
          {notice.text}
        </button>
      ) : null}

      <p className="blurb">
        Tap each whistle. No mic, no speaker, no cloud.
        Stays on this machine under {STORAGE_KEY}.
      </p>

      <ul className="counts" aria-label={headerTotals(counts)} data-testid="counts">
        <li>
          <strong data-testid="count-pots">{counts.pots}</strong> {counts.pots === 1 ? 'pot' : 'pots'}
        </li>
        <li className="open">
          <strong data-testid="count-done">{counts.done}</strong> done
        </li>
        <li>
          <strong data-testid="count-heard">{counts.heard}</strong> heard
        </li>
      </ul>

      <section className="composer">
        <p className="kicker">Put a pot on</p>
        <form
          className="gate-form"
          onSubmit={(event) => {
            event.preventDefault()
            submitPot()
          }}
        >
          <label>
            What is cooking
            <input value={name} onChange={(event) => setName(event.target.value)} data-testid="name" placeholder="Dal" />
          </label>
          <label>
            Whistle goal
            <input value={goal} onChange={(event) => setGoal(event.target.value)} data-testid="goal" inputMode="numeric" />
          </label>
          <button type="submit" className="solid wide" data-testid="add" disabled={!name.trim()}>
            Add pot
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">Stove</p>
          <p className="hint">Tap a whistle. Two-click remove.</p>
        </div>
        {state.pots.length === 0 ? (
          <p className="empty">No pots yet.</p>
        ) : (
          <ul className="list" data-testid="pots">
            {state.pots.map((pot) => {
              const done = isDone(pot)
              const armed = pending.kind === 'remove' && pending.id === pot.id
              return (
                <li key={pot.id} className={`card${done ? ' open' : ''}`}>
                  <div>
                    <p className="name">{pot.name}</p>
                    <p className="habit">
                      {pot.heard} / {pot.goal} whistles
                    </p>
                  </div>
                  <div className="row">
                    <button
                      type="button"
                      className={`tiny${done ? ' yes on' : ''}`}
                      data-testid={`tap-${pot.id}`}
                      onClick={() => setState((prev) => tapPot(prev, pot.id))}
                    >
                      {done ? 'Heard' : 'Whistle'}
                    </button>
                    <button type="button" className={`tiny danger${armed ? ' warn' : ''}`} onClick={() => requestRemove(pot.id)}>
                      {armed ? 'Sure?' : 'Remove'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="foot">Local only. No mic, no cloud. Count the whistles. · {STORAGE_KEY}</p>
    </div>
  )
}
