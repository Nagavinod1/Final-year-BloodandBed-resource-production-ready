import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Bed, Droplet, Activity, AlertTriangle } from 'lucide-react'
import api from '../services/api'

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const [stats, setStats] = useState({
    totalBeds: 0,
    availableBeds: 0,
    bloodUnits: 0,
    emergencies: 0
  })

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/dashboard/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        {user && (
          <div className="text-sm text-gray-600">
            Role: <span className="font-medium capitalize">{user.role}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Bed}
          title="Available Beds"
          value={stats.availableBeds}
          color="bg-blue-500"
        />
        <StatCard
          icon={Activity}
          title="Total Beds"
          value={stats.totalBeds}
          color="bg-green-500"
        />
        <StatCard
          icon={Droplet}
          title="Blood Units"
          value={stats.bloodUnits}
          color="bg-red-500"
        />
        <StatCard
          icon={AlertTriangle}
          title="Emergencies"
          value={stats.emergencies}
          color="bg-yellow-500"
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-blue-50 transition-colors">
            <Bed className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm font-medium">Check Bed Availability</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition-colors">
            <Droplet className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm font-medium">Blood Inventory</p>
          </button>
          <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm font-medium">Emergency Alert</p>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard