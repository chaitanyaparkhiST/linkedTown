# LinkedTown - Local Business Booking Platform

A LinkedIn-style platform for local small businesses to connect, offer services, and grow together. Built with Next.js 14, TypeScript, Prisma, and Stripe.

## Features

### For Customers
- **Easy Search Interface**: Google-style search for local services by city and service name
- **Service Discovery**: Browse local businesses and their offerings
- **Booking System**: Book services with real-time calendar availability
- **Secure Payments**: Stripe integration for secure payment processing
- **Reviews & Ratings**: Leave reviews and star ratings for services
- **Social Login**: Sign in with Google, Facebook, or LinkedIn

### For Businesses
- **Professional Profiles**: LinkedIn-style business profiles with logo, cover image, and description
- **Service Management**: Create and manage multiple services with pricing and duration
- **Calendar Management**: Block dates for holidays and manage availability
- **Booking Management**: Accept, confirm, or cancel bookings
- **Business Dashboard**: Overview of bookings, revenue, and business stats
- **Connections**: Connect with other local businesses (LinkedIn-style)
- **Combined Deals**: Create special offers with connected businesses
- **Notifications**: Email and in-app notifications for bookings and activities
- **Social Sharing**: Share profiles and deals on social media platforms

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js (Google, Facebook, LinkedIn)
- **Database**: PostgreSQL with Prisma ORM
- **Payments**: Stripe
- **Calendar**: React Big Calendar, date-fns
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account
- OAuth credentials (Google, Facebook, LinkedIn)

## Getting Started

### 1. Clone the repository

\`\`\`bash
git clone <repository-url>
cd linkedTown
\`\`\`

### 2. Install dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set up environment variables

Copy the example environment file:

\`\`\`bash
cp .env.example .env
\`\`\`

Update `.env` with your credentials:

\`\`\`env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/linkedtown?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# OAuth Providers
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

FACEBOOK_CLIENT_ID="your-facebook-client-id"
FACEBOOK_CLIENT_SECRET="your-facebook-client-secret"

LINKEDIN_CLIENT_ID="your-linkedin-client-id"
LINKEDIN_CLIENT_SECRET="your-linkedin-client-secret"

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email (optional, for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="noreply@linkedtown.com"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
\`\`\`

### 4. Set up the database

Generate Prisma client and run migrations:

\`\`\`bash
npx prisma generate
npx prisma db push
\`\`\`

Optional: Seed the database with sample data:

\`\`\`bash
npx prisma db seed
\`\`\`

### 5. Run the development server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## OAuth Setup

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

### Facebook OAuth
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add Facebook Login product
4. Configure OAuth redirect URI: `http://localhost:3000/api/auth/callback/facebook`

### LinkedIn OAuth
1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Create a new app
3. Add OAuth 2.0 scopes: r_emailaddress, r_liteprofile
4. Add redirect URL: `http://localhost:3000/api/auth/callback/linkedin`

## Stripe Setup

1. Create a [Stripe account](https://stripe.com)
2. Get your API keys from the Dashboard
3. Set up webhook endpoint: `http://localhost:3000/api/webhooks/stripe`
4. Add webhook secret to `.env`

## Database Schema

The application uses the following main models:

- **User**: Customer and business user accounts
- **Business**: Business profile information
- **Service**: Services offered by businesses
- **Booking**: Customer bookings with payment info
- **Review**: Customer reviews and ratings
- **Connection**: Business-to-business connections
- **Deal**: Combined deals between connected businesses
- **BlockedDate**: Business availability management
- **Notification**: User notifications

## Project Structure

\`\`\`
linkedTown/
├── app/                      # Next.js app directory
│   ├── api/                 # API routes
│   │   ├── auth/           # NextAuth routes
│   │   ├── bookings/       # Booking management
│   │   ├── business/       # Business endpoints
│   │   ├── dashboard/      # Dashboard stats
│   │   └── services/       # Service endpoints
│   ├── booking/            # Booking pages
│   ├── business/           # Business profile pages
│   ├── dashboard/          # Business dashboard
│   ├── search/             # Search interface
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Homepage
│   └── globals.css         # Global styles
├── components/             # React components
│   ├── Navbar.tsx         # Navigation
│   └── Providers.tsx      # Context providers
├── lib/                   # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Prisma client
│   └── utils.ts          # Helper functions
├── prisma/               # Database schema
│   └── schema.prisma     # Prisma schema
├── public/               # Static assets
├── types/                # TypeScript types
└── .env.example          # Environment variables template
\`\`\`

## Key Features Implementation

### Booking System
- Real-time calendar availability checking
- Time slot generation (30-minute intervals, 9 AM - 5 PM)
- Blocked dates support for business holidays
- Stripe payment integration
- Booking status management (PENDING, CONFIRMED, COMPLETED, CANCELLED)

### Business Connections
- LinkedIn-style connection requests
- Accept/reject connections
- View connected businesses
- Create combined deals with partners

### Reviews & Ratings
- 5-star rating system
- Written reviews for completed bookings
- Average rating calculation
- Review display on business profiles

### Notifications
- In-app notifications for bookings, reviews, connections
- Email notifications (configurable)
- Real-time notification badge
- Notification history

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Make sure to set all environment variables in your deployment platform and update:
- `NEXTAUTH_URL` to your production URL
- `NEXT_PUBLIC_APP_URL` to your production URL
- Use production Stripe keys
- Update OAuth redirect URIs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

## Support

For issues and questions, please open an issue on GitHub.

## Roadmap

- [ ] Calendar management interface for businesses
- [ ] Business connections page
- [ ] Combined deals creation and management
- [ ] Advanced search filters
- [ ] Service categories and tags
- [ ] Business analytics dashboard
- [ ] Email notification templates
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Advanced calendar features (recurring availability)
- [ ] Business verification system
- [ ] Loyalty programs
- [ ] Gift cards
- [ ] Team member management for businesses

## Screenshots

*Coming soon*

---

Built with by the LinkedTown team
