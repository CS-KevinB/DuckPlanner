import { Request, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { osmGeocode } from "./geocode.js";
import {
  PrismaClient,
  Activity,
  Flight,
  Hotel,
  RentalCar,
  Rideshare,
} from "@prisma/client";

const MODEL = "gemini-flash-lite-latest";

const UNSPLASH_SEARCH_URL = "https://api.unsplash.com/search/photos";

async function getUnsplashTripImage(query: string): Promise<string | null> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY?.trim();
  const normalizedQuery = query.trim();

  if (!accessKey || !normalizedQuery) {
    return null;
  }

  const params = new URLSearchParams({
    query: `${normalizedQuery} travel`,
    orientation: "landscape",
    per_page: "1",
    content_filter: "high",
  });

  try {
    const response = await fetch(
      `${UNSPLASH_SEARCH_URL}?${params.toString()}`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          "Accept-Version": "v1",
        },
      },
    );

    if (!response.ok) {
      console.warn("Unsplash image fetch failed:", response.status);
      return null;
    }

    const data = (await response.json()) as {
      results?: Array<{
        urls?: {
          regular?: string;
          small?: string;
        };
      }>;
    };

    const image =
      data.results?.[0]?.urls?.regular || data.results?.[0]?.urls?.small;
    return typeof image === "string" ? image : null;
  } catch (error) {
    console.warn("Unsplash image fetch error:", error);
    return null;
  }
}

function convertToDate(value: string): Date {
  const trimmed = value.trim();
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
  return dateOnly.test(trimmed)
    ? new Date(`${trimmed}T00:00:00.000Z`)
    : new Date(trimmed);
}

