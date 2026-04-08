/**
 * flight.test.ts - tests for flight.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  getFlightsByTrip,
  createFlight,
  updateFlight,
  deleteFlight,
} from "../src/controllers/flight";

const { mockFindMany, mockCreate, mockUpdate, mockDelete, mockGeocode } =
  vi.hoisted(() => ({
    mockFindMany: vi.fn(),
    mockCreate: vi.fn(),
    mockUpdate: vi.fn(),
    mockDelete: vi.fn(),
    mockGeocode: vi.fn(),
  }));

vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn().mockImplementation(function () {
    return {
      flight: {
        findMany: mockFindMany,
        create: mockCreate,
        update: mockUpdate,
        delete: mockDelete,
      },
    };
  }),
}));

vi.mock("../src/controllers/geocode.js", () => ({
  osmGeocode: mockGeocode,
}));

// mockResponse - mock a response object
function mockRes() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res;
}

describe("getFlightsByTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await getFlightsByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns flights ordered by departureTime", async () => {
    const flights = [
      {
        id: "flight_1",
        tripId: "trip_1",
        departureTime: "2026-06-01T08:00:00.000Z",
      },
      {
        id: "flight_2",
        tripId: "trip_1",
        departureTime: "2026-06-07T14:00:00.000Z",
      },
    ];
    mockFindMany.mockResolvedValue(flights);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getFlightsByTrip(req, res);

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
      orderBy: { departureTime: "asc" },
    });
    expect(res.json).toHaveBeenCalledWith(flights);
  });

  it("returns empty array when trip has no flights", async () => {
    mockFindMany.mockResolvedValue([]);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getFlightsByTrip(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getFlightsByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("createFlight", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
      body: { departureTime: "2026-06-01T08:00:00.000Z" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId and departureTime are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when departureTime is missing", async () => {
    const req = {
      params: {},
      body: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId and departureTime are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates a flight with all fields and geocodes both airports", async () => {
    const createdFlight = {
      id: "flight_1",
      tripId: "trip_1",
      departureAirport: "JFK",
      arrivalAirport: "LAX",
      departureLat: 40.6413,
      departureLng: -73.7781,
      arrivalLat: 33.9425,
      arrivalLng: -118.408,
    };

    mockGeocode
      .mockResolvedValueOnce({ lat: 40.6413, lng: -73.7781 })
      .mockResolvedValueOnce({ lat: 33.9425, lng: -118.408 });
    mockCreate.mockResolvedValue(createdFlight);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        departureTime: "2026-06-01T08:00:00.000Z",
        arrivalTime: "2026-06-01T11:00:00.000Z",
        flightNumber: "AA123",
        seatNumber: "12A",
        departureAirport: "JFK",
        arrivalAirport: "LAX",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createFlight(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("JFK");
    expect(mockGeocode).toHaveBeenCalledWith("LAX");
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        departureTime: new Date("2026-06-01T08:00:00.000Z"),
        arrivalTime: new Date("2026-06-01T11:00:00.000Z"),
        flightNumber: "AA123",
        seatNumber: "12A",
        departureAirport: "JFK",
        arrivalAirport: "LAX",
        departureLat: 40.6413,
        departureLng: -73.7781,
        arrivalLat: 33.9425,
        arrivalLng: -118.408,
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdFlight);
  });

  it("creates a flight with null optional fields when omitted", async () => {
    const createdFlight = {
      id: "flight_1",
      tripId: "trip_1",
      arrivalTime: null,
      flightNumber: null,
      seatNumber: null,
      departureAirport: null,
      arrivalAirport: null,
      departureLat: null,
      departureLng: null,
      arrivalLat: null,
      arrivalLng: null,
    };
    mockCreate.mockResolvedValue(createdFlight);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        departureTime: "2026-06-01T08:00:00.000Z",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createFlight(req, res);

    expect(mockGeocode).not.toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        departureTime: new Date("2026-06-01T08:00:00.000Z"),
        arrivalTime: null,
        flightNumber: null,
        seatNumber: null,
        departureAirport: null,
        arrivalAirport: null,
        departureLat: null,
        departureLng: null,
        arrivalLat: null,
        arrivalLng: null,
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdFlight);
  });

  it("returns 500 when prisma throws", async () => {
    mockGeocode.mockResolvedValue(null);
    mockCreate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: {},
      body: { tripId: "trip_1", departureTime: "2026-06-01T08:00:00.000Z" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("updateFlight", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when flightId is missing", async () => {
    const req = {
      params: {},
      body: { flightNumber: "AA123" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Flight ID is required" });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("updates only the fields provided", async () => {
    const updatedFlight = { id: "flight_1", flightNumber: "UA456" };
    mockUpdate.mockResolvedValue(updatedFlight);

    const req = {
      params: { flightId: "flight_1" },
      body: { flightNumber: "UA456" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateFlight(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "flight_1" },
      data: { flightNumber: "UA456" },
    });
    expect(res.json).toHaveBeenCalledWith(updatedFlight);
  });

  it("geocodes departure and arrival airports when updated", async () => {
    const updatedFlight = {
      id: "flight_1",
      departureAirport: "JFK",
      arrivalAirport: "LAX",
      departureLat: 40.6413,
      departureLng: -73.7781,
      arrivalLat: 33.9425,
      arrivalLng: -118.408,
    };

    mockGeocode
      .mockResolvedValueOnce({ lat: 40.6413, lng: -73.7781 })
      .mockResolvedValueOnce({ lat: 33.9425, lng: -118.408 });
    mockUpdate.mockResolvedValue(updatedFlight);

    const req = {
      params: { flightId: "flight_1" },
      body: {
        departureAirport: "JFK",
        arrivalAirport: "LAX",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateFlight(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("JFK");
    expect(mockGeocode).toHaveBeenCalledWith("LAX");
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "flight_1" },
      data: {
        departureAirport: "JFK",
        departureLat: 40.6413,
        departureLng: -73.7781,
        arrivalAirport: "LAX",
        arrivalLat: 33.9425,
        arrivalLng: -118.408,
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedFlight);
  });

  it("updates departure time and arrival time", async () => {
    const updatedFlight = { id: "flight_1" };
    mockUpdate.mockResolvedValue(updatedFlight);

    const req = {
      params: { flightId: "flight_1" },
      body: {
        departureTime: "2026-06-01T08:00:00.000Z",
        arrivalTime: "2026-06-01T11:00:00.000Z",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateFlight(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "flight_1" },
      data: {
        departureTime: new Date("2026-06-01T08:00:00.000Z"),
        arrivalTime: new Date("2026-06-01T11:00:00.000Z"),
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedFlight);
  });

  it("sets arrivalTime to null when empty string is provided", async () => {
    const updatedFlight = { id: "flight_1", arrivalTime: null };
    mockUpdate.mockResolvedValue(updatedFlight);

    const req = {
      params: { flightId: "flight_1" },
      body: { arrivalTime: "" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateFlight(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "flight_1" },
      data: { arrivalTime: null },
    });
    expect(res.json).toHaveBeenCalledWith(updatedFlight);
  });

  it("returns 500 when prisma throws", async () => {
    mockUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { flightId: "flight_1" },
      body: { flightNumber: "AA123" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("deleteFlight", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when flightId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await deleteFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Flight ID is required" });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes a flight and returns success", async () => {
    mockDelete.mockResolvedValue({});

    const req = {
      params: { flightId: "flight_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteFlight(req, res);

    expect(mockDelete).toHaveBeenCalledWith({ where: { id: "flight_1" } });
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it("returns 500 when prisma throws", async () => {
    mockDelete.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { flightId: "flight_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteFlight(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
