/**
 * index.js provides all the better auth routes connecting everthing
 * together to our app
 */
import express from "express";
import cors from "cors";
import Routes from "./routes/index.js";
import helmet from "helmet";
import path from "path";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export default class Server {
  constructor(app) {
    this.config(app);
    new Routes(app);
  }
  config(app) {
    const corsOptions = {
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
