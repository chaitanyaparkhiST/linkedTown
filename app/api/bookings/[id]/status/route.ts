import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { status } = await request.json()

    const booking = await prisma.booking.update({
      where: { id: params.id },
      data: { status },
    })

    // Create notification for customer
    await prisma.notification.create({
      data: {
        userId: booking.userId,
        type: 'BOOKING',
        title: 'Booking Updated',
        message: `Your booking has been ${status.toLowerCase()}`,
        link: `/bookings/${booking.id}`,
      },
    })

    return NextResponse.json(booking)
  } catch (error) {
    console.error('Error updating booking:', error)
    return NextResponse.json(
      { error: 'Failed to update booking' },
      { status: 500 }
    )
  }
}
