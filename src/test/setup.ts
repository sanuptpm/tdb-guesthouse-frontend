import '@testing-library/jest-dom/vitest'
import { configureApi, resetDb } from '../api'

// Every test starts with fresh seed data and a fast, reliable "network".
// Tests that need failures or delays opt in with configureApi().
beforeEach(() => {
  resetDb()
  configureApi({ failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})
