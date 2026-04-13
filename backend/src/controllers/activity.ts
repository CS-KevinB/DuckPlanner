/**
 * activity.ts - CRUD operations for activities
 */
import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { osmGeocode } from "./geocode.js";

const prisma = new PrismaClient();

// testGeocode - test the geocoder
export async function testGeocode(req: Request, res: Response) {
  try {
    const q = String(req.query.q ?? "").trim();
    if (!q) return res.status(400).json({ error: "Missing query param: q" });

    const coords = await osmGeocode(q);
    return res.json({ query: q, coords });
  } catch (err) {
    console.error("testGeocode error:", err);
    return res.status(500).json({ error: "Geocode test failed" });
  }
}

// getActivitiesByTrip - get activities for a trip
export async function getActivitiesByTrip(req: Request, res: Response) {
  try {
    const tripId = String(req.params.tripId ?? "").trim();
    if (!tripId) return res.status(400).json({ error: "Trip ID is required" });

    const activities = await prisma.activity.findMany({
      where: { tripId },
      orderBy: { startTime: "asc" },
    });

    return res.json(activities);
  } catch (err) {
    console.error("getActivitiesByTrip error:", err);
    return res.status(500).json({ error: "Failed to fetch activities" });
  }
}

// deleteActivity - delete an activity
export async function deleteActivity(req: Request, res: Response) {
  try {
    const id = String(req.params.id ?? "").trim();
    if (!id) return res.status(400).json({ error: "Activity ID is required" });

    await prisma.activity.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    console.error("deleteActivity error:", err);
    return res.status(500).json({ error: "Failed to delete activity" });
  }
}

// createActivity - create a new activity
export async function createActivity(req: Request, res: Response) {
  try {
    // Support both styles: params or body
    const tripId = String(
      (req.params as any)?.tripId ?? req.body?.tripId ?? "",
    ).trim();

    if (!tripId) return res.status(400).json({ error: "Trip ID is required" });

    const name = String(req.body?.name ?? "").trim();
    const startTimeRaw = req.body?.startTime;
    const endTimeRaw = req.body?.endTime;
    const notes = req.body?.notes ?? null;

    const location = String(req.body?.location ?? "").trim();

    if (!name) return res.status(400).json({ error: "name is required" });
    if (!startTimeRaw)
      return res.status(400).json({ error: "startTime is required" });

    const startTime = new Date(startTimeRaw);
    if (Number.isNaN(startTime.getTime())) {
      return res.status(400).json({ error: "startTime must be a valid date" });
    }

    const endTime = endTimeRaw ? new Date(endTimeRaw) : null;
    if (endTime && Number.isNaN(endTime.getTime())) {
      return res.status(400).json({ error: "endTime must be a valid date" });
    }

    const geocodeQuery = location || name;

    let lat: number | null = null;
    let lng: number | null = null;

    if (geocodeQuery) {
      const coords = await osmGeocode(geocodeQuery);
      lat = coords?.lat ?? null;
      lng = coords?.lng ?? null;
    }

    const created = await prisma.activity.create({
      data: {
        tripId,
        name,
        startTime,
        endTime,
        notes,

        location: location || null,
        lat,
        lng,
      },
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error("createActivity error:", err);
    return res.status(500).json({ error: "Failed to create activity" });
  }
}

// editActivity - edit an existing activity
export async function editActivity(req: Request, res: Response) {
  try {
    const activityId = req.params.activityId;
    if (!activityId || Array.isArray(activityId)) {
      return res.status(400).json({ error: "Activity ID is required" });
    }
    const name = String(req.body?.name ?? "").trim();
    const location = String(req.body?.location ?? "").trim();
    const geocodeQuery = location || name;

    let lat: number | null = null;
    let lng: number | null = null;

    if (geocodeQuery) {
      const coords = await osmGeocode(geocodeQuery);
      lat = coords?.lat ?? null;
      lng = coords?.lng ?? null;
    }

    const updated = await prisma.activity.update({
      where: { id: activityId },
      data: {
        name: req.body.name,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
        notes: req.body.notes,
        location: location || null,
        lat: lat,
        lng: lng,
      },
    });
    return res.json(updated);
  } catch (err) {
    console.error("editActivity error:", err);
    return res.status(500).json({ error: "Failed to edit activity" });
  }
}
