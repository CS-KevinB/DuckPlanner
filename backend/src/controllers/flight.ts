/**
 * flights.ts - CRUD operations for flights
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { osmGeocode } from "./geocode.js";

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
  const {
    tripId,
    departureTime,
    arrivalTime,
    flightNumber,
    seatNumber,
    departureAirport,
    arrivalAirport,
  } = req.body;

  if (!tripId || !departureTime) {
    console.error("createFlight: missing tripId or departureTime", req.body);
    res.status(400).json({ error: "tripId and departureTime are required" });
    return;
  }

  try {
    const dep = departureAirport ? await osmGeocode(departureAirport) : null;
    const arr = arrivalAirport ? await osmGeocode(arrivalAirport) : null;

    const flight = await prisma.flight.create({
      data: {
        tripId,
        departureTime: new Date(departureTime),
        arrivalTime: arrivalTime ? new Date(arrivalTime) : null,
        flightNumber: flightNumber ?? null,
        seatNumber: seatNumber ?? null,

        departureAirport: departureAirport ?? null,
        arrivalAirport: arrivalAirport ?? null,
        departureLat: dep?.lat ?? null,
        departureLng: dep?.lng ?? null,
        arrivalLat: arr?.lat ?? null,
        arrivalLng: arr?.lng ?? null,
      } as any,
    });

    res.status(201).json(flight);
  } catch (error) {
    console.error("createFlight error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/flights/:flightId
// PUT /api/flights/:flightId
export async function updateFlight(req: Request, res: Response) {
  const flightId = req.params.flightId;

  const {
    tripId,
    departureTime,
    arrivalTime,
    flightNumber,
    seatNumber,
    departureAirport,
    arrivalAirport,
  } = req.body;

  if (!flightId || Array.isArray(flightId)) {
    return res.status(400).json({ error: "Flight ID is required" });
  }

  try {
    const data: any = {};

    // basic fields
    if (tripId !== undefined) data.tripId = tripId;
    if (departureTime) data.departureTime = new Date(departureTime);
    if (arrivalTime !== undefined)
      data.arrivalTime = arrivalTime ? new Date(arrivalTime) : null;
    if (flightNumber !== undefined) data.flightNumber = flightNumber;
    if (seatNumber !== undefined) data.seatNumber = seatNumber;

    if (departureAirport !== undefined) {
      data.departureAirport = departureAirport;
      const dep = departureAirport ? await osmGeocode(departureAirport) : null;
      data.departureLat = dep?.lat ?? null;
      data.departureLng = dep?.lng ?? null;
    }

    if (arrivalAirport !== undefined) {
      data.arrivalAirport = arrivalAirport;
      const arr = arrivalAirport ? await osmGeocode(arrivalAirport) : null;
      data.arrivalLat = arr?.lat ?? null;
      data.arrivalLng = arr?.lng ?? null;
    }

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
