"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsers = getUsers;
exports.createUser = createUser;
exports.deleteUser = deleteUser;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function getUsers(req, res) {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    }
    catch (error) {
        console.error('getUsers error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
async function createUser(req, res) {
    try {
        const usernameRaw = (req.body && req.body.name) || req.body?.name;
        const username = typeof usernameRaw === 'string' ? usernameRaw.trim() : usernameRaw;
        if (!username || typeof username !== 'string' || username.length === 0) {
            console.error('createUser: missing username in request body', req.body);
            res.status(400).json({ error: 'Username is required' });
        }
        const user = await prisma.user.create({
            data: { name: username },
        });
        res.json(user);
    }
    catch (error) {
        console.error('createUser error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
async function deleteUser(req, res) {
    try {
        const userId = req.params.userId;
        if (!userId) {
            console.error('deleteUser: missing userId in request params', req.params);
            res.status(400).json({ error: 'User ID is required' });
        }
        const user = await prisma.user.delete({
            where: { id: parseInt(userId) },
        });
        res.json(user);
    }
    catch (error) {
        console.error('deleteUser error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
