/**
 * user-preferences.ts - CRUD operations for user preferences
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface UserPreferences {
  userId: string;
  type: string;
  value: string;
}

// Returns all user preferences for a user
export async function getUserPreferences(req: Request, res: Response) {
  const userId = req.params.userId;
  const id = typeof userId === "string" ? userId : "";
  if (!userId) {
    console.error(
      "getUserPreferences: missing userId in request params",
      req.params,
    );
    res.status(400).json({ error: "User ID is required" });
  }
  try {
    const userPreferences = await prisma.userPreferences.findMany({
      where: { userId: id },
    });
    res.json(userPreferences);
  } catch (error) {
    console.error("getUserPreferences error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Updates user preferences for a user
export async function updateUserPreferences(req: Request, res: Response) {
  const userId = req.params.userId;
  const id = typeof userId === "string" ? userId : "";
  if (!userId) {
    console.error(
      "createUserPreferences: missing userId in request params",
      req.params,
    );
    res.status(400).json({ error: "User ID is required" });
  }

  try {
    // For simplicity, delete existing preferences and recreate. This replaces the PATCH and DELETE endpoints.
    await prisma.userPreferences.deleteMany({ where: { userId: id } });
    const userPrefs: UserPreferences[] = [];
    if (req.body.preferences.transportation) {
      const transportPref = await prisma.userPreferences.create({
        data: {
          userId: id,
          type: "transportation",
          value: req.body.preferences.transportation,
        },
      });
      userPrefs.push(transportPref);
    }
    if (req.body.preferences.budget) {
      const budgetPref = await prisma.userPreferences.create({
        data: {
          userId: id,
          type: "budget",
          value: req.body.preferences.budget,
        },
      });
      userPrefs.push(budgetPref);
    }
    for (const food of req.body.preferences.foods) {
      const foodPref = await prisma.userPreferences.create({
        data: {
          userId: id,
          type: "food",
          value: food,
        },
      });
      userPrefs.push(foodPref);
    }
    for (const activity of req.body.preferences.activities) {
      const activityPrefs = await prisma.userPreferences.create({
        data: {
          userId: id,
          type: "activity",
          value: activity,
        },
      });
      userPrefs.push(activityPrefs);
    }
    for (const room of req.body.preferences.rooms) {
      const roomPrefs = await prisma.userPreferences.create({
        data: {
          userId: id,
          type: "room",
          value: room,
        },
      });
      userPrefs.push(roomPrefs);
    }
    res.json(userPrefs);
  } catch (error) {
    console.error("createUserPreferences error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
