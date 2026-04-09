import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { 
  FaMotorcycle, 
  FaShoppingCart, 
  FaUser, 
  FaHistory, 
  FaSignOutAlt,
  FaCog,
  FaBell,
  FaWallet,
  FaStar
} from 'react-icons/fa';

export default function UserDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userStats, setUserStats] = useState({
    totalOrders: 0,
    favoriteBrand: '',
    totalSpent: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'USER') {
      // Jika admin, redirect ke admin dashboard
      router.push('/dashboard/admin');
    } else {
      fetchUserData();
    }
  }, [session, status, router]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Fetch user stats
      const statsRes = await fetch(`/api/user/stats?userId=${session.user.id}`);
      const statsData = await statsRes.json();
      
      if (statsRes.ok) {
        setUserStats(statsData);
      }

      // Fetch recent orders
      const ordersRes = await fetch(`/api/user/orders?userId=${session.user.id}&limit=3`);
      const ordersData = await ordersRes.json();
      
      if (ordersRes.ok) {
        setRecentOrders(ordersData.orders || []);
      }

    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FaMotorcycle className="text-2xl text-blue-600" />
                <span className="text-xl font-bold text-gray-800">Moto<span className="text-blue-600">Ride</span></span>
              </div>
              <div className="hidden md:flex space-x-6">
                <a href="/dashboard/user" className="text-blue-600 font-semibold">Dashboard</a>
                <a href="/motorcycles" className="text-gray-600 hover:text-blue-600">Browse Motorcycles</a>
                <a href="/dashboard/user/orders" className="text-gray-600 hover:text-blue-600">My Orders</a>
                <a href="/dashboard/user/profile" className="text-gray-600 hover:text-blue-600">Profile</a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:text-blue-600">
                <FaBell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="relative group">
                <div className="flex items-center space-x-2 cursor-pointer">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
                    {session?.user?.name?.charAt(0) || session?.user?.email?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden md:block text-sm font-medium">{session?.user?.name || 'User'}</span>
                </div>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 hidden group-hover:block z-10">
                  <a href="/dashboard/user/profile" className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50">
                    <FaUser className="w-4 h-4 mr-2" />
                    My Profile
                  </a>
                  <a href="/dashboard/user/settings" className="flex items-center px-4 py-2 text-gray-700 hover:bg-blue-50">
                    <FaCog className="w-4 h-4 mr-2" />
                    Settings
                  </a>
                  <hr className="my-2" />
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50"
                  >
                    <FaSignOutAlt className="w-4 h-4 mr-2" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {session?.user?.name || 'Rider'}! 👋</h1>
              <p className="text-blue-100">Ready for your next motorcycle adventure?</p>
            </div>
            <div className="mt-4 md:mt-0">
              <button 
                onClick={() => router.push('/motorcycles')}
                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold py-3 px-6 rounded-lg shadow-lg transition"
              >
                Browse Motorcycles
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - User Stats */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Total Orders</p>
                    <p className="text-3xl font-bold text-gray-800">{userStats.totalOrders}</p>
                  </div>
                  <FaShoppingCart className="text-3xl text-blue-500" />
                </div>
                <a href="/dashboard/user/orders" className="text-blue-600 text-sm mt-4 block hover:underline">
                  View all orders →
                </a>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Total Spent</p>
                    <p className="text-3xl font-bold text-gray-800">{formatCurrency(userStats.totalSpent)}</p>
                  </div>
                  <FaWallet className="text-3xl text-green-500" />
                </div>
                <p className="text-green-600 text-sm mt-4">
                  Lifetime value
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Favorite Brand</p>
                    <p className="text-3xl font-bold text-gray-800">{userStats.favoriteBrand || 'None'}</p>
                  </div>
                  <FaStar className="text-3xl text-purple-500" />
                </div>
                {userStats.favoriteBrand && (
                  <p className="text-purple-600 text-sm mt-4">
                    Your preferred brand
                  </p>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">Recent Orders</h2>
                <a href="/dashboard/user/orders" className="text-blue-600 hover:text-blue-800 text-sm font-semibold">
                  View All
                </a>
              </div>
              
              {recentOrders.length === 0 ? (
                <div className="text-center py-8">
                  <FaShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">You haven't placed any orders yet</p>
                  <button 
                    onClick={() => router.push('/motorcycles')}
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg"
                  >
                    Browse Motorcycles
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FaMotorcycle className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold">{order.motorcycle?.brand} {order.motorcycle?.model}</p>
                          <p className="text-sm text-gray-500">Order #{order.id.substring(0, 8)}</p>
                          <div className="flex items-center mt-1 space-x-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                              order.status === 'PROCESSING' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {order.status}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(order.totalPrice)}</p>
                        <p className="text-sm text-gray-500">{order.quantity} item(s)</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={() => router.push('/motorcycles')}
                  className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition"
                >
                  <FaMotorcycle className="w-5 h-5 mr-2 text-blue-600" />
                  <span className="font-medium">Browse Motorcycles</span>
                </button>
                <button 
                  onClick={() => router.push('/dashboard/user/profile')}
                  className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition"
                >
                  <FaUser className="w-5 h-5 mr-2 text-green-600" />
                  <span className="font-medium">Update Profile</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Profile & Recommendations */}
          <div className="space-y-8">
            {/* User Profile Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold mb-4">
                  {session?.user?.name?.charAt(0) || session?.user?.email?.charAt(0) || 'U'}
                </div>
                <h3 className="text-xl font-bold text-gray-800">{session?.user?.name || 'User'}</h3>
                <p className="text-gray-500">{session?.user?.email}</p>
                <div className="mt-4">
                  <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {session?.user?.role || 'USER'}
                  </span>
                </div>
                
                <div className="mt-6 space-y-3 text-left">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Member since</span>
                    <span className="font-medium">{new Date(session?.user?.createdAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone</span>
                    <span className="font-medium">{session?.user?.phoneNumber || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Favorite Brand</span>
                    <span className="font-medium">{session?.user?.favoriteBrand || 'Not set'}</span>
                  </div>
                </div>
                
                <button 
                  onClick={() => router.push('/dashboard/user/profile')}
                  className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg"
                >
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Featured Motorcycle */}
            <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-xl p-6 text-white">
              <h3 className="text-xl font-bold mb-4">🔥 Hot Deal!</h3>
              <p className="mb-4">Check out today's featured motorcycle with special price!</p>
              <button 
                onClick={() => router.push('/motorcycles')}
                className="w-full bg-white text-orange-600 hover:bg-orange-50 font-semibold py-2 px-4 rounded-lg"
              >
                View Special Offers
              </button>
            </div>

            {/* Support Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Need Help?</h3>
              <p className="text-gray-600 mb-4">Our support team is here to help you with any questions.</p>
              <button className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-2 px-4 rounded-lg">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center space-x-2">
                <FaMotorcycle className="text-2xl text-blue-400" />
                <span className="text-xl font-bold">Moto<span className="text-blue-400">Ride</span></span>
              </div>
              <p className="text-gray-400 mt-2">Your trusted motorcycle marketplace</p>
            </div>
            <div className="text-gray-400 text-sm">
              © {new Date().getFullYear()} MotoRide. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}