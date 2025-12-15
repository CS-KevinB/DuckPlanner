/**
 * server.js - main server file for express
 */
"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const index_1 = __importDefault(require("./src/index"));
const app = (0, express_1.default)();
const server = new index_1.default(app);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
// If running on Vercel (serverless), export the app as the handler instead of
// calling app.listen(). For local development we still listen on a port.
if (process.env.VERCEL) {
  module.exports = (req, res) => app(req, res);
} else {
  app
    .listen(PORT, "localhost", function () {
      console.log(`Server is running on port ${PORT}.`);
    })
    .on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.log("Error: address already in use");
      } else {
        console.log(err);
      }
    });
}
