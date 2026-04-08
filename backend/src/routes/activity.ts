/**
 * activity.ts - activity routes
 */
import { Router } from "express";
import {
  getActivitiesByTrip,
  createActivity,
  testGeocode,
  deleteActivity,
  editActivity,
} from "../controllers/activity.js";

class ActivityRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // test endpoint
    this.router.get("/test-geocode", testGeocode);
    this.router.get("/trip/:tripId", getActivitiesByTrip);
    this.router.post("/", createActivity);
    this.router.put("/:activityId", editActivity);
    this.router.delete("/:id", deleteActivity);
  }
}

export default new ActivityRouter().router;
