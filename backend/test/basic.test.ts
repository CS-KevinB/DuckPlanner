// //Simple unit test for the sum function in addtest.ts
// import { sum } from "../src/addtest.ts";
// import { describe, it, expect, vi, beforeEach, test } from "vitest";
// import type { Request, Response } from "express";

// /**
//  * Mock @prisma/client BEFORE importing the handler.
//  * We'll export an object __mockPrisma so tests can set behavior.
//  */
// vi.mock("@prisma/client", () => {
//   // single shared mock object that instances will reference
//   const __mockPrisma = {
//     activity: {
//       create: vi.fn(),
//       // activity: {
//       //   delete: vi.fn(),
//       //   },
//     },
//   };

//   class PrismaClient {
//     activity = __mockPrisma.activity;
//     // you can add other model mocks here if needed
//   }

//   return { PrismaClient, __mockPrisma };
// });

// import { PrismaClient as _PrismaClient, __mockPrisma } from "@prisma/client"; // typesafe access to mock
// import { createActivity } from "../src/controllers/activity"; // import after mock
// //import { deleteActivity } from "../src/controllers/activity"; // import after mock

// function mockResponse(): Response {
//   const res = {} as Response;
//   res.status = vi.fn().mockReturnValue(res);
//   res.json = vi.fn().mockReturnValue(res);
//   // res.send = vi.fn().mockReturnValue(res);
//   return res;
// }

// describe("createActivity (mocking @prisma/client)", () => {
//   beforeEach(() => {
//     vi.clearAllMocks();
//   });

//   it("creates activity and returns 201", async () => {
//     const req = { body: { tripId: "trip-1", name: "Museum" } } as Request;
//     const res = mockResponse();

//     const fakeActivity = { id: "a1", tripId: "", name: "Museum" };

//     // __mockPrisma.activity.create is the mock function defined in our vi.mock
//     vi.mocked((__mockPrisma as any).activity.create).mockResolvedValue(
//       fakeActivity,
//     );

//     await createActivity(req, res);

//     expect((__mockPrisma as any).activity.create).toHaveBeenCalled();
//     expect(res.status).toHaveBeenCalledWith(201);
//     expect(res.json).toHaveBeenCalledWith(fakeActivity);
//   });

//   it("returns 400 if missing tripId", async () => {
//     const req = { body: { name: "Museum" } } as Request;
//     const res = mockResponse();

//     await createActivity(req, res);

//     expect((__mockPrisma as any).activity.create).not.toHaveBeenCalled();
//     expect(res.status).toHaveBeenCalledWith(400);
//     expect(res.json).toHaveBeenCalledWith({
//       error: "tripId and name are required",
//     });
//   });

//   it("returns 500 on prisma error", async () => {
//     const req = { body: { tripId: "trip-1", name: "Museum" } } as Request;
//     const res = mockResponse();

//     vi.mocked((__mockPrisma as any).activity.create).mockRejectedValue(
//       new Error("DB down"),
//     );

//     await createActivity(req, res);

//     expect(res.status).toHaveBeenCalledWith(500);
//     expect(res.json).toHaveBeenCalledWith({ error: "Internal server error" });
//   });
// });

// test("sum function adds two numbers correctly", () => {
//   const result = sum(2, 3);
//   expect(result).toBe(5);
// });

// // describe("deleteActivity (mocking @prisma/client)", () => {
// //   beforeEach(() => {
// //     vi.clearAllMocks();
// //   });

// //   it("deletes activity and returns 204", async () => {
// //     const req = { params: { id: "a1" } } as unknown as Request;
// //     const res = mockResponse();

// //     vi.mocked((__mockPrisma as any).activity.delete).mockResolvedValue({});

// //     await deleteActivity(req, res);

// //     expect((__mockPrisma as any).activity.delete).toHaveBeenCalledWith({
// //       where: { id: "a1" },
// //     });
// //     expect(res.status).toHaveBeenCalledWith(204);
// //     expect(res.send).toHaveBeenCalled();
// //   });

// //   it("returns 400 if id is missing", async () => {
// //     const req = { params: {} } as unknown as Request;
// //     const res = mockResponse();

// //     await deleteActivity(req, res);

// //     expect((__mockPrisma as any).activity.delete).not.toHaveBeenCalled();
// //     expect(res.status).toHaveBeenCalledWith(400);
// //     expect(res.json).toHaveBeenCalledWith({
// //       error: "Activity ID is required",
// //     });
// //   });

// //   it("returns 500 on prisma error", async () => {
// //     const req = { params: { id: "a1" } } as unknown as Request;
// //     const res = mockResponse();

// //     vi.mocked((__mockPrisma as any).activity.delete).mockRejectedValue(
// //       new Error("DB error"),
// //     );

// //     await deleteActivity(req, res);

// //     expect(res.status).toHaveBeenCalledWith(500);
// //     expect(res.json).toHaveBeenCalledWith({
// //       error: "Failed to delete activity",
// //     });
// //   });
// // });
