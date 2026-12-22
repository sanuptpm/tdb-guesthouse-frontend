import type { ApiErrorPayload } from '@/shared/api/baseApi'

/**
 * English interface text: the i18next resource for 'en'. Its shape is the type
 * every language must match (see `Translation`), and it types `t()`'s keys
 * (see i18next.d.ts), so a missing or misspelt key is a TypeScript error.
 * Values go in {{placeholders}}; counts use i18next plural keys (_one / _other).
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
  loadingPage: 'Loading…',
  pageCrashed: 'Something went wrong on this page.',
  pageCrashedHint: 'Try again, or go to another page using the menu above.',
  pageLoadFailed: "This page couldn't be loaded.",
  pageLoadFailedHint: 'Check your internet connection, then reload the page.',
  sectionCrashed: "{{section}} couldn't be shown.",
  tryAgain: 'Try again',
  reloadPage: 'Reload the page',

  // Pagination
  previousPage: 'Previous',
  nextPage: 'Next',
  goToPage: 'Page {{page}}',
  showingRange: 'Showing {{from}}–{{to}} of {{total}}',
  bookingPages: 'Booking pages',
  noticePages: 'Notice pages',

  // Room search
  findRoom: 'Find a room',
  guestHouse: 'Guest house',
  loadingGuestHouses: 'Loading guest houses…',
  selectGuestHouse: 'Select a guest house',
  night: 'Night',
  tonight: 'tonight',
  shareOnWhatsApp: 'Share on WhatsApp',
  opensInNewTab: '(opens in a new tab)',
  shareMessage: 'Rooms at {{guestHouse}} for the night of {{night}}: {{url}}',
  expiredNight: "The night in this link can't be booked any more. Only tonight and the next {{otherNights}} nights are open, so we're showing tonight.",
  unknownGuestHouse: "We couldn't find the guest house in this link. Please choose one.",
  loadGuestHousesFailed: "Couldn't load guest houses.",
  noGuestHouses: 'No guest houses are available right now.',
  chooseGuestHouse: 'Choose a guest house to see its rooms.',
  loadRoomsFailed: "Couldn't load rooms.",
  loadingRooms: 'Loading rooms…',
  noRooms: 'No rooms are listed for this night.',
  roomType: 'Room type',
  checkInAt: 'Check-in {{time}}',
  roomsLeft: '{{left}} of {{total}} rooms left',
  fullyBooked: 'Fully booked',
  checkInPassed: 'Check-in time has passed',

  sleeps_one: 'Sleeps {{count}}',
  sleeps_other: 'Sleeps {{count}}',

  // Published information
  notices: 'Notices',
  noticeImportant: 'Important',
  noticeForAll: 'All guest houses',
  publishedOn: 'Published {{date}}',
  loadingNotices: 'Loading notices…',
  loadNoticesFailed: "Couldn't load notices.",
  noNotices: 'No notices right now.',
  aboutGuestHouse: 'About {{guestHouse}}',
  loadingInfo: 'Loading guest house information…',
  loadInfoFailed: "Couldn't load guest house information.",
  distanceToTemple: 'Distance to temple',
  darshanTimings: 'Darshan timings (IST)',
  timeRange: '{{opens}} – {{closes}}',
  dressCode: 'Dress code',
  houseRules: 'House rules',

  // Booking form and result
  bookRoomType: 'Book {{roomType}}',
  name: 'Name',
  phone: 'Phone number',
  phoneHint: '10-digit mobile number',
  // Placeholders: an example of what to type. Never the only label (they vanish on typing).
  namePlaceholder: 'e.g. Arjun Menon',
  phonePlaceholder: 'e.g. 98765 43210',
  roomsPlaceholder: 'e.g. 2',
  rooms: 'Number of rooms',
  roomsHint: '1 to {{max}}',
  book: 'Book',
  booking: 'Booking…',
  bookingFailed: 'Booking failed.',
  roomNoLongerBookable: "This room type can't be booked any more.",
  bookingConfirmed: 'Booking confirmed. Booking ID {{id}}.',
  bookingSummary: '{{rooms}} × {{roomType}} at {{guestHouse}} for the night of {{night}}.',
  viewMyBookings: 'View my bookings',

  // Form validation
  nameRequired: 'Enter your name.',
  nameLength: 'Name must be {{min}}–{{max}} characters.',
  phoneRequired: 'Enter your phone number.',
  phoneInvalid: 'Enter a valid 10-digit Indian mobile number.',
  roomsRequired: 'Enter the number of rooms.',
  roomsWholeNumber: 'Enter a whole number of at least 1.',
  roomsOnlyLeft_one: 'Only {{count}} room is left.',
  roomsOnlyLeft_other: 'Only {{count}} rooms are left.',
  roomsMax: 'You can book at most {{max}} rooms at a time.',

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
  cannotCancel: "Can't be cancelled: check-in time ({{time}}, {{night}}) has passed.",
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
} as const

/** Same keys as English, any text: what every other language must provide. */
export type Translation = { [K in keyof typeof en]: (typeof en)[K] extends string ? string : { [E in keyof (typeof en)[K]]: string } }
