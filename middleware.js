// middleware.js - FIXED VERSION
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(req) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname } = req.nextUrl;
  
  // List of public paths that don't require authentication
  const publicPaths = [
    "/dashboard/login",
    "/dashboard/register",
    "/api/auth/", // NextAuth API routes
  ];
  
  // Check if current path is public
  const isPublicPath = publicPaths.some(path => 
    pathname.startsWith(path)
  );
  
  // Allow access to public paths
  if (isPublicPath) {
    return NextResponse.next();
  }
  
  // If no token and trying to access protected dashboard
  if (!token && pathname.startsWith("/dashboard")) {
    // Redirect to login instead of showing error
    const loginUrl = new URL("/dashboard/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based access control
  if (token) {
    // Admin trying to access user pages
    if (
      pathname.startsWith("/dashboard/user") &&
      token?.role !== "USER"
    ) {
      return new NextResponse("Forbidden. User only.", {
        status: 403,
      });
    }

    // User trying to access admin pages
    if (
      pathname.startsWith("/dashboard/admin") &&
      token?.role !== "ADMIN"
    ) {
      return new NextResponse("Forbidden. Admin only.", {
        status: 403,
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/auth/:path*"
  ],
};