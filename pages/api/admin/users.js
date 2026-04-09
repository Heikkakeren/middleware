import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  // Hanya ADMIN
  if (!session || session.user.role !== "ADMIN") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { id } = req.query;

    // GET SINGLE USER
    if (req.method === "GET" && id) {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          favoriteBrand: true,
          phoneNumber: true,
          profileImage: true,
          createdAt: true,
          updatedAt: true,
          orders: {
            select: {
              id: true,
              totalPrice: true,
              status: true,
              createdAt: true,
              motorcycle: {
                select: { brand: true, model: true }
              }
            }
          }
        }
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.status(200).json(user);
    }

    // UPDATE USER
    if (req.method === "PUT" && id) {
      const { name, role, phoneNumber, favoriteBrand } = req.body;

      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          name,
          role,
          phoneNumber,
          favoriteBrand,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phoneNumber: true,
          updatedAt: true,
        }
      });

      return res.status(200).json({
        message: "User updated successfully",
        user: updatedUser,
      });
    }

    // DELETE USER
    if (req.method === "DELETE" && id) {
      // Cek apakah user punya order
      const userOrders = await prisma.order.count({
        where: { userId: id }
      });

      if (userOrders > 0) {
        return res.status(400).json({ 
          error: "Cannot delete user with existing orders" 
        });
      }

      await prisma.user.delete({
        where: { id }
      });

      return res.status(200).json({ 
        message: "User deleted successfully" 
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Admin Users API Error:", error);
    
    if (error.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    
    return res.status(500).json({ error: "Internal server error" });
  }
}