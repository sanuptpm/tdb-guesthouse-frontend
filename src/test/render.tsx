import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { setupStore, type AppStore } from '@/app/store'

interface Options extends RenderOptions {
  store?: AppStore
  /** Starting URL, e.g. '/?house=pamba&night=2026-12-25'. */
  route?: string
}

/**
 * Render with a fresh Redux store and an in-memory router. Returns the router so
 * tests can read the URL or go back (router.navigate(-1)).
 */
export function renderWithProviders(ui: ReactElement, { store = setupStore(), route = '/', ...options }: Options = {}) {
  const router = createMemoryRouter([{ path: '*', element: ui }], { initialEntries: [route] })
  return {
    store,
    router,
    ...render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
      options,
    ),
  }
}
