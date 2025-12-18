'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Navbar } from '@/components/Navbar'
import { Calendar, Clock, DollarSign, ArrowLeft } from 'lucide-react'
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isAfter, isBefore } from 'date-fns'
import { loadStripe } from '@stripe/stripe-js'
import toast from 'react-hot-toast'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface Service {
  id: string
  name: string
  description: string
  price: number
  duration: number
  business: {
    id: string
    name: string
    logo: string | null
  }
}

interface TimeSlot {
  time: string
  available: boolean
}

export default function BookingPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [service, setService] = useState<Service | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (params.serviceId) {
      fetchService()
    }
  }, [params.serviceId])

  useEffect(() => {
    if (selectedDate && service) {
      fetchAvailableSlots()
    }
  }, [selectedDate, service])

  const fetchService = async () => {
    try {
      const response = await fetch(`/api/services/${params.serviceId}`)
      const data = await response.json()
      setService(data)
    } catch (error) {
      console.error('Error fetching service:', error)
      toast.error('Failed to load service')
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableSlots = async () => {
    try {
      const response = await fetch(
        `/api/bookings/availability?serviceId=${params.serviceId}&date=${format(selectedDate, 'yyyy-MM-dd')}`
      )
      const data = await response.json()
      setTimeSlots(data)
    } catch (error) {
      console.error('Error fetching slots:', error)
    }
  }

  const handleBooking = async () => {
    if (!session) {
      toast.error('Please sign in to book')
      router.push('/auth/signin')
      return
    }

    if (!selectedTime) {
      toast.error('Please select a time slot')
      return
    }

    setProcessing(true)

    try {
      // Create booking and payment intent
      const response = await fetch('/api/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: params.serviceId,
          date: format(selectedDate, 'yyyy-MM-dd'),
          time: selectedTime,
          notes,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create booking')
      }

      // Redirect to Stripe checkout
      const stripe = await stripePromise
      if (!stripe) throw new Error('Stripe failed to load')

      const { error } = await stripe.redirectToCheckout({
        sessionId: data.sessionId,
      })

      if (error) {
        throw error
      }
    } catch (error: any) {
      console.error('Error creating booking:', error)
      toast.error(error.message || 'Failed to create booking')
    } finally {
      setProcessing(false)
    }
  }

  const generateCalendarDays = () => {
    const start = startOfMonth(selectedDate)
    const end = endOfMonth(selectedDate)
    return eachDayOfInterval({ start, end })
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

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-20">
          <p className="text-xl text-gray-600">Service not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back
        </button>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h1 className="text-3xl font-bold mb-2">Book {service.name}</h1>
              <p className="text-gray-600 mb-6">{service.description}</p>

              {/* Calendar */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-4">Select Date</h3>
                <div className="grid grid-cols-7 gap-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="text-center font-semibold text-gray-600 text-sm">
                      {day}
                    </div>
                  ))}
                  {generateCalendarDays().map((day, index) => {
                    const isToday = isSameDay(day, new Date())
                    const isSelected = isSameDay(day, selectedDate)
                    const isPast = isBefore(day, new Date()) && !isToday

                    return (
                      <button
                        key={index}
                        onClick={() => !isPast && setSelectedDate(day)}
                        disabled={isPast}
                        className={`
                          aspect-square rounded-lg flex items-center justify-center text-sm font-medium
                          ${isPast ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-primary-50'}
                          ${isSelected ? 'bg-primary-600 text-white hover:bg-primary-700' : ''}
                          ${isToday && !isSelected ? 'border-2 border-primary-600' : ''}
                        `}
                      >
                        {format(day, 'd')}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-4">
                  Available Times - {format(selectedDate, 'MMMM d, yyyy')}
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.time}
                      onClick={() => slot.available && setSelectedTime(slot.time)}
                      disabled={!slot.available}
                      className={`
                        py-3 px-4 rounded-lg font-medium text-sm
                        ${!slot.available ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}
                        ${selectedTime === slot.time ? 'bg-primary-600 text-white' : 'bg-white border-2 border-gray-200 hover:border-primary-600'}
                      `}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="mb-6">
                <label className="block font-semibold text-lg mb-2">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                  placeholder="Any special requests or information..."
                />
              </div>

              <button
                onClick={handleBooking}
                disabled={!selectedTime || processing}
                className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : 'Continue to Payment'}
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 className="font-bold text-lg mb-4">Booking Summary</h3>

              <div className="flex items-center space-x-3 mb-6 pb-6 border-b">
                {service.business.logo ? (
                  <img
                    src={service.business.logo}
                    alt={service.business.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {service.business.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-semibold">{service.business.name}</p>
                  <p className="text-sm text-gray-600">{service.name}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center text-gray-700">
                  <Calendar className="h-5 w-5 mr-3 text-gray-400" />
                  <span>{selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select date'}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Clock className="h-5 w-5 mr-3 text-gray-400" />
                  <span>{selectedTime || 'Select time'} ({service.duration} min)</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-primary-600">${service.price.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
