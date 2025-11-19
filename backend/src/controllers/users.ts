import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { put, head, del, list } from "@vercel/blob";

const prisma = new PrismaClient();

export async function getUsers(req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    console.error("getUsers error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getUserImage(req: Request, res: Response) {
  const { userId } = req.params;
  if (!userId) {
    console.error("getUser: missing userId in request params", req.params);
    res.status(400).json({ error: "User ID is required" });
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (!user.image) {
    return;
  }
  const blob = await head(user.image);
  res.json(blob);
}

export async function postUserImage(req: Request, res: Response) {
  try {
    console.log(req.file);
    if (!req.file) {
      console.error("Missing file in request body");
      res.status(400).json({ error: "Missing file in request body" });
      return;
    }

    // delete existing images from vercel storage if any
    const blobList = await list();
    for (const blob of blobList.blobs) {
      await del(blob.url);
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

// export async function createUser(req: Request, res: Response) {
//     try {
//         const usernameRaw = (req.body && req.body.name) || req.body?.name;

//         const username = typeof usernameRaw === 'string' ? usernameRaw.trim() : usernameRaw;

//         if (!username || typeof username !== 'string' || username.length === 0) {
//             console.error('createUser: missing username in request body', req.body);
//             res.status(400).json({ error: 'Username is required' });
//         }

//         const user = await prisma.user.create({
//             data: { name: username, email: "", password: "" },
//         });

//         res.json(user);
//     } catch (error) {
//         console.error('createUser error:', error);
//         res.status(500).json({ error: 'Internal server error' });
//     }
// }

// export async function deleteUser(req: Request, res: Response) {
//   try {
//     const userId = req.params.userId;
//     if (!userId) {
//       console.error("deleteUser: missing userId in request params", req.params);
//       res.status(400).json({ error: "User ID is required" });
//     }
//     const user = await prisma.user.delete({
//       where: { id: parseInt(userId) },
//     });
//     res.json(user);
//   } catch (error) {
//     console.error("deleteUser error:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// }
