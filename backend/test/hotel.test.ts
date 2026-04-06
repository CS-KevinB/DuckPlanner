/**
 * hotel.test.ts - tests for hotel.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  getHotelsByTrip,
  createHotel,
  updateHotel,
  deleteHotel,
} from "../src/controllers/hotel";

const { mockFindMany, mockCreate, mockUpdate, mockDelete } = vi.hoisted(() => ({
  mockFindMany: vi.fn(),
  mockCreate: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
}));

vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn().mockImplementation(function () {
    return {
      hotel: {
        findMany: mockFindMany,
        create: mockCreate,
        update: mockUpdate,
        delete: mockDelete,
      },
    };
  }),
}));

// mockResponse - mock a response object
function mockRes() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res;
}

describe("getHotelsByTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await getHotelsByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns hotels ordered by checkIn", async () => {
    const hotels = [
      { id: "hotel_1", tripId: "trip_1", checkIn: "2026-06-01T14:00:00.000Z" },
      { id: "hotel_2", tripId: "trip_1", checkIn: "2026-06-05T14:00:00.000Z" },
    ];
    mockFindMany.mockResolvedValue(hotels);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getHotelsByTrip(req, res);

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
      orderBy: { checkIn: "asc" },
    });
    expect(res.json).toHaveBeenCalledWith(hotels);
  });

  it("returns empty array when trip has no hotels", async () => {
    mockFindMany.mockResolvedValue([]);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getHotelsByTrip(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getHotelsByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("createHotel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
      body: {
        checkIn: "2026-06-01T14:00:00.000Z",
        checkOut: "2026-06-05T11:00:00.000Z",
        address: "123 Main St",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId, checkIn, checkOut, and address are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when checkIn is missing", async () => {
    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkOut: "2026-06-05T11:00:00.000Z",
        address: "123 Main St",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId, checkIn, checkOut, and address are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when checkOut is missing", async () => {
    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkIn: "2026-06-01T14:00:00.000Z",
        address: "123 Main St",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId, checkIn, checkOut, and address are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when address is missing", async () => {
    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkIn: "2026-06-01T14:00:00.000Z",
        checkOut: "2026-06-05T11:00:00.000Z",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId, checkIn, checkOut, and address are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates a hotel with all fields", async () => {
    const createdHotel = {
      id: "hotel_1",
      tripId: "trip_1",
      checkIn: new Date("2026-06-01T14:00:00.000Z"),
      checkOut: new Date("2026-06-05T11:00:00.000Z"),
      address: "123 Main St",
      roomNumber: "42B",
    };
    mockCreate.mockResolvedValue(createdHotel);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkIn: "2026-06-01T14:00:00.000Z",
        checkOut: "2026-06-05T11:00:00.000Z",
        address: "123 Main St",
        roomNumber: "42B",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        checkIn: new Date("2026-06-01T14:00:00.000Z"),
        checkOut: new Date("2026-06-05T11:00:00.000Z"),
        address: "123 Main St",
        roomNumber: "42B",
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdHotel);
  });

  it("accepts checkInDate and checkOutDate as aliases", async () => {
    const createdHotel = { id: "hotel_1" };
    mockCreate.mockResolvedValue(createdHotel);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkInDate: "2026-06-01T14:00:00.000Z",
        checkOutDate: "2026-06-05T11:00:00.000Z",
        address: "123 Main St",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        checkIn: new Date("2026-06-01T14:00:00.000Z"),
        checkOut: new Date("2026-06-05T11:00:00.000Z"),
        address: "123 Main St",
        roomNumber: null,
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdHotel);
  });

  it("creates a hotel with null roomNumber when omitted", async () => {
    const createdHotel = { id: "hotel_1", roomNumber: null };
    mockCreate.mockResolvedValue(createdHotel);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkIn: "2026-06-01T14:00:00.000Z",
        checkOut: "2026-06-05T11:00:00.000Z",
        address: "123 Main St",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(mockCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ roomNumber: null }),
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it("returns 500 when prisma throws", async () => {
    mockCreate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        checkIn: "2026-06-01T14:00:00.000Z",
        checkOut: "2026-06-05T11:00:00.000Z",
        address: "123 Main St",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("updateHotel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when hotelId is missing", async () => {
    const req = {
      params: {},
      body: { address: "456 New St" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Hotel ID is required" });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("updates only the fields provided", async () => {
    const updatedHotel = { id: "hotel_1", address: "456 New St" };
    mockUpdate.mockResolvedValue(updatedHotel);

    const req = {
      params: { hotelId: "hotel_1" },
      body: { address: "456 New St" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateHotel(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "hotel_1" },
      data: { address: "456 New St" },
    });
    expect(res.json).toHaveBeenCalledWith(updatedHotel);
  });

  it("updates checkIn and checkOut dates", async () => {
    const updatedHotel = { id: "hotel_1" };
    mockUpdate.mockResolvedValue(updatedHotel);

    const req = {
      params: { hotelId: "hotel_1" },
      body: {
        checkIn: "2026-07-01T14:00:00.000Z",
        checkOut: "2026-07-05T11:00:00.000Z",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateHotel(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "hotel_1" },
      data: {
        checkIn: new Date("2026-07-01T14:00:00.000Z"),
        checkOut: new Date("2026-07-05T11:00:00.000Z"),
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedHotel);
  });

  it("accepts checkInDate and checkOutDate as aliases", async () => {
    const updatedHotel = { id: "hotel_1" };
    mockUpdate.mockResolvedValue(updatedHotel);

    const req = {
      params: { hotelId: "hotel_1" },
      body: {
        checkInDate: "2026-07-01T14:00:00.000Z",
        checkOutDate: "2026-07-05T11:00:00.000Z",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateHotel(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "hotel_1" },
      data: {
        checkIn: new Date("2026-07-01T14:00:00.000Z"),
        checkOut: new Date("2026-07-05T11:00:00.000Z"),
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedHotel);
  });

  it("updates roomNumber", async () => {
    const updatedHotel = { id: "hotel_1", roomNumber: "99C" };
    mockUpdate.mockResolvedValue(updatedHotel);

    const req = {
      params: { hotelId: "hotel_1" },
      body: { roomNumber: "99C" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateHotel(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "hotel_1" },
      data: { roomNumber: "99C" },
    });
    expect(res.json).toHaveBeenCalledWith(updatedHotel);
  });

  it("returns 500 when prisma throws", async () => {
    mockUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { hotelId: "hotel_1" },
      body: { address: "456 New St" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("deleteHotel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when hotelId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await deleteHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Hotel ID is required" });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes a hotel and returns success", async () => {
    mockDelete.mockResolvedValue({});

    const req = {
      params: { hotelId: "hotel_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteHotel(req, res);

    expect(mockDelete).toHaveBeenCalledWith({ where: { id: "hotel_1" } });
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it("returns 500 when prisma throws", async () => {
    mockDelete.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { hotelId: "hotel_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteHotel(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
