@echo off
chcp 65001 > nul
color 0A
echo.
echo ╔══════════════════════════════════════════╗
echo ║         MOTORAPP AUTO SETUP              ║
echo ╚══════════════════════════════════════════╝
echo.

cd /d "%~dp0"

echo 📦 Installing dependencies...
npm install
echo ✅ Dependencies installed

echo.
echo ⚙️ Generating Prisma Client...
npx prisma generate
echo ✅ Prisma generated

echo.
echo 🗃️ Creating database...
npx prisma migrate dev --name init
echo ✅ Database created

echo.
echo 🌱 Seeding database...
node seed.js
echo ✅ Database seeded

echo.
echo 🚀 Starting development server...
echo.
echo ========================================
echo        🏍️ MOTORAPP READY! 🏍️
echo ========================================
echo 🌐 Open: http://localhost:3000
echo 👑 Admin: admin@motorapp.com / admin123
echo 👤 User: user@motorapp.com / user123
echo ========================================
echo.

npm run dev