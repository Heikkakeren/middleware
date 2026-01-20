import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password diperlukan");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) {
          throw new Error("User tidak ditemukan");
        }

        const isValidPassword = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValidPassword) {
          throw new Error("Password salah");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          favoriteBrand: user.favoriteBrand
        };
      }
    })
  ],
  
  callbacks: {
    async jwt({ token, user }) {
      // Tambahkan user data ke token JWT
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = user.role;
        token.favoriteBrand = user.favoriteBrand;
      }
      return token;
    },
    
    async session({ session, token }) {
      // Tambahkan token data ke session
      if (token) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.role = token.role;
        session.user.favoriteBrand = token.favoriteBrand;
      }
      return session;
    }
  },
  
  pages: {
    signIn: "/dashboard/login",
    signOut: "/dashboard/login",
    error: "/dashboard/login"
  },
  
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60 // 30 hari
  },
  
  secret: process.env.NEXTAUTH_SECRET,
  
  debug: process.env.NODE_ENV === "development"
};

export default NextAuth(authOptions);