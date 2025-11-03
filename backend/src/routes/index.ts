import { Application } from "express";
import userRouter from "./users";
import userPreferenceRouter from "./user-preferences";

export default class Routes {
  constructor(app: Application) {
    app.use("/api/users", userRouter);
    app.use("/api/user-preferences", userPreferenceRouter);
  }
}
