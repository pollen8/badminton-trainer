import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("exercises", "routes/exercises.tsx"),
  route("exercises/new", "routes/exercises.new.tsx"),
  route("exercises/:id/edit", "routes/exercises.$id.edit.tsx"),
  route("exercise-sets", "routes/exercise-sets.tsx"),
  route("exercise-sets/new", "routes/exercise-sets.new.tsx"),
  route("exercise-sets/:id/edit", "routes/exercise-sets.$id.edit.tsx"),
  route("workouts", "routes/workouts.tsx"),
  route("workouts/new", "routes/workouts.new.tsx"),
  route("workouts/:id/edit", "routes/workouts.$id.edit.tsx"),
  route("workout-sessions", "routes/workout-sessions.tsx"),
  route("workout-sessions/new", "routes/workout-sessions.new.tsx"),
  route("workout-sessions/:id", "routes/workout-sessions.$id.tsx"),
  route("workout-sessions/:id/edit", "routes/workout-sessions.$id.edit.tsx"),
  route("workout-sessions/:id/workout", "routes/workout-sessions.$id.workout.tsx"),
  route("calendar", "routes/calendar.tsx"),
] satisfies RouteConfig;
