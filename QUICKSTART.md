# Quick Start Guide

## Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure Clerk
The project comes with placeholder Clerk keys that allow the app to build.
For actual authentication to work:

1. Go to https://clerk.com and create an account
2. Create a new application
3. Copy your API keys from the dashboard
4. Update `.env.local` with your real keys:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_real_key
   CLERK_SECRET_KEY=sk_test_your_real_key
   ```

**Note**: The placeholder keys allow the build to succeed but authentication won't work until you add real keys.

### 3. Start Development Server
```bash
npm run dev
```

This starts both:
- Next.js at http://localhost:3000
- Convex at http://127.0.0.1:3210

## Test the Setup

1. **Visit http://localhost:3000**
   - Click "Sign Up" to create an account
   - You'll be redirected to `/bettor` dashboard

2. **Visit http://localhost:3000/test**
   - Click "Run Tests" to verify everything works
   - Should see all green checkmarks

3. **View Convex Dashboard**
   - Open http://127.0.0.1:6790
   - See your database tables and data

## Understanding the Structure

### User Roles
- **Bettor** (default): Can place bets on events
- **Organizer**: Can create and manage events

To become an organizer:
1. Sign up normally (you'll be a bettor)
2. Open Convex dashboard at http://127.0.0.1:6790
3. Go to the `users` table
4. Edit your user record
5. Change `role` from "bettor" to "organizer"
6. Refresh the app - you'll now see `/organizer` dashboard

### Key URLs
- `/` - Landing page
- `/bettor` - Bettor dashboard (protected)
- `/organizer` - Organizer dashboard (protected)
- `/test` - System test page

## Making Changes

### Add a New Function
1. Add it to `convex/functions.ts`:
   ```typescript
   export const myFunction = mutation({
     args: { name: v.string() },
     handler: async (ctx, args) => {
       // Your code here
     },
   });
   ```

2. Use it in your component:
   ```typescript
   import { useMutation } from "convex/react";
   import { api } from "@/convex/_generated/api";
   
   const myFunction = useMutation(api.functions.myFunction);
   
   // Call it
   await myFunction({ name: "test" });
   ```

### Add a New Page
1. Create file in `/app/your-page/page.tsx`:
   ```typescript
   "use client";
   
   export default function YourPage() {
     return <div>Your content</div>;
   }
   ```

2. Visit http://localhost:3000/your-page

## Common Issues

### "Clerk keys not found"
- Make sure you've added your Clerk keys to `.env.local`
- Make sure keys start with `pk_test_` and `sk_test_`
- Restart the dev server after adding keys

### "Convex not connecting"
- Check that Convex dev server is running (you should see both in terminal)
- Check `.env.local` has `NEXT_PUBLIC_CONVEX_URL`
- Make sure it's set to `http://127.0.0.1:3210` for local dev

### "User not found in Convex"
- The user is created automatically on first sign-in
- Try refreshing the page
- Check Convex dashboard to see if user exists

## Next Steps

1. **Build Organizer Features**
   - Event creation form
   - Team management
   - View all bets

2. **Build Bettor Features**
   - Event lookup by code
   - Bet placement
   - View bet history

3. **Add Stripe Integration**
   - Payment processing
   - Payouts to winners

4. **Deploy to Production**
   - Deploy Convex: `npx convex deploy`
   - Deploy Next.js to Vercel
   - Update environment variables

## Need Help?

- Convex Docs: https://docs.convex.dev
- Clerk Docs: https://clerk.com/docs
- Next.js Docs: https://nextjs.org/docs

See `SETUP.md` for detailed documentation.
See `IMPLEMENTATION_SUMMARY.md` for implementation details.
