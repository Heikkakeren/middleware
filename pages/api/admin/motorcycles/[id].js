import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

// Helper function untuk handle base64 image
async function handleBase64Image(base64String) {
  try {
    if (!base64String || !base64String.startsWith('data:image')) {
      return base64String; // Return as-is jika bukan base64
    }

    // Extract data dari base64 string
    const matches = base64String.match(/^data:image\/([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid base64 image format');
    }

    const imageType = matches[1];
    const imageData = matches[2];
    const buffer = Buffer.from(imageData, 'base64');

    // Validasi size (max 2MB)
    if (buffer.length > 2 * 1024 * 1024) {
      throw new Error('Image size too large. Maximum 2MB');
    }

    // Buat folder uploads jika belum ada
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate filename unik
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const filename = `motorcycle_${timestamp}_${random}.${imageType === 'jpeg' ? 'jpg' : imageType}`;
    const filepath = path.join(uploadDir, filename);

    // Save file
    fs.writeFileSync(filepath, buffer);

    // Return URL yang bisa diakses
    return `/uploads/${filename}`;
  } catch (error) {
    console.error('Error processing base64 image:', error);
    throw error;
  }
}

// Helper function untuk delete image file
async function deleteImageFile(imageUrl) {
  try {
    if (!imageUrl || !imageUrl.startsWith('/uploads/')) {
      return;
    }

    const filename = path.basename(imageUrl);
    const filepath = path.join(process.cwd(), 'public', 'uploads', filename);

    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      console.log(`Deleted image file: ${filename}`);
    }
  } catch (error) {
    console.error('Error deleting image file:', error);
  }
}

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  // Hanya ADMIN
  if (!session || session.user.role !== "ADMIN") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: "ID is required" });
    }

    // GET SINGLE MOTORCYCLE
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

    // UPDATE MOTORCYCLE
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

      let imageUrl = image;
      let shouldDeleteOldImage = false;

      // Handle base64 image upload jika ada image baru
      if (image && image.startsWith('data:image')) {
        try {
          imageUrl = await handleBase64Image(image);
          shouldDeleteOldImage = true;
        } catch (error) {
          return res.status(400).json({ 
            error: `Image upload failed: ${error.message}` 
          });
        }
      } else if (!image && currentMotorcycle.image) {
        // Jika image dikosongkan, hapus file lama
        shouldDeleteOldImage = true;
        imageUrl = null;
      }

      // Update motorcycle
      const updateData = {
        brand: brand?.trim(),
        model: model?.trim(),
        year: year ? parseInt(year) : undefined,
        engineCC: engineCC ? parseInt(engineCC) : undefined,
        price: price ? parseFloat(price) : undefined,
        description: description?.trim(),
        image: imageUrl,
        stock: stock ? parseInt(stock) : undefined,
      };

      // Remove undefined fields
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const motorcycle = await prisma.motorcycle.update({
        where: { id },
        data: updateData,
      });

      // Delete old image file jika perlu
      if (shouldDeleteOldImage && currentMotorcycle.image) {
        await deleteImageFile(currentMotorcycle.image);
      }

      return res.status(200).json({
        message: "Motorcycle updated successfully",
        motorcycle,
      });
    }

    // DELETE MOTORCYCLE
    if (req.method === "DELETE") {
      // Get motorcycle data untuk menghapus image file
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

      // Delete image file jika ada
      if (motorcycle.image) {
        await deleteImageFile(motorcycle.image);
      }

      return res.status(200).json({ 
        message: "Motorcycle deleted successfully" 
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Motorcycles API Error:", error);
    
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Motorcycle not found" });
    }
    
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Motorcycle with this brand/model/year already exists" });
    }
    
    return res.status(500).json({ 
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  } finally {
    await prisma.$disconnect();
  }
}
