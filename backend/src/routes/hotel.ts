/**
 * hotel.ts - routes for hotels
 */
import { Router } from "express";
import {
  getHotelsByTrip,
  createHotel,
  updateHotel,
  deleteHotel,
} from "../controllers/hotel.js";

const router = Router();

// GET /api/hotels/trip/:tripId
router.get("/trip/:tripId", getHotelsByTrip);

// POST /api/hotels
router.post("/", createHotel);

// PUT /api/hotels/:hotelId
router.put("/:hotelId", updateHotel);

// DELETE /api/hotels/:hotelId
router.delete("/:hotelId", deleteHotel);

export default router;
