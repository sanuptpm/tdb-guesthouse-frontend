import {
  configureApi,
  createBooking,
  getAnnouncements,
  getBookings,
  getGuestHouseInfo,
  getGuestHouses,
  getRooms,
  roomTypeId,
  SEED_NIGHTS,
  SEED_PHONE,
} from '.'
import { db } from './db'
import { upcomingNights } from '@/shared/lib/time'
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
    expect((await getBookings('+91 91234 56789')).total).toBe(1)
  })

  it('returns bookings with guest house name, room type name and check-in time', async () => {
    await createBooking(request({ rooms: 2 }))
    const {
      items: [booking],
    } = await getBookings('9123456789')
    expect(booking).toMatchObject({
      guestHouseName: 'Sannidhanam Guest House',
      roomTypeName: 'Double Room',
      checkInTime: '14:00',
      rooms: 2,
      status: 'confirmed',
    })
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

describe('createBooking idempotency', () => {
  const doubleRoomsLeft = async () =>
    (await getRooms('sannidhanam', nights[1])).find((r) => r.id.endsWith('-double'))?.remainingRooms

  it('returns the original booking for a repeated key and books only once', async () => {
    const req = request({ rooms: 2 })
    const first = await createBooking(req)
    const second = await createBooking(req)

    expect(second.id).toBe(first.id)
    expect((await getBookings(req.phone)).total).toBe(1)
    expect(await doubleRoomsLeft()).toBe(6)
  })

  it('a lost response still books, and a retry with the same key does not book again', async () => {
    const req = request({ rooms: 2 })
    configureApi({ failureRate: 1, lostResponseShare: 1 })
    await expect(createBooking(req)).rejects.toMatchObject({ code: 'NETWORK' })

    configureApi({ failureRate: 0 })
    expect((await getBookings(req.phone)).total).toBe(1) // it reached the server
    const retried = await createBooking(req)

    expect((await getBookings(req.phone)).items.map((b) => b.id)).toEqual([retried.id])
    expect(await doubleRoomsLeft()).toBe(6)
  })

  it('a failure before reaching the server books nothing', async () => {
    const req = request()
    configureApi({ failureRate: 1, lostResponseShare: 0 })
    await expect(createBooking(req)).rejects.toMatchObject({ code: 'NETWORK' })

    configureApi({ failureRate: 0 })
    expect((await getBookings(req.phone)).total).toBe(0)
  })

  it('a retry is honoured even after the booking used up the last rooms', async () => {
    const req = request({ rooms: 8 })
    await createBooking(req)
    expect(await doubleRoomsLeft()).toBe(0)
    await expect(createBooking(req)).resolves.toMatchObject({ rooms: 8 })
  })

  it('rejects a reused key with different details', async () => {
    const req = request({ rooms: 2 })
    await createBooking(req)
    await expect(createBooking({ ...req, rooms: 3 })).rejects.toMatchObject({ code: 'VALIDATION' })
  })

  it('requires a key', async () => {
    await expect(createBooking(request({ idempotencyKey: '' }))).rejects.toMatchObject({ code: 'VALIDATION' })
  })
})

describe('pagination', () => {
  it('returns bookings a page at a time, with the total', async () => {
    const first = await getBookings(SEED_PHONE, { page: 1, pageSize: 3 })
    const second = await getBookings(SEED_PHONE, { page: 2, pageSize: 3 })
    expect(first).toMatchObject({ total: 5, page: 1, pageSize: 3 })
    expect(first.items).toHaveLength(3)
    expect(second.items).toHaveLength(2)
    // No booking on two pages, and in night order across pages.
    const dates = [...first.items, ...second.items].map((b) => b.date)
    expect(dates).toEqual([...dates].sort())
    expect(new Set([...first.items, ...second.items].map((b) => b.id)).size).toBe(5)
  })

  it('returns the last page for a page past the end', async () => {
    expect(await getBookings(SEED_PHONE, { page: 9, pageSize: 3 })).toMatchObject({ page: 2 })
  })

  it('rejects an invalid page or page size', async () => {
    await expect(getBookings(SEED_PHONE, { page: 0, pageSize: 3 })).rejects.toMatchObject({ code: 'VALIDATION' })
    await expect(getBookings(SEED_PHONE, { page: 1, pageSize: 500 })).rejects.toMatchObject({ code: 'VALIDATION' })
  })

  it("lists the selected guest house's notices first", async () => {
    const { items } = await getAnnouncements({ guestHouseId: 'ettumanoor', page: 1, pageSize: 2 })
    expect(items.map((n) => n.guestHouseId)).toEqual(['ettumanoor', 'ettumanoor'])
  })
})

describe('published content', () => {
  it('returns information for every guest house, with facilities for every room type', async () => {
    for (const house of await getGuestHouses()) {
      const info = await getGuestHouseInfo(house.id)
      expect(info.guestHouseId).toBe(house.id)
      expect(info.darshanTimings.length).toBeGreaterThan(0)
      const typeKeys = (await getRooms(house.id, nights[1])).map((room) => room.typeKey)
      expect(info.roomFacilities.map((f) => f.typeKey).sort()).toEqual(typeKeys.sort())
    }
  })

  it('rejects an unknown guest house with NOT_FOUND', async () => {
    await expect(getGuestHouseInfo('nowhere')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('returns announcements newest first, in English and Malayalam', async () => {
    const { items: notices } = await getAnnouncements()
    const dates = notices.map((n) => n.publishedOn)
    expect(dates).toEqual([...dates].sort().reverse())
    for (const notice of notices) {
      expect(notice.title.en).not.toBe('')
      expect(notice.title.ml).not.toBe('')
    }
  })

  it('fails at the configured rate like every other call', async () => {
    configureApi({ failureRate: 1 })
    await expect(getAnnouncements()).rejects.toMatchObject({ code: 'NETWORK' })
    await expect(getGuestHouseInfo('pamba')).rejects.toMatchObject({ code: 'NETWORK' })
  })
})
