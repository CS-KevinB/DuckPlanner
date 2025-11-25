// routes/trips.ts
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
    this.router.get("/attendees/:userId", getTrips);
    this.router.get("/attending/:tripId", getAttendees);
    this.router.post("/", createTrip);
    this.router.put("/:tripId", updateTrip);
    this.router.post("/:tripId/image", upload.single("image"), postTripImage);
    this.router.delete("/:tripId", deleteTrip);
  }
}

export default new TripRouter().router;
