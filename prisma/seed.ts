import { PrismaClient, UserRole } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create sample business user
  const businessUser = await prisma.user.upsert({
    where: { email: 'business@example.com' },
    update: {},
    create: {
      email: 'business@example.com',
      name: 'John Doe',
      role: UserRole.BUSINESS,
    },
  })

  // Create sample business
  const business = await prisma.business.upsert({
    where: { userId: businessUser.id },
    update: {},
    create: {
      userId: businessUser.id,
      name: 'Sparkling Clean Services',
      description: 'Professional house cleaning services in your area. We offer top-quality cleaning with attention to detail.',
      category: 'House Cleaning',
      phone: '555-0123',
      address: '123 Main St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      website: 'https://sparklingclean.example.com',
    },
  })

  // Create sample services
  const cleaningService = await prisma.service.create({
    data: {
      businessId: business.id,
      name: 'Deep House Cleaning',
      description: 'Complete deep cleaning of your home including all rooms, kitchen, and bathrooms.',
      price: 150.00,
      duration: 120,
      isActive: true,
    },
  })

  const quickCleanService = await prisma.service.create({
    data: {
      businessId: business.id,
      name: 'Quick Clean',
      description: 'Fast cleaning service for busy schedules. Perfect for maintaining cleanliness between deep cleans.',
      price: 75.00,
      duration: 60,
      isActive: true,
    },
  })

  // Create sample customer user
  const customerUser = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      name: 'Jane Smith',
      role: UserRole.CUSTOMER,
    },
  })

  console.log('✅ Database seeded successfully!')
  console.log('Sample Business User:', businessUser.email)
  console.log('Sample Customer User:', customerUser.email)
  console.log('Sample Business:', business.name)
  console.log('Sample Services:', cleaningService.name, ',', quickCleanService.name)
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
