/**
 * rentalCar.ts - routes for rental cars
 */
import { Router } from "express";
import {
  getRentalCarsByTrip,
  createRentalCar,
  updateRentalCar,
  deleteRentalCar,
} from "../controllers/rentalCar.js";

class RentalCarRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/rentalCars/trip/:tripId
    this.router.get("/trip/:tripId", getRentalCarsByTrip);

    // POST /api/rentalCars
    this.router.post("/", createRentalCar);

    // PUT /api/rentalCars/:rentalCarId
    this.router.put("/:rentalCarId", updateRentalCar);

    // DELETE /api/rentalCars/:rentalCarId
    this.router.delete("/:rentalCarId", deleteRentalCar);
  }
}

export default new RentalCarRouter().router;
