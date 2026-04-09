import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { FaArrowLeft, FaShoppingBag, FaMotorcycle, FaCheckCircle, FaClock, FaCreditCard, FaComment } from 'react-icons/fa';
import UserNavbar from '../../../src/components/Layout/UserNavbar';

export default function MyOrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  // Auth check
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'USER') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  // Load orders
  useEffect(() => {
    if (session?.user?.id) {
      fetchOrders();
    }
  }, [session, currentPage, filterStatus]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', 10);
      
      if (filterStatus) params.append('status', filterStatus);
      
      const response = await fetch(`/api/user/orders?${params.toString()}`);
      const data = await response.json();
      
      setOrders(data.orders || []);
      setPagination(data.pagination || {});
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'SHIPPED':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <FaClock className="text-lg" />;
      case 'DELIVERED':
        return <FaCheckCircle className="text-lg" />;
      default:
        return <FaShoppingBag className="text-lg" />;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPaymentMethodLabel = (method) => {
    const labels = {
      'GOPAY': 'GoPay',
      'DANA': 'DANA',
      'OVO': 'OVO',
      'SHOPEEPAY': 'ShopeePay',
      'BANK_TRANSFER': 'Bank Transfer',
      'CREDIT_CARD': 'Credit Card',
      'COD': 'COD'
    };
    return labels[method] || method;
  };

  const getPaymentMethodColor = (method) => {
    const colors = {
      'GOPAY': 'bg-blue-100 text-blue-800',
      'DANA': 'bg-blue-200 text-blue-900',
      'OVO': 'bg-purple-100 text-purple-800',
      'SHOPEEPAY': 'bg-orange-100 text-orange-800',
      'BANK_TRANSFER': 'bg-green-100 text-green-800',
      'CREDIT_CARD': 'bg-gray-200 text-gray-800',
      'COD': 'bg-yellow-100 text-yellow-800'
    };
    return colors[method] || 'bg-gray-100 text-gray-800';
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNavbar />

      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
          >
            <FaArrowLeft className="mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800">My Orders</h1>
          <p className="text-gray-600 mt-2">Track and manage your motorcycle orders</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="font-bold text-gray-800 mb-4">Filter by Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <button
              onClick={() => {
                setFilterStatus('');
                setCurrentPage(1);
              }}
              className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                filterStatus === ''
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              All
            </button>
            <button
              onClick={() => {
                setFilterStatus('PENDING');
                setCurrentPage(1);
              }}
              className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                filterStatus === 'PENDING'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => {
                setFilterStatus('CONFIRMED');
                setCurrentPage(1);
              }}
              className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                filterStatus === 'CONFIRMED'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Confirmed
            </button>
            <button
              onClick={() => {
                setFilterStatus('SHIPPED');
                setCurrentPage(1);
              }}
              className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                filterStatus === 'SHIPPED'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Shipped
            </button>
            <button
              onClick={() => {
                setFilterStatus('DELIVERED');
                setCurrentPage(1);
              }}
              className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                filterStatus === 'DELIVERED'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Delivered
            </button>
            <button
              onClick={() => {
                setFilterStatus('CANCELLED');
                setCurrentPage(1);
              }}
              className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                filterStatus === 'CANCELLED'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <FaShoppingBag className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Orders Found</h3>
            <p className="text-gray-600 mb-6">Start shopping to place your first order</p>
            <button
              onClick={() => router.push('/dashboard/user/motorcycles')}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-semibold"
            >
              Browse Motorcycles
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-8">
              {orders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-4">
                      {/* Motorcycle Info */}
                      <div className="md:col-span-2">
                        <h3 className="font-bold text-gray-800 mb-2">
                          {order.motorcycle.brand} {order.motorcycle.model}
                        </h3>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>Year: {order.motorcycle.year}</p>
                          <p>Order ID: <span className="font-mono">{order.id.substring(0, 8)}...</span></p>
                        </div>
                      </div>

                      {/* Order Details */}
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Quantity</p>
                        <p className="text-2xl font-bold text-gray-800">{order.quantity}</p>
                      </div>

                      {/* Total Price */}
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Total Price</p>
                        <p className="text-2xl font-bold text-blue-600">{formatPrice(order.totalPrice)}</p>
                      </div>

                      {/* Status */}
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Status</p>
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="font-semibold text-sm">{order.status}</span>
                        </div>
                      </div>
                    </div>

                    {/* Payment Method and Comment */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200">
                      {/* Payment Method */}
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Payment Method</p>
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${getPaymentMethodColor(order.paymentMethod)}`}>
                          <FaCreditCard className="text-sm" />
                          <span className="font-semibold text-sm">{getPaymentMethodLabel(order.paymentMethod)}</span>
                        </div>
                      </div>

                      {/* Comment */}
                      {order.comment && (
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Your Comment</p>
                          <div className="flex items-start space-x-2 bg-gray-50 p-3 rounded-lg">
                            <FaComment className="text-gray-400 mt-1 flex-shrink-0" />
                            <p className="text-sm text-gray-700">{order.comment}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Order Date */}
                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <p className="text-sm text-gray-500">
                        Ordered on {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg ${
                    currentPage === 1
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Previous
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 rounded-lg font-semibold ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                  className={`px-4 py-2 rounded-lg ${
                    currentPage === pagination.pages
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
