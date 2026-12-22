import { configureApi, createBooking, getBookings, getGuestHouses, getRooms, roomTypeId, SEED_NIGHTS } from '.'
import { db } from './db'
import { upcomingNights } from './time'
import type { BookingRequest } from './types'

const nights = upcomingNights(SEED_NIGHTS)

function request(overrides: Partial<BookingRequest> = {}): BookingRequest {
  return {
    guestHouseId: 'sannidhanam',
    roomTypeId: roomTypeId('sannidhanam', nights[1], 'double'),
    date: nights[1],
    name: 'Arjun Menon',
    phone: '9123456789',
    rooms: 2,
    idempotencyKey: crypto.randomUUID(),
    ...overrides,
  }
}

describe('seed data', () => {
  it('has at least 3 guest houses with rooms for the next 7 nights', async () => {
    const houses = await getGuestHouses()
    expect(houses.length).toBeGreaterThanOrEqual(3)
    for (const house of houses) {
      for (const night of nights) {
        expect((await getRooms(house.id, night)).length).toBeGreaterThan(0)
      }
    }
  })

  it('includes a fully booked night', async () => {
    const rooms = await getRooms('pamba', nights[3])
    expect(rooms.every((r) => r.remainingRooms === 0)).toBe(true)
  })
})

describe('createBooking', () => {
  it('books rooms and reduces remaining rooms', async () => {
    const booking = await createBooking(request({ rooms: 2 }))
    expect(booking).toMatchObject({ status: 'confirmed', rooms: 2, phone: '9123456789' })

    const double = (await getRooms('sannidhanam', nights[1])).find((r) => r.id.endsWith('-double'))
    expect(double?.remainingRooms).toBe(6)
    expect(await getBookings('+91 91234 56789')).toHaveLength(1)
  })

  it('rejects more rooms than remain', async () => {
    await expect(createBooking(request({ rooms: 9 }))).rejects.toMatchObject({ code: 'SOLD_OUT' })
  })

  it('rejects a fully booked room type', async () => {
    const req = request({ roomTypeId: roomTypeId('sannidhanam', nights[2], 'double'), date: nights[2], rooms: 1 })
    await expect(createBooking(req)).rejects.toMatchObject({ code: 'SOLD_OUT' })
  })

  it('rejects a night whose check-in time has passed', async () => {
    const req = request({ roomTypeId: roomTypeId('sannidhanam', nights[0], 'dormitory'), date: nights[0], rooms: 1 })
    await expect(createBooking(req)).rejects.toMatchObject({ code: 'CHECKIN_PASSED' })
  })

  it('re-validates name and phone on the server', async () => {
    await expect(createBooking(request({ phone: '12345' }))).rejects.toMatchObject({ code: 'VALIDATION' })
  })
})

describe('simulated network', () => {
  it('fails with a network error at the configured rate', async () => {
    configureApi({ failureRate: 1 })
    await expect(getGuestHouses()).rejects.toMatchObject({ code: 'NETWORK' })
  })

  it('returns copies, so callers cannot change stored data', async () => {
    const [house] = await getGuestHouses()
    house.name = 'Changed'
    expect(db.guestHouses[0].name).not.toBe('Changed')
  })
})
