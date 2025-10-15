"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const users_1 = require("../controllers/users");
class UserRouter {
    router = (0, express_1.Router)();
    constructor() {
        this.intializeRoutes();
    }
    intializeRoutes() {
        this.router.get("/", users_1.getUsers);
        this.router.post("/", users_1.createUser);
        this.router.delete("/:userId", users_1.deleteUser);
    }
}
exports.default = new UserRouter().router;
