import { Request, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { osmGeocode } from "./geocode.js";
import {
  PrismaClient,
  Trip,
  Activity,
  Flight,
  Hotel,
  RentalCar,
} from "@prisma/client";

const MODEL = "gemini-flash-lite-latest";

const prisma = new PrismaClient();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

function cleanLocation(loc: string): string {
  return loc.replace(/\s*\(.*?\)/g, "").trim();
}

export async function generatePlanFromText(req: Request, res: Response) {
  const { userText, userId } = req.body;

  // verify a prompt and user ID are sent
  if (!userText || !userId) {
    res.status(400).json({ error: "User text and user ID are required" });
    return;
  }

  try {
    // send a prompt to Gemini to return a JSON with planned trip
    const prompt = `You are a travel planning assistant. 
    
Based on the following user input, extract a complete trip plan including
trip details and all activities, flights, hotels, and rental cars.

User Input: ${userText}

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
      "roomNumber": "501"
    }
  ],
  "rentalCars": [
    {
      "name": "Enterprise",
      "pickupTime": "2026-01-01T10:00:00Z",
      "dropoffTime": "2026-01-05T14:00:00Z",
      "notes": "Compact car preferred"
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
    } else if (!parsedPlan.trip.startDate) {
      res
        .status(400)
        .json({ error: "Trip start date is missing in Gemini response" });
      return;
    } else if (!parsedPlan.trip.endDate) {
      res
        .status(400)
        .json({ error: "Trip end date is missing in Gemini response" });
      return;
    }

    // write the trip plan to the database
    // 1. create the trip
    const tripCoords = await osmGeocode(cleanLocation(parsedPlan.trip.name));
    const trip = await prisma.trip.create({
      data: {
        name: parsedPlan.trip.name,
        startDate: new Date(parsedPlan.trip.startDate),
        endDate: new Date(parsedPlan.trip.endDate),
        notes: parsedPlan.trip.notes || null,
        lat: tripCoords?.lat ?? null,
        lng: tripCoords?.lng ?? null,
        destination: parsedPlan.trip.name,
      },
    });

    // 2. add user as trip attendee
    const uid = String(userId);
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
    };

    // 4. import activities from parsed plan
    for (const activity of parsedPlan.activities || []) {
      const actCoords = await osmGeocode(activity.location || activity.name);
      const saved = await prisma.activity.create({
        data: {
          tripId: trip.id,
          name: activity.name,
          startTime: activity.startTime ? new Date(activity.startTime) : null,
          endTime: activity.endTime ? new Date(activity.endTime) : null,
          notes: activity.notes || null,
          location: activity.location || null,
          lat: actCoords?.lat ?? null,
          lng: actCoords?.lng ?? null,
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
      const saved = await prisma.hotel.create({
        data: {
          tripId: trip.id,
          address: hotel.address,
          checkIn: new Date(hotel.checkIn),
          checkOut: new Date(hotel.checkOut),
          roomNumber: hotel.roomNumber || null,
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

    res.json(savedPlan);
  } catch (error: any) {
    console.error("generatePlanFromText error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
