/**
 * activity.test.ts - tests for activity.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  createActivity,
  deleteActivity,
  editActivity,
  getActivitiesByTrip,
} from "../src/controllers/activity";

const { mockCreate, mockGeocode, mockFindMany, mockDelete, mockUpdate } =
  vi.hoisted(() => ({
    mockCreate: vi.fn(),
    mockGeocode: vi.fn(),
    mockFindMany: vi.fn(),
    mockDelete: vi.fn(),
    mockUpdate: vi.fn(),
  }));

vi.mock("@prisma/client", () => {
  return {
    PrismaClient: vi.fn().mockImplementation(function () {
      return {
        activity: {
          create: mockCreate,
          findMany: mockFindMany,
          delete: mockDelete,
          update: mockUpdate,
        },
      };
    }),
  };
});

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

describe("getActivitiesByTrip", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
    } as Partial<Request> as Request;

    const res = mockRes();

    await getActivitiesByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns activities ordered by startTime", async () => {
    const activities = [
      { id: "act_1", tripId: "trip_1", startTime: "2026-04-03T08:00:00.000Z" },
      { id: "act_2", tripId: "trip_1", startTime: "2026-04-03T10:00:00.000Z" },
    ];

    mockFindMany.mockResolvedValue(activities);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;

    const res = mockRes();

    await getActivitiesByTrip(req, res);

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
      orderBy: { startTime: "asc" },
    });
    expect(res.json).toHaveBeenCalledWith(activities);
  });

  it("returns empty array when trip has no activities", async () => {
    mockFindMany.mockResolvedValue([]);

    const req = {
      params: { tripId: "trip_empty" },
    } as Partial<Request> as Request;

    const res = mockRes();

    await getActivitiesByTrip(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;

    const res = mockRes();

    await getActivitiesByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Failed to fetch activities",
    });
  });
});

describe("deleteActivity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 when id is missing", async () => {
    const req = {
      params: {},
    } as Partial<Request> as Request;

    const res = mockRes();

    await deleteActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Activity ID is required",
    });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes activity and returns 204", async () => {
    mockDelete.mockResolvedValue({});

    const req = {
      params: { id: "act_1" },
    } as Partial<Request> as Request;

    const res = mockRes();

    await deleteActivity(req, res);

    expect(mockDelete).toHaveBeenCalledWith({ where: { id: "act_1" } });
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
  });

  it("returns 500 when prisma throws", async () => {
    mockDelete.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { id: "act_1" },
    } as Partial<Request> as Request;

    const res = mockRes();

    await deleteActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Failed to delete activity",
    });
  });
});

describe("editActivity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 when activityId is missing", async () => {
    const req = {
      params: {},
      body: { name: "Updated Museum" },
    } as Partial<Request> as Request;

    const res = mockRes();

    await editActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Activity ID is required",
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("updates activity with geocoded location", async () => {
    const updatedActivity = {
      id: "act_1",
      name: "Updated Museum",
      location: "Paris",
    };

    mockGeocode.mockResolvedValue({ lat: 48.8566, lng: 2.3522 });
    mockUpdate.mockResolvedValue(updatedActivity);

    const req = {
      params: { activityId: "act_1" },
      body: {
        name: "Updated Museum",
        startTime: "2026-04-03T10:00:00.000Z",
        endTime: "2026-04-03T12:00:00.000Z",
        notes: "Book tickets",
        location: "Paris",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await editActivity(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Paris");
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "act_1" },
      data: {
        name: "Updated Museum",
        startTime: "2026-04-03T10:00:00.000Z",
        endTime: "2026-04-03T12:00:00.000Z",
        notes: "Book tickets",
        location: "Paris",
        lat: 48.8566,
        lng: 2.3522,
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedActivity);
  });

  it("uses name for geocoding when location is empty", async () => {
    const updatedActivity = { id: "act_1", name: "Eiffel Tower" };

    mockGeocode.mockResolvedValue({ lat: 48.8584, lng: 2.2945 });
    mockUpdate.mockResolvedValue(updatedActivity);

    const req = {
      params: { activityId: "act_1" },
      body: {
        name: "Eiffel Tower",
        startTime: "2026-04-03T10:00:00.000Z",
        location: "",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await editActivity(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Eiffel Tower");
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "act_1" },
      data: expect.objectContaining({
        location: null,
        lat: 48.8584,
        lng: 2.2945,
      }),
    });
    expect(res.json).toHaveBeenCalledWith(updatedActivity);
  });

  it("returns 500 when prisma throws", async () => {
    mockGeocode.mockResolvedValue(null);
    mockUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { activityId: "act_1" },
      body: {
        name: "Museum",
        location: "",
      },
    } as Partial<Request> as Request;

    const res = mockRes();

    await editActivity(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Failed to edit activity",
    });
  });
});
