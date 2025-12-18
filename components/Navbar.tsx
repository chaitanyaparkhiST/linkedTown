'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import Link from 'next/link'
import { Bell, Menu, X, User, Building2, LogOut } from 'lucide-react'
import { useState } from 'react'

export function Navbar() {
  const { data: session, status } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-gray-900">LinkedTown</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {status === 'authenticated' ? (
              <>
                {session.user?.role === 'BUSINESS' ? (
                  <>
                    <Link href="/dashboard" className="text-gray-700 hover:text-primary-600 font-medium">
                      Dashboard
                    </Link>
                    <Link href="/connections" className="text-gray-700 hover:text-primary-600 font-medium">
                      Connections
                    </Link>
                    <Link href="/deals" className="text-gray-700 hover:text-primary-600 font-medium">
                      Deals
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/bookings" className="text-gray-700 hover:text-primary-600 font-medium">
                      My Bookings
                    </Link>
                    <Link href="/search" className="text-gray-700 hover:text-primary-600 font-medium">
                      Find Services
                    </Link>
                  </>
                )}
                <Link href="/notifications" className="relative text-gray-700 hover:text-primary-600">
                  <Bell className="h-6 w-6" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    3
                  </span>
                </Link>
                <div className="flex items-center space-x-3">
                  <Link href="/profile">
                    <img
                      src={session.user?.image || '/default-avatar.png'}
                      alt="Profile"
                      className="h-8 w-8 rounded-full border-2 border-primary-600"
                    />
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="text-gray-700 hover:text-red-600 flex items-center space-x-1"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/search" className="text-gray-700 hover:text-primary-600 font-medium">
                  Find Services
                </Link>
                <Link href="/for-businesses" className="text-gray-700 hover:text-primary-600 font-medium">
                  For Businesses
                </Link>
                <button
                  onClick={() => signIn()}
                  className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 font-medium"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:text-primary-600"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t">
          <div className="px-4 py-3 space-y-3">
            {status === 'authenticated' ? (
              <>
                {session.user?.role === 'BUSINESS' ? (
                  <>
                    <Link href="/dashboard" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                      Dashboard
                    </Link>
                    <Link href="/connections" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                      Connections
                    </Link>
                    <Link href="/deals" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                      Deals
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/bookings" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                      My Bookings
                    </Link>
                    <Link href="/search" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                      Find Services
                    </Link>
                  </>
                )}
                <Link href="/notifications" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                  Notifications
                </Link>
                <Link href="/profile" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                  Profile
                </Link>
                <button
                  onClick={() => signOut()}
                  className="w-full text-left text-red-600 hover:text-red-700 font-medium py-2"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/search" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                  Find Services
                </Link>
                <Link href="/for-businesses" className="block text-gray-700 hover:text-primary-600 font-medium py-2">
                  For Businesses
                </Link>
                <button
                  onClick={() => signIn()}
                  className="w-full bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 font-medium"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
