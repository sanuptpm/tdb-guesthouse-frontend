import { cloneElement, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactElement } from 'react'
import type { Booking, RoomType } from '@/api'
import { useT } from '@/shared/i18n'
import { errorMessage } from '@/shared/lib/format'
import { NAME_MAX_LENGTH, normalizePhone } from '@/shared/lib/validation'
import {
  maxBookableRooms,
  validateBookingForm,
  type BookingFormErrors,
  type BookingFormValues,
} from '../model/bookingForm'
import { useCreateBookingMutation } from '../api'

interface BookingFormProps {
  room: RoomType
  /** False once the room type is fully booked or its check-in time has passed. */
  bookable: boolean
  onBooked: (booking: Booking) => void
}

const EMPTY_VALUES: BookingFormValues = { name: '', phone: '', rooms: '1' }

const inputClass =
  'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 shadow-sm placeholder:text-stone-500 hover:border-maroon-700 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50'

export function BookingForm({ room, bookable, onBooked }: BookingFormProps) {
  const t = useT()
  const [values, setValues] = useState<BookingFormValues>(EMPTY_VALUES)
  // What went wrong is stored, not its text: messages are produced on each render,
  // so they follow the language if the devotee switches it.
  const [showErrors, setShowErrors] = useState(false)
  const [submitError, setSubmitError] = useState<{ error: unknown } | null>(null)
  const [createBooking, { isLoading: isBooking }] = useCreateBookingMutation()
  // Set synchronously on submit. `isBooking` only updates after a re-render, so a
  // second tap in the same moment would get past a check on state alone.
  const inFlight = useRef(false)
  // Idempotency key of each failed attempt, by its booking details. Submitting the same
  // details again reuses the key, so if the failed request actually reached the server
  // it returns that booking instead of booking twice. Matching on the details (not
  // clearing on every edit) keeps "edit a field, then change it back" a safe retry.
  const [failedAttemptKeys, setFailedAttemptKeys] = useState<Record<string, string>>({})
  const details = bookingDetails(room, values)
  const retryKey = failedAttemptKeys[details]
  // A retry must stay possible even if refreshed availability now looks too low:
  // the missing rooms may be the devotee's own booking from the failed attempt.
  const canSubmit = bookable || retryKey !== undefined
  const maxRooms = maxBookableRooms(room.remainingRooms)
  // On a retry the server checks availability (and recognises the key), not the client.
  const roomLimit = retryKey !== undefined ? Number.POSITIVE_INFINITY : room.remainingRooms
  // Once shown, errors update as the devotee types, and disappear when fixed.
  const errors: BookingFormErrors = showErrors ? validateBookingForm(values, roomLimit, t) : {}

  function update(field: keyof BookingFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || !canSubmit) return
    setSubmitError(null)
    const validationErrors = validateBookingForm(values, roomLimit, t)
    setShowErrors(true)
    const firstInvalid = (['name', 'phone', 'rooms'] as const).find((field) => validationErrors[field])
    if (firstInvalid) {
      // Take the devotee to the problem; its error is read out via aria-describedby.
      document.getElementById(`booking-${firstInvalid}`)?.focus()
      return
    }

    const idempotencyKey = retryKey ?? crypto.randomUUID()
    inFlight.current = true
    try {
      const booking = await createBooking({
        guestHouseId: room.guestHouseId,
        roomTypeId: room.id,
        date: room.date,
        name: values.name.trim(),
        phone: normalizePhone(values.phone),
        rooms: Number(values.rooms),
        idempotencyKey,
      }).unwrap()
      setFailedAttemptKeys({})
      setShowErrors(false) // the emptied form is not an error
      setValues(EMPTY_VALUES)
      onBooked(booking)
    } catch (error) {
      // Keep what the devotee typed, and the key for these details, so they can try again.
      setSubmitError({ error })
      setFailedAttemptKeys((prev) => ({ ...prev, [details]: idempotencyKey }))
    } finally {
      inFlight.current = false
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2"
    >
      <h3 className="text-lg font-bold text-maroon-800 sm:col-span-2">{t('bookRoomType', { roomType: room.name })}</h3>

      <Field id="booking-name" label={t('name')} error={errors.name} className="sm:col-span-2">
        <input
          type="text"
          autoComplete="name"
          placeholder={t('namePlaceholder')}
          maxLength={NAME_MAX_LENGTH}
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field id="booking-phone" label={t('phone')} hint={t('phoneHint')} error={errors.phone}>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={t('phonePlaceholder')}
          value={values.phone}
          onChange={(e) => update('phone', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field id="booking-rooms" label={t('rooms')} hint={t('roomsHint', { max: maxRooms })} error={errors.rooms}>
        <input
          type="number"
          inputMode="numeric"
          placeholder={t('roomsPlaceholder')}
          min={1}
          max={maxRooms}
          step={1}
          value={values.rooms}
          onChange={(e) => update('rooms', e.target.value)}
          className={inputClass}
        />
      </Field>

      {/* Always rendered, so the failure is announced reliably when it appears. */}
      <div role="alert" className="-my-2 sm:col-span-2">
        {submitError && (
          <p className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-800">
            {t('bookingFailed')} {errorMessage(submitError.error, t)}
          </p>
        )}
      </div>

      {!canSubmit && (
        <p className="text-sm font-medium text-red-700 sm:col-span-2">{t('roomNoLongerBookable')}</p>
      )}

      <button
        type="submit"
        disabled={isBooking || !canSubmit}
        className="justify-self-start rounded-lg bg-maroon-700 px-8 py-2.5 font-semibold text-white shadow hover:bg-maroon-800 disabled:cursor-not-allowed disabled:bg-stone-400 sm:col-span-2"
      >
        {isBooking ? t('booking') : t('book')}
      </button>
    </form>
  )
}

/** The booking a submit would request, normalised the way the server stores it. */
function bookingDetails(room: RoomType, values: BookingFormValues): string {
  return JSON.stringify([
    room.guestHouseId,
    room.id,
    room.date,
    values.name.trim(),
    normalizePhone(values.phone),
    Number(values.rooms),
  ])
}

interface FieldProps {
  id: string
  label: string
  hint?: string
  error?: string
  className?: string
  children: ReactElement<InputHTMLAttributes<HTMLInputElement>>
}

/** Label + input + hint/error, wired up with htmlFor / aria-describedby / aria-invalid. */
function Field({ id, label, hint, error, className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold text-stone-700">
        {label}
      </label>
      {hint && (
        <span id={hintId} className="block text-xs text-stone-600">
          {hint}
        </span>
      )}
      {cloneElement(children, { id, 'aria-describedby': describedBy, 'aria-invalid': !!error })}
      {error && (
        <span id={errorId} className="mt-1 block text-sm text-red-700">
          {error}
        </span>
      )}
    </div>
  )
}
