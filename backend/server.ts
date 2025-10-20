import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./src/lib/auth"; // your auth.ts

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;

// Better Auth catch-all route
app.all("/api/auth/*", toNodeHandler(auth));

// JSON middleware for other routes
app.use(express.json());

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
