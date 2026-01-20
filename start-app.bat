@echo off
cd "C:\Users\HP\authapp"
echo Starting MotorApp...
echo.
echo 1. Installing dependencies...
call npm install
echo.
echo 2. Generating Prisma...
call npx prisma generate
echo.
echo 3. Starting dev server...
echo.
echo 🌐 Open: http://localhost:3000
echo 👤 Demo: admin@motorapp.com / admin123
echo 👤 Demo: user@motorapp.com / user123
echo.
call npm run dev
pause