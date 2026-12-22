import { NavLink, Route, Routes } from 'react-router-dom'
import { MyBookings } from './features/bookings/MyBookings'
import { RoomSearch } from './features/rooms/RoomSearch'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded px-3 py-1 font-medium hover:bg-orange-700 ${isActive ? 'bg-orange-900 underline' : ''}`

function App() {
  return (
    <div className="min-h-screen bg-orange-50 text-gray-900">
      <header className="bg-orange-800 p-4 text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">TDB Guest House Booking</h1>
          <nav aria-label="Main">
            <ul className="flex gap-2">
              <li>
                <NavLink to="/" end className={navLinkClass}>
                  Book a room
                </NavLink>
              </li>
              <li>
                <NavLink to="/bookings" className={navLinkClass}>
                  My bookings
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4">
        <Routes>
          <Route path="/" element={<RoomSearch />} />
          <Route path="/bookings" element={<MyBookings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
