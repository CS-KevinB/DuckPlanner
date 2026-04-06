/**
 * unsplash.ts - unsplash routes
 */
import { Router } from "express";
import { getHeroImage } from "../controllers/unsplash.js";

class UnsplashRouter {
  router = Router();

  constructor() {
    this.initializeRoutes();
  }

  initializeRoutes() {
    // GET /api/unsplash/hero
    this.router.get("/hero", getHeroImage);
  }
}

export default new UnsplashRouter().router;
