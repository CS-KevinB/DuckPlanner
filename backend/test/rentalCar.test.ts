/**
 * rentalCar.test.ts - tests for rentalCar.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  getRentalCarsByTrip,
  createRentalCar,
  updateRentalCar,
  deleteRentalCar,
} from "../src/controllers/rentalCar";

const { mockFindMany, mockCreate, mockUpdate, mockDelete } = vi.hoisted(() => ({
  mockFindMany: vi.fn(),
  mockCreate: vi.fn(),
  mockUpdate: vi.fn(),
  mockDelete: vi.fn(),
}));

vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn().mockImplementation(function () {
    return {
      rentalCar: {
        findMany: mockFindMany,
        create: mockCreate,
        update: mockUpdate,
        delete: mockDelete,
      },
    };
  }),
}));

function mockRes() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res;
}

describe("getRentalCarsByTrip", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await getRentalCarsByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Trip ID is required" });
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("returns rental cars ordered by name", async () => {
    const rentalCars = [
      { id: "car_1", name: "Avis", tripId: "trip_1" },
      { id: "car_2", name: "Hertz", tripId: "trip_1" },
    ];
    mockFindMany.mockResolvedValue(rentalCars);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getRentalCarsByTrip(req, res);

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { tripId: "trip_1" },
      orderBy: { name: "asc" },
    });
    expect(res.json).toHaveBeenCalledWith(rentalCars);
  });

  it("returns empty array when trip has no rental cars", async () => {
    mockFindMany.mockResolvedValue([]);

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getRentalCarsByTrip(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockFindMany.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getRentalCarsByTrip(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("createRentalCar", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when tripId is missing", async () => {
    const req = {
      params: {},
      body: { name: "Hertz" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId and name are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when name is missing", async () => {
    const req = {
      params: {},
      body: { tripId: "trip_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "tripId and name are required",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates a rental car with all fields", async () => {
    const createdCar = {
      id: "car_1",
      tripId: "trip_1",
      name: "Hertz",
      pickupTime: new Date("2026-06-01T10:00:00.000Z"),
      dropoffTime: new Date("2026-06-07T10:00:00.000Z"),
      notes: "Full insurance",
    };
    mockCreate.mockResolvedValue(createdCar);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        name: "Hertz",
        pickupTime: "2026-06-01T10:00:00.000Z",
        dropoffTime: "2026-06-07T10:00:00.000Z",
        notes: "Full insurance",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRentalCar(req, res);

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        name: "Hertz",
        pickupTime: new Date("2026-06-01T10:00:00.000Z"),
        dropoffTime: new Date("2026-06-07T10:00:00.000Z"),
        notes: "Full insurance",
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdCar);
  });

  it("creates a rental car with null optional fields when omitted", async () => {
    const createdCar = {
      id: "car_1",
      tripId: "trip_1",
      name: "Avis",
      pickupTime: null,
      dropoffTime: null,
      notes: null,
    };
    mockCreate.mockResolvedValue(createdCar);

    const req = {
      params: {},
      body: {
        tripId: "trip_1",
        name: "Avis",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRentalCar(req, res);

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        tripId: "trip_1",
        name: "Avis",
        pickupTime: null,
        dropoffTime: null,
        notes: null,
      },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdCar);
  });

  it("returns 500 when prisma throws", async () => {
    mockCreate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: {},
      body: { tripId: "trip_1", name: "Hertz" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await createRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("updateRentalCar", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when rentalCarId is missing", async () => {
    const req = {
      params: {},
      body: { name: "Hertz" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Rental Car ID is required",
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("updates only the fields provided", async () => {
    const updatedCar = { id: "car_1", name: "Budget", tripId: "trip_1" };
    mockUpdate.mockResolvedValue(updatedCar);

    const req = {
      params: { rentalCarId: "car_1" },
      body: { name: "Budget" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRentalCar(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "car_1" },
      data: { name: "Budget" },
    });
    expect(res.json).toHaveBeenCalledWith(updatedCar);
  });

  it("updates all fields including dates", async () => {
    const updatedCar = {
      id: "car_1",
      tripId: "trip_1",
      name: "Hertz",
      pickupTime: new Date("2026-06-01T10:00:00.000Z"),
      dropoffTime: new Date("2026-06-07T10:00:00.000Z"),
      notes: "Updated notes",
    };
    mockUpdate.mockResolvedValue(updatedCar);

    const req = {
      params: { rentalCarId: "car_1" },
      body: {
        tripId: "trip_1",
        name: "Hertz",
        pickupTime: "2026-06-01T10:00:00.000Z",
        dropoffTime: "2026-06-07T10:00:00.000Z",
        notes: "Updated notes",
      },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRentalCar(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "car_1" },
      data: {
        tripId: "trip_1",
        name: "Hertz",
        pickupTime: new Date("2026-06-01T10:00:00.000Z"),
        dropoffTime: new Date("2026-06-07T10:00:00.000Z"),
        notes: "Updated notes",
      },
    });
    expect(res.json).toHaveBeenCalledWith(updatedCar);
  });

  it("sets dates to null when empty string is provided", async () => {
    const updatedCar = { id: "car_1", pickupTime: null, dropoffTime: null };
    mockUpdate.mockResolvedValue(updatedCar);

    const req = {
      params: { rentalCarId: "car_1" },
      body: { pickupTime: "", dropoffTime: "" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRentalCar(req, res);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "car_1" },
      data: { pickupTime: null, dropoffTime: null },
    });
    expect(res.json).toHaveBeenCalledWith(updatedCar);
  });

  it("returns 500 when prisma throws", async () => {
    mockUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { rentalCarId: "car_1" },
      body: { name: "Hertz" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await updateRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("deleteRentalCar", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when rentalCarId is missing", async () => {
    const req = { params: {} } as Partial<Request> as Request;
    const res = mockRes();

    await deleteRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Rental Car ID is required",
    });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes a rental car and returns success", async () => {
    mockDelete.mockResolvedValue({});

    const req = {
      params: { rentalCarId: "car_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteRentalCar(req, res);

    expect(mockDelete).toHaveBeenCalledWith({ where: { id: "car_1" } });
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  it("returns 500 when prisma throws", async () => {
    mockDelete.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { rentalCarId: "car_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await deleteRentalCar(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
