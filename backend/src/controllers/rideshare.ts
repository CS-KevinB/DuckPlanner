/**
 * rideshare.ts - CRUD operations for rideshares
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { osmGeocode } from "./geocode.js";

const prisma = new PrismaClient();

// GET /api/rideshare/trip/:tripId
export async function getRidesharesByTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;

  if (!tripId) {
    console.error(
      "getRidesharesByTrip: missing tripId in request params",
      req.params,
    );
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const rideshares = await prisma.rideshare.findMany({
      where: { tripId } as any,
      orderBy: { providerName: "asc" } as any,
    });

    res.json(rideshares);
  } catch (error) {
    console.error("getRidesharesByTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// POST /api/rideshare
export async function createRideshare(req: Request, res: Response) {
  const {
    tripId,
    providerName,
    pickupTime,
    pickupLocation,
    dropoffLocation,
    notes,
  } = req.body;

  if (!tripId || !providerName) {
    console.error("createRideshare: missing tripId or providerName", req.body);
    res.status(400).json({ error: "tripId and providerName are required" });
    return;
  }

  try {
    const pickupLoc = pickupLocation ? await osmGeocode(pickupLocation) : null;
    const dropoffLoc = dropoffLocation
      ? await osmGeocode(dropoffLocation)
      : null;

    const rideshare = await prisma.rideshare.create({
      data: {
        tripId,
        providerName,
        pickupTime: pickupTime ? new Date(pickupTime) : null,
        pickupLocation: pickupLocation ?? null,
        dropoffLocation: dropoffLocation ?? null,
        notes: notes ?? null,

        pickupLat: pickupLoc?.lat ?? null,
        pickupLng: pickupLoc?.lng ?? null,
        dropoffLat: dropoffLoc?.lat ?? null,
        dropoffLng: dropoffLoc?.lng ?? null,
      } as any,
    });

    res.status(201).json(rideshare);
  } catch (error) {
    console.error("createRideshare error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/rideshare/:rideshareId
export async function updateRideshare(req: Request, res: Response) {
  const rideshareId = req.params.rideshareId;
  const {
    tripId,
    providerName,
    pickupTime,
    pickupLocation,
    dropoffLocation,
    notes,
  } = req.body;

  if (!rideshareId) {
    console.error(
      "updateRideshare: missing rideshareId in request params",
      req.params,
    );
    res.status(400).json({ error: "Rideshare ID is required" });
    return;
  }

  if (Array.isArray(rideshareId)) {
    return res.status(400).json({ error: "Invalid rideshareId" });
  }

  try {
    const data: any = {};
    if (tripId !== undefined) data.tripId = tripId;
    if (providerName !== undefined) data.providerName = providerName;
    if (pickupTime !== undefined)
      data.pickupTime = pickupTime ? new Date(pickupTime) : null;
    if (pickupLocation !== undefined) {
      data.pickupLocation = pickupLocation ?? null;
      const pickupLoc = pickupLocation
        ? await osmGeocode(pickupLocation)
        : null;
      data.pickupLat = pickupLoc?.lat ?? null;
      data.pickupLng = pickupLoc?.lng ?? null;
    }
    if (dropoffLocation !== undefined) {
      data.dropoffLocation = dropoffLocation ?? null;
      const dropoffLoc = dropoffLocation
        ? await osmGeocode(dropoffLocation)
        : null;
      data.dropoffLat = dropoffLoc?.lat ?? null;
      data.dropoffLng = dropoffLoc?.lng ?? null;
    }
    if (notes !== undefined) data.notes = notes;

    const rideshare = await prisma.rideshare.update({
      where: { id: rideshareId },
      data,
    });

    res.json(rideshare);
  } catch (error) {
    console.error("updateRideshare error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE /api/rideshare/:rideshareId
export async function deleteRideshare(req: Request, res: Response) {
  const rideshareId = req.params.rideshareId;

  if (!rideshareId) {
    console.error(
      "deleteRideshare: missing rideshareId in request params",
      req.params,
    );
    res.status(400).json({ error: "Rideshare ID is required" });
    return;
  }

  if (Array.isArray(rideshareId)) {
    return res.status(400).json({ error: "Invalid rideshareId" });
  }

  try {
    await prisma.rideshare.delete({
      where: { id: rideshareId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("deleteRideshare error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
