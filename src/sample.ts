import type { AppState } from './types'

export function sampleState(): AppState {
  return {
    pots: [
      { id: 'wt-dal', name: 'Dal', heard: 3, goal: 5 },
      { id: 'wt-rice', name: 'Rice', heard: 5, goal: 5 },
      { id: 'wt-beans', name: 'Beans', heard: 0, goal: 7 },
    ],
  }
}
