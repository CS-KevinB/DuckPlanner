/**
 * users.ts - routes for users
 */
import { Router } from "express";
import {
  getUsers,
  postUserImage,
  getUserImage,
  getUserLastName,
  getUserPhoneNumber,
  postUserLastName,
  postUserPhoneNumber,
} from "../controllers/users.js";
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

    // Last name routes
    // GET /api/users/:userId/lastname
    this.router.get("/:userId/lastname", getUserLastName);
    // POST /api/users/:userId/lastname
    this.router.post("/:userId/lastname", postUserLastName);

    // Phone number routes
    // GET /api/users/:userId/phonenumber
    this.router.get("/:userId/phonenumber", getUserPhoneNumber);
    // POST /api/users/:userId/phonenumber
    this.router.post("/:userId/phonenumber", postUserPhoneNumber);

    //this.router.post("/", createUser);
    // this.router.delete("/:userId", deleteUser);
  }
}

export default new UserRouter().router;
