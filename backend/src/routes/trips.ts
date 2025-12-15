/**
 * trips.ts - routes for trips
 */
import { Router } from "express";
import {
  getTrips,
  createTrip,
  updateTrip,
  deleteTrip,
  getAttendees,
  postTripImage,
} from "../controllers/trips.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

class TripRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/trips/attendees/:userId
    this.router.get("/attendees/:userId", getTrips);
    // GET /api/trips/attending/:tripId
    this.router.get("/attending/:tripId", getAttendees);
    // POST /api/trips
    this.router.post("/", createTrip);
    // PUT /api/trips/:tripId
    this.router.put("/:tripId", updateTrip);
    // POST /api/trips/:tripId/image
    this.router.post("/:tripId/image", upload.single("image"), postTripImage);
    // DELETE /api/trips/:tripId
    this.router.delete("/:tripId", deleteTrip);
  }
}

export default new TripRouter().router;
