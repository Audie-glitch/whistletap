import { isDone, uid, type AppState, type Pot } from './types'

export function countsOf(state: AppState) {
  const pots = state.pots.length
  const done = state.pots.filter(isDone).length
  const heard = state.pots.reduce((sum, pot) => sum + pot.heard, 0)
  return { pots, done, heard }
}

export function headerTotals(counts: { pots: number; done: number }) {
  return `${counts.pots} ${counts.pots === 1 ? 'pot' : 'pots'} · ${counts.done} done`
}

export function makePot(name: string, goalRaw: string): Pot | null {
  const nameTrim = name.trim()
  const goal = Number.parseInt(goalRaw, 10)
  if (!nameTrim || !Number.isFinite(goal) || goal < 1) return null
  return { id: uid(), name: nameTrim, heard: 0, goal }
}

export function addPot(state: AppState, pot: Pot): AppState {
  return { ...state, pots: [pot, ...state.pots] }
}

export function dropPot(state: AppState, id: string): AppState {
  return { ...state, pots: state.pots.filter((pot) => pot.id !== id) }
}

export function tapPot(state: AppState, id: string): AppState {
  return {
    ...state,
    pots: state.pots.map((pot) => (pot.id === id ? { ...pot, heard: pot.heard + 1 } : pot)),
  }
}
