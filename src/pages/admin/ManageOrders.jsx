import { useState, useEffect } from 'react';
import { FiClipboard, FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import { getAllOrders, updateOrderStatus, deleteOrder } from '../../services/orderService';
import { ORDER_STATUS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { toastSuccess, alertError, confirmDialog } from '../../services/alertService';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  Processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  Completed: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

const STATUS_OPTIONS = Object.values(ORDER_STATUS);

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (order, status) => {
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      toastSuccess(`Order marked as ${status}`);
    } catch (err) {
      console.error('Failed to update order status:', err);
      alertError('Update failed', 'Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (order) => {
    const confirmed = await confirmDialog({
      title: `Delete order #${order.id.slice(0, 8).toUpperCase()}?`,
      text: 'This will permanently remove the order from your store records.',
    });
    if (!confirmed) return;

    setDeletingId(order.id);
    try {
      await deleteOrder(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      setExpandedId((prev) => (prev === order.id ? null : prev));
      toastSuccess('Order deleted');
    } catch (err) {
      console.error('Failed to delete order:', err);
      alertError('Delete failed', 'Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Orders</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {orders.length} order{orders.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="card mt-6 p-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyState icon={FiClipboard} title="No orders found" />
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const expanded = expandedId === order.id;
              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800"
                >
                  <button
                    onClick={() => setExpandedId(expanded ? null : order.id)}
                    className="flex w-full flex-col gap-3 p-4 text-left sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        #{order.id.slice(0, 8).toUpperCase()} — {order.customerName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(order.createdAt)} · {order.items?.length || 0} item
                        {order.items?.length !== 1 ? 's' : ''} ·{' '}
                        {formatCurrency(order.total)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`badge ${statusStyles[order.status] || 'bg-gray-100 text-gray-700'}`}
                      >
                        {order.status}
                      </span>
                      {expanded ? <FiChevronUp /> : <FiChevronDown />}
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-gray-200 p-4 dark:border-gray-800">
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase text-gray-400">
                            Items
                          </p>
                          <div className="space-y-2">
                            {order.items?.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span>
                                  {item.name} × {item.quantity}
                                </span>
                                <span className="font-medium">
                                  {formatCurrency(item.price * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase text-gray-400">
                            Shipping
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {order.phone}
                            <br />
                            {order.address}
                          </p>
                          {order.notes && (
                            <p className="mt-2 text-sm italic text-gray-500 dark:text-gray-400">
                              "{order.notes}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <label className="text-sm font-medium">Update Status:</label>
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => handleStatusChange(order, e.target.value)}
                            className="input-field w-auto !py-1.5 text-sm"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => handleDelete(order)}
                          disabled={deletingId === order.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <FiTrash2 size={14} />
                          {deletingId === order.id ? 'Deleting...' : 'Delete Order'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
