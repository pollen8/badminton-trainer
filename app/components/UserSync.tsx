import { useUser } from "@clerk/react-router";
import { useEffect } from "react";
import { useFetcher } from "react-router";

export function UserSync() {
  const { user } = useUser();
  const fetcher = useFetcher();

  useEffect(() => {
    if (user && user.primaryEmailAddress?.emailAddress) {
      // Check if user exists in database and create if not
      fetcher.submit(
        {
          intent: "sync_user",
          clerk_id: user.id,
          name: user.fullName || user.firstName || "Unknown",
          email: user.primaryEmailAddress.emailAddress,
        },
        { method: "post", action: "/api/sync-user" }
      );
    }
  }, [user]);

  return null; // This component doesn't render anything
}