

# Bechedaw.com — Client

A community-based Buy & Sell Marketplace built with Next.js, React, TypeScript, Tailwind CSS, and Better Auth.

## Live Demo

- Live Website: **[Add deployed client URL]**
- Backend API: **[Add deployed server URL]**

## Repository

https://github.com/dhsamrat/bechedaw-client

## Features

- User registration and authentication.
- Role-based access for Admin, Seller, and Buyer.
- Seller dashboard and product management.
- Seller application and approval workflow.
- Product browsing and details.
- Search, category, condition, location, and price filters.
- Sorting by newest, popularity, and price.
- Paginated product listing.
- Wishlist management.
- Checkout and Stripe payment integration.
- Buyer order management and order tracking.
- Product reviews and ratings.
- Admin dashboard and marketplace management.
- Responsive design for desktop and mobile.

**Note:** The Gemini-powered assistant integration is currently under testing and may not be available.

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth
- MongoDB
- Stripe
- Recharts
- React Hook Form
- Zod
- Lucide React

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/dhsamrat/bechedaw-client.git
cd bechedaw-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

Use the actual backend URL and Stripe publishable key for production.

### 4. Start development server

```bash
npm run dev
```

Open http://localhost:3000.

### 5. Production build

```bash
npm run build
npm start
```

## Backend

This application requires the Bechedaw Express API.

Backend repository:

https://github.com/dhsamrat/bechedaw-server

## Test Credentials

Demo credentials are not currently configured.

Create a regular account through registration. Admin and Seller testing requires appropriately assigned roles and seller approval.

## Deployment

- Frontend hosting: **[Add hosting provider and live URL]**
- Backend hosting: **[Add hosting provider and API URL]**

