// lib/auth.js - Helper untuk autentikasi di API routes
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

// Get session dari request
export async function getSession(req, res) {
  return await getServerSession(req, res, authOptions);
}

// Check apakah user sudah login
export async function requireAuth(req, res) {
  const session = await getSession(req, res);
  
  if (!session) {
    return { error: true, status: 401, message: "Unauthorized" };
  }
  
  return { error: false, session };
}

// Check apakah user adalah ADMIN
export async function requireAdmin(req, res) {
  const authCheck = await requireAuth(req, res);
  
  if (authCheck.error) return authCheck;
  
  if (authCheck.session.user.role !== "ADMIN") {
    return { error: true, status: 403, message: "Admin only" };
  }
  
  return { error: false, session: authCheck.session };
}