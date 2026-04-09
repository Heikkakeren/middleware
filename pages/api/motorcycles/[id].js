import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: "ID is required" });
    }

    // GET SINGLE MOTORCYCLE (PUBLIC - no auth required)
    if (req.method === "GET") {
      const motorcycle = await prisma.motorcycle.findUnique({
        where: { id },
        include: {
          orders: {
            select: {
              id: true,
              quantity: true,
              totalPrice: true,
              status: true,
              createdAt: true,
              user: {
                select: {
                  name: true,
                  email: true,
                }
              }
            },
            orderBy: { createdAt: "desc" },
            take: 5
          }
        }
      });

      if (!motorcycle) {
        return res.status(404).json({ error: "Motorcycle not found" });
      }

      return res.status(200).json({ motorcycle });
    }

    // UPDATE MOTORCYCLE (ADMIN ONLY) - skipped auth for now
    if (req.method === "PUT") {
      const { 
        brand, 
        model, 
        year, 
        engineCC, 
        price, 
        description, 
        image, 
        stock 
      } = req.body;

      // Get current motorcycle data
      const currentMotorcycle = await prisma.motorcycle.findUnique({
        where: { id },
        select: { image: true }
      });

      if (!currentMotorcycle) {
        return res.status(404).json({ error: "Motorcycle not found" });
      }

      // Update motorcycle
      const updateData = {};
      if (brand) updateData.brand = brand;
      if (model) updateData.model = model;
      if (year) updateData.year = parseInt(year);
      if (engineCC) updateData.engineCC = parseInt(engineCC);
      if (price) updateData.price = parseFloat(price);
      if (description !== undefined) updateData.description = description;
      if (image !== undefined) updateData.image = image;
      if (stock !== undefined) updateData.stock = parseInt(stock);

      const motorcycle = await prisma.motorcycle.update({
        where: { id },
        data: updateData,
      });

      return res.status(200).json({
        message: "Motorcycle updated successfully",
        motorcycle,
      });
    }

    // DELETE MOTORCYCLE (ADMIN ONLY) - skipped auth for now
    if (req.method === "DELETE") {
      // Get motorcycle data
      const motorcycle = await prisma.motorcycle.findUnique({
        where: { id },
        select: { image: true }
      });

      if (!motorcycle) {
        return res.status(404).json({ error: "Motorcycle not found" });
      }

      // Cek apakah motorcycle punya order
      const motorcycleOrders = await prisma.order.count({
        where: { motorcycleId: id }
      });

      if (motorcycleOrders > 0) {
        return res.status(400).json({ 
          error: "Cannot delete motorcycle with existing orders" 
        });
      }

      // Delete motorcycle
      await prisma.motorcycle.delete({
        where: { id }
      });

      return res.status(200).json({ 
        message: "Motorcycle deleted successfully" 
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Motorcycles API Error:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    await prisma.$disconnect();
  }
}
