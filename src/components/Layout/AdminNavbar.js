import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaMotorcycle, FaUsers, FaShoppingCart, FaSignOutAlt, FaHome, FaChartBar } from 'react-icons/fa';

export default function AdminNavbar() {
  const { data: session } = useSession();
  const router = useRouter();

  const isActive = (path) => {
    return router.pathname === path || router.pathname.startsWith(path + '/');
  };

  const navLinks = [
    { href: '/dashboard/admin', label: 'Dashboard', icon: FaHome },
    { href: '/dashboard/admin/motorcycles', label: 'Motor', icon: FaMotorcycle },
    { href: '/dashboard/admin/users', label: 'Users', icon: FaUsers },
    { href: '/dashboard/admin/orders', label: 'Orders', icon: FaShoppingCart },
  ];

  return (
    <nav className="bg-gradient-to-r from-gray-900 to-black text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/admin" className="flex items-center space-x-2">
              <FaMotorcycle className="text-2xl text-red-500" />
              <span className="text-xl font-bold">Motor<span className="text-red-500">Admin</span></span>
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
                      ? 'bg-red-600 text-white font-semibold'
                      : 'hover:bg-gray-800 hover:text-red-400'
                  }`}
                >
                  <Icon className="text-lg" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                Admin
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm hidden lg:block">{session?.user?.email}</span>
              <button
                onClick={() => signOut({ callbackUrl: '/dashboard/login' })}
                className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition duration-300 flex items-center space-x-2"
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
                    ? 'bg-red-600 text-white font-semibold'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <Icon />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
