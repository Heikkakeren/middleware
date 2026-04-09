import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    if (req.method === "PUT") {
      const { name, phoneNumber, favoriteBrand } = req.body;

      // Update user profile
      const updatedUser = await prisma.user.update({
        where: { id: session.user.id },
        data: {
          name,
          phoneNumber,
          favoriteBrand,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
          favoriteBrand: true,
        }
      });

      return res.status(200).json({
        message: "Profile updated successfully",
        user: updatedUser,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Profile API Error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}