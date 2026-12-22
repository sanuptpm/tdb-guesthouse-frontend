# TDB Guest House Booking (Frontend)

A small room booking app for Travancore Devaswom Board guest houses near its temples. Devotees can see room availability for a night, book rooms, and manage their bookings.

There is no real backend. A typed in-memory mock API (`src/api/`) simulates an unreliable network: every call takes a random 200–1500 ms and fails 20% of the time by default.

## Stack

- React + TypeScript (strict mode), built with Vite
- Redux Toolkit + RTK Query for state and data fetching
- React Router for URL state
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

## Pull requests

Each problem is delivered as its own branch and pull request:

- P1: Room list and booking form (link to be added)
- P2: Shareable filters (link to be added)
- P3: Safe submit (link to be added)
- P4: My bookings and cancellation (link to be added)
- P5: Accessibility and Malayalam (link to be added)
