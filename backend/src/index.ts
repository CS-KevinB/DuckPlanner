/**
 * index.ts - main server file for routes, better-auth, and express
 */
import express, { Application } from "express";
import cors, { CorsOptions } from "cors";
import Routes from "./routes/index.js";
import helmet from "helmet";
import path from "path";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { fileURLToPath } from "url";
import activitiesRouter from "./routes/activity.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class Server {
  constructor(app: Application) {
    this.config(app);
    new Routes(app);
  }

  private config(app: Application): void {
    const corsOptions: CorsOptions = {
      origin: "http://localhost:3000",
    };

    app.use(express.static(path.join(__dirname, "../frontend/dist")));

    app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "https://cdn.example.com"],
            imgSrc: ["'self'", "data:", "https://images.example.com"],
          },
        },
      }),
    );
    app.use(express.static(path.join(__dirname, "../../frontend/dist")));
    app.use(cors(corsOptions));
    app.all("/api/auth/{*any}", toNodeHandler(auth));
    app.use(express.json());
    app.use("/api", activitiesRouter);
    app.use(express.urlencoded({ extended: true }));
    app.use((req, res, next) => {
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'none'; connect-src 'self';",
      );
      next();
    });
  }
}
