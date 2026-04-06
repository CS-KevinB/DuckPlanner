/**
 * trips.test.ts - tests for trips.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  getTrips,
  getAttendees,
  createTrip,
  updateTrip,
  deleteTrip,
} from "../src/controllers/trips";

const {
  mockTripFindUnique,
  mockTripFindMany,
  mockTripCreate,
  mockTripUpdate,
  mockTripDelete,
  mockTripAttendeeCreate,
  mockTripAttendeeCreateMany,
  mockTripAttendeeDeleteMany,
  mockTripAttendeeFindMany,
  mockUserFindUnique,
  mockUserFindMany,
  mockGeocode,
  mockHead,
} = vi.hoisted(() => ({
  mockTripFindUnique: vi.fn(),
  mockTripFindMany: vi.fn(),
  mockTripCreate: vi.fn(),
  mockTripUpdate: vi.fn(),
  mockTripDelete: vi.fn(),
  mockTripAttendeeCreate: vi.fn(),
  mockTripAttendeeCreateMany: vi.fn(),
  mockTripAttendeeDeleteMany: vi.fn(),
  mockTripAttendeeFindMany: vi.fn(),
  mockUserFindUnique: vi.fn(),
  mockUserFindMany: vi.fn(),
  mockGeocode: vi.fn(),
  mockHead: vi.fn(),
}));

vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn().mockImplementation(function () {
    return {
      trip: {
        findUnique: mockTripFindUnique,
        findMany: mockTripFindMany,
        create: mockTripCreate,
        update: mockTripUpdate,
        delete: mockTripDelete,
      },
      tripAttendee: {
        create: mockTripAttendeeCreate,
        createMany: mockTripAttendeeCreateMany,
        deleteMany: mockTripAttendeeDeleteMany,
        findMany: mockTripAttendeeFindMany,
      },
      user: {
        findUnique: mockUserFindUnique,
        findMany: mockUserFindMany,
      },
    };
  }),
}));

vi.mock("../src/controllers/geocode.js", () => ({
  osmGeocode: mockGeocode,
}));

vi.mock("@vercel/blob", () => ({
  head: mockHead,
  del: vi.fn(),
  put: vi.fn(),
}));

// mockResponse - mock a response object
function mockRes() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res;
}

describe("getTrips", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when userId is missing", async () => {
    const req = { params: {}, query: {} } as Partial<Request> as Request;
    const res = mockRes();

    await getTrips(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "User ID is required" });
    expect(mockTripAttendeeFindMany).not.toHaveBeenCalled();
  });

  it("returns trips for a user", async () => {
    const attendees = [{ tripId: "trip_1" }, { tripId: "trip_2" }];
    const trip1 = { id: "trip_1", name: "Paris" };
    const trip2 = { id: "trip_2", name: "Rome" };

    mockTripAttendeeFindMany.mockResolvedValue(attendees);
    mockTripFindUnique
      .mockResolvedValueOnce(trip1)
      .mockResolvedValueOnce(trip2);

    const req = {
      params: { userId: "user_1" },
      query: {},
    } as Partial<Request> as Request;
    const res = mockRes();

    await getTrips(req, res);

    expect(mockTripAttendeeFindMany).toHaveBeenCalledWith({
      where: { userId: "user_1" },
    });
    expect(res.json).toHaveBeenCalledWith([trip1, trip2]);
  });

  it("returns empty array when user has no trips", async () => {
    mockTripAttendeeFindMany.mockResolvedValue([]);

    const req = {
      params: { userId: "user_1" },
      query: {},
    } as Partial<Request> as Request;
    const res = mockRes();

    await getTrips(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockTripAttendeeFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { userId: "user_1" },
      query: {},
    } as Partial<Request> as Request;
    const res = mockRes();

    await getTrips(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("getAttendees", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await getAttendees(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockTripAttendeeFindMany).not.toHaveBeenCalled();
  });

  it("returns users for a trip", async () => {
    const attendees = [{ userId: "user_1" }, { userId: "user_2" }];
    const user1 = { id: "user_1", email: "a@example.com" };
    const user2 = { id: "user_2", email: "b@example.com" };

    mockTripAttendeeFindMany.mockResolvedValue(attendees);
    mockUserFindUnique
      .mockResolvedValueOnce(user1)
      .mockResolvedValueOnce(user2);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getAttendees(req, res);

    expect(mockTripAttendeeFindMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
    });
    expect(res.json).toHaveBeenCalledWith([user1, user2]);
  });

  it("returns empty array when trip has no attendees", async () => {
    mockTripAttendeeFindMany.mockResolvedValue([]);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getAttendees(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockTripAttendeeFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getAttendees(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("createTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when userId is missing", async () => {
    const req = {
      params: {},
      body: {
        name: "Paris Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "User ID is required" });
    expect(mockTripCreate).not.toHaveBeenCalled();
  });

  it("creates a trip with attendees and geocodes destination", async () => {
    const initialTrip = { id: "trip_1" };
    const fullTrip = {
      id: "trip_1",
      name: "Paris Trip",
      startDate: new Date("2026-06-01"),
      endDate: new Date("2026-06-10"),
      notes: null,
      image: null,
      destination: "Paris",
      lat: 48.8566,
      lng: 2.3522,
    };
    const currentUser = { id: "user_1", email: "owner@example.com" };
    const attendeeUser = { id: "user_2", email: "friend@example.com" };

    mockGeocode.mockResolvedValue({ lat: 48.8566, lng: 2.3522 });
    mockTripCreate.mockResolvedValue(initialTrip);
    mockTripFindUnique.mockResolvedValue(fullTrip);
    mockUserFindUnique.mockResolvedValue(currentUser);
    mockUserFindMany.mockResolvedValue([attendeeUser]);
    mockTripAttendeeCreate.mockResolvedValue({});

    const req = {
      params: {},
      body: {
        userId: "user_1",
        name: "Paris Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
        destination: "Paris",
        attendees: ["friend@example.com"],
        notes: null,
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createTrip(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Paris");
    expect(mockTripCreate).toHaveBeenCalledWith({
      data: {
        name: "Paris Trip",
        startDate: new Date("2026-06-01"),
        endDate: new Date("2026-06-10"),
        notes: null,
        image: null,
        destination: "Paris",
        lat: 48.8566,
        lng: 2.3522,
      },
    });
    expect(mockTripAttendeeCreate).toHaveBeenCalledTimes(2);
    expect(res.json).toHaveBeenCalledWith(fullTrip);
  });

  it("geocodes using name when destination is empty", async () => {
    const initialTrip = { id: "trip_1" };
    const fullTrip = { id: "trip_1", name: "Beach Trip", destination: null };

    mockGeocode.mockResolvedValue({ lat: 10.0, lng: 20.0 });
    mockTripCreate.mockResolvedValue(initialTrip);
    mockTripFindUnique.mockResolvedValue(fullTrip);
    mockUserFindUnique.mockResolvedValue({
      id: "user_1",
      email: "a@example.com",
    });
    mockUserFindMany.mockResolvedValue([]);
    mockTripAttendeeCreate.mockResolvedValue({});

    const req = {
      params: {},
      body: {
        userId: "user_1",
        name: "Beach Trip",
        startDate: "2026-07-01",
        endDate: "2026-07-07",
        destination: "",
        attendees: [],
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createTrip(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Beach Trip");
    expect(res.json).toHaveBeenCalledWith(fullTrip);
  });

  it("returns 404 when created trip cannot be found", async () => {
    mockGeocode.mockResolvedValue(null);
    mockTripCreate.mockResolvedValue({ id: "trip_1" });
    mockTripFindUnique.mockResolvedValue(null);

    const req = {
      params: {},
      body: {
        userId: "user_1",
        name: "Ghost Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
        attendees: [],
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip not found" });
  });

  it("returns 500 when prisma throws", async () => {
    mockGeocode.mockResolvedValue(null);
    mockTripCreate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: {},
      body: {
        userId: "user_1",
        name: "Paris Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
        attendees: [],
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("updateTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
      body: { name: "Updated Trip" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockTripUpdate).not.toHaveBeenCalled();
  });

  it("updates a trip and recreates attendees", async () => {
    const updatedTrip = { id: "trip_1", name: "Updated Paris Trip" };
    const attendeeUsers = [{ id: "user_2", email: "friend@example.com" }];

    mockGeocode.mockResolvedValue({ lat: 48.8566, lng: 2.3522 });
    mockHead.mockResolvedValue({ url: "https://blob.example.com/trip_1.jpg" });
    mockTripUpdate.mockResolvedValue(updatedTrip);
    mockTripAttendeeDeleteMany.mockResolvedValue({});
    mockUserFindMany.mockResolvedValue(attendeeUsers);
    mockTripAttendeeCreateMany.mockResolvedValue({});

    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Updated Paris Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
        destination: "Paris",
        attendees: ["friend@example.com"],
        notes: "Updated notes",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateTrip(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Paris");
    expect(mockTripAttendeeDeleteMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
    });
    expect(mockTripAttendeeCreateMany).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(updatedTrip);
  });

  it("geocodes using name when destination is empty", async () => {
    const updatedTrip = { id: "trip_1", name: "Road Trip" };

    mockGeocode.mockResolvedValue({ lat: 10.0, lng: 20.0 });
    mockHead.mockRejectedValue(new Error("no image"));
    mockTripFindUnique.mockResolvedValue({ id: "trip_1", image: null });
    mockTripUpdate.mockResolvedValue(updatedTrip);
    mockTripAttendeeDeleteMany.mockResolvedValue({});
    mockUserFindMany.mockResolvedValue([]);
    mockTripAttendeeCreateMany.mockResolvedValue({});

    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Road Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
        destination: "",
        attendees: [],
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateTrip(req, res);

    expect(mockGeocode).toHaveBeenCalledWith("Road Trip");
    expect(res.json).toHaveBeenCalledWith(updatedTrip);
  });

  it("returns 500 when prisma throws", async () => {
    mockGeocode.mockResolvedValue(null);
    mockHead.mockResolvedValue({ url: null });
    mockTripUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
      body: {
        name: "Paris Trip",
        startDate: "2026-06-01",
        endDate: "2026-06-10",
        destination: "Paris",
        attendees: [],
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("deleteTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await deleteTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockTripDelete).not.toHaveBeenCalled();
  });

  it("deletes trip and its attendees", async () => {
    mockTripDelete.mockResolvedValue({});
    mockTripAttendeeDeleteMany.mockResolvedValue({});

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteTrip(req, res);

    expect(mockTripDelete).toHaveBeenCalledWith({ where: { id: "trip_1" } });
    expect(mockTripAttendeeDeleteMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
    });
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it("returns 500 when prisma throws", async () => {
    mockTripDelete.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
