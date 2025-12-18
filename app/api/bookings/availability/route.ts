import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parse, format, addMinutes, setHours, setMinutes } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const serviceId = searchParams.get('serviceId')
    const dateStr = searchParams.get('date')

    if (!serviceId || !dateStr) {
      return NextResponse.json(
        { error: 'Missing serviceId or date' },
        { status: 400 }
      )
    }

    const date = new Date(dateStr)
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { business: true },
    })

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 })
    }

    // Check if date is blocked
    const blockedDates = await prisma.blockedDate.findMany({
      where: {
        businessId: service.businessId,
        AND: [
          { startDate: { lte: date } },
          { endDate: { gte: date } },
        ],
      },
    })

    if (blockedDates.length > 0) {
      return NextResponse.json([])
    }

    // Get existing bookings for the day
    const startOfDay = new Date(date.setHours(0, 0, 0, 0))
    const endOfDay = new Date(date.setHours(23, 59, 59, 999))

    const bookings = await prisma.booking.findMany({
      where: {
        serviceId,
        startTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          not: 'CANCELLED',
        },
      },
    })

    // Generate time slots (9 AM to 5 PM)
    const slots = []
    const startHour = 9
    const endHour = 17
    const slotInterval = 30 // minutes

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotInterval) {
        const slotTime = setMinutes(setHours(new Date(date), hour), minute)
        const slotEndTime = addMinutes(slotTime, service.duration)

        // Check if slot conflicts with existing booking
        const hasConflict = bookings.some((booking) => {
          const bookingStart = new Date(booking.startTime)
          const bookingEnd = new Date(booking.endTime)
          return (
            (slotTime >= bookingStart && slotTime < bookingEnd) ||
            (slotEndTime > bookingStart && slotEndTime <= bookingEnd) ||
            (slotTime <= bookingStart && slotEndTime >= bookingEnd)
          )
        })

        // Check if slot is in the past
        const now = new Date()
        const isPast = slotTime < now

        slots.push({
          time: format(slotTime, 'h:mm a'),
          available: !hasConflict && !isPast,
        })
      }
    }

    return NextResponse.json(slots)
  } catch (error) {
    console.error('Error fetching availability:', error)
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    )
  }
}
