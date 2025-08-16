import { useUser } from "@clerk/react-router";
import { useEffect } from "react";
import { useFetcher, useNavigate, useLocation } from "react-router";

export function UserSync() {
  const { user } = useUser();
  const fetcher = useFetcher();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user && user.primaryEmailAddress?.emailAddress) {
      // Check if user exists in database and create if not
      fetcher.submit(
        {
          intent: "check_user_profile",
          clerk_id: user.id,
          name: user.fullName || user.firstName || "Unknown",
          email: user.primaryEmailAddress.emailAddress,
        },
        { method: "post", action: "/api/sync-user" }
      );
    }
  }, [user]);

  useEffect(() => {
    if (fetcher.data?.needsOnboarding && !location.pathname.startsWith('/onboarding')) {
      navigate('/onboarding');
    }
  }, [fetcher.data, navigate, location.pathname]);

  return null; // This component doesn't render anything
}