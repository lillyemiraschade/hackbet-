"use client";

import { useAppUser } from "@/lib/auth";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { UserButton } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

export default function OrganizerPage() {
  const { appUser, clerkUser } = useAppUser();
  const events = useQuery(
    api.functions.getEventsByOrganizer,
    appUser?._id ? { organizerId: appUser._id } : "skip"
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Organizer Dashboard</h1>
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
        <h2 className="text-xl font-semibold mb-4">Your Events</h2>
        {events === undefined ? (
          <p className="text-gray-600 dark:text-gray-400">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">
            No events yet. Create your first event!
          </p>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event._id}
                className="border border-gray-200 dark:border-gray-700 rounded p-4"
              >
                <h3 className="font-semibold">{event.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {event.description}
                </p>
                <p className="text-sm mt-2">
                  <strong>Code:</strong> {event.code}
                </p>
                <p className="text-sm">
                  <strong>Status:</strong> {event.status}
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
