import { emptyState, type AppState, type Pot } from './types'
import { sampleState } from './sample'

export const STORAGE_KEY = 'whistletap-v1'

function isPot(value: unknown): value is Pot {
  if (!value || typeof value !== 'object') return false
  const p = value as Pot
  return typeof p.id === 'string' && typeof p.name === 'string' && Number.isFinite(p.heard) && Number.isFinite(p.goal)
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return sampleState()
    const parsed = JSON.parse(raw) as AppState
    if (!Array.isArray(parsed.pots) || !parsed.pots.every(isPot)) return sampleState()
    return { pots: parsed.pots }
  } catch {
    return sampleState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export { emptyState }
