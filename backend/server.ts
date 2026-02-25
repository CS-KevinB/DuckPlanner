/**
 * server.ts - main server file for express
 */
import "dotenv/config";
import express, { Application } from "express";
import Server from "./src/index.js";

const app: Application = express();
const server: Server = new Server(app);
const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;

let exports = null;
// If running on Vercel (serverless), export the app as the handler instead of
// calling app.listen(). For local development we still listen on a port.
try {
  if (process.env.VERCEL) {
    exports = (req: any, res: any) => app(req, res);
  } else {
    exports = app
      .listen(PORT, "localhost", function () {
        console.log(`Server is running on port ${PORT}.`);
      })
      .on("error", (err: any) => {
        if (err.code === "EADDRINUSE") {
          console.log("Error: address already in use");
        } else {
          console.log(err);
        }
      });
  }
} catch (e) {
  console.log(e);
}

export default exports;
