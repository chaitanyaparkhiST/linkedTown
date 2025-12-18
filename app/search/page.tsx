'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { Search, MapPin, Star, Clock, DollarSign } from 'lucide-react'
import Link from 'next/link'

interface Service {
  id: string
  name: string
  description: string
  price: number
  duration: number
  business: {
    id: string
    name: string
    city: string
    logo: string | null
    category: string
  }
  _count?: {
    bookings: number
  }
  avgRating?: number
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [serviceQuery, setServiceQuery] = useState(searchParams.get('service') || '')
  const [cityQuery, setCityQuery] = useState(searchParams.get('city') || '')

  useEffect(() => {
    fetchServices()
  }, [searchParams])

  const fetchServices = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (serviceQuery) params.set('service', serviceQuery)
      if (cityQuery) params.set('city', cityQuery)

      const response = await fetch(`/api/services/search?${params.toString()}`)
      const data = await response.json()
      setServices(data)
    } catch (error) {
      console.error('Error fetching services:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (serviceQuery) params.set('service', serviceQuery)
    if (cityQuery) params.set('city', cityQuery)
    window.history.pushState(null, '', `/search?${params.toString()}`)
    fetchServices()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex items-center border rounded-lg px-4 py-2">
              <Search className="h-5 w-5 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Service name"
                value={serviceQuery}
                onChange={(e) => setServiceQuery(e.target.value)}
                className="flex-1 outline-none"
              />
            </div>
            <div className="flex-1 flex items-center border rounded-lg px-4 py-2">
              <MapPin className="h-5 w-5 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="City"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                className="flex-1 outline-none"
              />
            </div>
            <button
              type="submit"
              className="bg-primary-600 text-white px-8 py-2 rounded-lg hover:bg-primary-700 font-medium"
            >
              Search
            </button>
          </form>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Searching for services...</p>
          </div>
        ) : services.length > 0 ? (
          <>
            <p className="text-gray-600 mb-6">Found {services.length} services</p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/business/${service.business.id}`}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {service.business.logo ? (
                          <img
                            src={service.business.logo}
                            alt={service.business.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                            <span className="text-primary-600 font-semibold text-lg">
                              {service.business.name.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-lg">{service.business.name}</h3>
                          <p className="text-sm text-gray-500">{service.business.category}</p>
                        </div>
                      </div>
                    </div>

                    <h4 className="font-semibold text-gray-900 mb-2">{service.name}</h4>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {service.description}
                    </p>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-gray-600">
                        <Clock className="h-4 w-4 mr-1" />
                        {service.duration} min
                      </div>
                      <div className="flex items-center text-primary-600 font-semibold">
                        <DollarSign className="h-4 w-4" />
                        {service.price.toFixed(2)}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{service.business.city}</span>
                      </div>
                      {service.avgRating && (
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
                          <span className="text-sm font-medium">{service.avgRating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">No services found</p>
            <p className="text-gray-500 mt-2">Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  )
}
