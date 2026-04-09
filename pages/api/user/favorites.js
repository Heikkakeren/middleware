import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session || session.user.role !== "USER") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const userId = session.user.id;

    // GET user favorites
    if (req.method === "GET") {
      const favorites = await prisma.favorite.findMany({
        where: { userId },
        include: {
          motorcycle: {
            select: {
              id: true,
              brand: true,
              model: true,
              year: true,
              engineCC: true,
              price: true,
              description: true,
              image: true,
              stock: true,
            }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      return res.status(200).json({ 
        success: true,
        favorites 
      });
    }

    // POST/DELETE favorite toggle
    if (req.method === "POST") {
      const { motorcycleId } = req.body;

      if (!motorcycleId) {
        return res.status(400).json({ error: "Motorcycle ID is required" });
      }

      // Check if motorcycle exists
      const motorcycle = await prisma.motorcycle.findUnique({
        where: { id: motorcycleId }
      });

      if (!motorcycle) {
        return res.status(404).json({ error: "Motorcycle not found" });
      }

      // Check if already favorited
      const existing = await prisma.favorite.findUnique({
        where: {
          userId_motorcycleId: {
            userId,
            motorcycleId
          }
        }
      });

      if (existing) {
        // Remove from favorites
        await prisma.favorite.delete({
          where: {
            userId_motorcycleId: {
              userId,
              motorcycleId
            }
          }
        });

        return res.status(200).json({ 
          success: true,
          message: "Removed from favorites" 
        });
      } else {
        // Add to favorites
        await prisma.favorite.create({
          data: {
            userId,
            motorcycleId
          }
        });

        return res.status(201).json({ 
          success: true,
          message: "Added to favorites" 
        });
      }
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Favorites API Error:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    await prisma.$disconnect();
  }
}
