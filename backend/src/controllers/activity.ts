/**
 * activity.ts - CRUD operations for activities
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/activities/trip/:tripId
export async function getActivitiesByTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;

  if (!tripId) {
    console.error(
      "getActivitiesByTrip: missing tripId in request params",
      req.params,
    );
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const activities = await prisma.activity.findMany({
      where: { tripId } as any,
      orderBy: { name: "asc" } as any,
    });

    res.json(activities);
  } catch (error) {
    console.error("getActivitiesByTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// POST /api/activities
export async function createActivity(req: Request, res: Response) {
  const { tripId, name, startTime, endTime, notes } = req.body;

  if (!tripId || !name) {
    console.error("createActivity: missing tripId or name", req.body);
    res.status(400).json({ error: "tripId and name are required" });
    return;
  }

  try {
    const activity = await prisma.activity.create({
      data: {
        tripId,
        name,
        startTime: startTime ? new Date(startTime) : null,
        endTime: endTime ? new Date(endTime) : null,
        notes: notes ?? null,
      } as any,
    });

    res.status(201).json(activity);
  } catch (error) {
    console.error("createActivity error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /api/activities/:activityId
export async function updateActivity(req: Request, res: Response) {
  const activityId = req.params.activityId;
  const { tripId, name, startTime, endTime, notes } = req.body;

  if (!activityId) {
    console.error(
      "updateActivity: missing activityId in request params",
      req.params,
    );
    res.status(400).json({ error: "Activity ID is required" });
    return;
  }

  if (Array.isArray(activityId)) {
    return res.status(400).json({ error: "Invalid activityId" });
  }

  try {
    const data: any = {};
    if (tripId !== undefined) data.tripId = tripId;
    if (name !== undefined) data.name = name;
    if (startTime !== undefined)
      data.startTime = startTime ? new Date(startTime) : null;
    if (endTime !== undefined)
      data.endTime = endTime ? new Date(endTime) : null;
    if (notes !== undefined) data.notes = notes;

    const activity = await prisma.activity.update({
      where: { id: activityId },
      data,
    });

    res.json(activity);
  } catch (error) {
    console.error("updateActivity error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE /api/activities/:activityId
export async function deleteActivity(req: Request, res: Response) {
  const activityId = req.params.activityId;

  if (!activityId) {
    console.error(
      "deleteActivity: missing activityId in request params",
      req.params,
    );
    res.status(400).json({ error: "Activity ID is required" });
    return;
  }

  if (Array.isArray(activityId)) {
    return res.status(400).json({ error: "Invalid activityId" });
  }

  try {
    await prisma.activity.delete({
      where: { id: activityId },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("deleteActivity error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
