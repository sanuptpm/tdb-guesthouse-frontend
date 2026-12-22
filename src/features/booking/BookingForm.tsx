import { cloneElement, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactElement } from 'react'
import type { Booking, RoomType } from '../../api'
import { errorMessage } from '../../lib/format'
import {
  maxBookableRooms,
  NAME_MAX_LENGTH,
  normalizePhone,
  validateBookingForm,
  type BookingFormErrors,
  type BookingFormValues,
} from '../../lib/validation'
import { useCreateBookingMutation } from '../../store/apiSlice'

interface BookingFormProps {
  room: RoomType
  /** False once the room type is fully booked or its check-in time has passed. */
  bookable: boolean
  onBooked: (booking: Booking) => void
}

const EMPTY_VALUES: BookingFormValues = { name: '', phone: '', rooms: '1' }

const inputClass = 'mt-1 block w-full rounded border border-gray-400 p-2 aria-[invalid=true]:border-red-600'

export function BookingForm({ room, bookable, onBooked }: BookingFormProps) {
  const [values, setValues] = useState<BookingFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<BookingFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [createBooking, { isLoading: isBooking }] = useCreateBookingMutation()
  // Set synchronously on submit. `isBooking` only updates after a re-render, so a
  // second tap in the same moment would get past a check on state alone.
  const inFlight = useRef(false)
  // One key per booking attempt. Kept across retries so the server can recognise a
  // retry of a request that already reached it; replaced once the details change.
  const attemptKey = useRef<string | null>(null)
  // True after a failed submit whose key is kept. Its retry must stay possible even
  // if refreshed availability now looks too low: the first request may have
  // succeeded, and those missing rooms may be the devotee's own booking.
  const [canRetry, setCanRetry] = useState(false)
  const canSubmit = bookable || canRetry
  const maxRooms = maxBookableRooms(room.remainingRooms)

  function update(field: keyof BookingFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    attemptKey.current = null
    setCanRetry(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || !canSubmit) return
    setSubmitError(null)
    // On a retry the server checks availability (and recognises the key), not the client.
    const retrying = attemptKey.current !== null
    const validationErrors = validateBookingForm(values, retrying ? Number.POSITIVE_INFINITY : room.remainingRooms)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    attemptKey.current ??= crypto.randomUUID()
    inFlight.current = true
    try {
      const booking = await createBooking({
        guestHouseId: room.guestHouseId,
        roomTypeId: room.id,
        date: room.date,
        name: values.name.trim(),
        phone: normalizePhone(values.phone),
        rooms: Number(values.rooms),
        idempotencyKey: attemptKey.current,
      }).unwrap()
      attemptKey.current = null
      setCanRetry(false)
      setValues(EMPTY_VALUES)
      onBooked(booking)
    } catch (error) {
      // Keep what the devotee typed (and the attempt key) so they can try again.
      setSubmitError(errorMessage(error))
      setCanRetry(true)
    } finally {
      inFlight.current = false
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded border border-gray-300 bg-white p-4">
      <h3 className="text-lg font-semibold">Book {room.name}</h3>

      <Field id="booking-name" label="Name" error={errors.name}>
        <input
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX_LENGTH}
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field id="booking-phone" label="Phone number" hint="10-digit mobile number" error={errors.phone}>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(e) => update('phone', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field id="booking-rooms" label="Number of rooms" hint={`1 to ${maxRooms}`} error={errors.rooms}>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={maxRooms}
          step={1}
          value={values.rooms}
          onChange={(e) => update('rooms', e.target.value)}
          className={inputClass}
        />
      </Field>

      {submitError && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          Booking failed. {submitError}
        </p>
      )}

      {!canSubmit && (
        <p className="text-sm font-medium text-red-700">This room type can't be booked any more.</p>
      )}

      <button
        type="submit"
        disabled={isBooking || !canSubmit}
        className="rounded bg-orange-700 px-4 py-2 font-semibold text-white hover:bg-orange-800 disabled:cursor-not-allowed disabled:bg-orange-400"
      >
        {isBooking ? 'Booking…' : 'Book'}
      </button>
    </form>
  )
}

interface FieldProps {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactElement<InputHTMLAttributes<HTMLInputElement>>
}

/** Label + input + hint/error, wired up with htmlFor / aria-describedby / aria-invalid. */
function Field({ id, label, hint, error, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {hint && (
        <span id={hintId} className="block text-sm text-gray-700">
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
