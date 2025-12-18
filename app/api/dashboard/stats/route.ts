import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'BUSINESS') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const business = await prisma.business.findUnique({
      where: { userId: session.user.id },
    })

    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    const [totalBookings, pendingBookings, services, completedBookings] = await Promise.all([
      prisma.booking.count({
        where: {
          service: {
            businessId: business.id,
          },
        },
      }),
      prisma.booking.count({
        where: {
          service: {
            businessId: business.id,
          },
          status: 'PENDING',
        },
      }),
      prisma.service.count({
        where: { businessId: business.id },
      }),
      prisma.booking.findMany({
        where: {
          service: {
            businessId: business.id,
          },
          status: 'COMPLETED',
        },
        select: {
          totalPrice: true,
        },
      }),
    ])

    const totalRevenue = completedBookings.reduce((sum, booking) => sum + booking.totalPrice, 0)

    return NextResponse.json({
      totalBookings,
      pendingBookings,
      totalRevenue,
      totalServices: services,
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