function toUTCDateKey(value: Date): string {
  const y = value.getUTCFullYear();
  const m = String(value.getUTCMonth() + 1).padStart(2, "0");
  const d = String(value.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function listTripDays(startDate: Date, endDate: Date): Date[] {
  const days: Date[] = [];
  const current = new Date(
    Date.UTC(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth(),
      startDate.getUTCDate(),
    ),
  );
  const end = new Date(
    Date.UTC(
      endDate.getUTCFullYear(),
      endDate.getUTCMonth(),
      endDate.getUTCDate(),
    ),
  );

  while (current.getTime() <= end.getTime()) {
    days.push(new Date(current));
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return days;
}

function dateKeyFromUnknown(value: unknown): string | null {
  if (!value || typeof value !== "string") return null;
  const parsed = new Date(value);
  if (isNaN(parsed.getTime())) return null;
  return toUTCDateKey(parsed);
}

function isMealName(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes("breakfast") ||
    lower.includes("lunch") ||
    lower.includes("dinner")
  );
}

function hasExplicitDowntimeRequest(userText: string): boolean {
  const lower = userText.toLowerCase();
  return (
    lower.includes("skip day") ||
    lower.includes("free day") ||
    lower.includes("rest day") ||
    lower.includes("downtime") ||
    lower.includes("unplanned") ||
    lower.includes("relax")
  );
}

function isoAtUtcHour(day: Date, hour: number, minute = 0): string {
  return new Date(
    Date.UTC(
      day.getUTCFullYear(),
      day.getUTCMonth(),
      day.getUTCDate(),
      hour,
      minute,
      0,
      0,
    ),
  ).toISOString();
}

async function resolveFirstGeocodedPlace(
  candidates: string[],
): Promise<{ label: string; lat: number; lng: number } | null> {
  for (const raw of candidates) {
    const candidate = String(raw || "").trim();
    if (!candidate) continue;
    const coords = await osmGeocode(candidate);
    if (coords) {
      return { label: candidate, lat: coords.lat, lng: coords.lng };
    }
  }

  return null;
}

const prisma = new PrismaClient();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function generatePlanFromText(req: Request, res: Response) {
  const { userText, userId, startDate, endDate } = req.body;

  // verify a prompt and user ID are sent
  if (!userText || !userId) {
    res.status(400).json({ error: "User text and user ID are required" });
    return;
  }

  try {
    const uid = String(userId);
    const userPreferences = await prisma.userPreferences.findMany({
      where: { userId: uid },
    });

    const preferences = {
      transportation:
        userPreferences.find((p) => p.type === "transportation")?.value || "",
      budget: userPreferences.find((p) => p.type === "budget")?.value || "",
      foods: userPreferences
        .filter((p) => p.type === "food")
        .map((p) => p.value),
      activities: userPreferences
        .filter((p) => p.type === "activity")
        .map((p) => p.value),
      rooms: userPreferences
        .filter((p) => p.type === "room")
        .map((p) => p.value),
    };

    const preferencesSummary = [
      preferences.transportation
        ? `Preferred transportation: ${preferences.transportation}`
        : null,
      preferences.budget ? `Budget style: ${preferences.budget}` : null,
      preferences.foods.length
        ? `Food preferences: ${preferences.foods.join(", ")}`
        : null,
      preferences.activities.length
        ? `Activity preferences: ${preferences.activities.join(", ")}`
        : null,
      preferences.rooms.length
        ? `Room preferences: ${preferences.rooms.join(", ")}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    // send a prompt to Gemini to return a JSON with planned trip
    const prompt = `You are a travel planning assistant. 
    
Based on the following user input, extract a complete trip plan including
trip details and all activities, flights, hotels, and rental cars.

User Input: ${userText}

${
  startDate && endDate
    ? `The user selected the exact trip date range: ${startDate} to ${endDate}.
Use this exact range for trip.startDate and trip.endDate. Do not move, expand, or shrink these dates.`
    : ""
}

${preferencesSummary ? `User profile preferences:\n${preferencesSummary}` : ""}

Requirements:
- Build a complete day-by-day itinerary for EVERY date in the trip range unless the user explicitly asks for rest/free days.
- Include transportation planning (flights, rideshares, or rental cars) where appropriate.
- Include meals every day (breakfast, lunch, dinner) as activities.
- Include hotel room preference alignment (roomType should reflect preferences if present).
- Use only real-world places that currently exist. Do not invent restaurant, attraction, or hotel names.
- For each activity and meal, include a specific place name/address in the location field.

Extract and return a JSON object with the following structure:
{
  "trip": {
    "name": "Trip name (e.g., 'Beach Vacation in Hawaii')",
    "destination": "City / area for this trip",
    "startDate": "2026-01-01T00:00:00Z",
    "endDate": "2026-01-05T00:00:00Z",
    "notes": "Any general trip notes"
  },
  "activities": [
    {
      "name": "Activity name (e.g. 'Hiking in the mountains')",
      "location": "Specific place name and/or full address",
      "startTime": "2026-01-01T10:00:00Z",
      "endTime": "2026-01-01T14:00:00Z",
      "notes": "Any additional notes"
    }
  ],
  "flights": [
    {
      "flightNumber": "AA123",
      "departureTime": "2026-01-01T10:00:00Z",
      "arrivalTime": "2026-01-01T14:00:00Z",
      "seatNumber": "12A"
    }
  ],
  "hotels": [
    {
      "address": "123 Main St, New York, NY 10001",
      "checkIn": "2026-01-01T16:00:00Z",
      "checkOut": "2026-01-05T11:00:00Z",
      "roomNumber": "501",
      "roomType": "Suite"
    }
  ],
  "rentalCars": [
    {
      "name": "Enterprise",
      "pickupTime": "2026-01-01T10:00:00Z",
      "dropoffTime": "2026-01-05T14:00:00Z",
      "notes": "Compact car preferred"
    }
  ],
  "rideshares": [
    {
      "providerName": "Uber",
      "pickupTime": "2026-01-01T08:00:00Z",
      "pickupLocation": "JFK Airport",
      "dropoffLocation": "Hotel",
      "notes": "Airport transfer"
    }
  ]
}

Return ONLY valid JSON, no markdown formatting or extra text.`;
    // call Gemini API
    const model = genAI.getGenerativeModel({ model: MODEL });
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // parse the JSON response
    let parsedPlan;
    try {
      parsedPlan = JSON.parse(responseText);
    } catch (e) {
      console.error("Cannont parse Gemini response:", responseText);
      res.status(500).json({ error: "Cannot parse Gemini response" });
      return;
    }

    // validate trip data
    if (!parsedPlan.trip) {
      res.status(400).json({ error: "No trip data returned by Gemini" });
      return;
    } else if (!parsedPlan.trip.name) {
      res
        .status(400)
        .json({ error: "Trip name is missing in Gemini response" });
      return;
    } else if (!parsedPlan.trip.startDate && !startDate) {
      res
        .status(400)
        .json({ error: "Trip start date is missing in Gemini response" });
      return;
    } else if (!parsedPlan.trip.endDate && !endDate) {
      res
        .status(400)
        .json({ error: "Trip end date is missing in Gemini response" });
      return;
    }

    const effectiveStartDate = startDate || parsedPlan.trip.startDate;
    const effectiveEndDate = endDate || parsedPlan.trip.endDate;

    const parsedStartDate = convertToDate(String(effectiveStartDate));
    const parsedEndDate = convertToDate(String(effectiveEndDate));

    if (isNaN(parsedStartDate.getTime()) || isNaN(parsedEndDate.getTime())) {
      res.status(400).json({ error: "Invalid trip date format" });
      return;
    }

    if (parsedEndDate.getTime() < parsedStartDate.getTime()) {
      res.status(400).json({ error: "Trip end date must be after start date" });
      return;
    }

    const anchorLocation =
      parsedPlan.hotels?.find((h: any) => typeof h?.address === "string")
        ?.address ||
      (typeof parsedPlan.trip?.destination === "string"
        ? parsedPlan.trip.destination
        : "");

    parsedPlan.activities = Array.isArray(parsedPlan.activities)
      ? parsedPlan.activities
      : [];
    parsedPlan.flights = Array.isArray(parsedPlan.flights)
      ? parsedPlan.flights
      : [];
    parsedPlan.hotels = Array.isArray(parsedPlan.hotels)
      ? parsedPlan.hotels
      : [];
    parsedPlan.rentalCars = Array.isArray(parsedPlan.rentalCars)
      ? parsedPlan.rentalCars
      : [];
    parsedPlan.rideshares = Array.isArray(parsedPlan.rideshares)
      ? parsedPlan.rideshares
      : [];

    if (!hasExplicitDowntimeRequest(String(userText))) {
      const tripDays = listTripDays(parsedStartDate, parsedEndDate);

      for (const day of tripDays) {
        const dayKey = toUTCDateKey(day);
        const dayActivities = parsedPlan.activities.filter((activity: any) => {
          const startKey = dateKeyFromUnknown(activity?.startTime);
          const endKey = dateKeyFromUnknown(activity?.endTime);
          return startKey === dayKey || endKey === dayKey;
        });

        const hasBreakfast = dayActivities.some((a: any) =>
          String(a?.name || "")
            .toLowerCase()
            .includes("breakfast"),
        );
        const hasLunch = dayActivities.some((a: any) =>
          String(a?.name || "")
            .toLowerCase()
            .includes("lunch"),
        );
        const hasDinner = dayActivities.some((a: any) =>
          String(a?.name || "")
            .toLowerCase()
            .includes("dinner"),
        );
        const hasNonMealActivity = dayActivities.some(
          (a: any) => !isMealName(String(a?.name || "")),
        );

        if (!hasBreakfast) {
          parsedPlan.activities.push({
            name: "Breakfast",
            location: anchorLocation || null,
            startTime: isoAtUtcHour(day, 8, 0),
            endTime: isoAtUtcHour(day, 9, 0),
            notes: "Auto-added meal to complete daily itinerary",
          });
        }

        if (!hasLunch) {
          parsedPlan.activities.push({
            name: "Lunch",
            location: anchorLocation || null,
            startTime: isoAtUtcHour(day, 12, 30),
            endTime: isoAtUtcHour(day, 13, 30),
            notes: "Auto-added meal to complete daily itinerary",
          });
        }

        if (!hasDinner) {
          parsedPlan.activities.push({
            name: "Dinner",
            location: anchorLocation || null,
            startTime: isoAtUtcHour(day, 19, 0),
            endTime: isoAtUtcHour(day, 20, 30),
            notes: "Auto-added meal to complete daily itinerary",
          });
        }

        if (!hasNonMealActivity) {
          parsedPlan.activities.push({
            name: "Local exploration",
            location: anchorLocation || null,
            startTime: isoAtUtcHour(day, 10, 0),
            endTime: isoAtUtcHour(day, 12, 0),
            notes: "Auto-added to ensure each trip day has planned activities",
          });
        }
      }
    }

    // write the trip plan to the database
    // 1. create the trip
    const tripImageQuery =
      typeof parsedPlan.trip.destination === "string" &&
      parsedPlan.trip.destination.trim()
        ? parsedPlan.trip.destination.trim()
        : String(parsedPlan.trip.name || "").trim();
    const tripImage = await getUnsplashTripImage(tripImageQuery);

    const trip = await prisma.trip.create({
      data: {
        name: parsedPlan.trip.name,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        destination:
          typeof parsedPlan.trip.destination === "string"
            ? parsedPlan.trip.destination
            : null,
        image: tripImage,
        notes: parsedPlan.trip.notes || null,
      },
    });

    // 2. add user as trip attendee
    if (!uid) {
      res.status(400).json({ error: "Invalid userId" });
      return;
    }

    await prisma.tripAttendee.create({
      data: {
        userId: uid,
        tripId: trip.id,
      },
    });

    // 3. save parsed data to database
    const savedPlan = {
      trip,
      activities: [] as Activity[],
      flights: [] as Flight[],
      hotels: [] as Hotel[],
      rentalCars: [] as RentalCar[],
      rideshares: [] as Rideshare[],
    };

    // 4. import activities from parsed plan
    for (const activity of parsedPlan.activities || []) {
      const resolvedPlace = await resolveFirstGeocodedPlace([
        activity.location,
        `${activity.name} ${parsedPlan.trip.destination || ""}`,
        anchorLocation,
      ]);

      if (!resolvedPlace) {
        continue;
      }

      const saved = await prisma.activity.create({
        data: {
          tripId: trip.id,
          name: activity.name,
          startTime: activity.startTime ? new Date(activity.startTime) : null,
          endTime: activity.endTime ? new Date(activity.endTime) : null,
          notes: activity.notes || null,
          location: resolvedPlace.label,
          lat: resolvedPlace.lat,
          lng: resolvedPlace.lng,
        },
      });
      savedPlan.activities.push(saved);
    }

    // 5. import flights from parsed plan
    for (const flight of parsedPlan.flights || []) {
      const saved = await prisma.flight.create({
        data: {
          tripId: trip.id,
          flightNumber: flight.flightNumber || null,
          departureTime: new Date(flight.departureTime),
          arrivalTime: flight.arrivalTime ? new Date(flight.arrivalTime) : null,
          seatNumber: flight.seatNumber || null,
        },
      });
      savedPlan.flights.push(saved);
    }

    // 6. import hotels from parsed plan
    for (const hotel of parsedPlan.hotels || []) {
      const resolvedHotel = await resolveFirstGeocodedPlace([
        hotel.address,
        `${hotel.address} ${parsedPlan.trip.destination || ""}`,
      ]);

      if (!resolvedHotel) {
        continue;
      }

      const saved = await prisma.hotel.create({
        data: {
          tripId: trip.id,
          address: resolvedHotel.label,
          checkIn: new Date(hotel.checkIn),
          checkOut: new Date(hotel.checkOut),
          roomNumber: hotel.roomNumber || hotel.roomType || null,
        },
      });
      savedPlan.hotels.push(saved);
    }

    // 7. import rental cars from parsed plan
    for (const car of parsedPlan.rentalCars || []) {
      const saved = await prisma.rentalCar.create({
        data: {
          tripId: trip.id,
          name: car.name,
          pickupTime: car.pickupTime ? new Date(car.pickupTime) : null,
          dropoffTime: car.dropoffTime ? new Date(car.dropoffTime) : null,
          notes: car.notes || null,
        },
      });
      savedPlan.rentalCars.push(saved);
    }

    // 8. import rideshares from parsed plan
    for (const rideshare of parsedPlan.rideshares || []) {
      const saved = await prisma.rideshare.create({
        data: {
          tripId: trip.id,
          providerName: rideshare.providerName,
          pickupTime: rideshare.pickupTime
            ? new Date(rideshare.pickupTime)
            : null,
          pickupLocation: rideshare.pickupLocation || null,
          dropoffLocation: rideshare.dropoffLocation || null,
          notes: rideshare.notes || null,
        },
      });
      savedPlan.rideshares.push(saved);
    }

    res.json(savedPlan);
  } catch (error: any) {
    console.error("generatePlanFromText error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
