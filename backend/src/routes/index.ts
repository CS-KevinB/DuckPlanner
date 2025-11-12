import { Application } from "express";
import userRouter from "./users";
import userPreferenceRouter from "./user-preferences";
import tripRouter from "./trips";

export default class Routes {
  constructor(app: Application) {
    app.use("/api/users", userRouter);
    app.use("/api/user-preferences", userPreferenceRouter);
    app.use("/api/trips", tripRouter);
  }
}
