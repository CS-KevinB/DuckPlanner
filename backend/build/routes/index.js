/**
 * index.js contains backend routes to help with navigation
 */
import tripRouter from "./trips.js";
import userRouter from "./users.js";
import userPreferenceRouter from "./user-preferences.js";
export default class Routes {
  constructor(app) {
    app.use("/api/users", userRouter);
    app.use("/api/user-preferences", userPreferenceRouter);
    app.use("/api/trips", tripRouter);
  }
}
