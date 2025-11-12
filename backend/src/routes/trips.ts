// routes/trips.ts
import { Router } from "express";
import {
  getTrips,
  createTrip,
  updateTrip,
  deleteTrip,
} from "../controllers/trips.js";

class TripRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    this.router.get("/", getTrips);
    this.router.post("/", createTrip);
    this.router.put("/:tripId", updateTrip);
    this.router.delete("/:tripId", deleteTrip);
  }
}

export default new TripRouter().router;
