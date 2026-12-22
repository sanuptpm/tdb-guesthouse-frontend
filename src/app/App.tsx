import { NavLink, Route, Routes } from 'react-router-dom'
import { LanguageSwitch } from '@/features/language/components/LanguageSwitch'
import { MyBookings } from '@/features/my-bookings/components/MyBookings'
import { RoomSearch } from '@/features/rooms/components/RoomSearch'
import { useLanguageEffects, useT } from '@/shared/i18n'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-block rounded-t-lg px-4 py-2 font-semibold transition-colors ${
    isActive ? 'bg-cream text-maroon-800' : 'text-white/90 hover:bg-white/10 hover:text-white'
  }`

function App() {
  const t = useT()
  useLanguageEffects()
  return (
    <div className="min-h-screen">
      {/* First thing a keyboard user reaches: skips the header and menu. */}
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault() // focus without adding a history entry
          document.getElementById('main')?.focus()
        }}
        className="sr-only rounded bg-white px-3 py-2 font-semibold text-maroon-800 shadow focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        {t('skipToContent')}
      </a>
      <header className="bg-gradient-to-r from-maroon-900 via-maroon-800 to-saffron-600 text-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-11 w-11 place-items-center rounded-full bg-white/15 ring-2 ring-saffron-400"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-saffron-400">
                {/* Oil lamp (nilavilakku) flame */}
                <path d="M12 2c2.5 3 4 5.4 4 7.6A4 4 0 0 1 12 14a4 4 0 0 1-4-4.4C8 7.4 9.5 5 12 2z" />
                <path d="M5 16h14l-2 3H7z M9 20h6v2H9z" />
              </svg>
            </span>
            <h1 className="text-2xl font-bold tracking-tight">{t('appTitle')}</h1>
          </div>
          <LanguageSwitch />
        </div>
        <nav aria-label={t('mainNav')} className="mx-auto mt-4 max-w-6xl px-4">
          <ul className="flex flex-wrap gap-1">
            <li>
              <NavLink to="/" end className={navLinkClass}>
                {t('navBook')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/bookings" className={navLinkClass}>
                {t('navMyBookings')}
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<RoomSearch />} />
          <Route path="/bookings" element={<MyBookings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
