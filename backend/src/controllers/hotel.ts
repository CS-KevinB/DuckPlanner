/**
 * hotel.ts - CRUD operations for hotels
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { osmGeocode } from "./geocode.js";

const prisma = new PrismaClient();

// GET /api/hotels/trip/:tripId
export async function getHotelsByTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;

  if (!tripId) {
    console.error(
      "getHotelsByTrip: missing tripId in request params",
      req.params,
    );
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const hotels = await prisma.hotel.findMany({
      where: { tripId } as any,
      orderBy: { checkIn: "asc" } as any,
    });

    res.json(hotels);
  } catch (error) {
    console.error("getHotelsByTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Creates a hotel event
export async function createHotel(req: Request, res: Response) {
  const {
    tripId,
    checkIn,
    checkOut,
    checkInDate,
    checkOutDate,
    address,
    roomNumber,
  } = req.body as any;

  const checkInValue: string | undefined = checkIn ?? checkInDate;
  const checkOutValue: string | undefined = checkOut ?? checkOutDate;

  if (
    typeof tripId !== "string" ||
    tripId.trim() === "" ||
    typeof checkInValue !== "string" ||
    checkInValue.trim() === "" ||
    typeof checkOutValue !== "string" ||
    checkOutValue.trim() === "" ||
    typeof address !== "string" ||
    address.trim() === ""
  ) {
    console.error("createHotel: missing required fields", req.body);
    res.status(400).json({
      error: "tripId, checkIn, checkOut, and address are required",
    });
    return;
  }

  try {
    const coords = await osmGeocode(address.trim());
    const hotel = await prisma.hotel.create({
      data: {
        tripId,
        checkIn: new Date(checkInValue),
        checkOut: new Date(checkOutValue),
        address,
        roomNumber: roomNumber ?? null,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
      } as any,
    });
    res.status(201).json(hotel);
    console.log(hotel);
  } catch (error) {
    console.error("createHotel error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/hotels/:hotelId
// Update hotel event
export async function updateHotel(req: Request, res: Response) {
  const hotelId = req.params.hotelId;

  const {
    tripId,
    checkIn,
    checkOut,
    checkInDate,
    checkOutDate,
    address,
    roomNumber,
  } = req.body as any;

  if (!hotelId) {
    console.error("updateHotel: missing hotelId in request params", req.params);
    res.status(400).json({ error: "Hotel ID is required" });
    return;
  }

  if (Array.isArray(hotelId)) {
    return res.status(400).json({ error: "Invalid hotelId" });
  }

  try {
    const data: any = {};

    if (typeof tripId === "string") data.tripId = tripId;
    const coords = await osmGeocode(address.trim());
    data.lat = coords?.lat ?? null;
    data.lng = coords?.lng ?? null;
    const checkInValue: string | undefined = checkIn ?? checkInDate;
    const checkOutValue: string | undefined = checkOut ?? checkOutDate;

    if (typeof checkInValue === "string" && checkInValue.trim() !== "") {
      data.checkIn = new Date(checkInValue);
    }
    if (typeof checkOutValue === "string" && checkOutValue.trim() !== "") {
      data.checkOut = new Date(checkOutValue);
    }
    if (typeof address === "string") data.address = address;
    if (roomNumber !== undefined) data.roomNumber = roomNumber;

    const hotel = await prisma.hotel.update({
      where: { id: hotelId },
      data,
    });

    res.json(hotel);
  } catch (error) {
    console.error("updateHotel error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE /api/hotels/:hotelId
export async function deleteHotel(req: Request, res: Response) {
  const hotelId = req.params.hotelId;

  if (!hotelId) {
    console.error("deleteHotel: missing hotelId in request params", req.params);
    res.status(400).json({ error: "Hotel ID is required" });
    return;
  }

  if (Array.isArray(hotelId)) {
    return res.status(400).json({ error: "Invalid hotelId" });
  }

  try {
    await prisma.hotel.delete({
      where: { id: hotelId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("deleteHotel error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
