import express from "express";

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;

// JSON middleware for other routes
app.use(express.json());

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
