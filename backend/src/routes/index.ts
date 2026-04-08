/**
 * index.ts - routes for the backend
 */
import { Application } from "express";
import tripRouter from "./trips.js";
import userRouter from "./users.js";
import userPreferenceRouter from "./user-preferences.js";
import flightRouter from "./flight.js";
import activityRouter from "./activity.js";
import hotelRouter from "./hotel.js";
import rentalCarRouter from "./rentalCar.js";
import aiPlanRouter from "./aiPlan.js";
import rideshareRouter from "./rideshare.js";
import unsplashRouter from "./unsplash.js";

export default class Routes {
  constructor(app: Application) {
    app.use("/api/users", userRouter);
    app.use("/api/user-preferences", userPreferenceRouter);
    app.use("/api/trips", tripRouter);
    app.use("/api/flights", flightRouter);
    app.use("/api/activities", activityRouter);
    app.use("/api/hotels", hotelRouter);
    app.use("/api/rentalCars", rentalCarRouter);
    app.use("/api/aiPlan", aiPlanRouter);
    app.use("/api/rideshare", rideshareRouter);
    app.use("/api/unsplash", unsplashRouter);
  }
}
