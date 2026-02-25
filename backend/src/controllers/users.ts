/**
 * users.ts - CRUD operations for users
 */
import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { put, head, del } from "@vercel/blob";

const prisma = new PrismaClient();

// get all users
export async function getUsers(req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    console.error("getUsers error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Gets the user image from the blob storage
async function handleGetUserImage(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return;
  }

  if (!user.image) {
    return;
  }

  const blob = await head(user.image);

  return blob;
}

// get user profile image
export async function getUserImage(req: Request, res: Response) {
  const { userId } = req.params;
  if (!userId) {
    console.error("getUser: missing userId in request params", req.params);
    res.status(400).json({ error: "User ID is required" });
    return;
  }
  if (Array.isArray(userId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  const blob = await handleGetUserImage(userId);
  res.json(blob);
}

// post/update user profile image
export async function postUserImage(req: Request, res: Response) {
  try {
    if (!req.file) {
      console.error("Missing file in request body");
      res.status(400).json({ error: "Missing file in request body" });
      return;
    }
    if (Array.isArray(req.params.userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    // delete existing images from vercel storage if any
    const oldUserImage = await handleGetUserImage(req.params.userId);
    if (oldUserImage) {
      await del(oldUserImage.url);
    }

    // add blob to vercel blob storage
    const blob = await put(
      `articles/${req.params.userId}/${req.file.originalname}`,
      req.file.buffer,
      {
        access: "public",
      },
    );

    // update user.image in db with blob url
    const image = await prisma.user.update({
      data: { image: blob.url },
      where: { id: req.params.userId },
    });

    return res.json(image);
  } catch (error) {
    console.error("postUserImage error:", error);
    throw new Error(`Failed to upload image: ${error}`);
  }
}
