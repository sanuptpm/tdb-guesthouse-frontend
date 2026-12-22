import type { TFunction } from 'i18next'
import { i18n } from '@/shared/i18n/setup'
import { isValidName, isValidPhone, NAME_MAX_LENGTH, NAME_MIN_LENGTH } from '@/shared/lib/validation'

export const MAX_ROOMS_PER_BOOKING = 10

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
