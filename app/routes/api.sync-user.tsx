import type { Route } from "./+types/api.sync-user";
import { userQueries } from "~/db/queries";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  
  if (intent === "sync_user") {
    const clerkId = formData.get("clerk_id") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;

    try {
      // Check if user already exists
      const existingUser = userQueries.getByEmail(email);
      
      if (!existingUser) {
        // Create new user in database
        userQueries.create({
          name,
          email,
        });
        
        return { success: true, created: true };
      }
      
      return { success: true, created: false };
    } catch (error) {
      console.error("Failed to sync user:", error);
      return { error: "Failed to sync user" };
    }
  }

  return { error: "Invalid action" };
}