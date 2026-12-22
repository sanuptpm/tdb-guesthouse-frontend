import { RoomSearch } from './features/rooms/RoomSearch'

function App() {
  return (
    <div className="min-h-screen bg-orange-50 text-gray-900">
      <header className="bg-orange-800 p-4 text-white">
        <h1 className="mx-auto max-w-3xl text-2xl font-bold">TDB Guest House Booking</h1>
      </header>
      <main className="mx-auto max-w-3xl p-4">
        <RoomSearch />
      </main>
    </div>
  )
}

export default App
