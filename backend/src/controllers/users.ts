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
// get the users last name from the db
export async function getUserLastName(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    if (!userId || Array.isArray(userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lastName: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ lastName: user.lastName ?? null });
  } catch (error) {
    console.error("getUserLastName error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
//update the users last name in the db
export async function postUserLastName(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    if (!userId || Array.isArray(userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    const { lastName } = req.body ?? {};

    if (lastName === undefined) {
      return res.status(400).json({ error: "lastName is required" });
    }

    const normalizedLastName = lastName === "" ? null : lastName;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { lastName: normalizedLastName },
      select: { id: true, lastName: true },
    });

    return res.json({ user: updated });
  } catch (error: any) {
    console.error("postUserLastName error:", error);

    if (error?.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(500).json({ error: "Internal server error" });
  }
}

//get the users phone number from the db and return it in the response, if the user doesn't have a phone number return null, if the user doesn't exist return 404
export async function getUserPhoneNumber(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    if (!userId || Array.isArray(userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { phoneNumber: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ phoneNumber: user.phoneNumber ?? null });
  } catch (error) {
    console.error("getUserPhoneNumber error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
//update the users phone number in the db
export async function postUserPhoneNumber(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    if (!userId || Array.isArray(userId)) {
      return res.status(400).json({ error: "Invalid userId" });
    }

    const { phoneNumber } = req.body ?? {};

    if (phoneNumber === undefined) {
      return res.status(400).json({ error: "phoneNumber is required" });
    }

    const normalizedPhone = phoneNumber === "" ? null : phoneNumber;

    // Validate format if not null
    if (normalizedPhone !== null) {
      const phoneRegex = /^(\+?\d{1,3}-)?\d{3}-\d{3}-\d{4}$/;
      if (!phoneRegex.test(normalizedPhone)) {
        return res.status(400).json({
          error:
            "Phone number must be in format 777-777-7777 or +1-777-777-7777",
        });
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { phoneNumber: normalizedPhone },
      select: { id: true, phoneNumber: true },
    });

    return res.json({ user: updated });
  } catch (error: any) {
    console.error("postUserPhoneNumber error:", error);

    if (error?.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(500).json({ error: "Internal server error" });
  }
}
