import { NavLink, Route, Routes } from 'react-router-dom'
import { LanguageSwitch } from './components/LanguageSwitch'
import { MyBookings } from './features/bookings/MyBookings'
import { RoomSearch } from './features/rooms/RoomSearch'
import { useLanguageEffects, useT } from './i18n'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded px-3 py-1 font-medium hover:bg-orange-700 ${isActive ? 'bg-orange-900 underline' : ''}`

function App() {
  const t = useT()
  useLanguageEffects()
  return (
    <div className="min-h-screen bg-orange-50 text-gray-900">
      <header className="bg-orange-800 p-4 text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{t.appTitle}</h1>
          <LanguageSwitch />
        </div>
        <nav aria-label={t.mainNav} className="mx-auto mt-2 max-w-3xl">
          <ul className="flex flex-wrap gap-2">
            <li>
              <NavLink to="/" end className={navLinkClass}>
                {t.navBook}
              </NavLink>
            </li>
            <li>
              <NavLink to="/bookings" className={navLinkClass}>
                {t.navMyBookings}
              </NavLink>
            </li>
          </ul>
        </nav>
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
