/**
 * users.ts - routes for users
 */
import { Router } from "express";
import { getUsers, postUserImage, getUserImage } from "../controllers/users.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });
class UserRouter {
  router = Router();

  constructor() {
    this.intializeRoutes();
  }

  intializeRoutes() {
    // GET /api/users
    this.router.get("/", getUsers);
    // POST /api/users/:userId/image
    this.router.post("/:userId/image", upload.single("image"), postUserImage);
    // GET /api/users/:userId/image
    this.router.get("/:userId/image", getUserImage);
    //this.router.post("/", createUser);
    // this.router.delete("/:userId", deleteUser);
  }
}

export default new UserRouter().router;
