// createActivity.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { createActivity } from "../src/controllers/activity"; // adjust path

const mockCreate = vi.fn();
const mockGeocode = vi.fn();

vi.mock("../prisma", () => ({
  prisma: {
    activity: {
      create: mockCreate,
    },
  },
}));

vi.mock("../src/controllers/geocode.js", () => ({
  osmGeocode: mockGeocode,
}));

function mockRes() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("createActivity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
      body: {
        name: "Museum",
        startTime: "2026-04-03T10:00:00.000Z",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockGeocode).not.toHaveBeenCalled();
  });

  it("returns 400 when name is missing", async () => {
    const req = {
      params: { tripId: "trip_1" },
      body: {
        startTime: "2026-04-03T10:00:00.000Z",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "name is required" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when startTime is missing", async () => {
    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Museum",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "startTime is required" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when startTime is invalid", async () => {
    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Museum",
        startTime: "not-a-date",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "startTime must be a valid date",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when endTime is invalid", async () => {
    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Museum",
        startTime: "2026-04-03T10:00:00.000Z",
        endTime: "bad-date",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "endTime must be a valid date",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates an activity and geocodes location when provided", async () => {
    const createdActivity = {
      id: "act_1",
      tripId: "trip_1",
      name: "Museum",
    };

    mockGeocode.mockResolvedValue({ lat: 40.7128, lng: -74.006 });

    mockCreate.mockResolvedValue(createdActivity);

    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Museum",
        startTime: "2026-04-03T10:00:00.000Z",
        endTime: "2026-04-03T12:00:00.000Z",
        notes: "Bring camera",
        location: "New York City",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("New York City");
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        name: "Museum",
        startTime: new Date("2026-04-03T10:00:00.000Z"),
        endTime: new Date("2026-04-03T12:00:00.000Z"),
        notes: "Bring camera",
        location: "New York City",
        lat: 40.7128,
        lng: -74.006,
      },
    });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdActivity);
  });

  it("uses name for geocoding when location is empty", async () => {
    const createdActivity = { id: "act_2" };

    mockGeocode.mockResolvedValue({ lat: 51.5072, lng: -0.1276 });
    mockCreate.mockResolvedValue(createdActivity);

    const req = {
      params: { tripId: "trip_2" },
      body: {
        name: "Big Ben",
        startTime: "2026-04-03T10:00:00.000Z",
        location: "",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Big Ben");
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_2",
        name: "Big Ben",
        startTime: new Date("2026-04-03T10:00:00.000Z"),
        endTime: null,
        notes: null,
        location: null,
        lat: 51.5072,
        lng: -0.1276,
      },
    });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdActivity);
  });

  it("returns 500 when prisma throws", async () => {
    mockGeocode.mockResolvedValue(null);
    mockCreate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Museum",
        startTime: "2026-04-03T10:00:00.000Z",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await createActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Failed to create activity",
    });
  });
});
