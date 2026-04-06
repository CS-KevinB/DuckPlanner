/**
 * rideshare.test.ts - tests for rideshare.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  getRidesharesByTrip,
  createRideshare,
  updateRideshare,
  deleteRideshare,
} from "../src/controllers/rideshare";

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
      rideshare: {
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

describe("getRidesharesByTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await getRidesharesByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns rideshares ordered by providerName", async () => {
    const rideshares = [
      { id: "rs_1", providerName: "Lyft", tripId: "trip_1" },
      { id: "rs_2", providerName: "Uber", tripId: "trip_1" },
    ];
    mockFindMany.mockResolvedValue(rideshares);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getRidesharesByTrip(req, res);

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
      orderBy: { providerName: "asc" },
    });
    expect(res.json).toHaveBeenCalledWith(rideshares);
  });

  it("returns empty array when trip has no rideshares", async () => {
    mockFindMany.mockResolvedValue([]);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getRidesharesByTrip(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getRidesharesByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("createRideshare", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
      body: { providerName: "Uber" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId and providerName are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when providerName is missing", async () => {
    const req = {
      params: {},
      body: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId and providerName are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates a rideshare with all fields and geocodes both locations", async () => {
    const createdRideshare = {
      id: "rs_1",
      tripId: "trip_1",
      providerName: "Uber",
      pickupLocation: "JFK Airport",
      dropoffLocation: "Times Square",
      pickupLat: 40.6413,
      pickupLng: -73.7781,
      dropoffLat: 40.758,
      dropoffLng: -73.9855,
    };

    mockGeocode
      .mockResolvedValueOnce({ lat: 40.6413, lng: -73.7781 })
      .mockResolvedValueOnce({ lat: 40.758, lng: -73.9855 });
    mockCreate.mockResolvedValue(createdRideshare);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        providerName: "Uber",
        pickupTime: "2026-06-01T10:00:00.000Z",
        pickupLocation: "JFK Airport",
        dropoffLocation: "Times Square",
        notes: "Meet outside terminal 4",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRideshare(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("JFK Airport");
    expect(mockGeocode).toHaveBeenCalledWith("Times Square");
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        providerName: "Uber",
        pickupTime: new Date("2026-06-01T10:00:00.000Z"),
        pickupLocation: "JFK Airport",
        dropoffLocation: "Times Square",
        notes: "Meet outside terminal 4",
        pickupLat: 40.6413,
        pickupLng: -73.7781,
        dropoffLat: 40.758,
        dropoffLng: -73.9855,
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdRideshare);
  });

  it("creates a rideshare with null optional fields when omitted", async () => {
    const createdRideshare = {
      id: "rs_1",
      tripId: "trip_1",
      providerName: "Lyft",
      pickupTime: null,
      pickupLocation: null,
      dropoffLocation: null,
      notes: null,
      pickupLat: null,
      pickupLng: null,
      dropoffLat: null,
      dropoffLng: null,
    };
    mockCreate.mockResolvedValue(createdRideshare);

    const req = {
      params: {},
      body: { tripId: "trip_1", providerName: "Lyft" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRideshare(req, res);

    expect(mockGeocode).not.toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        providerName: "Lyft",
        pickupTime: null,
        pickupLocation: null,
        dropoffLocation: null,
        notes: null,
        pickupLat: null,
        pickupLng: null,
        dropoffLat: null,
        dropoffLng: null,
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdRideshare);
  });

  it("returns 500 when prisma throws", async () => {
    mockGeocode.mockResolvedValue(null);
    mockCreate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: {},
      body: { tripId: "trip_1", providerName: "Uber" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("updateRideshare", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when rideshareId is missing", async () => {
    const req = {
      params: {},
      body: { providerName: "Uber" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Rideshare ID is required",
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("updates only the fields provided", async () => {
    const updatedRideshare = { id: "rs_1", providerName: "Lyft" };
    mockUpdate.mockResolvedValue(updatedRideshare);

    const req = {
      params: { rideshareId: "rs_1" },
      body: { providerName: "Lyft" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRideshare(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "rs_1" },
      data: { providerName: "Lyft" },
    });
    expect(res.json).toHaveBeenCalledWith(updatedRideshare);
  });

  it("geocodes pickup and dropoff locations when updated", async () => {
    const updatedRideshare = {
      id: "rs_1",
      pickupLocation: "JFK Airport",
      dropoffLocation: "Times Square",
      pickupLat: 40.6413,
      pickupLng: -73.7781,
      dropoffLat: 40.758,
      dropoffLng: -73.9855,
    };

    mockGeocode
      .mockResolvedValueOnce({ lat: 40.6413, lng: -73.7781 })
      .mockResolvedValueOnce({ lat: 40.758, lng: -73.9855 });
    mockUpdate.mockResolvedValue(updatedRideshare);

    const req = {
      params: { rideshareId: "rs_1" },
      body: {
        pickupLocation: "JFK Airport",
        dropoffLocation: "Times Square",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRideshare(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("JFK Airport");
    expect(mockGeocode).toHaveBeenCalledWith("Times Square");
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "rs_1" },
      data: {
        pickupLocation: "JFK Airport",
        pickupLat: 40.6413,
        pickupLng: -73.7781,
        dropoffLocation: "Times Square",
        dropoffLat: 40.758,
        dropoffLng: -73.9855,
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedRideshare);
  });

  it("sets locations to null when empty string is provided", async () => {
    const updatedRideshare = {
      id: "rs_1",
      pickupLocation: null,
      dropoffLocation: null,
      pickupLat: null,
      pickupLng: null,
      dropoffLat: null,
      dropoffLng: null,
    };
    mockUpdate.mockResolvedValue(updatedRideshare);

    const req = {
      params: { rideshareId: "rs_1" },
      body: { pickupLocation: "", dropoffLocation: "" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRideshare(req, res);

    expect(mockGeocode).not.toHaveBeenCalled();
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "rs_1" },
      data: {
        pickupLocation: null,
        pickupLat: null,
        pickupLng: null,
        dropoffLocation: null,
        dropoffLat: null,
        dropoffLng: null,
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedRideshare);
  });

  it("returns 500 when prisma throws", async () => {
    mockUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { rideshareId: "rs_1" },
      body: { providerName: "Uber" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("deleteRideshare", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when rideshareId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await deleteRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Rideshare ID is required",
    });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes a rideshare and returns success", async () => {
    mockDelete.mockResolvedValue({});

    const req = {
      params: { rideshareId: "rs_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteRideshare(req, res);

    expect(mockDelete).toHaveBeenCalledWith({ where: { id: "rs_1" } });
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it("returns 500 when prisma throws", async () => {
    mockDelete.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { rideshareId: "rs_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteRideshare(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
