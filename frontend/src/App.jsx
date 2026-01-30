import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import BedAvailability from './pages/BedAvailability'
import BloodInventory from './pages/BloodInventory'
import Login from './pages/Login'
import { initializeSocket } from './services/socket'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    initializeSocket()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/beds" element={<BedAvailability />} />
          <Route path="/blood" element={<BloodInventory />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
    </div>
  )
}

export default App