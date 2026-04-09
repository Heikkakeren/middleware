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

    // GET user orders
    if (req.method === "GET") {
      const { status, page = 1, limit = 10 } = req.query;

      const where = { userId };
      if (status) {
        where.status = status;
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where,
          skip,
          take: parseInt(limit),
          include: {
            motorcycle: {
              select: {
                id: true,
                brand: true,
                model: true,
                year: true,
                image: true,
              }
            }
          },
          orderBy: { createdAt: "desc" }
        }),
        prisma.order.count({ where })
      ]);

      return res.status(200).json({
        success: true,
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    }

    // POST create order
    if (req.method === "POST") {
      const { motorcycleId, quantity, totalPrice, paymentMethod = 'GOPAY', comment = '' } = req.body;

      if (!motorcycleId || !quantity || !totalPrice) {
        return res.status(400).json({ 
          error: "Motorcycle ID, quantity, and total price are required" 
        });
      }

      // Validate payment method
      const validPaymentMethods = ['GOPAY', 'DANA', 'OVO', 'SHOPEEPAY', 'BANK_TRANSFER', 'CREDIT_CARD', 'COD'];
      if (!validPaymentMethods.includes(paymentMethod)) {
        return res.status(400).json({ error: 'Invalid payment method' });
      }

      // Check if motorcycle exists
      const motorcycle = await prisma.motorcycle.findUnique({
        where: { id: motorcycleId }
      });

      if (!motorcycle) {
        return res.status(404).json({ error: "Motorcycle not found" });
      }

      // Check stock
      if (motorcycle.stock < quantity) {
        return res.status(400).json({ 
          error: `Only ${motorcycle.stock} units available` 
        });
      }

      // Create order and update stock
      const order = await prisma.order.create({
        data: {
          userId,
          motorcycleId,
          quantity: parseInt(quantity),
          totalPrice: parseFloat(totalPrice),
          status: "PENDING",
          paymentMethod: paymentMethod,
          comment: comment,
        },
        include: {
          motorcycle: true
        }
      });

      // Update motorcycle stock
      await prisma.motorcycle.update({
        where: { id: motorcycleId },
        data: {
          stock: motorcycle.stock - parseInt(quantity)
        }
      });

      return res.status(201).json({
        success: true,
        message: "Order created successfully",
        order,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Orders API Error:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    await prisma.$disconnect();
  }
}