import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FiPackage, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { getUserOrders } from '../services/orderService';
import { formatCurrency, formatDate } from '../utils/formatters';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  Processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  Completed: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

export default function OrderHistory() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(location.state?.justPlacedOrderId || null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getUserOrders(currentUser.uid);
        setOrders(data);
      } catch (err) {
        console.error('Failed to load orders:', err);
      } finally {
        setLoading(false);
      }
    };
    if (currentUser) load();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="section-container flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="section-container py-16">
        <EmptyState
          icon={FiPackage}
          title="No orders yet"
          description="When you place an order, it will show up here."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="section-container py-10">
      <h1 className="text-2xl font-bold sm:text-3xl">My Orders</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {orders.length} order{orders.length !== 1 ? 's' : ''} placed
      </p>

      <div className="mt-8 space-y-4">
        {orders.map((order) => {
          const expanded = expandedId === order.id;
          return (
            <div key={order.id} className="card overflow-hidden">
              <button
                onClick={() => setExpandedId(expanded ? null : order.id)}
                className="flex w-full flex-col gap-3 p-5 text-left sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Placed {formatDate(order.createdAt)} · {order.items?.length || 0} item
                    {order.items?.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`badge ${statusStyles[order.status] || 'bg-gray-100 text-gray-700'}`}
                  >
                    {order.status}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(order.total)}
                  </span>
                  {expanded ? <FiChevronUp /> : <FiChevronDown />}
                </div>
              </button>

              {expanded && (
                <div className="border-t border-gray-200 p-5 dark:border-gray-800">
                  <div className="space-y-3">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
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

                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-gray-200 pt-4 text-sm dark:border-gray-800 sm:grid-cols-2">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        Shipping Details
                      </p>
                      <p className="mt-1 text-gray-500 dark:text-gray-400">
                        {order.customerName}
                        <br />
                        {order.phone}
                        <br />
                        {order.address}
                      </p>
                    </div>
                    <div className="space-y-1 sm:text-right">
                      <div className="flex justify-between sm:justify-end sm:gap-6">
                        <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
                        <span>{formatCurrency(order.subtotal)}</span>
                      </div>
                      <div className="flex justify-between sm:justify-end sm:gap-6">
                        <span className="text-gray-500 dark:text-gray-400">Shipping</span>
                        <span>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</span>
                      </div>
                      <div className="flex justify-between font-bold sm:justify-end sm:gap-6">
                        <span>Total</span>
                        <span>{formatCurrency(order.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
