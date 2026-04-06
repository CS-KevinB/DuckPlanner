/**
 * aiPlan.ts - AI-powered trip planning routes
 */
import { Router } from "express";
import { generatePlanFromText } from "../controllers/aiPlan.js";

class AIPlanRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // POST /api/aiPlan/generate
    this.router.post("/generate", generatePlanFromText);
  }
}

export default new AIPlanRouter().router;
