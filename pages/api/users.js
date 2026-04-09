// pages/api/users.js
// CRUD lengkap untuk Users dalam 1 file
import { PrismaClient } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  const { method, query } = req;

  // Semua endpoint users butuh ADMIN
  const authCheck = await requireAdmin(req, res);
  if (authCheck.error) {
    return res.status(authCheck.status).json({ error: authCheck.message });
  }

  try {
    // GET - List atau Detail
    if (method === "GET") {
      // Jika ada ID, ambil detail
      if (query.id) {
        const user = await prisma.user.findUnique({
          where: { id: query.id },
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
            orders: { include: { motorcycle: true } }
          }
        });
        
        if (!user) {
          return res.status(404).json({ error: "User tidak ditemukan" });
        }
        
        return res.status(200).json({ success: true, data: user });
      }
      
      // Jika tidak ada ID, ambil semua
      const { role, search } = query;
      const where = {};
      
      if (role) where.role = role;
      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } }
        ];
      }
      
      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          favoriteBrand: true,
          phoneNumber: true,
          profileImage: true,
          createdAt: true,
          _count: { select: { orders: true } }
        },
        orderBy: { createdAt: "desc" }
      });
      
      return res.status(200).json({ success: true, data: users });
    }

    // PUT - Update
    if (method === "PUT") {
      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID user diperlukan" });
      }

      const { name, role, favoriteBrand, phoneNumber, profileImage } = req.body;
      
      // Validasi role jika ada
      if (role && !['USER', 'ADMIN'].includes(role)) {
        return res.status(400).json({ error: "Role harus USER atau ADMIN" });
      }

      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (role !== undefined) updateData.role = role;
      if (favoriteBrand !== undefined) updateData.favoriteBrand = favoriteBrand;
      if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber;
      if (profileImage !== undefined) updateData.profileImage = profileImage;

      const user = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          favoriteBrand: true,
          phoneNumber: true,
          profileImage: true,
          createdAt: true,
          updatedAt: true
        }
      });

      return res.status(200).json({ success: true, data: user });
    }

    // DELETE - Hapus
    if (method === "DELETE") {
      const { id } = query;
      if (!id) {
        return res.status(400).json({ error: "ID user diperlukan" });
      }

      // Tidak bisa hapus diri sendiri
      if (authCheck.session.user.id === id) {
        return res.status(400).json({ error: "Tidak bisa hapus akun sendiri" });
      }

      // Cek apakah user punya order
      const userWithOrders = await prisma.user.findUnique({
        where: { id },
        include: { _count: { select: { orders: true } } }
      });

      if (!userWithOrders) {
        return res.status(404).json({ error: "User tidak ditemukan" });
      }

      if (userWithOrders._count.orders > 0) {
        return res.status(400).json({ 
          error: "Tidak bisa hapus user yang punya order" 
        });
      }

      await prisma.user.delete({ where: { id } });

      return res.status(200).json({ success: true, message: "User berhasil dihapus" });
    }

    // Method tidak dikenali
    return res.status(405).json({ error: "Method tidak diizinkan" });

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ error: error.message });
  }
}