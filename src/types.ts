export type Pot = {
  id: string
  name: string
  heard: number
  goal: number
}

export type AppState = {
  pots: Pot[]
}

export function uid(): string {
  return crypto.randomUUID()
}

export function emptyState(): AppState {
  return { pots: [] }
}

export function isNonempty(state: AppState): boolean {
  return state.pots.length > 0
}

export function isDone(pot: Pot): boolean {
  return pot.goal > 0 && pot.heard >= pot.goal
}
