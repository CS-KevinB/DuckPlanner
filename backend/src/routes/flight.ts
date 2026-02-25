/**
 * flight.ts - routes for flights
 */
import { Router } from "express";
import {
  getFlightsByTrip,
  createFlight,
  updateFlight,
  deleteFlight,
} from "../controllers/flight.js";

class FlightRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/flights/trip/:tripId
    this.router.get("/trip/:tripId", getFlightsByTrip);

    // POST /api/flights
    this.router.post("/", createFlight);

    // PUT /api/flights/:flightId
    this.router.put("/:flightId", updateFlight);

    // DELETE /api/flights/:flightId
    this.router.delete("/:flightId", deleteFlight);
  }
}

export default new FlightRouter().router;
