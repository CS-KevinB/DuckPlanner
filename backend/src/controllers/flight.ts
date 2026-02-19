/**
 * flights.ts - CRUD operations for flights
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/flights/trip/:tripId
export async function getFlightsByTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;

  if (!tripId) {
    console.error(
      "getFlightsByTrip: missing tripId in request params",
      req.params,
    );
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const flights = await prisma.flight.findMany({
      where: { tripId } as any, // cast to any to keep TS happy
      orderBy: { departureTime: "asc" } as any,
    });

    res.json(flights);
  } catch (error) {
    console.error("getFlightsByTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// POST /api/flights
export async function createFlight(req: Request, res: Response) {
  const { tripId, departureTime, arrivalTime, flightNumber, seatNumber } =
    req.body;

  if (!tripId || !departureTime) {
    console.error("createFlight: missing tripId or departureTime", req.body);
    res.status(400).json({ error: "tripId and departureTime are required" });
    return;
  }

  try {
    const flight = await prisma.flight.create({
      data: {
        tripId,
        departureTime: new Date(departureTime),
        arrivalTime: arrivalTime ? new Date(arrivalTime) : null,
        flightNumber: flightNumber ?? null,
        seatNumber: seatNumber ?? null,
      } as any,
    });

    res.status(201).json(flight);
  } catch (error) {
    console.error("createFlight error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/flights/:flightId
export async function updateFlight(req: Request, res: Response) {
  const flightId = req.params.flightId;
  const { tripId, departureTime, arrivalTime, flightNumber, seatNumber } =
    req.body;

  if (!flightId) {
    console.error(
      "updateFlight: missing flightId in request params",
      req.params,
    );
    res.status(400).json({ error: "Flight ID is required" });
    return;
  }

  if (Array.isArray(flightId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  try {
    const data: any = {};
    if (tripId !== undefined) data.tripId = tripId;
    if (departureTime) data.departureTime = new Date(departureTime);
    if (arrivalTime) data.arrivalTime = new Date(arrivalTime);
    if (flightNumber !== undefined) data.flightNumber = flightNumber;
    if (seatNumber !== undefined) data.seatNumber = seatNumber;

    const flight = await prisma.flight.update({
      where: { id: flightId },
      data,
    });

    res.json(flight);
  } catch (error) {
    console.error("updateFlight error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE /api/flights/:flightId
export async function deleteFlight(req: Request, res: Response) {
  const flightId = req.params.flightId;

  if (!flightId) {
    console.error(
      "deleteFlight: missing flightId in request params",
      req.params,
    );
    res.status(400).json({ error: "Flight ID is required" });
    return;
  }

  if (Array.isArray(flightId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  try {
    await prisma.flight.delete({
      where: { id: flightId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("deleteFlight error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
