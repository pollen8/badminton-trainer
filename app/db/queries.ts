// Import all Tauri-compatible query modules
import { userQueries } from "./queries/userQueries-tauri";
import { planQueries } from "./queries/planQueries-tauri";
import { sessionQueries } from "./queries/sessionQueries-tauri";
import { userPlanQueries } from "./queries/userPlanQueries-tauri";
import { userPlanSessionQueries } from "./queries/userPlanSessionQueries-tauri";
import { setQueries } from "./queries/exerciseSetQueries-tauri";
import { exerciseQueries } from "./queries/exerciseQueries-tauri";
import { userWeightQueries } from "./queries/userWeightQueries-tauri";
import { progressQueries } from "./queries/progressQueries-tauri";
import { calendarQueries } from "./queries/calendarQueries-tauri";

export {
  exerciseQueries,
  userWeightQueries,
  planQueries,
  sessionQueries,
  setQueries,
  progressQueries,
  userQueries,
  userPlanQueries,
  userPlanSessionQueries,
  calendarQueries,
};
