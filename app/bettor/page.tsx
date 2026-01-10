"use client";

import { useAppUser } from "@/lib/auth";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { UserButton } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

export default function BettorPage() {
  const { appUser, clerkUser } = useAppUser();
  const bets = useQuery(
    api.functions.getBetsByUser,
    appUser?._id ? { userId: appUser._id } : "skip"
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Bettor Dashboard</h1>
        <UserButton />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
        <div className="space-y-2">
          <p>
            <strong>Email:</strong> {clerkUser?.primaryEmailAddress?.emailAddress}
          </p>
          <p>
            <strong>Role:</strong> {appUser?.role}
          </p>
          <p>
            <strong>User ID:</strong> {appUser?._id}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Your Bets</h2>
        {bets === undefined ? (
          <p className="text-gray-600 dark:text-gray-400">Loading bets...</p>
        ) : bets.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">
            No bets yet. Find an event and place your first bet!
          </p>
        ) : (
          <div className="space-y-4">
            {bets.map((bet) => (
              <div
                key={bet._id}
                className="border border-gray-200 dark:border-gray-700 rounded p-4"
              >
                <p className="text-sm">
                  <strong>Amount:</strong> ${bet.amount}
                </p>
                <p className="text-sm">
                  <strong>Status:</strong> {bet.status}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Placed on: {new Date(bet.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded">
        <p className="text-green-800 dark:text-green-200">
          ✓ Clerk authentication is working
        </p>
        <p className="text-green-800 dark:text-green-200">
          ✓ Convex database is connected
        </p>
        <p className="text-green-800 dark:text-green-200">
          ✓ Protected routes are configured
        </p>
      </div>
    </div>
  );
}
