import { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchAvailableBeds } from '../store/bedSlice'
import { Bed, MapPin, Filter } from 'lucide-react'

const BedAvailability = () => {
  const dispatch = useDispatch()
  const { availableBeds, isLoading } = useSelector((state) => state.beds)
  const [filters, setFilters] = useState({
    type: '',
    department: ''
  })

  useEffect(() => {
    dispatch(fetchAvailableBeds(filters))
  }, [dispatch, filters])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const BedCard = ({ bed }) => (
    <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Bed {bed.bedNumber}
          </h3>
          <p className="text-sm text-gray-600">{bed.department}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          bed.type === 'icu' ? 'bg-red-100 text-red-800' :
          bed.type === 'emergency' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {bed.type.toUpperCase()}
        </span>
      </div>
      
      <div className="flex items-center text-sm text-gray-600 mb-2">
        <MapPin className="h-4 w-4 mr-1" />
        <span>{bed.hospitalId?.name}</span>
      </div>
      
      <div className="flex items-center text-sm text-gray-500">
        <span>Last updated: {new Date(bed.lastUpdated).toLocaleString()}</span>
      </div>
      
      <button className="mt-4 w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors">
        Reserve Bed
      </button>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Bed Availability</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Bed className="h-4 w-4" />
          <span>{availableBeds.length} beds available</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">All Types</option>
            <option value="general">General</option>
            <option value="icu">ICU</option>
            <option value="emergency">Emergency</option>
            <option value="maternity">Maternity</option>
            <option value="pediatric">Pediatric</option>
          </select>
          
          <select
            value={filters.department}
            onChange={(e) => handleFilterChange('department', e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">All Departments</option>
            <option value="cardiology">Cardiology</option>
            <option value="neurology">Neurology</option>
            <option value="orthopedics">Orthopedics</option>
            <option value="pediatrics">Pediatrics</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading available beds...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableBeds.map((bed) => (
            <BedCard key={bed._id} bed={bed} />
          ))}
        </div>
      )}

      {!isLoading && availableBeds.length === 0 && (
        <div className="text-center py-12">
          <Bed className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No beds available</h3>
          <p className="text-gray-600">Try adjusting your filters or check back later.</p>
        </div>
      )}
    </div>
  )
}

export default BedAvailability