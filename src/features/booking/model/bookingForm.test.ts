import { isValidPhone, normalizePhone } from '@/shared/lib/validation'
import { maxBookableRooms, validateBookingForm } from './bookingForm'

describe('phone numbers', () => {
  it.each(['9876543210', '+91 98765 43210', '098765-43210'])('accepts %s', (phone) => {
    expect(isValidPhone(phone)).toBe(true)
    expect(normalizePhone(phone)).toBe('9876543210')
  })

  it.each(['12345', '5876543210', 'abcdefghij', ''])('rejects %s', (phone) => {
    expect(isValidPhone(phone)).toBe(false)
  })
})

describe('validateBookingForm', () => {
  const valid = { name: 'Arjun Menon', phone: '9876543210', rooms: '2' }

  it('passes valid values', () => {
    expect(validateBookingForm(valid, 8)).toEqual({})
  })

  it('requires every field', () => {
    expect(validateBookingForm({ name: ' ', phone: '', rooms: '' }, 8)).toEqual({
      name: expect.any(String),
      phone: expect.any(String),
      rooms: expect.any(String),
    })
  })

  it('does not allow more rooms than remain', () => {
    expect(validateBookingForm({ ...valid, rooms: '9' }, 8).rooms).toBe('Only 8 rooms are left.')
  })

  it('rejects zero, negative and fractional rooms', () => {
    for (const rooms of ['0', '-1', '1.5']) {
      expect(validateBookingForm({ ...valid, rooms }, 8).rooms).toBeDefined()
    }
  })

  it('caps one booking at 10 rooms', () => {
    expect(maxBookableRooms(40)).toBe(10)
    expect(validateBookingForm({ ...valid, rooms: '11' }, 40).rooms).toMatch(/at most 10/)
  })
})
