import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { paths } from './paths'

// Each page is its own chunk, downloaded the first time it is visited.
const BookRoomPage = lazy(() => import('@/pages/BookRoomPage'))
const MyBookingsPage = lazy(() => import('@/pages/MyBookingsPage'))

export function AppRoutes() {
  return (
    <Routes>
      <Route path={paths.bookRoom} element={<BookRoomPage />} />
      <Route path={paths.myBookings} element={<MyBookingsPage />} />
    </Routes>
  )
}
