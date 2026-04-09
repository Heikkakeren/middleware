import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { FaMotorcycle, FaUsers, FaShoppingCart, FaSignOutAlt, FaChartBar, FaPlus, FaEye, FaEdit } from 'react-icons/fa';
import Link from 'next/link';
import AdminNavbar from '../../../src/components/Layout/AdminNavbar';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMotorcycles: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    } else {
      fetchDashboardData();
    }
  }, [session, status, router]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/dashboard');
      const data = await response.json();
      
      if (response.ok) {
        setStats(data.stats);
        setRecentActivities(data.recentActivities || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      {/* Stats */}
      <div className="container mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Users</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalUsers}</p>
              </div>
              <FaUsers className="text-3xl text-red-500" />
            </div>
            <Link href="/dashboard/admin/users" className="text-red-600 text-sm mt-4 block hover:underline">
              View all users →
            </Link>
          </div>

          {/* Total Motorcycles */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Motorcycles</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalMotorcycles}</p>
              </div>
              <FaMotorcycle className="text-3xl text-yellow-500" />
            </div>
            <Link href="/dashboard/admin/motorcycles" className="text-yellow-600 text-sm mt-4 block hover:underline">
              Manage motorcycles →
            </Link>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Orders</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalOrders}</p>
              </div>
              <FaShoppingCart className="text-3xl text-blue-500" />
            </div>
            <Link href="/dashboard/admin/orders" className="text-blue-600 text-sm mt-4 block hover:underline">
              View all orders →
            </Link>
          </div>

          {/* Revenue */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Revenue</p>
                <p className="text-3xl font-bold text-gray-800">{formatCurrency(stats.totalRevenue)}</p>
              </div>
              <FaChartBar className="text-3xl text-green-500" />
            </div>
            <div className="text-green-600 text-sm mt-4">
              Monthly revenue
            </div>
          </div>
        </div>

        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-xl p-8 text-white mb-8">
          <h2 className="text-2xl font-bold mb-4">Welcome, {session?.user?.name}!</h2>
          <p className="text-lg">You have full administrative access to manage the motorcycle marketplace.</p>
          <p className="text-sm mt-2 opacity-90">Last login: {new Date().toLocaleString()}</p>
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                href="/dashboard/admin/motorcycles/create"
                className="flex items-center justify-center w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition"
              >
                <FaPlus className="mr-2" />
                Add New Motorcycle
              </Link>
              <Link
                href="/dashboard/admin/users"
                className="flex items-center justify-center w-full bg-gray-800 hover:bg-gray-900 text-white py-2 px-4 rounded-lg transition"
              >
                <FaUsers className="mr-2" />
                View All Users
              </Link>
              <Link
                href="/dashboard/admin/orders"
                className="flex items-center justify-center w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition"
              >
                <FaEye className="mr-2" />
                Process Orders
              </Link>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-lg p-6 md:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Recent Activity</h3>
              <button
                onClick={fetchDashboardData}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Refresh
              </button>
            </div>
            
            {recentActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No recent activities
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex-1">
                      <p className="font-semibold">{activity.title}</p>
                      <p className="text-sm text-gray-500">{activity.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      activity.type === 'user' ? 'bg-green-100 text-green-800' :
                      activity.type === 'order' ? 'bg-blue-100 text-blue-800' :
                      activity.type === 'motorcycle' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {activity.type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
