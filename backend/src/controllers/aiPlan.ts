/**
 * aiPlan.ts - AI-powered trip planning
 */
import { Request, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { osmGeocode, osmGeocodeThrottled } from "./geocode.js";
import {
  PrismaClient,
  Activity,
  Flight,
  Hotel,
  RentalCar,
  Rideshare,
} from "@prisma/client";

const MODEL = "gemini-flash-lite-latest";

// convertToDate - convert a string to a Date
function convertToDate(value: string): Date {
  const trimmed = value.trim();
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
  return dateOnly.test(trimmed)
    ? new Date(`${trimmed}T00:00:00.000Z`)
    : new Date(trimmed);
}

// toUTCDateKey - convert a Date to a string key
function toUTCDateKey(value: Date): string {
  const y = value.getUTCFullYear();
  const m = String(value.getUTCMonth() + 1).padStart(2, "0");
  const d = String(value.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// listTripDays - list all days in a trip range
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

// dateKeyFromUnknown - convert a date-like value to a string key
function dateKeyFromUnknown(value: unknown): string | null {
  if (!value || typeof value !== "string") return null;
  const parsed = new Date(value);
  if (isNaN(parsed.getTime())) return null;
  return toUTCDateKey(parsed);
}

// parseOptionalNumber - parse a number-like value
function parseOptionalNumber(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// parseValidCoord - parse a number-like value as a coordinate
function parseValidCoord(
  value: unknown,
  min: number,
  max: number,
): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

// parseAILatLng - parse a raw AI-generated lat/lng coordinate
function parseAILatLng(raw: any): { lat: number; lng: number } | null {
  const lat = parseValidCoord(raw?.lat, -90, 90);
  const lng = parseValidCoord(raw?.lng, -180, 180);
  if (lat === null || lng === null) return null;
  if (lat === 0 && lng === 0) return null; // common model hallucination for "unknown"
  return { lat, lng };
}

// parseOptionalDate - parse a date-like value
function parseOptionalDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = new Date(String(value));
  return isNaN(parsed.getTime()) ? null : parsed;
}

// haversineKm - calculate the distance between two points
function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

// isUnreasonableJump - check if two activities are too far apart
function isUnreasonableJump(prev: Activity, next: Activity): boolean {
  if (
    prev.lat == null ||
    prev.lng == null ||
    next.lat == null ||
    next.lng == null ||
    !prev.startTime ||
    !next.startTime
  ) {
    return false;
  }

  const hours =
    (next.startTime.getTime() - prev.startTime.getTime()) / (1000 * 60 * 60);
  if (hours <= 0) {
    return false;
  }

  const distanceKm = haversineKm(prev.lat, prev.lng, next.lat, next.lng);
  const speedKmh = distanceKm / hours;

  // Guard impossible/very implausible jumps between consecutive activities.
  return (distanceKm > 2000 && hours < 6) || speedKmh > 1000;
}

// isMealName - check if a name is a meal name
function isMealName(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes("breakfast") ||
    lower.includes("lunch") ||
    lower.includes("dinner")
  );
}

// hasExplicitDowntimeRequest - check if the user text contains a request for downtime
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

// hasExplicitTimePreference - check if the user text contains explicit timing hints
function hasExplicitTimePreference(userText: string): boolean {
  const lower = userText.toLowerCase();
  return (
    /\b\d{1,2}(:\d{2})?\s?(am|pm)\b/.test(lower) ||
    /\b([01]?\d|2[0-3]):[0-5]\d\b/.test(lower) ||
    lower.includes("morning") ||
    lower.includes("afternoon") ||
    lower.includes("evening") ||
    lower.includes("night") ||
    lower.includes("sunrise") ||
    lower.includes("sunset")
  );
}

// isValidIanaTimeZone - verify a timezone string is valid
function isValidIanaTimeZone(value: string): boolean {
  try {
    Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

// getZonedParts - extract date/time parts for a Date in a given timezone
function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
    hour: getPart("hour"),
    minute: getPart("minute"),
    second: getPart("second"),
  };
}

// zonedDateTimeToUtcIso - convert a local timezone wall-clock datetime to UTC ISO
function zonedDateTimeToUtcIso(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): string {
  try {
    let utcMillis = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

    // Iterate to account for timezone offset and DST transitions.
    for (let i = 0; i < 3; i++) {
      const zoned = getZonedParts(new Date(utcMillis), timeZone);
      const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
      const zonedAsUtc = Date.UTC(
        zoned.year,
        zoned.month - 1,
        zoned.day,
        zoned.hour,
        zoned.minute,
        zoned.second,
        0,
      );
      const diff = targetAsUtc - zonedAsUtc;
      if (diff === 0) break;
      utcMillis += diff;
    }

    return new Date(utcMillis).toISOString();
  } catch {
    // Fallback to UTC conversion if timezone math fails at runtime.
    return new Date(
      Date.UTC(year, month - 1, day, hour, minute, 0, 0),
    ).toISOString();
  }
}

// isoAtUtcHour - convert a date and time to an ISO string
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

// isoAtTimeZoneHour - create an ISO datetime for a trip day at a local timezone hour
function isoAtTimeZoneHour(
  day: Date,
  hour: number,
  minute: number,
  timeZone: string,
): string {
  const year = day.getUTCFullYear();
  const month = day.getUTCMonth() + 1;
  const date = day.getUTCDate();
  try {
    return zonedDateTimeToUtcIso(year, month, date, hour, minute, timeZone);
  } catch {
    return isoAtUtcHour(day, hour, minute);
  }
}

// resolveFirstGeocodedPlace - resolve the first geocoded place in a list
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

// cleanLocation - clean up a location string
function cleanLocation(loc: string): string {
  return loc.replace(/\s*\(.*?\)/g, "").trim();
}

// sanitizeLocationText - sanitize a location string
function sanitizeLocationText(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;

  const withoutCoordinates = raw
    .replace(/\(\s*-?\d{1,3}(?:\.\d+)?\s*,\s*-?\d{1,3}(?:\.\d+)?\s*\)/g, "")
    .replace(/-?\d{1,3}(?:\.\d+)?\s*,\s*-?\d{1,3}(?:\.\d+)?/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .trim();

  if (!withoutCoordinates) return null;
  return cleanLocation(withoutCoordinates);
}

// fetchUnsplashTripImage - fetch an image from Unsplash
async function fetchUnsplashTripImage(
  candidates: Array<string | null | undefined>,
): Promise<string | null> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) {
    console.warn(
      "fetchUnsplashTripImage: UNSPLASH_ACCESS_KEY is not configured",
    );
    return null;
  }

  const query =
    candidates
      .map((value) => String(value || "").trim())
      .find((value) => value.length > 0) || "travel destination";

  const params = new URLSearchParams({
    query,
    orientation: "landscape",
    content_filter: "high",
  });

  try {
    const response = await fetch(
      `https://api.unsplash.com/photos/random?${params.toString()}`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`,
          "Accept-Version": "v1",
        },
      },
    );

    if (!response.ok) {
      const body = await response.text();
      console.error(
        "fetchUnsplashTripImage: Unsplash API error",
        response.status,
        body,
      );
      return null;
    }

    const payload: any = await response.json();
    return (
      payload?.urls?.regular ||
      payload?.urls?.full ||
      payload?.urls?.small ||
      null
    );
  } catch (error) {
    console.error("fetchUnsplashTripImage error:", error);
    return null;
  }
}

// generatePlanFromText - generate a trip plan from a user text
export async function generatePlanFromText(req: Request, res: Response) {
  const { userText, userId, startDate, endDate, timeZone } = req.body;

  // verify a prompt and user ID are sent
  if (!userText || !userId) {
    res.status(400).json({ error: "User text and user ID are required" });
    return;
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
      return;
    }

    const requestedTimeZone = String(timeZone || "").trim();
    const effectiveTimeZone = isValidIanaTimeZone(requestedTimeZone)
      ? requestedTimeZone
      : "UTC";
    const userSpecifiedTime = hasExplicitTimePreference(String(userText));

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
- The traveler's timezone is ${effectiveTimeZone}.
- If the user does not specify times, start daytime plans at a reasonable local hour (around 09:00 local time, and generally not before 08:00 for normal sightseeing activities).
- Use only real-world places that currently exist. Do not invent restaurant, attraction, or hotel names.
- For each activity and meal, include a specific place name/address in the location field.
- For each activity, include approximate latitude/longitude coordinates for the location when possible.

Extract and return a JSON object with the following structure:
{
  "trip": {
    "name": "Trip name (e.g., 'Beach Vacation in Hawaii')",
    "destination": "Main destination city and country only (e.g. 'New York, USA')",
    "startDate": "2026-01-01T00:00:00Z",
    "endDate": "2026-01-05T00:00:00Z",
    "notes": "Any general trip notes"
  },
  "activities": [
    {
      "name": "Activity name (e.g. 'Hiking in the mountains')",
      "location": "Specific landmark or neighborhood with city, no parentheses (e.g. 'Taj Mahal, Agra' or 'Times Square, New York' or 'Eiffel Tower, Paris')",
      "lat": 48.8584,
      "lng": 2.2945,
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
      "pickupLat": 40.6413,
      "pickupLng": -73.7781,
      "dropoffLocation": "Hotel",
      "dropoffLat": 40.7580,
      "dropoffLng": -73.9855,
      "notes": "Airport transfer"
    }
  ]
}

Return ONLY valid JSON, no markdown formatting or extra text.`;
    // call Gemini API
    const model = genAI.getGenerativeModel({ model: MODEL });
    let responseText = "";
    try {
      const result = await model.generateContent(prompt);
      responseText = result.response.text();
    } catch (error: any) {
      console.error("Gemini request failed:", error);
      res.status(502).json({
        error:
          String(error?.message || "Gemini request failed") ||
          "Gemini request failed",
      });
      return;
    }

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
    const destination =
      typeof parsedPlan.trip?.destination === "string"
        ? parsedPlan.trip.destination.trim()
        : "";
    const tripResolvedPlace = await resolveFirstGeocodedPlace([
      parsedPlan.trip?.destination,
      anchorLocation,
      parsedPlan.trip?.name,
    ]);
    const fallbackCoords = tripResolvedPlace;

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

    if (!userSpecifiedTime) {
      for (const activity of parsedPlan.activities as any[]) {
        try {
          if (isMealName(String(activity?.name || ""))) {
            continue;
          }

          const parsedStart = parseOptionalDate(activity?.startTime);
          const parsedEnd = parseOptionalDate(activity?.endTime);
          const anchorDate = parsedStart || parsedEnd || parsedStartDate;
          const zonedAnchor = getZonedParts(anchorDate, effectiveTimeZone);

          if (!parsedStart) {
            const defaultStartIso = zonedDateTimeToUtcIso(
              zonedAnchor.year,
              zonedAnchor.month,
              zonedAnchor.day,
              9,
              0,
              effectiveTimeZone,
            );
            activity.startTime = defaultStartIso;
            if (!parsedEnd) {
              activity.endTime = zonedDateTimeToUtcIso(
                zonedAnchor.year,
                zonedAnchor.month,
                zonedAnchor.day,
                11,
                0,
                effectiveTimeZone,
              );
            }
            continue;
          }

          const startLocal = getZonedParts(parsedStart, effectiveTimeZone);
          if (startLocal.hour >= 8) {
            continue;
          }

          const durationMs =
            parsedEnd && parsedEnd.getTime() > parsedStart.getTime()
              ? parsedEnd.getTime() - parsedStart.getTime()
              : 2 * 60 * 60 * 1000;

          const adjustedStart = zonedDateTimeToUtcIso(
            startLocal.year,
            startLocal.month,
            startLocal.day,
            9,
            0,
            effectiveTimeZone,
          );

          const adjustedEnd = new Date(
            new Date(adjustedStart).getTime() + durationMs,
          ).toISOString();

          activity.startTime = adjustedStart;
          activity.endTime = adjustedEnd;
        } catch (error) {
          console.warn("Skipping local-time normalization for activity", {
            name: activity?.name,
            startTime: activity?.startTime,
            error,
          });
        }
      }
    }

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
            startTime: isoAtTimeZoneHour(day, 8, 0, effectiveTimeZone),
            endTime: isoAtTimeZoneHour(day, 9, 0, effectiveTimeZone),
            notes: "Auto-added meal to complete daily itinerary",
          });
        }

        if (!hasLunch) {
          parsedPlan.activities.push({
            name: "Lunch",
            location: anchorLocation || null,
            startTime: isoAtTimeZoneHour(day, 12, 30, effectiveTimeZone),
            endTime: isoAtTimeZoneHour(day, 13, 30, effectiveTimeZone),
            notes: "Auto-added meal to complete daily itinerary",
          });
        }

        if (!hasDinner) {
          parsedPlan.activities.push({
            name: "Dinner",
            location: anchorLocation || null,
            startTime: isoAtTimeZoneHour(day, 19, 0, effectiveTimeZone),
            endTime: isoAtTimeZoneHour(day, 20, 30, effectiveTimeZone),
            notes: "Auto-added meal to complete daily itinerary",
          });
        }

        if (!hasNonMealActivity) {
          const defaultStartHour = userSpecifiedTime ? 10 : 9;
          parsedPlan.activities.push({
            name: "Local exploration",
            location: anchorLocation || null,
            startTime: isoAtTimeZoneHour(
              day,
              defaultStartHour,
              0,
              effectiveTimeZone,
            ),
            endTime: isoAtTimeZoneHour(
              day,
              defaultStartHour + 2,
              0,
              effectiveTimeZone,
            ),
            notes: "Auto-added to ensure each trip day has planned activities",
          });
        }
      }
    }

    // write the trip plan to the database
    const cleanedDestination = sanitizeLocationText(
      parsedPlan.trip.destination,
    );
    const cleanedTripName = sanitizeLocationText(parsedPlan.trip.name);
    const tripGeocodeQuery = cleanedDestination || cleanedTripName || "";

    // Phase A: build a flat list of geocode requests for all items that
    // don't already have AI-provided coordinates.
    type GeocodeReq = { key: string; query: string };
    const geocodeRequests: GeocodeReq[] = [];

    if (tripGeocodeQuery) {
      geocodeRequests.push({ key: "trip", query: tripGeocodeQuery });
    }

    // Prepare activity metadata so we only iterate once
    const activityMeta = (parsedPlan.activities as any[]).map((activity, i) => {
      const aiCoords = parseAILatLng(activity);
      const cleanedLocation = sanitizeLocationText(activity.location);
      if (!aiCoords) {
        const search = cleanedLocation || sanitizeLocationText(activity.name);
        if (search)
          geocodeRequests.push({ key: `activity:${i}`, query: search });
      }
      return { activity, cleanedLocation, aiCoords };
    });

    // Prepare flight metadata
    const flightMeta = (parsedPlan.flights as any[]).map((flight, idx) => {
      const departureTime = parseOptionalDate(flight?.departureTime);
      const departureAirport = sanitizeLocationText(flight?.departureAirport);
      const arrivalAirport = sanitizeLocationText(flight?.arrivalAirport);
      if (departureAirport)
        geocodeRequests.push({
          key: `flight:${idx}:dep`,
          query: departureAirport,
        });
      if (arrivalAirport)
        geocodeRequests.push({
          key: `flight:${idx}:arr`,
          query: arrivalAirport,
        });
      return { flight, departureTime, departureAirport, arrivalAirport, idx };
    });

    // Prepare hotel metadata
    const hotelMeta = (parsedPlan.hotels as any[]).map((hotel, idx) => {
      const checkIn = parseOptionalDate(hotel?.checkIn);
      const checkOut = parseOptionalDate(hotel?.checkOut);
      const cleanedHotelAddress =
        sanitizeLocationText(hotel?.address) ||
        String(hotel?.address || "").trim();
      if (cleanedHotelAddress)
        geocodeRequests.push({
          key: `hotel:${idx}`,
          query: cleanedHotelAddress,
        });
      return { hotel, checkIn, checkOut, cleanedHotelAddress, idx };
    });

    // Prepare rideshare metadata
    const rideshareMeta = (parsedPlan.rideshares as any[]).map(
      (rideshare, idx) => {
        const providerName = String(rideshare?.providerName || "").trim();
        const pickupLocation = sanitizeLocationText(rideshare.pickupLocation);
        const dropoffLocation = sanitizeLocationText(rideshare.dropoffLocation);
        const aiPickup = parseAILatLng({
          lat: rideshare?.pickupLat,
          lng: rideshare?.pickupLng,
        });
        const aiDropoff = parseAILatLng({
          lat: rideshare?.dropoffLat,
          lng: rideshare?.dropoffLng,
        });
        if (!aiPickup && pickupLocation)
          geocodeRequests.push({
            key: `rs:${idx}:pickup`,
            query: pickupLocation,
          });
        if (!aiDropoff && dropoffLocation)
          geocodeRequests.push({
            key: `rs:${idx}:dropoff`,
            query: dropoffLocation,
          });
        return {
          rideshare,
          providerName,
          pickupLocation,
          dropoffLocation,
          aiPickup,
          aiDropoff,
          idx,
        };
      },
    );

    const [geocodeResults, tripImage] = await Promise.all([
      Promise.all(
        geocodeRequests.map(async (req) => ({
          key: req.key,
          coords: await osmGeocodeThrottled(req.query),
        })),
      ),
      fetchUnsplashTripImage([
        parsedPlan.trip?.destination,
        parsedPlan.trip?.name,
        userText,
      ]),
    ]);

    const coordsMap = new Map(geocodeResults.map((r) => [r.key, r.coords]));
    const tripCoords = coordsMap.get("trip") ?? null;

    const trip = await prisma.trip.create({
      data: {
        name: parsedPlan.trip.name,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        destination: cleanedDestination,
        notes: parsedPlan.trip.notes || null,
        image: tripImage,
        lat: tripCoords?.lat ?? null,
        lng: tripCoords?.lng ?? null,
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

    // parallel DB writes for all trip items
    const [
      savedActivities,
      savedFlights,
      savedHotels,
      savedRentalCars,
      savedRideshares,
    ] = await Promise.all([
      // Activities
      Promise.all(
        activityMeta.map(({ activity, cleanedLocation, aiCoords }, i) => {
          const coords =
            aiCoords ??
            coordsMap.get(`activity:${i}`) ??
            fallbackCoords ??
            null;
          return prisma.activity.create({
            data: {
              tripId: trip.id,
              name: activity.name,
              startTime: parseOptionalDate(activity.startTime),
              endTime: parseOptionalDate(activity.endTime),
              notes: activity.notes || null,
              location: cleanedLocation,
              lat: coords?.lat ?? null,
              lng: coords?.lng ?? null,
            },
          });
        }),
      ),

      // Flights
      Promise.all(
        flightMeta
          .filter(({ departureTime }) => !!departureTime)
          .map(
            ({
              flight,
              departureTime,
              departureAirport,
              arrivalAirport,
              idx,
            }) =>
              prisma.flight.create({
                data: {
                  tripId: trip.id,
                  flightNumber: flight.flightNumber || null,
                  departureAirport,
                  arrivalAirport,
                  departureTime: departureTime!,
                  arrivalTime: parseOptionalDate(flight.arrivalTime),
                  seatNumber: flight.seatNumber || null,
                  departureLat: coordsMap.get(`flight:${idx}:dep`)?.lat ?? null,
                  departureLng: coordsMap.get(`flight:${idx}:dep`)?.lng ?? null,
                  arrivalLat: coordsMap.get(`flight:${idx}:arr`)?.lat ?? null,
                  arrivalLng: coordsMap.get(`flight:${idx}:arr`)?.lng ?? null,
                },
              }),
          ),
      ),

      // Hotels
      Promise.all(
        hotelMeta
          .filter(({ checkIn, checkOut }) => !!checkIn && !!checkOut)
          .map(({ hotel, checkIn, checkOut, cleanedHotelAddress, idx }) => {
            const hotelCoords =
              coordsMap.get(`hotel:${idx}`) ?? fallbackCoords ?? null;
            return prisma.hotel.create({
              data: {
                tripId: trip.id,
                address: cleanedHotelAddress,
                checkIn: checkIn!,
                checkOut: checkOut!,
                roomNumber: hotel.roomNumber || hotel.roomType || null,
                lat: hotelCoords?.lat ?? null,
                lng: hotelCoords?.lng ?? null,
              },
            });
          }),
      ),

      // Rental cars (no geocoding needed)
      Promise.all(
        (parsedPlan.rentalCars as any[])
          .filter((car) => String(car?.name || "").trim())
          .map((car) =>
            prisma.rentalCar.create({
              data: {
                tripId: trip.id,
                name: String(car.name).trim(),
                pickupTime: parseOptionalDate(car.pickupTime),
                dropoffTime: parseOptionalDate(car.dropoffTime),
                notes: car.notes || null,
              },
            }),
          ),
      ),

      // Rideshares
      Promise.all(
        rideshareMeta
          .filter(({ providerName }) => !!providerName)
          .map(
            ({
              rideshare,
              providerName,
              pickupLocation,
              dropoffLocation,
              aiPickup,
              aiDropoff,
              idx,
            }) => {
              const pickupCoords =
                aiPickup ?? coordsMap.get(`rs:${idx}:pickup`) ?? null;
              const dropoffCoords =
                aiDropoff ?? coordsMap.get(`rs:${idx}:dropoff`) ?? null;
              return prisma.rideshare.create({
                data: {
                  tripId: trip.id,
                  providerName,
                  pickupTime: parseOptionalDate(rideshare.pickupTime),
                  pickupLocation,
                  dropoffLocation,
                  pickupLat: pickupCoords?.lat ?? null,
                  pickupLng: pickupCoords?.lng ?? null,
                  dropoffLat: dropoffCoords?.lat ?? null,
                  dropoffLng: dropoffCoords?.lng ?? null,
                  notes: rideshare.notes || null,
                },
              });
            },
          ),
      ),
    ]);

    // 3. save parsed data to database
    const savedPlan = {
      trip,
      activities: savedActivities as Activity[],
      flights: savedFlights as Flight[],
      hotels: savedHotels as Hotel[],
      rentalCars: savedRentalCars as RentalCar[],
      rideshares: savedRideshares as Rideshare[],
    };

    if (!hasExplicitDowntimeRequest(String(userText))) {
      const tripDays = listTripDays(parsedStartDate, parsedEndDate);

      for (const day of tripDays) {
        const dayKey = toUTCDateKey(day);
        const hasSavedActivity = savedPlan.activities.some((activity) => {
          const startKey = activity.startTime
            ? toUTCDateKey(activity.startTime)
            : null;
          const endKey = activity.endTime
            ? toUTCDateKey(activity.endTime)
            : null;
          return startKey === dayKey || endKey === dayKey;
        });

        if (hasSavedActivity) {
          continue;
        }

        const fallbackActivity = await prisma.activity.create({
          data: {
            tripId: trip.id,
            name: "Local exploration",
            startTime: new Date(
              isoAtTimeZoneHour(
                day,
                userSpecifiedTime ? 10 : 9,
                0,
                effectiveTimeZone,
              ),
            ),
            endTime: new Date(
              isoAtTimeZoneHour(
                day,
                userSpecifiedTime ? 12 : 11,
                0,
                effectiveTimeZone,
              ),
            ),
            notes: "Auto-added to ensure each trip day has planned activities",
            location: anchorLocation || destination || null,
            lat: fallbackCoords?.lat ?? null,
            lng: fallbackCoords?.lng ?? null,
          },
        });

        savedPlan.activities.push(fallbackActivity);
      }
    }

    const fallbackLat = fallbackCoords?.lat ?? tripResolvedPlace?.lat ?? null;
    const fallbackLng = fallbackCoords?.lng ?? tripResolvedPlace?.lng ?? null;

    if (fallbackLat != null && fallbackLng != null) {
      const chronologicalActivities = [...savedPlan.activities].sort((a, b) => {
        const aTime = a.startTime
          ? a.startTime.getTime()
          : Number.MAX_SAFE_INTEGER;
        const bTime = b.startTime
          ? b.startTime.getTime()
          : Number.MAX_SAFE_INTEGER;
        return aTime - bTime;
      });

      for (let i = 1; i < chronologicalActivities.length; i++) {
        const prev = chronologicalActivities[i - 1];
        const current = chronologicalActivities[i];

        if (!isUnreasonableJump(prev, current)) {
          continue;
        }

        const corrected = await prisma.activity.update({
          where: { id: current.id },
          data: {
            lat: fallbackLat,
            lng: fallbackLng,
            location: current.location || anchorLocation || destination || null,
            notes: current.notes
              ? `${current.notes} | Auto-corrected improbable geostamp`
              : "Auto-corrected improbable geostamp",
          },
        });

        const index = savedPlan.activities.findIndex(
          (a) => a.id === current.id,
        );
        if (index >= 0) {
          savedPlan.activities[index] = corrected;
        }
        chronologicalActivities[i] = corrected;
      }
    }

    res.json(savedPlan);
  } catch (error: any) {
    console.error("generatePlanFromText error:", error);
    const message =
      process.env.NODE_ENV !== "production"
        ? String(error?.message || error)
        : "Internal server error";
    res.status(500).json({ error: message });
  }
}
