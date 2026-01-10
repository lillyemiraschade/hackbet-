"use client";

import { useAppUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export const dynamic = "force-dynamic";

export default function OrganizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { appUser, isLoaded } = useAppUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && appUser && appUser.role !== "organizer") {
      router.push("/bettor");
    }
  }, [appUser, isLoaded, router]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!appUser || appUser.role !== "organizer") {
    return null;
  }

  return <div className="min-h-screen">{children}</div>;
}
