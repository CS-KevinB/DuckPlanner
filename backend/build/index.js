"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const routes_1 = __importDefault(require("./routes"));
const helmet_1 = __importDefault(require("helmet"));
const path_1 = __importDefault(require("path"));
const node_1 = require("better-auth/node");
const auth_1 = require("./lib/auth");
class Server {
  constructor(app) {
    this.config(app);
    new routes_1.default(app);
  }
  config(app) {
    const corsOptions = {
      origin: "http://localhost:3000",
    };
    app.use(
      express_1.default.static(
        path_1.default.join(__dirname, "../frontend/dist"),
      ),
    );
    app.use(
      (0, helmet_1.default)({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "https://cdn.example.com"],
            imgSrc: ["'self'", "data:", "https://images.example.com"],
          },
        },
      }),
    );
    app.use(
      express_1.default.static(
        path_1.default.join(__dirname, "../../frontend/dist"),
      ),
    );
    app.use((0, cors_1.default)(corsOptions));
    app.use(express_1.default.json());
    app.use(express_1.default.urlencoded({ extended: true }));
    app.use((req, res, next) => {
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'none'; connect-src 'self';",
      );
      next();
    });
    // Better Auth catch-all route
    app.all("/api/auth/*", (0, node_1.toNodeHandler)(auth_1.auth));
  }
}
exports.default = Server;
