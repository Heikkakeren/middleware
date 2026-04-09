import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { FaMotorcycle, FaEdit, FaTrash, FaPlus, FaSearch, FaFilter, FaBox } from 'react-icons/fa';
import Link from 'next/link';
import AdminNavbar from '../../../src/components/Layout/AdminNavbar';

export default function AdminMotorcycles() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    brand: '',
    minPrice: '',
    maxPrice: '',
    minYear: '',
    maxYear: '',
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    } else {
      fetchMotorcycles();
    }
  }, [session, status, router]);

  const fetchMotorcycles = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      if (search) queryParams.append('search', search);
      if (filters.brand) queryParams.append('brand', filters.brand);
      if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
      if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
      if (filters.minYear) queryParams.append('minYear', filters.minYear);
      if (filters.maxYear) queryParams.append('maxYear', filters.maxYear);

      const response = await fetch(`/api/admin/motorcycles?${queryParams}`);
      const data = await response.json();

      if (response.ok) {
        setMotorcycles(data.motorcycles);
      }
    } catch (error) {
      console.error('Error fetching motorcycles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, model) => {
    if (!confirm(`Delete motorcycle ${model}? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/motorcycles?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Motorcycle deleted successfully' });
        fetchMotorcycles();
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to delete motorcycle' });
      }
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error deleting motorcycle:', error);
      setMessage({ type: 'error', text: 'Error deleting motorcycle' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    fetchMotorcycles();
  };

  const resetFilters = () => {
    setFilters({
      brand: '',
      minPrice: '',
      maxPrice: '',
      minYear: '',
      maxYear: '',
    });
    setSearch('');
    fetchMotorcycles();
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Out of Stock', color: 'bg-red-100 text-red-800' };
    if (stock <= 5) return { text: 'Low Stock', color: 'bg-orange-100 text-orange-800' };
    if (stock <= 10) return { text: 'Limited', color: 'bg-yellow-100 text-yellow-800' };
    return { text: 'In Stock', color: 'bg-green-100 text-green-800' };
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Motorcycle Management</h1>
            <p className="text-gray-600 mt-2">Manage all motorcycles in the marketplace</p>
          </div>
          <Link
            href="/dashboard/admin/motorcycles/create"
            className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg flex items-center"
          >
            <FaPlus className="mr-2" />
            Add Motorcycle
          </Link>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Motorcycles</p>
                <p className="text-2xl font-bold text-gray-800">{motorcycles.length}</p>
              </div>
              <FaMotorcycle className="text-3xl text-red-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">
                  {motorcycles.filter(m => m.stock === 0).length}
                </p>
              </div>
              <FaBox className="text-3xl text-red-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Low Stock</p>
                <p className="text-2xl font-bold text-orange-600">
                  {motorcycles.filter(m => m.stock > 0 && m.stock <= 5).length}
                </p>
              </div>
              <FaBox className="text-3xl text-orange-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Stock</p>
                <p className="text-2xl font-bold text-green-600">
                  {motorcycles.reduce((sum, m) => sum + m.stock, 0)}
                </p>
              </div>
              <FaBox className="text-3xl text-green-500" />
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search motorcycles..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Brand Filter */}
            <div>
              <input
                type="text"
                name="brand"
                placeholder="Brand"
                value={filters.brand}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            {/* Price Range */}
            <div className="flex gap-2">
              <input
                type="number"
                name="minPrice"
                placeholder="Min Price"
                value={filters.minPrice}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <input
                type="number"
                name="maxPrice"
                placeholder="Max Price"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            {/* Year Range */}
            <div className="flex gap-2">
              <input
                type="number"
                name="minYear"
                placeholder="Min Year"
                value={filters.minYear}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <input
                type="number"
                name="maxYear"
                placeholder="Max Year"
                value={filters.maxYear}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={applyFilters}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg flex items-center justify-center"
              >
                <FaFilter className="mr-2" />
                Filter
              </button>
              <button
                onClick={resetFilters}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Motorcycles Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {motorcycles.length === 0 ? (
            <div className="text-center py-12">
              <FaMotorcycle className="text-4xl text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600">No motorcycles found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your search or add a new motorcycle</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Motorcycle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand/Model
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Year
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Engine
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {motorcycles.map((motorcycle) => {
                    const stockStatus = getStockStatus(motorcycle.stock);
                    return (
                      <tr key={motorcycle.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {motorcycle.image ? (
                              <img
                                src={motorcycle.image}
                                alt={motorcycle.model}
                                className="h-12 w-16 object-cover rounded"
                              />
                            ) : (
                              <div className="h-12 w-16 bg-gray-200 rounded flex items-center justify-center">
                                <FaMotorcycle className="text-gray-400" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{motorcycle.brand}</div>
                            <div className="text-sm text-gray-500">{motorcycle.model}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            {motorcycle.year}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-gray-900">{motorcycle.engineCC}cc</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-bold text-gray-900">
                            Rp {motorcycle.price.toLocaleString('id-ID')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col space-y-1">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${stockStatus.color}`}>
                              {motorcycle.stock} units
                            </span>
                            <span className={`text-xs ${stockStatus.color.split(' ')[1]}`}>
                              {stockStatus.text}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <Link
                              href={`/dashboard/admin/motorcycles/${motorcycle.id}`}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <FaEdit className="inline mr-1" />
                              Edit
                            </Link>
                            <button
                              onClick={() => handleDelete(motorcycle.id, motorcycle.model)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <FaTrash className="inline mr-1" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
