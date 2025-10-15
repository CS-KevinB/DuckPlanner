import { Router } from 'express';
import { getUsers, createUser, deleteUser } from '../controllers/users';

class UserRouter {
  router = Router();

  constructor() {
    this.intializeRoutes();
  }

  intializeRoutes() {
    this.router.get("/", getUsers);
    this.router.post("/", createUser);
    this.router.delete("/:userId", deleteUser);
  }

  
}


export default new UserRouter().router;