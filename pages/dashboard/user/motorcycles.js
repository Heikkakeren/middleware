import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaArrowLeft, FaSearch, FaFilter, FaMotorcycle, 
  FaShoppingCart, FaHeart, FaList, FaTh, 
  FaEdit, FaEye, FaSort, FaSortUp, FaSortDown,
  FaPlus, FaComment, FaTimes, FaPaperPlane
} from 'react-icons/fa';
import UserNavbar from '../../../src/components/Layout/UserNavbar';

export default function UserMotorcyclesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [motorcycles, setMotorcycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [sortConfig, setSortConfig] = useState({
    key: 'createdAt',
    direction: 'desc'
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedMotorcycle, setSelectedMotorcycle] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  // Auth check
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'USER') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  // Load motorcycles and favorites
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetchMotorcycles();
      loadFavorites();
    }
  }, [status, session, currentPage, searchTerm, filterBrand, priceRange]);

  const fetchMotorcycles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', viewMode === 'table' ? 20 : 12);
      
      if (searchTerm) params.append('search', searchTerm);
      if (filterBrand) params.append('brand', filterBrand);
      if (priceRange.min) params.append('minPrice', priceRange.min);
      if (priceRange.max) params.append('maxPrice', priceRange.max);
      
      const response = await fetch(`/api/motorcycles?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch motorcycles');
      
      const data = await response.json();
      setMotorcycles(data.motorcycles || []);
      setPagination(data.pagination || {});
    } catch (err) {
      console.error('Error fetching motorcycles:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const response = await fetch('/api/user/favorites');
      if (response.ok) {
        const data = await response.json();
        setFavorites(data.favorites?.map(f => f.motorcycleId) || []);
      }
    } catch (err) {
      console.error('Error loading favorites:', err);
    }
  };

  const toggleFavorite = async (motorcycleId) => {
    try {
      const response = await fetch('/api/user/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motorcycleId }),
      });

      if (response.ok) {
        setFavorites(prev =>
          prev.includes(motorcycleId)
            ? prev.filter(id => id !== motorcycleId)
            : [...prev, motorcycleId]
        );
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const addToCart = async (motorcycleId) => {
    try {
      const response = await fetch('/api/user/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motorcycleId, quantity: 1 }),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Added to cart successfully!' });
        // Refresh navbar cart count
        if (typeof window !== 'undefined' && window.refreshCartCount) {
          window.refreshCartCount();
        }
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.error });
      }
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      console.error('Error adding to cart:', err);
      setMessage({ type: 'error', text: 'Failed to add to cart' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const openComments = async (motorcycle) => {
    setSelectedMotorcycle(motorcycle);
    setLoadingComments(true);
    try {
      const response = await fetch(`/api/user/comments?motorcycleId=${motorcycle.id}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const addComment = async () => {
    if (!newComment.trim() || !selectedMotorcycle) return;

    try {
      const response = await fetch('/api/user/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          motorcycleId: selectedMotorcycle.id,
          content: newComment.trim(),
        }),
      });

      if (response.ok) {
        const comment = await response.json();
        setComments([comment, ...comments]);
        setNewComment('');
      }
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleOrderNow = (motorcycleId) => {
    router.push(`/dashboard/user/order/${motorcycleId}`);
  };

  const handleViewDetails = (motorcycleId) => {
    router.push(`/motorcycles/${motorcycleId}`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    
    // Sort the data
    const sortedData = [...motorcycles].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setMotorcycles(sortedData);
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400 ml-1" />;
    return sortConfig.direction === 'asc' 
      ? <FaSortUp className="text-blue-600 ml-1" /> 
      : <FaSortDown className="text-blue-600 ml-1" />;
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNavbar />

      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Browse Motorcycles</h1>
            <p className="text-gray-600 mt-2">Explore our amazing collection of motorcycles</p>
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center space-x-4">
            <div className="bg-white rounded-lg shadow p-1 flex">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
              >
                <FaTh className="text-lg" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded ${viewMode === 'table' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
              >
                <FaList className="text-lg" />
              </button>
            </div>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search motorcycles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div>
              <select
                value={filterBrand}
                onChange={(e) => setFilterBrand(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Brands</option>
                <option value="Honda">Honda</option>
                <option value="Yamaha">Yamaha</option>
                <option value="Suzuki">Suzuki</option>
                <option value="Kawasaki">Kawasaki</option>
              </select>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={fetchMotorcycles}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg"
              >
                <FaFilter className="inline mr-2" />
                Apply
              </button>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterBrand('');
                  setPriceRange({ min: '', max: '' });
                }}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
            Error: {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading motorcycles...</p>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <>
            {motorcycles.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <FaMotorcycle className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Motorcycles Found</h3>
                <p className="text-gray-600">Please try adjusting filters</p>
              </div>
            ) : (
              <div>
                {/* TABLE VIEW */}
                {viewMode === 'table' ? (
                  <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th 
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort('brand')}
                            >
                              <div className="flex items-center">
                                Motorcycle
                                {getSortIcon('brand')}
                              </div>
                            </th>
                            <th 
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort('model')}
                            >
                              <div className="flex items-center">
                                Model
                                {getSortIcon('model')}
                              </div>
                            </th>
                            <th 
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort('year')}
                            >
                              <div className="flex items-center">
                                Year
                                {getSortIcon('year')}
                              </div>
                            </th>
                            <th 
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort('engineCC')}
                            >
                              <div className="flex items-center">
                                Engine
                                {getSortIcon('engineCC')}
                              </div>
                            </th>
                            <th 
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort('price')}
                            >
                              <div className="flex items-center">
                                Price
                                {getSortIcon('price')}
                              </div>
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
                          {motorcycles.map((motorcycle) => (
                            <tr key={motorcycle.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-12 w-16">
                                    {motorcycle.image ? (
                                      <img
                                        className="h-12 w-16 object-cover rounded"
                                        src={motorcycle.image}
                                        alt={motorcycle.model}
                                      />
                                    ) : (
                                      <div className="h-12 w-16 bg-gray-200 rounded flex items-center justify-center">
                                        <FaMotorcycle className="text-gray-400" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">
                                      {motorcycle.brand}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{motorcycle.model}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                  {motorcycle.year}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{motorcycle.engineCC}cc</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-bold text-gray-900">
                                  {formatPrice(motorcycle.price)}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                  motorcycle.stock > 10 
                                    ? 'bg-green-100 text-green-800' 
                                    : motorcycle.stock > 0 
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {motorcycle.stock} units
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleViewDetails(motorcycle.id)}
                                    className="text-blue-600 hover:text-blue-900"
                                  >
                                    <FaEye className="inline mr-1" />
                                    View
                                  </button>
                                  <button
                                    onClick={() => toggleFavorite(motorcycle.id)}
                                    className={`${favorites.includes(motorcycle.id) ? 'text-red-600' : 'text-gray-400'} hover:text-red-900`}
                                  >
                                    <FaHeart className="inline mr-1" />
                                    {favorites.includes(motorcycle.id) ? 'Favorited' : 'Favorite'}
                                  </button>
                                  <button
                                    onClick={() => openComments(motorcycle)}
                                    className="text-purple-600 hover:text-purple-900"
                                  >
                                    <FaComment className="inline mr-1" />
                                    Comments
                                  </button>
                                  <button
                                    onClick={() => addToCart(motorcycle.id)}
                                    disabled={motorcycle.stock === 0}
                                    className={`${motorcycle.stock === 0 ? 'text-gray-400' : 'text-green-600 hover:text-green-900'}`}
                                  >
                                    <FaShoppingCart className="inline mr-1" />
                                    Add to Cart
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  /* GRID VIEW */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {motorcycles.map((motorcycle) => (
                      <div key={motorcycle.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                        {/* Image */}
                        <div className="h-48 bg-gray-200 flex items-center justify-center relative">
                          {motorcycle.image ? (
                            <img src={motorcycle.image} alt={motorcycle.brand} className="w-full h-full object-cover" />
                          ) : (
                            <FaMotorcycle className="text-5xl text-gray-400" />
                          )}
                          <button
                            onClick={() => toggleFavorite(motorcycle.id)}
                            className={`absolute top-3 right-3 p-2 rounded-full ${
                              favorites.includes(motorcycle.id)
                                ? 'bg-red-500 text-white'
                                : 'bg-white text-gray-600'
                            }`}
                          >
                            <FaHeart />
                          </button>
                          {motorcycle.stock === 0 && (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                              <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold">
                                OUT OF STOCK
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="p-4">
                          <h3 className="text-lg font-bold text-gray-800">{motorcycle.brand} {motorcycle.model}</h3>
                          <p className="text-gray-500 text-sm">Year: {motorcycle.year} | {motorcycle.engineCC}cc</p>
                          {motorcycle.description && <p className="text-gray-600 text-sm my-2">{motorcycle.description.substring(0, 50)}...</p>}
                          
                          <div className="my-3">
                            <p className={`text-sm font-medium ${
                              motorcycle.stock > 10 
                                ? 'text-green-600' 
                                : motorcycle.stock > 0 
                                ? 'text-yellow-600'
                                : 'text-red-600'
                            }`}>
                              Stock: {motorcycle.stock} {motorcycle.stock === 0 ? '(Out of Stock)' : 'available'}
                            </p>
                            <p className="text-2xl font-bold text-blue-600">{formatPrice(motorcycle.price)}</p>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => openComments(motorcycle)}
                              className="flex-1 bg-purple-100 hover:bg-purple-200 text-purple-800 py-2 px-4 rounded-lg text-sm"
                            >
                              <FaComment className="inline mr-1" />
                              Comments
                            </button>
                            <button
                              onClick={() => addToCart(motorcycle.id)}
                              disabled={motorcycle.stock === 0}
                              className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold ${
                                motorcycle.stock === 0
                                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  : 'bg-green-600 hover:bg-green-700 text-white'
                              }`}
                            >
                              <FaShoppingCart className="inline mr-1" />
                              {motorcycle.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-4 py-2 rounded-lg ${currentPage === 1 ? 'bg-gray-300 text-gray-500' : 'bg-blue-600 text-white'}`}
                    >
                      Prev
                    </button>

                    {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                      let pageNum;
                      if (pagination.pages <= 5) {
                        pageNum = i + 1;
                      } else {
                        if (currentPage <= 3) pageNum = i + 1;
                        else if (currentPage >= pagination.pages - 2) pageNum = pagination.pages - 4 + i;
                        else pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-2 rounded-lg ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === pagination.pages}
                      className={`px-4 py-2 rounded-lg ${currentPage === pagination.pages ? 'bg-gray-300 text-gray-500' : 'bg-blue-600 text-white'}`}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Comments Modal */}
      {selectedMotorcycle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">
                    {selectedMotorcycle.brand} {selectedMotorcycle.model}
                  </h2>
                  <p className="text-purple-200 mt-1">Comments & Reviews</p>
                </div>
                <button
                  onClick={() => setSelectedMotorcycle(null)}
                  className="text-white hover:text-purple-200 p-2"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>
            </div>

            {/* Add Comment */}
            <div className="p-6 border-b">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && addComment()}
                />
                <button
                  onClick={addComment}
                  disabled={!newComment.trim()}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaPaperPlane />
                </button>
              </div>
            </div>

            {/* Comments List */}
            <div className="p-6 overflow-y-auto max-h-[50vh]">
              {loadingComments ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FaComment className="text-4xl mx-auto mb-2 text-gray-300" />
                  <p>No comments yet. Be the first to comment!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-purple-600 font-semibold">
                              {comment.user?.name?.charAt(0) || comment.user?.email?.charAt(0) || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">
                              {comment.user?.name || comment.user?.email}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(comment.createdAt).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-gray-700">{comment.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
