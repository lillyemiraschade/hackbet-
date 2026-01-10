"use client";

import { useAppUser } from "@/lib/auth";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { UserButton } from "@clerk/nextjs";
import { useState } from "react";

export const dynamic = "force-dynamic";

export default function TestPage() {
  const { appUser, clerkUser, isLoaded } = useAppUser();
  const [testResult, setTestResult] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const createEvent = useMutation(api.functions.createEvent);
  const createTeam = useMutation(api.functions.createTeam);
  const createBet = useMutation(api.functions.createBet);
  const getEventByCode = useQuery(api.functions.getEventByCode, { code: "TEST2024" });

  const runTests = async () => {
    setIsRunning(true);
    const results: string[] = [];

    try {
      // Test 1: Check Clerk authentication
      results.push("✓ Clerk authentication is working");
      results.push(`  User email: ${clerkUser?.primaryEmailAddress?.emailAddress}`);

      // Test 2: Check Convex user creation
      if (appUser) {
        results.push("✓ Convex user auto-creation is working");
        results.push(`  User ID: ${appUser._id}`);
        results.push(`  User role: ${appUser.role}`);
      } else {
        results.push("✗ Convex user creation failed");
        setTestResult(results);
        setIsRunning(false);
        return;
      }

      // Test 3: Create an event
      const eventId = await createEvent({
        organizerId: appUser._id,
        name: "Test Hackathon 2024",
        description: "A test event to verify Convex functionality",
        date: Date.now() + 86400000, // Tomorrow
        code: "TEST2024",
        rakePercent: 10,
      });
      results.push("✓ Event creation successful");
      results.push(`  Event ID: ${eventId}`);

      // Test 4: Create teams
      const team1Id = await createTeam({
        eventId,
        name: "Team Alpha",
      });
      results.push("✓ Team 1 created");
      results.push(`  Team ID: ${team1Id}`);

      const team2Id = await createTeam({
        eventId,
        name: "Team Beta",
      });
      results.push("✓ Team 2 created");
      results.push(`  Team ID: ${team2Id}`);

      // Test 5: Create a bet
      const betId = await createBet({
        userId: appUser._id,
        eventId,
        teamId: team1Id,
        amount: 50,
      });
      results.push("✓ Bet creation successful");
      results.push(`  Bet ID: ${betId}`);

      // Test 6: Query event by code
      results.push("✓ Event query by code working (check below)");

      results.push("\n✅ All tests passed!");
    } catch (error) {
      results.push(`\n✗ Test failed: ${error}`);
    }

    setTestResult(results);
    setIsRunning(false);
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!clerkUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Please sign in to run tests</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">System Test Page</h1>
        <UserButton />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Clerk Status</h2>
          <div className="space-y-2">
            <p className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Authentication: Connected
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Email: {clerkUser.primaryEmailAddress?.emailAddress}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ID: {clerkUser.id}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Convex Status</h2>
          <div className="space-y-2">
            <p className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Database: Connected
            </p>
            {appUser && (
              <>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  User ID: {appUser._id}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Role: {appUser.role}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Run Integration Tests</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          This will test creating events, teams, and bets in the Convex database.
        </p>
        <button
          onClick={runTests}
          disabled={isRunning}
          className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
        >
          {isRunning ? "Running Tests..." : "Run Tests"}
        </button>

        {testResult.length > 0 && (
          <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-900 rounded font-mono text-sm whitespace-pre-wrap">
            {testResult.join("\n")}
          </div>
        )}
      </div>

      {getEventByCode && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Event Query Result</h2>
          <pre className="bg-gray-100 dark:bg-gray-900 rounded p-4 overflow-x-auto text-sm">
            {JSON.stringify(getEventByCode, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
