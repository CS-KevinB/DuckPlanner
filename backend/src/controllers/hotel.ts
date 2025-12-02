import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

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

// POST /api/hotels
export async function createHotel(req: Request, res: Response) {
  const { tripId, checkIn, checkOut, address, roomNumber } = req.body;

  if (!tripId || !checkIn || !checkOut || !address) {
    console.error("createHotel: missing required fields", req.body);
    res.status(400).json({
      error: "tripId, checkIn, checkOut, and address are required",
    });
    return;
  }

  try {
    const hotel = await prisma.hotel.create({
      data: {
        tripId,
        checkIn: new Date(checkIn), // frontend sends "YYYY-MM-DD"
        checkOut: new Date(checkOut),
        address,
        roomNumber: roomNumber ?? null,
      } as any,
    });

    res.status(201).json(hotel);
  } catch (error) {
    console.error("createHotel error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/hotels/:hotelId
export async function updateHotel(req: Request, res: Response) {
  const hotelId = req.params.hotelId;
  const { tripId, checkIn, checkOut, address, roomNumber } = req.body;

  if (!hotelId) {
    console.error("updateHotel: missing hotelId in request params", req.params);
    res.status(400).json({ error: "Hotel ID is required" });
    return;
  }

  try {
    const data: any = {};

    if (tripId !== undefined) data.tripId = tripId;
    if (checkIn) data.checkIn = new Date(checkIn);
    if (checkOut) data.checkOut = new Date(checkOut);
    if (address !== undefined) data.address = address;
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
