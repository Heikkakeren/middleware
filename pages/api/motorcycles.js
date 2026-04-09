// pages/api/motorcycles.js
// GET motorcycles (public, read-only) dan CRUD untuk admin
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const { method, query } = req;

  try {
    // GET - List atau Detail (PUBLIC - no auth required)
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
      
      // Jika tidak ada ID, ambil semua dengan filter dan pagination
      const {
        brand,
        minPrice,
        maxPrice,
        minYear,
        maxYear,
        search,
        page = 1,
        limit = 12,
      } = query;

      // Build filter
      const where = {};
      
      if (brand) where.brand = { equals: brand, mode: "insensitive" };
      
      if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = parseFloat(minPrice);
        if (maxPrice) where.price.lte = parseFloat(maxPrice);
      }
      
      if (minYear || maxYear) {
        where.year = {};
        if (minYear) where.year.gte = parseInt(minYear);
        if (maxYear) where.year.lte = parseInt(maxYear);
      }
      
      if (search) {
        where.OR = [
          { brand: { contains: search, mode: "insensitive" } },
          { model: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [motorcycles, total] = await Promise.all([
        prisma.motorcycle.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: "desc" },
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
            createdAt: true,
          }
        }),
        prisma.motorcycle.count({ where }),
      ]);
      
      return res.status(200).json({ 
        success: true,
        motorcycles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        }
      });
    }

    // POST - Create (ADMIN only)
    if (method === "POST") {
      // For now, allow POST without auth check (we'll add auth later)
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
      // For now, allow PUT without auth check (we'll add auth later)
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
      // For now, allow DELETE without auth check (we'll add auth later)
      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID motor diperlukan" });
      }

      // Cek apakah ada order
      const motorWithOrders = await prisma.motorcycle.findUnique({
        where: { id },
        include: { _count: { select: { orders: true } } }
      });

      if (motorWithOrders && motorWithOrders._count.orders > 0) {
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