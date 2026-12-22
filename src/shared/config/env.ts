import { configureApi, type ApiConfig } from '@/api'

/**
 * Settings that differ per environment come from Vite env variables (see
 * .env.example), not from code. Unset values keep the defaults from the brief.
 */
function numberFromEnv(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

export function readApiConfigFromEnv(env: Record<string, string | undefined> = import.meta.env): Partial<ApiConfig> {
  const config: Partial<ApiConfig> = {
    failureRate: numberFromEnv(env.VITE_API_FAILURE_RATE),
    minDelayMs: numberFromEnv(env.VITE_API_MIN_DELAY_MS),
    maxDelayMs: numberFromEnv(env.VITE_API_MAX_DELAY_MS),
  }
  return Object.fromEntries(Object.entries(config).filter(([, v]) => v !== undefined))
}

export function applyEnvConfig(): void {
  configureApi(readApiConfigFromEnv())
}
