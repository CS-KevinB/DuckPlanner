import { Application } from "express";

import tripRouter from "./trips.js";
import userRouter from "./users.js";
import userPreferenceRouter from "./user-preferences.js";

export default class Routes {
  constructor(app: Application) {
    app.use("/api/users", userRouter);
    app.use("/api/user-preferences", userPreferenceRouter);
    app.use("/api/trips", tripRouter);
  }
}
