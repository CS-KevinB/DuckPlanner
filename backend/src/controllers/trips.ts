// controllers/trips.ts
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getTrips(req: Request, res: Response) {
  const userId = req.query.userId as string;
  if (!userId) {
    console.error("getTrips: missing userId in query params", req.query);
    res.status(400).json({ error: "User ID is required" });
    return;
  }
  try {
    const trips = await prisma.trip.findMany({
      where: {
        OR: [{ userId: userId }, { attendees: { some: { id: userId } } }],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        attendees: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        startDate: "asc",
      },
    });
    res.json(trips);
  } catch (error: any) {
    console.error("getTrips error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function createTrip(req: Request, res: Response) {
  const { userId, name, startDate, endDate, attendees, notes, image } =
    req.body;

  if (!userId) {
    console.error("createTrip: missing userId in request body", req.body);
    res.status(400).json({ error: "User ID is required" });
    return;
  }

  if (!name || !startDate || !endDate) {
    console.error("createTrip: missing required fields", req.body);
    res
      .status(400)
      .json({ error: "Name, start date, and end date are required" });
    return;
  }

  try {
    const trip = await prisma.trip.create({
      data: {
        userId: userId,
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        notes: notes || null,
        image: image || null,
        attendees:
          attendees && attendees.length > 0
            ? {
                connect: attendees.map((id: string) => ({ id })),
              }
            : undefined,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        attendees: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    res.json(trip);
  } catch (error) {
    console.error("createTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;
  const { name, startDate, endDate, attendees, notes, image } = req.body;

  if (!tripId) {
    console.error("updateTrip: missing tripId in request params", req.params);
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    // removes current attendees
    await prisma.trip.update({
      where: { id: tripId },
      data: {
        attendees: {
          set: [],
        },
      },
    });

    // updates new data
    const trip = await prisma.trip.update({
      where: { id: tripId },
      data: {
        name: name || undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        notes: notes !== undefined ? notes : undefined,
        image: image !== undefined ? image : undefined,
        attendees:
          attendees && attendees.length > 0
            ? {
                connect: attendees.map((id: string) => ({ id })),
              }
            : undefined,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        attendees: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    res.json(trip);
  } catch (error) {
    console.error("updateTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function deleteTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;

  if (!tripId) {
    console.error("deleteTrip: missing tripId in request params", req.params);
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    await prisma.trip.delete({
      where: { id: tripId },
    });
    res.json({ success: true });
  } catch (error) {
    console.error("deleteTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
