import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { FaArrowLeft, FaMotorcycle, FaShoppingCart, FaCreditCard, FaComment } from 'react-icons/fa';

export default function OrderMotorcyclePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  
  const [motorcycle, setMotorcycle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('GOPAY');
  const [comment, setComment] = useState('');

  // Auth check
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'USER') {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  // Fetch motorcycle data
  useEffect(() => {
    if (id) {
      fetchMotorcycleData();
    }
  }, [id]);

  const fetchMotorcycleData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/motorcycles/${id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch motorcycle data');
      }
      
      const data = await response.json();
      setMotorcycle(data.motorcycle);
    } catch (error) {
      console.error('Error fetching motorcycle:', error);
      setErrors({ fetch: 'Failed to load motorcycle data' });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!quantity || quantity <= 0) {
      newErrors.quantity = 'Quantity must be greater than 0';
    }
    if (quantity > motorcycle.stock) {
      newErrors.quantity = `Only ${motorcycle.stock} units available`;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const totalPrice = motorcycle.price * quantity;
      
      const response = await fetch('/api/user/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          motorcycleId: id,
          quantity: parseInt(quantity),
          totalPrice,
          paymentMethod,
          comment,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Order placed successfully!');
        router.push('/dashboard/user/my-orders');
      } else {
        setErrors({ submit: data.error || 'Failed to place order' });
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please try again.' });
      console.error('Error placing order:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!motorcycle && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Motorcycle Not Found</h1>
          <button
            onClick={() => router.push('/dashboard/user/motorcycles')}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg"
          >
            Back to Motorcycles
          </button>
        </div>
      </div>
    );
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const totalPrice = motorcycle.price * quantity;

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
            </div>
            <span className="text-sm">{session?.user?.email}</span>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
          >
            <FaArrowLeft className="mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800">
            Order {motorcycle.brand} {motorcycle.model}
          </h1>
          <p className="text-gray-600 mt-2">Complete your order details below</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Motorcycle Details */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <h2 className="text-xl font-bold mb-6">Motorcycle Details</h2>
              
              {/* Image */}
              <div className="h-64 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden mb-6">
                {motorcycle.image ? (
                  <img
                    src={motorcycle.image}
                    alt={`${motorcycle.brand} ${motorcycle.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaMotorcycle className="text-6xl text-gray-400" />
                )}
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="border border-gray-200 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">Brand</p>
                  <p className="text-lg font-bold">{motorcycle.brand}</p>
                </div>
                <div className="border border-gray-200 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">Model</p>
                  <p className="text-lg font-bold">{motorcycle.model}</p>
                </div>
                <div className="border border-gray-200 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">Year</p>
                  <p className="text-lg font-bold">{motorcycle.year}</p>
                </div>
                <div className="border border-gray-200 p-4 rounded-lg">
                  <p className="text-gray-600 text-sm mb-1">Engine</p>
                  <p className="text-lg font-bold">{motorcycle.engineCC}cc</p>
                </div>
              </div>

              {motorcycle.description && (
                <div className="mb-6">
                  <h3 className="font-bold text-gray-800 mb-2">Description</h3>
                  <p className="text-gray-600">{motorcycle.description}</p>
                </div>
              )}

              <div className="mb-6">
                <p className="text-gray-600 text-sm mb-2">Stock Available</p>
                <p className="text-3xl font-bold text-blue-600">{motorcycle.stock} units</p>
              </div>

              <div>
                <p className="text-gray-600 text-sm mb-2">Price Per Unit</p>
                <p className="text-3xl font-bold">{formatPrice(motorcycle.price)}</p>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-6">Order Details</h2>

              {errors.fetch && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
                  {errors.fetch}
                </div>
              )}

              {errors.submit && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6">
                  {errors.submit}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Quantity */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={motorcycle.stock}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                      if (errors.quantity) {
                        setErrors({ ...errors, quantity: '' });
                      }
                    }}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.quantity ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.quantity && (
                    <p className="text-red-500 text-sm">{errors.quantity}</p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Payment Method *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'GOPAY', label: 'GoPay', color: 'bg-blue-500' },
                      { value: 'DANA', label: 'DANA', color: 'bg-blue-600' },
                      { value: 'OVO', label: 'OVO', color: 'bg-purple-500' },
                      { value: 'SHOPEEPAY', label: 'ShopeePay', color: 'bg-orange-500' },
                      { value: 'BANK_TRANSFER', label: 'Bank Transfer', color: 'bg-green-600' },
                      { value: 'CREDIT_CARD', label: 'Credit Card', color: 'bg-gray-700' },
                      { value: 'COD', label: 'COD', color: 'bg-yellow-600' },
                    ].map((method) => (
                      <button
                        key={method.value}
                        type="button"
                        onClick={() => setPaymentMethod(method.value)}
                        className={`p-2 rounded-lg border-2 transition-all text-sm ${
                          paymentMethod === method.value
                            ? `${method.color} text-white border-transparent`
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <span className="font-semibold">{method.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Comment (Optional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add any special requests or notes for your order..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                  />
                  <p className="text-xs text-gray-500">
                    Your comment will be sent to the admin for review
                  </p>
                </div>

                {/* Summary */}
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Unit Price:</span>
                    <span>{formatPrice(motorcycle.price)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Quantity:</span>
                    <span>{quantity}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-lg">
                    <span>Total Price:</span>
                    <span className="text-blue-600">{formatPrice(totalPrice)}</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || motorcycle.stock === 0}
                  className={`w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${
                    submitting || motorcycle.stock === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <FaShoppingCart />
                  {submitting ? 'Processing...' : 'Place Order'}
                </button>
              </form>

              {/* Info */}
              <div className="mt-6 bg-blue-50 border border-blue-200 p-4 rounded-lg text-sm text-blue-800">
                <p className="font-semibold mb-2">Order Information:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Review your order details above</li>
                  <li>Check stock availability</li>
                  <li>Click "Place Order" to confirm</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
