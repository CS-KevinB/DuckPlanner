import { Router } from "express";
import {
  getActivitiesByTrip,
  createActivity,
  testGeocode,
  deleteActivity,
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
    this.router.delete("/:id", deleteActivity);
  }
}

export default new ActivityRouter().router;
