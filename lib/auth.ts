"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect } from "react";
import type { Id } from "../convex/_generated/dataModel";

export type UserRole = "organizer" | "bettor";

export interface AppUser {
  _id: Id<"users">;
  email: string;
  role: UserRole;
  stripeCustomerId?: string;
  stripeConnectId?: string;
  createdAt: number;
}

export function useAppUser() {
  const { user: clerkUser, isLoaded } = useUser();
  const createUser = useMutation(api.functions.createUser);
  const appUser = useQuery(
    api.functions.getUserByEmail,
    clerkUser?.primaryEmailAddress?.emailAddress
      ? { email: clerkUser.primaryEmailAddress.emailAddress }
      : "skip"
  );

  useEffect(() => {
    if (
      isLoaded &&
      clerkUser?.primaryEmailAddress?.emailAddress &&
      appUser === null
    ) {
      // Create user in Convex if they don't exist
      // Default to bettor role, can be updated later
      createUser({
        email: clerkUser.primaryEmailAddress.emailAddress,
        role: "bettor",
      }).catch((error) => {
        console.error("Failed to create user:", error);
      });
    }
  }, [isLoaded, clerkUser, appUser, createUser]);

  return {
    clerkUser,
    appUser: appUser as AppUser | null | undefined,
    isLoaded,
  };
}
