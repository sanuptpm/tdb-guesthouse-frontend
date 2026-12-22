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

To change the simulated network (for example no failures while demoing), copy
`.env.example` to `.env.local` and set `VITE_API_FAILURE_RATE` and the delays.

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
| My bookings, phone **98765 43210** | 5 bookings on 2 pages: ones that can be cancelled, one already cancelled, one whose check-in has passed |
| Notices | 7 notices on 3 pages; the selected guest house's notices come first |

About 1 in 5 calls fails on purpose. Use **Retry**, or book again; the app is built to handle it. Refreshing the page resets all data.

## Mock API

`src/api/` exposes `getGuestHouses()`, `getRooms(guestHouseId, date)`, `createBooking(request)`, `getBookings(phone)` and `cancelBooking(bookingId)`. Changes from the original brief:

- `createBooking` requires an `idempotencyKey`. A repeated key returns the original booking, so a retry can never book twice (P3).
- Some failed bookings fail *after* the booking is saved, to simulate a lost response (P3).
- `getBookings` returns each booking with its guest house name, room type name and check-in time (P4).
- Lists are paginated on the server: `getBookings(phone, { page, pageSize })` and `getAnnouncements(...)` return `{ items, total, page, pageSize }`. Pages start at 1; a page past the end returns the last page; an invalid page or a page size over 50 is a `VALIDATION` error.
- Added after the brief: `getGuestHouseInfo(guestHouseId)` (temple, darshan timings, dress code, house rules, room facilities) and `getAnnouncements({ guestHouseId, page, pageSize })` (notices). They behave like every other call, and their text is published in English and Malayalam. The content in `src/api/content.ts` is sample data, not official timings or rules.

`configureApi({ failureRate, lostResponseShare, minDelayMs, maxDelayMs })` changes the simulated network. Tests use it to make the API fast and reliable.

## Architecture

The code is organised by feature, the way large React apps usually are: everything
a feature needs (its API endpoints, components, logic and tests) lives together, and
features talk to each other only through a small public API.

```
src/
  main.tsx              entry: applies env config, renders <App /> in providers
  api/                  the mock backend (typed in-memory API, seed data, sample content)
  app/                  the app shell
    App.tsx             header + current page, page error boundary, Suspense
    errors/             page and root error fallbacks
    routes.tsx paths.ts lazy-loaded routes and their paths
    providers.tsx       Redux store + router
    store.ts            store set-up (tests create a fresh one each)
    layout/             AppHeader: skip link, title, language switch, navigation
  pages/                one file per route; composes features into a screen
    BookRoomPage.tsx    room search + guest house information side by side
    MyBookingsPage.tsx
  features/
    rooms/              guest house + night selection (URL state), room list (P1, P2)
    booking/            booking form, safe submit, form validation (P1, P3)
    my-bookings/        look up and cancel bookings, optimistic update (P4)
    guest-house-info/   temple information and notices
    language/           English/Malayalam switch (P5)
      each feature:     api.ts  components/  model/  index.ts (its public API)
  shared/               code with no feature knowledge
    api/                RTK Query base API: error mapping, cache tags
    config/             environment variables (.env.example)
    i18n/               react-i18next set-up, English/Malayalam resources, language state
    lib/                IST time, formatting, phone/name rules, hooks
    store/              typed Redux hooks
    ui/                 Select, Skeleton, Pagination, ErrorBoundary, SectionErrorFallback
  test/                 test set-up and render helper
```

Rules, checked by `npm run lint` (`no-restricted-imports` in `.oxlintrc.json`):

- **Features are used through their `index.ts` only**, e.g. `@/features/booking`, never
  `@/features/booking/components/BookingForm`. A feature's internals can change freely.
- **Dependencies point one way:** `app` → `pages` → `features` → `shared` (and `api`).
  Features and shared code never import the app shell or pages.
- **Each feature owns its endpoints:** `features/*/api.ts` adds them to the one RTK Query
  API with `injectEndpoints`. Cache tags live in `shared/api` because features invalidate
  each other's data (a booking changes the rooms list).
- **Pages compose features**, so features don't reach into each other's screens:
  `BookRoomPage` places the guest house information beside the room search.
- **Pages are lazy-loaded** (`React.lazy`), so each is its own download.
- **Errors are contained in layers**, so a bug shows a message instead of a blank screen:
  - *root* (in `main.tsx`, around everything): a fixed English/Malayalam message and Reload, relying on
    nothing that might have failed (no store, router or i18n);
  - *page* (in `App.tsx`, around the routes): the header stays usable; **Try again** re-renders the page,
    and going to another page clears the error. A page whose code failed to download says so and offers Reload;
  - *section* (in `BookRoomPage`, around each optional sidebar panel): a crash there leaves booking working.

  Every caught error goes to `shared/lib/reportError.ts`, the one place to connect a monitoring service.
  Failed API calls are not crashes: they are handled where they happen, with a message and Retry.
- `@/` is an alias for `src/` (tsconfig `paths` + Vite `resolve.alias`).

Integration tests that cover several features sit next to the page that combines them
(`pages/BookRoomPage.*.test.tsx`); unit and component tests sit next to their code.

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
- [Feature-based architecture (#10)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/10)
- [Pagination (#11)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/11)
- [Error boundaries (#12)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/12)
- [Stop paginated lists blinking (#13)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/13)
- [Input placeholders and lookup form alignment (#14)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/14)
- [Loading skeletons (#15)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/15)
- [Share on WhatsApp (#16)](https://github.com/sanuptpm/tdb-guesthouse-frontend/pull/16)
