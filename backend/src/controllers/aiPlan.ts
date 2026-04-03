import { Request, Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  PrismaClient,
  Trip,
  Activity,
  Flight,
  Hotel,
  RentalCar,
} from "@prisma/client";

const MODEL = "gemini-flash-lite-latest";

function convertToDate(value: string): Date {
  const trimmed = value.trim();
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
  return dateOnly.test(trimmed)
    ? new Date(`${trimmed}T00:00:00.000Z`)
    : new Date(trimmed);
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
    // send a prompt to Gemini to return a JSON with planned trip
    const prompt = `You are a travel planning assistant. 
    
Based on the following user input, extract a complete trip plan including
trip details and all activities, flights, hotels, and rental cars.

User Input: ${userText}

${
  startDate && endDate
    ? `User selected exact trip date range: ${startDate} to ${endDate}.
Use this exact range for trip.startDate and trip.endDate. Do not move, expand, or shrink these dates.`
    : ""
}

Extract and return a JSON object with the following structure:
{
  "trip": {
    "name": "Trip name (e.g., 'Beach Vacation in Hawaii')",
    "startDate": "2026-01-01T00:00:00Z",
    "endDate": "2026-01-05T00:00:00Z",
    "notes": "Any general trip notes"
  },
  "activities": [
    {
      "name": "Activity name (e.g. 'Hiking in the mountains')",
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

    // write the trip plan to the database
    // 1. create the trip
    const trip = await prisma.trip.create({
      data: {
        name: parsedPlan.trip.name,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        notes: parsedPlan.trip.notes || null,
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
      const saved = await prisma.activity.create({
        data: {
          tripId: trip.id,
          name: activity.name,
          startTime: activity.startTime ? new Date(activity.startTime) : null,
          endTime: activity.endTime ? new Date(activity.endTime) : null,
          notes: activity.notes || null,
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
