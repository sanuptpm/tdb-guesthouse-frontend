import type { TFunction } from 'i18next'
import { i18n } from '@/shared/i18n/setup'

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

/** Validate the booking form. Messages are in the given language (English by default). */
export function validateBookingForm(
  values: BookingFormValues,
  remainingRooms: number,
  t: TFunction = i18n.getFixedT('en'),
): BookingFormErrors {
  const errors: BookingFormErrors = {}

  if (!values.name.trim()) {
    errors.name = t('nameRequired')
  } else if (!isValidName(values.name)) {
    errors.name = t('nameLength', { min: NAME_MIN_LENGTH, max: NAME_MAX_LENGTH })
  }

  if (!values.phone.trim()) {
    errors.phone = t('phoneRequired')
  } else if (!isValidPhone(values.phone)) {
    errors.phone = t('phoneInvalid')
  }

  const max = maxBookableRooms(remainingRooms)
  const rooms = Number(values.rooms)
  if (!values.rooms.trim()) {
    errors.rooms = t('roomsRequired')
  } else if (!Number.isInteger(rooms) || rooms < 1) {
    errors.rooms = t('roomsWholeNumber')
  } else if (rooms > remainingRooms) {
    errors.rooms = t('roomsOnlyLeft', { count: remainingRooms })
  } else if (rooms > max) {
    errors.rooms = t('roomsMax', { max })
  }

  return errors
}
