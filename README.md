# TDB Guest House Booking (Frontend)

A small room booking app for Travancore Devaswom Board guest houses near its temples. Devotees can see room availability for a night, book rooms, look up and cancel their bookings, and use the app in English or Malayalam.

There is no real backend. A typed in-memory mock API (`src/api/`) simulates an unreliable network: every call takes a random 200–1500 ms and fails 20% of the time by default.

## Stack

- React + TypeScript (strict mode), built with Vite
- Redux Toolkit + RTK Query for state and data fetching
- React Router for pages and URL state
- react-i18next for English and Malayalam text, with type-checked keys
- Tailwind CSS for styling
- Vitest + React Testing Library for tests

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev        # start the dev server at http://localhost:5173
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Lint the code |

## Trying it out

The seed data is created relative to today (in IST), so these always hold:

| Where | What you'll see |
|---|---|
| Sannidhanam, **tonight** | Check-in time has passed, nothing bookable |
| Sannidhanam, **tomorrow**, Double Room | 8 of 10 rooms left |
| Sannidhanam, **3rd night**, Double Room | Fully booked |
| Pamba, **4th night** | Every room type fully booked |
| My bookings, phone **98765 43210** | One booking that can be cancelled, one whose check-in has passed |

About 1 in 5 calls fails on purpose. Use **Retry**, or book again; the app is built to handle it. Refreshing the page resets all data.

## Mock API

`src/api/` exposes `getGuestHouses()`, `getRooms(guestHouseId, date)`, `createBooking(request)`, `getBookings(phone)` and `cancelBooking(bookingId)`. Changes from the original brief:

- `createBooking` requires an `idempotencyKey`. A repeated key returns the original booking, so a retry can never book twice (P3).
- Some failed bookings fail *after* the booking is saved, to simulate a lost response (P3).
- `getBookings` returns each booking with its guest house name, room type name and check-in time (P4).
- Added after the brief: `getGuestHouseInfo(guestHouseId)` (temple, darshan timings, dress code, house rules, room facilities) and `getAnnouncements()` (notices). They behave like every other call, and their text is published in English and Malayalam. The content in `src/api/content.ts` is sample data, not official timings or rules.

`configureApi({ failureRate, lostResponseShare, minDelayMs, maxDelayMs })` changes the simulated network. Tests use it to make the API fast and reliable.

## Project layout

```
src/
  api/          typed in-memory mock API, seed data, IST time helpers
  store/        Redux store, RTK Query endpoints, settings (language)
  i18n/         react-i18next set-up and English/Malayalam resources
  features/
    rooms/      guest house + night selection, room list (P1, P2)
    booking/    booking form with safe submit (P1, P3)
    bookings/   My bookings and cancellation (P4)
    info/       temple information and notices (beyond the brief)
  components/   shared UI (select, language switch)
  lib/          validation, IST date formatting, hooks
```

## Pull requests

Each problem was delivered as its own branch and reviewed pull request:

- [P1: Room list and booking form (#1)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/1)
- [P2: Shareable filters (#2)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/2)
- [P3: Safe submit (#3)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/3)
- [P4: My bookings and cancellation (#4)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/4)
- [P5: Accessibility and Malayalam (#5)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/5)

Added after the five problems:

- [Visual refresh (#6)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/6)
- [Temple and room information (#7)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/7)
- [Fix racy information-failure test (#8)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/8)
- [Switch to react-i18next (#9)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/9)
