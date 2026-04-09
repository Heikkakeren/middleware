// pages/api/motorcycles.js
// CRUD lengkap untuk Motorcycles dalam 1 file
import { PrismaClient } from "@prisma/client";
import { requireAuth, requireAdmin } from "@/lib/auth";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const { method, query } = req;

  try {
    // GET - List atau Detail
    if (method === "GET") {
      // Jika ada ID, ambil detail
      if (query.id) {
        const motor = await prisma.motorcycle.findUnique({
          where: { id: query.id },
          include: { orders: { include: { user: true } } }
        });
        
        if (!motor) {
          return res.status(404).json({ error: "Motor tidak ditemukan" });
        }
        
        return res.status(200).json({ success: true, data: motor });
      }
      
      // Jika tidak ada ID, ambil semua (bisa pakai filter)
      const { brand, search } = query;
      const where = {};
      
      if (brand) where.brand = brand;
      if (search) {
        where.OR = [
          { brand: { contains: search, mode: 'insensitive' } },
          { model: { contains: search, mode: 'insensitive' } }
        ];
      }
      
      const motorcycles = await prisma.motorcycle.findMany({
        where,
        orderBy: { createdAt: "desc" }
      });
      
      return res.status(200).json({ success: true, data: motorcycles });
    }

    // POST - Create (ADMIN only)
    if (method === "POST") {
      const authCheck = await requireAdmin(req, res);
      if (authCheck.error) {
        return res.status(authCheck.status).json({ error: authCheck.message });
      }

      const { brand, model, year, engineCC, price, description, image, stock } = req.body;

      if (!brand || !model || !year || !engineCC || !price) {
        return res.status(400).json({ error: "Brand, model, year, engineCC, dan price wajib diisi" });
      }

      const motor = await prisma.motorcycle.create({
        data: {
          brand,
          model,
          year: parseInt(year),
          engineCC: parseInt(engineCC),
          price: parseFloat(price),
          description: description || null,
          image: image || null,
          stock: stock ? parseInt(stock) : 0
        }
      });

      return res.status(201).json({ success: true, data: motor });
    }

    // PUT - Update (ADMIN only)
    if (method === "PUT") {
      const authCheck = await requireAdmin(req, res);
      if (authCheck.error) {
        return res.status(authCheck.status).json({ error: authCheck.message });
      }

      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID motor diperlukan" });
      }

      const updateData = {};
      const { brand, model, year, engineCC, price, description, image, stock } = req.body;
      
      if (brand) updateData.brand = brand;
      if (model) updateData.model = model;
      if (year) updateData.year = parseInt(year);
      if (engineCC) updateData.engineCC = parseInt(engineCC);
      if (price) updateData.price = parseFloat(price);
      if (description !== undefined) updateData.description = description;
      if (image !== undefined) updateData.image = image;
      if (stock !== undefined) updateData.stock = parseInt(stock);

      const motor = await prisma.motorcycle.update({
        where: { id },
        data: updateData
      });

      return res.status(200).json({ success: true, data: motor });
    }

    // DELETE - Hapus (ADMIN only)
    if (method === "DELETE") {
      const authCheck = await requireAdmin(req, res);
      if (authCheck.error) {
        return res.status(authCheck.status).json({ error: authCheck.message });
      }

      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID motor diperlukan" });
      }

      // Cek apakah ada order
      const motorWithOrders = await prisma.motorcycle.findUnique({
        where: { id },
        include: { _count: { select: { orders: true } } }
      });

      if (motorWithOrders._count.orders > 0) {
        return res.status(400).json({ 
          error: "Tidak bisa hapus motor yang sudah punya order" 
        });
      }

      await prisma.motorcycle.delete({ where: { id } });

      return res.status(200).json({ success: true, message: "Motor berhasil dihapus" });
    }

    // Method tidak dikenali
    return res.status(405).json({ error: "Method tidak diizinkan" });

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: error.message });
  }
}