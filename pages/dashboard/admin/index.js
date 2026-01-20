// pages/dashboard/admin/index.js
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { FaMotorcycle, FaUsers, FaShoppingCart, FaSignOutAlt, FaChartBar } from 'react-icons/fa';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-gray-900 to-black text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FaMotorcycle className="text-2xl text-red-500" />
                <span className="text-xl font-bold">Motor<span className="text-red-500">Admin</span></span>
              </div>
              <div className="hidden md:flex space-x-6">
                <a href="/dashboard/admin" className="text-red-400 font-semibold">Dashboard</a>
                <a href="/dashboard/admin/motorcycles" className="hover:text-red-400">Motor</a>
                <a href="/dashboard/admin/users" className="hover:text-red-400">Users</a>
                <a href="/dashboard/admin/orders" className="hover:text-red-400">Orders</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:block">
                <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  Admin
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm">{session?.user?.email}</span>
                <button
                  onClick={() => signOut({ callbackUrl: '/dashboard/login' })}
                  className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition duration-300"
                >
                  <FaSignOutAlt />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Stats */}
      <div className="container mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Users</p>
                <p className="text-3xl font-bold text-gray-800">24</p>
              </div>
              <FaUsers className="text-3xl text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Motorcycles</p>
                <p className="text-3xl font-bold text-gray-800">15</p>
              </div>
              <FaMotorcycle className="text-3xl text-yellow-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Orders</p>
                <p className="text-3xl font-bold text-gray-800">48</p>
              </div>
              <FaShoppingCart className="text-3xl text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Revenue</p>
                <p className="text-3xl font-bold text-gray-800">Rp 2.4B</p>
              </div>
              <FaChartBar className="text-3xl text-green-500" />
            </div>
          </div>
        </div>

        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-xl p-8 text-white mb-8">
          <h2 className="text-2xl font-bold mb-4">Welcome, {session?.user?.name}!</h2>
          <p className="text-lg">You have full administrative access to manage the motorcycle marketplace.</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg">
                Add New Motorcycle
              </button>
              <button className="w-full bg-gray-800 hover:bg-gray-900 text-white py-2 px-4 rounded-lg">
                View All Users
              </button>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg">
                Process Orders
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 md:col-span-2">
            <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">New user registered</p>
                  <p className="text-sm text-gray-500">John Doe - 10 minutes ago</p>
                </div>
                <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded">New</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">Motorcycle order completed</p>
                  <p className="text-sm text-gray-500">Harley Davidson Street Glide - 1 hour ago</p>
                </div>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">Order</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}