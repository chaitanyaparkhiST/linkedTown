import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const service = searchParams.get('service')
    const city = searchParams.get('city')

    const where: any = {
      isActive: true,
    }

    if (service) {
      where.OR = [
        { name: { contains: service, mode: 'insensitive' } },
        { description: { contains: service, mode: 'insensitive' } },
        { business: { category: { contains: service, mode: 'insensitive' } } },
      ]
    }

    if (city) {
      where.business = {
        ...where.business,
        city: { contains: city, mode: 'insensitive' },
      }
    }

    const services = await prisma.service.findMany({
      where,
      include: {
        business: {
          select: {
            id: true,
            name: true,
            city: true,
            logo: true,
            category: true,
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    })

    // Calculate average rating for each service
    const servicesWithRatings = await Promise.all(
      services.map(async (service) => {
        const reviews = await prisma.review.findMany({
          where: {
            booking: {
              serviceId: service.id,
            },
          },
          select: {
            rating: true,
          },
        })

        const avgRating =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : null

        return {
          ...service,
          avgRating,
        }
      })
    )

    return NextResponse.json(servicesWithRatings)
  } catch (error) {
    console.error('Error searching services:', error)
    return NextResponse.json(
      { error: 'Failed to search services' },
      { status: 500 }
    )
  }
}
