"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";

export default function AuthGate({ children, returnTo, requireProfile = true }) {
  const router = useRouter();
  const { user, loading, profileComplete } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    else if (requireProfile && !profileComplete) router.replace(`/onboarding?returnTo=${encodeURIComponent(returnTo)}`);
    else if (!requireProfile && profileComplete) router.replace(returnTo);
  }, [loading, profileComplete, requireProfile, returnTo, router, user]);

  if (loading || !user || (requireProfile && !profileComplete) || (!requireProfile && profileComplete)) return <div className="grid min-h-svh place-items-center px-6 text-center text-sm text-muted-foreground" role="status">Preparing your invitation space…</div>;
  return children;
}
