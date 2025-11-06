import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface UserPreferences {
  userId: string;
  type: string;
  value: string;
}

export async function getUserPreferences(req: Request, res: Response) {
  const userId = req.params.userId;
  if (!userId) {
    console.error(
      "getUserPreferences: missing userId in request params",
      req.params,
    );
    res.status(400).json({ error: "User ID is required" });
  }
  try {
    const userPreferences = await prisma.userPreferences.findMany({
      where: { userId: userId },
    });
    console.log("userPreferences", userPreferences);
    res.json(userPreferences);
  } catch (error) {
    console.error("getUserPreferences error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateUserPreferences(req: Request, res: Response) {
  const userId = req.params.userId;
  if (!userId) {
    console.error(
      "createUserPreferences: missing userId in request params",
      req.params,
    );
    res.status(400).json({ error: "User ID is required" });
  }
  try {
    // For simplicity, delete existing preferences and recreate. This replaces the PATCH and DELETE endpoints.
    await prisma.userPreferences.deleteMany({ where: { userId: userId } });
    const userPrefs: UserPreferences[] = [];
    if (req.body.preferences.transportation) {
      const transportPref = await prisma.userPreferences.create({
        data: {
          userId: userId,
          type: "transportation",
          value: req.body.preferences.transportation,
        },
      });
      userPrefs.push(transportPref);
    }
    if (req.body.preferences.budget) {
      const budgetPref = await prisma.userPreferences.create({
        data: {
          userId: userId,
          type: "budget",
          value: req.body.preferences.budget,
        },
      });
      userPrefs.push(budgetPref);
    }
    for (const food of req.body.preferences.foods) {
      const foodPref = await prisma.userPreferences.create({
        data: {
          userId: userId,
          type: "food",
          value: food,
        },
      });
      userPrefs.push(foodPref);
    }
    for (const activity of req.body.preferences.activities) {
      const activityPrefs = await prisma.userPreferences.create({
        data: {
          userId: userId,
          type: "activity",
          value: activity,
        },
      });
      userPrefs.push(activityPrefs);
    }
    for (const room of req.body.preferences.rooms) {
      const roomPrefs = await prisma.userPreferences.create({
        data: {
          userId: userId,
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
