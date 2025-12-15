/**
 * activity.ts - routes for activities
 */
import { Router } from "express";
import {
  getActivitiesByTrip,
  createActivity,
  updateActivity,
  deleteActivity,
} from "../controllers/activity.js";

class ActivityRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/activities/trip/:tripId
    this.router.get("/trip/:tripId", getActivitiesByTrip);

    // POST /api/activities
    this.router.post("/", createActivity);

    // PUT /api/activities/:activityId
    this.router.put("/:activityId", updateActivity);

    // DELETE /api/activities/:activityId
    this.router.delete("/:activityId", deleteActivity);
  }
}

export default new ActivityRouter().router;
