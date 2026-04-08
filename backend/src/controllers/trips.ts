/**
 * trip.ts - CRUD operations for trips
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { del, head, put } from "@vercel/blob";
import { osmGeocode } from "./geocode.js";
import { User } from "../lib/types.js";

const prisma = new PrismaClient();

// get all trips for a TripAttendee by userId
export async function getTrips(req: Request, res: Response) {
  const userId = req.params.userId;
  const id = typeof userId === "string" ? userId : "";
  if (!userId) {
    console.error("getTrips: missing userId in query params", req.query);
    res.status(400).json({ error: "User ID is required" });
    return;
  }
  try {
    const tripsAttended = await prisma.tripAttendee.findMany({
      where: {
        userId: id,
      },
    });
    let trips = [];
    for (const trip of tripsAttended) {
      trips.push(
        await prisma.trip.findUnique({
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
            notes: true,
            image: true,
            destination: true,
            lat: true,
            lng: true,
          },
          where: {
            id: trip.tripId,
          },
        }),
      );
    }
    res.json(trips);
  } catch (error: any) {
    console.error("getTrips error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// get all TripAttendees for a Trip by tripId
export async function getAttendees(req: Request, res: Response) {
  const tripId = req.params.tripId;
  const id = typeof tripId === "string" ? tripId : "";
  if (!tripId) {
    console.error("getAttendees: missing tripId in request params", req.params);
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }
  try {
    const attendees = await prisma.tripAttendee.findMany({
      where: {
        tripId: id,
      },
    });
    let users = [];
    for (const attendee of attendees) {
      users.push(
        await prisma.user.findUnique({
          where: {
            id: attendee.userId,
          },
        }),
      );
    }
    res.json(users);
  } catch (error) {
    console.error("getAttendees error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// get the trip image url
async function getTripImage(tripId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip || !trip.image) {
    return;
  }

  // Only call head() for Vercel Blob URLs — other URLs (e.g. Unsplash) are returned as-is
  if (!trip.image.includes("blob.vercel-storage.com")) {
    return trip.image;
  }

  const blob = await head(trip.image);

  return blob.url;
}

// update trip image in vercel blob storage
async function updateTripImage(
  tripId: string,
  image: Express.Multer.File | undefined,
) {
  if (!image) {
    console.error("updateTripImage: no image provided");
    return;
  }

  const currentImage = await getTripImage(tripId);

  if (currentImage) {
    await del(currentImage);
  }

  const blob = await put(
    `articles/${tripId}/${image.originalname}`,
    image.buffer,
    {
      access: "public",
    },
  );

  return blob.url;
}

// create a new trip and attendees for the trip
export async function createTrip(req: Request, res: Response) {
  const { userId, name, startDate, endDate, attendees, notes, destination } =
    req.body;
  const geocodeQuery = (destination ?? "").trim() || (name ?? "").trim();
  let lat: number | null = null;
  let lng: number | null = null;
  if (geocodeQuery) {
    const coords = await osmGeocode(geocodeQuery);
    lat = coords?.lat ?? null;
    lng = coords?.lng ?? null;
  }
  if (!userId) {
    console.error("createTrip: missing userId in request body", req.body);
    res.status(400).json({ error: "User ID is required" });
    return;
  }

  try {
    // create trip
    const initialTrip = await prisma.trip.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        notes: notes || null,
        image: null,
        destination: (destination ?? "").trim() || null,
        lat,
        lng,
      },
    });

    const trip = await prisma.trip.findUnique({
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        notes: true,
        image: true,
        destination: true,
        lat: true,
        lng: true,
      },
      where: {
        id: initialTrip.id,
      },
    });

    if (!trip) {
      console.error("createTrip: trip not found", initialTrip);
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    // find users by email from attendees and the user who created the trip
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
    });
    const users = await prisma.user.findMany({
      where: {
        email: {
          in: attendees,
        },
      },
    });

    const allUsers = currentUser ? [currentUser, ...users] : users;

    // create trip attendees for each user
    for (const user of allUsers) {
      await prisma.tripAttendee.create({
        data: {
          userId: user.id,
          tripId: trip.id,
        },
      });
    }
    res.json(trip);
  } catch (error) {
    console.error("createTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// update a trip and attendees for the trip
export async function updateTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;
  const id = typeof tripId === "string" ? tripId : "";
  const { name, startDate, endDate, attendees, notes, destination } = req.body;

  if (!tripId) {
    console.error("updateTrip: missing tripId in request params", req.params);
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const geocodeQuery = (destination ?? "").trim() || (name ?? "").trim();
    let lat: number | null = null;
    let lng: number | null = null;
    if (geocodeQuery) {
      const coords = await osmGeocode(geocodeQuery);
      lat = coords?.lat ?? null;
      lng = coords?.lng ?? null;
    }

    const imageUrl = await getTripImage(id);
    const trip = await prisma.trip.update({
      where: { id: id },
      data: {
        name: name || undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        notes: notes !== undefined ? notes : undefined,
        image: imageUrl,
        destination: (destination ?? "").trim() || null,
        lat,
        lng,
      },
    });

    // delete all attendees on update and recreate them
    const oldAttendees = await prisma.tripAttendee.deleteMany({
      where: {
        tripId: trip.id,
      },
    });
    const users = await prisma.user.findMany({
      where: {
        email: {
          in: attendees,
        },
      },
    });
    const newAttendees = await prisma.tripAttendee.createMany({
      data: attendees.map((attendee: string) => ({
        userId: users.find((user: User) => user.email === attendee)?.id || "",
        tripId: trip.id,
      })),
    });

    res.json(trip);
  } catch (error) {
    console.error("updateTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Creates a new trip image in memory
export async function postTripImage(req: Request, res: Response) {
  const tripId = req.params.tripId;
  const id = typeof tripId === "string" ? tripId : "";
  const image = req.file;
  if (!tripId) {
    console.error(
      "postTripImage: missing tripId in request params",
      req.params,
    );
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    const imageUrl = await updateTripImage(id, image);
    const imageUpdate = await prisma.trip.update({
      where: { id: id },
      data: { image: imageUrl },
    });
    res.json({ imageUrl });
  } catch (error) {
    console.error("postTripImage error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Deletes a trip from memory
export async function deleteTrip(req: Request, res: Response) {
  const tripId = req.params.tripId;
  const id = typeof tripId === "string" ? tripId : "";
  if (!tripId) {
    console.error("deleteTrip: missing tripId in request params", req.params);
    res.status(400).json({ error: "Trip ID is required" });
    return;
  }

  try {
    await prisma.trip.delete({
      where: { id: id },
    });
    await prisma.tripAttendee.deleteMany({
      where: {
        tripId: id,
      },
    });
    res.json({ success: true });
  } catch (error) {
    console.error("deleteTrip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
