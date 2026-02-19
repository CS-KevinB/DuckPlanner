/**
 * rentalCar.ts - CRUD operations for rental cars
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/rentalCars/trip/:tripId
export async function getRentalCarsByTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;

  if (!tripId) {
    console.error(
      "getRentalCarsByTrip: missing tripId in request params",
      req.params,
    );
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const rentalCars = await prisma.rentalCar.findMany({
      where: { tripId } as any,
      orderBy: { name: "asc" } as any,
    });

    res.json(rentalCars);
  } catch (error) {
    console.error("getRentalCarsByTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// POST /api/rentalCars
export async function createRentalCar(req: Request, res: Response) {
  const { tripId, name, pickupTime, dropoffTime, notes } = req.body;

  if (!tripId || !name) {
    console.error("createRentalCar: missing tripId or name", req.body);
    res.status(400).json({ error: "tripId and name are required" });
    return;
  }

  try {
    const rentalCar = await prisma.rentalCar.create({
      data: {
        tripId,
        name,
        pickupTime: pickupTime ? new Date(pickupTime) : null,
        dropoffTime: dropoffTime ? new Date(dropoffTime) : null,
        notes: notes ?? null,
      } as any,
    });

    res.status(201).json(rentalCar);
  } catch (error) {
    console.error("createRentalCar error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/rentalCars/:rentalCarId
export async function updateRentalCar(req: Request, res: Response) {
  const rentalCarId = req.params.rentalCarId;
  const { tripId, name, pickupTime, dropoffTime, notes } = req.body;

  if (!rentalCarId) {
    console.error(
      "updateRentalCar: missing rentalCarId in request params",
      req.params,
    );
    res.status(400).json({ error: "Rental Car ID is required" });
    return;
  }

  if (Array.isArray(rentalCarId)) {
    return res.status(400).json({ error: "Invalid rentalCarId" });
  }

  try {
    const data: any = {};
    if (tripId !== undefined) data.tripId = tripId;
    if (name !== undefined) data.name = name;
    if (pickupTime !== undefined)
      data.pickupTime = pickupTime ? new Date(pickupTime) : null;
    if (dropoffTime !== undefined)
      data.dropoffTime = dropoffTime ? new Date(dropoffTime) : null;
    if (notes !== undefined) data.notes = notes;

    const rentalCar = await prisma.rentalCar.update({
      where: { id: rentalCarId },
      data,
    });

    res.json(rentalCar);
  } catch (error) {
    console.error("updateRentalCar error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE /api/rentalCars/:rentalCarId
export async function deleteRentalCar(req: Request, res: Response) {
  const rentalCarId = req.params.rentalCarId;

  if (!rentalCarId) {
    console.error(
      "deleteRentalCar: missing rentalCarId in request params",
      req.params,
    );
    res.status(400).json({ error: "Rental Car ID is required" });
    return;
  }

  if (Array.isArray(rentalCarId)) {
    return res.status(400).json({ error: "Invalid rentalCarId" });
  }

  try {
    await prisma.rentalCar.delete({
      where: { id: rentalCarId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("deleteRentalCar error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
