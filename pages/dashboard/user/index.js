// pages/dashboard/user/index.js - COMPLETE VERSION
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { FaMotorcycle, FaUser, FaShoppingBag, FaSignOutAlt, FaHeart } from 'react-icons/fa';

export default function UserDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'USER') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-blue-900 to-blue-800 text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FaMotorcycle className="text-2xl text-blue-300" />
                <span className="text-xl font-bold">Motor<span className="text-blue-300">Rider</span></span>
              </div>
              <div className="hidden md:flex space-x-6">
                <a href="/dashboard/user" className="text-blue-300 font-semibold">Dashboard</a>
                <a href="/dashboard/user/profile" className="hover:text-blue-300">Profile</a>
                <a href="/dashboard/user/my-orders" className="hover:text-blue-300">My Orders</a>
                <a href="/dashboard/user/favorites" className="hover:text-blue-300">Favorites</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:block">
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  Rider
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm">{session?.user?.email}</span>
                <button
                  onClick={() => signOut({ callbackUrl: '/dashboard/login' })}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition duration-300"
                >
                  <FaSignOutAlt />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Welcome Section */}
      <div className="container mx-auto px-6 py-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white mb-8">
          <h1 className="text-3xl font-bold mb-4">Welcome back, {session?.user?.name}!</h1>
          <p className="text-lg">Ready to explore the world of motorcycles? Your favorite brand: <span className="font-bold">{session?.user?.favoriteBrand}</span></p>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">My Orders</p>
                <p className="text-3xl font-bold text-gray-800">5</p>
              </div>
              <FaShoppingBag className="text-3xl text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Favorites</p>
                <p className="text-3xl font-bold text-gray-800">12</p>
              </div>
              <FaHeart className="text-3xl text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Member Since</p>
                <p className="text-3xl font-bold text-gray-800">2024</p>
              </div>
              <FaUser className="text-3xl text-green-500" />
            </div>
          </div>
        </div>

        {/* Recommended Motorcycles */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">Recommended For You</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                <FaMotorcycle className="text-4xl text-gray-400" />
              </div>
              <h3 className="font-bold text-lg">Harley Davidson</h3>
              <p className="text-gray-600">Street Glide 2023</p>
              <p className="text-red-600 font-bold mt-2">Rp 350,000,000</p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                <FaMotorcycle className="text-4xl text-gray-400" />
              </div>
              <h3 className="font-bold text-lg">Yamaha</h3>
              <p className="text-gray-600">YZF-R1 2024</p>
              <p className="text-red-600 font-bold mt-2">Rp 450,000,000</p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                <FaMotorcycle className="text-4xl text-gray-400" />
              </div>
              <h3 className="font-bold text-lg">Honda</h3>
              <p className="text-gray-600">CBR1000RR-R</p>
              <p className="text-red-600 font-bold mt-2">Rp 520,000,000</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">Quick Links</h3>
            <div className="space-y-3">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg">
                Browse Motorcycles
              </button>
              <button className="w-full bg-gray-800 hover:bg-gray-900 text-white py-3 px-4 rounded-lg">
                View My Profile
              </button>
              <button className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg">
                Check Order Status
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">Account Info</h3>
            <div className="space-y-4">
              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-semibold">{session?.user?.email}</p>
              </div>
              <div>
                <p className="text-gray-500">Favorite Brand</p>
                <p className="font-semibold">{session?.user?.favoriteBrand || 'Not set'}</p>
              </div>
              <div>
                <p className="text-gray-500">Account Type</p>
                <p className="font-semibold">Premium Rider</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}