
# Bechedaw.com — Client

A community-based Buy & Sell Marketplace where buyers can discover products, sellers can manage listings, and administrators can manage the marketplace.

Built with Next.js, React, TypeScript, Tailwind CSS, and Better Auth.

## Live Demo

- **Live Website:** https://bechedaw-client-ivory.vercel.app
- **Backend API:** https://bechedaw-server-virid.vercel.app
- **API Health Check:** https://bechedaw-server-virid.vercel.app/api/health

## Repository

- **Client:** https://github.com/dhsamrat/bechedaw-client
- **Server:** https://github.com/dhsamrat/bechedaw-server

## Features

### Authentication and User Management
- User registration and login.
- Email/password authentication.
- Google OAuth login.
- Role-based access for Admin, Seller, and Buyer.
- Protected dashboard routes.

### Buyer Features
- Browse and explore products.
- Product details.
- Search products.
- Filter by category, condition, location, and price.
- Sort by newest, popularity, and price.
- Paginated product listing.
- Add and remove wishlist items.
- Checkout and Stripe payment integration.
- Order management and order tracking.
- Product reviews and ratings.

### Seller Features
- Seller application and approval workflow.
- Seller dashboard.
- Create, update, and manage product listings.
- Manage customer orders.
- Track sales and purchases.

### Admin Features
- Admin dashboard and marketplace statistics.
- User and seller management.
- Product approval and management.
- Category management.
- Order and transaction management.
- Reviews and marketplace analytics.

### Additional Features
- Responsive design for desktop, tablet, and mobile.
- Emerald green and white marketplace interface.
- Gemini-powered marketplace assistant integration (currently under testing).

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth
- MongoDB (via backend API)
- Stripe
- Recharts
- React Hook Form
- Zod
- Lucide React

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/dhsamrat/bechedaw-client.git
cd bechedaw-client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

**Environment Variables:**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |

Never expose Stripe secret keys or other backend secrets in frontend environment variables.

### 4. Start Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

### 5. Production Build

```bash
npm run build
npm start
```

## Authentication

The application uses Better Auth through the backend API.

Supported login methods:

- Email and password.
- Google OAuth.

Google OAuth configuration is managed on the backend. The Google Client Secret must never be added to the frontend environment.

## Payment Integration

Stripe Checkout is integrated for marketplace payments.

For testing, use Stripe test mode and the official Stripe test card:

```text
Card Number: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any three digits
```

Use the appropriate Stripe test publishable key in `.env.local`.

## Backend

This frontend requires the Bechedaw Express REST API.

- **Backend Repository:** https://github.com/dhsamrat/bechedaw-server
- **Production API:** https://bechedaw-server-virid.vercel.app

## Test Credentials

Public demo credentials are not currently configured.

- **Buyer:** Register a regular account through the website.
- **Seller:** Register and complete the seller application and approval process.
- **Admin:** Requires an authorized admin account.

## Deployment

- **Frontend Hosting:** Vercel
- **Backend Hosting:** Vercel
- **Database:** MongoDB Atlas
- **Authentication:** Better Auth and Google OAuth
- **Payment Gateway:** Stripe

## AI Assistant

The project includes a Gemini-powered marketplace assistant integration.

The integration is currently under testing, and successful live API availability has not yet been verified.

