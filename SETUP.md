# Hackathon Bets Setup Guide

This application uses Convex for the backend database and Clerk for authentication.

## Prerequisites

- Node.js 18+
- npm or yarn

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Convex
CONVEX_DEPLOYMENT=<your-convex-deployment>
NEXT_PUBLIC_CONVEX_URL=<your-convex-url>

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>
CLERK_SECRET_KEY=<your-clerk-secret-key>
```

### Getting Clerk Credentials

The project includes placeholder Clerk API keys that allow the build to succeed.
**These are dummy keys and authentication will not work with them.**

To enable real authentication:
1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Go to API Keys in the dashboard
4. Copy the Publishable Key and Secret Key
5. Replace the placeholder keys in your `.env.local` file with your real keys

### Getting Convex Credentials

Convex is already initialized in this project. The credentials are in `.env.local`.

If you need to reinitialize or connect to a cloud deployment:

1. Run `npx convex login` to create/login to your Convex account
2. Run `npx convex dev` to initialize the project
3. Follow the prompts to create a new project or link an existing one

## Installation

```bash
npm install --legacy-peer-deps
```

## Running the Application

```bash
npm run dev
```

This will start both Next.js and Convex in parallel.

The application will be available at:
- Next.js: http://localhost:3000
- Convex Dashboard: http://127.0.0.1:6790 (local deployment)

## Database Schema

The Convex schema is defined in `convex/schema.ts` with the following tables:

### Users
- `email`: string
- `role`: "organizer" | "bettor"
- `stripeCustomerId`: optional string
- `stripeConnectId`: optional string
- `createdAt`: number

### Events
- `organizerId`: Id<"users">
- `name`: string
- `description`: string
- `date`: number
- `code`: string (unique)
- `rakePercent`: number (default 10)
- `totalPot`: number
- `status`: "open" | "closed" | "winner_picked"
- `winnerTeamId`: optional Id<"teams">
- `createdAt`: number

### Teams
- `eventId`: Id<"events">
- `name`: string
- `betCount`: number
- `betTotal`: number

### Bets
- `userId`: Id<"users">
- `eventId`: Id<"events">
- `teamId`: Id<"teams">
- `amount`: number
- `status`: "pending" | "paid" | "won" | "lost" | "refunded"
- `stripePaymentId`: optional string
- `createdAt`: number

## Available Functions

All Convex functions are in `convex/functions.ts`:

### Mutations
- `createUser(email, role)` - Create a new user
- `createEvent(organizerId, name, description, date, code, rakePercent?)` - Create an event
- `createTeam(eventId, name)` - Create a team for an event
- `createBet(userId, eventId, teamId, amount, stripePaymentId?)` - Place a bet
- `pickWinner(eventId, winnerTeamId)` - Pick a winner and update bet statuses

### Queries
- `getUserByEmail(email)` - Get user by email
- `getEventByCode(code)` - Get event and teams by code
- `getEventsByOrganizer(organizerId)` - Get all events for an organizer
- `getTeamsByEvent(eventId)` - Get all teams for an event
- `getBetsByUser(userId)` - Get all bets for a user
- `getBetsByEvent(eventId)` - Get all bets for an event

## Protected Routes

The application has two protected sections:

- `/organizer` - For event organizers (requires `role: "organizer"`)
- `/bettor` - For bettors (requires `role: "bettor"`)

Users are automatically created with the "bettor" role on first sign-in. Update the role in the database to make a user an organizer.

## Testing

1. Sign up with Clerk at http://localhost:3000
2. You'll be automatically redirected to `/bettor` (default role)
3. To test organizer features, update your user role in the Convex dashboard
4. Navigate to `/organizer` to see the organizer dashboard

## Architecture

- **Frontend**: Next.js 16 with React 19, TypeScript, Tailwind CSS 4
- **Backend**: Convex (serverless database with real-time capabilities)
- **Authentication**: Clerk
- **State Management**: Convex React hooks (useQuery, useMutation)
- **Styling**: Tailwind CSS with dark mode support

## Project Structure

```
/app
  /organizer       - Organizer dashboard and features
  /bettor          - Bettor dashboard and features
  layout.tsx       - Root layout with providers
  page.tsx         - Landing page
/components
  providers.tsx    - Clerk and Convex providers
/convex
  schema.ts        - Database schema
  functions.ts     - All Convex functions
  /_generated      - Auto-generated Convex types
/lib
  auth.ts          - Auth hooks and utilities
  convex.ts        - Convex client setup
```
