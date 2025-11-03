"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
const users_1 = __importDefault(require("./users"));
const user_preferences_1 = __importDefault(require("./user-preferences"));
class Routes {
  constructor(app) {
    app.use("/api/users", users_1.default);
    app.use("/api/user-preferences", user_preferences_1.default);
  }
}
exports.default = Routes;
