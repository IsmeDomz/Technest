import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiBox, FiSearch } from 'react-icons/fi';
import useProducts from '../../hooks/useProducts';
import { deleteProduct } from '../../services/productService';
import { formatCurrency } from '../../utils/formatters';
import { toastSuccess, alertError, confirmDialog } from '../../services/alertService';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function ManageProducts() {
  const { products, loading, refetch } = useProducts();
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) => p.name?.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const handleDelete = async (product) => {
    const confirmed = await confirmDialog({
      title: `Delete "${product.name}"?`,
      text: 'This will permanently remove the product from your store.',
    });
    if (!confirmed) return;
    setDeletingId(product.id);
    try {
      await deleteProduct(product.id);
      toastSuccess('Product deleted');
      refetch();
    } catch (err) {
      console.error('Failed to delete product:', err);
      alertError('Delete failed', 'Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Products</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {products.length} product{products.length !== 1 ? 's' : ''} in your store
          </p>
        </div>
        <Link to="/admin/products/new" className="btn-primary">
          <FiPlus size={16} /> Add Product
        </Link>
      </div>

      <div className="card mt-6 p-6">
        <div className="relative mb-5 max-w-sm">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input-field pl-9"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FiBox}
            title={search ? 'No matching products' : 'No products yet'}
            description={search ? 'Try a different search term.' : 'Add your first product to get started.'}
            actionLabel={!search ? 'Add Product' : undefined}
            actionTo={!search ? '/admin/products/new' : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <th className="pb-3 pr-4 font-medium">Product</th>
                  <th className="pb-3 pr-4 font-medium">Category</th>
                  <th className="pb-3 pr-4 font-medium">Price</th>
                  <th className="pb-3 pr-4 font-medium">Stock</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map((product) => {
                  const image = product.images?.[0] || product.image || '';
                  const outOfStock = (product.stock ?? 0) <= 0;
                  return (
                    <tr key={product.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                            {image ? (
                              <img
                                src={image}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                                No img
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                              {product.name}
                            </p>
                            {product.brand && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {product.brand}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">
                        {product.category || '—'}
                      </td>
                      <td className="py-3 pr-4 font-semibold">{formatCurrency(product.price)}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`badge ${
                            outOfStock
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                              : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
                          }`}
                        >
                          {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:hover:bg-gray-800"
                            aria-label="Edit product"
                          >
                            <FiEdit2 size={15} />
                          </Link>
                          <button
                            onClick={() => handleDelete(product)}
                            disabled={deletingId === product.id}
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:hover:bg-red-950/30"
                            aria-label="Delete product"
                          >
                            <FiTrash2 size={15} />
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
  );
}
