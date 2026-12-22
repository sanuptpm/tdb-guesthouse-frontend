import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { setupStore, type AppStore } from '../store'

/** Render with a fresh Redux store, so cached API data never leaks between tests. */
export function renderWithStore(ui: ReactElement, { store = setupStore(), ...options }: { store?: AppStore } & RenderOptions = {}) {
  return { store, ...render(<Provider store={store}>{ui}</Provider>, options) }
}
