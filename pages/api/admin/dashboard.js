import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  // Hanya ADMIN yang bisa akses
  if (!session || session.user.role !== "ADMIN") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    if (req.method === "GET") {
      // Get statistics - menggunakan Promise.all untuk parallel requests
      const [totalUsers, totalMotorcycles, totalOrders, revenueResult, recentOrders, recentUsers] = await Promise.all([
        prisma.user.count(),
        prisma.motorcycle.count(),
        prisma.order.count(),
        prisma.order.aggregate({
          _sum: { totalPrice: true },
          where: { 
            status: "COMPLETED",
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) // Bulan ini
            }
          }
        }),
        prisma.order.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            user: { 
              select: { 
                name: true, 
                email: true 
              } 
            },
            motorcycle: { 
              select: { 
                brand: true, 
                model: true 
              } 
            }
          }
        }),
        prisma.user.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          select: { 
            name: true, 
            email: true, 
            createdAt: true 
          }
        })
      ]);

      // Format recent activities
      const recentActivities = [
        ...recentOrders.map(order => ({
          type: "order",
          title: `New Order #${order.id.substring(0, 8)}`,
          description: `${order.user.name || order.user.email} ordered ${order.quantity}x ${order.motorcycle.brand} ${order.motorcycle.model}`,
          time: formatTimeAgo(order.createdAt)
        })),
        ...recentUsers.map(user => ({
          type: "user",
          title: "New User Registered",
          description: user.name || user.email,
          time: formatTimeAgo(user.createdAt)
        }))
      ]
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 5);

      return res.status(200).json({
        stats: {
          totalUsers,
          totalMotorcycles,
          totalOrders,
          totalRevenue: revenueResult._sum.totalPrice || 0,
        },
        recentActivities,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// Helper function to format time ago
function formatTimeAgo(date) {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
}