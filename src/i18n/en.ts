import type { ApiErrorPayload } from '../store/apiSlice'

/**
 * English interface text. Its shape is the type every language must match, so a
 * missing or misspelt key in another language is a TypeScript error.
 * Texts with values are functions, so their parameters are type-checked too.
 */
export const en = {
  /** BCP 47 locale for dates and times. */
  locale: 'en-IN',

  appTitle: 'TDB Guest House Booking',
  skipToContent: 'Skip to main content',
  mainNav: 'Main',
  navBook: 'Book a room',
  navMyBookings: 'My bookings',
  language: 'Language',
  retry: 'Retry',

  // Room search
  findRoom: 'Find a room',
  guestHouse: 'Guest house',
  loadingGuestHouses: 'Loading guest houses…',
  selectGuestHouse: 'Select a guest house',
  night: 'Night',
  tonight: 'tonight',
  expiredNight: (otherNights: number) =>
    `The night in this link can't be booked any more. Only tonight and the next ${otherNights} nights are open, so we're showing tonight.`,
  unknownGuestHouse: "We couldn't find the guest house in this link. Please choose one.",
  loadGuestHousesFailed: "Couldn't load guest houses.",
  noGuestHouses: 'No guest houses are available right now.',
  chooseGuestHouse: 'Choose a guest house to see its rooms.',
  loadRoomsFailed: "Couldn't load rooms.",
  loadingRooms: 'Loading rooms…',
  noRooms: 'No rooms are listed for this night.',
  roomType: 'Room type',
  checkInAt: (time: string) => `Check-in ${time}`,
  roomsLeft: (left: number, total: number) => `${left} of ${total} rooms left`,
  fullyBooked: 'Fully booked',
  checkInPassed: 'Check-in time has passed',

  sleeps: (count: number) => (count === 1 ? 'Sleeps 1' : `Sleeps ${count}`),

  // Published information
  notices: 'Notices',
  noticeImportant: 'Important',
  noticeForAll: 'All guest houses',
  publishedOn: (date: string) => `Published ${date}`,
  loadingNotices: 'Loading notices…',
  loadNoticesFailed: "Couldn't load notices.",
  noNotices: 'No notices right now.',
  aboutGuestHouse: (guestHouse: string) => `About ${guestHouse}`,
  loadingInfo: 'Loading guest house information…',
  loadInfoFailed: "Couldn't load guest house information.",
  distanceToTemple: 'Distance to temple',
  darshanTimings: 'Darshan timings (IST)',
  timeRange: (opens: string, closes: string) => `${opens} – ${closes}`,
  dressCode: 'Dress code',
  houseRules: 'House rules',

  // Booking form and result
  bookRoomType: (roomType: string) => `Book ${roomType}`,
  name: 'Name',
  phone: 'Phone number',
  phoneHint: '10-digit mobile number',
  rooms: 'Number of rooms',
  roomsHint: (max: number) => `1 to ${max}`,
  book: 'Book',
  booking: 'Booking…',
  bookingFailed: 'Booking failed.',
  roomNoLongerBookable: "This room type can't be booked any more.",
  bookingConfirmed: (id: string) => `Booking confirmed. Booking ID ${id}.`,
  bookingSummary: (rooms: number, roomType: string, guestHouse: string, night: string) =>
    `${rooms} × ${roomType} at ${guestHouse} for the night of ${night}.`,
  viewMyBookings: 'View my bookings',

  // Form validation
  nameRequired: 'Enter your name.',
  nameLength: (min: number, max: number) => `Name must be ${min}–${max} characters.`,
  phoneRequired: 'Enter your phone number.',
  phoneInvalid: 'Enter a valid 10-digit Indian mobile number.',
  roomsRequired: 'Enter the number of rooms.',
  roomsWholeNumber: 'Enter a whole number of at least 1.',
  roomsOnlyLeft: (left: number) => (left === 1 ? 'Only 1 room is left.' : `Only ${left} rooms are left.`),
  roomsMax: (max: number) => `You can book at most ${max} rooms at a time.`,

  // My bookings
  myBookings: 'My bookings',
  lookupPhoneHint: 'The number you booked with',
  showBookings: 'Show bookings',
  loadBookingsFailed: "Couldn't load your bookings.",
  loadingBookings: 'Loading bookings…',
  noBookings: 'No bookings found for this phone number.',
  checkIn: 'Check-in',
  roomsBooked: 'Rooms',
  bookingId: 'Booking ID',
  status: 'Status:',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  cannotCancel: (time: string, night: string) => `Can't be cancelled: check-in time (${time}, ${night}) has passed.`,
  confirmCancellation: 'Confirm cancellation',
  cancelQuestion: 'Cancel this booking?',
  yesCancel: 'Yes, cancel',
  noKeep: 'No, keep it',
  cancelBooking: 'Cancel booking',
  cancelFailed: "Couldn't cancel this booking. It is still confirmed.",

  /** Messages for API errors, by error code. */
  errors: {
    NETWORK: 'Network error. Please try again.',
    NOT_FOUND: "We couldn't find what you asked for.",
    VALIDATION: 'Please check the details you entered.',
    SOLD_OUT: 'Not enough rooms are left for this booking.',
    CHECKIN_PASSED: 'Check-in time has passed.',
    UNKNOWN: 'Something went wrong. Please try again.',
  } satisfies Record<ApiErrorPayload['code'], string>,
}

export type Messages = typeof en
