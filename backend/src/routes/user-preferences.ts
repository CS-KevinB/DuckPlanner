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
    this.router.get("/:userId", getUserPreferences);
    this.router.post("/:userId", updateUserPreferences);
  }
}

export default new UserPreferenceRouter().router;
