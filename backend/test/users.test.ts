/**
 * users.test.ts - tests for users.ts
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import {
  getUsers,
  postUserLastName,
  getUserPhoneNumber,
} from "../src/controllers/users";

const { mockUserFindMany, mockUserFindUnique, mockUserUpdate } = vi.hoisted(
  () => ({
    mockUserFindMany: vi.fn(),
    mockUserFindUnique: vi.fn(),
    mockUserUpdate: vi.fn(),
  }),
);

vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn().mockImplementation(function () {
    return {
      user: {
        findMany: mockUserFindMany,
        findUnique: mockUserFindUnique,
        update: mockUserUpdate,
      },
    };
  }),
}));

vi.mock("@vercel/blob", () => ({
  head: vi.fn(),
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

describe("getUsers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns all users", async () => {
    const users = [
      { id: "user_1", email: "a@example.com" },
      { id: "user_2", email: "b@example.com" },
    ];
    mockUserFindMany.mockResolvedValue(users);

    const req = {} as Request;
    const res = mockRes();

    await getUsers(req, res);

    expect(mockUserFindMany).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(users);
  });

  it("returns empty array when no users exist", async () => {
    mockUserFindMany.mockResolvedValue([]);

    const req = {} as Request;
    const res = mockRes();

    await getUsers(req, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  it("returns 500 when prisma throws", async () => {
    mockUserFindMany.mockRejectedValue(new Error("db failed"));

    const req = {} as Request;
    const res = mockRes();

    await getUsers(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("postUserLastName", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when userId is missing", async () => {
    const req = {
      params: {},
      body: { lastName: "Smith" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await postUserLastName(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid userId" });
    expect(mockUserUpdate).not.toHaveBeenCalled();
  });

  it("returns 400 when lastName is missing from body", async () => {
    const req = {
      params: { userId: "user_1" },
      body: {},
    } as Partial<Request> as Request;
    const res = mockRes();

    await postUserLastName(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "lastName is required" });
    expect(mockUserUpdate).not.toHaveBeenCalled();
  });

  it("updates lastName successfully", async () => {
    const updated = { id: "user_1", lastName: "Smith" };
    mockUserUpdate.mockResolvedValue(updated);

    const req = {
      params: { userId: "user_1" },
      body: { lastName: "Smith" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await postUserLastName(req, res);

    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: { lastName: "Smith" },
      select: { id: true, lastName: true },
    });
    expect(res.json).toHaveBeenCalledWith({ user: updated });
  });

  it("stores null when lastName is empty string", async () => {
    const updated = { id: "user_1", lastName: null };
    mockUserUpdate.mockResolvedValue(updated);

    const req = {
      params: { userId: "user_1" },
      body: { lastName: "" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await postUserLastName(req, res);

    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: { lastName: null },
      select: { id: true, lastName: true },
    });
    expect(res.json).toHaveBeenCalledWith({ user: updated });
  });

  it("returns 404 when prisma throws P2025", async () => {
    const error = new Error("not found") as any;
    error.code = "P2025";
    mockUserUpdate.mockRejectedValue(error);

    const req = {
      params: { userId: "user_nonexistent" },
      body: { lastName: "Smith" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await postUserLastName(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "User not found" });
  });

  it("returns 500 when prisma throws a generic error", async () => {
    mockUserUpdate.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { userId: "user_1" },
      body: { lastName: "Smith" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await postUserLastName(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});

describe("getUserPhoneNumber", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when userId is missing", async () => {
    const req = {
      params: {},
    } as Partial<Request> as Request;
    const res = mockRes();

    await getUserPhoneNumber(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid userId" });
    expect(mockUserFindUnique).not.toHaveBeenCalled();
  });

  it("returns phone number for a user", async () => {
    mockUserFindUnique.mockResolvedValue({ phoneNumber: "555-1234" });

    const req = {
      params: { userId: "user_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getUserPhoneNumber(req, res);

    expect(mockUserFindUnique).toHaveBeenCalledWith({
      where: { id: "user_1" },
      select: { phoneNumber: true },
    });
    expect(res.json).toHaveBeenCalledWith({ phoneNumber: "555-1234" });
  });

  it("returns null when user has no phone number", async () => {
    mockUserFindUnique.mockResolvedValue({ phoneNumber: null });

    const req = {
      params: { userId: "user_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getUserPhoneNumber(req, res);

    expect(res.json).toHaveBeenCalledWith({ phoneNumber: null });
  });

  it("returns 404 when user does not exist", async () => {
    mockUserFindUnique.mockResolvedValue(null);

    const req = {
      params: { userId: "user_nonexistent" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getUserPhoneNumber(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "User not found" });
  });

  it("returns 500 when prisma throws", async () => {
    mockUserFindUnique.mockRejectedValue(new Error("db failed"));

    const req = {
      params: { userId: "user_1" },
    } as Partial<Request> as Request;
    const res = mockRes();

    await getUserPhoneNumber(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
  });
});
