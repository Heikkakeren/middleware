// pages/api/orders.js
// CRUD lengkap untuk Orders dalam 1 file
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireAdmin } from "@/lib/auth";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const { method, query } = req;

  // Semua endpoint orders butuh login
  const authCheck = await requireAuth(req, res);
  if (authCheck.error) {
    return res.status(authCheck.status).json({ error: authCheck.message });
  }

  const { session } = authCheck;
  const isAdmin = session.user.role === "ADMIN";

  try {
    // GET - List atau Detail
    if (method === "GET") {
      // Jika ada ID, ambil detail
      if (query.id) {
        const order = await prisma.order.findUnique({
          where: { id: query.id },
          include: {
            user: { select: { id: true, name: true, email: true, phoneNumber: true } },
            motorcycle: true
          }
        });
        
        if (!order) {
          return res.status(404).json({ error: "Order tidak ditemukan" });
        }

        // User hanya bisa lihat order sendiri
        if (!isAdmin && order.userId !== session.user.id) {
          return res.status(403).json({ error: "Hanya bisa lihat order sendiri" });
        }
        
        return res.status(200).json({ success: true, data: order });
      }
      
      // Jika tidak ada ID, ambil semua
      const { status } = query;
      const where = {};
      
      // User hanya bisa lihat order sendiri
      if (!isAdmin) {
        where.userId = session.user.id;
      }
      
      if (status) where.status = status;
      
      const orders = await prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          motorcycle: true
        },
        orderBy: { createdAt: "desc" }
      });
      
      return res.status(200).json({ success: true, data: orders });
    }

    // POST - Create Order
    if (method === "POST") {
      const { motorcycleId, quantity } = req.body;

      if (!motorcycleId || !quantity) {
        return res.status(400).json({ error: "motorcycleId dan quantity wajib diisi" });
      }

      if (quantity < 1) {
        return res.status(400).json({ error: "Quantity minimal 1" });
      }

      // Cek motor dan stock
      const motor = await prisma.motorcycle.findUnique({
        where: { id: motorcycleId }
      });

      if (!motor) {
        return res.status(404).json({ error: "Motor tidak ditemukan" });
      }

      if (motor.stock < quantity) {
        return res.status(400).json({ 
          error: `Stock tidak cukup. Tersedia: ${motor.stock}` 
        });
      }

      // Hitung total harga
      const totalPrice = motor.price * quantity;

      // Buat order dan kurangi stock (dalam transaction)
      const order = await prisma.$transaction(async (tx) => {
        const newOrder = await tx.order.create({
          data: {
            userId: session.user.id,
            motorcycleId,
            quantity: parseInt(quantity),
            totalPrice,
            status: "PENDING"
          },
          include: {
            motorcycle: true,
            user: { select: { id: true, name: true, email: true } }
          }
        });

        await tx.motorcycle.update({
          where: { id: motorcycleId },
          data: { stock: { decrement: parseInt(quantity) } }
        });

        return newOrder;
      });

      return res.status(201).json({ success: true, data: order });
    }

    // PUT - Update Order
    if (method === "PUT") {
      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID order diperlukan" });
      }

      const order = await prisma.order.findUnique({
        where: { id },
        include: { motorcycle: true }
      });

      if (!order) {
        return res.status(404).json({ error: "Order tidak ditemukan" });
      }

      // User hanya bisa update order sendiri
      if (!isAdmin && order.userId !== session.user.id) {
        return res.status(403).json({ error: "Hanya bisa update order sendiri" });
      }

      const { status, quantity } = req.body;

      // USER hanya bisa cancel order PENDING
      if (!isAdmin) {
        if (order.status !== "PENDING") {
          return res.status(400).json({ error: "Hanya bisa cancel order yang PENDING" });
        }
        if (status !== "CANCELLED") {
          return res.status(403).json({ error: "User hanya bisa cancel order" });
        }
      }

      const updateData = {};

      // Update status
      if (status) {
        const validStatuses = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({ error: "Status tidak valid" });
        }
        updateData.status = status;

        // Kembalikan stock jika dibatalkan
        if (status === "CANCELLED" && order.status !== "CANCELLED") {
          await prisma.motorcycle.update({
            where: { id: order.motorcycleId },
            data: { stock: { increment: order.quantity } }
          });
        }
      }

      // Update quantity (ADMIN only)
      if (quantity && isAdmin) {
        const quantityDiff = parseInt(quantity) - order.quantity;
        
        if (quantityDiff > 0 && order.motorcycle.stock < quantityDiff) {
          return res.status(400).json({ 
            error: `Stock tidak cukup. Tersedia: ${order.motorcycle.stock}` 
          });
        }

        updateData.quantity = parseInt(quantity);
        updateData.totalPrice = order.motorcycle.price * parseInt(quantity);

        await prisma.motorcycle.update({
          where: { id: order.motorcycleId },
          data: { stock: { increment: -quantityDiff } }
        });
      }

      const updatedOrder = await prisma.order.update({
        where: { id },
        data: updateData,
        include: {
          user: { select: { id: true, name: true, email: true } },
          motorcycle: true
        }
      });

      return res.status(200).json({ success: true, data: updatedOrder });
    }

    // DELETE - Hapus (ADMIN only)
    if (method === "DELETE") {
      const adminCheck = await requireAdmin(req, res);
      if (adminCheck.error) {
        return res.status(adminCheck.status).json({ error: adminCheck.message });
      }

      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID order diperlukan" });
      }

      const order = await prisma.order.findUnique({
        where: { id }
      });

      if (!order) {
        return res.status(404).json({ error: "Order tidak ditemukan" });
      }

      // Kembalikan stock jika belum cancelled
      await prisma.$transaction(async (tx) => {
        if (order.status !== "CANCELLED") {
          await tx.motorcycle.update({
            where: { id: order.motorcycleId },
            data: { stock: { increment: order.quantity } }
          });
        }

        await tx.order.delete({ where: { id } });
      });

      return res.status(200).json({ success: true, message: "Order berhasil dihapus" });
    }

    // Method tidak dikenali
    return res.status(405).json({ error: "Method tidak diizinkan" });

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: error.message });
  }
}