import { Link, useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../utils/formatters';
import { toastSuccess } from '../services/alertService';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function Cart() {
  const { items, loading, increaseQuantity, decreaseQuantity, removeFromCart, subtotal } =
    useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleRemove = (productId, name) => {
    removeFromCart(productId);
    toastSuccess(`${name} removed from cart`);
  };

  const handleCheckout = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="section-container flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={FiShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Browse our products to get started."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  return (
    <div className="section-container py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">Shopping Cart</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {items.length} item{items.length !== 1 ? 's' : ''} in your cart
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.productId}
              className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.productId}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800"
              >
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    No Image
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-semibold text-gray-900 hover:text-primary-600 dark:text-gray-100"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                    {formatCurrency(item.price)} each
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Quantity stepper */}
                  <div className="flex items-center rounded-xl border border-gray-300 dark:border-gray-700">
                    <button
                      onClick={() => decreaseQuantity(item.productId)}
                      className="flex h-9 w-9 items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800"
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <FiMinus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => increaseQuantity(item.productId)}
                      className="flex h-9 w-9 items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800"
                      disabled={item.quantity >= (item.stock ?? 99)}
                      aria-label="Increase quantity"
                    >
                      <FiPlus size={14} />
                    </button>
                  </div>

                  <span className="w-20 text-right font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(item.price * item.quantity)}
                  </span>

                  <button
                    onClick={() => handleRemove(item.productId, item.name)}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                    aria-label="Remove item"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="card h-fit p-6">
          <h2 className="text-lg font-bold">Order Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-gray-400">
                Free shipping on orders over {formatCurrency(100)}
              </p>
            )}
            <div className="my-2 border-t border-gray-200 dark:border-gray-800" />
            <div className="flex justify-between text-base font-bold text-gray-900 dark:text-gray-100">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button onClick={handleCheckout} className="btn-primary mt-6 w-full">
            Proceed to Checkout <FiArrowRight size={16} />
          </button>

          <Link
            to="/products"
            className="mt-3 block text-center text-sm font-medium text-primary-600 hover:underline"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
