const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seeding...');
  
  // Clear existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.order.deleteMany({});
  await prisma.motorcycle.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash password
  console.log('🔐 Hashing passwords...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  // Create admin
  console.log('👑 Creating admin user...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@motorapp.com',
      name: 'Admin Motor',
      password: adminPassword,
      role: 'ADMIN',
      favoriteBrand: 'Harley Davidson',
      phoneNumber: '081234567890'
    },
  });

  // Create regular user
  console.log('👤 Creating regular user...');
  const user = await prisma.user.create({
    data: {
      email: 'user@motorapp.com',
      name: 'John Rider',
      password: userPassword,
      role: 'USER',
      favoriteBrand: 'Yamaha',
      phoneNumber: '081298765432'
    },
  });

  // Create sample motorcycles
  console.log('🏍️ Creating motorcycles...');
  const motorcycles = [
    {
      brand: 'Harley Davidson',
      model: 'Street Glide',
      year: 2023,
      engineCC: 1868,
      price: 350000000,
      description: 'Touring motorcycle dengan kenyamanan maksimal',
      image: '/images/harley-street-glide.jpg',
      stock: 5
    },
    {
      brand: 'Yamaha',
      model: 'YZF-R1',
      year: 2024,
      engineCC: 998,
      price: 450000000,
      description: 'Sport bike dengan performa tinggi',
      image: '/images/yamaha-r1.jpg',
      stock: 8
    },
    {
      brand: 'Honda',
      model: 'CBR1000RR-R',
      year: 2024,
      engineCC: 999,
      price: 520000000,
      description: 'Motor sport flagship dari Honda',
      image: '/images/honda-cbr.jpg',
      stock: 3
    },
    {
      brand: 'Ducati',
      model: 'Panigale V4',
      year: 2023,
      engineCC: 1103,
      price: 750000000,
      description: 'Motor sport Italia dengan desain agresif',
      image: '/images/ducati-panigale.jpg',
      stock: 2
    }
  ];

  for (const motorcycle of motorcycles) {
    await prisma.motorcycle.create({
      data: motorcycle
    });
  }

  console.log('✅ Seeding completed!');
  console.log('📊 Created:');
  console.log(`   👑 Admin: ${admin.email} (password: admin123)`);
  console.log(`   👤 User: ${user.email} (password: user123)`);
  console.log(`   🏍️ ${motorcycles.length} motorcycles`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });