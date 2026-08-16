import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { FiTruck, FiPhone, FiMapPin, FiDollarSign } from 'react-icons/fi';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../utils/formatters';
import { createOrder } from '../services/orderService';
import { toastSuccess, alertError } from '../services/alertService';
import EmptyState from '../components/ui/EmptyState';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: userProfile?.name || '',
      phone: userProfile?.phone || '',
      address: userProfile?.address || '',
    },
  });

  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={FiTruck}
          title="Nothing to check out"
          description="Your cart is empty. Add some products before checking out."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const orderId = await createOrder({
        userId: currentUser.uid,
        customerName: data.fullName,
        customerEmail: currentUser.email,
        phone: data.phone,
        address: data.address,
        notes: data.notes || '',
        paymentMethod: 'Cash on Delivery',
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
        })),
        subtotal,
        shipping,
        total,
      });

      clearCart();
      toastSuccess('Order placed successfully!');
      navigate('/orders', { state: { justPlacedOrderId: orderId } });
    } catch (err) {
      console.error('Failed to place order:', err);
      alertError('Order failed', 'Something went wrong while placing your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section-container py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Complete your order — currently, we only support Cash on Delivery.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3"
      >
        {/* Shipping form */}
        <div className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FiTruck /> Shipping Information
          </h2>

          <div>
            <label className="mb-1 block text-sm font-medium">Full Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="Jane Doe"
              {...register('fullName', { required: 'Full name is required' })}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Phone Number</label>
            <div className="relative">
              <FiPhone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="tel"
                className="input-field pl-9"
                placeholder="+855 12 345 678"
                {...register('phone', {
                  required: 'Phone number is required',
                  minLength: { value: 6, message: 'Enter a valid phone number' },
                })}
              />
            </div>
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Delivery Address</label>
            <div className="relative">
              <FiMapPin className="pointer-events-none absolute left-3 top-3.5 text-gray-400" />
              <textarea
                rows={3}
                className="input-field pl-9"
                placeholder="Street, city, and any delivery notes"
                {...register('address', { required: 'Address is required' })}
              />
            </div>
            {errors.address && (
              <p className="mt-1 text-xs text-red-500">{errors.address.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Order Notes (optional)</label>
            <textarea
              rows={2}
              className="input-field"
              placeholder="Anything we should know about your delivery?"
              {...register('notes')}
            />
          </div>

          <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 dark:border-primary-900 dark:bg-primary-950/30">
            <p className="flex items-center gap-2 text-sm font-semibold text-primary-700 dark:text-primary-400">
              <FiDollarSign /> Payment Method
            </p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Cash on Delivery — pay when your order arrives.
            </p>
          </div>
        </div>

        {/* Order summary */}
        <div className="card h-fit space-y-4 p-6">
          <h2 className="text-lg font-bold">Order Summary</h2>

          <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-gray-200 pt-4 text-sm dark:border-gray-800">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-900 dark:text-gray-100">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>

          <Link
            to="/cart"
            className="block text-center text-sm font-medium text-primary-600 hover:underline"
          >
            Back to Cart
          </Link>
        </div>
      </form>
    </div>
  );
}
