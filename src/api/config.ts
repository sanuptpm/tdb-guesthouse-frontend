export interface ApiConfig {
  /** Probability (0–1) that a call fails with a network error. */
  failureRate: number
  /**
   * Share (0–1) of failed write calls that fail *after* the server has applied them,
   * i.e. the request arrived but the response was lost on the way back.
   */
  lostResponseShare: number
  minDelayMs: number
  maxDelayMs: number
}

export const DEFAULT_API_CONFIG: Readonly<ApiConfig> = {
  failureRate: 0.2,
  lostResponseShare: 0.5,
  minDelayMs: 200,
  maxDelayMs: 1500,
}

export const apiConfig: ApiConfig = { ...DEFAULT_API_CONFIG }

/** Change the simulated network behaviour, e.g. to make tests deterministic. */
export function configureApi(overrides: Partial<ApiConfig>): void {
  Object.assign(apiConfig, overrides)
}

export function resetApiConfig(): void {
  Object.assign(apiConfig, DEFAULT_API_CONFIG)
}
