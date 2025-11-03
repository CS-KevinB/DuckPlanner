"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_preferences_1 = require("../controllers/user-preferences");
class UserPreferenceRouter {
  router = (0, express_1.Router)();
  constructor() {
    this.initializeRoutes();
  }
  initializeRoutes() {
    this.router.get("/:userId", user_preferences_1.getUserPreferences);
    this.router.post("/:userId", user_preferences_1.updateUserPreferences);
  }
}
exports.default = new UserPreferenceRouter().router;
