import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { FaTrash, FaPlus, FaMinus, FaShoppingCart, FaArrowLeft, FaCheck } from 'react-icons/fa';
import UserNavbar from '../../../src/components/Layout/UserNavbar';
import Link from 'next/link';

export default function UserCart() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [paymentMethod, setPaymentMethod] = useState('GOPAY');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/dashboard/login');
    } else if (session?.user?.role !== 'USER') {
      router.push('/dashboard');
    } else {
      fetchCart();
    }
  }, [session, status, router]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/user/cart');
      if (response.ok) {
        const data = await response.json();
        setCartItems(data);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 0) return;

    try {
      const response = await fetch('/api/user/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItemId, quantity: newQuantity }),
      });

      if (response.ok) {
        if (newQuantity === 0) {
          setCartItems(cartItems.filter(item => item.id !== cartItemId));
        } else {
          setCartItems(cartItems.map(item => 
            item.id === cartItemId ? { ...item, quantity: newQuantity } : item
          ));
        }
        // Refresh navbar cart count
        if (typeof window !== 'undefined' && window.refreshCartCount) {
          window.refreshCartCount();
        }
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.error });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      const response = await fetch('/api/user/cart', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItemId }),
      });

      if (response.ok) {
        setCartItems(cartItems.filter(item => item.id !== cartItemId));
        // Refresh navbar cart count
        if (typeof window !== 'undefined' && window.refreshCartCount) {
          window.refreshCartCount();
        }
      }
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    try {
      setCheckingOut(true);
      const response = await fetch('/api/user/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod, comment }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessage({ type: 'success', text: `Checkout successful! ${data.totalOrders} order(s) created.` });
        setCartItems([]);
        // Refresh navbar cart count
        if (typeof window !== 'undefined' && window.refreshCartCount) {
          window.refreshCartCount();
        }
        setTimeout(() => {
          router.push('/dashboard/user/my-orders');
        }, 2000);
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.error });
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      setMessage({ type: 'error', text: 'Failed to process checkout' });
    } finally {
      setCheckingOut(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const totalPrice = cartItems.reduce((sum, item) => sum + (item.motorcycle.price * item.quantity), 0);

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
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link
              href="/dashboard/user/motorcycles"
              className="p-2 bg-white rounded-lg shadow hover:bg-gray-50 transition"
            >
              <FaArrowLeft className="text-gray-600" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Shopping Cart</h1>
              <p className="text-gray-600">{cartItems.length} item(s) in your cart</p>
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

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <FaShoppingCart className="text-6xl text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
            <Link
              href="/dashboard/user/motorcycles"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition"
            >
              Browse Motorcycles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-start space-x-4">
                    {/* Image */}
                    <div className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                      {item.motorcycle.image ? (
                        <img
                          src={item.motorcycle.image}
                          alt={`${item.motorcycle.brand} ${item.motorcycle.model}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <FaShoppingCart className="text-2xl" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-800">
                        {item.motorcycle.brand} {item.motorcycle.model}
                      </h3>
                      <p className="text-gray-600 text-sm">{item.motorcycle.year} • {item.motorcycle.engineCC}cc</p>
                      <p className="text-blue-600 font-bold mt-2">
                        {formatCurrency(item.motorcycle.price)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Stock: {item.motorcycle.stock} available
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex flex-col items-end space-y-2">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700 p-2"
                        title="Remove item"
                      >
                        <FaTrash />
                      </button>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <FaMinus className="text-sm" />
                        </button>
                        <span className="w-12 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.motorcycle.stock}
                          className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <FaPlus className="text-sm" />
                        </button>
                      </div>
                      
                      <p className="text-sm font-semibold text-gray-800">
                        {formatCurrency(item.motorcycle.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
                
                {/* Payment Method Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Payment Method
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
                        onClick={() => setPaymentMethod(method.value)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          paymentMethod === method.value
                            ? `${method.color} text-white border-transparent`
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <span className="text-sm font-semibold">{method.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment Field */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Comment (Optional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add any special requests or notes for your order..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Your comment will be sent to the admin for review
                  </p>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartItems.length} items)</span>
                    <span>{formatCurrency(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="text-green-600">Free</span>
                  </div>
                  <hr />
                  <div className="flex justify-between text-xl font-bold text-gray-800">
                    <span>Total</span>
                    <span>{formatCurrency(totalPrice)}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={checkingOut || cartItems.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {checkingOut ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <FaCheck />
                      <span>Checkout</span>
                    </>
                  )}
                </button>

                <p className="text-xs text-gray-500 mt-4 text-center">
                  By checking out, you agree to our terms and conditions
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
