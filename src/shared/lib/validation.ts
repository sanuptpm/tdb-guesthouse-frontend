/** Rules for a devotee's name and Indian mobile number, used by the app and the mock server alike. */
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 60

/** Strip spaces, dashes and an Indian country/trunk prefix: '+91 98765 43210' → '9876543210'. */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[\s-]/g, '').replace(/^\+/, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

/** Indian mobile number: 10 digits starting with 6–9. */
export function isValidPhone(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizePhone(raw))
}

export function isValidName(raw: string): boolean {
  const name = raw.trim()
  return name.length >= NAME_MIN_LENGTH && name.length <= NAME_MAX_LENGTH
}
