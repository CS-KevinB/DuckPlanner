/**
 * user-preferences.js contains all the functions for user preferences. Users can add
 * preferences to their profile for things such as budget, hotel types, etc
 * in order to make their travel reccomendations more user friendly
 */
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
// Gets user preferences from memory
export async function getUserPreferences(req, res) {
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
    res.json(userPreferences);
  } catch (error) {
    console.error("getUserPreferences error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
// Updates the new user preferences and pushes to memory
export async function updateUserPreferences(req, res) {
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
    const userPrefs = [];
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
