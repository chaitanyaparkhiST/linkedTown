'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { Calendar, DollarSign, Users, TrendingUp, Plus, Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface DashboardStats {
  totalBookings: number
  pendingBookings: number
  totalRevenue: number
  totalServices: number
}

interface Booking {
  id: string
  startTime: string
  endTime: string
  status: string
  totalPrice: number
  user: {
    name: string
    email: string
  }
  service: {
    name: string
  }
}

interface Service {
  id: string
  name: string
  price: number
  duration: number
  isActive: boolean
  _count: {
    bookings: number
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    pendingBookings: 0,
    totalRevenue: 0,
    totalServices: 0,
  })
  const [recentBookings, setRecentBookings] = useState<Booking[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      if (session?.user?.role !== 'BUSINESS') {
        router.push('/')
      } else {
        fetchDashboardData()
      }
    }
  }, [status, session])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, bookingsRes, servicesRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/dashboard/bookings'),
        fetch('/api/dashboard/services'),
      ])

      const statsData = await statsRes.json()
      const bookingsData = await bookingsRes.json()
      const servicesData = await servicesRes.json()

      setStats(statsData)
      setRecentBookings(bookingsData)
      setServices(servicesData)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) throw new Error('Failed to update booking')

      toast.success('Booking updated successfully')
      fetchDashboardData()
    } catch (error) {
      console.error('Error updating booking:', error)
      toast.error('Failed to update booking')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Business Dashboard</h1>
          <Link
            href="/dashboard/services/new"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-medium inline-flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Service</span>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600">Total Bookings</p>
              <Calendar className="h-8 w-8 text-primary-600" />
            </div>
            <p className="text-3xl font-bold">{stats.totalBookings}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600">Pending</p>
              <Users className="h-8 w-8 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold">{stats.pendingBookings}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600">Total Revenue</p>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600">Services</p>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-3xl font-bold">{stats.totalServices}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Recent Bookings */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Recent Bookings</h2>
              <Link href="/dashboard/bookings" className="text-primary-600 hover:text-primary-700 font-medium">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {recentBookings.length > 0 ? (
                recentBookings.map((booking) => (
                  <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold">{booking.service.name}</p>
                        <p className="text-sm text-gray-600">{booking.user.name}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {new Date(booking.startTime).toLocaleString()}
                    </p>
                    {booking.status === 'PENDING' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'CONFIRMED')}
                          className="flex-1 bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'CANCELLED')}
                          className="flex-1 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No bookings yet</p>
              )}
            </div>
          </div>

          {/* Services */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Your Services</h2>
              <Link href="/dashboard/services" className="text-primary-600 hover:text-primary-700 font-medium">
                Manage
              </Link>
            </div>
            <div className="space-y-4">
              {services.length > 0 ? (
                services.map((service) => (
                  <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold">{service.name}</p>
                        <p className="text-sm text-gray-600">${service.price} • {service.duration} min</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {service._count.bookings} bookings
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          service.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {service.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No services yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <Link
            href="/dashboard/calendar"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <Calendar className="h-10 w-10 text-primary-600 mb-3" />
            <h3 className="font-bold text-lg mb-2">Manage Calendar</h3>
            <p className="text-gray-600 text-sm">Block dates and manage availability</p>
          </Link>

          <Link
            href="/connections"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <Users className="h-10 w-10 text-primary-600 mb-3" />
            <h3 className="font-bold text-lg mb-2">Connections</h3>
            <p className="text-gray-600 text-sm">Connect with other local businesses</p>
          </Link>

          <Link
            href="/deals"
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <TrendingUp className="h-10 w-10 text-primary-600 mb-3" />
            <h3 className="font-bold text-lg mb-2">Deals</h3>
            <p className="text-gray-600 text-sm">Create combined deals with partners</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
