import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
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
    // GET ALL MOTORCYCLES with filters
    if (req.method === "GET") {
      const {
        brand,
        minPrice,
        maxPrice,
        minYear,
        maxYear,
        search,
        page = 1,
        limit = 10,
      } = req.query;

      // Build filter
      const whereClause = {};
      
      if (brand) whereClause.brand = { equals: brand, mode: "insensitive" };
      
      if (minPrice || maxPrice) {
        whereClause.price = {};
        if (minPrice) whereClause.price.gte = parseFloat(minPrice);
        if (maxPrice) whereClause.price.lte = parseFloat(maxPrice);
      }
      
      if (minYear || maxYear) {
        whereClause.year = {};
        if (minYear) whereClause.year.gte = parseInt(minYear);
        if (maxYear) whereClause.year.lte = parseInt(maxYear);
      }
      
      if (search) {
        whereClause.OR = [
          { brand: { contains: search, mode: "insensitive" } },
          { model: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [motorcycles, total] = await Promise.all([
        prisma.motorcycle.findMany({
          where: whereClause,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: "desc" },
        }),
        prisma.motorcycle.count({ where: whereClause }),
      ]);

      return res.status(200).json({ 
        motorcycles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        }
      });
    }

    // CREATE MOTORCYCLE
    if (req.method === "POST") {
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

      // Validasi required fields
      if (!brand || !model || !year || !engineCC || !price) {
        return res.status(400).json({ 
          error: "Brand, model, year, engineCC, and price are required" 
        });
      }

      let imageUrl = image;

      // Handle base64 image upload
      if (image && image.startsWith('data:image')) {
        try {
          imageUrl = await handleBase64Image(image);
        } catch (error) {
          return res.status(400).json({ 
            error: `Image upload failed: ${error.message}` 
          });
        }
      }

      const motorcycle = await prisma.motorcycle.create({
        data: {
          brand: brand.trim(),
          model: model.trim(),
          year: parseInt(year),
          engineCC: parseInt(engineCC),
          price: parseFloat(price),
          description: description?.trim(),
          image: imageUrl,
          stock: stock ? parseInt(stock) : 0,
        },
      });

      return res.status(201).json({
        message: "Motorcycle created successfully",
        motorcycle,
      });
    }

    // DELETE MOTORCYCLE - TAMBAHKAN INI
    if (req.method === "DELETE") {
      const { id } = req.query;

      // Validasi ID
      if (!id) {
        return res.status(400).json({ 
          error: "Motorcycle ID is required" 
        });
      }

      // Cari motorcycle dulu untuk dapatkan image URL
      const existingMotorcycle = await prisma.motorcycle.findUnique({
        where: { id: id },
      });

      if (!existingMotorcycle) {
        return res.status(404).json({ 
          error: "Motorcycle not found" 
        });
      }

      // Hapus image file jika ada
      if (existingMotorcycle.image && existingMotorcycle.image.startsWith('/uploads/')) {
        await deleteImageFile(existingMotorcycle.image);
      }

      // Hapus dari database
      await prisma.motorcycle.delete({
        where: { id: id },
      });

      return res.status(200).json({
        message: "Motorcycle deleted successfully",
      });
    }

    // Jika method tidak didukung
    return res.status(405).json({ 
      error: "Method not allowed",
      allowedMethods: ["GET", "POST", "DELETE"] 
    });
    
  } catch (error) {
    console.error("Motorcycles API Error:", error);
    
    // Handle Prisma errors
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