/**
 * rideshare.ts - rideshare routes
 */
import { Router } from "express";
import {
  createRideshare,
  deleteRideshare,
  getRidesharesByTrip,
  updateRideshare,
} from "../controllers/rideshare.js";

class RideshareRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/rideshare/trip/:tripId
    this.router.get("/trip/:tripId", getRidesharesByTrip);

    // POST /api/rideshare
    this.router.post("/", createRideshare);

    // PUT /api/rideshare/:rideshareId
    this.router.put("/:rideshareId", updateRideshare);

    // DELETE /api/rideshare/:rideshareId
    this.router.delete("/:rideshareId", deleteRideshare);
  }
}

export default new RideshareRouter().router;
