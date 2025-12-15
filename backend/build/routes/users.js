/**
 * users.js contains all the routes for user specific things such as
 * get and post methods for user information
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
    this.router.get("/", getUsers);
    this.router.post("/:userId/image", upload.single("image"), postUserImage);
    this.router.get("/:userId/image", getUserImage);
    //this.router.post("/", createUser);
    // this.router.delete("/:userId", deleteUser);
  }
}
export default new UserRouter().router;
