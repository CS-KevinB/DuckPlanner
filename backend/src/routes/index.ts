import { Application } from "express";
import userRouter from "./users";

export default class Routes {
  constructor(app: Application) {
    app.use("/api/users", userRouter);
  }
}