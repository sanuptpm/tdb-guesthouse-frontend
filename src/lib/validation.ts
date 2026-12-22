export const MAX_ROOMS_PER_BOOKING = 10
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

/** Most rooms one booking may take, given what is left. */
export function maxBookableRooms(remainingRooms: number): number {
  return Math.max(0, Math.min(remainingRooms, MAX_ROOMS_PER_BOOKING))
}

export interface BookingFormValues {
  name: string
  phone: string
  rooms: string
}

export type BookingFormErrors = Partial<Record<keyof BookingFormValues, string>>

export function validateBookingForm(values: BookingFormValues, remainingRooms: number): BookingFormErrors {
  const errors: BookingFormErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Enter your name.'
  } else if (!isValidName(values.name)) {
    errors.name = `Name must be ${NAME_MIN_LENGTH}–${NAME_MAX_LENGTH} characters.`
  }

  if (!values.phone.trim()) {
    errors.phone = 'Enter your phone number.'
  } else if (!isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  }

  const max = maxBookableRooms(remainingRooms)
  const rooms = Number(values.rooms)
  if (!values.rooms.trim()) {
    errors.rooms = 'Enter the number of rooms.'
  } else if (!Number.isInteger(rooms) || rooms < 1) {
    errors.rooms = 'Enter a whole number of at least 1.'
  } else if (rooms > remainingRooms) {
    errors.rooms = `Only ${remainingRooms} ${remainingRooms === 1 ? 'room is' : 'rooms are'} left.`
  } else if (rooms > max) {
    errors.rooms = `You can book at most ${max} rooms at a time.`
  }

  return errors
}
