import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("exercises", "routes/exercises.tsx"),
  route("exercises/new", "routes/exercises.new.tsx"),
  route("exercises/:id/edit", "routes/exercises.$id.edit.tsx"),
  route("users", "routes/users.tsx"),
  route("users/:id/edit", "routes/users.$id.edit.tsx"),
  route("onboarding", "routes/onboarding.tsx"),
  route("onboarding/plan-selection", "routes/onboarding.plan-selection.tsx"),
  route("plans", "routes/plans.tsx"),
  route("plans/new", "routes/plans.new.tsx"),
  route("plans/:id", "routes/plans.$id.tsx"),
  route("plans/:id/edit", "routes/plans.$id.edit.tsx"),
  route("workout-sessions", "routes/workout-sessions.tsx"),
  route("workout-sessions/new", "routes/workout-sessions.new.tsx"),
  route("workout-sessions/:id", "routes/workout-sessions.$id.tsx"),
  route("workout-sessions/:id/edit", "routes/workout-sessions.$id.edit.tsx"),
  route("workout-sessions/:id/workout", "routes/workout-sessions.$id.workout.tsx"),
  route("calendar", "routes/calendar.tsx"),
  route("weight", "routes/weight.tsx"),
  route("api/sync-user", "routes/api.sync-user.tsx"),
] satisfies RouteConfig;
