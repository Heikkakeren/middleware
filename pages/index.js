import Link from 'next/link';
import { FaMotorcycle, FaUser, FaLock, FaShieldAlt } from 'react-icons/fa';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Navigation */}
      <nav className="bg-black/80 backdrop-blur-lg border-b border-gray-800 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <FaMotorcycle className="text-3xl text-red-500 animate-pulse" />
              <span className="text-2xl font-bold tracking-tight">
                Motor<span className="text-red-500">App</span>
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/dashboard/login" 
                className="px-4 py-2 rounded-lg hover:text-red-400 transition-colors"
              >
                Login
              </Link>
              <Link 
                href="/dashboard/register" 
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-6 py-2 rounded-lg font-semibold transition-all transform hover:scale-105"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              Ultimate Motorcycle
            </span>
            <br />
            <span>Marketplace Platform</span>
          </h1>
          
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            A complete multi-user authentication system with separate dashboards 
            for administrators and regular users. Built with Next.js, PostgreSQL, 
            and Prisma ORM.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            <div className="bg-gray-800/40 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-red-700 rounded-xl mb-6">
                <FaUser className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold mb-3">Multi-Role System</h3>
              <p className="text-gray-400">
                Separate dashboards for Admin and User with role-based permissions
              </p>
            </div>

            <div className="bg-gray-800/40 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl mb-6">
                <FaLock className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure Authentication</h3>
              <p className="text-gray-400">
                Protected routes with middleware and NextAuth.js
              </p>
            </div>

            <div className="bg-gray-800/40 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-600 to-pink-600 rounded-xl mb-6">
                <FaShieldAlt className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold mb-3">Modern Stack</h3>
              <p className="text-gray-400">
                Next.js, PostgreSQL, Prisma, Tailwind CSS
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
            <Link 
              href="/dashboard/login"
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-bold py-3 px-8 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg shadow-red-500/25"
            >
              Launch Dashboard
            </Link>
            <Link 
              href="/dashboard/register"
              className="border-2 border-gray-700 hover:border-red-500 text-gray-300 hover:text-white font-bold py-3 px-8 rounded-xl text-lg transition-all"
            >
              Create Account
            </Link>
          </div>

          {/* Demo Accounts */}
          <div className="bg-black/30 rounded-2xl p-8 max-w-md mx-auto border border-gray-700/50">
            <h3 className="text-2xl font-bold mb-6 text-center">Demo Accounts</h3>
            <div className="space-y-4">
              <div className="bg-gray-800/50 p-4 rounded-xl">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                    <span>👑</span>
                  </div>
                  <h4 className="font-bold">Admin Account</h4>
                </div>
                <p className="text-gray-300">Email: admin@motorapp.com</p>
                <p className="text-gray-400 text-sm">Password: admin123</p>
              </div>
              
              <div className="bg-gray-800/50 p-4 rounded-xl">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                    <span>👤</span>
                  </div>
                  <h4 className="font-bold">User Account</h4>
                </div>
                <p className="text-gray-300">Email: user@motorapp.com</p>
                <p className="text-gray-400 text-sm">Password: user123</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}