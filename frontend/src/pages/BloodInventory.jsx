import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchBloodInventory } from '../store/bloodSlice'
import { Droplet, AlertTriangle, CheckCircle } from 'lucide-react'

const BloodInventory = () => {
  const dispatch = useDispatch()
  const { inventory, isLoading } = useSelector((state) => state.blood)
  const { user } = useSelector((state) => state.auth)

  useEffect(() => {
    if (user?.hospitalId) {
      dispatch(fetchBloodInventory(user.hospitalId))
    }
  }, [dispatch, user])

  const getStatusColor = (units) => {
    if (units === 0) return 'text-red-600 bg-red-100'
    if (units < 5) return 'text-yellow-600 bg-yellow-100'
    return 'text-green-600 bg-green-100'
  }

  const getStatusIcon = (units) => {
    if (units === 0) return <AlertTriangle className="h-5 w-5" />
    if (units < 5) return <AlertTriangle className="h-5 w-5" />
    return <CheckCircle className="h-5 w-5" />
  }

  const BloodCard = ({ bloodGroup, units, expiryDate }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-red-100 rounded-full">
            <Droplet className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{bloodGroup}</h3>
            <p className="text-sm text-gray-600">Blood Group</p>
          </div>
        </div>
        <div className={`flex items-center space-x-1 px-3 py-1 rounded-full ${getStatusColor(units)}`}>
          {getStatusIcon(units)}
          <span className="font-medium">{units} units</span>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Available Units:</span>
          <span className="font-medium">{units}</span>
        </div>
        {expiryDate && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Next Expiry:</span>
            <span className="font-medium">{new Date(expiryDate).toLocaleDateString()}</span>
          </div>
        )}
      </div>
      
      <div className="mt-4 flex space-x-2">
        <button className="flex-1 bg-primary text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors">
          Request
        </button>
        <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors">
          Update
        </button>
      </div>
    </div>
  )

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Blood Inventory</h1>
        <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
          Emergency Request
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Available (5+ units)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Low Stock (1-4 units)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Out of Stock</span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Last updated: {new Date().toLocaleString()}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading blood inventory...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {bloodGroups.map((group) => {
            const inventoryItem = inventory.find(item => item.bloodGroup === group)
            return (
              <BloodCard
                key={group}
                bloodGroup={group}
                units={inventoryItem?.units || 0}
                expiryDate={inventoryItem?.expiryDate}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export default BloodInventory