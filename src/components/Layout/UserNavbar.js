import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { FaMotorcycle, FaUser, FaShoppingBag, FaSignOutAlt, FaHeart, FaShoppingCart, FaHome } from 'react-icons/fa';

export default function UserNavbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (session?.user) {
      fetchCartCount();
    }
  }, [session]);

  const fetchCartCount = async () => {
    try {
      const response = await fetch('/api/user/cart');
      if (response.ok) {
        const data = await response.json();
        const totalItems = data.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalItems);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
    }
  };

  // Expose refresh function globally for cart updates
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.refreshCartCount = fetchCartCount;
    }
    return () => {
      if (typeof window !== 'undefined') {
        delete window.refreshCartCount;
      }
    };
  }, []);

  const isActive = (path) => {
    return router.pathname === path || router.pathname.startsWith(path + '/');
  };

  const navLinks = [
    { href: '/dashboard/user', label: 'Dashboard', icon: FaHome },
    { href: '/dashboard/user/motorcycles', label: 'Motorcycles', icon: FaMotorcycle },
    { href: '/dashboard/user/my-orders', label: 'My Orders', icon: FaShoppingBag },
    { href: '/dashboard/user/profile', label: 'Profile', icon: FaUser },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-900 to-blue-800 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/user" className="flex items-center space-x-2">
              <FaMotorcycle className="text-2xl text-blue-300" />
              <span className="text-xl font-bold">Motor<span className="text-blue-300">Rider</span></span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    active
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'hover:bg-blue-700 hover:text-blue-200'
                  }`}
                >
                  <Icon className="text-lg" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Cart & User Info */}
          <div className="flex items-center space-x-4">
            {/* Cart Icon with Badge */}
            <Link
              href="/dashboard/user/cart"
              className="relative p-2 hover:bg-blue-700 rounded-lg transition duration-200"
              title="Shopping Cart"
            >
              <FaShoppingCart className="text-xl" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            <div className="hidden md:block">
              <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                Rider
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm hidden lg:block">{session?.user?.email}</span>
              <button
                onClick={() => signOut({ callbackUrl: '/dashboard/login' })}
                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition duration-300 flex items-center space-x-2"
                title="Logout"
              >
                <FaSignOutAlt />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden mt-4 flex flex-wrap gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  active
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-blue-800 hover:bg-blue-700'
                }`}
              >
                <Icon />
                <span>{link.label}</span>
              </Link>
            );
          })}
          {/* Mobile Cart */}
          <Link
            href="/dashboard/user/cart"
            className="relative flex items-center space-x-2 px-3 py-2 rounded-lg text-sm bg-blue-800 hover:bg-blue-700"
          >
            <FaShoppingCart />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
