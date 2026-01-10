"use client";

import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAppUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function Home() {
  const { isSignedIn } = useUser();
  const { appUser, isLoaded } = useAppUser();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn && isLoaded && appUser) {
      if (appUser.role === "organizer") {
        router.push("/organizer");
      } else {
        router.push("/bettor");
      }
    }
  }, [isSignedIn, isLoaded, appUser, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-8 py-32 px-16 bg-white dark:bg-black">
        <div className="flex flex-col items-center text-center gap-6">
          <h1 className="text-4xl font-bold tracking-tight text-black dark:text-white">
            Hackathon Bets
          </h1>
          <p className="max-w-md text-lg text-gray-600 dark:text-gray-400">
            Place bets on your favorite hackathon teams and watch the excitement unfold!
          </p>
          
          {!isSignedIn && (
            <div className="flex gap-4 mt-8">
              <SignInButton mode="modal">
                <button className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-lg font-semibold hover:opacity-90 transition">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-6 py-3 border-2 border-black dark:border-white text-black dark:text-white rounded-lg font-semibold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition">
                  Sign Up
                </button>
              </SignUpButton>
            </div>
          )}

          {isSignedIn && (
            <div className="mt-8">
              <p className="text-gray-600 dark:text-gray-400">
                Redirecting to your dashboard...
              </p>
            </div>
          )}
        </div>

        <div className="mt-12 p-6 bg-gray-100 dark:bg-gray-900 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Features</h2>
          <ul className="space-y-2 text-left">
            <li>✓ Create and manage hackathon events</li>
            <li>✓ Place bets on competing teams</li>
            <li>✓ Track your betting history</li>
            <li>✓ Secure payments via Stripe</li>
            <li>✓ Real-time updates with Convex</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
