import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiBox, FiClipboard, FiTag, FiArrowRight } from 'react-icons/fi';
import { getAllUsers } from '../../services/userService';
import { getAllProducts } from '../../services/productService';
import { getAllOrders } from '../../services/orderService';
import { getAllCategories } from '../../services/categoryService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  Processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  Completed: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ users: 0, products: 0, orders: 0, categories: 0 });
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [users, products, orders, categories] = await Promise.all([
          getAllUsers(),
          getAllProducts(),
          getAllOrders(),
          getAllCategories(),
        ]);
        setStats({
          users: users.length,
          products: products.length,
          orders: orders.length,
          categories: categories.length,
        });
        setRecentOrders(orders.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = [
    { label: 'Total Users', value: stats.users, icon: FiUsers, to: '/admin/users', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-400' },
    { label: 'Total Products', value: stats.products, icon: FiBox, to: '/admin/products', color: 'text-primary-600 bg-primary-100 dark:bg-primary-900/40 dark:text-primary-400' },
    { label: 'Total Orders', value: stats.orders, icon: FiClipboard, to: '/admin/orders', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/40 dark:text-purple-400' },
    { label: 'Total Categories', value: stats.categories, icon: FiTag, to: '/admin/categories', color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-400' },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Overview of your store's performance
      </p>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, to, color }) => (
          <Link key={label} to={to} className="card flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
              <Icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:underline"
          >
            View all <FiArrowRight size={14} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            No orders yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <th className="pb-3 pr-4 font-medium">Order ID</th>
                  <th className="pb-3 pr-4 font-medium">Customer</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3 pr-4">{order.customerName}</td>
                    <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`badge ${statusStyles[order.status] || 'bg-gray-100 text-gray-700'}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 font-semibold">{formatCurrency(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
