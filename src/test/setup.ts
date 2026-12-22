import '@testing-library/jest-dom/vitest'

// Every test starts with fresh seed data and a fast, reliable "network".
// Tests that need failures or delays opt in with configureApi().
// The API is imported lazily so a test file's vi.mock() of it still applies.
beforeEach(async () => {
  localStorage.clear()
  document.documentElement.lang = 'en'
  const { configureApi, resetDb } = await import('../api')
  resetDb()
  configureApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
