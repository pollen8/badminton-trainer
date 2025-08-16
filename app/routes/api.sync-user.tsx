import type { Route } from "./+types/api.sync-user";
import { userQueries } from "~/db/queries";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  
  if (intent === "check_user_profile") {
    const clerkId = formData.get("clerk_id") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;

    try {
      // Check if user already exists by clerk_id
      let existingUser = userQueries.getByClerkId(clerkId);
      
      if (!existingUser) {
        // Create minimal user record
        userQueries.create({
          clerk_id: clerkId,
          name,
          email,
        });
        existingUser = userQueries.getByClerkId(clerkId);
      }
      
      // Check if profile is complete (has all required onboarding fields)
      const needsOnboarding = !existingUser?.age || 
                             !existingUser?.weight_kg || 
                             !existingUser?.height_cm || 
                             !existingUser?.exercise_frequency_per_week || 
                             !existingUser?.badminton_level;
      
      return { 
        success: true, 
        needsOnboarding,
        user: existingUser 
      };
    } catch (error) {
      console.error("Failed to check user profile:", error);
      return { error: "Failed to check user profile" };
    }
  }

  return { error: "Invalid action" };
}