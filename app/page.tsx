'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Briefcase, Star, TrendingUp, Users } from 'lucide-react'
import { Navbar } from '@/components/Navbar'

export default function Home() {
  const router = useRouter()
  const [service, setService] = useState('')
  const [city, setCity] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (service) params.set('service', service)
    if (city) params.set('city', city)
    router.push(`/search?${params.toString()}`)
  }

  const popularServices = [
    'Pet Sitting',
    'House Cleaning',
    'Car Detailing',
    'Lawn Care',
    'Plumbing',
    'Handyman',
    'Personal Training',
    'Photography',
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Navbar />

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center pt-20 pb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Discover Local Services
            <br />
            <span className="text-primary-600">Connect with Your Community</span>
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Find trusted local businesses, book services instantly, and support your community
          </p>

          {/* Search Box */}
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-xl p-4 flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex items-center border-b md:border-b-0 md:border-r border-gray-200 px-4 py-3">
                <Briefcase className="h-6 w-6 text-gray-400 mr-3" />
                <input
                  type="text"
                  placeholder="What service do you need?"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="flex-1 outline-none text-lg"
                />
              </div>
              <div className="flex-1 flex items-center px-4 py-3">
                <MapPin className="h-6 w-6 text-gray-400 mr-3" />
                <input
                  type="text"
                  placeholder="City or ZIP code"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="flex-1 outline-none text-lg"
                />
              </div>
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-xl flex items-center justify-center space-x-2 font-semibold text-lg transition-colors"
              >
                <Search className="h-6 w-6" />
                <span>Search</span>
              </button>
            </form>

            {/* Popular Services */}
            <div className="mt-8">
              <p className="text-sm text-gray-600 mb-3">Popular services:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {popularServices.map((service) => (
                  <button
                    key={service}
                    onClick={() => {
                      setService(service)
                      router.push(`/search?service=${encodeURIComponent(service)}`)
                    }}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-primary-600 hover:text-primary-600 transition-colors"
                  >
                    {service}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose LinkedTown?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Verified Reviews</h3>
              <p className="text-gray-600">
                Read authentic reviews from real customers to make informed decisions
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Business Network</h3>
              <p className="text-gray-600">
                Connect businesses to offer combined deals and grow together
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Easy Booking</h3>
              <p className="text-gray-600">
                Book services instantly with real-time calendar and secure payments
              </p>
            </div>
          </div>
        </div>

        {/* CTA for Businesses */}
        <div className="bg-gradient-to-r from-primary-600 to-blue-700 rounded-3xl p-12 text-center text-white mb-20">
          <h2 className="text-4xl font-bold mb-4">Are you a local business?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join LinkedTown and connect with customers in your community
          </p>
          <button
            onClick={() => router.push('/for-businesses')}
            className="bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center space-x-2"
          >
            <span>Get Started for Free</span>
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">LinkedTown</h3>
              <p className="text-gray-400 text-sm">
                Connecting local businesses with their community
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Customers</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/search" className="hover:text-white">Find Services</a></li>
                <li><a href="/how-it-works" className="hover:text-white">How It Works</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Businesses</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/for-businesses" className="hover:text-white">Get Started</a></li>
                <li><a href="/pricing" className="hover:text-white">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/about" className="hover:text-white">About Us</a></li>
                <li><a href="/contact" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 LinkedTown. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
