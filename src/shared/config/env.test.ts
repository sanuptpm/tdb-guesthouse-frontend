import { readApiConfigFromEnv } from './env'

describe('readApiConfigFromEnv', () => {
  it('reads numbers from the VITE_API_* variables', () => {
    expect(
      readApiConfigFromEnv({ VITE_API_FAILURE_RATE: '0.5', VITE_API_MIN_DELAY_MS: '0', VITE_API_MAX_DELAY_MS: '100' }),
    ).toEqual({ failureRate: 0.5, minDelayMs: 0, maxDelayMs: 100 })
  })

  it('leaves out unset, empty and invalid values, so the defaults stay', () => {
    expect(readApiConfigFromEnv({ VITE_API_FAILURE_RATE: '', VITE_API_MIN_DELAY_MS: 'abc' })).toEqual({})
  })
})
