/**
 * user-preferences.ts - routes for user preferences
 */
import { Router } from "express";
import {
  getUserPreferences,
  updateUserPreferences,
} from "../controllers/user-preferences.js";

class UserPreferenceRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/user-preferences/:userId
    this.router.get("/:userId", getUserPreferences);
    // POST /api/user-preferences/:userId
    this.router.post("/:userId", updateUserPreferences);
  }
}

export default new UserPreferenceRouter().router;
